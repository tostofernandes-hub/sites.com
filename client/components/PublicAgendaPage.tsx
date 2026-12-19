/**
 * /client/components/PublicAgendaPage.tsx
 * Página pública /a/:slug com os 5 modelos visuais (barbearia, atelier, clinica, pulso, neutro),
 * seleção de serviços/profissional/calendário/horário sem login, conta de cliente separada
 * (não exige allowedEmails), LGPD, Meus Agendamentos (cancelar/remarcar no prazo),
 * confirmação WhatsApp, avaliações verificadas e exclusão/anonimização de conta.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar as CalendarIcon,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  Instagram,
  Loader2,
  LogOut,
  MapPin,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Star,
  Trash2,
  User as UserIcon,
  X,
} from 'lucide-react';
import { AgendaCornerDoodles, AgendaThemeIcon } from '../../shared/agendamentoIcons.tsx';
import {
  WEEKDAY_NAMES_PT,
  addDaysToDateStr,
  buildCoveredSlotKeys,
  buildGoogleMapsLink,
  buildInstagramLink,
  buildWhatsAppLink,
  canCustomerCancelBooking,
  computeAvailableSlotsForDay,
  formatCurrencyBrl,
  formatDateBrShort,
  formatHourShortPt,
  formatPhoneBrMask,
  getAgendaLiveStatus,
  getAgendaVisualModel,
  getBusinessTypeConfig,
  getEffectiveDayPauses,
  getSaoPauloNowParts,
  getServiceTotalBlockedMin,
  isDateSelectableForAgenda,
  normalizeServiceBufferMin,
  saoPauloDateTimeToEpochMs,
  type AgendaBooking,
  type AgendaDayDoc,
  type AgendaDoc,
  type AgendaReview,
  type AvailableSlotOption,
  type BookingStatus,
  type CustomerProfile,
} from '../../shared/agendamentoModels.ts';
import { EXAMPLE_AGENDA_REVIEWS } from '../../shared/exampleSites.ts';
import {
  deriveMutedColor,
  ensureReadableText,
  getReadableOnColor,
  hexToRgba,
  isLightColor,
} from '../../shared/themeColors.ts';
import {
  mapFirebaseAuthError,
  registerWithEmail,
  reloadCurrentUser,
  resendVerificationEmail,
  sendResetPasswordEmail,
  signInWithEmail,
  signOutFirebase,
} from '../lib/firebase.ts';
import { useFirebaseAuth } from '../lib/FirebaseProvider.tsx';
import {
  cancelCustomerBookingTransaction,
  createCustomerBookingTransaction,
  deleteCustomerAccountAndAnonymize,
  getAgendaDayWithCache,
  getCustomerProfile,
  getPublicAgendaBySlug,
  listCustomerBookingsForAgenda,
  listPublicAgendaReviews,
  saveCustomerProfile,
  submitCustomerBookingReview,
} from '../lib/firestoreAgendas.ts';
import { createSiteAnalyticsTracker, type SiteAnalyticsTracker } from '../lib/siteAnalytics.ts';

interface PublicAgendaPageProps {
  slug: string;
  exampleAgenda?: AgendaDoc;
  onExitExample?: () => void;
}

type ModalMode = 'closed' | 'login' | 'register' | 'reset' | 'verify' | 'appointments';

const MONTH_NAMES_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const WEEKDAY_HEADER_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const BOOKING_STATUS_LABEL: Record<BookingStatus, string> = {
  confirmado: 'Confirmado',
  concluido: 'Concluído',
  cancelado_cliente: 'Cancelado por você',
  cancelado_estabelecimento: 'Cancelado pelo estabelecimento',
};

function findFirstAvailableDate(agenda: AgendaDoc, selectedProfId = 'any'): string {
  const spToday = getSaoPauloNowParts().dateStr;
  const maxDays = Math.max(1, agenda.diasAFrente || 30);
  for (let i = 0; i <= maxDays; i += 1) {
    const candidate = addDaysToDateStr(spToday, i);
    if (isDateSelectableForAgenda(agenda, candidate, null, undefined, selectedProfId)) {
      return candidate;
    }
  }
  return spToday;
}

function buildMonthGrid(year: number, monthIndex0: number): Array<string | null> {
  const firstDayWeekday = new Date(Date.UTC(year, monthIndex0, 1, 12, 0, 0)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, monthIndex0 + 1, 0, 12, 0, 0)).getUTCDate();
  const cells: Array<string | null> = [];
  for (let i = 0; i < firstDayWeekday; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) {
    cells.push(
      `${year}-${String(monthIndex0 + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    );
  }
  return cells;
}

export function PublicAgendaPage({ slug, exampleAgenda, onExitExample }: PublicAgendaPageProps) {
  const isExample = Boolean(exampleAgenda);
  const { authReady, firebaseUser, isEmailVerified, refreshVerification } = useFirebaseAuth();
  const trackerRef = useRef<SiteAnalyticsTracker | null>(null);

  const [agenda, setAgenda] = useState<AgendaDoc | null>(exampleAgenda || null);
  const [reviews, setReviews] = useState<AgendaReview[]>(isExample ? EXAMPLE_AGENDA_REVIEWS : []);
  const [loading, setLoading] = useState(!isExample);
  const [notFound, setNotFound] = useState(false);
  const exampleDaysRef = useRef<Record<string, AgendaDayDoc>>({});

  useEffect(() => {
    if (isExample || !authReady || !agenda?.slug) return;
    const tracker = createSiteAnalyticsTracker({
      slug: agenda.slug,
      ownerId: agenda.ownerId || null,
      currentUserUid: firebaseUser?.uid || null,
      currentUserEmail: firebaseUser?.email || null,
    });
    trackerRef.current = tracker;
    return () => {
      tracker.dispose();
      trackerRef.current = null;
    };
  }, [isExample, authReady, agenda?.slug, agenda?.ownerId, firebaseUser?.uid, firebaseUser?.email]);

  // Fluxo de agendamento (etapas abertas sem login)
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [selectedProfId, setSelectedProfId] = useState<string>('any');

  const spToday = getSaoPauloNowParts().dateStr;
  const [selectedDate, setSelectedDate] = useState<string>(spToday);
  const [calendarMonth, setCalendarMonth] = useState<{ year: number; month: number }>(() => {
    const [y, m] = spToday.split('-').map(Number);
    return { year: y, month: (m || 1) - 1 };
  });

  const [dayDoc, setDayDoc] = useState<AgendaDayDoc | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<AvailableSlotOption | null>(null);
  const [honeypot, setHoneypot] = useState('');

  const [bookingBusy, setBookingBusy] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<AgendaBooking | null>(null);

  // Fluxo de agendamento em tela separada (5 etapas)
  const [bookingFlowOpen, setBookingFlowOpen] = useState(false);
  const [bookingStep, setBookingStep] = useState<number>(0);
  const [slideDirection, setSlideDirection] = useState<'next' | 'prev'>('next');
  const bookingFlowOpenRef = useRef(false);
  const historyDepthRef = useRef(0);
  const suppressPopRef = useRef(false);

  // Conta do cliente (/usuarios/{uid}) + reservas
  const [customerProfile, setCustomerProfile] = useState<CustomerProfile | null>(null);
  const [customerBookings, setCustomerBookings] = useState<AgendaBooking[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);

  // Modal de autenticação & meus agendamentos
  const [modalMode, setModalMode] = useState<ModalMode>('closed');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authConfirmPassword, setAuthConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [regNome, setRegNome] = useState('');
  const [regWhatsapp, setRegWhatsapp] = useState('');
  const [regLgpd, setRegLgpd] = useState(false);
  const [showPrivacyPolicy, setShowPrivacyPolicy] = useState(false);

  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authFeedback, setAuthFeedback] = useState<string | null>(null);

  // Perfil rápido caso cliente já tenha Firebase Auth sem doc /usuarios
  const [quickNome, setQuickNome] = useState('');
  const [quickWhatsapp, setQuickWhatsapp] = useState('');

  // Ações de meus agendamentos (cancelar / remarcar / avaliar / excluir conta)
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [appointmentsError, setAppointmentsError] = useState<string | null>(null);
  const [appointmentsMsg, setAppointmentsMsg] = useState<string | null>(null);
  const [reviewOpenId, setReviewOpenId] = useState<string | null>(null);
  const [reviewStars, setReviewStars] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [confirmDeleteAccount, setConfirmDeleteAccount] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  // Carrega agenda pública + avaliações (ou inicializa direto com dados fictícios no modo exemplo)
  useEffect(() => {
    if (exampleAgenda) {
      exampleDaysRef.current = {};
      setAgenda(exampleAgenda);
      setNotFound(false);
      setReviews(
        EXAMPLE_AGENDA_REVIEWS.map((r) => ({ ...r, agendaSlug: exampleAgenda.slug }))
      );
      setCustomerBookings([]);
      setConfirmedBooking(null);
      setSelectedSlot(null);
      setBookingError(null);
      setDayDoc(null);
      setSelectedProfId('any');
      const initialDate = findFirstAvailableDate(exampleAgenda, 'any');
      setSelectedDate(initialDate);
      const [iy, im] = initialDate.split('-').map(Number);
      setCalendarMonth({ year: iy, month: (im || 1) - 1 });
      const firstActive = exampleAgenda.servicos.find((s) => s.ativo !== false);
      setSelectedServiceIds(firstActive?.id ? [firstActive.id] : []);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    async function load() {
      const data = await getPublicAgendaBySlug(slug);
      if (cancelled) return;
      if (!data) {
        setAgenda(null);
        setNotFound(true);
        document.title = 'Agenda não encontrada · sites.com';
        setLoading(false);
        return;
      }

      setAgenda(data);
      document.title = `${data.nome} · Agendamento Online`;

      const initialDate = findFirstAvailableDate(data, 'any');
      setSelectedDate(initialDate);
      const [iy, im] = initialDate.split('-').map(Number);
      setCalendarMonth({ year: iy, month: (im || 1) - 1 });
      const firstActive = data.servicos.find((s) => s.ativo !== false);
      if (firstActive?.id) {
        setSelectedServiceIds([firstActive.id]);
      }

      if (data.reviewsEnabled) {
        const revList = await listPublicAgendaReviews(data.slug);
        if (!cancelled) setReviews(revList);
      }
      setLoading(false);
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [slug, exampleAgenda]);

  // Carrega disponibilidade de 1 dia com cache de 2 min (sem onSnapshot)
  const fetchDaySlots = useCallback(
    async (force = false) => {
      if (!agenda || !selectedDate) return;
      if (isExample) {
        setDayDoc(exampleDaysRef.current[selectedDate] || { dateStr: selectedDate, slots: {} });
        setLoadingSlots(false);
        return;
      }
      setLoadingSlots(true);
      try {
        const docDay = await getAgendaDayWithCache(agenda.slug, selectedDate, force);
        setDayDoc(docDay);
      } finally {
        setLoadingSlots(false);
      }
    },
    [agenda, selectedDate, isExample]
  );

  useEffect(() => {
    void fetchDaySlots(false);
  }, [fetchDaySlots]);

  // Carrega perfil do cliente quando autenticado
  useEffect(() => {
    if (isExample) return;
    let cancelled = false;
    if (!firebaseUser) {
      setCustomerProfile(null);
      setCustomerBookings([]);
      return;
    }

    void getCustomerProfile(firebaseUser.uid).then((prof) => {
      if (!cancelled) {
        setCustomerProfile(prof);
        if (prof) {
          setQuickNome(prof.nome);
          setQuickWhatsapp(prof.whatsapp);
        } else {
          setQuickNome(firebaseUser.displayName || '');
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [firebaseUser, isExample]);

  const loadCustomerBookings = useCallback(async () => {
    if (isExample || !agenda || !firebaseUser) return;
    setLoadingBookings(true);
    setAppointmentsError(null);
    try {
      const list = await listCustomerBookingsForAgenda(agenda.slug, firebaseUser.uid);
      setCustomerBookings(list);
    } catch (err) {
      setAppointmentsError(
        err instanceof Error ? err.message : 'Não foi possível carregar seus agendamentos.'
      );
    } finally {
      setLoadingBookings(false);
    }
  }, [agenda, firebaseUser, isExample]);

  useEffect(() => {
    if (!isExample && modalMode === 'appointments' && firebaseUser) {
      void loadCustomerBookings();
    }
  }, [isExample, modalMode, firebaseUser, loadCustomerBookings]);

  const activeServices = useMemo(() => {
    if (!agenda) return [];
    return agenda.servicos.filter((s) => s.ativo !== false);
  }, [agenda]);

  const selectedServices = useMemo(() => {
    return activeServices.filter((s) => selectedServiceIds.includes(s.id));
  }, [activeServices, selectedServiceIds]);

  const totalDurationMin = useMemo(() => {
    const sum = selectedServices.reduce((acc, s) => acc + s.duracaoMin, 0);
    return sum > 0 ? sum : agenda?.slotMinutos || 30;
  }, [selectedServices, agenda?.slotMinutos]);

  const totalBlockedDurationMin = useMemo(() => {
    const sum = selectedServices.reduce((acc, s) => acc + getServiceTotalBlockedMin(s), 0);
    return sum > 0 ? sum : agenda?.slotMinutos || 30;
  }, [selectedServices, agenda?.slotMinutos]);

  const totalPrice = useMemo(
    () => selectedServices.reduce((acc, s) => acc + s.preco, 0),
    [selectedServices]
  );

  const availableSlots = useMemo(() => {
    if (!agenda || selectedServices.length === 0) return [];
    return computeAvailableSlotsForDay({
      agenda,
      dateStr: selectedDate,
      dayDoc,
      durationMin: totalBlockedDurationMin,
      selectedProfId,
    });
  }, [agenda, selectedServices.length, selectedDate, dayDoc, totalBlockedDurationMin, selectedProfId]);

  useEffect(() => {
    if (!agenda) return;
    if (!isDateSelectableForAgenda(agenda, selectedDate, null, undefined, selectedProfId)) {
      const nextDate = findFirstAvailableDate(agenda, selectedProfId);
      if (nextDate !== selectedDate) {
        setSelectedDate(nextDate);
        const [ny, nm] = nextDate.split('-').map(Number);
        setCalendarMonth({ year: ny, month: (nm || 1) - 1 });
      }
    }
  }, [agenda, selectedProfId, selectedDate]);

  useEffect(() => {
    setSelectedSlot(null);
  }, [selectedDate, selectedProfId, selectedServiceIds]);

  function toggleService(id: string) {
    setBookingError(null);
    setConfirmedBooking(null);
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  useEffect(() => {
    bookingFlowOpenRef.current = bookingFlowOpen;
  }, [bookingFlowOpen]);

  // Trava rolagem da página de fundo enquanto o fluxo estiver aberto
  useEffect(() => {
    if (!bookingFlowOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [bookingFlowOpen]);

  const closeBookingFlow = useCallback(() => {
    setBookingFlowOpen(false);
    setConfirmedBooking(null);
    setBookingError(null);
    if (historyDepthRef.current > 0) {
      const stepsToPop = historyDepthRef.current;
      historyDepthRef.current = 0;
      suppressPopRef.current = true;
      window.history.go(-stepsToPop);
    }
  }, []);

  const openBookingFlow = useCallback(
    (startStep = 0) => {
      trackerRef.current?.trackAgendarClick();
      setBookingError(null);
      setConfirmedBooking(null);
      setSlideDirection('next');
      setBookingStep(startStep);
      if (!bookingFlowOpenRef.current) {
        try {
          window.history.pushState({ agFlowStep: startStep }, '');
          historyDepthRef.current = 1;
        } catch {
          historyDepthRef.current = 0;
        }
        setBookingFlowOpen(true);
      }
    },
    []
  );

  const advanceToStep = useCallback((nextStep: number) => {
    setBookingError(null);
    setSlideDirection('next');
    setBookingStep(nextStep);
    try {
      window.history.pushState({ agFlowStep: nextStep }, '');
      historyDepthRef.current += 1;
    } catch {
      // ignora em navegadores restritivos
    }
  }, []);

  const handleFlowBack = useCallback(() => {
    if (confirmedBooking || bookingStep <= 0) {
      closeBookingFlow();
      return;
    }
    if (historyDepthRef.current > 1) {
      window.history.back();
    } else {
      setBookingError(null);
      setSlideDirection('prev');
      setBookingStep((prev) => Math.max(0, prev - 1));
    }
  }, [confirmedBooking, bookingStep, closeBookingFlow]);

  // Botão voltar do celular volta 1 passo; no primeiro passo fecha o fluxo
  useEffect(() => {
    function onPopState(e: PopStateEvent) {
      if (suppressPopRef.current) {
        suppressPopRef.current = false;
        return;
      }
      if (!bookingFlowOpenRef.current) return;
      if (historyDepthRef.current > 0) {
        historyDepthRef.current -= 1;
      }
      const stateStep = e.state && typeof e.state.agFlowStep === 'number' ? e.state.agFlowStep : null;
      if (stateStep !== null && stateStep >= 0 && stateStep <= 4) {
        setBookingError(null);
        setConfirmedBooking(null);
        setSlideDirection('prev');
        setBookingStep(stateStep);
      } else {
        historyDepthRef.current = 0;
        setBookingFlowOpen(false);
        setConfirmedBooking(null);
        setBookingError(null);
      }
    }
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Tecla Escape fecha o fluxo (quando modal de conta não estiver aberto por cima)
  useEffect(() => {
    if (!bookingFlowOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && modalMode === 'closed') {
        closeBookingFlow();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bookingFlowOpen, modalMode, closeBookingFlow]);

  function handleOpenAuthModal(preferredMode?: ModalMode) {
    setAuthError(null);
    setAuthFeedback(null);
    setAppointmentsError(null);
    setAppointmentsMsg(null);
    if (isExample) {
      setModalMode('appointments');
      return;
    }
    if (preferredMode) {
      setModalMode(preferredMode);
      return;
    }
    if (firebaseUser) {
      setModalMode(isEmailVerified ? 'appointments' : 'verify');
    } else {
      setModalMode('login');
    }
  }

  async function handleCustomerLogin(e: FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthFeedback(null);
    setAuthBusy(true);
    try {
      const user = await signInWithEmail(authEmail, authPassword);
      if (!user.emailVerified) {
        setModalMode('verify');
        return;
      }
      await refreshVerification();
      const prof = await getCustomerProfile(user.uid);
      setCustomerProfile(prof);
      if (selectedSlot) {
        setModalMode('closed');
      } else {
        setModalMode('appointments');
      }
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleCustomerRegister(e: FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthFeedback(null);

    if (!regNome.trim()) {
      setAuthError('Informe seu nome completo.');
      return;
    }
    if (regWhatsapp.replace(/\D/g, '').length < 10) {
      setAuthError('Informe um número de WhatsApp válido com DDD.');
      return;
    }
    if (authPassword.length < 8) {
      setAuthError('A senha deve ter no mínimo 8 caracteres.');
      return;
    }
    if (authPassword !== authConfirmPassword) {
      setAuthError('As senhas digitadas não conferem.');
      return;
    }
    if (!regLgpd) {
      setAuthError('Você precisa concordar com a Política de Privacidade (LGPD) para cadastrar.');
      return;
    }

    setAuthBusy(true);
    try {
      const user = await registerWithEmail(authEmail, authPassword);
      const saved = await saveCustomerProfile({
        uid: user.uid,
        nome: regNome.trim(),
        whatsapp: regWhatsapp.trim(),
        email: authEmail,
        lgpdConsent: true,
      });
      setCustomerProfile(saved);
      await resendVerificationEmail(user);
      setAuthFeedback('Enviamos um link para confirmar seu e-mail. Depois de confirmar, clique em "Já confirmei".');
      setModalMode('verify');
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleCustomerReset(e: FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthFeedback(null);
    if (!authEmail.trim()) {
      setAuthError('Informe seu e-mail.');
      return;
    }
    setAuthBusy(true);
    try {
      await sendResetPasswordEmail(authEmail);
      setAuthFeedback('E-mail oficial de redefinição enviado. Verifique sua caixa de entrada.');
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleResendCustomerVerification() {
    if (!firebaseUser) return;
    setAuthBusy(true);
    setAuthError(null);
    try {
      await resendVerificationEmail(firebaseUser);
      setAuthFeedback('Novo link de confirmação enviado para seu e-mail.');
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleCheckCustomerVerified() {
    if (!firebaseUser) return;
    setAuthBusy(true);
    setAuthError(null);
    try {
      const updated = await reloadCurrentUser(firebaseUser);
      await refreshVerification();
      if (updated.emailVerified) {
        if (selectedSlot) {
          setModalMode('closed');
        } else {
          setModalMode('appointments');
        }
      } else {
        setAuthError('Seu e-mail ainda não foi confirmado. Abra o link enviado para sua caixa de entrada.');
      }
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleConfirmBooking() {
    if (!agenda) return;
    setBookingError(null);

    // Proteção silenciosa anti-bot (honeypot)
    if (honeypot.trim().length > 0) {
      setBookingError('Não foi possível validar sua solicitação.');
      return;
    }

    if (selectedServices.length === 0) {
      setBookingError('Selecione pelo menos 1 serviço.');
      return;
    }
    if (!selectedSlot) {
      setBookingError('Escolha um horário disponível no calendário.');
      return;
    }
    if (isExample) {
      const { primaryKey, allKeys } = buildCoveredSlotKeys(
        selectedSlot.hora,
        selectedSlot.assignedProfId,
        totalBlockedDurationMin,
        agenda.slotMinutos
      );
      const nowIso = new Date().toISOString();
      const fakeBooking: AgendaBooking = {
        id: `ex-bk-${Date.now().toString(36)}`,
        agendaSlug: agenda.slug,
        customerUid: 'example-guest',
        nome: quickNome.trim() || 'Visitante Exemplo',
        whatsapp: quickWhatsapp.trim() || '(11) 90000-0000',
        email: 'exemplo@sites.com',
        servicos: selectedServices.map((s) => ({
          id: s.id,
          nome: s.nome,
          duracaoMin: s.duracaoMin,
          bufferMin: normalizeServiceBufferMin(s.bufferMin),
          preco: s.preco,
        })),
        profissionalId: selectedSlot.assignedProfId,
        profissionalNome: selectedSlot.assignedProfName,
        dataStr: selectedDate,
        horaInicio: selectedSlot.hora,
        slotKey: primaryKey,
        slotKeys: allKeys,
        dataHoraMs: saoPauloDateTimeToEpochMs(selectedDate, selectedSlot.hora),
        duracaoMin: totalBlockedDurationMin,
        total: totalPrice,
        status: 'confirmado',
        createdAtIso: nowIso,
        updatedAtIso: nowIso,
      };
      const prevDay = exampleDaysRef.current[selectedDate] || { dateStr: selectedDate, slots: {} };
      const nextSlots = { ...prevDay.slots };
      for (const k of allKeys) {
        nextSlots[k] = 'example-guest';
      }
      const nextDay: AgendaDayDoc = { dateStr: selectedDate, slots: nextSlots };
      exampleDaysRef.current[selectedDate] = nextDay;
      setDayDoc(nextDay);
      setCustomerBookings((prev) => [fakeBooking, ...prev]);
      setConfirmedBooking(fakeBooking);
      setSelectedSlot(null);
      return;
    }

    if (!firebaseUser) {
      handleOpenAuthModal('login');
      return;
    }
    if (!isEmailVerified) {
      handleOpenAuthModal('verify');
      return;
    }

    const finalNome = (customerProfile?.nome || quickNome || firebaseUser.displayName || '').trim();
    const finalWhatsapp = (customerProfile?.whatsapp || quickWhatsapp || '').trim();

    if (!finalNome || finalWhatsapp.replace(/\D/g, '').length < 10) {
      setBookingError('Complete seu nome e WhatsApp abaixo para confirmar o agendamento.');
      return;
    }

    setBookingBusy(true);
    try {
      if (!customerProfile) {
        const saved = await saveCustomerProfile({
          uid: firebaseUser.uid,
          nome: finalNome,
          whatsapp: finalWhatsapp,
          email: firebaseUser.email || '',
          lgpdConsent: true,
        });
        setCustomerProfile(saved);
      }

      const created = await createCustomerBookingTransaction({
        agenda,
        customerUid: firebaseUser.uid,
        nome: finalNome,
        whatsapp: finalWhatsapp,
        email: firebaseUser.email || customerProfile?.email || '',
        servicos: selectedServices.map((s) => ({
          id: s.id,
          nome: s.nome,
          duracaoMin: s.duracaoMin,
          bufferMin: normalizeServiceBufferMin(s.bufferMin),
          preco: s.preco,
        })),
        profId: selectedSlot.assignedProfId,
        profName: selectedSlot.assignedProfName,
        dataStr: selectedDate,
        horaInicio: selectedSlot.hora,
        duracaoMin: totalBlockedDurationMin,
        total: totalPrice,
      });

      setConfirmedBooking(created);
      trackerRef.current?.trackAgendamentoConcluido();
      setSelectedSlot(null);
      await fetchDaySlots(true);
    } catch (err) {
      setBookingError(err instanceof Error ? err.message : 'Não foi possível concluir seu agendamento.');
      await fetchDaySlots(true);
    } finally {
      setBookingBusy(false);
    }
  }

  async function handleCustomerCancel(booking: AgendaBooking, isReschedule = false) {
    if (!agenda) return;
    if (isExample) {
      const targetDay = exampleDaysRef.current[booking.dataStr];
      if (targetDay) {
        const nextSlots = { ...targetDay.slots };
        const keys = booking.slotKeys?.length ? booking.slotKeys : [booking.slotKey];
        for (const k of keys) delete nextSlots[k];
        const nextDay: AgendaDayDoc = { ...targetDay, slots: nextSlots };
        exampleDaysRef.current[booking.dataStr] = nextDay;
        if (booking.dataStr === selectedDate) {
          setDayDoc(nextDay);
        }
      }
      setCustomerBookings((prev) =>
        prev.map((b) =>
          b.id === booking.id ? { ...b, status: 'cancelado_cliente' } : b
        )
      );
      if (isReschedule) {
        const serviceIds = booking.servicos
          .map((s) => s.id)
          .filter((id) => activeServices.some((as) => as.id === id));
        if (serviceIds.length > 0) setSelectedServiceIds(serviceIds);
        setConfirmedBooking(null);
        setModalMode('closed');
        openBookingFlow(0);
      } else {
        setAppointmentsMsg('Agendamento de exemplo cancelado (nada foi salvo).');
      }
      return;
    }

    setActionBusyId(booking.id);
    setAppointmentsError(null);
    setAppointmentsMsg(null);
    try {
      await cancelCustomerBookingTransaction({
        agendaSlug: agenda.slug,
        booking,
        cancelamentoPrazoMin: agenda.cancelamentoPrazoMin,
        slotMinutos: agenda.slotMinutos,
      });
      await Promise.all([loadCustomerBookings(), fetchDaySlots(true)]);

      if (isReschedule) {
        const serviceIds = booking.servicos
          .map((s) => s.id)
          .filter((id) => activeServices.some((as) => as.id === id));
        if (serviceIds.length > 0) {
          setSelectedServiceIds(serviceIds);
        }
        setConfirmedBooking(null);
        setModalMode('closed');
        openBookingFlow(0);
      } else {
        setAppointmentsMsg('Agendamento cancelado com sucesso.');
      }
    } catch (err) {
      setAppointmentsError(err instanceof Error ? err.message : 'Não foi possível cancelar.');
    } finally {
      setActionBusyId(null);
    }
  }

  async function handleSendReview(booking: AgendaBooking) {
    if (!agenda) return;
    if (isExample) {
      const fakeRev: AgendaReview = {
        id: `ex-rev-${Date.now().toString(36)}`,
        agendaSlug: agenda.slug,
        bookingId: booking.id,
        customerUid: 'example-guest',
        customerName: booking.nome || 'Visitante Exemplo',
        stars: reviewStars,
        comment: reviewComment.trim(),
        createdAtIso: new Date().toISOString(),
      };
      setReviews((prev) => [fakeRev, ...prev]);
      setCustomerBookings((prev) =>
        prev.map((b) => (b.id === booking.id ? { ...b, reviewed: true } : b))
      );
      setReviewOpenId(null);
      setReviewComment('');
      setReviewStars(5);
      setAppointmentsMsg('Avaliação de exemplo adicionada (nada foi salvo).');
      return;
    }
    if (!firebaseUser) return;
    setActionBusyId(booking.id);
    setAppointmentsError(null);
    try {
      const createdReview = await submitCustomerBookingReview({
        agendaSlug: agenda.slug,
        bookingId: booking.id,
        customerUid: firebaseUser.uid,
        customerName: customerProfile?.nome || booking.nome || 'Cliente',
        stars: reviewStars,
        comment: reviewComment,
      });
      setReviews((prev) => [createdReview, ...prev]);
      setCustomerBookings((prev) =>
        prev.map((b) => (b.id === booking.id ? { ...b, reviewed: true } : b))
      );
      setReviewOpenId(null);
      setReviewComment('');
      setReviewStars(5);
      setAppointmentsMsg('Avaliação publicada. Obrigado pelo seu feedback!');
    } catch (err) {
      setAppointmentsError(err instanceof Error ? err.message : 'Erro ao publicar avaliação.');
    } finally {
      setActionBusyId(null);
    }
  }

  async function handleDeleteCustomerAccount() {
    if (isExample) return;
    if (!agenda || !firebaseUser) return;
    setDeletingAccount(true);
    setAppointmentsError(null);
    try {
      await deleteCustomerAccountAndAnonymize({
        agendaSlug: agenda.slug,
        user: firebaseUser,
      });
      setCustomerProfile(null);
      setCustomerBookings([]);
      setConfirmDeleteAccount(false);
      setModalMode('closed');
    } catch (err) {
      setAppointmentsError(
        err instanceof Error ? err.message : 'Não foi possível excluir sua conta agora.'
      );
    } finally {
      setDeletingAccount(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-950 text-stone-200 flex flex-col items-center justify-center gap-3 p-6">
        <Loader2 className="w-7 h-7 animate-spin text-amber-400" />
        <p className="text-sm font-medium">Carregando agenda...</p>
      </div>
    );
  }

  if (notFound || !agenda) {
    return (
      <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md space-y-4 bg-stone-900 border border-white/10 rounded-2xl p-8">
          <h1 className="text-2xl font-bold tracking-tight">Agenda não encontrada</h1>
          <p className="text-sm text-stone-400">
            Este link de agendamento não existe ou está temporariamente indisponível.
          </p>
          <a
            href="/"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-white text-slate-900 text-xs font-bold hover:bg-stone-200 transition-colors"
          >
            Ir para sites.com
          </a>
        </div>
      </div>
    );
  }

  const modelCfg = getAgendaVisualModel(agenda.visualModel);
  const businessCfg = getBusinessTypeConfig(agenda.businessType);
  const rawBg = agenda.theme?.bg || modelCfg.colors.bg;
  const rawCard = agenda.theme?.card || modelCfg.colors.card;
  const rawText = agenda.theme?.text || modelCfg.colors.text;
  const rawAccent = agenda.theme?.accent || modelCfg.colors.accent;

  const isLight = isLightColor(rawBg);
  const safeText = ensureReadableText(rawText, rawBg, 4.5, rawCard);
  const safeMuted = deriveMutedColor(safeText, rawBg, rawCard);
  const safeAccentText = ensureReadableText(rawAccent, rawBg, 4.5, rawCard);
  const onAccentColor = getReadableOnColor(rawAccent);
  const hairlineBorder = hexToRgba(safeText, isLight ? 0.14 : 0.16);

  const liveStatus = getAgendaLiveStatus(agenda);
  const spTodayWeekday = String(getSaoPauloNowParts().weekday) as keyof typeof agenda.horarioSemana;
  const whatsappLink = buildWhatsAppLink(
    agenda.whatsapp,
    `Olá, ${agenda.nome}! Gostaria de tirar uma dúvida sobre agendamento.`
  );
  const mapsLink = agenda.endereco ? buildGoogleMapsLink(agenda.endereco) : '#';
  const instagramLink = agenda.instagram ? buildInstagramLink(agenda.instagram) : '';
  const sobreText = (agenda.sobre || '').trim();
  const profStepLabel = agenda.businessType === 'barbearia' ? 'Barbeiro' : 'Profissional';
  const flowStepTitles = ['Serviço', 'Dia', profStepLabel, 'Horário', 'Confirmar'];
  const currentStepTitle = confirmedBooking ? 'Confirmado' : flowStepTitles[bookingStep] || 'Agendar';
  const selectedProfLabel =
    selectedProfId === 'any'
      ? 'Sem preferência'
      : agenda.profissionais.find((p) => p.id === selectedProfId)?.nome || 'Sem preferência';

  const isBarbearia = agenda.visualModel === 'barbearia';
  const isAtelier = agenda.visualModel === 'atelier';
  const isClinica = agenda.visualModel === 'clinica';
  const isPulso = agenda.visualModel === 'pulso';
  const isNeutro = agenda.visualModel === 'neutro';

  const primaryBtnClasses = isBarbearia
    ? 'ag-btn-barbearia font-bold uppercase tracking-wider min-h-[48px]'
    : isPulso
      ? 'ag-btn-pulso font-extrabold min-h-[48px]'
      : isNeutro
        ? 'rounded-full shadow-none font-semibold min-h-[48px]'
        : isClinica
          ? 'rounded-[6px] font-semibold min-h-[48px]'
          : 'rounded-lg font-semibold min-h-[48px]';

  const cardSurfaceClasses = isBarbearia
    ? 'ag-ticket-card'
    : isPulso
      ? 'ag-card-pulso'
      : isClinica
        ? 'rounded-[6px]'
        : isAtelier
          ? 'rounded-none'
          : 'rounded-2xl';

  const monthCells = buildMonthGrid(calendarMonth.year, calendarMonth.month);
  const cancelDeadlineHoursLabel =
    agenda.cancelamentoPrazoMin >= 60
      ? `${Math.round(agenda.cancelamentoPrazoMin / 60)}h antes`
      : `${agenda.cancelamentoPrazoMin} min antes`;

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
          fontFamily: modelCfg.bodyFont,
        } as Record<string, string>
      }
      className={`min-h-screen relative overflow-x-hidden ${isClinica ? 'ag-paper-grain' : ''}`}
    >
      {/* Faixa discreta no topo quando em modo Site de exemplo */}
      {isExample && (
        <div className="sticky top-0 z-50 h-9 px-4 bg-slate-900/95 backdrop-blur text-slate-100 text-xs flex items-center justify-center gap-2 border-b border-white/10">
          <span>Exemplo, não é salvo.</span>
          {onExitExample && (
            <button
              type="button"
              onClick={onExitExample}
              className="underline font-semibold text-white hover:text-slate-200 cursor-pointer"
            >
              Voltar
            </button>
          )}
        </div>
      )}

      {/* Barra fixa translúcida */}
      <header
        style={{
          backgroundColor: hexToRgba(rawBg, 0.78),
          borderBottom: `1px solid ${hairlineBorder}`,
        }}
        className={`sticky z-40 backdrop-blur-md ${isExample ? 'top-9' : 'top-0'}`}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
              style={{
                backgroundColor: hexToRgba(rawAccent, 0.14),
                color: safeAccentText,
              }}
            >
              <AgendaThemeIcon icon={businessCfg.iconKey} size={22} color={safeAccentText} />
            </span>
            <span
              style={{ fontFamily: modelCfg.headingFont }}
              className="text-lg sm:text-xl font-bold truncate"
            >
              {agenda.nome}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openBookingFlow(0)}
              style={{
                backgroundColor: rawAccent,
                color: onAccentColor,
              }}
              className={`inline-flex items-center justify-center px-4 py-2 text-xs sm:text-sm whitespace-nowrap cursor-pointer ${
                isBarbearia
                  ? 'ag-btn-barbearia font-bold uppercase'
                  : isPulso
                    ? 'ag-btn-pulso font-extrabold px-5'
                    : isNeutro
                      ? 'rounded-full shadow-none font-semibold'
                      : 'rounded-lg font-semibold'
              }`}
            >
              Agendar
            </button>

            <button
              type="button"
              onClick={() => handleOpenAuthModal()}
              style={{
                border: `1px solid ${hairlineBorder}`,
                color: safeText,
                backgroundColor: hexToRgba(rawCard, 0.8),
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer min-h-[40px]"
            >
              <UserIcon className="w-4 h-4" />
              <span>
                {isExample
                  ? customerBookings.length > 0
                    ? `Meus agendamentos (${customerBookings.length})`
                    : 'Meus agendamentos'
                  : firebaseUser
                    ? 'Meus agendamentos'
                    : 'Entrar'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {isBarbearia && <div className="ag-barber-stripes w-full" />}

      {/* HERO */}
      <section className="relative overflow-hidden">
        <AgendaCornerDoodles visualModel={agenda.visualModel} accentHex={rawAccent} isLight={isLight} />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 relative z-10">
          <div
            className={`grid grid-cols-1 ${
              isAtelier ? 'lg:grid-cols-12 gap-8 items-end' : 'lg:grid-cols-12 gap-8 items-center'
            }`}
          >
            <div className={isAtelier ? 'lg:col-span-7 space-y-5' : 'lg:col-span-7 space-y-4'}>
              <div className="flex flex-wrap items-center gap-2.5">
                {isBarbearia && (
                  <span
                    style={{
                      borderColor: safeAccentText,
                      color: safeAccentText,
                    }}
                    className="px-2.5 py-1 border-2 text-[11px] font-extrabold uppercase tracking-widest"
                  >
                    HORÁRIO OFICIAL
                  </span>
                )}
                <span
                  style={{
                    backgroundColor: liveStatus.isOpen
                      ? hexToRgba('#10b981', isLight ? 0.14 : 0.2)
                      : hexToRgba(safeText, 0.08),
                    color: liveStatus.isOpen ? (isLight ? '#065f46' : '#6ee7b7') : safeMuted,
                    border: `1px solid ${
                      liveStatus.isOpen ? hexToRgba('#10b981', 0.4) : hairlineBorder
                    }`,
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>{liveStatus.label}</span>
                </span>
                <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: safeMuted }}>
                  {businessCfg.label}
                </span>
              </div>

              <h1
                style={{ fontFamily: modelCfg.headingFont }}
                className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08]"
              >
                {agenda.nome}
              </h1>

              <p className="text-base leading-relaxed max-w-xl" style={{ color: safeMuted }}>
                Escolha o serviço, o dia e a hora. Depois é só chegar.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {agenda.endereco && (
                  <a
                    href={mapsLink}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      border: `1px solid ${hairlineBorder}`,
                      backgroundColor: rawCard,
                      color: safeText,
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold min-h-[44px]"
                  >
                    <MapPin className="w-4 h-4" style={{ color: safeAccentText }} />
                    <span>Como chegar</span>
                  </a>
                )}

                {agenda.whatsapp && (
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackerRef.current?.trackWhatsAppClick()}
                    style={{
                      border: `1px solid ${hairlineBorder}`,
                      backgroundColor: rawCard,
                      color: safeText,
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold min-h-[44px]"
                  >
                    <MessageCircle className="w-4 h-4" style={{ color: safeAccentText }} />
                    <span>WhatsApp</span>
                  </a>
                )}
              </div>

              {(agenda.endereco || agenda.instagram) && (
                <div className="text-sm space-y-0.5 pt-1" style={{ color: safeMuted }}>
                  {agenda.endereco && <div>{agenda.endereco}</div>}
                  {agenda.instagram && <div>Instagram: {agenda.instagram}</div>}
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <div
                style={{
                  border: `1px solid ${hairlineBorder}`,
                  backgroundColor: rawCard,
                }}
                className={`overflow-hidden ${
                  isBarbearia
                    ? 'rounded-xs'
                    : isPulso
                      ? 'ag-card-pulso'
                      : isClinica
                        ? 'rounded-[6px]'
                        : isAtelier
                          ? 'rounded-none'
                          : 'rounded-2xl'
                }`}
              >
                <img
                  src={agenda.heroImage || businessCfg.defaultHeroImage}
                  alt={agenda.nome}
                  className="w-full h-56 sm:h-64 object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {isBarbearia && <div className="ag-barber-stripes w-full opacity-80" />}

      {/* SEÇÕES SOMENTE LEITURA */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10 relative z-10">
        {/* 1) SOBRE (oculta quando vazia) */}
        {sobreText && (
          <section className="space-y-3">
            <h2 style={{ fontFamily: modelCfg.headingFont }} className="text-2xl font-bold">
              Sobre
            </h2>
            <div
              style={{
                backgroundColor: rawCard,
                border: `1px solid ${hairlineBorder}`,
              }}
              className={`p-5 sm:p-6 ${cardSurfaceClasses}`}
            >
              <p className="text-base leading-relaxed whitespace-pre-line" style={{ color: safeMuted }}>
                {sobreText}
              </p>
            </div>
          </section>
        )}

        {/* 2) HORÁRIO DE FUNCIONAMENTO */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 style={{ fontFamily: modelCfg.headingFont }} className="text-2xl font-bold">
              Horário de funcionamento
            </h2>
            <span
              style={{
                backgroundColor: liveStatus.isOpen
                  ? hexToRgba('#10b981', isLight ? 0.14 : 0.2)
                  : hexToRgba(safeText, 0.08),
                color: liveStatus.isOpen ? (isLight ? '#065f46' : '#6ee7b7') : safeMuted,
                border: `1px solid ${
                  liveStatus.isOpen ? hexToRgba('#10b981', 0.4) : hairlineBorder
                }`,
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{liveStatus.isOpen ? 'Aberto agora' : 'Fechado agora'}</span>
            </span>
          </div>

          <div
            style={{
              backgroundColor: rawCard,
              border: `1px solid ${hairlineBorder}`,
            }}
            className={`divide-y overflow-hidden ${cardSurfaceClasses}`}
          >
            {WEEKDAY_NAMES_PT.map(({ key, full }) => {
              const dayCfg = agenda.horarioSemana[key];
              const isToday = key === spTodayWeekday;
              const pauses = dayCfg?.enabled ? getEffectiveDayPauses(dayCfg, agenda.almoco) : [];
              const pauseText =
                pauses.length > 0
                  ? ` · pausa ${pauses
                      .map((p) => `${formatHourShortPt(p.start)}–${formatHourShortPt(p.end)}`)
                      .join(', ')}`
                  : '';
              return (
                <div
                  key={key}
                  style={{
                    borderColor: hairlineBorder,
                    backgroundColor: isToday ? hexToRgba(rawAccent, isLight ? 0.1 : 0.16) : 'transparent',
                  }}
                  className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={isToday ? 'font-bold' : 'font-medium'} style={{ color: safeText }}>
                      {full}
                    </span>
                    {isToday && (
                      <span
                        style={{
                          backgroundColor: hexToRgba(rawAccent, isLight ? 0.18 : 0.25),
                          color: safeAccentText,
                        }}
                        className="px-2 py-0.5 rounded-full text-[11px] font-bold"
                      >
                        Hoje
                      </span>
                    )}
                  </div>
                  <div
                    className={`text-right tabular-nums ${isToday ? 'font-bold' : 'font-medium'}`}
                    style={{ color: dayCfg?.enabled ? safeText : safeMuted }}
                  >
                    {dayCfg?.enabled
                      ? `${formatHourShortPt(dayCfg.open)} às ${formatHourShortPt(dayCfg.close)}${pauseText}`
                      : 'Fechado'}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3) ONDE ESTAMOS */}
        {agenda.endereco && (
          <section className="space-y-3">
            <h2 style={{ fontFamily: modelCfg.headingFont }} className="text-2xl font-bold">
              Onde estamos
            </h2>
            <div
              style={{
                backgroundColor: rawCard,
                border: `1px solid ${hairlineBorder}`,
              }}
              className={`p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${cardSurfaceClasses}`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <MapPin className="w-5 h-5 shrink-0 mt-0.5" style={{ color: safeAccentText }} />
                <p className="text-base leading-relaxed" style={{ color: safeText }}>
                  {agenda.endereco}
                </p>
              </div>
              <a
                href={mapsLink}
                target="_blank"
                rel="noreferrer"
                style={{
                  backgroundColor: rawAccent,
                  color: onAccentColor,
                }}
                className={`inline-flex items-center justify-center gap-2 px-5 min-h-[48px] text-sm shrink-0 ${primaryBtnClasses}`}
              >
                <MapPin className="w-4 h-4" />
                <span>Como chegar</span>
              </a>
            </div>
          </section>
        )}

        {/* 4) EQUIPE (somente leitura, sem seleção) */}
        {agenda.profissionais.length > 0 && (
          <section className="space-y-3">
            <h2 style={{ fontFamily: modelCfg.headingFont }} className="text-2xl font-bold">
              Equipe
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {agenda.profissionais.map((prof) => {
                const initials = prof.nome
                  .split(/\s+/)
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((part) => part[0]?.toUpperCase() || '')
                  .join('') || prof.nome.slice(0, 2).toUpperCase();
                return (
                  <article
                    key={prof.id}
                    style={{
                      backgroundColor: rawCard,
                      border: `1px solid ${hairlineBorder}`,
                    }}
                    className={`p-4 flex items-center gap-3.5 ${cardSurfaceClasses}`}
                  >
                    {prof.fotoUrl ? (
                      <img
                        src={prof.fotoUrl}
                        alt={prof.nome}
                        className="w-14 h-14 rounded-full object-cover shrink-0"
                      />
                    ) : (
                      <div
                        style={{
                          backgroundColor: hexToRgba(rawAccent, isLight ? 0.14 : 0.2),
                          color: safeAccentText,
                        }}
                        className="w-14 h-14 rounded-full text-base font-bold flex items-center justify-center shrink-0"
                      >
                        {initials}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-base font-bold truncate" style={{ color: safeText }}>
                        {prof.nome}
                      </div>
                      {prof.especialidade && (
                        <div className="text-sm truncate" style={{ color: safeMuted }}>
                          {prof.especialidade}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* 5) CONTATO */}
        {(agenda.whatsapp || instagramLink) && (
          <section className="space-y-3">
            <h2 style={{ fontFamily: modelCfg.headingFont }} className="text-2xl font-bold">
              Contato
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              {agenda.whatsapp && (
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => trackerRef.current?.trackWhatsAppClick()}
                  style={{
                    backgroundColor: rawCard,
                    border: `1px solid ${hairlineBorder}`,
                    color: safeText,
                  }}
                  className={`inline-flex items-center justify-center gap-2 px-5 min-h-[48px] text-sm font-semibold ${
                    isNeutro ? 'rounded-full' : isClinica ? 'rounded-[6px]' : 'rounded-xl'
                  }`}
                >
                  <MessageCircle className="w-4 h-4" style={{ color: safeAccentText }} />
                  <span>WhatsApp</span>
                </a>
              )}
              {instagramLink && (
                <a
                  href={instagramLink}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    backgroundColor: rawCard,
                    border: `1px solid ${hairlineBorder}`,
                    color: safeText,
                  }}
                  className={`inline-flex items-center justify-center gap-2 px-5 min-h-[48px] text-sm font-semibold ${
                    isNeutro ? 'rounded-full' : isClinica ? 'rounded-[6px]' : 'rounded-xl'
                  }`}
                >
                  <Instagram className="w-4 h-4" style={{ color: safeAccentText }} />
                  <span>Instagram</span>
                </a>
              )}
            </div>
          </section>
        )}

        {/* AVALIAÇÕES REAIS */}
        {agenda.reviewsEnabled && reviews.length > 0 && (
          <section className="space-y-4 pt-2">
            <h2 style={{ fontFamily: modelCfg.headingFont }} className="text-2xl font-bold">
              Avaliações de clientes
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviews.map((rev) => (
                <article
                  key={rev.id}
                  style={{
                    backgroundColor: rawCard,
                    border: `1px solid ${hairlineBorder}`,
                  }}
                  className={`p-4 space-y-2 ${cardSurfaceClasses}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold">{rev.customerName}</span>
                    <div className="flex items-center gap-0.5" style={{ color: safeAccentText }}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className="w-3.5 h-3.5"
                          fill={n <= rev.stars ? 'currentColor' : 'none'}
                        />
                      ))}
                    </div>
                  </div>
                  {rev.comment && (
                    <p className="text-sm leading-relaxed" style={{ color: safeMuted }}>
                      {rev.comment}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer
        style={{ borderTop: `1px solid ${hairlineBorder}`, color: safeMuted }}
        className="pt-6 pb-24 sm:pb-6 px-4 text-center text-xs"
      >
        <span>{agenda.nome}</span>
        <span className="mx-2" aria-hidden="true">·</span>
        <span>Agendamento online via sites.com</span>
      </footer>

      {/* BARRA FIXA INFERIOR "AGENDAR" (mobile) */}
      <div
        style={{
          backgroundColor: hexToRgba(rawBg, 0.9),
          borderTop: `1px solid ${hairlineBorder}`,
        }}
        className="fixed bottom-0 inset-x-0 z-30 p-3 backdrop-blur-md sm:hidden"
      >
        <button
          type="button"
          onClick={() => openBookingFlow(0)}
          style={{
            backgroundColor: rawAccent,
            color: onAccentColor,
          }}
          className={`w-full h-[52px] inline-flex items-center justify-center gap-2 text-sm font-bold cursor-pointer ${primaryBtnClasses}`}
        >
          <CalendarIcon className="w-4 h-4" />
          <span>Agendar</span>
        </button>
      </div>

      {/* FLUXO DE AGENDAMENTO SEPARADO (TELA CHEIA NO CELULAR / 520px NO DESKTOP) */}
      {bookingFlowOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Agendar em ${agenda.nome}`}
          className="fixed inset-0 z-[60] bg-black/65 backdrop-blur-xs flex items-center justify-center md:p-6"
          onClick={closeBookingFlow}
        >
          <div
            style={{
              backgroundColor: rawBg,
              color: safeText,
              borderColor: hairlineBorder,
            }}
            className="w-full h-[100dvh] md:h-auto md:max-w-[520px] md:max-h-[90vh] md:rounded-2xl md:border shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Cabeçalho 56px */}
            <div
              style={{ borderBottom: `1px solid ${hairlineBorder}`, backgroundColor: rawCard }}
              className="h-14 shrink-0 px-2 flex items-center justify-between gap-2"
            >
              <button
                type="button"
                onClick={handleFlowBack}
                aria-label="Voltar"
                style={{ color: safeText }}
                className="w-11 h-11 rounded-lg flex items-center justify-center cursor-pointer hover:opacity-75"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>

              <h2
                style={{ fontFamily: modelCfg.headingFont }}
                className="text-base sm:text-lg font-bold truncate text-center flex-1"
              >
                {currentStepTitle}
              </h2>

              <button
                type="button"
                onClick={closeBookingFlow}
                aria-label="Fechar"
                style={{ color: safeText }}
                className="w-11 h-11 rounded-lg flex items-center justify-center cursor-pointer hover:opacity-75"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 5 marcas de progresso (4px de altura) */}
            <div className="shrink-0 grid grid-cols-5 gap-1 px-4 py-2.5" style={{ backgroundColor: rawCard }}>
              {[0, 1, 2, 3, 4].map((idx) => {
                const filled = Boolean(confirmedBooking) || idx <= bookingStep;
                return (
                  <div
                    key={idx}
                    style={{
                      backgroundColor: filled ? rawAccent : hexToRgba(safeText, isLight ? 0.14 : 0.2),
                    }}
                    className="h-1 rounded-full transition-colors duration-200"
                  />
                );
              })}
            </div>

            {/* Conteúdo deslizável da etapa atual */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 sm:px-5 py-5">
              <div
                key={confirmedBooking ? 'confirmed' : `step-${bookingStep}`}
                className={slideDirection === 'next' ? 'ag-step-slide-next' : 'ag-step-slide-prev'}
              >
                {confirmedBooking ? (
                  <div className="space-y-5">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-7 h-7 shrink-0 mt-0.5" style={{ color: safeAccentText }} />
                      <div className="space-y-1">
                        <h3 style={{ fontFamily: modelCfg.headingFont }} className="text-2xl font-bold">
                          Horário confirmado
                        </h3>
                        <p className="text-sm" style={{ color: safeMuted }}>
                          Sua reserva em <strong>{agenda.nome}</strong> está garantida.
                        </p>
                      </div>
                    </div>

                    <div
                      style={{ backgroundColor: rawCard, borderColor: hairlineBorder }}
                      className="border rounded-xl p-4 space-y-3 text-sm"
                    >
                      <div>
                        <div className="text-xs uppercase font-bold" style={{ color: safeMuted }}>
                          Data e hora
                        </div>
                        <div className="font-bold text-base mt-0.5">
                          {formatDateBrShort(confirmedBooking.dataStr)} às {confirmedBooking.horaInicio}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs uppercase font-bold" style={{ color: safeMuted }}>
                          {profStepLabel}
                        </div>
                        <div className="font-bold text-base mt-0.5">{confirmedBooking.profissionalNome}</div>
                      </div>
                      <div>
                        <div className="text-xs uppercase font-bold" style={{ color: safeMuted }}>
                          Serviços
                        </div>
                        <div className="font-semibold mt-0.5">
                          {confirmedBooking.servicos.map((s) => s.nome).join(', ')} ({confirmedBooking.duracaoMin} min)
                        </div>
                      </div>
                      <div>
                        <div className="text-xs uppercase font-bold" style={{ color: safeMuted }}>
                          Valor total
                        </div>
                        <div className="font-bold text-base mt-0.5" style={{ color: safeAccentText }}>
                          {formatCurrencyBrl(confirmedBooking.total)}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2.5">
                      {agenda.whatsapp && (
                        <a
                          href={buildWhatsAppLink(
                            agenda.whatsapp,
                            `Olá, ${agenda.nome}! Confirmei meu agendamento para ${formatDateBrShort(
                              confirmedBooking.dataStr
                            )} às ${confirmedBooking.horaInicio} (${confirmedBooking.servicos
                              .map((s) => s.nome)
                              .join(', ')}). Nome: ${confirmedBooking.nome}.`
                          )}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => trackerRef.current?.trackWhatsAppClick()}
                          style={{ backgroundColor: rawAccent, color: onAccentColor }}
                          className={`w-full inline-flex items-center justify-center gap-2 px-5 h-[52px] text-sm ${primaryBtnClasses}`}
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>Enviar confirmação pelo WhatsApp</span>
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          closeBookingFlow();
                          handleOpenAuthModal('appointments');
                        }}
                        style={{ border: `1px solid ${hairlineBorder}`, color: safeText, backgroundColor: rawCard }}
                        className="w-full h-[48px] rounded-xl text-sm font-semibold cursor-pointer"
                      >
                        Ver meus agendamentos
                      </button>

                      <button
                        type="button"
                        onClick={closeBookingFlow}
                        style={{ color: safeMuted }}
                        className="w-full h-[44px] text-sm font-semibold underline cursor-pointer"
                      >
                        Fechar
                      </button>
                    </div>
                  </div>
                ) : bookingStep === 0 ? (
                  /* ETAPA 1: SERVIÇO */
                  <div className="space-y-3">
                    {activeServices.length === 0 ? (
                      <div className="py-10 text-center text-sm" style={{ color: safeMuted }}>
                        Nenhum serviço disponível no momento.
                      </div>
                    ) : (
                      activeServices.map((srv) => {
                        const selected = selectedServiceIds.includes(srv.id);
                        return (
                          <button
                            key={srv.id}
                            type="button"
                            onClick={() => toggleService(srv.id)}
                            style={{
                              backgroundColor: rawCard,
                              border: selected
                                ? `2px solid ${rawAccent}`
                                : `1px solid ${hairlineBorder}`,
                              color: safeText,
                            }}
                            className={`w-full p-4 text-left transition-all cursor-pointer flex items-start justify-between gap-3 ${cardSurfaceClasses}`}
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="text-base font-bold">{srv.nome}</div>
                              {srv.descricao && (
                                <p className="text-sm leading-snug" style={{ color: safeMuted }}>
                                  {srv.descricao}
                                </p>
                              )}
                              <div className="flex items-center gap-3 pt-1 text-sm font-semibold">
                                <span style={{ color: safeMuted }}>{srv.duracaoMin} min</span>
                                <span style={{ color: safeAccentText }}>{formatCurrencyBrl(srv.preco)}</span>
                              </div>
                            </div>
                            <span
                              style={{
                                backgroundColor: selected ? rawAccent : 'transparent',
                                color: selected ? onAccentColor : safeMuted,
                                border: `1.5px solid ${selected ? rawAccent : hairlineBorder}`,
                              }}
                              className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                            >
                              {selected && <Check className="w-4 h-4" />}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                ) : bookingStep === 1 ? (
                  /* ETAPA 2: DIA (avança sozinho ao tocar) */
                  <div
                    style={{
                      backgroundColor: rawCard,
                      border: `1px solid ${hairlineBorder}`,
                    }}
                    className={`p-4 space-y-4 ${
                      isClinica ? 'rounded-[6px]' : isAtelier ? 'rounded-none' : 'rounded-2xl'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() =>
                          setCalendarMonth((prev) =>
                            prev.month === 0
                              ? { year: prev.year - 1, month: 11 }
                              : { year: prev.year, month: prev.month - 1 }
                          )
                        }
                        aria-label="Mês anterior"
                        className="w-11 h-11 rounded-lg flex items-center justify-center cursor-pointer"
                        style={{ border: `1px solid ${hairlineBorder}` }}
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <div className="text-base font-bold">
                        {MONTH_NAMES_PT[calendarMonth.month]} {calendarMonth.year}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setCalendarMonth((prev) =>
                            prev.month === 11
                              ? { year: prev.year + 1, month: 0 }
                              : { year: prev.year, month: prev.month + 1 }
                          )
                        }
                        aria-label="Próximo mês"
                        className="w-11 h-11 rounded-lg flex items-center justify-center cursor-pointer"
                        style={{ border: `1px solid ${hairlineBorder}` }}
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold" style={{ color: safeMuted }}>
                      {WEEKDAY_HEADER_PT.map((d) => (
                        <div key={d} className="py-1">
                          {d}
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-7 gap-1">
                      {monthCells.map((cellDate, i) => {
                        if (!cellDate) return <div key={`empty_${i}`} className="h-11" />;
                        const selectable = isDateSelectableForAgenda(
                          agenda,
                          cellDate,
                          null,
                          undefined,
                          selectedProfId
                        );
                        const isSelected = cellDate === selectedDate;
                        const dayNum = Number(cellDate.slice(8, 10));

                        return (
                          <button
                            key={cellDate}
                            type="button"
                            disabled={!selectable}
                            onClick={() => {
                              setSelectedDate(cellDate);
                              advanceToStep(2);
                            }}
                            style={{
                              backgroundColor: isSelected ? rawAccent : 'transparent',
                              color: isSelected ? onAccentColor : safeText,
                              border: isSelected
                                ? `1px solid ${rawAccent}`
                                : `1px solid transparent`,
                              opacity: selectable ? 1 : 0.3,
                            }}
                            className={`min-h-[44px] w-full text-sm font-semibold tabular-nums flex items-center justify-center transition-colors ${
                              selectable ? 'cursor-pointer hover:opacity-85' : 'cursor-not-allowed'
                            } ${isNeutro ? 'rounded-full' : 'rounded-lg'}`}
                          >
                            {dayNum}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : bookingStep === 2 ? (
                  /* ETAPA 3: BARBEIRO / PROFISSIONAL (avança sozinho ao tocar) */
                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProfId('any');
                        advanceToStep(3);
                      }}
                      style={{
                        backgroundColor: selectedProfId === 'any' ? rawAccent : rawCard,
                        color: selectedProfId === 'any' ? onAccentColor : safeText,
                        border: `1px solid ${selectedProfId === 'any' ? rawAccent : hairlineBorder}`,
                      }}
                      className={`w-full p-4 flex items-center justify-between gap-3 text-left cursor-pointer min-h-[64px] ${cardSurfaceClasses}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          style={{
                            backgroundColor:
                              selectedProfId === 'any'
                                ? hexToRgba(onAccentColor, 0.2)
                                : hexToRgba(rawAccent, 0.14),
                          }}
                          className="w-11 h-11 rounded-full flex items-center justify-center shrink-0"
                        >
                          <UserIcon className="w-5 h-5" />
                        </span>
                        <div>
                          <div className="text-base font-bold">Sem preferência</div>
                          <div className="text-xs opacity-80">Mostrar todos os horários livres</div>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 opacity-70 shrink-0" />
                    </button>

                    {agenda.profissionais.map((prof) => {
                      const active = selectedProfId === prof.id;
                      const initials = prof.nome
                        .split(/\s+/)
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((part) => part[0]?.toUpperCase() || '')
                        .join('') || prof.nome.slice(0, 2).toUpperCase();
                      return (
                        <button
                          key={prof.id}
                          type="button"
                          onClick={() => {
                            setSelectedProfId(prof.id);
                            advanceToStep(3);
                          }}
                          style={{
                            backgroundColor: active ? rawAccent : rawCard,
                            color: active ? onAccentColor : safeText,
                            border: `1px solid ${active ? rawAccent : hairlineBorder}`,
                          }}
                          className={`w-full p-4 flex items-center justify-between gap-3 text-left cursor-pointer min-h-[64px] ${cardSurfaceClasses}`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {prof.fotoUrl ? (
                              <img
                                src={prof.fotoUrl}
                                alt={prof.nome}
                                className="w-11 h-11 rounded-full object-cover shrink-0"
                              />
                            ) : (
                              <span
                                style={{
                                  backgroundColor: active
                                    ? hexToRgba(onAccentColor, 0.2)
                                    : hexToRgba(rawAccent, 0.14),
                                }}
                                className="w-11 h-11 rounded-full text-sm font-bold flex items-center justify-center shrink-0"
                              >
                                {initials}
                              </span>
                            )}
                            <div className="min-w-0">
                              <div className="text-base font-bold truncate">{prof.nome}</div>
                              {prof.especialidade && (
                                <div className="text-xs opacity-80 truncate">{prof.especialidade}</div>
                              )}
                            </div>
                          </div>
                          <ChevronRight className="w-5 h-5 opacity-70 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                ) : bookingStep === 3 ? (
                  /* ETAPA 4: HORÁRIO (avança sozinho ao tocar) */
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-sm font-bold flex items-center gap-2 min-w-0">
                        <CalendarIcon className="w-4 h-4 shrink-0" style={{ color: safeAccentText }} />
                        <span className="truncate">{formatDateBrShort(selectedDate)}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => void fetchDaySlots(true)}
                        style={{ color: safeMuted }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer min-h-[40px] px-2 shrink-0"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Atualizar horários</span>
                      </button>
                    </div>

                    {loadingSlots ? (
                      <div className="py-12 flex items-center justify-center gap-2 text-sm" style={{ color: safeMuted }}>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Buscando horários livres...</span>
                      </div>
                    ) : availableSlots.length === 0 ? (
                      <div
                        style={{ backgroundColor: rawCard, borderColor: hairlineBorder }}
                        className="border rounded-2xl py-10 px-5 text-center text-sm space-y-3"
                      >
                        <p className="font-semibold">Nenhum horário livre para este dia.</p>
                        <p style={{ color: safeMuted }}>
                          Tente selecionar outra data no calendário ou outro profissional.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setSlideDirection('prev');
                            setBookingStep(1);
                          }}
                          style={{ border: `1px solid ${hairlineBorder}`, color: safeText }}
                          className="inline-flex items-center justify-center px-5 h-[44px] rounded-xl font-semibold cursor-pointer"
                        >
                          Trocar dia
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-2.5">
                        {availableSlots.map((slot) => {
                          const active =
                            selectedSlot?.hora === slot.hora &&
                            selectedSlot?.assignedProfId === slot.assignedProfId;
                          return (
                            <button
                              key={`${slot.hora}-${slot.assignedProfId}`}
                              type="button"
                              onClick={() => {
                                setSelectedSlot(slot);
                                advanceToStep(4);
                              }}
                              style={{
                                backgroundColor: active ? rawAccent : rawCard,
                                color: active ? onAccentColor : safeText,
                                border: active
                                  ? `2px solid ${rawAccent}`
                                  : `1px solid ${hairlineBorder}`,
                              }}
                              className={`min-h-[52px] px-2 py-2 text-sm font-bold tabular-nums cursor-pointer transition-all flex flex-col items-center justify-center ${
                                isBarbearia
                                  ? 'rounded-xs'
                                  : isNeutro
                                    ? 'rounded-full shadow-none'
                                    : isClinica
                                      ? 'rounded-[6px]'
                                      : 'rounded-xl'
                              }`}
                            >
                              <span>{slot.hora}</span>
                              {selectedProfId === 'any' && agenda.profissionais.length > 1 && (
                                <span className="text-[10px] font-normal opacity-80 truncate max-w-full">
                                  {slot.assignedProfName.split(' ')[0]}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  /* ETAPA 5: CONFIRMAR */
                  <div className="space-y-5">
                    <div
                      style={{ backgroundColor: rawCard, borderColor: hairlineBorder }}
                      className={`border p-4 space-y-3 text-sm ${cardSurfaceClasses}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span style={{ color: safeMuted }}>Serviços</span>
                        <span className="font-semibold text-right">
                          {selectedServices.map((s) => s.nome).join(', ')}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span style={{ color: safeMuted }}>{profStepLabel}</span>
                        <span className="font-semibold">
                          {selectedSlot?.assignedProfName || selectedProfLabel}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span style={{ color: safeMuted }}>Data e horário</span>
                        <span className="font-semibold tabular-nums">
                          {formatDateBrShort(selectedDate)}
                          {selectedSlot ? ` às ${selectedSlot.hora}` : ''}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span style={{ color: safeMuted }}>Duração</span>
                        <span className="font-semibold tabular-nums">{totalDurationMin} min</span>
                      </div>
                      <div
                        style={{ borderTop: `1px solid ${hairlineBorder}` }}
                        className="pt-3 flex items-center justify-between gap-3"
                      >
                        <span className="font-bold">Total</span>
                        <span className="text-lg font-bold tabular-nums" style={{ color: safeAccentText }}>
                          {formatCurrencyBrl(totalPrice)}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs" style={{ color: safeMuted }}>
                      Cancelamento gratuito até {cancelDeadlineHoursLabel} do horário marcado.
                    </p>

                    {/* Honeypot anti-bot invisível */}
                    <div className="sr-only" aria-hidden="true">
                      <label htmlFor="website_hp">Deixe este campo em branco</label>
                      <input
                        id="website_hp"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                      />
                    </div>

                    {bookingError && (
                      <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-sm font-medium text-red-500">
                        {bookingError}
                      </div>
                    )}

                    {isExample ? (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 gap-3">
                          <input
                            type="text"
                            value={quickNome}
                            onChange={(e) => setQuickNome(e.target.value)}
                            placeholder="Seu nome (opcional no exemplo)"
                            style={{ border: `1px solid ${hairlineBorder}`, backgroundColor: rawCard, color: safeText }}
                            className="rounded-lg px-3.5 py-2.5 text-sm min-h-[44px]"
                          />
                          <input
                            type="tel"
                            value={quickWhatsapp}
                            onChange={(e) => setQuickWhatsapp(formatPhoneBrMask(e.target.value))}
                            placeholder="WhatsApp (opcional no exemplo)"
                            style={{ border: `1px solid ${hairlineBorder}`, backgroundColor: rawCard, color: safeText }}
                            className="rounded-lg px-3.5 py-2.5 text-sm min-h-[44px]"
                          />
                        </div>

                        <p className="text-xs" style={{ color: safeMuted }}>
                          Simulação sem login — nenhum dado é gravado.
                        </p>

                        <button
                          type="button"
                          disabled={bookingBusy || !selectedSlot || selectedServices.length === 0}
                          onClick={() => void handleConfirmBooking()}
                          style={{
                            backgroundColor: rawAccent,
                            color: onAccentColor,
                            opacity: bookingBusy || !selectedSlot || selectedServices.length === 0 ? 0.55 : 1,
                          }}
                          className={`w-full h-[52px] text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed ${primaryBtnClasses}`}
                        >
                          <Check className="w-4 h-4" />
                          <span>Confirmar agendamento</span>
                        </button>
                      </div>
                    ) : !firebaseUser ? (
                      <div className="space-y-3">
                        <p className="text-sm" style={{ color: safeMuted }}>
                          Para confirmar o horário, entre na sua conta ou crie um cadastro rápido com e-mail e WhatsApp.
                        </p>
                        <button
                          type="button"
                          onClick={() => handleOpenAuthModal('login')}
                          style={{ backgroundColor: rawAccent, color: onAccentColor }}
                          className={`w-full h-[52px] text-sm inline-flex items-center justify-center gap-2 cursor-pointer ${primaryBtnClasses}`}
                        >
                          <span>Entrar para agendar</span>
                          {isAtelier && <ArrowRight className="w-4 h-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenAuthModal('register')}
                          style={{ border: `1px solid ${hairlineBorder}`, color: safeText, backgroundColor: rawCard }}
                          className="w-full h-[48px] rounded-xl text-sm font-semibold cursor-pointer"
                        >
                          Criar conta
                        </button>
                      </div>
                    ) : !isEmailVerified ? (
                      <div className="space-y-3">
                        <div className="text-sm font-semibold">
                          Confirme seu e-mail ({firebaseUser.email}) para concluir o agendamento.
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleCheckCustomerVerified()}
                          disabled={authBusy}
                          style={{ backgroundColor: rawAccent, color: onAccentColor }}
                          className={`w-full h-[52px] text-sm cursor-pointer ${primaryBtnClasses}`}
                        >
                          Já confirmei meu e-mail
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleResendCustomerVerification()}
                          disabled={authBusy}
                          style={{ border: `1px solid ${hairlineBorder}`, backgroundColor: rawCard }}
                          className="w-full h-[48px] rounded-xl text-sm font-semibold cursor-pointer"
                        >
                          Reenviar link
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {(!customerProfile || !customerProfile.nome || !customerProfile.whatsapp) && (
                          <div className="grid grid-cols-1 gap-3">
                            <input
                              type="text"
                              value={quickNome}
                              onChange={(e) => setQuickNome(e.target.value)}
                              placeholder="Seu nome completo *"
                              style={{ border: `1px solid ${hairlineBorder}`, backgroundColor: rawCard, color: safeText }}
                              className="rounded-lg px-3.5 py-2.5 text-sm min-h-[44px]"
                            />
                            <input
                              type="tel"
                              value={quickWhatsapp}
                              onChange={(e) => setQuickWhatsapp(formatPhoneBrMask(e.target.value))}
                              placeholder="Seu WhatsApp (11) 99999-9999 *"
                              style={{ border: `1px solid ${hairlineBorder}`, backgroundColor: rawCard, color: safeText }}
                              className="rounded-lg px-3.5 py-2.5 text-sm min-h-[44px]"
                            />
                          </div>
                        )}

                        <div className="text-xs" style={{ color: safeMuted }}>
                          Agendando como{' '}
                          <strong style={{ color: safeText }}>
                            {customerProfile?.nome || quickNome || firebaseUser.email}
                          </strong>
                        </div>

                        <button
                          type="button"
                          disabled={bookingBusy || !selectedSlot || selectedServices.length === 0}
                          onClick={() => void handleConfirmBooking()}
                          style={{
                            backgroundColor: rawAccent,
                            color: onAccentColor,
                            opacity: bookingBusy || !selectedSlot || selectedServices.length === 0 ? 0.55 : 1,
                          }}
                          className={`w-full h-[52px] text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed ${primaryBtnClasses}`}
                        >
                          {bookingBusy ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Check className="w-4 h-4" />
                          )}
                          <span>{bookingBusy ? 'Confirmando...' : 'Confirmar agendamento'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Rodapé fixo da etapa Serviço com botão "Continuar" (52px, 100%) */}
            {!confirmedBooking && bookingStep === 0 && (
              <div
                style={{
                  backgroundColor: rawCard,
                  borderTop: `1px solid ${hairlineBorder}`,
                }}
                className="shrink-0 p-4 space-y-2.5"
              >
                <button
                  type="button"
                  disabled={selectedServices.length === 0}
                  onClick={() => advanceToStep(1)}
                  style={{
                    backgroundColor: rawAccent,
                    color: onAccentColor,
                    opacity: selectedServices.length === 0 ? 0.45 : 1,
                  }}
                  className={`w-full h-[52px] px-4 text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed ${primaryBtnClasses}`}
                >
                  <span>
                    {selectedServices.length === 0
                      ? 'Selecione pelo menos 1 serviço'
                      : `Continuar · ${totalDurationMin} min · ${formatCurrencyBrl(totalPrice)}`}
                  </span>
                  {selectedServices.length > 0 && <ArrowRight className="w-4 h-4 shrink-0" />}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL DE CONTA DO CLIENTE E MEUS AGENDAMENTOS */}
      {modalMode !== 'closed' && (
        <div
          className="fixed inset-0 z-[70] bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setModalMode('closed')}
        >
          <div
            className="bg-white text-slate-900 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-slate-900">
                {modalMode === 'login' && 'Entrar na minha conta'}
                {modalMode === 'register' && 'Criar conta de cliente'}
                {modalMode === 'reset' && 'Recuperar senha'}
                {modalMode === 'verify' && 'Confirme seu e-mail'}
                {modalMode === 'appointments' && 'Meus agendamentos'}
              </h2>
              <button
                type="button"
                onClick={() => setModalMode('closed')}
                className="p-2 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Fechar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                {authError}
              </div>
            )}

            {authFeedback && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
                {authFeedback}
              </div>
            )}

            {/* LOGIN */}
            {modalMode === 'login' && (
              <form onSubmit={(e) => void handleCustomerLogin(e)} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">E-mail</label>
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="voce@email.com"
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Senha</label>
                  <div className="relative">
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      placeholder="Sua senha"
                      className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 pr-10 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer"
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold min-h-[48px] cursor-pointer disabled:opacity-50"
                >
                  {authBusy ? 'Entrando...' : 'Entrar'}
                </button>

                <div className="flex items-center justify-between text-xs pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthError(null);
                      setModalMode('reset');
                    }}
                    className="text-slate-600 hover:text-slate-900 underline cursor-pointer"
                  >
                    Esqueci minha senha
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthError(null);
                      setModalMode('register');
                    }}
                    className="font-bold text-slate-900 underline cursor-pointer"
                  >
                    Criar conta
                  </button>
                </div>
              </form>
            )}

            {/* CADASTRO CLIENTE + LGPD */}
            {modalMode === 'register' && (
              <form onSubmit={(e) => void handleCustomerRegister(e)} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nome completo *</label>
                  <input
                    type="text"
                    required
                    value={regNome}
                    onChange={(e) => setRegNome(e.target.value)}
                    placeholder="Seu nome completo"
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">WhatsApp *</label>
                  <input
                    type="tel"
                    required
                    value={regWhatsapp}
                    onChange={(e) => setRegWhatsapp(formatPhoneBrMask(e.target.value))}
                    placeholder="(11) 99999-9999"
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">E-mail *</label>
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="voce@email.com"
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Senha (mínimo 8 caracteres) *
                  </label>
                  <div className="relative">
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 pr-10 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer"
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Confirmar senha *</label>
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={authConfirmPassword}
                    onChange={(e) => setAuthConfirmPassword(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={regLgpd}
                      onChange={(e) => setRegLgpd(e.target.checked)}
                      className="w-4 h-4 mt-0.5 rounded"
                    />
                    <span>
                      Concordo com o uso do meu nome, WhatsApp e e-mail apenas para gerenciar meus agendamentos conforme a LGPD.
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPrivacyPolicy((v) => !v)}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-800 underline cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{showPrivacyPolicy ? 'Ocultar política de privacidade' : 'Ler política de privacidade'}</span>
                  </button>
                  {showPrivacyPolicy && (
                    <div className="text-[11px] text-slate-600 leading-relaxed bg-white p-2.5 rounded-lg border border-slate-200">
                      <strong>Política de Privacidade ({agenda.nome}):</strong> Coletamos somente seu nome,
                      WhatsApp e e-mail para identificar suas reservas, enviar confirmações e permitir contato
                      direto do estabelecimento em caso de remarcação. Não compartilhamos seus dados com terceiros
                      e você pode excluir sua conta e anonimizar seus dados a qualquer momento em &ldquo;Meus
                      agendamentos&rdquo;. Contamos visitas de forma anônima para mostrar estatísticas ao dono do site.
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold min-h-[48px] cursor-pointer disabled:opacity-50"
                >
                  {authBusy ? 'Criando conta...' : 'Criar conta'}
                </button>

                <div className="text-center text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthError(null);
                      setModalMode('login');
                    }}
                    className="text-slate-700 font-semibold underline cursor-pointer"
                  >
                    Já tenho conta · Entrar
                  </button>
                </div>
              </form>
            )}

            {/* REDEFINIÇÃO DE SENHA */}
            {modalMode === 'reset' && (
              <form onSubmit={(e) => void handleCustomerReset(e)} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Seu e-mail</label>
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="voce@email.com"
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold min-h-[48px] cursor-pointer"
                >
                  {authBusy ? 'Enviando...' : 'Enviar e-mail de redefinição'}
                </button>
                <div className="text-center text-xs">
                  <button
                    type="button"
                    onClick={() => setModalMode('login')}
                    className="text-slate-700 underline cursor-pointer"
                  >
                    Voltar para entrar
                  </button>
                </div>
              </form>
            )}

            {/* VERIFICAÇÃO DE E-MAIL */}
            {modalMode === 'verify' && (
              <div className="space-y-4">
                <p className="text-sm text-slate-700">
                  Confirme seu e-mail para agendar. Enviamos um link de verificação para{' '}
                  <strong>{firebaseUser?.email || authEmail}</strong>.
                </p>
                <div className="flex flex-col gap-2.5">
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => void handleCheckCustomerVerified()}
                    className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold min-h-[48px] cursor-pointer"
                  >
                    {authBusy ? 'Verificando...' : 'Já confirmei'}
                  </button>
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => void handleResendCustomerVerification()}
                    className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    Reenviar e-mail de confirmação
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      void signOutFirebase();
                      setModalMode('login');
                    }}
                    className="text-xs text-slate-500 underline cursor-pointer pt-1"
                  >
                    Usar outro e-mail
                  </button>
                </div>
              </div>
            )}

            {/* MEUS AGENDAMENTOS */}
            {modalMode === 'appointments' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate">
                      {isExample
                        ? 'Visitante Exemplo'
                        : customerProfile?.nome || firebaseUser?.email}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {isExample ? 'Modo exemplo — nada é salvo' : firebaseUser?.email}
                    </div>
                  </div>
                  {!isExample && (
                    <button
                      type="button"
                      onClick={() => {
                        void signOutFirebase();
                        setModalMode('closed');
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 cursor-pointer shrink-0"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sair</span>
                    </button>
                  )}
                </div>

                {appointmentsError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                    {appointmentsError}
                  </div>
                )}

                {appointmentsMsg && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                    {appointmentsMsg}
                  </div>
                )}

                {loadingBookings ? (
                  <div className="py-8 text-center text-sm text-slate-500">Carregando agendamentos...</div>
                ) : customerBookings.length === 0 ? (
                  <div className="py-8 text-center text-sm text-slate-500 bg-slate-50 rounded-xl">
                    Você ainda não possui agendamentos neste estabelecimento.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {customerBookings.map((b) => {
                      const isFutureConfirmed = b.status === 'confirmado' && b.dataHoraMs > Date.now();
                      const canCancel = canCustomerCancelBooking(b.dataHoraMs, agenda.cancelamentoPrazoMin);
                      const isBusy = actionBusyId === b.id;

                      return (
                        <div
                          key={b.id}
                          className="p-4 rounded-xl border border-slate-200 space-y-2.5 bg-white"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="text-sm font-bold text-slate-900">
                              {formatDateBrShort(b.dataStr)} às {b.horaInicio}
                            </div>
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold">
                              {BOOKING_STATUS_LABEL[b.status]}
                            </span>
                          </div>

                          <div className="text-xs text-slate-600">
                            {b.servicos.map((s) => s.nome).join(', ')} · {b.profissionalNome} ·{' '}
                            <strong>{formatCurrencyBrl(b.total)}</strong>
                          </div>

                          {b.motivoCancelamento && (
                            <div className="text-xs text-red-700">Motivo: {b.motivoCancelamento}</div>
                          )}

                          {isFutureConfirmed && (
                            <div className="pt-1 flex flex-wrap items-center gap-2">
                              {canCancel ? (
                                <>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => void handleCustomerCancel(b, false)}
                                    className="px-3 py-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold cursor-pointer"
                                  >
                                    Cancelar
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => void handleCustomerCancel(b, true)}
                                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-800 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                                  >
                                    Remarcar
                                  </button>
                                </>
                              ) : (
                                <div className="w-full space-y-1.5">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <button
                                      type="button"
                                      disabled
                                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-100 text-slate-400 text-xs font-semibold cursor-not-allowed"
                                    >
                                      Cancelar
                                    </button>
                                    <span className="text-[11px] font-medium text-amber-700">
                                      Fora do prazo. Fale com o estabelecimento
                                    </span>
                                  </div>
                                  {agenda.whatsapp && (
                                    <a
                                      href={buildWhatsAppLink(
                                        agenda.whatsapp,
                                        `Olá, ${agenda.nome}! Preciso tratar sobre meu horário de ${formatDateBrShort(
                                          b.dataStr
                                        )} às ${b.horaInicio}.`
                                      )}
                                      target="_blank"
                                      rel="noreferrer"
                                      onClick={() => trackerRef.current?.trackWhatsAppClick()}
                                      className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 underline"
                                    >
                                      <MessageCircle className="w-3.5 h-3.5" />
                                      <span>Falar no WhatsApp</span>
                                    </a>
                                  )}
                                </div>
                              )}
                            </div>
                          )}

                          {agenda.reviewsEnabled && b.status === 'concluido' && !b.reviewed && (
                            <div className="pt-1">
                              {reviewOpenId === b.id ? (
                                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                                  <div className="flex items-center gap-1">
                                    {[1, 2, 3, 4, 5].map((n) => (
                                      <button
                                        key={n}
                                        type="button"
                                        onClick={() => setReviewStars(n)}
                                        className="p-1 text-amber-500 cursor-pointer"
                                      >
                                        <Star
                                          className="w-5 h-5"
                                          fill={n <= reviewStars ? 'currentColor' : 'none'}
                                        />
                                      </button>
                                    ))}
                                  </div>
                                  <textarea
                                    rows={2}
                                    value={reviewComment}
                                    onChange={(e) => setReviewComment(e.target.value)}
                                    placeholder="Conte como foi seu atendimento..."
                                    className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs bg-white"
                                  />
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      disabled={isBusy}
                                      onClick={() => void handleSendReview(b)}
                                      className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                                    >
                                      Enviar avaliação
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setReviewOpenId(null)}
                                      className="text-xs text-slate-500 cursor-pointer"
                                    >
                                      Cancelar
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setReviewOpenId(b.id);
                                    setReviewStars(5);
                                    setReviewComment('');
                                  }}
                                  className="inline-flex items-center gap-1 text-xs font-bold text-slate-800 underline cursor-pointer"
                                >
                                  <Star className="w-3.5 h-3.5 text-amber-500" />
                                  <span>Avaliar atendimento</span>
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Excluir conta (LGPD) — oculto em modo exemplo */}
                {!isExample && (
                  <div className="pt-3 border-t border-slate-100">
                    {confirmDeleteAccount ? (
                      <div className="p-3 rounded-xl bg-red-50 border border-red-200 space-y-2">
                        <p className="text-xs font-semibold text-red-800">
                          Tem certeza? Seus dados pessoais serão removidos e reservas antigas ficarão como
                          &ldquo;Conta excluída&rdquo;.
                        </p>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={deletingAccount}
                            onClick={() => void handleDeleteCustomerAccount()}
                            className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                          >
                            {deletingAccount ? 'Excluindo...' : 'Confirmar exclusão'}
                          </button>
                          <button
                            type="button"
                            disabled={deletingAccount}
                            onClick={() => setConfirmDeleteAccount(false)}
                            className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold cursor-pointer"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteAccount(true)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-800 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Excluir minha conta</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
