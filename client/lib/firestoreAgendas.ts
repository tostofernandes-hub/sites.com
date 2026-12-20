/**
 * /client/lib/firestoreAgendas.ts
 * Camada completa de persistência Firestore do módulo Agendamentos:
 * - CRUD e painel do dono (/agendas/{slug}, /dias/{dateStr}, /reservas/{id})
 * - Consultas pontuais sem listeners onSnapshot (cota gratuita) + cache de 2 min por dia
 * - Transações atômicas (runTransaction) para criar e cancelar agendamentos
 * - Cadastro, verificação, anonimização e exclusão de conta de cliente (/usuarios/{uid})
 * - Listagem paginada (20/página) para o painel Admin
 */
import { deleteUser, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  startAfter,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { normalizeEmail } from '../../shared/adminConfig.ts';
import {
  buildCoveredSlotKeys,
  buildDefaultHeroForBusiness,
  canCustomerCancelBooking,
  collectBookingSlotKeys,
  createDefaultWeeklySchedule,
  formatReviewerShortName,
  getSaoPauloNowParts,
  isIntervalFreeForProfessional,
  makeSlotKey,
  normalizeServiceBufferMin,
  normalizeServiceDurationMin,
  parseSlotKey,
  parseTimeToMinutes,
  resolveEffectiveScheduleForProfOnDate,
  sanitizeSlugPart,
  saoPauloDateTimeToEpochMs,
  type AgendaBooking,
  type AgendaBusinessType,
  type AgendaDayDoc,
  type AgendaDoc,
  type AgendaProfessional,
  type AgendaRatingSummary,
  type AgendaReview,
  type AgendaService,
  type AgendaSpecialDate,
  type AgendaVisualModel,
  type BookingStatus,
  type CustomerProfile,
  type LunchBreakConfig,
  type WeeklyScheduleMap,
} from '../../shared/agendamentoModels.ts';
import { sanitizeThemeOverrides } from '../../shared/themeColors.ts';
import type { SiteThemeOverrides } from '../types.ts';
import { db, handleFirestoreError, OperationType, signOutFirebase } from './firebase.ts';

const DAY_CACHE_TTL_MS = 2 * 60 * 1000; // 2 minutos em memória

interface CachedDayEntry {
  fetchedAtMs: number;
  data: AgendaDayDoc | null;
}

const dayCache = new Map<string, CachedDayEntry>();

function toIsoDate(ts: unknown): string {
  if (ts instanceof Timestamp) return ts.toDate().toISOString();
  if (typeof ts === 'string') return ts;
  return new Date().toISOString();
}

function toEpochMs(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  if (typeof ts === 'number' && Number.isFinite(ts)) return ts;
  if (typeof ts === 'string') {
    const parsed = Date.parse(ts);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value && typeof value === 'object' && !(value instanceof Timestamp)) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

function mapDocToAgenda(slug: string, data: DocumentData): AgendaDoc {
  const bType = (data.businessType || 'barbearia') as AgendaBusinessType;
  const vModel = (data.visualModel || 'barbearia') as AgendaVisualModel;
  const slotNum = Number(data.slotMinutos);
  const slotMinutos: 15 | 30 | 60 = slotNum === 15 || slotNum === 60 ? slotNum : 30;

  return {
    id: slug,
    slug: String(data.slug || slug),
    ownerId: String(data.ownerId || ''),
    ownerEmail: String(data.ownerEmail || ''),
    businessType: bType,
    visualModel: vModel,
    nome: String(data.nome || 'Agenda'),
    whatsapp: String(data.whatsapp || ''),
    endereco: String(data.endereco || ''),
    instagram: String(data.instagram || ''),
    sobre: typeof data.sobre === 'string' ? data.sobre.slice(0, 280) : '',
    heroImage: String(data.heroImage || buildDefaultHeroForBusiness(bType)),
    theme: sanitizeThemeOverrides(data.theme),
    servicos: Array.isArray(data.servicos)
      ? data.servicos.map((s: Record<string, unknown>, idx: number) => ({
          id: String(s.id || `srv_${idx + 1}`),
          nome: String(s.nome || 'Serviço'),
          duracaoMin: normalizeServiceDurationMin(Number(s.duracaoMin) || 30),
          bufferMin: normalizeServiceBufferMin(Number(s.bufferMin)),
          ativo: s.ativo !== false,
          preco: Number(s.preco) || 0,
          descricao: String(s.descricao || ''),
        }))
      : [],
    profissionais: Array.isArray(data.profissionais) && data.profissionais.length > 0
      ? data.profissionais.map((p: Record<string, unknown>, idx: number) => ({
          id: String(p.id || `prof_${idx + 1}`),
          nome: String(p.nome || 'Profissional'),
          fotoUrl: p.fotoUrl ? String(p.fotoUrl) : undefined,
          especialidade: p.especialidade ? String(p.especialidade) : undefined,
          usaHorarioCasa: p.usaHorarioCasa !== false,
          horarioSemana: p.horarioSemana ? (p.horarioSemana as WeeklyScheduleMap) : undefined,
        }))
      : [{ id: 'prof_1', nome: 'Atendimento', usaHorarioCasa: true }],
    horarioSemana: (data.horarioSemana || createDefaultWeeklySchedule()) as WeeklyScheduleMap,
    almoco: (data.almoco || { enabled: true, start: '12:00', end: '13:00' }) as LunchBreakConfig,
    slotMinutos,
    antecedenciaMin: Number.isFinite(Number(data.antecedenciaMin)) ? Number(data.antecedenciaMin) : 120,
    diasAFrente: Number.isFinite(Number(data.diasAFrente)) ? Number(data.diasAFrente) : 30,
    cancelamentoPrazoMin: Number.isFinite(Number(data.cancelamentoPrazoMin))
      ? Number(data.cancelamentoPrazoMin)
      : 120,
    diasBloqueados: Array.isArray(data.diasBloqueados)
      ? data.diasBloqueados.map((d: unknown) => String(d))
      : [],
    datasEspeciais: Array.isArray(data.datasEspeciais)
      ? data.datasEspeciais.map((ex: Record<string, unknown>, idx: number) => ({
          id: String(ex.id || `ex_${idx + 1}`),
          dateStr: String(ex.dateStr || ''),
          tipo: (ex.tipo || 'fechado') as AgendaSpecialDate['tipo'],
          open: ex.open ? String(ex.open) : undefined,
          close: ex.close ? String(ex.close) : undefined,
          pausas: Array.isArray(ex.pausas)
            ? (ex.pausas as Array<Record<string, unknown>>)
                .slice(0, 2)
                .map((p) => ({ start: String(p.start || ''), end: String(p.end || '') }))
            : undefined,
          profissionalId: ex.profissionalId ? String(ex.profissionalId) : undefined,
          motivo: ex.motivo ? String(ex.motivo) : undefined,
        }))
      : [],
    reviewsEnabled: data.reviewsEnabled !== false,
    publicado: data.publicado !== false,
    lastOwnerSeenAtIso: data.lastOwnerSeenAt ? toIsoDate(data.lastOwnerSeenAt) : undefined,
    createdAtIso: toIsoDate(data.createdAt),
    updatedAtIso: toIsoDate(data.updatedAt),
  };
}

function mapDocToBooking(id: string, data: DocumentData): AgendaBooking {
  const dataStr = String(data.dataStr || '');
  const horaInicio = String(data.horaInicio || '09:00');
  const rawMs = toEpochMs(data.dataHora);
  const dataHoraMs = rawMs > 0 ? rawMs : saoPauloDateTimeToEpochMs(dataStr, horaInicio);

  return {
    id,
    agendaSlug: String(data.agendaSlug || ''),
    customerUid: String(data.customerUid || ''),
    nome: String(data.nome || ''),
    whatsapp: String(data.whatsapp || ''),
    email: String(data.email || ''),
    servicos: Array.isArray(data.servicos)
      ? data.servicos.map((s: Record<string, unknown>, idx: number) => ({
          id: String(s.id || `s_${idx}`),
          nome: String(s.nome || 'Serviço'),
          duracaoMin: Number(s.duracaoMin) || 30,
          bufferMin: s.bufferMin !== undefined ? normalizeServiceBufferMin(Number(s.bufferMin)) : undefined,
          preco: Number(s.preco) || 0,
        }))
      : [],
    profissionalId: String(data.profissionalId || ''),
    profissionalNome: String(data.profissionalNome || ''),
    dataStr,
    horaInicio,
    slotKey: String(data.slotKey || ''),
    slotKeys: Array.isArray(data.slotKeys)
      ? data.slotKeys.map((k: unknown) => String(k)).slice(0, 40)
      : undefined,
    dataHoraMs,
    duracaoMin: Number(data.duracaoMin) || 30,
    total: Number(data.total) || 0,
    status: (data.status || 'confirmado') as BookingStatus,
    motivoCancelamento: data.motivoCancelamento ? String(data.motivoCancelamento) : undefined,
    foraDoNovoHorario: data.foraDoNovoHorario === true,
    anonymized: data.anonymized === true,
    reviewed: data.reviewed === true,
    isManual: data.isManual === true,
    createdAtIso: toIsoDate(data.createdAt),
    updatedAtIso: toIsoDate(data.updatedAt),
  };
}

export function invalidateAgendaDayCache(slug: string, dateStr?: string): void {
  if (dateStr) {
    dayCache.delete(`${slug}|${dateStr}`);
    return;
  }
  const prefix = `${slug}|`;
  for (const key of dayCache.keys()) {
    if (key.startsWith(prefix)) {
      dayCache.delete(key);
    }
  }
}

export async function generateUniqueAgendaSlug(name: string): Promise<string> {
  const base = sanitizeSlugPart(name);
  let candidate = base;
  let suffix = 2;

  while (suffix < 100) {
    const snap = await getDoc(doc(db, 'agendas', candidate));
    if (!snap.exists()) return candidate;
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
  return `${base}-${Date.now().toString(36).slice(-4)}`;
}

// ============================================================
// OPERAÇÕES DO DONO (sites.com)
// ============================================================

export async function listOwnerAgendas(ownerUid: string): Promise<AgendaDoc[]> {
  const path = 'agendas';
  try {
    const snap = await getDocs(
      query(collection(db, path), where('ownerId', '==', ownerUid), limit(50))
    );
    return snap.docs
      .map((d) => mapDocToAgenda(d.id, d.data()))
      .sort((a, b) => b.updatedAtIso.localeCompare(a.updatedAtIso));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export interface CreateAgendaPayload {
  ownerId: string;
  ownerEmail: string;
  businessType: AgendaBusinessType;
  visualModel: AgendaVisualModel;
  nome: string;
  whatsapp: string;
  endereco: string;
  instagram: string;
  sobre?: string;
  heroImage?: string;
  theme?: SiteThemeOverrides;
  servicos: AgendaService[];
  profissionais: AgendaProfessional[];
  horarioSemana: WeeklyScheduleMap;
  almoco: LunchBreakConfig;
  slotMinutos: 15 | 30 | 60;
  antecedenciaMin: number;
  diasAFrente: number;
  cancelamentoPrazoMin: number;
  reviewsEnabled?: boolean;
  publicado?: boolean;
}

export async function createAgendaInFirestore(payload: CreateAgendaPayload): Promise<AgendaDoc> {
  const slug = await generateUniqueAgendaSlug(payload.nome);
  const path = `agendas/${slug}`;
  const cleanTheme = sanitizeThemeOverrides(payload.theme);
  const heroImage = payload.heroImage?.trim() || buildDefaultHeroForBusiness(payload.businessType);

  const docData: Record<string, unknown> = {
    slug,
    ownerId: payload.ownerId,
    ownerEmail: normalizeEmail(payload.ownerEmail).slice(0, 200),
    businessType: payload.businessType,
    visualModel: payload.visualModel,
    nome: payload.nome.trim().slice(0, 120),
    whatsapp: payload.whatsapp.trim().slice(0, 40),
    endereco: payload.endereco.trim().slice(0, 240),
    instagram: payload.instagram.trim().slice(0, 120),
    ...(payload.sobre !== undefined ? { sobre: payload.sobre.trim().slice(0, 280) } : {}),
    heroImage: heroImage.slice(0, 500),
    ...(cleanTheme ? { theme: cleanTheme } : {}),
    servicos: stripUndefinedDeep(payload.servicos.slice(0, 100)),
    profissionais: stripUndefinedDeep(
      (payload.profissionais.length > 0
        ? payload.profissionais
        : [{ id: 'prof_1', nome: 'Atendimento' }]
      ).slice(0, 50)
    ),
    horarioSemana: stripUndefinedDeep(payload.horarioSemana),
    almoco: stripUndefinedDeep(payload.almoco),
    slotMinutos: payload.slotMinutos,
    antecedenciaMin: Math.max(0, Math.min(43200, Math.round(payload.antecedenciaMin))),
    diasAFrente: Math.max(1, Math.min(180, Math.round(payload.diasAFrente))),
    cancelamentoPrazoMin: Math.max(0, Math.min(10080, Math.round(payload.cancelamentoPrazoMin))),
    diasBloqueados: [],
    datasEspeciais: [],
    reviewsEnabled: payload.reviewsEnabled !== false,
    publicado: payload.publicado !== false,
    lastOwnerSeenAt: serverTimestamp(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'agendas', slug), docData);
    const snap = await getDoc(doc(db, 'agendas', slug));
    return mapDocToAgenda(slug, snap.data() || docData);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateAgendaInFirestore(
  slug: string,
  patch: Partial<{
    businessType: AgendaBusinessType;
    visualModel: AgendaVisualModel;
    nome: string;
    whatsapp: string;
    endereco: string;
    instagram: string;
    sobre: string;
    heroImage: string;
    theme: SiteThemeOverrides | null;
    servicos: AgendaService[];
    profissionais: AgendaProfessional[];
    horarioSemana: WeeklyScheduleMap;
    almoco: LunchBreakConfig;
    slotMinutos: 15 | 30 | 60;
    antecedenciaMin: number;
    diasAFrente: number;
    cancelamentoPrazoMin: number;
    diasBloqueados: string[];
    datasEspeciais: AgendaSpecialDate[];
    reviewsEnabled: boolean;
    publicado: boolean;
  }>
): Promise<AgendaDoc> {
  const path = `agendas/${slug}`;
  const updates: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (patch.businessType !== undefined) updates.businessType = patch.businessType;
  if (patch.visualModel !== undefined) updates.visualModel = patch.visualModel;
  if (patch.nome !== undefined) updates.nome = patch.nome.trim().slice(0, 120);
  if (patch.whatsapp !== undefined) updates.whatsapp = patch.whatsapp.trim().slice(0, 40);
  if (patch.endereco !== undefined) updates.endereco = patch.endereco.trim().slice(0, 240);
  if (patch.instagram !== undefined) updates.instagram = patch.instagram.trim().slice(0, 120);
  if (patch.sobre !== undefined) updates.sobre = patch.sobre.trim().slice(0, 280);
  if (patch.heroImage !== undefined) updates.heroImage = patch.heroImage.trim().slice(0, 500);
  if (patch.servicos !== undefined) updates.servicos = stripUndefinedDeep(patch.servicos.slice(0, 100));
  if (patch.profissionais !== undefined && patch.profissionais.length > 0) {
    updates.profissionais = stripUndefinedDeep(patch.profissionais.slice(0, 50));
  }
  if (patch.horarioSemana !== undefined) updates.horarioSemana = stripUndefinedDeep(patch.horarioSemana);
  if (patch.almoco !== undefined) updates.almoco = stripUndefinedDeep(patch.almoco);
  if (patch.slotMinutos !== undefined) updates.slotMinutos = patch.slotMinutos;
  if (patch.antecedenciaMin !== undefined) {
    updates.antecedenciaMin = Math.max(0, Math.min(43200, Math.round(patch.antecedenciaMin)));
  }
  if (patch.diasAFrente !== undefined) {
    updates.diasAFrente = Math.max(1, Math.min(180, Math.round(patch.diasAFrente)));
  }
  if (patch.cancelamentoPrazoMin !== undefined) {
    updates.cancelamentoPrazoMin = Math.max(0, Math.min(10080, Math.round(patch.cancelamentoPrazoMin)));
  }
  if (patch.diasBloqueados !== undefined) updates.diasBloqueados = patch.diasBloqueados.slice(0, 365);
  if (patch.datasEspeciais !== undefined) {
    updates.datasEspeciais = stripUndefinedDeep(patch.datasEspeciais.slice(0, 100));
  }
  if (patch.reviewsEnabled !== undefined) updates.reviewsEnabled = Boolean(patch.reviewsEnabled);
  if (patch.publicado !== undefined) updates.publicado = Boolean(patch.publicado);
  if (patch.theme !== undefined) {
    const clean = sanitizeThemeOverrides(patch.theme);
    updates.theme = clean ?? deleteField();
  }

  try {
    await updateDoc(doc(db, 'agendas', slug), updates);
    const snap = await getDoc(doc(db, 'agendas', slug));
    return mapDocToAgenda(slug, snap.data() || {});
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function markBookingsScheduleConflictFlags(
  slug: string,
  conflictIds: string[],
  clearedIds: string[] = []
): Promise<void> {
  if (conflictIds.length === 0 && clearedIds.length === 0) return;
  try {
    const operations: Array<{ id: string; flag: boolean }> = [
      ...conflictIds.map((id) => ({ id, flag: true })),
      ...clearedIds.map((id) => ({ id, flag: false })),
    ];
    for (let i = 0; i < operations.length; i += 400) {
      const batch = writeBatch(db);
      for (const op of operations.slice(i, i + 400)) {
        batch.update(doc(db, 'agendas', slug, 'reservas', op.id), {
          foraDoNovoHorario: op.flag,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `agendas/${slug}/reservas`);
  }
}

export async function deleteAgendaInFirestore(slug: string): Promise<void> {
  const path = `agendas/${slug}`;
  try {
    const refs: Array<ReturnType<typeof doc>> = [];
    for (const sub of ['dias', 'reservas', 'avaliacoes', 'resumo'] as const) {
      const snap = await getDocs(query(collection(db, 'agendas', slug, sub), limit(500)));
      snap.forEach((d) => refs.push(d.ref));
    }
    for (let i = 0; i < refs.length; i += 400) {
      const batch = writeBatch(db);
      for (const r of refs.slice(i, i + 400)) batch.delete(r);
      await batch.commit();
    }
    await deleteDoc(doc(db, 'agendas', slug));
    invalidateAgendaDayCache(slug);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function getAgendaBySlugForOwner(slug: string): Promise<AgendaDoc | null> {
  const path = `agendas/${slug}`;
  try {
    const snap = await getDoc(doc(db, 'agendas', slug));
    if (!snap.exists()) return null;
    return mapDocToAgenda(slug, snap.data());
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function listAgendaBookingsForOwner(
  slug: string,
  options?: { fromToday?: boolean; limitCount?: number }
): Promise<AgendaBooking[]> {
  const path = `agendas/${slug}/reservas`;
  const limitCount = Math.min(50, Math.max(1, options?.limitCount ?? 50));
  const spToday = getSaoPauloNowParts().dateStr;

  try {
    const q = options?.fromToday
      ? query(collection(db, path), where('dataStr', '>=', spToday), limit(limitCount))
      : query(collection(db, path), limit(limitCount));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapDocToBooking(d.id, d.data()))
      .sort((a, b) => a.dataHoraMs - b.dataHoraMs);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function countNewBookingsAndMarkSeen(agenda: AgendaDoc): Promise<number> {
  const path = `agendas/${agenda.slug}/reservas`;
  try {
    const snap = await getDocs(
      query(collection(db, path), where('status', '==', 'confirmado'), limit(50))
    );
    const seenIso = agenda.lastOwnerSeenAtIso || '';
    let newCount = 0;
    snap.forEach((d) => {
      const createdIso = toIsoDate(d.data().createdAt);
      if (!seenIso || createdIso > seenIso) {
        newCount += 1;
      }
    });

    await updateDoc(doc(db, 'agendas', agenda.slug), {
      lastOwnerSeenAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return newCount;
  } catch {
    return 0;
  }
}

function removeBookingSlotsFromMap(
  slots: Record<string, string>,
  booking: AgendaBooking,
  slotStep = 30
): boolean {
  let changed = false;
  const keysToDelete = collectBookingSlotKeys(booking, slotStep);
  for (const k of keysToDelete) {
    if (k in slots) {
      delete slots[k];
      changed = true;
    }
  }
  const ownerMarker = booking.isManual ? `MANUAL_${booking.id}` : booking.customerUid;
  const bStart = parseTimeToMinutes(booking.horaInicio);
  const bEnd = bStart + (booking.duracaoMin || slotStep);
  if (bStart >= 0 && ownerMarker) {
    for (const [k, v] of Object.entries(slots)) {
      if (v !== ownerMarker) continue;
      const parsed = parseSlotKey(k, v, slotStep);
      if (
        parsed &&
        parsed.profId === booking.profissionalId &&
        parsed.startMin >= bStart &&
        parsed.startMin < bEnd
      ) {
        delete slots[k];
        changed = true;
      }
    }
  }
  return changed;
}

export async function createManualBookingTransaction(params: {
  agenda: AgendaDoc;
  nome: string;
  whatsapp: string;
  email: string;
  servicos: AgendaBooking['servicos'];
  profId: string;
  profName: string;
  dataStr: string;
  horaInicio: string;
  duracaoMin: number;
  total: number;
}): Promise<AgendaBooking> {
  const { agenda, nome, whatsapp, email, servicos, profId, profName, dataStr, horaInicio, duracaoMin, total } =
    params;
  const bookingId = `manual_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const { primaryKey, allKeys } = buildCoveredSlotKeys(
    horaInicio,
    profId,
    duracaoMin,
    agenda.slotMinutos
  );
  const dataHoraMs = saoPauloDateTimeToEpochMs(dataStr, horaInicio);
  const dayRef = doc(db, 'agendas', agenda.slug, 'dias', dataStr);
  const reservaRef = doc(db, 'agendas', agenda.slug, 'reservas', bookingId);

  try {
    await runTransaction(db, async (tx) => {
      const daySnap = await tx.get(dayRef);
      const dayData = daySnap.exists() ? daySnap.data() : null;
      if (dayData?.blockedAllDay) {
        throw new Error('Este dia está fechado para bloqueios.');
      }
      const existingSlots = (dayData?.slots || {}) as Record<string, string>;
      if (allKeys.some((k) => k in existingSlots)) {
        throw new Error('Este horário já está ocupado ou bloqueado.');
      }

      const parsedSlots = Object.entries(existingSlots)
        .map(([k, v]) => parseSlotKey(k, v, agenda.slotMinutos))
        .filter((x): x is NonNullable<typeof x> => Boolean(x));

      const startMin = parseTimeToMinutes(horaInicio);
      const eff = resolveEffectiveScheduleForProfOnDate(agenda, dataStr, profId, {
        dateStr: dataStr,
        slots: existingSlots,
        blockedAllDay: Boolean(dayData?.blockedAllDay),
      });

      const isFree = isIntervalFreeForProfessional({
        startMin,
        durationMin: duracaoMin,
        profId,
        parsedSlots,
        pausas: [],
        openMin: 0,
        closeMin: eff.isOpen ? Math.max(eff.closeMin, startMin + duracaoMin) : 24 * 60,
      });

      if (!isFree) {
        throw new Error('Este horário já está ocupado ou bloqueado.');
      }

      const nextSlots = { ...existingSlots };
      for (const k of allKeys) {
        nextSlots[k] = `MANUAL_${bookingId}`;
      }

      tx.set(dayRef, {
        dateStr: dataStr,
        slots: nextSlots,
        ...(dayData?.blockedAllDay !== undefined ? { blockedAllDay: Boolean(dayData.blockedAllDay) } : {}),
      });

      tx.set(reservaRef, {
        agendaSlug: agenda.slug,
        customerUid: 'manual_walkin',
        nome: nome.trim().slice(0, 120),
        whatsapp: whatsapp.trim().slice(0, 40),
        email: email.trim().slice(0, 200),
        servicos: stripUndefinedDeep(servicos),
        profissionalId: profId,
        profissionalNome: profName,
        dataStr,
        horaInicio,
        slotKey: primaryKey,
        slotKeys: allKeys,
        dataHora: Timestamp.fromMillis(dataHoraMs),
        duracaoMin,
        total,
        status: 'confirmado',
        isManual: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    invalidateAgendaDayCache(agenda.slug, dataStr);
    const snap = await getDoc(reservaRef);
    return mapDocToBooking(bookingId, snap.data() || {});
  } catch (err) {
    if (err instanceof Error && (err.message.includes('ocupado') || err.message.includes('fechado'))) {
      throw err;
    }
    handleFirestoreError(err, OperationType.WRITE, `agendas/${agenda.slug}/reservas/${bookingId}`);
  }
}

export async function updateBookingStatusByOwner(params: {
  slug: string;
  booking: AgendaBooking;
  status: BookingStatus;
  motivoCancelamento?: string;
  slotMinutos?: number;
}): Promise<void> {
  const { slug, booking, status, motivoCancelamento, slotMinutos = 30 } = params;
  const reservaRef = doc(db, 'agendas', slug, 'reservas', booking.id);
  const dayRef = doc(db, 'agendas', slug, 'dias', booking.dataStr);

  try {
    await runTransaction(db, async (tx) => {
      const resSnap = await tx.get(reservaRef);
      if (!resSnap.exists()) {
        throw new Error('Reserva não encontrada.');
      }

      if (status === 'cancelado_estabelecimento' || status === 'cancelado_cliente') {
        const daySnap = await tx.get(dayRef);
        if (daySnap.exists()) {
          const slots = { ...((daySnap.data().slots || {}) as Record<string, string>) };
          if (removeBookingSlotsFromMap(slots, booking, slotMinutos)) {
            tx.update(dayRef, { slots });
          }
        }
      }

      const updatePayload: Record<string, unknown> = {
        status,
        updatedAt: serverTimestamp(),
      };
      if (motivoCancelamento !== undefined) {
        updatePayload.motivoCancelamento = motivoCancelamento.trim().slice(0, 300);
      }
      tx.update(reservaRef, updatePayload);
    });

    invalidateAgendaDayCache(slug, booking.dataStr);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `agendas/${slug}/reservas/${booking.id}`);
  }
}

export async function rescheduleBookingByOwnerTransaction(params: {
  agenda: AgendaDoc;
  booking: AgendaBooking;
  nextDateStr: string;
  nextHora: string;
  nextProfId: string;
  nextProfName: string;
}): Promise<void> {
  const { agenda, booking, nextDateStr, nextHora, nextProfId, nextProfName } = params;
  const oldDayRef = doc(db, 'agendas', agenda.slug, 'dias', booking.dataStr);
  const newDayRef = doc(db, 'agendas', agenda.slug, 'dias', nextDateStr);
  const reservaRef = doc(db, 'agendas', agenda.slug, 'reservas', booking.id);
  const { primaryKey: newSlotKey, allKeys: newAllKeys } = buildCoveredSlotKeys(
    nextHora,
    nextProfId,
    booking.duracaoMin,
    agenda.slotMinutos
  );
  const nextDataHoraMs = saoPauloDateTimeToEpochMs(nextDateStr, nextHora);

  try {
    await runTransaction(db, async (tx) => {
      const sameDay = booking.dataStr === nextDateStr;
      const oldDaySnap = await tx.get(oldDayRef);
      const newDaySnap = sameDay ? oldDaySnap : await tx.get(newDayRef);

      const newDayData = newDaySnap.exists() ? newDaySnap.data() : null;
      if (newDayData?.blockedAllDay) {
        throw new Error('O novo dia selecionado está bloqueado.');
      }

      const rawTargetSlots = { ...((newDayData?.slots || {}) as Record<string, string>) };
      if (sameDay) {
        removeBookingSlotsFromMap(rawTargetSlots, booking, agenda.slotMinutos);
      }

      const parsedSlots = Object.entries(rawTargetSlots)
        .map(([k, v]) => parseSlotKey(k, v, agenda.slotMinutos))
        .filter((x): x is NonNullable<typeof x> => Boolean(x));

      const eff = resolveEffectiveScheduleForProfOnDate(agenda, nextDateStr, nextProfId, {
        dateStr: nextDateStr,
        slots: rawTargetSlots,
        blockedAllDay: Boolean(newDayData?.blockedAllDay),
      });
      if (!eff.isOpen) {
        throw new Error(eff.reason || 'Profissional ou estabelecimento fechado nesta data.');
      }

      const startMin = parseTimeToMinutes(nextHora);
      const isFree = isIntervalFreeForProfessional({
        startMin,
        durationMin: booking.duracaoMin,
        profId: nextProfId,
        parsedSlots,
        pausas: eff.pausas,
        openMin: eff.openMin,
        closeMin: eff.closeMin,
      });

      if (!isFree) {
        throw new Error('O novo horário selecionado já está ocupado ou fora do expediente.');
      }

      if (!sameDay && oldDaySnap.exists()) {
        const oldSlots = { ...((oldDaySnap.data().slots || {}) as Record<string, string>) };
        removeBookingSlotsFromMap(oldSlots, booking, agenda.slotMinutos);
        tx.update(oldDayRef, { slots: oldSlots });
      }

      const marker = booking.isManual ? `MANUAL_${booking.id}` : booking.customerUid;
      for (const k of newAllKeys) {
        rawTargetSlots[k] = marker;
      }

      tx.set(newDayRef, {
        dateStr: nextDateStr,
        slots: rawTargetSlots,
        ...(newDayData?.blockedAllDay !== undefined
          ? { blockedAllDay: Boolean(newDayData.blockedAllDay) }
          : {}),
      });

      tx.update(reservaRef, {
        dataStr: nextDateStr,
        horaInicio: nextHora,
        profissionalId: nextProfId,
        profissionalNome: nextProfName,
        slotKey: newSlotKey,
        slotKeys: newAllKeys,
        foraDoNovoHorario: false,
        dataHora: Timestamp.fromMillis(nextDataHoraMs),
        status: 'confirmado',
        updatedAt: serverTimestamp(),
      });
    });

    invalidateAgendaDayCache(agenda.slug, booking.dataStr);
    invalidateAgendaDayCache(agenda.slug, nextDateStr);
  } catch (err) {
    if (
      err instanceof Error &&
      (err.message.includes('ocupado') ||
        err.message.includes('bloqueado') ||
        err.message.includes('fechado'))
    ) {
      throw err;
    }
    handleFirestoreError(err, OperationType.UPDATE, `agendas/${agenda.slug}/reservas/${booking.id}`);
  }
}

export async function toggleOwnerSlotBlock(params: {
  slug: string;
  dateStr: string;
  hora: string;
  profId: string;
  slotMinutos: number;
  block: boolean;
}): Promise<AgendaDayDoc> {
  const { slug, dateStr, hora, profId, slotMinutos, block } = params;
  const dayRef = doc(db, 'agendas', slug, 'dias', dateStr);
  const key = makeSlotKey(hora, profId, slotMinutos);

  try {
    let resultDay: AgendaDayDoc = { dateStr, slots: {} };
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(dayRef);
      const data = snap.exists() ? snap.data() : null;
      const slots = { ...((data?.slots || {}) as Record<string, string>) };

      if (block) {
        slots[key] = 'BLOCKED_OWNER';
      } else {
        // Remove qualquer bloqueio do dono que comece nesse horário e profissional
        for (const k of Object.keys(slots)) {
          if ((k === `${hora}|${profId}` || k.startsWith(`${hora}|${profId}|`)) && slots[k] === 'BLOCKED_OWNER') {
            delete slots[k];
          }
        }
      }

      const payload: AgendaDayDoc = {
        dateStr,
        slots,
        ...(data?.blockedAllDay !== undefined ? { blockedAllDay: Boolean(data.blockedAllDay) } : {}),
      };
      tx.set(dayRef, payload);
      resultDay = payload;
    });

    invalidateAgendaDayCache(slug, dateStr);
    return resultDay;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `agendas/${slug}/dias/${dateStr}`);
  }
}

export async function toggleOwnerDayOff(params: {
  agenda: AgendaDoc;
  dateStr: string;
  closed: boolean;
}): Promise<AgendaDoc> {
  const { agenda, dateStr, closed } = params;
  const nextBlocked = closed
    ? Array.from(new Set([...(agenda.diasBloqueados || []), dateStr]))
    : (agenda.diasBloqueados || []).filter((d) => d !== dateStr);

  const dayRef = doc(db, 'agendas', agenda.slug, 'dias', dateStr);
  try {
    const daySnap = await getDoc(dayRef);
    const existingSlots = daySnap.exists() ? ((daySnap.data().slots || {}) as Record<string, string>) : {};
    await setDoc(dayRef, {
      dateStr,
      slots: existingSlots,
      blockedAllDay: closed,
    });
    invalidateAgendaDayCache(agenda.slug, dateStr);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `agendas/${agenda.slug}/dias/${dateStr}`);
  }

  return updateAgendaInFirestore(agenda.slug, { diasBloqueados: nextBlocked });
}

// ============================================================
// LISTAGEM PAGINADA DO PAINEL ADMIN (20 POR PÁGINA)
// ============================================================

export interface AdminAgendaRecord {
  slug: string;
  nome: string;
  ownerId: string;
  ownerEmail: string;
  businessType: AgendaBusinessType;
  publicado: boolean;
  totalBookings: number;
  updatedAtIso: string;
}

export async function listAllAgendasPaginatedForAdmin(params?: {
  pageSize?: number;
  cursor?: QueryDocumentSnapshot<DocumentData> | null;
}): Promise<{
  items: AdminAgendaRecord[];
  lastCursor: QueryDocumentSnapshot<DocumentData> | null;
  hasMore: boolean;
  totalAgendasCount: number;
}> {
  const pageSize = params?.pageSize ?? 20;
  const cursor = params?.cursor ?? null;

  try {
    const listSnap = await getDocs(
      query(
        collection(db, 'agendas'),
        ...(cursor ? [startAfter(cursor)] : []),
        limit(pageSize)
      )
    );

    let totalAgendasCount = listSnap.docs.length;
    if (cursor || listSnap.docs.length >= pageSize) {
      try {
        const countSnap = await getDocs(query(collection(db, 'agendas'), limit(500)));
        totalAgendasCount = countSnap.size;
      } catch {
        totalAgendasCount = listSnap.docs.length;
      }
    }

    const items = await Promise.all(
      listSnap.docs.map(async (d) => {
        const data = d.data();
        let totalBookings = 0;
        try {
          const bookingSnap = await getDocs(
            query(collection(db, 'agendas', d.id, 'reservas'), limit(500))
          );
          totalBookings = bookingSnap.size;
        } catch {
          totalBookings = 0;
        }
        return {
          slug: d.id,
          nome: String(data.nome || d.id),
          ownerId: String(data.ownerId || ''),
          ownerEmail: String(data.ownerEmail || ''),
          businessType: (data.businessType || 'barbearia') as AgendaBusinessType,
          publicado: data.publicado !== false,
          totalBookings,
          updatedAtIso: toIsoDate(data.updatedAt || data.createdAt),
        };
      })
    );

    const lastCursor = listSnap.docs.length > 0 ? listSnap.docs[listSnap.docs.length - 1] : null;
    return {
      items,
      lastCursor,
      hasMore: listSnap.docs.length >= pageSize,
      totalAgendasCount,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'agendas');
  }
}

// ============================================================
// LEITURA PÚBLICA (/a/:slug) COM CACHE DE 2 MIN (SEM onSnapshot)
// ============================================================

export async function getPublicAgendaBySlug(slug: string): Promise<AgendaDoc | null> {
  const safeSlug = slug.trim().toLowerCase();
  if (!safeSlug) return null;
  try {
    const snap = await getDoc(doc(db, 'agendas', safeSlug));
    if (!snap.exists()) return null;
    const data = snap.data();
    if (data.publicado !== true) return null;
    return mapDocToAgenda(safeSlug, data);
  } catch {
    return null;
  }
}

export async function getAgendaDayWithCache(
  slug: string,
  dateStr: string,
  forceRefresh = false
): Promise<AgendaDayDoc | null> {
  const cacheKey = `${slug}|${dateStr}`;
  const now = Date.now();
  const cached = dayCache.get(cacheKey);
  if (!forceRefresh && cached && now - cached.fetchedAtMs < DAY_CACHE_TTL_MS) {
    return cached.data;
  }

  try {
    const snap = await getDoc(doc(db, 'agendas', slug, 'dias', dateStr));
    const parsed: AgendaDayDoc | null = snap.exists()
      ? {
          dateStr,
          slots: ((snap.data().slots || {}) as Record<string, string>),
          blockedAllDay: snap.data().blockedAllDay === true,
        }
      : null;

    dayCache.set(cacheKey, { fetchedAtMs: now, data: parsed });
    return parsed;
  } catch {
    return null;
  }
}

const AGENDA_SUMMARY_CACHE_TTL_MS = 5 * 60 * 1000;
const agendaSummaryCache = new Map<string, { fetchedAtMs: number; data: AgendaRatingSummary }>();

export function invalidateAgendaSummaryCache(slug?: string): void {
  if (!slug) {
    agendaSummaryCache.clear();
    return;
  }
  agendaSummaryCache.delete(slug);
}

function mapAgendaReviewDoc(id: string, data: DocumentData, fallbackSlug: string): AgendaReview {
  const rawStars = typeof data.nota === 'number' ? data.nota : Number(data.stars);
  const stars = Number.isFinite(rawStars) ? Math.max(1, Math.min(5, Math.round(rawStars))) : 5;
  const rawComment = typeof data.comentario === 'string' ? data.comentario : String(data.comment ?? '');
  return {
    id,
    agendaSlug: String(data.agendaSlug || fallbackSlug),
    bookingId: String(data.bookingId || id),
    customerUid: String(data.customerUid || ''),
    customerName: formatReviewerShortName(String(data.customerName || 'Cliente')),
    stars,
    comment: rawComment.trim().slice(0, 500),
    createdAtIso: toIsoDate(data.createdAt),
  };
}

export async function getAgendaRatingSummaryCached(
  slug: string,
  forceRefresh = false
): Promise<AgendaRatingSummary> {
  if (!slug) return { soma: 0, contagem: 0, hasSummaryDoc: false };
  const cached = agendaSummaryCache.get(slug);
  if (!forceRefresh && cached && Date.now() - cached.fetchedAtMs < AGENDA_SUMMARY_CACHE_TTL_MS) {
    return cached.data;
  }
  try {
    const snap = await getDoc(doc(db, 'agendas', slug, 'resumo', 'geral'));
    const data: AgendaRatingSummary = snap.exists()
      ? {
          soma: Math.max(0, Math.round(Number(snap.data()?.soma) || 0)),
          contagem: Math.max(0, Math.round(Number(snap.data()?.contagem) || 0)),
          hasSummaryDoc: true,
        }
      : { soma: 0, contagem: 0, hasSummaryDoc: false };
    agendaSummaryCache.set(slug, { fetchedAtMs: Date.now(), data });
    return data;
  } catch {
    return cached?.data ?? { soma: 0, contagem: 0, hasSummaryDoc: false };
  }
}

export interface AgendaReviewsPageResult {
  items: AgendaReview[];
  lastCursor: QueryDocumentSnapshot<DocumentData> | null;
  hasMore: boolean;
}

export async function listPublicAgendaReviewsPage(
  slug: string,
  pageSize = 10,
  cursor: QueryDocumentSnapshot<DocumentData> | null = null
): Promise<AgendaReviewsPageResult> {
  if (!slug) return { items: [], lastCursor: null, hasMore: false };
  const colRef = collection(db, 'agendas', slug, 'avaliacoes');
  try {
    const q = query(
      colRef,
      orderBy('createdAt', 'desc'),
      ...(cursor ? [startAfter(cursor)] : []),
      limit(pageSize + 1)
    );
    const snap = await getDocs(q);
    const hasMore = snap.docs.length > pageSize;
    const docs = hasMore ? snap.docs.slice(0, pageSize) : snap.docs;
    return {
      items: docs.map((d) => mapAgendaReviewDoc(d.id, d.data(), slug)),
      lastCursor: docs.length > 0 ? docs[docs.length - 1] : null,
      hasMore,
    };
  } catch {
    if (cursor) return { items: [], lastCursor: null, hasMore: false };
    try {
      const fallbackSnap = await getDocs(query(colRef, limit(50)));
      const sorted = fallbackSnap.docs
        .map((d) => mapAgendaReviewDoc(d.id, d.data(), slug))
        .sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
      return {
        items: sorted.slice(0, pageSize),
        lastCursor: null,
        hasMore: false,
      };
    } catch {
      return { items: [], lastCursor: null, hasMore: false };
    }
  }
}

export async function listPublicAgendaReviews(slug: string): Promise<AgendaReview[]> {
  const page = await listPublicAgendaReviewsPage(slug, 30, null);
  return page.items;
}

export async function listAllAgendaReviewsForOwner(slug: string): Promise<AgendaReview[]> {
  if (!slug) return [];
  try {
    const snap = await getDocs(query(collection(db, 'agendas', slug, 'avaliacoes'), limit(300)));
    return snap.docs
      .map((d) => mapAgendaReviewDoc(d.id, d.data(), slug))
      .sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `agendas/${slug}/avaliacoes`);
  }
}

export async function recalculateAgendaRatingSummary(slug: string): Promise<AgendaRatingSummary> {
  if (!slug) return { soma: 0, contagem: 0, hasSummaryDoc: false };
  const allReviews = await listAllAgendaReviewsForOwner(slug);
  const contagem = allReviews.length;
  const soma = allReviews.reduce((acc, rev) => acc + Math.max(1, Math.min(5, Math.round(rev.stars))), 0);

  const resumoRef = doc(db, 'agendas', slug, 'resumo', 'geral');
  try {
    await setDoc(resumoRef, {
      soma,
      contagem,
      lastReviewId: '',
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `agendas/${slug}/resumo/geral`);
  }

  const next: AgendaRatingSummary = { soma, contagem, hasSummaryDoc: true };
  agendaSummaryCache.set(slug, { fetchedAtMs: Date.now(), data: next });
  return next;
}

export async function deleteAgendaReviewAndRecalculate(
  slug: string,
  reviewId: string
): Promise<AgendaRatingSummary> {
  const path = `agendas/${slug}/avaliacoes/${reviewId}`;
  try {
    await deleteDoc(doc(db, 'agendas', slug, 'avaliacoes', reviewId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
  invalidateAgendaSummaryCache(slug);
  return recalculateAgendaRatingSummary(slug);
}

// ============================================================
// CLIENTES (/usuarios/{uid}) + TRANSAÇÕES DO CLIENTE
// ============================================================

export async function getCustomerProfile(uid: string): Promise<CustomerProfile | null> {
  if (!uid) return null;
  try {
    const snap = await getDoc(doc(db, 'usuarios', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      uid: String(data.uid || uid),
      nome: String(data.nome || ''),
      whatsapp: String(data.whatsapp || ''),
      email: String(data.email || ''),
      lgpdConsent: data.lgpdConsent === true,
      lgpdAcceptedAtIso: toIsoDate(data.lgpdAcceptedAt),
      createdAtIso: toIsoDate(data.createdAt),
      updatedAtIso: toIsoDate(data.updatedAt),
    };
  } catch {
    return null;
  }
}

export async function saveCustomerProfile(params: {
  uid: string;
  nome: string;
  whatsapp: string;
  email: string;
  lgpdConsent: boolean;
}): Promise<CustomerProfile> {
  const path = `usuarios/${params.uid}`;
  if (!params.lgpdConsent) {
    throw new Error('É necessário aceitar os termos da LGPD para criar seu cadastro.');
  }
  const ref = doc(db, 'usuarios', params.uid);
  const normEmail = normalizeEmail(params.email);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: params.uid,
        nome: params.nome.trim().slice(0, 120),
        whatsapp: params.whatsapp.trim().slice(0, 30),
        email: normEmail,
        lgpdConsent: true,
        lgpdAcceptedAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        nome: params.nome.trim().slice(0, 120),
        whatsapp: params.whatsapp.trim().slice(0, 30),
        email: normEmail,
        lgpdConsent: true,
        updatedAt: serverTimestamp(),
      });
    }

    const updated = await getDoc(ref);
    const data = updated.data() || {};
    return {
      uid: params.uid,
      nome: String(data.nome || params.nome),
      whatsapp: String(data.whatsapp || params.whatsapp),
      email: String(data.email || normEmail),
      lgpdConsent: true,
      lgpdAcceptedAtIso: toIsoDate(data.lgpdAcceptedAt),
      createdAtIso: toIsoDate(data.createdAt),
      updatedAtIso: toIsoDate(data.updatedAt),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function listCustomerBookingsForAgenda(
  slug: string,
  customerUid: string
): Promise<AgendaBooking[]> {
  if (!slug || !customerUid) return [];
  try {
    const snap = await getDocs(
      query(
        collection(db, 'agendas', slug, 'reservas'),
        where('customerUid', '==', customerUid),
        limit(20)
      )
    );
    return snap.docs
      .map((d) => mapDocToBooking(d.id, d.data()))
      .sort((a, b) => b.dataHoraMs - a.dataHoraMs);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `agendas/${slug}/reservas`);
  }
}

export async function createCustomerBookingTransaction(params: {
  agenda: AgendaDoc;
  customerUid: string;
  nome: string;
  whatsapp: string;
  email: string;
  servicos: AgendaBooking['servicos'];
  profId: string;
  profName: string;
  dataStr: string;
  horaInicio: string;
  duracaoMin: number;
  total: number;
}): Promise<AgendaBooking> {
  const {
    agenda,
    customerUid,
    nome,
    whatsapp,
    email,
    servicos,
    profId,
    profName,
    dataStr,
    horaInicio,
    duracaoMin,
    total,
  } = params;

  // Limite anti-abuso: máximo de 3 agendamentos futuros confirmados por cliente nesta agenda
  const existingCustomerBookings = await listCustomerBookingsForAgenda(agenda.slug, customerUid);
  const nowMs = Date.now();
  const futureConfirmedCount = existingCustomerBookings.filter(
    (b) => b.status === 'confirmado' && b.dataHoraMs > nowMs
  ).length;
  if (futureConfirmedCount >= 3) {
    throw new Error(
      'Você já possui 3 agendamentos futuros confirmados. Conclua ou cancele um deles antes de agendar outro.'
    );
  }

  const bookingId = `res_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const { primaryKey, allKeys } = buildCoveredSlotKeys(
    horaInicio,
    profId,
    duracaoMin,
    agenda.slotMinutos
  );
  const dataHoraMs = saoPauloDateTimeToEpochMs(dataStr, horaInicio);
  const dayRef = doc(db, 'agendas', agenda.slug, 'dias', dataStr);
  const reservaRef = doc(db, 'agendas', agenda.slug, 'reservas', bookingId);

  try {
    await runTransaction(db, async (tx) => {
      const daySnap = await tx.get(dayRef);
      const dayData = daySnap.exists() ? daySnap.data() : null;
      if (dayData?.blockedAllDay) {
        throw new Error('Este dia não está mais disponível para agendamento.');
      }

      const existingSlots = (dayData?.slots || {}) as Record<string, string>;
      if (allKeys.some((k) => k in existingSlots)) {
        throw new Error('Este horário acabou de ser reservado. Escolha outro horário.');
      }

      const parsedSlots = Object.entries(existingSlots)
        .map(([k, v]) => parseSlotKey(k, v, agenda.slotMinutos))
        .filter((x): x is NonNullable<typeof x> => Boolean(x));

      const eff = resolveEffectiveScheduleForProfOnDate(agenda, dataStr, profId, {
        dateStr: dataStr,
        slots: existingSlots,
        blockedAllDay: Boolean(dayData?.blockedAllDay),
      });
      if (!eff.isOpen) {
        throw new Error(eff.reason || 'O estabelecimento não atende neste dia.');
      }

      const startMin = parseTimeToMinutes(horaInicio);
      const isFree = isIntervalFreeForProfessional({
        startMin,
        durationMin: duracaoMin,
        profId,
        parsedSlots,
        pausas: eff.pausas,
        openMin: eff.openMin,
        closeMin: eff.closeMin,
      });

      if (!isFree) {
        throw new Error('Este horário acabou de ser reservado. Escolha outro horário.');
      }

      const nextSlots: Record<string, string> = { ...existingSlots };
      for (const k of allKeys) {
        nextSlots[k] = customerUid;
      }

      if (!daySnap.exists()) {
        tx.set(dayRef, {
          dateStr: dataStr,
          slots: nextSlots,
        });
      } else {
        tx.update(dayRef, {
          slots: nextSlots,
        });
      }

      tx.set(reservaRef, {
        agendaSlug: agenda.slug,
        customerUid,
        nome: nome.trim().slice(0, 120),
        whatsapp: whatsapp.trim().slice(0, 40),
        email: normalizeEmail(email).slice(0, 200),
        servicos: stripUndefinedDeep(servicos),
        profissionalId: profId,
        profissionalNome: profName,
        dataStr,
        horaInicio,
        slotKey: primaryKey,
        slotKeys: allKeys,
        dataHora: Timestamp.fromMillis(dataHoraMs),
        duracaoMin,
        total,
        status: 'confirmado',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    invalidateAgendaDayCache(agenda.slug, dataStr);
    const snap = await getDoc(reservaRef);
    return mapDocToBooking(bookingId, snap.data() || {});
  } catch (err) {
    if (
      err instanceof Error &&
      (err.message.includes('reservado') ||
        err.message.includes('disponível') ||
        err.message.includes('atende') ||
        err.message.includes('Fechado'))
    ) {
      throw err;
    }
    handleFirestoreError(err, OperationType.WRITE, `agendas/${agenda.slug}/reservas/${bookingId}`);
  }
}

export async function cancelCustomerBookingTransaction(params: {
  agendaSlug: string;
  booking: AgendaBooking;
  cancelamentoPrazoMin: number;
  slotMinutos?: number;
}): Promise<void> {
  const { agendaSlug, booking, cancelamentoPrazoMin, slotMinutos = 30 } = params;
  if (!canCustomerCancelBooking(booking.dataHoraMs, cancelamentoPrazoMin)) {
    throw new Error('Fora do prazo. Fale com o estabelecimento.');
  }

  const dayRef = doc(db, 'agendas', agendaSlug, 'dias', booking.dataStr);
  const reservaRef = doc(db, 'agendas', agendaSlug, 'reservas', booking.id);

  try {
    await runTransaction(db, async (tx) => {
      const daySnap = await tx.get(dayRef);
      const resSnap = await tx.get(reservaRef);
      if (!resSnap.exists()) {
        throw new Error('Agendamento não encontrado.');
      }
      if (daySnap.exists()) {
        const nextSlots = { ...((daySnap.data().slots || {}) as Record<string, string>) };
        if (removeBookingSlotsFromMap(nextSlots, booking, slotMinutos)) {
          tx.update(dayRef, { slots: nextSlots });
        }
      }
      tx.update(reservaRef, {
        status: 'cancelado_cliente',
        updatedAt: serverTimestamp(),
      });
    });

    invalidateAgendaDayCache(agendaSlug, booking.dataStr);
  } catch (err) {
    if (err instanceof Error && err.message.includes('Fora do prazo')) {
      throw err;
    }
    handleFirestoreError(err, OperationType.UPDATE, `agendas/${agendaSlug}/reservas/${booking.id}`);
  }
}

export async function submitCustomerBookingReview(params: {
  agendaSlug: string;
  bookingId: string;
  customerUid: string;
  customerName: string;
  stars: number;
  comment: string;
}): Promise<AgendaReview> {
  const reviewRef = doc(db, 'agendas', params.agendaSlug, 'avaliacoes', params.bookingId);
  const reservaRef = doc(db, 'agendas', params.agendaSlug, 'reservas', params.bookingId);
  const resumoRef = doc(db, 'agendas', params.agendaSlug, 'resumo', 'geral');
  const safeNota = Math.max(1, Math.min(5, Math.round(params.stars)));
  const safeComment = params.comment.trim().slice(0, 500);
  const safeName = formatReviewerShortName(params.customerName);

  try {
    const [revSnap, resSnap, resumoSnap] = await Promise.all([
      getDoc(reviewRef),
      getDoc(reservaRef),
      getDoc(resumoRef),
    ]);

    if (revSnap.exists()) {
      throw new Error('Você já avaliou este atendimento.');
    }
    if (!resSnap.exists() || resSnap.data().status !== 'concluido') {
      throw new Error('Apenas atendimentos concluídos podem ser avaliados.');
    }

    const batch = writeBatch(db);
    batch.set(reviewRef, {
      agendaSlug: params.agendaSlug,
      bookingId: params.bookingId,
      customerUid: params.customerUid,
      customerName: safeName,
      nota: safeNota,
      comentario: safeComment,
      createdAt: serverTimestamp(),
    });

    batch.update(reservaRef, {
      reviewed: true,
      updatedAt: serverTimestamp(),
    });

    if (!resumoSnap.exists()) {
      batch.set(resumoRef, {
        soma: safeNota,
        contagem: 1,
        lastReviewId: params.bookingId,
      });
    } else {
      batch.update(resumoRef, {
        soma: increment(safeNota),
        contagem: increment(1),
        lastReviewId: params.bookingId,
      });
    }

    await batch.commit();

    const prevCached = agendaSummaryCache.get(params.agendaSlug)?.data;
    agendaSummaryCache.set(params.agendaSlug, {
      fetchedAtMs: Date.now(),
      data: {
        soma: (prevCached?.soma ?? (resumoSnap.exists() ? Number(resumoSnap.data()?.soma) || 0 : 0)) + safeNota,
        contagem:
          (prevCached?.contagem ?? (resumoSnap.exists() ? Number(resumoSnap.data()?.contagem) || 0 : 0)) + 1,
        hasSummaryDoc: true,
      },
    });

    return {
      id: params.bookingId,
      agendaSlug: params.agendaSlug,
      bookingId: params.bookingId,
      customerUid: params.customerUid,
      customerName: safeName,
      stars: safeNota,
      comment: safeComment,
      createdAtIso: new Date().toISOString(),
    };
  } catch (err) {
    if (
      err instanceof Error &&
      (err.message.includes('já avaliou') || err.message.includes('concluídos'))
    ) {
      throw err;
    }
    handleFirestoreError(
      err,
      OperationType.WRITE,
      `agendas/${params.agendaSlug}/avaliacoes/${params.bookingId}`
    );
  }
}

export async function deleteCustomerAccountAndAnonymize(params: {
  agendaSlug: string;
  user: User;
}): Promise<void> {
  const { agendaSlug, user } = params;
  try {
    const bookingsSnap = await getDocs(
      query(
        collection(db, 'agendas', agendaSlug, 'reservas'),
        where('customerUid', '==', user.uid),
        limit(50)
      )
    );

    if (!bookingsSnap.empty) {
      const batch = writeBatch(db);
      bookingsSnap.forEach((bDoc) => {
        batch.update(bDoc.ref, {
          nome: 'Conta excluída',
          email: '',
          whatsapp: '',
          anonymized: true,
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit();
    }

    await deleteDoc(doc(db, 'usuarios', user.uid)).catch(() => {});
    try {
      await deleteUser(user);
    } catch {
      await signOutFirebase().catch(() => {});
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `usuarios/${user.uid}`);
  }
}
