/**
 * /client/lib/firestoreReviews.ts
 * Sistema de avaliações para Cardápios e as 4 Lojas (NÃO afeta Agendamentos).
 *
 * Modelo:
 * - Documento de avaliação: sites/{slug}/reviews/{itemId}_{uid}
 *   Campos: itemId, uid, nota (1..5), comentario (até 500 chars, opcional), createdAt
 * - Documento de resumo: sites/{slug}/ratings/summary
 *   Campos: items: { [itemId]: { soma, contagem } }, lastItemId
 * - Leitura do resumo: 1 leitura junto com o site, cache em memória de 5 minutos.
 * - Comentários: carregados apenas ao abrir o modal do item (10 por vez, "Ver mais"), sem onSnapshot.
 * - Login anônimo (signInAnonymously): chamado SOMENTE ao enviar uma avaliação, nunca ao abrir a página.
 * - Compatibilidade: lê também avaliações antigas em sites/{slug}/reviews (authorId/stars/comment)
 *   e em published_sites/{slug}/reviews.
 */
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
  Timestamp,
  where,
  writeBatch,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { auth, db, ensureAnonymousAuth, handleFirestoreError, OperationType } from './firebase.ts';

export const SUMMARY_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutos
export const REVIEWS_PAGE_SIZE = 10;

export interface ItemRatingAggregate {
  soma: number;
  contagem: number;
}

export interface SiteRatingsSummary {
  items: Record<string, ItemRatingAggregate>;
  hasSummaryDoc: boolean;
}

export interface SiteReviewItem {
  id: string;
  itemId: string;
  uid: string;
  nota: number;
  comentario: string;
  authorLabel?: string;
  createdAtMs: number;
  dateLabel: string;
  source: 'sites' | 'published_sites';
  isLegacy: boolean;
}

export interface ReviewPageResult {
  items: SiteReviewItem[];
  lastCursor: QueryDocumentSnapshot<DocumentData> | null;
  hasMore: boolean;
}

export interface LocalSubmittedReview {
  nota: number;
  comentario: string;
  createdAtMs: number;
}

interface SummaryCacheEntry {
  summary: SiteRatingsSummary;
  expiresAt: number;
}

const summaryMemoryCache = new Map<string, SummaryCacheEntry>();

export function sanitizeReviewSlug(slug: string): string {
  return String(slug ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '');
}

export function sanitizeReviewItemId(itemId: string): string {
  const cleaned = String(itemId ?? '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 60);
  return cleaned || 'item';
}

function clampNota(value: unknown): number {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return 5;
  return Math.min(5, Math.max(1, n));
}

function clampComentario(value: unknown): string {
  return String(value ?? '').trim().slice(0, 500);
}

function formatDatePtBr(ts: unknown): { ms: number; label: string } {
  if (ts instanceof Timestamp) {
    const d = ts.toDate();
    return {
      ms: d.getTime(),
      label: d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }),
    };
  }
  if (ts && typeof ts === 'object' && 'seconds' in ts && typeof (ts as { seconds: unknown }).seconds === 'number') {
    const d = new Date((ts as { seconds: number }).seconds * 1000);
    return {
      ms: d.getTime(),
      label: d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }),
    };
  }
  return { ms: Date.now(), label: 'Agora' };
}

function formatStarsText(nota: number): string {
  const n = clampNota(nota);
  return '★'.repeat(n);
}

export function formatDeviceRatedLabel(nota: number): string {
  return `Você avaliou: ${formatStarsText(nota)}`;
}

// --- Cache local (try/catch para modo privado/bloqueado) ---
function localReviewKey(slug: string, itemId: string): string {
  return `mf_reviewed_${sanitizeReviewSlug(slug)}_${sanitizeReviewItemId(itemId)}`;
}

export function getLocalSubmittedReview(slug: string, itemId: string): LocalSubmittedReview | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(localReviewKey(slug, itemId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LocalSubmittedReview>;
    const nota = Number(parsed?.nota);
    if (!Number.isFinite(nota) || nota < 1 || nota > 5) return null;
    return {
      nota: Math.round(nota),
      comentario: clampComentario(parsed?.comentario),
      createdAtMs: Number(parsed?.createdAtMs) || Date.now(),
    };
  } catch {
    return null;
  }
}

export function saveLocalSubmittedReview(
  slug: string,
  itemId: string,
  nota: number,
  comentario: string
): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: LocalSubmittedReview = {
      nota: clampNota(nota),
      comentario: clampComentario(comentario),
      createdAtMs: Date.now(),
    };
    window.localStorage.setItem(localReviewKey(slug, itemId), JSON.stringify(payload));
  } catch {
    // Ignora erro de armazenamento (modo privado/cota cheia)
  }
}

// --- Resumo de notas (sites/{slug}/ratings/summary) com cache de 5 min ---
function parseSummaryMap(rawItems: unknown): Record<string, ItemRatingAggregate> {
  const parsed: Record<string, ItemRatingAggregate> = {};
  if (!rawItems || typeof rawItems !== 'object') return parsed;
  for (const [k, v] of Object.entries(rawItems as Record<string, unknown>)) {
    if (!v || typeof v !== 'object') continue;
    const obj = v as { soma?: unknown; contagem?: unknown };
    const soma = Math.round(Number(obj.soma));
    const contagem = Math.round(Number(obj.contagem));
    if (Number.isFinite(soma) && Number.isFinite(contagem) && contagem > 0 && soma >= 0) {
      parsed[k] = { soma, contagem };
    }
  }
  return parsed;
}

export function invalidateRatingsSummaryCache(slug?: string): void {
  if (!slug) {
    summaryMemoryCache.clear();
    return;
  }
  summaryMemoryCache.delete(sanitizeReviewSlug(slug));
}

export function updateRatingsSummaryCacheOptimistic(
  slug: string,
  itemId: string,
  nota: number
): SiteRatingsSummary {
  const safeSlug = sanitizeReviewSlug(slug);
  const safeItemId = sanitizeReviewItemId(itemId);
  const current = summaryMemoryCache.get(safeSlug)?.summary ?? { items: {}, hasSummaryDoc: true };
  const prevEntry = current.items[safeItemId] ?? { soma: 0, contagem: 0 };
  const next: SiteRatingsSummary = {
    hasSummaryDoc: true,
    items: {
      ...current.items,
      [safeItemId]: {
        soma: prevEntry.soma + clampNota(nota),
        contagem: prevEntry.contagem + 1,
      },
    },
  };
  summaryMemoryCache.set(safeSlug, {
    summary: next,
    expiresAt: Date.now() + SUMMARY_CACHE_TTL_MS,
  });
  return next;
}

export async function getRatingsSummaryCached(
  slug: string,
  forceRefresh = false
): Promise<SiteRatingsSummary> {
  const safeSlug = sanitizeReviewSlug(slug);
  if (!safeSlug) return { items: {}, hasSummaryDoc: false };

  const cached = summaryMemoryCache.get(safeSlug);
  if (!forceRefresh && cached && cached.expiresAt > Date.now()) {
    return cached.summary;
  }

  try {
    const snap = await getDoc(doc(db, 'sites', safeSlug, 'ratings', 'summary'));
    const summary: SiteRatingsSummary = snap.exists()
      ? {
          items: parseSummaryMap(snap.data()?.items ?? snap.data()),
          hasSummaryDoc: true,
        }
      : { items: {}, hasSummaryDoc: false };
    summaryMemoryCache.set(safeSlug, {
      summary,
      expiresAt: Date.now() + SUMMARY_CACHE_TTL_MS,
    });
    return summary;
  } catch {
    // Se ainda não houver resumo ou estiver offline, não quebra a renderização do site
    return cached?.summary ?? { items: {}, hasSummaryDoc: false };
  }
}

// --- Mapeamento unificado (novo formato + formato legado) ---
function mapAnyReviewDoc(
  id: string,
  data: DocumentData,
  source: 'sites' | 'published_sites'
): SiteReviewItem {
  const isNewShape = typeof data.nota === 'number' || typeof data.uid === 'string';
  const { ms, label } = formatDatePtBr(data.createdAt);
  const nota = clampNota(isNewShape ? data.nota : data.stars);
  const comentario = clampComentario(isNewShape ? data.comentario : data.comment);
  const uid = String(isNewShape ? data.uid || '' : data.authorId || '');
  const rawAuthor = !isNewShape && data.authorName ? String(data.authorName).trim() : '';
  return {
    id,
    itemId: String(data.itemId || ''),
    uid,
    nota,
    comentario,
    authorLabel: rawAuthor || undefined,
    createdAtMs: ms,
    dateLabel: label,
    source,
    isLegacy: source === 'published_sites' || !isNewShape,
  };
}

// --- Comentários paginados (10 por vez, mais recentes primeiro, sem onSnapshot) ---
export async function listItemReviewsPage(params: {
  slug: string;
  itemId: string;
  pageSize?: number;
  cursor?: QueryDocumentSnapshot<DocumentData> | null;
}): Promise<ReviewPageResult> {
  const safeSlug = sanitizeReviewSlug(params.slug);
  const safeItemId = sanitizeReviewItemId(params.itemId);
  const pageSize = Math.min(30, Math.max(1, params.pageSize ?? REVIEWS_PAGE_SIZE));
  if (!safeSlug) {
    return { items: [], lastCursor: null, hasMore: false };
  }

  const colRef = collection(db, 'sites', safeSlug, 'reviews');
  const q = query(
    colRef,
    where('itemId', '==', safeItemId),
    orderBy('createdAt', 'desc'),
    ...(params.cursor ? [startAfter(params.cursor)] : []),
    limit(pageSize)
  );

  let docs: QueryDocumentSnapshot<DocumentData>[] = [];
  let hasMore = false;
  try {
    const snap = await getDocs(q);
    docs = snap.docs;
    hasMore = snap.docs.length === pageSize;
  } catch {
    // Fallback sem índice composto (se índices ainda não foram publicados no novo projeto)
    if (!params.cursor) {
      const fallbackSnap = await getDocs(
        query(colRef, where('itemId', '==', safeItemId), limit(50))
      );
      docs = fallbackSnap.docs;
    }
  }

  const items = docs
    .map((d) => mapAnyReviewDoc(d.id, d.data(), 'sites'))
    .sort((a, b) => b.createdAtMs - a.createdAtMs);

  // Na primeira página, mescla avaliações legadas que ainda estejam apenas em published_sites/{slug}/reviews
  if (!params.cursor) {
    try {
      const legacySnap = await getDocs(
        query(
          collection(db, 'published_sites', safeSlug, 'reviews'),
          where('itemId', '==', params.itemId),
          limit(50)
        )
      );
      const seenKeys = new Set(items.map((it) => `${it.id}|${it.itemId}`));
      for (const d of legacySnap.docs) {
        const mapped = mapAnyReviewDoc(d.id, d.data(), 'published_sites');
        if (!seenKeys.has(`${mapped.id}|${mapped.itemId}`)) {
          items.push(mapped);
        }
      }
      items.sort((a, b) => b.createdAtMs - a.createdAtMs);
    } catch {
      // Sem legado acessível — segue apenas com sites/{slug}/reviews
    }
  }

  return {
    items,
    lastCursor: docs.length > 0 ? docs[docs.length - 1] : null,
    hasMore,
  };
}

// --- Envio de avaliação (login anônimo sob demanda + batch atômico review + summary) ---
export async function submitSiteItemReview(params: {
  slug: string;
  itemId: string;
  nota: number;
  comentario: string;
}): Promise<{ uid: string; nota: number; comentario: string; createdAtMs: number; reviewId: string }> {
  const safeSlug = sanitizeReviewSlug(params.slug);
  if (!safeSlug) throw new Error('Site inválido para avaliação.');

  const safeItemId = sanitizeReviewItemId(params.itemId);
  const nota = clampNota(params.nota);
  const comentario = clampComentario(params.comentario);

  // Login anônimo ocorre EXCLUSIVAMENTE no momento do envio, nunca no carregamento da página.
  const user = auth.currentUser ?? (await ensureAnonymousAuth());
  const uid = user.uid;
  const reviewId = `${safeItemId}_${uid}`.slice(0, 128);
  const reviewRef = doc(db, 'sites', safeSlug, 'reviews', reviewId);
  const summaryRef = doc(db, 'sites', safeSlug, 'ratings', 'summary');

  try {
    // Checa se já existe avaliação deste aparelho/usuário para o item
    const existingReview = await getDoc(reviewRef);
    if (existingReview.exists()) {
      const data = existingReview.data();
      const existingNota = clampNota(data.nota ?? data.stars);
      const existingComentario = clampComentario(data.comentario ?? data.comment);
      saveLocalSubmittedReview(safeSlug, safeItemId, existingNota, existingComentario);
      throw new Error(`Você já avaliou este item (${formatDeviceRatedLabel(existingNota)}).`);
    }

    const summarySnap = await getDoc(summaryRef);
    const batch = writeBatch(db);

    const reviewPayload: Record<string, unknown> = {
      itemId: safeItemId,
      uid,
      nota,
      createdAt: serverTimestamp(),
    };
    if (comentario) {
      reviewPayload.comentario = comentario;
    }

    batch.set(reviewRef, reviewPayload);

    if (!summarySnap.exists()) {
      batch.set(summaryRef, {
        items: {
          [safeItemId]: {
            soma: nota,
            contagem: 1,
          },
        },
        lastItemId: safeItemId,
      });
    } else {
      const existingItems = summarySnap.data()?.items;
      const hasEntry =
        existingItems &&
        typeof existingItems === 'object' &&
        safeItemId in (existingItems as Record<string, unknown>);
      if (hasEntry) {
        batch.update(summaryRef, {
          [`items.${safeItemId}.soma`]: increment(nota),
          [`items.${safeItemId}.contagem`]: increment(1),
          lastItemId: safeItemId,
        });
      } else {
        batch.update(summaryRef, {
          [`items.${safeItemId}`]: {
            soma: nota,
            contagem: 1,
          },
          lastItemId: safeItemId,
        });
      }
    }

    await batch.commit();

    saveLocalSubmittedReview(safeSlug, safeItemId, nota, comentario);
    updateRatingsSummaryCacheOptimistic(safeSlug, safeItemId, nota);

    return {
      uid,
      nota,
      comentario,
      createdAtMs: Date.now(),
      reviewId,
    };
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('Você já avaliou este item')) {
      throw err;
    }
    const raw = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
    if (raw.includes('permission-denied') || raw.includes('missing or insufficient permissions')) {
      throw new Error(
        'Não foi possível salvar a avaliação. Verifique se as avaliações estão ativadas e se este aparelho já avaliou este item.'
      );
    }
    handleFirestoreError(err, OperationType.WRITE, `sites/${safeSlug}/reviews/${reviewId}`);
  }
}

// --- Moderação pelo dono / admin ---
export async function listAllSiteReviewsForModeration(slug: string): Promise<SiteReviewItem[]> {
  const safeSlug = sanitizeReviewSlug(slug);
  if (!safeSlug) return [];

  const results: SiteReviewItem[] = [];
  const seen = new Set<string>();

  try {
    const snap = await getDocs(query(collection(db, 'sites', safeSlug, 'reviews'), limit(500)));
    for (const d of snap.docs) {
      const mapped = mapAnyReviewDoc(d.id, d.data(), 'sites');
      results.push(mapped);
      seen.add(`${mapped.id}|${mapped.itemId}`);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `sites/${safeSlug}/reviews`);
  }

  // Inclui avaliações antigas ainda gravadas apenas em published_sites/{slug}/reviews
  try {
    const legacySnap = await getDocs(
      query(collection(db, 'published_sites', safeSlug, 'reviews'), limit(500))
    );
    for (const d of legacySnap.docs) {
      const mapped = mapAnyReviewDoc(d.id, d.data(), 'published_sites');
      if (!seen.has(`${mapped.id}|${mapped.itemId}`)) {
        results.push(mapped);
      }
    }
  } catch {
    // Sem avaliações legadas em published_sites
  }

  results.sort((a, b) => b.createdAtMs - a.createdAtMs);
  return results;
}

export async function recalculateRatingsSummary(slug: string): Promise<SiteRatingsSummary> {
  const safeSlug = sanitizeReviewSlug(slug);
  if (!safeSlug) return { items: {}, hasSummaryDoc: false };

  const allReviews = await listAllSiteReviewsForModeration(safeSlug);
  const items: Record<string, ItemRatingAggregate> = {};

  for (const rev of allReviews) {
    const key = sanitizeReviewItemId(rev.itemId);
    const prev = items[key] ?? { soma: 0, contagem: 0 };
    items[key] = {
      soma: prev.soma + clampNota(rev.nota),
      contagem: prev.contagem + 1,
    };
  }

  const summaryRef = doc(db, 'sites', safeSlug, 'ratings', 'summary');
  try {
    await setDoc(summaryRef, {
      items,
      lastItemId: '',
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `sites/${safeSlug}/ratings/summary`);
  }

  const summary: SiteRatingsSummary = { items, hasSummaryDoc: true };
  summaryMemoryCache.set(safeSlug, {
    summary,
    expiresAt: Date.now() + SUMMARY_CACHE_TTL_MS,
  });
  return summary;
}

export async function deleteReviewAndRecalculate(params: {
  slug: string;
  reviewId: string;
  source: 'sites' | 'published_sites';
}): Promise<SiteRatingsSummary> {
  const safeSlug = sanitizeReviewSlug(params.slug);
  if (!safeSlug) throw new Error('Slug inválido.');

  const colName = params.source === 'published_sites' ? 'published_sites' : 'sites';
  const targetPath = `${colName}/${safeSlug}/reviews/${params.reviewId}`;
  try {
    await deleteDoc(doc(db, colName, safeSlug, 'reviews', params.reviewId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, targetPath);
  }

  invalidateRatingsSummaryCache(safeSlug);
  return recalculateRatingsSummary(safeSlug);
}
