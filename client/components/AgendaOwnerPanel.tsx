/**
 * /client/components/AgendaOwnerPanel.tsx
 * Painel completo de gestão de uma agenda do dono:
 * - Visão do dia (grade vertical por horário com botões Bloquear/Liberar) e visão da semana
 * - Gestão completa de Serviços (duração 5–480 min com atalhos, intervalo pós-serviço, ativar/desativar)
 * - Gestão completa de Horários (horário da casa, até 2 pausas/dia, escala por profissional,
 *   intervalo 15/30/60, antecedência, limite de dias, prévia em tempo real)
 * - Exceções por data (feriado fechado, horário reduzido, folga de profissional)
 * - Validação antes de salvar e proteção de conflitos com marcação "Fora do novo horário"
 * - Estilizado com o modelo visual e tema da agenda
 */
import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  Bell,
  Calendar,
  CalendarOff,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  Loader2,
  Lock,
  Palette,
  Plus,
  RefreshCw,
  Star,
  Trash2,
  Unlock,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import {
  AGENDA_VISUAL_MODEL_LIST,
  THEME_PRESETS_BY_AGENDA_MODEL,
  WEEKDAY_NAMES_PT,
  addDaysToDateStr,
  checkBookingAgainstSchedule,
  cloneWeeklySchedule,
  computeAvailableSlotsForDay,
  createDefaultWeeklySchedule,
  findBookingsAffectedByScheduleChange,
  formatCurrencyBrl,
  formatDateBrShort,
  formatDaySchedulePreview,
  formatPhoneBrMask,
  getAgendaVisualModel,
  getEffectiveDayPauses,
  getSaoPauloNowParts,
  getServiceTotalBlockedMin,
  getTimeOptionsEvery5Min,
  getWeekdayFromDateStr,
  minutesToHHMM,
  normalizeServiceBufferMin,
  normalizeServiceDurationMin,
  parseSlotKey,
  parseTimeToMinutes,
  resolveEffectiveScheduleForProfOnDate,
  validateAgendaScheduleConfig,
  type AffectedBookingConflict,
  type AgendaBooking,
  type AgendaDayDoc,
  type AgendaDoc,
  type AgendaProfessional,
  type AgendaService,
  type AgendaSpecialDate,
  type AgendaVisualModel,
  type BookingStatus,
  type SpecialDateType,
  type TimePauseRange,
  type WeeklyScheduleMap,
} from '../../shared/agendamentoModels.ts';
import {
  deriveMutedColor,
  ensureReadableText,
  getReadableOnColor,
  hexToRgba,
  isLightColor,
} from '../../shared/themeColors.ts';
import { api } from '../lib/api.ts';
import { uploadImageWithLimit } from '../lib/firebase.ts';
import { useFirebaseAuth } from '../lib/FirebaseProvider.tsx';
import {
  countNewBookingsAndMarkSeen,
  createManualBookingTransaction,
  getAgendaDayWithCache,
  invalidateAgendaDayCache,
  listAgendaBookingsForOwner,
  markBookingsScheduleConflictFlags,
  rescheduleBookingByOwnerTransaction,
  toggleOwnerDayOff,
  toggleOwnerSlotBlock,
  updateAgendaInFirestore,
  updateBookingStatusByOwner,
} from '../lib/firestoreAgendas.ts';
import type { MenuSummary, SiteThemeOverrides } from '../types.ts';
import { AgendaReviewsModerationTab } from './AgendaReviewsModerationTab.tsx';
import { PublishModal } from './PublishModal.tsx';
import { SiteStatsTab } from './SiteStatsTab.tsx';
import { ThemeCustomizerDrawer } from './ThemeCustomizerDrawer.tsx';

interface AgendaOwnerPanelProps {
  agenda: AgendaDoc;
  onAgendaUpdated: (updated: AgendaDoc) => void;
  onBack: () => void;
}

type OwnerSubTab = 'agenda' | 'servicos' | 'horarios' | 'excecoes' | 'avaliacoes' | 'estatisticas';

const DURATION_SHORTCUTS = [15, 30, 45, 60, 90, 120] as const;
const BUFFER_OPTIONS: Array<0 | 5 | 10 | 15> = [0, 5, 10, 15];

const STATUS_BADGE: Record<BookingStatus, { label: string; cls: string }> = {
  confirmado: { label: 'Confirmado', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  concluido: { label: 'Concluído', cls: 'bg-sky-50 text-sky-800 border-sky-200' },
  cancelado_cliente: { label: 'Cancelado pelo cliente', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  cancelado_estabelecimento: { label: 'Cancelado por você', cls: 'bg-red-50 text-red-700 border-red-200' },
};

function normalizeAgendaForEditor(doc: AgendaDoc): AgendaDoc {
  return {
    ...doc,
    sobre: typeof doc.sobre === 'string' ? doc.sobre.slice(0, 280) : '',
    servicos: doc.servicos.map((s) => ({
      ...s,
      duracaoMin: normalizeServiceDurationMin(s.duracaoMin),
      bufferMin: normalizeServiceBufferMin(s.bufferMin),
      ativo: s.ativo !== false,
    })),
    profissionais: doc.profissionais.map((p) => ({
      ...p,
      usaHorarioCasa: p.usaHorarioCasa !== false,
      horarioSemana: p.horarioSemana ? cloneWeeklySchedule(p.horarioSemana, doc.almoco) : undefined,
    })),
    horarioSemana: cloneWeeklySchedule(doc.horarioSemana, doc.almoco),
    datasEspeciais: (doc.datasEspeciais || []).map((ex) => ({
      ...ex,
      pausas: ex.pausas ? ex.pausas.slice(0, 2).map((p) => ({ ...p })) : undefined,
    })),
  };
}

function buildEditableSignature(doc: AgendaDoc): string {
  return JSON.stringify({
    nome: doc.nome,
    whatsapp: doc.whatsapp,
    endereco: doc.endereco,
    instagram: doc.instagram,
    sobre: (doc.sobre || '').trim(),
    visualModel: doc.visualModel,
    reviewsEnabled: doc.reviewsEnabled,
    servicos: doc.servicos,
    profissionais: doc.profissionais,
    horarioSemana: doc.horarioSemana,
    slotMinutos: doc.slotMinutos,
    antecedenciaMin: doc.antecedenciaMin,
    diasAFrente: doc.diasAFrente,
    cancelamentoPrazoMin: doc.cancelamentoPrazoMin,
    datasEspeciais: doc.datasEspeciais || [],
  });
}

function deriveLegacyAlmoco(weekly: WeeklyScheduleMap): { enabled: boolean; start: string; end: string } {
  for (const wd of WEEKDAY_NAMES_PT) {
    const day = weekly[wd.key];
    if (day?.enabled && day.pausas && day.pausas.length > 0) {
      return { enabled: true, start: day.pausas[0].start, end: day.pausas[0].end };
    }
  }
  return { enabled: false, start: '12:00', end: '13:00' };
}

export function AgendaOwnerPanel({ agenda: initialAgenda, onAgendaUpdated, onBack }: AgendaOwnerPanelProps) {
  const { firebaseUser } = useFirebaseAuth();

  const [agenda, setAgenda] = useState<AgendaDoc>(() => normalizeAgendaForEditor(initialAgenda));
  const [draftAgenda, setDraftAgenda] = useState<AgendaDoc>(() => normalizeAgendaForEditor(initialAgenda));
  const [subTab, setSubTab] = useState<OwnerSubTab>('agenda');
  const [viewMode, setViewMode] = useState<'dia' | 'semana'>('dia');

  const spToday = getSaoPauloNowParts().dateStr;
  const [selectedDate, setSelectedDate] = useState<string>(spToday);
  const [dayDoc, setDayDoc] = useState<AgendaDayDoc | null>(null);
  const [loadingDay, setLoadingDay] = useState(false);

  const [bookings, setBookings] = useState<AgendaBooking[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [newBookingsAlert, setNewBookingsAlert] = useState<number>(0);

  // Filtros
  const [filterDate, setFilterDate] = useState<string>('');
  const [filterProf, setFilterProf] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<BookingStatus | 'all'>('all');

  // Modais de ação
  const [cancelModalBooking, setCancelModalBooking] = useState<AgendaBooking | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [rescheduleModalBooking, setRescheduleModalBooking] = useState<AgendaBooking | null>(null);
  const [reschedDate, setReschedDate] = useState(spToday);
  const [reschedProfId, setReschedProfId] = useState(initialAgenda.profissionais[0]?.id || 'prof_1');
  const [reschedHora, setReschedHora] = useState('');
  const [reschedDayDoc, setReschedDayDoc] = useState<AgendaDayDoc | null>(null);

  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [manualNome, setManualNome] = useState('');
  const [manualWhatsapp, setManualWhatsapp] = useState('');
  const [manualEmail, setManualEmail] = useState('');
  const [manualServiceIds, setManualServiceIds] = useState<string[]>(() => {
    const firstActive = initialAgenda.servicos.find((s) => s.ativo !== false) || initialAgenda.servicos[0];
    return firstActive?.id ? [firstActive.id] : [];
  });
  const [manualProfId, setManualProfId] = useState(initialAgenda.profissionais[0]?.id || 'prof_1');
  const [manualHora, setManualHora] = useState('09:00');

  // Theme customizer & Publish
  const [themeDrawerOpen, setThemeDrawerOpen] = useState(false);
  const [savingTheme, setSavingTheme] = useState(false);
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [publishBusy, setPublishBusy] = useState(false);
  const [unpublishBusy, setUnpublishBusy] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);

  // Novo serviço / profissional / importação
  const [aiRawText, setAiRawText] = useState('');
  const [parsingAi, setParsingAi] = useState(false);
  const [newSrvName, setNewSrvName] = useState('');
  const [newSrvDuration, setNewSrvDuration] = useState(45);
  const [newSrvBuffer, setNewSrvBuffer] = useState<0 | 5 | 10 | 15>(0);
  const [newSrvPrice, setNewSrvPrice] = useState('60');
  const [newSrvDesc, setNewSrvDesc] = useState('');
  const [newProfName, setNewProfName] = useState('');
  const [newProfSpec, setNewProfSpec] = useState('');

  // Horários & Exceções editor state
  const [scheduleScopeId, setScheduleScopeId] = useState<string>('HOUSE');
  const [copyDayTargetKey, setCopyDayTargetKey] = useState<string | null>(null);
  const [newExDate, setNewExDate] = useState<string>(spToday);
  const [newExTipo, setNewExTipo] = useState<SpecialDateType>('fechado');
  const [newExOpen, setNewExOpen] = useState<string>('09:00');
  const [newExClose, setNewExClose] = useState<string>('14:00');
  const [newExPausas, setNewExPausas] = useState<TimePauseRange[]>([]);
  const [newExProfId, setNewExProfId] = useState<string>(initialAgenda.profissionais[0]?.id || '');
  const [newExMotivo, setNewExMotivo] = useState<string>('');

  // Salvamento & Proteção de conflitos
  const [savingSettings, setSavingSettings] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [pendingConflictConfirm, setPendingConflictConfirm] = useState<{
    conflicts: AffectedBookingConflict[];
    clearedIds: string[];
  } | null>(null);

  const [busyAction, setBusyAction] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const timeOptions5Min = useMemo(() => getTimeOptionsEvery5Min(), []);

  useEffect(() => {
    const normalized = normalizeAgendaForEditor(initialAgenda);
    setAgenda(normalized);
    setDraftAgenda(normalized);
  }, [initialAgenda]);

  const isDirty = useMemo(
    () => buildEditableSignature(draftAgenda) !== buildEditableSignature(agenda),
    [draftAgenda, agenda]
  );

  const loadBookingsAndDay = useCallback(
    async (forceDay = false) => {
      setLoadingBookings(true);
      setLoadingDay(true);
      try {
        const [list, day] = await Promise.all([
          listAgendaBookingsForOwner(agenda.slug, { limitCount: 50 }),
          getAgendaDayWithCache(agenda.slug, selectedDate, forceDay),
        ]);
        setBookings(list);
        setDayDoc(day);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Erro ao carregar agenda.');
      } finally {
        setLoadingBookings(false);
        setLoadingDay(false);
      }
    },
    [agenda.slug, selectedDate]
  );

  useEffect(() => {
    void loadBookingsAndDay(true);
  }, [loadBookingsAndDay]);

  useEffect(() => {
    let active = true;
    void countNewBookingsAndMarkSeen(initialAgenda).then((cnt) => {
      if (active && cnt > 0) {
        setNewBookingsAlert(cnt);
      }
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialAgenda.slug]);

  useEffect(() => {
    if (!rescheduleModalBooking) return;
    void getAgendaDayWithCache(agenda.slug, reschedDate, true).then((d) => setReschedDayDoc(d));
  }, [rescheduleModalBooking, reschedDate, agenda.slug]);

  // Tema visual ativo da agenda
  const activeVisualModel = draftAgenda.visualModel || agenda.visualModel;
  const visualCfg = getAgendaVisualModel(activeVisualModel);
  const rawBg = agenda.theme?.bg || visualCfg.colors.bg;
  const rawCard = agenda.theme?.card || visualCfg.colors.card;
  const rawText = agenda.theme?.text || visualCfg.colors.text;
  const rawAccent = agenda.theme?.accent || visualCfg.colors.accent;
  const isLight = isLightColor(rawBg);
  const safeText = ensureReadableText(rawText, rawBg, 4.5, rawCard);
  const safeMuted = deriveMutedColor(safeText, rawBg, rawCard);
  const safeAccentText = ensureReadableText(rawAccent, rawBg, 4.5, rawCard);
  const onAccentColor = getReadableOnColor(rawAccent);
  const hairlineBorder = hexToRgba(safeText, isLight ? 0.16 : 0.18);
  const inputBg = isLight ? '#ffffff' : hexToRgba('#000000', 0.25);

  const surfaceRadiusClass =
    activeVisualModel === 'barbearia'
      ? 'rounded-sm'
      : activeVisualModel === 'atelier'
        ? 'rounded-none'
        : activeVisualModel === 'clinica'
          ? 'rounded-[6px]'
          : activeVisualModel === 'pulso'
            ? 'rounded-md'
            : 'rounded-2xl';

  const buttonRadiusClass =
    activeVisualModel === 'neutro'
      ? 'rounded-full'
      : activeVisualModel === 'atelier'
        ? 'rounded-none'
        : activeVisualModel === 'clinica'
          ? 'rounded-[6px]'
          : 'rounded-lg';

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (filterDate && b.dataStr !== filterDate) return false;
      if (filterProf !== 'all' && b.profissionalId !== filterProf) return false;
      if (filterStatus !== 'all' && b.status !== filterStatus) return false;
      return true;
    });
  }, [bookings, filterDate, filterProf, filterStatus]);

  const houseDaySchedule = useMemo(
    () => resolveEffectiveScheduleForProfOnDate(agenda, selectedDate, 'HOUSE', dayDoc),
    [agenda, selectedDate, dayDoc]
  );

  const dayTimelineSlots = useMemo(() => {
    let minOpen = 24 * 60;
    let maxClose = -1;
    for (const prof of agenda.profissionais) {
      const eff = resolveEffectiveScheduleForProfOnDate(agenda, selectedDate, prof.id, dayDoc);
      if (eff.isOpen) {
        if (eff.openMin < minOpen) minOpen = eff.openMin;
        if (eff.closeMin > maxClose) maxClose = eff.closeMin;
      }
    }
    if (maxClose <= minOpen) return [];
    const step = agenda.slotMinutos || 30;
    const list: string[] = [];
    for (let t = minOpen; t < maxClose; t += step) {
      list.push(minutesToHHMM(t));
    }
    return list;
  }, [agenda, selectedDate, dayDoc]);

  const weekDates = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => addDaysToDateStr(selectedDate, i));
  }, [selectedDate]);

  const dayBookingsBySlot = useMemo(() => {
    const map = new Map<string, AgendaBooking>();
    for (const b of bookings) {
      if (
        b.dataStr === selectedDate &&
        b.status !== 'cancelado_cliente' &&
        b.status !== 'cancelado_estabelecimento'
      ) {
        map.set(`${b.horaInicio}|${b.profissionalId}`, b);
      }
    }
    return map;
  }, [bookings, selectedDate]);

  const rescheduleSlotOptions = useMemo(() => {
    if (!rescheduleModalBooking) return [];
    return computeAvailableSlotsForDay({
      agenda,
      dateStr: reschedDate,
      dayDoc: reschedDayDoc,
      durationMin: rescheduleModalBooking.duracaoMin,
      selectedProfId: reschedProfId,
      ignoreAntecedencia: true,
    });
  }, [agenda, reschedDate, reschedDayDoc, reschedProfId, rescheduleModalBooking]);

  async function handleToggleSlotBlock(hora: string, profId: string, currentlyBlocked: boolean) {
    setBusyAction(true);
    setErrorMsg(null);
    try {
      const updatedDay = await toggleOwnerSlotBlock({
        slug: agenda.slug,
        dateStr: selectedDate,
        hora,
        profId,
        slotMinutos: agenda.slotMinutos,
        block: !currentlyBlocked,
      });
      setDayDoc(updatedDay);
      setFeedback(currentlyBlocked ? `Horário ${hora} liberado.` : `Horário ${hora} bloqueado.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao atualizar bloqueio.');
    } finally {
      setBusyAction(false);
    }
  }

  async function handleToggleDayOff() {
    const isClosed = (agenda.diasBloqueados || []).includes(selectedDate) || dayDoc?.blockedAllDay === true;
    setBusyAction(true);
    setErrorMsg(null);
    try {
      const updated = normalizeAgendaForEditor(
        await toggleOwnerDayOff({ agenda, dateStr: selectedDate, closed: !isClosed })
      );
      setAgenda(updated);
      setDraftAgenda((prev) => ({ ...prev, diasBloqueados: updated.diasBloqueados }));
      onAgendaUpdated(updated);
      await loadBookingsAndDay(true);
      setFeedback(
        !isClosed
          ? `Dia ${formatDateBrShort(selectedDate)} marcado como fechado.`
          : `Dia ${formatDateBrShort(selectedDate)} reaberto.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao atualizar dia.');
    } finally {
      setBusyAction(false);
    }
  }

  async function handleConfirmStatus(booking: AgendaBooking, nextStatus: BookingStatus, reason?: string) {
    setBusyAction(true);
    setErrorMsg(null);
    try {
      await updateBookingStatusByOwner({
        slug: agenda.slug,
        booking,
        status: nextStatus,
        motivoCancelamento: reason,
        slotMinutos: agenda.slotMinutos,
      });
      setCancelModalBooking(null);
      setCancelReason('');
      await loadBookingsAndDay(true);
      setFeedback('Status do agendamento atualizado.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Não foi possível atualizar a reserva.');
    } finally {
      setBusyAction(false);
    }
  }

  async function handleConfirmReschedule(e: FormEvent) {
    e.preventDefault();
    if (!rescheduleModalBooking || !reschedHora) {
      setErrorMsg('Escolha um horário livre.');
      return;
    }
    const prof = agenda.profissionais.find((p) => p.id === reschedProfId) || agenda.profissionais[0];
    setBusyAction(true);
    setErrorMsg(null);
    try {
      await rescheduleBookingByOwnerTransaction({
        agenda,
        booking: rescheduleModalBooking,
        nextDateStr: reschedDate,
        nextHora: reschedHora,
        nextProfId: prof.id,
        nextProfName: prof.nome,
      });
      setRescheduleModalBooking(null);
      await loadBookingsAndDay(true);
      setFeedback('Agendamento remarcado.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao remarcar.');
    } finally {
      setBusyAction(false);
    }
  }

  async function handleCreateManualBooking(e: FormEvent) {
    e.preventDefault();
    if (!manualNome.trim()) {
      setErrorMsg('Informe o nome do cliente.');
      return;
    }
    const chosenServices = agenda.servicos.filter(
      (s) => s.ativo !== false && manualServiceIds.includes(s.id)
    );
    if (chosenServices.length === 0) {
      setErrorMsg('Selecione ao menos 1 serviço ativo.');
      return;
    }
    const prof = agenda.profissionais.find((p) => p.id === manualProfId) || agenda.profissionais[0];
    const totalDur = chosenServices.reduce((acc, s) => acc + getServiceTotalBlockedMin(s), 0);
    const totalPrice = chosenServices.reduce((acc, s) => acc + s.preco, 0);

    setBusyAction(true);
    setErrorMsg(null);
    try {
      await createManualBookingTransaction({
        agenda,
        nome: manualNome,
        whatsapp: manualWhatsapp,
        email: manualEmail,
        servicos: chosenServices.map((s) => ({
          id: s.id,
          nome: s.nome,
          duracaoMin: s.duracaoMin,
          bufferMin: normalizeServiceBufferMin(s.bufferMin),
          preco: s.preco,
        })),
        profId: prof.id,
        profName: prof.nome,
        dataStr: selectedDate,
        horaInicio: manualHora,
        duracaoMin: totalDur,
        total: totalPrice,
      });
      setManualModalOpen(false);
      setManualNome('');
      setManualWhatsapp('');
      setManualEmail('');
      await loadBookingsAndDay(true);
      setFeedback(`Encaixe criado para ${manualHora}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao criar encaixe.');
    } finally {
      setBusyAction(false);
    }
  }

  async function handleSaveTheme(overrides: SiteThemeOverrides | undefined) {
    setSavingTheme(true);
    try {
      const updated = normalizeAgendaForEditor(
        await updateAgendaInFirestore(agenda.slug, {
          theme: overrides ?? null,
        })
      );
      setAgenda(updated);
      setDraftAgenda((prev) => ({ ...prev, theme: updated.theme }));
      onAgendaUpdated(updated);
      setFeedback('Cores da agenda atualizadas.');
    } finally {
      setSavingTheme(false);
    }
  }

  async function handleTogglePublish(nextPub: boolean) {
    if (nextPub) setPublishBusy(true);
    else setUnpublishBusy(true);
    setPublishError(null);
    try {
      const updated = normalizeAgendaForEditor(
        await updateAgendaInFirestore(agenda.slug, { publicado: nextPub })
      );
      setAgenda(updated);
      setDraftAgenda((prev) => ({ ...prev, publicado: updated.publicado }));
      onAgendaUpdated(updated);
      setFeedback(nextPub ? 'Agenda publicada!' : 'Agenda colocada em rascunho.');
    } catch (err) {
      setPublishError(err instanceof Error ? err.message : 'Erro ao atualizar publicação.');
    } finally {
      setPublishBusy(false);
      setUnpublishBusy(false);
    }
  }

  async function commitDraftToFirestore(
    conflicts: AffectedBookingConflict[],
    clearedIds: string[]
  ) {
    setSavingSettings(true);
    setErrorMsg(null);
    setValidationErrors([]);
    try {
      const legacyAlmoco = deriveLegacyAlmoco(draftAgenda.horarioSemana);
      const savedRaw = await updateAgendaInFirestore(agenda.slug, {
        nome: draftAgenda.nome,
        whatsapp: draftAgenda.whatsapp,
        endereco: draftAgenda.endereco,
        instagram: draftAgenda.instagram,
        sobre: (draftAgenda.sobre || '').trim().slice(0, 280),
        visualModel: draftAgenda.visualModel,
        reviewsEnabled: draftAgenda.reviewsEnabled,
        servicos: draftAgenda.servicos,
        profissionais: draftAgenda.profissionais,
        horarioSemana: draftAgenda.horarioSemana,
        almoco: legacyAlmoco,
        slotMinutos: draftAgenda.slotMinutos,
        antecedenciaMin: draftAgenda.antecedenciaMin,
        diasAFrente: draftAgenda.diasAFrente,
        cancelamentoPrazoMin: draftAgenda.cancelamentoPrazoMin,
        datasEspeciais: draftAgenda.datasEspeciais || [],
      });

      const conflictIds = conflicts.map((c) => c.booking.id);
      if (conflictIds.length > 0 || clearedIds.length > 0) {
        await markBookingsScheduleConflictFlags(agenda.slug, conflictIds, clearedIds);
      }

      invalidateAgendaDayCache(agenda.slug);
      const normalizedSaved = normalizeAgendaForEditor(savedRaw);
      setAgenda(normalizedSaved);
      setDraftAgenda(normalizedSaved);
      onAgendaUpdated(normalizedSaved);
      setPendingConflictConfirm(null);
      await loadBookingsAndDay(true);

      setFeedback(
        conflicts.length > 0
          ? `Alterações salvas. ${conflicts.length} reserva(s) marcada(s) como "Fora do novo horário".`
          : 'Alterações salvas com sucesso.'
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao salvar alterações.');
    } finally {
      setSavingSettings(false);
    }
  }

  function handleClickSaveChanges() {
    setErrorMsg(null);
    setFeedback(null);
    const errors = validateAgendaScheduleConfig(draftAgenda);
    if (errors.length > 0) {
      setValidationErrors(errors);
      return;
    }
    setValidationErrors([]);

    const conflicts = findBookingsAffectedByScheduleChange(draftAgenda, bookings);
    const conflictSet = new Set(conflicts.map((c) => c.booking.id));
    const clearedIds = bookings
      .filter((b) => b.foraDoNovoHorario === true && !conflictSet.has(b.id))
      .map((b) => b.id);

    if (conflicts.length > 0) {
      setPendingConflictConfirm({ conflicts, clearedIds });
      return;
    }

    void commitDraftToFirestore([], clearedIds);
  }

  async function handleParseMoreServices() {
    if (!aiRawText.trim()) return;
    setParsingAi(true);
    setErrorMsg(null);
    try {
      const res = await api.parseBookingServices({
        text: aiRawText,
        businessType: draftAgenda.businessType,
      });
      const added: AgendaService[] = res.servicos.map((s, idx) => ({
        id: `srv_${Date.now().toString(36)}_${idx}`,
        nome: s.nome,
        duracaoMin: normalizeServiceDurationMin(s.duracaoMin),
        bufferMin: 0,
        ativo: true,
        preco: s.preco,
        descricao: s.descricao,
      }));
      setDraftAgenda((prev) => ({
        ...prev,
        servicos: [...prev.servicos, ...added],
      }));
      setAiRawText('');
      setFeedback(`${added.length} serviço(s) importado(s). Clique em "Salvar alterações" para aplicar.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao importar texto.');
    } finally {
      setParsingAi(false);
    }
  }

  async function handleUploadProfPhoto(profId: string, e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !firebaseUser) return;
    setSavingSettings(true);
    setErrorMsg(null);
    try {
      const { url } = await uploadImageWithLimit(file, firebaseUser.uid);
      setDraftAgenda((prev) => ({
        ...prev,
        profissionais: prev.profissionais.map((p) => (p.id === profId ? { ...p, fotoUrl: url } : p)),
      }));
      setFeedback('Foto enviada. Clique em "Salvar alterações" para confirmar.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro no envio da foto.');
    } finally {
      setSavingSettings(false);
    }
  }

  function updateDraftService(id: string, patch: Partial<AgendaService>) {
    setDraftAgenda((prev) => ({
      ...prev,
      servicos: prev.servicos.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  }

  function handleAddNewServiceToDraft() {
    if (!newSrvName.trim()) {
      setErrorMsg('Informe o nome do serviço antes de adicionar.');
      return;
    }
    setErrorMsg(null);
    const created: AgendaService = {
      id: `srv_${Date.now().toString(36)}`,
      nome: newSrvName.trim(),
      duracaoMin: normalizeServiceDurationMin(newSrvDuration),
      bufferMin: newSrvBuffer,
      ativo: true,
      preco: Math.max(0, Number(newSrvPrice.replace(',', '.')) || 0),
      descricao: newSrvDesc.trim(),
    };
    setDraftAgenda((prev) => ({
      ...prev,
      servicos: [...prev.servicos, created],
    }));
    setNewSrvName('');
    setNewSrvDesc('');
    setNewSrvDuration(45);
    setNewSrvBuffer(0);
  }

  // Helpers de edição de escala (Casa ou Profissional)
  const editingProfessional = useMemo<AgendaProfessional | null>(() => {
    if (scheduleScopeId === 'HOUSE') return null;
    return draftAgenda.profissionais.find((p) => p.id === scheduleScopeId) || null;
  }, [draftAgenda.profissionais, scheduleScopeId]);

  const activeWeeklyMap: WeeklyScheduleMap = useMemo(() => {
    if (editingProfessional && editingProfessional.usaHorarioCasa === false) {
      return editingProfessional.horarioSemana || cloneWeeklySchedule(draftAgenda.horarioSemana);
    }
    return draftAgenda.horarioSemana;
  }, [editingProfessional, draftAgenda.horarioSemana]);

  const isEditingInheritedProf = Boolean(
    editingProfessional && editingProfessional.usaHorarioCasa !== false
  );

  function updateWeeklyScheduleInDraft(updater: (current: WeeklyScheduleMap) => WeeklyScheduleMap) {
    setDraftAgenda((prev) => {
      if (scheduleScopeId === 'HOUSE') {
        return {
          ...prev,
          horarioSemana: updater(prev.horarioSemana),
        };
      }
      return {
        ...prev,
        profissionais: prev.profissionais.map((p) => {
          if (p.id !== scheduleScopeId) return p;
          const base = p.horarioSemana || cloneWeeklySchedule(prev.horarioSemana);
          return {
            ...p,
            usaHorarioCasa: false,
            horarioSemana: updater(base),
          };
        }),
      };
    });
  }

  function handleCopyDayToOthers(sourceKey: keyof WeeklyScheduleMap, mode: 'weekdays' | 'all') {
    const sourceDay = activeWeeklyMap[sourceKey];
    const pausasCopy = getEffectiveDayPauses(sourceDay).map((p) => ({ ...p }));
    updateWeeklyScheduleInDraft((curr) => {
      const next = { ...curr };
      const targetKeys: Array<keyof WeeklyScheduleMap> =
        mode === 'weekdays' ? ['1', '2', '3', '4', '5'] : ['0', '1', '2', '3', '4', '5', '6'];
      for (const k of targetKeys) {
        next[k] = {
          enabled: sourceDay.enabled,
          open: sourceDay.open,
          close: sourceDay.close,
          pausas: pausasCopy.map((p) => ({ ...p })),
        };
      }
      return next;
    });
    setCopyDayTargetKey(null);
    setFeedback(
      mode === 'weekdays'
        ? 'Horário copiado para segunda a sexta.'
        : 'Horário copiado para todos os dias da semana.'
    );
  }

  function handleAddSpecialDate() {
    setErrorMsg(null);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(newExDate)) {
      setErrorMsg('Escolha uma data válida para a exceção.');
      return;
    }
    if (newExTipo === 'folga_profissional' && !newExProfId) {
      setErrorMsg('Selecione o profissional que estará de folga.');
      return;
    }
    if (newExTipo === 'horario_reduzido') {
      const om = parseTimeToMinutes(newExOpen);
      const cm = parseTimeToMinutes(newExClose);
      if (om < 0 || cm <= om) {
        setErrorMsg('Na exceção de horário reduzido, o fechamento deve ser maior que a abertura.');
        return;
      }
    }
    const item: AgendaSpecialDate = {
      id: `ex_${Date.now().toString(36)}`,
      dateStr: newExDate,
      tipo: newExTipo,
      ...(newExTipo === 'horario_reduzido'
        ? {
            open: newExOpen,
            close: newExClose,
            pausas: newExPausas.slice(0, 2),
          }
        : {}),
      ...(newExTipo === 'folga_profissional' ? { profissionalId: newExProfId } : {}),
      ...(newExMotivo.trim() ? { motivo: newExMotivo.trim().slice(0, 120) } : {}),
    };
    setDraftAgenda((prev) => ({
      ...prev,
      datasEspeciais: [...(prev.datasEspeciais || []), item].sort((a, b) =>
        a.dateStr.localeCompare(b.dateStr)
      ),
    }));
    setNewExMotivo('');
    setNewExPausas([]);
  }

  const menuAdapterForPublish: MenuSummary = {
    id: agenda.slug,
    usuario_id: agenda.ownerId,
    slug: agenda.slug,
    store_type: 'food',
    nome_restaurante: agenda.nome,
    subtitulo: visualCfg.name,
    descricao_experiencia: '',
    endereco: agenda.endereco,
    horario_funcionamento: '',
    modelo_tema: 'neutro',
    cor_destaque: rawAccent,
    modo_imagem: 'none',
    publicado: agenda.publicado ? 1 : 0,
    criado_em: agenda.createdAtIso,
    atualizado_em: agenda.updatedAtIso,
    stats: {
      total_itens: agenda.servicos.length,
      itens_com_imagem: 0,
      itens_sem_imagem: agenda.servicos.length,
    },
  };

  const isDayClosed =
    (agenda.diasBloqueados || []).includes(selectedDate) ||
    dayDoc?.blockedAllDay === true ||
    !houseDaySchedule.isOpen;

  const isEditorTab = subTab === 'servicos' || subTab === 'horarios' || subTab === 'excecoes';

  return (
    <div
      style={
        {
          '--bg': rawBg,
          '--card': rawCard,
          '--text': safeText,
          '--accent': rawAccent,
          backgroundColor: rawBg,
          color: safeText,
          fontFamily: visualCfg.bodyFont,
        } as Record<string, string>
      }
      className="min-h-[calc(100vh-4rem)] w-full pb-28"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Barra superior do dono com identidade do modelo escolhido */}
        <div
          style={{
            backgroundColor: rawCard,
            border: `1px solid ${hairlineBorder}`,
          }}
          className={`${surfaceRadiusClass} p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              style={{
                border: `1px solid ${hairlineBorder}`,
                color: safeText,
                backgroundColor: rawBg,
              }}
              className={`min-h-[44px] min-w-[44px] px-3 ${buttonRadiusClass} inline-flex items-center justify-center cursor-pointer shrink-0`}
              aria-label="Voltar"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1
                  style={{ fontFamily: visualCfg.headingFont }}
                  className="text-xl sm:text-2xl font-bold truncate"
                >
                  {agenda.nome}
                </h1>
                <span
                  style={{
                    backgroundColor: agenda.publicado
                      ? hexToRgba('#10b981', isLight ? 0.14 : 0.2)
                      : hexToRgba(safeText, 0.08),
                    color: agenda.publicado ? (isLight ? '#065f46' : '#6ee7b7') : safeMuted,
                    border: `1px solid ${agenda.publicado ? hexToRgba('#10b981', 0.4) : hairlineBorder}`,
                  }}
                  className="px-2.5 py-0.5 rounded-md text-xs font-bold"
                >
                  {agenda.publicado ? 'Publicada' : 'Rascunho'}
                </span>
              </div>
              <div className="text-xs font-mono truncate" style={{ color: safeMuted }}>
                /a/{agenda.slug} · {visualCfg.name}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setThemeDrawerOpen(true)}
              style={{
                border: `1px solid ${hairlineBorder}`,
                backgroundColor: rawBg,
                color: safeText,
              }}
              className={`inline-flex items-center gap-2 px-4 min-h-[44px] text-sm font-semibold cursor-pointer ${buttonRadiusClass}`}
            >
              <Palette className="w-4 h-4" style={{ color: safeAccentText }} />
              <span>Cores do site</span>
            </button>

            <button
              type="button"
              onClick={() => setPublishModalOpen(true)}
              style={{
                backgroundColor: rawAccent,
                color: onAccentColor,
              }}
              className={`inline-flex items-center gap-2 px-4 min-h-[44px] text-sm font-bold cursor-pointer ${buttonRadiusClass}`}
            >
              <Globe className="w-4 h-4" />
              <span>{agenda.publicado ? 'Atualizar publicação' : 'Publicar'}</span>
            </button>

            {agenda.publicado && (
              <a
                href={`/a/${agenda.slug}`}
                target="_blank"
                rel="noreferrer"
                style={{
                  border: `1px solid ${hairlineBorder}`,
                  backgroundColor: rawBg,
                  color: safeAccentText,
                }}
                className={`inline-flex items-center gap-2 px-4 min-h-[44px] text-sm font-semibold ${buttonRadiusClass}`}
              >
                <span>Página pública</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>

        {/* Alerta de novos agendamentos */}
        {newBookingsAlert > 0 && (
          <div
            style={{
              backgroundColor: hexToRgba('#10b981', isLight ? 0.12 : 0.18),
              border: `1px solid ${hexToRgba('#10b981', 0.45)}`,
            }}
            className={`${surfaceRadiusClass} p-4 flex items-center justify-between gap-3 text-sm`}
          >
            <div className="flex items-center gap-2 font-semibold">
              <Bell className="w-4 h-4" />
              <span>
                Novos agendamentos: {newBookingsAlert}{' '}
                {newBookingsAlert === 1 ? 'nova reserva recebida' : 'novas reservas recebidas'} desde seu último acesso.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setNewBookingsAlert(0)}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
              aria-label="Dispensar aviso"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {errorMsg && (
          <div className={`${surfaceRadiusClass} p-4 bg-red-50 border border-red-300 text-sm font-semibold text-red-800`}>
            {errorMsg}
          </div>
        )}

        {validationErrors.length > 0 && (
          <div className={`${surfaceRadiusClass} p-4 bg-red-50 border border-red-300 text-sm text-red-900 space-y-1.5`}>
            <div className="font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-700" />
              <span>Corrija os itens abaixo antes de salvar:</span>
            </div>
            <ul className="list-disc pl-5 space-y-1">
              {validationErrors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          </div>
        )}

        {feedback && (
          <div
            style={{
              backgroundColor: hexToRgba('#10b981', isLight ? 0.12 : 0.18),
              border: `1px solid ${hexToRgba('#10b981', 0.45)}`,
            }}
            className={`${surfaceRadiusClass} p-4 text-sm font-semibold flex items-center justify-between gap-3`}
          >
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              {feedback}
            </span>
            <button type="button" onClick={() => setFeedback(null)} className="p-2 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Sub-abas */}
        <div
          className="flex flex-wrap items-center gap-2 pb-3 border-b"
          style={{ borderColor: hairlineBorder }}
        >
          {[
            { id: 'agenda' as const, label: 'Agenda', icon: Calendar },
            { id: 'servicos' as const, label: 'Serviços', icon: UserPlus },
            { id: 'horarios' as const, label: 'Horários', icon: Clock },
            { id: 'excecoes' as const, label: 'Exceções', icon: CalendarOff },
            { id: 'avaliacoes' as const, label: 'Avaliações', icon: Star },
            { id: 'estatisticas' as const, label: 'Estatísticas', icon: BarChart3 },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                style={{
                  backgroundColor: active ? rawAccent : rawCard,
                  color: active ? onAccentColor : safeText,
                  border: `1px solid ${active ? rawAccent : hairlineBorder}`,
                }}
                className={`inline-flex items-center gap-2 px-5 min-h-[44px] text-base font-semibold cursor-pointer transition-colors ${buttonRadiusClass}`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ABA 1: AGENDA E RESERVAS */}
        {subTab === 'agenda' && (
          <div className="space-y-6">
            <div
              style={{ backgroundColor: rawCard, border: `1px solid ${hairlineBorder}` }}
              className={`${surfaceRadiusClass} p-4 sm:p-5 space-y-4`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setViewMode('dia')}
                    style={{
                      backgroundColor: viewMode === 'dia' ? rawAccent : rawBg,
                      color: viewMode === 'dia' ? onAccentColor : safeText,
                      border: `1px solid ${viewMode === 'dia' ? rawAccent : hairlineBorder}`,
                    }}
                    className={`px-4 min-h-[44px] text-sm font-semibold cursor-pointer ${buttonRadiusClass}`}
                  >
                    Visão do dia
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('semana')}
                    style={{
                      backgroundColor: viewMode === 'semana' ? rawAccent : rawBg,
                      color: viewMode === 'semana' ? onAccentColor : safeText,
                      border: `1px solid ${viewMode === 'semana' ? rawAccent : hairlineBorder}`,
                    }}
                    className={`px-4 min-h-[44px] text-sm font-semibold cursor-pointer ${buttonRadiusClass}`}
                  >
                    Visão da semana
                  </button>

                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                    className={`px-3 min-h-[44px] text-base font-medium ${buttonRadiusClass}`}
                  />

                  <button
                    type="button"
                    onClick={() => void loadBookingsAndDay(true)}
                    style={{ backgroundColor: rawBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                    className={`min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer ${buttonRadiusClass}`}
                    title="Atualizar horários"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={busyAction}
                    onClick={() => void handleToggleDayOff()}
                    style={{
                      border: `1px solid ${hairlineBorder}`,
                      backgroundColor: rawBg,
                      color: safeText,
                    }}
                    className={`inline-flex items-center gap-2 px-4 min-h-[44px] text-sm font-semibold cursor-pointer ${buttonRadiusClass}`}
                  >
                    {isDayClosed ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                    <span>
                      {(agenda.diasBloqueados || []).includes(selectedDate) || dayDoc?.blockedAllDay
                        ? 'Reabrir este dia'
                        : 'Bloquear dia inteiro'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const firstActive =
                        agenda.servicos.find((s) => s.ativo !== false) || agenda.servicos[0];
                      setManualServiceIds(firstActive?.id ? [firstActive.id] : []);
                      setManualProfId(agenda.profissionais[0]?.id || 'prof_1');
                      setManualHora(dayTimelineSlots[0] || '09:00');
                      setManualModalOpen(true);
                    }}
                    style={{ backgroundColor: rawAccent, color: onAccentColor }}
                    className={`inline-flex items-center gap-2 px-4 min-h-[44px] text-sm font-bold cursor-pointer ${buttonRadiusClass}`}
                  >
                    <Plus className="w-4 h-4" />
                    <span>Novo encaixe manual</span>
                  </button>
                </div>
              </div>

              {viewMode === 'dia' ? (
                loadingDay ? (
                  <div className="py-10 text-center text-base" style={{ color: safeMuted }}>
                    Carregando grade do dia...
                  </div>
                ) : (agenda.diasBloqueados || []).includes(selectedDate) || dayDoc?.blockedAllDay ? (
                  <div
                    style={{ borderColor: hairlineBorder, backgroundColor: rawBg }}
                    className="p-8 rounded-xl border text-center text-base font-medium"
                  >
                    Dia {formatDateBrShort(selectedDate)} bloqueado pelo estabelecimento.
                  </div>
                ) : dayTimelineSlots.length === 0 ? (
                  <div
                    style={{ borderColor: hairlineBorder, backgroundColor: rawBg, color: safeMuted }}
                    className="p-8 rounded-xl border text-center text-base"
                  >
                    {houseDaySchedule.reason || 'Estabelecimento fechado nesta data.'}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <div className="min-w-[560px] space-y-2.5">
                      {dayTimelineSlots.map((hora) => {
                        const slotEntries = Object.entries(dayDoc?.slots || {}).map(([k, v]) =>
                          parseSlotKey(k, v, agenda.slotMinutos)
                        );
                        const currentMin = parseTimeToMinutes(hora);

                        return (
                          <div
                            key={hora}
                            style={{ borderColor: hairlineBorder }}
                            className="grid grid-cols-12 gap-2 items-stretch border-b pb-2.5"
                          >
                            <div className="col-span-2 flex items-center text-sm font-bold tabular-nums">
                              <Clock className="w-4 h-4 mr-1.5" style={{ color: safeMuted }} />
                              {hora}
                            </div>
                            <div className="col-span-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                              {agenda.profissionais.map((prof) => {
                                const booked = dayBookingsBySlot.get(`${hora}|${prof.id}`);
                                const isOccupiedByInterval = slotEntries.some(
                                  (e) =>
                                    e &&
                                    (e.profId === prof.id || e.profId === 'ALL') &&
                                    currentMin >= e.startMin &&
                                    currentMin < e.endMin
                                );
                                const isOwnerBlocked = Object.entries(dayDoc?.slots || {}).some(
                                  ([k, v]) =>
                                    (k === `${hora}|${prof.id}` || k.startsWith(`${hora}|${prof.id}|`)) &&
                                    v === 'BLOCKED_OWNER'
                                );

                                if (booked) {
                                  const isOut =
                                    booked.foraDoNovoHorario === true ||
                                    (booked.status === 'confirmado' &&
                                      checkBookingAgainstSchedule(booked, agenda) !== null);
                                  return (
                                    <div
                                      key={prof.id}
                                      style={{
                                        backgroundColor: hexToRgba('#10b981', isLight ? 0.12 : 0.2),
                                        border: `1px solid ${hexToRgba('#10b981', 0.4)}`,
                                      }}
                                      className="p-3 rounded-xl text-sm space-y-0.5"
                                    >
                                      <div className="font-bold truncate">
                                        {booked.nome} · {prof.nome}
                                      </div>
                                      <div className="text-xs truncate" style={{ color: safeMuted }}>
                                        {booked.servicos.map((s) => s.nome).join(', ')} ({booked.duracaoMin}m)
                                      </div>
                                      {isOut && (
                                        <div className="text-[11px] font-bold text-amber-600">
                                          Fora do novo horário
                                        </div>
                                      )}
                                    </div>
                                  );
                                }

                                if (isOwnerBlocked) {
                                  return (
                                    <div
                                      key={prof.id}
                                      style={{
                                        backgroundColor: hexToRgba(safeText, 0.08),
                                        border: `1px solid ${hairlineBorder}`,
                                      }}
                                      className="px-3 py-2 rounded-xl flex items-center justify-between gap-2 min-h-[44px]"
                                    >
                                      <span className="text-sm font-medium truncate" style={{ color: safeMuted }}>
                                        {prof.nome} · Bloqueado
                                      </span>
                                      <button
                                        type="button"
                                        disabled={busyAction}
                                        onClick={() => void handleToggleSlotBlock(hora, prof.id, true)}
                                        style={{
                                          backgroundColor: rawCard,
                                          color: safeText,
                                          border: `1px solid ${hairlineBorder}`,
                                        }}
                                        className="inline-flex items-center gap-1 px-3 min-h-[44px] rounded-lg text-xs font-bold cursor-pointer shrink-0"
                                      >
                                        <Unlock className="w-3.5 h-3.5" />
                                        <span>Liberar</span>
                                      </button>
                                    </div>
                                  );
                                }

                                if (isOccupiedByInterval) {
                                  return (
                                    <div
                                      key={prof.id}
                                      style={{
                                        backgroundColor: hexToRgba(safeText, 0.05),
                                        border: `1px solid ${hairlineBorder}`,
                                        color: safeMuted,
                                      }}
                                      className="px-3 py-2 rounded-xl text-sm flex items-center min-h-[44px] truncate"
                                    >
                                      {prof.nome} · Em atendimento
                                    </div>
                                  );
                                }

                                const profEff = resolveEffectiveScheduleForProfOnDate(
                                  agenda,
                                  selectedDate,
                                  prof.id,
                                  dayDoc
                                );
                                const inPause =
                                  profEff.isOpen &&
                                  profEff.pausas.some((p) => {
                                    const ps = parseTimeToMinutes(p.start);
                                    const pe = parseTimeToMinutes(p.end);
                                    return ps >= 0 && pe > ps && currentMin >= ps && currentMin < pe;
                                  });
                                const outsideShift =
                                  !profEff.isOpen ||
                                  currentMin < profEff.openMin ||
                                  currentMin >= profEff.closeMin;

                                if (outsideShift || inPause) {
                                  return (
                                    <div
                                      key={prof.id}
                                      style={{
                                        border: `1px dashed ${hairlineBorder}`,
                                        color: safeMuted,
                                        opacity: 0.65,
                                      }}
                                      className="px-3 py-2 rounded-xl text-xs flex items-center min-h-[44px] truncate"
                                    >
                                      {prof.nome} · {inPause ? 'Pausa' : 'Folga / Fechado'}
                                    </div>
                                  );
                                }

                                return (
                                  <div
                                    key={prof.id}
                                    style={{
                                      backgroundColor: rawBg,
                                      border: `1px dashed ${hairlineBorder}`,
                                    }}
                                    className="px-3 py-1.5 rounded-xl flex items-center justify-between gap-2 min-h-[44px]"
                                  >
                                    <span className="text-sm font-medium truncate">{prof.nome} · Livre</span>
                                    <button
                                      type="button"
                                      disabled={busyAction}
                                      onClick={() => void handleToggleSlotBlock(hora, prof.id, false)}
                                      style={{
                                        border: `1px solid ${hairlineBorder}`,
                                        color: safeText,
                                        backgroundColor: rawCard,
                                      }}
                                      className="inline-flex items-center gap-1 px-3 min-h-[44px] rounded-lg text-xs font-semibold cursor-pointer shrink-0"
                                    >
                                      <Lock className="w-3.5 h-3.5" />
                                      <span>Bloquear</span>
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5">
                  {weekDates.map((dStr) => {
                    const dayBookings = bookings.filter(
                      (b) =>
                        b.dataStr === dStr &&
                        b.status !== 'cancelado_cliente' &&
                        b.status !== 'cancelado_estabelecimento'
                    );
                    const wd = getWeekdayFromDateStr(dStr);
                    const wdLabel = WEEKDAY_NAMES_PT.find((w) => Number(w.key) === wd)?.short || '';
                    const active = dStr === selectedDate;

                    return (
                      <button
                        key={dStr}
                        type="button"
                        onClick={() => {
                          setSelectedDate(dStr);
                          setViewMode('dia');
                        }}
                        style={{
                          backgroundColor: active ? rawAccent : rawBg,
                          color: active ? onAccentColor : safeText,
                          border: `1px solid ${active ? rawAccent : hairlineBorder}`,
                        }}
                        className="p-3 rounded-xl text-left transition-all cursor-pointer space-y-2 min-h-[44px]"
                      >
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span>{wdLabel}</span>
                          <span>{formatDateBrShort(dStr).slice(0, 5)}</span>
                        </div>
                        <div className="text-lg font-extrabold tabular-nums">{dayBookings.length}</div>
                        <div className="text-xs opacity-80">
                          {dayBookings.length === 1 ? 'agendamento' : 'agendamentos'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Lista completa de agendamentos */}
            <div
              style={{ backgroundColor: rawCard, border: `1px solid ${hairlineBorder}` }}
              className={`${surfaceRadiusClass} p-4 sm:p-5 space-y-4`}
            >
              <div
                className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b pb-4"
                style={{ borderColor: hairlineBorder }}
              >
                <div>
                  <h2 style={{ fontFamily: visualCfg.headingFont }} className="text-xl font-bold">
                    Lista de agendamentos
                  </h2>
                  <p className="text-xs" style={{ color: safeMuted }}>
                    Até 50 agendamentos carregados por consulta.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="date"
                    value={filterDate}
                    onChange={(e) => setFilterDate(e.target.value)}
                    style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                    className="rounded-lg px-3 min-h-[44px] text-sm"
                  />
                  {filterDate && (
                    <button
                      type="button"
                      onClick={() => setFilterDate('')}
                      className="text-sm underline cursor-pointer px-2 min-h-[44px]"
                    >
                      Todas as datas
                    </button>
                  )}
                  <select
                    value={filterProf}
                    onChange={(e) => setFilterProf(e.target.value)}
                    style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                    className="rounded-lg px-3 min-h-[44px] text-sm"
                  >
                    <option value="all">Todos profissionais</option>
                    {agenda.profissionais.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nome}
                      </option>
                    ))}
                  </select>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value as BookingStatus | 'all')}
                    style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                    className="rounded-lg px-3 min-h-[44px] text-sm"
                  >
                    <option value="all">Todos os status</option>
                    <option value="confirmado">Confirmado</option>
                    <option value="concluido">Concluído</option>
                    <option value="cancelado_cliente">Cancelado pelo cliente</option>
                    <option value="cancelado_estabelecimento">Cancelado pelo estabelecimento</option>
                  </select>
                </div>
              </div>

              {loadingBookings ? (
                <div className="py-8 text-center text-sm" style={{ color: safeMuted }}>
                  Carregando agendamentos...
                </div>
              ) : filteredBookings.length === 0 ? (
                <div
                  style={{ backgroundColor: rawBg, color: safeMuted }}
                  className="py-8 text-center text-sm rounded-xl"
                >
                  Nenhum agendamento encontrado com esses filtros.
                </div>
              ) : (
                <div className="divide-y" style={{ borderColor: hairlineBorder }}>
                  {filteredBookings.map((b) => {
                    const badge = STATUS_BADGE[b.status] || STATUS_BADGE.confirmado;
                    const conflictReason =
                      b.status === 'confirmado'
                        ? checkBookingAgainstSchedule(b, agenda) ||
                          (b.foraDoNovoHorario ? 'Conflito com o novo horário definido' : null)
                        : null;
                    const isOutOfSchedule = Boolean(conflictReason) || b.foraDoNovoHorario === true;

                    return (
                      <div
                        key={b.id}
                        style={{ borderColor: hairlineBorder }}
                        className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-base font-bold">{b.nome}</span>
                            <span className={`px-2 py-0.5 rounded-md border text-xs font-semibold ${badge.cls}`}>
                              {badge.label}
                            </span>
                            {isOutOfSchedule && b.status === 'confirmado' && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold">
                                <AlertTriangle className="w-3.5 h-3.5" />
                                <span>Fora do novo horário</span>
                              </span>
                            )}
                            {b.isManual && (
                              <span
                                style={{ backgroundColor: hexToRgba(safeText, 0.08), color: safeMuted }}
                                className="px-2 py-0.5 rounded-md text-xs font-medium"
                              >
                                Encaixe manual
                              </span>
                            )}
                          </div>
                          <div className="text-sm font-medium">
                            {formatDateBrShort(b.dataStr)} às {b.horaInicio} · {b.profissionalNome} ·{' '}
                            {b.servicos.map((s) => s.nome).join(', ')} ({b.duracaoMin} min ·{' '}
                            {formatCurrencyBrl(b.total)})
                          </div>
                          <div className="text-xs" style={{ color: safeMuted }}>
                            {b.whatsapp ? `WhatsApp: ${b.whatsapp}` : 'Sem WhatsApp'}
                            {b.email ? ` · E-mail: ${b.email}` : ''}
                          </div>
                          {conflictReason && (
                            <div className="text-xs font-semibold text-amber-700">{conflictReason}</div>
                          )}
                          {b.motivoCancelamento && (
                            <div className="text-xs text-red-600">Motivo: {b.motivoCancelamento}</div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {b.status === 'confirmado' && (
                            <>
                              <button
                                type="button"
                                disabled={busyAction}
                                onClick={() => void handleConfirmStatus(b, 'concluido')}
                                className="inline-flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer"
                              >
                                <Check className="w-4 h-4" />
                                <span>Concluído</span>
                              </button>
                              <button
                                type="button"
                                disabled={busyAction}
                                onClick={() => {
                                  setRescheduleModalBooking(b);
                                  setReschedDate(b.dataStr);
                                  setReschedProfId(b.profissionalId);
                                  setReschedHora('');
                                }}
                                style={{
                                  backgroundColor: rawBg,
                                  color: safeText,
                                  border: `1px solid ${hairlineBorder}`,
                                }}
                                className="px-3.5 min-h-[44px] rounded-lg text-sm font-semibold cursor-pointer"
                              >
                                Remarcar
                              </button>
                              <button
                                type="button"
                                disabled={busyAction}
                                onClick={() => {
                                  setCancelModalBooking(b);
                                  setCancelReason('');
                                }}
                                className="px-3.5 min-h-[44px] rounded-lg border border-red-300 bg-white hover:bg-red-50 text-sm font-semibold text-red-700 cursor-pointer"
                              >
                                Cancelar
                              </button>
                            </>
                          )}
                          {(b.status === 'cancelado_cliente' || b.status === 'cancelado_estabelecimento') && (
                            <button
                              type="button"
                              disabled={busyAction}
                              onClick={() => {
                                setRescheduleModalBooking(b);
                                setReschedDate(spToday);
                                setReschedProfId(b.profissionalId);
                                setReschedHora('');
                              }}
                              style={{
                                backgroundColor: rawBg,
                                color: safeText,
                                border: `1px solid ${hairlineBorder}`,
                              }}
                              className="px-3.5 min-h-[44px] rounded-lg text-sm font-semibold cursor-pointer"
                            >
                              Remarcar
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ABA 2: SERVIÇOS E PROFISSIONAIS */}
        {subTab === 'servicos' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div
              style={{ backgroundColor: rawCard, border: `1px solid ${hairlineBorder}` }}
              className={`lg:col-span-8 ${surfaceRadiusClass} p-5 space-y-5`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 style={{ fontFamily: visualCfg.headingFont }} className="text-xl font-bold">
                    Serviços e duração
                  </h2>
                  <p className="text-sm" style={{ color: safeMuted }}>
                    Alterar a duração não muda reservas já confirmadas. Serviços desativados ficam ocultos para clientes.
                  </p>
                </div>
              </div>

              {/* Importação por texto colado */}
              <div
                style={{ backgroundColor: rawBg, border: `1px solid ${hairlineBorder}` }}
                className="p-4 rounded-xl space-y-3"
              >
                <div className="text-sm font-bold flex items-center gap-2">
                  <FileText className="w-4 h-4" style={{ color: safeAccentText }} />
                  <span>Importar serviços por texto colado</span>
                </div>
                <textarea
                  rows={2}
                  value={aiRawText}
                  onChange={(e) => setAiRawText(e.target.value)}
                  placeholder="Cole sua lista com nome, duração e preço..."
                  style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                  className="w-full rounded-lg px-3.5 py-2.5 text-base"
                />
                <button
                  type="button"
                  disabled={parsingAi}
                  onClick={() => void handleParseMoreServices()}
                  style={{ backgroundColor: rawAccent, color: onAccentColor }}
                  className={`px-4 min-h-[44px] text-sm font-bold cursor-pointer ${buttonRadiusClass}`}
                >
                  {parsingAi ? 'Importando...' : 'Organizar lista'}
                </button>
              </div>

              {/* Lista editável de serviços */}
              <div className="space-y-4">
                {draftAgenda.servicos.map((srv, idx) => {
                  const isActive = srv.ativo !== false;
                  const buffer = normalizeServiceBufferMin(srv.bufferMin);
                  const blockedTotal = normalizeServiceDurationMin(srv.duracaoMin) + buffer;

                  return (
                    <div
                      key={srv.id}
                      style={{
                        backgroundColor: rawBg,
                        border: `1px solid ${isActive ? hairlineBorder : hexToRgba(safeText, 0.25)}`,
                        opacity: isActive ? 1 : 0.72,
                      }}
                      className="p-4 rounded-xl space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider" style={{ color: safeMuted }}>
                          Serviço #{idx + 1} · {isActive ? 'Ativo' : 'Desativado'}
                        </span>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateDraftService(srv.id, { ativo: !isActive })}
                            style={{
                              backgroundColor: isActive ? hexToRgba('#10b981', 0.14) : rawCard,
                              color: isActive ? (isLight ? '#065f46' : '#6ee7b7') : safeText,
                              border: `1px solid ${isActive ? hexToRgba('#10b981', 0.45) : hairlineBorder}`,
                            }}
                            className="px-3.5 min-h-[44px] rounded-lg text-sm font-semibold cursor-pointer"
                          >
                            {isActive ? 'Ativo · Desativar' : 'Desativado · Ativar'}
                          </button>

                          {draftAgenda.servicos.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setDraftAgenda((prev) => ({
                                  ...prev,
                                  servicos: prev.servicos.filter((item) => item.id !== srv.id),
                                }))
                              }
                              className="min-h-[44px] min-w-[44px] flex items-center justify-center text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                              aria-label="Remover serviço"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                        <div className="sm:col-span-5">
                          <label className="block text-xs font-semibold mb-1" style={{ color: safeMuted }}>
                            Nome do serviço
                          </label>
                          <input
                            type="text"
                            value={srv.nome}
                            onChange={(e) => updateDraftService(srv.id, { nome: e.target.value })}
                            style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                            className="w-full rounded-lg px-3 min-h-[44px] text-base font-semibold"
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <label className="block text-xs font-semibold mb-1" style={{ color: safeMuted }}>
                            Preço (R$)
                          </label>
                          <input
                            type="number"
                            min={0}
                            step="1"
                            value={srv.preco}
                            onChange={(e) =>
                              updateDraftService(srv.id, { preco: Math.max(0, Number(e.target.value) || 0) })
                            }
                            style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                            className="w-full rounded-lg px-3 min-h-[44px] text-base"
                          />
                        </div>
                        <div className="sm:col-span-4">
                          <label className="block text-xs font-semibold mb-1" style={{ color: safeMuted }}>
                            Descrição curta
                          </label>
                          <input
                            type="text"
                            value={srv.descricao}
                            onChange={(e) => updateDraftService(srv.id, { descricao: e.target.value })}
                            style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                            className="w-full rounded-lg px-3 min-h-[44px] text-base"
                          />
                        </div>
                      </div>

                      {/* Seletor de Duração */}
                      <div className="space-y-2">
                        <label className="block text-sm font-semibold">Duração do atendimento</label>
                        <div className="flex flex-wrap items-center gap-2">
                          {DURATION_SHORTCUTS.map((mins) => {
                            const selected = srv.duracaoMin === mins;
                            return (
                              <button
                                key={mins}
                                type="button"
                                onClick={() => updateDraftService(srv.id, { duracaoMin: mins })}
                                style={{
                                  backgroundColor: selected ? rawAccent : rawCard,
                                  color: selected ? onAccentColor : safeText,
                                  border: `1px solid ${selected ? rawAccent : hairlineBorder}`,
                                }}
                                className="px-3.5 min-h-[44px] rounded-lg text-base font-semibold tabular-nums cursor-pointer"
                              >
                                {mins} min
                              </button>
                            );
                          })}
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min={5}
                              max={480}
                              step={5}
                              value={srv.duracaoMin}
                              onChange={(e) =>
                                updateDraftService(srv.id, {
                                  duracaoMin: Number(e.target.value),
                                })
                              }
                              onBlur={(e) =>
                                updateDraftService(srv.id, {
                                  duracaoMin: normalizeServiceDurationMin(Number(e.target.value)),
                                })
                              }
                              aria-label="Outra duração em minutos"
                              style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                              className="w-24 rounded-lg px-3 min-h-[44px] text-base font-semibold tabular-nums"
                            />
                            <span className="text-sm" style={{ color: safeMuted }}>
                              min
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Intervalo depois do serviço */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                        <div className="space-y-1.5">
                          <label className="block text-sm font-semibold">
                            Intervalo depois do serviço (limpeza e preparo)
                          </label>
                          <div className="flex flex-wrap gap-2">
                            {BUFFER_OPTIONS.map((buf) => {
                              const selected = buffer === buf;
                              return (
                                <button
                                  key={buf}
                                  type="button"
                                  onClick={() => updateDraftService(srv.id, { bufferMin: buf })}
                                  style={{
                                    backgroundColor: selected ? rawAccent : rawCard,
                                    color: selected ? onAccentColor : safeText,
                                    border: `1px solid ${selected ? rawAccent : hairlineBorder}`,
                                  }}
                                  className="px-3.5 min-h-[44px] rounded-lg text-base font-semibold tabular-nums cursor-pointer"
                                >
                                  {buf === 0 ? 'Sem intervalo' : `+${buf} min`}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                        <div className="text-sm font-semibold shrink-0" style={{ color: safeAccentText }}>
                          Bloqueia {blockedTotal} min na agenda
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Adicionar novo serviço */}
              <div
                style={{ backgroundColor: rawBg, border: `1px solid ${hairlineBorder}` }}
                className="p-4 rounded-xl space-y-3"
              >
                <div className="text-base font-bold">Adicionar novo serviço</div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <input
                    type="text"
                    value={newSrvName}
                    onChange={(e) => setNewSrvName(e.target.value)}
                    placeholder="Nome do serviço"
                    style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                    className="sm:col-span-5 rounded-lg px-3 min-h-[44px] text-base"
                  />
                  <input
                    type="text"
                    value={newSrvPrice}
                    onChange={(e) => setNewSrvPrice(e.target.value)}
                    placeholder="Preço (R$)"
                    style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                    className="sm:col-span-3 rounded-lg px-3 min-h-[44px] text-base"
                  />
                  <input
                    type="text"
                    value={newSrvDesc}
                    onChange={(e) => setNewSrvDesc(e.target.value)}
                    placeholder="Descrição opcional"
                    style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                    className="sm:col-span-4 rounded-lg px-3 min-h-[44px] text-base"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {DURATION_SHORTCUTS.map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setNewSrvDuration(mins)}
                      style={{
                        backgroundColor: newSrvDuration === mins ? rawAccent : rawCard,
                        color: newSrvDuration === mins ? onAccentColor : safeText,
                        border: `1px solid ${newSrvDuration === mins ? rawAccent : hairlineBorder}`,
                      }}
                      className="px-3 min-h-[44px] rounded-lg text-base font-semibold cursor-pointer"
                    >
                      {mins}m
                    </button>
                  ))}
                  <input
                    type="number"
                    min={5}
                    max={480}
                    step={5}
                    value={newSrvDuration}
                    onChange={(e) => setNewSrvDuration(Number(e.target.value))}
                    style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                    className="w-24 rounded-lg px-3 min-h-[44px] text-base"
                  />
                  <select
                    value={newSrvBuffer}
                    onChange={(e) => setNewSrvBuffer(Number(e.target.value) as 0 | 5 | 10 | 15)}
                    style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                    className="rounded-lg px-3 min-h-[44px] text-base"
                  >
                    <option value={0}>Preparo: 0 min</option>
                    <option value={5}>Preparo: +5 min</option>
                    <option value={10}>Preparo: +10 min</option>
                    <option value={15}>Preparo: +15 min</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleAddNewServiceToDraft}
                    style={{ backgroundColor: rawAccent, color: onAccentColor }}
                    className={`inline-flex items-center gap-2 px-4 min-h-[44px] text-base font-bold cursor-pointer ${buttonRadiusClass}`}
                  >
                    <Plus className="w-4 h-4" />
                    <span>Adicionar serviço</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Profissionais */}
            <div
              style={{ backgroundColor: rawCard, border: `1px solid ${hairlineBorder}` }}
              className={`lg:col-span-4 ${surfaceRadiusClass} p-5 space-y-4 h-fit`}
            >
              <h2 style={{ fontFamily: visualCfg.headingFont }} className="text-xl font-bold">
                Profissionais
              </h2>
              <div className="space-y-3">
                {draftAgenda.profissionais.map((prof) => (
                  <div
                    key={prof.id}
                    style={{ backgroundColor: rawBg, border: `1px solid ${hairlineBorder}` }}
                    className="p-3 rounded-xl space-y-2.5"
                  >
                    <div className="flex items-center gap-3">
                      {prof.fotoUrl ? (
                        <img
                          src={prof.fotoUrl}
                          alt={prof.nome}
                          className="w-11 h-11 rounded-full object-cover shrink-0"
                        />
                      ) : (
                        <div
                          style={{ backgroundColor: hexToRgba(rawAccent, 0.16), color: safeAccentText }}
                          className="w-11 h-11 rounded-full font-bold text-sm flex items-center justify-center shrink-0"
                        >
                          {prof.nome.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <input
                        type="text"
                        value={prof.nome}
                        onChange={(e) =>
                          setDraftAgenda((prev) => ({
                            ...prev,
                            profissionais: prev.profissionais.map((p) =>
                              p.id === prof.id ? { ...p, nome: e.target.value } : p
                            ),
                          }))
                        }
                        style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                        className="flex-1 min-w-0 rounded-lg px-3 min-h-[44px] text-base font-semibold"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <label
                        style={{
                          backgroundColor: rawCard,
                          border: `1px solid ${hairlineBorder}`,
                          color: safeText,
                        }}
                        className="inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-lg text-sm font-semibold cursor-pointer"
                      >
                        <Upload className="w-4 h-4" />
                        <span>Foto</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => void handleUploadProfPhoto(prof.id, e)}
                          className="hidden"
                        />
                      </label>
                      {draftAgenda.profissionais.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraftAgenda((prev) => ({
                              ...prev,
                              profissionais: prev.profissionais.filter((p) => p.id !== prof.id),
                            }))
                          }
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                          aria-label="Remover profissional"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2 pt-2 border-t" style={{ borderColor: hairlineBorder }}>
                <input
                  type="text"
                  value={newProfName}
                  onChange={(e) => setNewProfName(e.target.value)}
                  placeholder="Nome do profissional"
                  style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                  className="w-full rounded-lg px-3 min-h-[44px] text-base"
                />
                <input
                  type="text"
                  value={newProfSpec}
                  onChange={(e) => setNewProfSpec(e.target.value)}
                  placeholder="Especialidade (opcional)"
                  style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                  className="w-full rounded-lg px-3 min-h-[44px] text-base"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newProfName.trim()) return;
                    setDraftAgenda((prev) => ({
                      ...prev,
                      profissionais: [
                        ...prev.profissionais,
                        {
                          id: `prof_${Date.now().toString(36)}`,
                          nome: newProfName.trim(),
                          especialidade: newProfSpec.trim() || undefined,
                          usaHorarioCasa: true,
                        },
                      ],
                    }));
                    setNewProfName('');
                    setNewProfSpec('');
                  }}
                  style={{ backgroundColor: rawAccent, color: onAccentColor }}
                  className={`w-full min-h-[44px] text-base font-bold cursor-pointer ${buttonRadiusClass}`}
                >
                  Adicionar profissional
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ABA 3: HORÁRIOS DE ATENDIMENTO */}
        {subTab === 'horarios' && (
          <div className="space-y-6">
            {/* Regras gerais de horários */}
            <div
              style={{ backgroundColor: rawCard, border: `1px solid ${hairlineBorder}` }}
              className={`${surfaceRadiusClass} p-5 space-y-5`}
            >
              <h2 style={{ fontFamily: visualCfg.headingFont }} className="text-xl font-bold">
                Regras e intervalo entre horários
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1.5">
                    Intervalo entre horários
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {([15, 30, 60] as const).map((slotVal) => {
                      const active = draftAgenda.slotMinutos === slotVal;
                      return (
                        <button
                          key={slotVal}
                          type="button"
                          onClick={() => setDraftAgenda((prev) => ({ ...prev, slotMinutos: slotVal }))}
                          style={{
                            backgroundColor: active ? rawAccent : rawBg,
                            color: active ? onAccentColor : safeText,
                            border: `1px solid ${active ? rawAccent : hairlineBorder}`,
                          }}
                          className="min-h-[44px] rounded-lg text-base font-semibold cursor-pointer"
                        >
                          {slotVal} min
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1.5">
                    Antecedência mínima (horas)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={720}
                    step={0.5}
                    value={Number((draftAgenda.antecedenciaMin / 60).toFixed(2))}
                    onChange={(e) => {
                      const h = Math.max(0, Number(e.target.value) || 0);
                      setDraftAgenda((prev) => ({ ...prev, antecedenciaMin: Math.round(h * 60) }));
                    }}
                    style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                    className="w-full rounded-lg px-3 min-h-[44px] text-base"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1.5">
                    Limite de dias à frente (dias)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={180}
                    value={draftAgenda.diasAFrente}
                    onChange={(e) =>
                      setDraftAgenda((prev) => ({
                        ...prev,
                        diasAFrente: Math.max(1, Math.min(180, Number(e.target.value) || 1)),
                      }))
                    }
                    style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                    className="w-full rounded-lg px-3 min-h-[44px] text-base"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1.5">
                    Prazo cancelamento (horas)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={168}
                    step={0.5}
                    value={Number((draftAgenda.cancelamentoPrazoMin / 60).toFixed(2))}
                    onChange={(e) => {
                      const h = Math.max(0, Number(e.target.value) || 0);
                      setDraftAgenda((prev) => ({
                        ...prev,
                        cancelamentoPrazoMin: Math.round(h * 60),
                      }));
                    }}
                    style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                    className="w-full rounded-lg px-3 min-h-[44px] text-base"
                  />
                </div>
              </div>
            </div>

            {/* Escala semanal: Casa ou Profissional */}
            <div
              style={{ backgroundColor: rawCard, border: `1px solid ${hairlineBorder}` }}
              className={`${surfaceRadiusClass} p-5 space-y-5`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <h2 style={{ fontFamily: visualCfg.headingFont }} className="text-xl font-bold">
                    Escala semanal de atendimento
                  </h2>
                  <p className="text-sm" style={{ color: safeMuted }}>
                    Horários em intervalos de 5 minutos com até 2 pausas por dia.
                  </p>
                </div>
              </div>

              {/* Seletor: Horário da casa vs cada profissional */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setScheduleScopeId('HOUSE')}
                  style={{
                    backgroundColor: scheduleScopeId === 'HOUSE' ? rawAccent : rawBg,
                    color: scheduleScopeId === 'HOUSE' ? onAccentColor : safeText,
                    border: `1px solid ${scheduleScopeId === 'HOUSE' ? rawAccent : hairlineBorder}`,
                  }}
                  className={`px-4 min-h-[44px] text-base font-semibold cursor-pointer ${buttonRadiusClass}`}
                >
                  Horário da casa
                </button>
                {draftAgenda.profissionais.map((prof) => {
                  const selected = scheduleScopeId === prof.id;
                  const isCustom = prof.usaHorarioCasa === false;
                  return (
                    <button
                      key={prof.id}
                      type="button"
                      onClick={() => setScheduleScopeId(prof.id)}
                      style={{
                        backgroundColor: selected ? rawAccent : rawBg,
                        color: selected ? onAccentColor : safeText,
                        border: `1px solid ${selected ? rawAccent : hairlineBorder}`,
                      }}
                      className={`px-4 min-h-[44px] text-base font-semibold cursor-pointer ${buttonRadiusClass}`}
                    >
                      {prof.nome} {isCustom ? '(Próprio)' : '(Casa)'}
                    </button>
                  );
                })}
              </div>

              {/* Controle de herança quando um profissional está selecionado */}
              {editingProfessional && (
                <div
                  style={{ backgroundColor: rawBg, border: `1px solid ${hairlineBorder}` }}
                  className="p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="text-base font-bold">
                      Escala de {editingProfessional.nome}
                    </div>
                    <div className="text-sm" style={{ color: safeMuted }}>
                      {isEditingInheritedProf
                        ? 'Seguindo o horário padrão da casa automaticamente.'
                        : 'Usando horário personalizado próprio deste profissional.'}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setDraftAgenda((prev) => ({
                          ...prev,
                          profissionais: prev.profissionais.map((p) =>
                            p.id === editingProfessional.id
                              ? {
                                  ...p,
                                  usaHorarioCasa: !isEditingInheritedProf,
                                  horarioSemana:
                                    p.horarioSemana || cloneWeeklySchedule(prev.horarioSemana),
                                }
                              : p
                          ),
                        }));
                      }}
                      style={{
                        backgroundColor: !isEditingInheritedProf ? rawAccent : rawCard,
                        color: !isEditingInheritedProf ? onAccentColor : safeText,
                        border: `1px solid ${!isEditingInheritedProf ? rawAccent : hairlineBorder}`,
                      }}
                      className="px-4 min-h-[44px] rounded-lg text-sm font-semibold cursor-pointer"
                    >
                      {isEditingInheritedProf ? 'Definir horário próprio' : 'Voltar a seguir a casa'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDraftAgenda((prev) => ({
                          ...prev,
                          profissionais: prev.profissionais.map((p) =>
                            p.id === editingProfessional.id
                              ? {
                                  ...p,
                                  usaHorarioCasa: false,
                                  horarioSemana: cloneWeeklySchedule(prev.horarioSemana),
                                }
                              : p
                          ),
                        }));
                        setFeedback(`Horário da casa copiado para ${editingProfessional.nome}.`);
                      }}
                      style={{
                        backgroundColor: rawCard,
                        color: safeText,
                        border: `1px solid ${hairlineBorder}`,
                      }}
                      className="inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-lg text-sm font-semibold cursor-pointer"
                    >
                      <Copy className="w-4 h-4" />
                      <span>Copiar horário da casa</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Dias da semana */}
              <div className="space-y-3">
                {WEEKDAY_NAMES_PT.map((day) => {
                  const dayCfg = activeWeeklyMap[day.key] || {
                    enabled: false,
                    open: '09:00',
                    close: '18:00',
                    pausas: [],
                  };
                  const pausas = getEffectiveDayPauses(dayCfg);
                  const previewText = formatDaySchedulePreview(Number(day.key), dayCfg);

                  return (
                    <div
                      key={day.key}
                      style={{
                        backgroundColor: rawBg,
                        border: `1px solid ${hairlineBorder}`,
                        opacity: isEditingInheritedProf ? 0.68 : 1,
                      }}
                      className="p-4 rounded-xl space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            disabled={isEditingInheritedProf}
                            onClick={() =>
                              updateWeeklyScheduleInDraft((curr) => ({
                                ...curr,
                                [day.key]: { ...curr[day.key], enabled: !dayCfg.enabled },
                              }))
                            }
                            style={{
                              backgroundColor: dayCfg.enabled ? rawAccent : rawCard,
                              color: dayCfg.enabled ? onAccentColor : safeText,
                              border: `1px solid ${dayCfg.enabled ? rawAccent : hairlineBorder}`,
                            }}
                            className="px-4 min-h-[44px] rounded-lg text-base font-bold cursor-pointer disabled:cursor-not-allowed min-w-[175px] text-left flex items-center justify-between"
                          >
                            <span>{day.full}</span>
                            <span className="text-xs uppercase opacity-90">
                              {dayCfg.enabled ? 'Aberto' : 'Fechado'}
                            </span>
                          </button>

                          {dayCfg.enabled && (
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-medium" style={{ color: safeMuted }}>
                                Abre
                              </span>
                              <select
                                disabled={isEditingInheritedProf}
                                value={dayCfg.open}
                                onChange={(e) =>
                                  updateWeeklyScheduleInDraft((curr) => ({
                                    ...curr,
                                    [day.key]: { ...curr[day.key], open: e.target.value },
                                  }))
                                }
                                style={{
                                  backgroundColor: inputBg,
                                  color: safeText,
                                  border: `1px solid ${hairlineBorder}`,
                                }}
                                className="rounded-lg px-3 min-h-[44px] text-base font-semibold tabular-nums"
                              >
                                {timeOptions5Min.map((t) => (
                                  <option key={t} value={t}>
                                    {t}
                                  </option>
                                ))}
                              </select>
                              <span className="text-sm font-medium" style={{ color: safeMuted }}>
                                Fecha
                              </span>
                              <select
                                disabled={isEditingInheritedProf}
                                value={dayCfg.close}
                                onChange={(e) =>
                                  updateWeeklyScheduleInDraft((curr) => ({
                                    ...curr,
                                    [day.key]: { ...curr[day.key], close: e.target.value },
                                  }))
                                }
                                style={{
                                  backgroundColor: inputBg,
                                  color: safeText,
                                  border: `1px solid ${hairlineBorder}`,
                                }}
                                className="rounded-lg px-3 min-h-[44px] text-base font-semibold tabular-nums"
                              >
                                {timeOptions5Min.map((t) => (
                                  <option key={t} value={t}>
                                    {t}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}
                        </div>

                        {!isEditingInheritedProf && (
                          <div className="flex flex-wrap items-center gap-2">
                            {dayCfg.enabled && pausas.length < 2 && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateWeeklyScheduleInDraft((curr) => ({
                                    ...curr,
                                    [day.key]: {
                                      ...curr[day.key],
                                      pausas: [
                                        ...pausas,
                                        pausas.length === 0
                                          ? { start: '12:00', end: '13:00' }
                                          : { start: '16:00', end: '16:15' },
                                      ],
                                    },
                                  }))
                                }
                                style={{
                                  backgroundColor: rawCard,
                                  color: safeText,
                                  border: `1px solid ${hairlineBorder}`,
                                }}
                                className="inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-lg text-sm font-semibold cursor-pointer"
                              >
                                <Plus className="w-4 h-4" />
                                <span>Adicionar pausa</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() =>
                                setCopyDayTargetKey((prev) => (prev === day.key ? null : day.key))
                              }
                              style={{
                                backgroundColor: rawCard,
                                color: safeText,
                                border: `1px solid ${hairlineBorder}`,
                              }}
                              className="inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-lg text-sm font-semibold cursor-pointer"
                            >
                              <Copy className="w-4 h-4" />
                              <span>Copiar para outros dias</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {copyDayTargetKey === day.key && !isEditingInheritedProf && (
                        <div
                          style={{ backgroundColor: rawCard, border: `1px solid ${hairlineBorder}` }}
                          className="p-3 rounded-lg flex flex-wrap items-center gap-2"
                        >
                          <span className="text-sm font-semibold mr-1">Aplicar horário de {day.full} em:</span>
                          <button
                            type="button"
                            onClick={() => handleCopyDayToOthers(day.key, 'weekdays')}
                            style={{ backgroundColor: rawAccent, color: onAccentColor }}
                            className="px-3.5 min-h-[44px] rounded-lg text-sm font-semibold cursor-pointer"
                          >
                            Seg a Sex
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopyDayToOthers(day.key, 'all')}
                            style={{
                              backgroundColor: rawBg,
                              color: safeText,
                              border: `1px solid ${hairlineBorder}`,
                            }}
                            className="px-3.5 min-h-[44px] rounded-lg text-sm font-semibold cursor-pointer"
                          >
                            Todos os 7 dias
                          </button>
                          <button
                            type="button"
                            onClick={() => setCopyDayTargetKey(null)}
                            className="px-3 min-h-[44px] text-sm underline cursor-pointer"
                          >
                            Fechar
                          </button>
                        </div>
                      )}

                      {/* Lista de pausas do dia (até 2) */}
                      {dayCfg.enabled && pausas.length > 0 && (
                        <div className="space-y-2 pl-2 border-l-2" style={{ borderColor: rawAccent }}>
                          {pausas.map((pause, pIdx) => (
                            <div key={pIdx} className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-semibold min-w-[70px]">
                                Pausa {pIdx + 1}:
                              </span>
                              <select
                                disabled={isEditingInheritedProf}
                                value={pause.start}
                                onChange={(e) =>
                                  updateWeeklyScheduleInDraft((curr) => ({
                                    ...curr,
                                    [day.key]: {
                                      ...curr[day.key],
                                      pausas: pausas.map((item, idx2) =>
                                        idx2 === pIdx ? { ...item, start: e.target.value } : item
                                      ),
                                    },
                                  }))
                                }
                                style={{
                                  backgroundColor: inputBg,
                                  color: safeText,
                                  border: `1px solid ${hairlineBorder}`,
                                }}
                                className="rounded-lg px-3 min-h-[44px] text-base tabular-nums"
                              >
                                {timeOptions5Min.map((t) => (
                                  <option key={t} value={t}>
                                    {t}
                                  </option>
                                ))}
                              </select>
                              <span className="text-sm" style={{ color: safeMuted }}>
                                às
                              </span>
                              <select
                                disabled={isEditingInheritedProf}
                                value={pause.end}
                                onChange={(e) =>
                                  updateWeeklyScheduleInDraft((curr) => ({
                                    ...curr,
                                    [day.key]: {
                                      ...curr[day.key],
                                      pausas: pausas.map((item, idx2) =>
                                        idx2 === pIdx ? { ...item, end: e.target.value } : item
                                      ),
                                    },
                                  }))
                                }
                                style={{
                                  backgroundColor: inputBg,
                                  color: safeText,
                                  border: `1px solid ${hairlineBorder}`,
                                }}
                                className="rounded-lg px-3 min-h-[44px] text-base tabular-nums"
                              >
                                {timeOptions5Min.map((t) => (
                                  <option key={t} value={t}>
                                    {t}
                                  </option>
                                ))}
                              </select>
                              {!isEditingInheritedProf && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateWeeklyScheduleInDraft((curr) => ({
                                      ...curr,
                                      [day.key]: {
                                        ...curr[day.key],
                                        pausas: pausas.filter((_, idx2) => idx2 !== pIdx),
                                      },
                                    }))
                                  }
                                  className="px-3 min-h-[44px] rounded-lg border border-red-300 text-red-600 text-sm font-semibold cursor-pointer"
                                >
                                  Remover pausa
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Prévia ao vivo */}
                      <div className="text-sm font-medium pt-0.5" style={{ color: safeAccentText }}>
                        {previewText}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Dados do local & Modelo visual */}
            <div
              style={{ backgroundColor: rawCard, border: `1px solid ${hairlineBorder}` }}
              className={`${surfaceRadiusClass} p-5 space-y-5`}
            >
              <h2 style={{ fontFamily: visualCfg.headingFont }} className="text-xl font-bold">
                Dados do estabelecimento e modelo visual
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Nome do local</label>
                  <input
                    type="text"
                    value={draftAgenda.nome}
                    onChange={(e) => setDraftAgenda((prev) => ({ ...prev, nome: e.target.value }))}
                    style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                    className="w-full rounded-lg px-3 min-h-[44px] text-base"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">WhatsApp</label>
                  <input
                    type="tel"
                    value={draftAgenda.whatsapp}
                    onChange={(e) =>
                      setDraftAgenda((prev) => ({ ...prev, whatsapp: formatPhoneBrMask(e.target.value) }))
                    }
                    style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                    className="w-full rounded-lg px-3 min-h-[44px] text-base"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Endereço</label>
                  <input
                    type="text"
                    value={draftAgenda.endereco}
                    onChange={(e) => setDraftAgenda((prev) => ({ ...prev, endereco: e.target.value }))}
                    style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                    className="w-full rounded-lg px-3 min-h-[44px] text-base"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Instagram</label>
                  <input
                    type="text"
                    value={draftAgenda.instagram}
                    onChange={(e) => setDraftAgenda((prev) => ({ ...prev, instagram: e.target.value }))}
                    style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                    className="w-full rounded-lg px-3 min-h-[44px] text-base"
                  />
                </div>
                <div className="md:col-span-2">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label htmlFor="agenda-sobre-input" className="block text-sm font-semibold">
                      Sobre
                    </label>
                    <span className="text-xs tabular-nums" style={{ color: safeMuted }}>
                      {(draftAgenda.sobre || '').length}/280
                    </span>
                  </div>
                  <textarea
                    id="agenda-sobre-input"
                    rows={3}
                    maxLength={280}
                    value={draftAgenda.sobre || ''}
                    onChange={(e) =>
                      setDraftAgenda((prev) => ({
                        ...prev,
                        sobre: e.target.value.slice(0, 280),
                      }))
                    }
                    placeholder="Conte brevemente a proposta do seu espaço (se ficar vazio, o bloco fica oculto na página)."
                    style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                    className="w-full rounded-lg px-3 py-2.5 text-base resize-y"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-sm font-bold">Modelo visual</div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {AGENDA_VISUAL_MODEL_LIST.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() =>
                        setDraftAgenda((prev) => ({ ...prev, visualModel: m.id as AgendaVisualModel }))
                      }
                      className={`p-3 rounded-xl border text-left cursor-pointer min-h-[44px] ${
                        draftAgenda.visualModel === m.id ? 'ring-2 ring-offset-1' : ''
                      }`}
                      style={{
                        backgroundColor: m.colors.bg,
                        color: m.colors.text,
                        borderColor: m.colors.accent,
                      }}
                    >
                      <div className="text-sm font-bold">{m.name}</div>
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-base font-medium cursor-pointer min-h-[44px]">
                <input
                  type="checkbox"
                  checked={draftAgenda.reviewsEnabled}
                  onChange={(e) =>
                    setDraftAgenda((prev) => ({ ...prev, reviewsEnabled: e.target.checked }))
                  }
                  className="w-5 h-5 rounded"
                />
                <span>Permitir avaliações reais de clientes após atendimentos concluídos</span>
              </label>
            </div>
          </div>
        )}

        {/* ABA 4: EXCEÇÕES E DATAS ESPECIAIS */}
        {subTab === 'excecoes' && (
          <div className="space-y-6">
            <div
              style={{ backgroundColor: rawCard, border: `1px solid ${hairlineBorder}` }}
              className={`${surfaceRadiusClass} p-5 space-y-5`}
            >
              <div>
                <h2 style={{ fontFamily: visualCfg.headingFont }} className="text-xl font-bold">
                  Datas especiais e exceções
                </h2>
                <p className="text-sm" style={{ color: safeMuted }}>
                  Cadastre feriados fechados, dias com horário reduzido ou folgas individuais de profissionais.
                </p>
              </div>

              <div
                style={{ backgroundColor: rawBg, border: `1px solid ${hairlineBorder}` }}
                className="p-4 rounded-xl space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-3">
                    <label className="block text-sm font-semibold mb-1">Data</label>
                    <input
                      type="date"
                      value={newExDate}
                      onChange={(e) => setNewExDate(e.target.value)}
                      style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                      className="w-full rounded-lg px-3 min-h-[44px] text-base"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-sm font-semibold mb-1">Tipo de exceção</label>
                    <select
                      value={newExTipo}
                      onChange={(e) => setNewExTipo(e.target.value as SpecialDateType)}
                      style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                      className="w-full rounded-lg px-3 min-h-[44px] text-base"
                    >
                      <option value="fechado">Feriado / Dia fechado</option>
                      <option value="horario_reduzido">Horário reduzido</option>
                      <option value="folga_profissional">Folga de profissional</option>
                    </select>
                  </div>
                  <div className="sm:col-span-5">
                    <label className="block text-sm font-semibold mb-1">Motivo (opcional)</label>
                    <input
                      type="text"
                      value={newExMotivo}
                      onChange={(e) => setNewExMotivo(e.target.value)}
                      placeholder="Ex.: Feriado municipal, curso, folga"
                      style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                      className="w-full rounded-lg px-3 min-h-[44px] text-base"
                    />
                  </div>
                </div>

                {newExTipo === 'folga_profissional' && (
                  <div className="max-w-sm">
                    <label className="block text-sm font-semibold mb-1">Profissional de folga</label>
                    <select
                      value={newExProfId}
                      onChange={(e) => setNewExProfId(e.target.value)}
                      style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                      className="w-full rounded-lg px-3 min-h-[44px] text-base"
                    >
                      {draftAgenda.profissionais.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.nome}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {newExTipo === 'horario_reduzido' && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold">Abre</span>
                        <select
                          value={newExOpen}
                          onChange={(e) => setNewExOpen(e.target.value)}
                          style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                          className="rounded-lg px-3 min-h-[44px] text-base"
                        >
                          {timeOptions5Min.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold">Fecha</span>
                        <select
                          value={newExClose}
                          onChange={(e) => setNewExClose(e.target.value)}
                          style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                          className="rounded-lg px-3 min-h-[44px] text-base"
                        >
                          {timeOptions5Min.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>
                      {newExPausas.length < 2 && (
                        <button
                          type="button"
                          onClick={() =>
                            setNewExPausas((prev) => [...prev, { start: '12:00', end: '13:00' }])
                          }
                          style={{ backgroundColor: rawCard, color: safeText, border: `1px solid ${hairlineBorder}` }}
                          className="px-3 min-h-[44px] rounded-lg text-sm font-semibold cursor-pointer"
                        >
                          + Adicionar pausa
                        </button>
                      )}
                    </div>

                    {newExPausas.map((p, idx) => (
                      <div key={idx} className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold">Pausa {idx + 1}:</span>
                        <select
                          value={p.start}
                          onChange={(e) =>
                            setNewExPausas((prev) =>
                              prev.map((item, i2) => (i2 === idx ? { ...item, start: e.target.value } : item))
                            )
                          }
                          style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                          className="rounded-lg px-3 min-h-[44px] text-base"
                        >
                          {timeOptions5Min.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                        <span className="text-sm">às</span>
                        <select
                          value={p.end}
                          onChange={(e) =>
                            setNewExPausas((prev) =>
                              prev.map((item, i2) => (i2 === idx ? { ...item, end: e.target.value } : item))
                            )
                          }
                          style={{ backgroundColor: inputBg, color: safeText, border: `1px solid ${hairlineBorder}` }}
                          className="rounded-lg px-3 min-h-[44px] text-base"
                        >
                          {timeOptions5Min.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => setNewExPausas((prev) => prev.filter((_, i2) => i2 !== idx))}
                          className="px-3 min-h-[44px] rounded-lg border border-red-300 text-red-600 text-sm font-semibold cursor-pointer"
                        >
                          Remover
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleAddSpecialDate}
                  style={{ backgroundColor: rawAccent, color: onAccentColor }}
                  className={`inline-flex items-center gap-2 px-5 min-h-[44px] text-base font-bold cursor-pointer ${buttonRadiusClass}`}
                >
                  <Plus className="w-4 h-4" />
                  <span>Adicionar data especial</span>
                </button>
              </div>

              {/* Lista de exceções */}
              {(draftAgenda.datasEspeciais || []).length === 0 ? (
                <div
                  style={{ backgroundColor: rawBg, color: safeMuted }}
                  className="p-6 rounded-xl text-center text-base"
                >
                  Nenhuma exceção por data cadastrada.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {(draftAgenda.datasEspeciais || []).map((ex) => {
                    const profName =
                      ex.profissionalId &&
                      draftAgenda.profissionais.find((p) => p.id === ex.profissionalId)?.nome;
                    return (
                      <div
                        key={ex.id}
                        style={{ backgroundColor: rawBg, border: `1px solid ${hairlineBorder}` }}
                        className="p-4 rounded-xl flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-base font-bold">{formatDateBrShort(ex.dateStr)}</span>
                            <span
                              style={{
                                backgroundColor: hexToRgba(rawAccent, 0.14),
                                color: safeAccentText,
                              }}
                              className="px-2.5 py-0.5 rounded-md text-xs font-bold"
                            >
                              {ex.tipo === 'fechado'
                                ? 'Fechado'
                                : ex.tipo === 'horario_reduzido'
                                  ? `Reduzido (${ex.open} às ${ex.close})`
                                  : `Folga: ${profName || 'Profissional'}`}
                            </span>
                          </div>
                          {ex.motivo && (
                            <div className="text-sm" style={{ color: safeMuted }}>
                              Motivo: {ex.motivo}
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setDraftAgenda((prev) => ({
                              ...prev,
                              datasEspeciais: (prev.datasEspeciais || []).filter((item) => item.id !== ex.id),
                            }))
                          }
                          className="inline-flex items-center gap-1.5 px-3.5 min-h-[44px] rounded-lg border border-red-300 text-red-600 text-sm font-semibold cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>Remover</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ABA 5: AVALIAÇÕES */}
        {subTab === 'avaliacoes' && (
          <AgendaReviewsModerationTab
            slug={agenda.slug}
            reviewsEnabled={Boolean(agenda.reviewsEnabled)}
            accentColor={rawAccent}
            bgColor={rawBg}
            cardColor={rawCard}
            textColor={safeText}
          />
        )}

        {/* ABA 6: ESTATÍSTICAS */}
        {subTab === 'estatisticas' && (
          <SiteStatsTab
            slug={agenda.slug}
            mode="agenda"
            isPublished={Boolean(agenda.publicado)}
            accentColor={rawAccent}
            bgColor={rawBg}
            cardColor={rawCard}
            textColor={safeText}
          />
        )}
      </div>

      {/* Barra inferior fixa com botão "Salvar alterações" nas abas de edição */}
      {isEditorTab && (
        <div
          style={{
            backgroundColor: hexToRgba(rawCard, 0.94),
            borderTop: `1px solid ${hairlineBorder}`,
          }}
          className="fixed bottom-0 inset-x-0 z-30 backdrop-blur-md"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-base font-medium" style={{ color: isDirty ? safeText : safeMuted }}>
              {isDirty
                ? 'Você possui alterações não salvas.'
                : 'Todas as alterações estão salvas.'}
            </div>
            <div className="flex items-center gap-3">
              {isDirty && (
                <button
                  type="button"
                  disabled={savingSettings}
                  onClick={() => {
                    setDraftAgenda(agenda);
                    setValidationErrors([]);
                  }}
                  style={{
                    backgroundColor: rawBg,
                    color: safeText,
                    border: `1px solid ${hairlineBorder}`,
                  }}
                  className={`px-4 min-h-[52px] text-base font-semibold cursor-pointer ${buttonRadiusClass}`}
                >
                  Descartar
                </button>
              )}
              <button
                type="button"
                disabled={!isDirty || savingSettings}
                onClick={handleClickSaveChanges}
                style={{
                  backgroundColor: isDirty ? rawAccent : hexToRgba(safeText, 0.16),
                  color: isDirty ? onAccentColor : safeMuted,
                }}
                className={`inline-flex items-center justify-center gap-2 px-6 h-[52px] min-h-[52px] text-base font-bold cursor-pointer disabled:cursor-not-allowed ${buttonRadiusClass}`}
              >
                {savingSettings ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
                <span>{savingSettings ? 'Salvando...' : 'Salvar alterações'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Painel de confirmação de conflito com reservas existentes (sem window.confirm) */}
      {pendingConflictConfirm && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setPendingConflictConfirm(null)}
        >
          <div
            className="bg-white text-slate-900 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl max-h-[88vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-slate-900">
                  Atenção: reservas afetadas pela mudança de horário
                </h3>
                <p className="text-sm text-slate-600">
                  Existem {pendingConflictConfirm.conflicts.length} reserva(s) futura(s) confirmada(s) fora do novo expediente. Elas não serão apagadas e receberão o aviso &ldquo;Fora do novo horário&rdquo; para você remarcar ou cancelar.
                </p>
              </div>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto border border-slate-200 rounded-xl p-3 bg-slate-50">
              {pendingConflictConfirm.conflicts.map(({ booking, reason }) => (
                <div key={booking.id} className="p-2.5 rounded-lg bg-white border border-slate-200 text-sm">
                  <div className="font-bold text-slate-900">
                    {booking.nome} · {formatDateBrShort(booking.dataStr)} às {booking.horaInicio} ({booking.profissionalNome})
                  </div>
                  <div className="text-xs text-amber-700 font-medium mt-0.5">{reason}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap justify-end gap-2.5 pt-1">
              <button
                type="button"
                disabled={savingSettings}
                onClick={() => setPendingConflictConfirm(null)}
                className="px-4 min-h-[44px] rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Voltar e ajustar
              </button>
              <button
                type="button"
                disabled={savingSettings}
                onClick={() =>
                  void commitDraftToFirestore(
                    pendingConflictConfirm.conflicts,
                    pendingConflictConfirm.clearedIds
                  )
                }
                className="px-5 min-h-[44px] rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold cursor-pointer"
              >
                {savingSettings ? 'Salvando...' : 'Salvar mesmo assim'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Cancelar reserva pelo estabelecimento */}
      {cancelModalBooking && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setCancelModalBooking(null)}
        >
          <div
            className="bg-white text-slate-900 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-slate-900">Cancelar agendamento</h3>
            <p className="text-sm text-slate-600">
              Cliente: <strong>{cancelModalBooking.nome}</strong> ·{' '}
              {formatDateBrShort(cancelModalBooking.dataStr)} às {cancelModalBooking.horaInicio}
            </p>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">
                Motivo do cancelamento (opcional)
              </label>
              <textarea
                rows={3}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Ex.: Imprevisto com o profissional, tente remarcar para outro horário."
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-base"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCancelModalBooking(null)}
                className="px-4 min-h-[44px] rounded-xl border border-slate-300 text-sm font-semibold cursor-pointer"
              >
                Voltar
              </button>
              <button
                type="button"
                disabled={busyAction}
                onClick={() =>
                  void handleConfirmStatus(cancelModalBooking, 'cancelado_estabelecimento', cancelReason)
                }
                className="px-4 min-h-[44px] rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
              >
                Confirmar cancelamento
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Remarcar pelo dono */}
      {rescheduleModalBooking && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setRescheduleModalBooking(null)}
        >
          <form
            onSubmit={(e) => void handleConfirmReschedule(e)}
            className="bg-white text-slate-900 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-slate-900">Remarcar agendamento</h3>
            <p className="text-sm text-slate-600">
              Cliente: <strong>{rescheduleModalBooking.nome}</strong> · Duração:{' '}
              {rescheduleModalBooking.duracaoMin} min
            </p>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Nova data</label>
                <input
                  type="date"
                  value={reschedDate}
                  min={spToday}
                  onChange={(e) => setReschedDate(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 min-h-[44px] text-base"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Profissional</label>
                <select
                  value={reschedProfId}
                  onChange={(e) => setReschedProfId(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 min-h-[44px] text-base bg-white"
                >
                  {agenda.profissionais.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nome}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Horário disponível</label>
                {rescheduleSlotOptions.length === 0 ? (
                  <div className="text-sm text-amber-700 bg-amber-50 p-3 rounded-lg">
                    Nenhum horário livre nesta data.
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-1.5 max-h-48 overflow-y-auto">
                    {rescheduleSlotOptions.map((opt) => (
                      <button
                        key={opt.hora}
                        type="button"
                        onClick={() => setReschedHora(opt.hora)}
                        className={`min-h-[44px] rounded-lg text-sm font-semibold border cursor-pointer ${
                          reschedHora === opt.hora
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-800 border-slate-300'
                        }`}
                      >
                        {opt.hora}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRescheduleModalBooking(null)}
                className="px-4 min-h-[44px] rounded-xl border border-slate-300 text-sm font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={busyAction || !reschedHora}
                className="px-4 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                Salvar novo horário
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal: Encaixe manual */}
      {manualModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setManualModalOpen(false)}
        >
          <form
            onSubmit={(e) => void handleCreateManualBooking(e)}
            className="bg-white text-slate-900 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-slate-900">
              Novo encaixe manual ({formatDateBrShort(selectedDate)})
            </h3>
            <div className="space-y-3">
              <input
                type="text"
                required
                value={manualNome}
                onChange={(e) => setManualNome(e.target.value)}
                placeholder="Nome do cliente *"
                className="w-full border border-slate-300 rounded-xl px-3 min-h-[44px] text-base"
              />
              <input
                type="tel"
                value={manualWhatsapp}
                onChange={(e) => setManualWhatsapp(formatPhoneBrMask(e.target.value))}
                placeholder="WhatsApp (opcional)"
                className="w-full border border-slate-300 rounded-xl px-3 min-h-[44px] text-base"
              />
              <input
                type="email"
                value={manualEmail}
                onChange={(e) => setManualEmail(e.target.value)}
                placeholder="E-mail (opcional)"
                className="w-full border border-slate-300 rounded-xl px-3 min-h-[44px] text-base"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={manualProfId}
                  onChange={(e) => setManualProfId(e.target.value)}
                  className="border border-slate-300 rounded-xl px-3 min-h-[44px] text-base bg-white"
                >
                  {agenda.profissionais.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nome}
                    </option>
                  ))}
                </select>
                <select
                  value={manualHora}
                  onChange={(e) => setManualHora(e.target.value)}
                  className="border border-slate-300 rounded-xl px-3 min-h-[44px] text-base bg-white"
                >
                  {timeOptions5Min.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <div className="text-sm font-semibold text-slate-700">Serviços ativos</div>
                <div className="max-h-36 overflow-y-auto space-y-1.5 border border-slate-300 rounded-xl p-2.5">
                  {agenda.servicos
                    .filter((s) => s.ativo !== false)
                    .map((s) => (
                      <label key={s.id} className="flex items-center gap-2 text-sm cursor-pointer">
                        <input
                          type="checkbox"
                          checked={manualServiceIds.includes(s.id)}
                          onChange={(e) =>
                            setManualServiceIds((prev) =>
                              e.target.checked ? [...prev, s.id] : prev.filter((id) => id !== s.id)
                            )
                          }
                          className="w-4 h-4"
                        />
                        <span>
                          {s.nome} ({getServiceTotalBlockedMin(s)}m · {formatCurrencyBrl(s.preco)})
                        </span>
                      </label>
                    ))}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setManualModalOpen(false)}
                className="px-4 min-h-[44px] rounded-xl border border-slate-300 text-sm font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={busyAction}
                className="px-4 min-h-[44px] rounded-xl bg-slate-900 text-white text-sm font-semibold cursor-pointer"
              >
                Salvar encaixe
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Drawer "Cores do site" */}
      <ThemeCustomizerDrawer
        isOpen={themeDrawerOpen}
        storeType="food"
        themeModel="neutro"
        siteName={agenda.nome}
        defaultColors={visualCfg.colors}
        initialOverrides={agenda.theme}
        customPresets={THEME_PRESETS_BY_AGENDA_MODEL[agenda.visualModel]}
        previewActionLabel="Agendar"
        previewItemTitle={agenda.servicos[0]?.nome || 'Atendimento Especial'}
        saving={savingTheme}
        onSave={handleSaveTheme}
        onClose={() => setThemeDrawerOpen(false)}
      />

      {/* Modal de publicação /a/:slug */}
      <PublishModal
        menu={menuAdapterForPublish}
        routePrefix="/a"
        isOpen={publishModalOpen}
        isPublishing={publishBusy}
        isUnpublishing={unpublishBusy}
        error={publishError}
        onClose={() => setPublishModalOpen(false)}
        onRepublish={() => void handleTogglePublish(true)}
        onUnpublish={() => void handleTogglePublish(false)}
      />
    </div>
  );
}
