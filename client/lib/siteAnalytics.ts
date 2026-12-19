/**
 * /client/lib/siteAnalytics.ts
 * Coleta anônima de visitas e interações por site/agenda com economia de cota:
 * - Zero IP, nome, e-mail ou ID de visitante (apenas contadores numéricos).
 * - Deduplicação de 1 visita por aparelho a cada 30 min via localStorage (try/catch).
 * - Ignora robôs óbvios, dono do site e administrador logado.
 * - Acumula eventos em memória e grava em no máximo 2 escritas por visita
 *   (1 após 20 segundos na página + 1 ao sair via visibilitychange/pagehide).
 * - Leitura sob demanda (sem onSnapshot) com cache em memória de 5 minutos.
 */
import {
  collection,
  doc,
  documentId,
  getDocs,
  increment,
  limit,
  query,
  setDoc,
  where,
  type FieldValue,
} from 'firebase/firestore';
import { isAdminEmail } from '../../shared/adminConfig.ts';
import { addDaysToDateStr, getSaoPauloNowParts } from '../../shared/agendamentoModels.ts';
import { db } from './firebase.ts';

const VISIT_DEDUPE_MS = 30 * 60 * 1000; // 30 minutos
const FLUSH_DELAY_MS = 20 * 1000; // 20 segundos
const MAX_FLUSHES_PER_VISIT = 2;
const MAX_INCREMENT_PER_WRITE = 20;
const STATS_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutos

const BOT_UA_REGEX = /bot|crawler|spider|headless/i;
const VALID_SLUG_REGEX = /^[a-z0-9-]+$/;

export interface DailyStatDoc {
  dateStr: string;
  visitas: number;
  carrinho: number;
  agendar: number;
  agendamentos: number;
  whatsapp: number;
  itemViews: Record<string, number>;
}

export interface SiteStatsSummary {
  slug: string;
  periodDays: 7 | 30;
  todayDateStr: string;
  visitasHoje: number;
  visitas7d: number;
  visitas30d: number | null;
  totalPeriodo: number;
  totalCarrinho: number;
  totalAgendar: number;
  totalAgendamentos: number;
  totalWhatsapp: number;
  totalItemViews: number;
  dailySeries: DailyStatDoc[];
  topItems: Array<{ itemId: string; views: number }>;
  hasAnyData: boolean;
}

export interface AdminVisitsBatchResult {
  last7dBySlug: Record<string, number>;
  todayBySlug: Record<string, number>;
  todayTotal: number;
}

export interface SiteAnalyticsTracker {
  trackItemView: (itemId: string) => void;
  trackAddToCart: () => void;
  trackAgendarClick: () => void;
  trackAgendamentoConcluido: () => void;
  trackWhatsAppClick: () => void;
  flushNow: () => void;
  dispose: () => void;
}

interface PendingStatsBuffer {
  visitas: number;
  carrinho: number;
  agendar: number;
  agendamentos: number;
  whatsapp: number;
  itemViews: Record<string, number>;
}

const statsPeriodCache = new Map<string, { fetchedAt: number; data: SiteStatsSummary }>();
const adminBatchCache = new Map<string, { fetchedAt: number; data: AdminVisitsBatchResult }>();

function getSaoPauloDateStr(): string {
  return getSaoPauloNowParts().dateStr;
}

function isObviousBot(): boolean {
  if (typeof navigator === 'undefined') return true;
  const ua = navigator.userAgent || '';
  return BOT_UA_REGEX.test(ua);
}

function sanitizeItemId(rawId: string): string {
  const cleaned = String(rawId || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 80);
  return cleaned;
}

function shouldCountNewVisit(slug: string): boolean {
  if (typeof window === 'undefined') return false;
  const storageKey = `sites_analytics_visit_v1_${slug}`;
  const now = Date.now();
  try {
    const raw = window.localStorage.getItem(storageKey);
    const lastMs = raw ? Number(raw) : 0;
    if (Number.isFinite(lastMs) && lastMs > 0 && now - lastMs < VISIT_DEDUPE_MS) {
      return false;
    }
    window.localStorage.setItem(storageKey, String(now));
    return true;
  } catch {
    // Em modo privado restritivo sem localStorage, conta apenas 1 visita por carregamento
    return true;
  }
}

function createEmptyBuffer(): PendingStatsBuffer {
  return {
    visitas: 0,
    carrinho: 0,
    agendar: 0,
    agendamentos: 0,
    whatsapp: 0,
    itemViews: {},
  };
}

function hasPendingEvents(buf: PendingStatsBuffer): boolean {
  return (
    buf.visitas > 0 ||
    buf.carrinho > 0 ||
    buf.agendar > 0 ||
    buf.agendamentos > 0 ||
    buf.whatsapp > 0 ||
    Object.keys(buf.itemViews).length > 0
  );
}

function createNoopTracker(): SiteAnalyticsTracker {
  return {
    trackItemView: () => {},
    trackAddToCart: () => {},
    trackAgendarClick: () => {},
    trackAgendamentoConcluido: () => {},
    trackWhatsAppClick: () => {},
    flushNow: () => {},
    dispose: () => {},
  };
}

/**
 * Inicializa o rastreador anônimo para uma página pública (/m/:slug ou /a/:slug).
 * Faz no máximo 2 escritas no Firestore por visita: 1 após 20s e 1 ao sair da página.
 */
export function createSiteAnalyticsTracker(params: {
  slug: string;
  ownerId?: string | null;
  currentUserUid?: string | null;
  currentUserEmail?: string | null;
}): SiteAnalyticsTracker {
  const slug = String(params.slug || '').trim().toLowerCase();
  if (!slug || !VALID_SLUG_REGEX.test(slug) || typeof window === 'undefined') {
    return createNoopTracker();
  }
  if (isObviousBot()) {
    return createNoopTracker();
  }
  if (params.ownerId && params.currentUserUid && String(params.ownerId) === String(params.currentUserUid)) {
    return createNoopTracker();
  }
  if (isAdminEmail(params.currentUserEmail)) {
    return createNoopTracker();
  }

  let pending = createEmptyBuffer();
  let flushCount = 0;
  let disposed = false;
  let firstFlushDone = false;

  // Marca 1 visita se já passaram >= 30 minutos neste aparelho
  if (shouldCountNewVisit(slug)) {
    pending.visitas = 1;
  }

  function flush(): void {
    if (flushCount >= MAX_FLUSHES_PER_VISIT) return;
    if (!hasPendingEvents(pending)) return;

    const snapshot = pending;
    pending = createEmptyBuffer();
    flushCount += 1;

    const payload: Record<string, FieldValue | Record<string, FieldValue>> = {};

    const addNum = (key: 'visitas' | 'carrinho' | 'agendar' | 'agendamentos' | 'whatsapp') => {
      const val = Math.min(MAX_INCREMENT_PER_WRITE, Math.max(0, Math.floor(snapshot[key])));
      if (val > 0) {
        payload[key] = increment(val);
      }
    };

    addNum('visitas');
    addNum('carrinho');
    addNum('agendar');
    addNum('agendamentos');
    addNum('whatsapp');

    const itemEntries = Object.entries(snapshot.itemViews).slice(0, MAX_INCREMENT_PER_WRITE);
    if (itemEntries.length > 0) {
      const itemMap: Record<string, FieldValue> = {};
      for (const [id, count] of itemEntries) {
        const clamped = Math.min(MAX_INCREMENT_PER_WRITE, Math.max(0, Math.floor(count)));
        if (clamped > 0) {
          itemMap[id] = increment(clamped);
        }
      }
      if (Object.keys(itemMap).length > 0) {
        payload.itemViews = itemMap;
      }
    }

    if (Object.keys(payload).length === 0) {
      return;
    }

    const dateStr = getSaoPauloDateStr();
    const ref = doc(db, 'estatisticas', slug, 'dias', dateStr);
    void setDoc(ref, payload, { merge: true }).catch(() => {
      // Falha silenciosa para nunca atrapalhar a experiência do visitante
    });
  }

  const timerId = window.setTimeout(() => {
    if (disposed || firstFlushDone) return;
    firstFlushDone = true;
    flush();
  }, FLUSH_DELAY_MS);

  const handleVisibilityChange = () => {
    if (document.visibilityState === 'hidden') {
      flush();
    }
  };

  const handlePageHide = () => {
    flush();
  };

  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('pagehide', handlePageHide);

  return {
    trackItemView(itemId: string) {
      if (disposed || flushCount >= MAX_FLUSHES_PER_VISIT) return;
      const safeId = sanitizeItemId(itemId);
      if (!safeId) return;
      const currentKeys = Object.keys(pending.itemViews);
      if (!pending.itemViews[safeId] && currentKeys.length >= MAX_INCREMENT_PER_WRITE) return;
      pending.itemViews[safeId] = Math.min(
        MAX_INCREMENT_PER_WRITE,
        (pending.itemViews[safeId] || 0) + 1
      );
    },
    trackAddToCart() {
      if (disposed || flushCount >= MAX_FLUSHES_PER_VISIT) return;
      pending.carrinho = Math.min(MAX_INCREMENT_PER_WRITE, pending.carrinho + 1);
    },
    trackAgendarClick() {
      if (disposed || flushCount >= MAX_FLUSHES_PER_VISIT) return;
      pending.agendar = Math.min(MAX_INCREMENT_PER_WRITE, pending.agendar + 1);
    },
    trackAgendamentoConcluido() {
      if (disposed || flushCount >= MAX_FLUSHES_PER_VISIT) return;
      pending.agendamentos = Math.min(MAX_INCREMENT_PER_WRITE, pending.agendamentos + 1);
    },
    trackWhatsAppClick() {
      if (disposed || flushCount >= MAX_FLUSHES_PER_VISIT) return;
      pending.whatsapp = Math.min(MAX_INCREMENT_PER_WRITE, pending.whatsapp + 1);
    },
    flushNow() {
      flush();
    },
    dispose() {
      if (disposed) return;
      flush();
      disposed = true;
      window.clearTimeout(timerId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
    },
  };
}

function normalizeDailyDoc(dateStr: string, raw: Record<string, unknown> | undefined): DailyStatDoc {
  const itemViews: Record<string, number> = {};
  if (raw?.itemViews && typeof raw.itemViews === 'object' && !Array.isArray(raw.itemViews)) {
    for (const [k, v] of Object.entries(raw.itemViews as Record<string, unknown>)) {
      const n = Number(v);
      if (Number.isFinite(n) && n > 0) {
        itemViews[k] = Math.floor(n);
      }
    }
  }
  const num = (key: string) => {
    const n = Number(raw?.[key]);
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  };
  return {
    dateStr,
    visitas: num('visitas'),
    carrinho: num('carrinho'),
    agendar: num('agendar'),
    agendamentos: num('agendamentos'),
    whatsapp: num('whatsapp'),
    itemViews,
  };
}

function buildSummaryFromDocs(
  slug: string,
  periodDays: 7 | 30,
  todayDateStr: string,
  docsByDate: Map<string, DailyStatDoc>,
  cached30dTotal: number | null
): SiteStatsSummary {
  const dailySeries: DailyStatDoc[] = [];
  const startOffset = -(periodDays - 1);
  const start7dDateStr = addDaysToDateStr(todayDateStr, -6);

  let visitasHoje = 0;
  let visitas7d = 0;
  let totalPeriodo = 0;
  let totalCarrinho = 0;
  let totalAgendar = 0;
  let totalAgendamentos = 0;
  let totalWhatsapp = 0;
  let totalItemViews = 0;
  const aggregatedItemViews: Record<string, number> = {};

  for (let offset = startOffset; offset <= 0; offset += 1) {
    const dateStr = addDaysToDateStr(todayDateStr, offset);
    const entry = docsByDate.get(dateStr) || normalizeDailyDoc(dateStr, undefined);
    dailySeries.push(entry);

    if (dateStr === todayDateStr) {
      visitasHoje = entry.visitas;
    }
    if (dateStr >= start7dDateStr) {
      visitas7d += entry.visitas;
    }
    totalPeriodo += entry.visitas;
    totalCarrinho += entry.carrinho;
    totalAgendar += entry.agendar;
    totalAgendamentos += entry.agendamentos;
    totalWhatsapp += entry.whatsapp;

    for (const [id, count] of Object.entries(entry.itemViews)) {
      aggregatedItemViews[id] = (aggregatedItemViews[id] || 0) + count;
      totalItemViews += count;
    }
  }

  const topItems = Object.entries(aggregatedItemViews)
    .map(([itemId, views]) => ({ itemId, views }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 10);

  const hasAnyData =
    totalPeriodo > 0 ||
    totalCarrinho > 0 ||
    totalAgendar > 0 ||
    totalAgendamentos > 0 ||
    totalWhatsapp > 0 ||
    totalItemViews > 0;

  return {
    slug,
    periodDays,
    todayDateStr,
    visitasHoje,
    visitas7d,
    visitas30d: periodDays === 30 ? totalPeriodo : cached30dTotal,
    totalPeriodo,
    totalCarrinho,
    totalAgendar,
    totalAgendamentos,
    totalWhatsapp,
    totalItemViews,
    dailySeries,
    topItems,
    hasAnyData,
  };
}

/**
 * Lê SOMENTE os documentos do período selecionado (máx. 7 ou 30 leituras por abertura),
 * sem onSnapshot, com cache em memória de 5 minutos.
 */
export async function getSiteStatsForPeriod(
  slug: string,
  periodDays: 7 | 30,
  forceRefresh = false
): Promise<SiteStatsSummary> {
  const cleanSlug = String(slug || '').trim().toLowerCase();
  const todayDateStr = getSaoPauloDateStr();
  const cacheKey = `${cleanSlug}|${periodDays}|${todayDateStr}`;
  const cache30Key = `${cleanSlug}|30|${todayDateStr}`;

  if (!cleanSlug || !VALID_SLUG_REGEX.test(cleanSlug)) {
    return buildSummaryFromDocs(cleanSlug, periodDays, todayDateStr, new Map(), null);
  }

  const now = Date.now();
  if (!forceRefresh) {
    const cached = statsPeriodCache.get(cacheKey);
    if (cached && now - cached.fetchedAt < STATS_CACHE_TTL_MS) {
      return cached.data;
    }
    // Se pediu 7 dias e já temos 30 dias em cache fresco, reaproveita sem gastar leituras
    if (periodDays === 7) {
      const cached30 = statsPeriodCache.get(cache30Key);
      if (cached30 && now - cached30.fetchedAt < STATS_CACHE_TTL_MS) {
        const docsMap = new Map<string, DailyStatDoc>();
        for (const d of cached30.data.dailySeries) {
          docsMap.set(d.dateStr, d);
        }
        const derived7 = buildSummaryFromDocs(
          cleanSlug,
          7,
          todayDateStr,
          docsMap,
          cached30.data.visitas30d
        );
        statsPeriodCache.set(cacheKey, { fetchedAt: now, data: derived7 });
        return derived7;
      }
    }
  }

  const startDateStr = addDaysToDateStr(todayDateStr, -(periodDays - 1));
  const q = query(
    collection(db, 'estatisticas', cleanSlug, 'dias'),
    where(documentId(), '>=', startDateStr),
    where(documentId(), '<=', todayDateStr),
    limit(periodDays)
  );

  const snap = await getDocs(q);
  const docsByDate = new Map<string, DailyStatDoc>();
  snap.forEach((docSnap) => {
    docsByDate.set(docSnap.id, normalizeDailyDoc(docSnap.id, docSnap.data() as Record<string, unknown>));
  });

  const cached30 = statsPeriodCache.get(cache30Key);
  const known30 =
    cached30 && now - cached30.fetchedAt < STATS_CACHE_TTL_MS
      ? cached30.data.visitas30d
      : null;

  const summary = buildSummaryFromDocs(cleanSlug, periodDays, todayDateStr, docsByDate, known30);
  statsPeriodCache.set(cacheKey, { fetchedAt: now, data: summary });
  return summary;
}

/**
 * Busca visitas dos últimos 7 dias e de hoje para uma página (máx. 20 slugs) no painel Admin.
 * Usa cache em memória de 5 minutos e leituras limitadas (sem onSnapshot).
 */
export async function getAdminVisitsBatch(
  slugs: string[],
  forceRefresh = false
): Promise<AdminVisitsBatchResult> {
  const uniqueSlugs = Array.from(
    new Set(
      slugs
        .map((s) => String(s || '').trim().toLowerCase())
        .filter((s) => s.length > 0 && VALID_SLUG_REGEX.test(s))
    )
  ).sort();

  if (uniqueSlugs.length === 0) {
    return { last7dBySlug: {}, todayBySlug: {}, todayTotal: 0 };
  }

  const todayDateStr = getSaoPauloDateStr();
  const start7dDateStr = addDaysToDateStr(todayDateStr, -6);
  const cacheKey = `${todayDateStr}|${uniqueSlugs.join(',')}`;
  const now = Date.now();

  if (!forceRefresh) {
    const cached = adminBatchCache.get(cacheKey);
    if (cached && now - cached.fetchedAt < STATS_CACHE_TTL_MS) {
      return cached.data;
    }
  }

  const last7dBySlug: Record<string, number> = {};
  const todayBySlug: Record<string, number> = {};
  let todayTotal = 0;

  const results = await Promise.allSettled(
    uniqueSlugs.map(async (slug) => {
      const q = query(
        collection(db, 'estatisticas', slug, 'dias'),
        where(documentId(), '>=', start7dDateStr),
        where(documentId(), '<=', todayDateStr),
        limit(7)
      );
      const snap = await getDocs(q);
      let sum7 = 0;
      let sumToday = 0;
      snap.forEach((docSnap) => {
        const v = Number((docSnap.data() as Record<string, unknown>)?.visitas);
        const count = Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
        sum7 += count;
        if (docSnap.id === todayDateStr) {
          sumToday += count;
        }
      });
      return { slug, sum7, sumToday };
    })
  );

  for (const res of results) {
    if (res.status === 'fulfilled') {
      last7dBySlug[res.value.slug] = res.value.sum7;
      todayBySlug[res.value.slug] = res.value.sumToday;
      todayTotal += res.value.sumToday;
    }
  }

  const data: AdminVisitsBatchResult = { last7dBySlug, todayBySlug, todayTotal };
  adminBatchCache.set(cacheKey, { fetchedAt: now, data });
  return data;
}
