/**
 * /client/components/AdminPanel.tsx
 * Painel exclusivo do Administrador:
 * - Contadores no topo (e-mails liberados, sites publicados e contagem por tipo)
 * - Seção "E-mails liberados" (adicionar com observação, ativar/desativar, remover com confirmação na tela, enviar redefinição de senha)
 * - Seção "Sites criados" (paginação de 20 por página, filtro por dono e tipo, ações Abrir / Despublicar / Apagar com confirmação na tela)
 */
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  EyeOff,
  Globe,
  KeyRound,
  Loader2,
  MailCheck,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
} from 'lucide-react';
import type { DocumentData, QueryDocumentSnapshot } from 'firebase/firestore';
import { getBusinessTypeConfig } from '../../shared/agendamentoModels.ts';
import { ensureFreshVerifiedToken, parseReadableFirestoreError } from '../lib/firebase.ts';
import {
  addOrReactivateAllowedEmail,
  adminDeleteSite,
  adminUnpublishSite,
  getAdminCounters,
  listAllowedEmailsFromFirestore,
  listPublishedSitesPaginated,
  removeAllowedEmail,
  sendPasswordResetToAllowedEmail,
  toggleAllowedEmailActive,
  type AdminCounters,
  type AdminPublishedSiteRecord,
  type AllowedEmailRecord,
} from '../lib/firestoreAdmin.ts';
import {
  listAllAgendasPaginatedForAdmin,
  type AdminAgendaRecord,
} from '../lib/firestoreAgendas.ts';
import { useFirebaseAuth } from '../lib/FirebaseProvider.tsx';
import { getAdminVisitsBatch } from '../lib/siteAnalytics.ts';
import type { StoreType } from '../types.ts';
import { ConfigCheckPanel } from './ConfigCheckPanel.tsx';

const TYPE_LABELS: Record<StoreType, string> = {
  food: 'Cardápio',
  roupas: 'Loja de Roupas',
  joias: 'Joias',
  petshop: 'Pet Shop',
  cosmeticos: 'Cosméticos',
};

const EMPTY_COUNTERS: AdminCounters = {
  totalAllowedActive: 0,
  totalAllowedAll: 0,
  totalPublished: 0,
  byType: {
    food: 0,
    roupas: 0,
    joias: 0,
    petshop: 0,
    cosmeticos: 0,
  },
};

function formatDateBr(iso: string): string {
  try {
    return new Date(iso).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

export function AdminPanel() {
  const { firebaseUser, userEmail } = useFirebaseAuth();

  const [counters, setCounters] = useState<AdminCounters>(EMPTY_COUNTERS);
  const [allowedEmails, setAllowedEmails] = useState<AllowedEmailRecord[]>([]);
  const [loadingEmails, setLoadingEmails] = useState(true);

  const [newEmail, setNewEmail] = useState('');
  const [newNote, setNewNote] = useState('');
  const [addingEmail, setAddingEmail] = useState(false);
  const [busyEmailAction, setBusyEmailAction] = useState<string | null>(null);
  const [confirmRemoveEmail, setConfirmRemoveEmail] = useState<string | null>(null);

  // Sites publicados (paginados 20 por página)
  const [sites, setSites] = useState<AdminPublishedSiteRecord[]>([]);
  const [loadingSites, setLoadingSites] = useState(true);
  const [ownerFilterInput, setOwnerFilterInput] = useState('');
  const [appliedOwnerFilter, setAppliedOwnerFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState<StoreType | 'all'>('all');
  const [cursorStack, setCursorStack] = useState<Array<QueryDocumentSnapshot<DocumentData> | null>>([]);
  const [currentCursor, setCurrentCursor] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [nextCursor, setNextCursor] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMoreSites, setHasMoreSites] = useState(false);
  const [busySiteId, setBusySiteId] = useState<string | null>(null);
  const [confirmDeleteSiteId, setConfirmDeleteSiteId] = useState<string | null>(null);

  // Agendas criadas (paginadas 20 por página)
  const [agendas, setAgendas] = useState<AdminAgendaRecord[]>([]);
  const [loadingAgendas, setLoadingAgendas] = useState(true);
  const [totalAgendasCount, setTotalAgendasCount] = useState(0);
  const [agendaCursorStack, setAgendaCursorStack] = useState<
    Array<QueryDocumentSnapshot<DocumentData> | null>
  >([]);
  const [agendaCurrentCursor, setAgendaCurrentCursor] =
    useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [agendaNextCursor, setAgendaNextCursor] =
    useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMoreAgendas, setHasMoreAgendas] = useState(false);

  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Estatísticas agregadas (cache 5 min, sem onSnapshot)
  const [visits7dBySlug, setVisits7dBySlug] = useState<Record<string, number>>({});
  const [todayTotalWrites, setTodayTotalWrites] = useState(0);
  const [sitesSort, setSitesSort] = useState<'recent' | 'visits'>('recent');
  const [agendasSort, setAgendasSort] = useState<'recent' | 'visits'>('recent');
  const [adminTab, setAdminTab] = useState<'geral' | 'config'>('geral');

  const loadEmailsAndCounters = useCallback(async () => {
    setLoadingEmails(true);
    setErrorMsg(null);
    try {
      if (firebaseUser) {
        await ensureFreshVerifiedToken(firebaseUser);
      }
      const emailsList = await listAllowedEmailsFromFirestore();
      setAllowedEmails(emailsList);
      const stats = await getAdminCounters(emailsList);
      setCounters(stats);
    } catch (err) {
      setAllowedEmails([]);
      setCounters(EMPTY_COUNTERS);
      setErrorMsg(
        parseReadableFirestoreError(err, 'Sem permissão para listar e-mails. Verifique as regras.')
      );
    } finally {
      setLoadingEmails(false);
    }
  }, [firebaseUser]);

  const loadSitesPage = useCallback(
    async (
      cursor: QueryDocumentSnapshot<DocumentData> | null,
      ownerFilter: string,
      storeFilter: StoreType | 'all'
    ) => {
      setLoadingSites(true);
      try {
        if (firebaseUser) {
          await ensureFreshVerifiedToken(firebaseUser);
        }
        const res = await listPublishedSitesPaginated({
          pageSize: 20,
          cursor,
          ownerEmailFilter: ownerFilter,
          storeTypeFilter: storeFilter,
        });
        setSites(res.items);
        setNextCursor(res.lastCursor);
        setHasMoreSites(res.hasMore);
      } catch (err) {
        setSites([]);
        setHasMoreSites(false);
        setErrorMsg((prev) =>
          prev || parseReadableFirestoreError(err, 'Sem permissão para listar os sites criados. Verifique as regras.')
        );
      } finally {
        setLoadingSites(false);
      }
    },
    [firebaseUser]
  );

  const loadAgendasPage = useCallback(
    async (cursor: QueryDocumentSnapshot<DocumentData> | null) => {
      setLoadingAgendas(true);
      try {
        if (firebaseUser) {
          await ensureFreshVerifiedToken(firebaseUser);
        }
        const res = await listAllAgendasPaginatedForAdmin({
          pageSize: 20,
          cursor,
        });
        setAgendas(res.items);
        setAgendaNextCursor(res.lastCursor);
        setHasMoreAgendas(res.hasMore);
        setTotalAgendasCount(res.totalAgendasCount);
      } catch (err) {
        setAgendas([]);
        setTotalAgendasCount(0);
        setHasMoreAgendas(false);
        setErrorMsg((prev) =>
          prev || parseReadableFirestoreError(err, 'Sem permissão para listar as agendas. Verifique as regras.')
        );
      } finally {
        setLoadingAgendas(false);
      }
    },
    [firebaseUser]
  );

  const loadVisitsForCurrentLists = useCallback(
    async (siteSlugs: string[], agendaSlugs: string[], forceRefresh = false) => {
      const allSlugs = [...siteSlugs, ...agendaSlugs];
      if (allSlugs.length === 0) {
        setVisits7dBySlug({});
        setTodayTotalWrites(0);
        return;
      }
      try {
        const res = await getAdminVisitsBatch(allSlugs, forceRefresh);
        setVisits7dBySlug(res.last7dBySlug);
        setTodayTotalWrites(res.todayTotal);
      } catch {
        // Falha silenciosa para não bloquear a gestão de sites
      }
    },
    []
  );

  useEffect(() => {
    void loadEmailsAndCounters();
  }, [loadEmailsAndCounters]);

  useEffect(() => {
    void loadSitesPage(currentCursor, appliedOwnerFilter, typeFilter);
  }, [currentCursor, appliedOwnerFilter, typeFilter, loadSitesPage]);

  useEffect(() => {
    void loadAgendasPage(agendaCurrentCursor);
  }, [agendaCurrentCursor, loadAgendasPage]);

  useEffect(() => {
    if (loadingSites || loadingAgendas) return;
    void loadVisitsForCurrentLists(
      sites.map((s) => s.slug),
      agendas.map((a) => a.slug),
      false
    );
  }, [loadingSites, loadingAgendas, sites, agendas, loadVisitsForCurrentLists]);

  const sortedSites = useMemo(() => {
    if (sitesSort === 'recent') return sites;
    return [...sites].sort(
      (a, b) => (visits7dBySlug[b.slug] ?? 0) - (visits7dBySlug[a.slug] ?? 0)
    );
  }, [sites, sitesSort, visits7dBySlug]);

  const sortedAgendas = useMemo(() => {
    if (agendasSort === 'recent') return agendas;
    return [...agendas].sort(
      (a, b) => (visits7dBySlug[b.slug] ?? 0) - (visits7dBySlug[a.slug] ?? 0)
    );
  }, [agendas, agendasSort, visits7dBySlug]);

  async function handleAddEmail(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setFeedbackMsg(null);
    if (!newEmail.trim()) {
      setErrorMsg('Informe o e-mail que deseja liberar.');
      return;
    }
    setAddingEmail(true);
    try {
      await addOrReactivateAllowedEmail({
        email: newEmail,
        note: newNote,
        adminEmail: userEmail,
      });
      setNewEmail('');
      setNewNote('');
      setFeedbackMsg('E-mail liberado com sucesso.');
      await loadEmailsAndCounters();
    } catch (err) {
      setErrorMsg(parseReadableFirestoreError(err, 'Não foi possível adicionar o e-mail.'));
    } finally {
      setAddingEmail(false);
    }
  }

  async function handleToggleActive(record: AllowedEmailRecord) {
    setErrorMsg(null);
    setFeedbackMsg(null);
    setBusyEmailAction(record.email);
    try {
      await toggleAllowedEmailActive(record.email, !record.active);
      setFeedbackMsg(
        record.active
          ? `Acesso desativado para ${record.email}.`
          : `Acesso reativado para ${record.email}.`
      );
      await loadEmailsAndCounters();
    } catch (err) {
      setErrorMsg(parseReadableFirestoreError(err, 'Não foi possível alterar o status do e-mail.'));
    } finally {
      setBusyEmailAction(null);
    }
  }

  async function handleRemoveEmail(email: string) {
    setErrorMsg(null);
    setFeedbackMsg(null);
    setBusyEmailAction(email);
    try {
      await removeAllowedEmail(email);
      setConfirmRemoveEmail(null);
      setFeedbackMsg(`E-mail ${email} removido da lista de acesso.`);
      await loadEmailsAndCounters();
    } catch (err) {
      setErrorMsg(parseReadableFirestoreError(err, 'Não foi possível remover o e-mail.'));
    } finally {
      setBusyEmailAction(null);
    }
  }

  async function handleResetUserPassword(email: string) {
    setErrorMsg(null);
    setFeedbackMsg(null);
    setBusyEmailAction(email);
    try {
      await sendPasswordResetToAllowedEmail(email);
      setFeedbackMsg(`E-mail oficial de redefinição de senha enviado para ${email}.`);
    } catch (err) {
      setErrorMsg(parseReadableFirestoreError(err, 'Não foi possível enviar o e-mail de redefinição.'));
    } finally {
      setBusyEmailAction(null);
    }
  }

  function handleApplySiteFilters(e: FormEvent) {
    e.preventDefault();
    setCursorStack([]);
    setCurrentCursor(null);
    setAppliedOwnerFilter(ownerFilterInput.trim().toLowerCase());
  }

  function handleChangeTypeFilter(next: StoreType | 'all') {
    setCursorStack([]);
    setCurrentCursor(null);
    setTypeFilter(next);
  }

  function handleNextPage() {
    if (!hasMoreSites || !nextCursor) return;
    setCursorStack((prev) => [...prev, currentCursor]);
    setCurrentCursor(nextCursor);
  }

  function handlePrevPage() {
    if (cursorStack.length === 0) return;
    const prevStack = [...cursorStack];
    const prevCursor = prevStack.pop() ?? null;
    setCursorStack(prevStack);
    setCurrentCursor(prevCursor);
  }

  function handleNextAgendasPage() {
    if (!hasMoreAgendas || !agendaNextCursor) return;
    setAgendaCursorStack((prev) => [...prev, agendaCurrentCursor]);
    setAgendaCurrentCursor(agendaNextCursor);
  }

  function handlePrevAgendasPage() {
    if (agendaCursorStack.length === 0) return;
    const prevStack = [...agendaCursorStack];
    const prevCursor = prevStack.pop() ?? null;
    setAgendaCursorStack(prevStack);
    setAgendaCurrentCursor(prevCursor);
  }

  async function handleUnpublishSite(site: AdminPublishedSiteRecord) {
    setErrorMsg(null);
    setFeedbackMsg(null);
    setBusySiteId(site.menuId);
    try {
      await adminUnpublishSite(site.menuId, site.slug);
      setFeedbackMsg(`Site "${site.nomeRestaurante}" despublicado.`);
      await Promise.all([
        loadEmailsAndCounters(),
        loadSitesPage(currentCursor, appliedOwnerFilter, typeFilter),
      ]);
    } catch (err) {
      setErrorMsg(parseReadableFirestoreError(err, 'Não foi possível despublicar o site.'));
    } finally {
      setBusySiteId(null);
    }
  }

  async function handleDeleteSite(site: AdminPublishedSiteRecord) {
    setErrorMsg(null);
    setFeedbackMsg(null);
    setBusySiteId(site.menuId);
    try {
      await adminDeleteSite(site.menuId, site.slug);
      setConfirmDeleteSiteId(null);
      setFeedbackMsg(`Site "${site.nomeRestaurante}" apagado permanentemente.`);
      await Promise.all([
        loadEmailsAndCounters(),
        loadSitesPage(currentCursor, appliedOwnerFilter, typeFilter),
      ]);
    } catch (err) {
      setErrorMsg(parseReadableFirestoreError(err, 'Não foi possível apagar o site.'));
    } finally {
      setBusySiteId(null);
    }
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
            <ShieldCheck className="w-4 h-4 text-slate-900" />
            <span>Administração</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Painel Admin · sites.com
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Controle de e-mails liberados e moderação global dos sites publicados.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setAdminTab('geral')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              adminTab === 'geral'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white hover:bg-slate-50 text-slate-800'
            }`}
          >
            Painel
          </button>
          <button
            type="button"
            onClick={() => setAdminTab('config')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              adminTab === 'config'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white hover:bg-slate-50 text-slate-800'
            }`}
          >
            Verificar configuração
          </button>
          {adminTab === 'geral' && (
            <button
              type="button"
              onClick={() => {
                void loadEmailsAndCounters();
                void loadSitesPage(currentCursor, appliedOwnerFilter, typeFilter);
                void loadAgendasPage(agendaCurrentCursor);
                void loadVisitsForCurrentLists(
                  sites.map((s) => s.slug),
                  agendas.map((a) => a.slug),
                  true
                );
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Atualizar painel</span>
            </button>
          )}
        </div>
      </div>

      {adminTab === 'config' ? (
        <ConfigCheckPanel />
      ) : (
        <>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {feedbackMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {/* Alerta de cota diária (> 15.000 escritas estimadas hoje) */}
      {todayTotalWrites > 15000 && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-sm flex items-start gap-2.5">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong className="font-bold">Atenção à cota diária:</strong>{' '}
            As visitas de hoje ultrapassaram <strong>15.000 escritas estimadas</strong> (
            {todayTotalWrites.toLocaleString('pt-BR')}). Monitore o uso do plano gratuito do Firestore.
          </div>
        </div>
      )}

      {/* Contadores no topo */}
      <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-9 gap-3">
        <div className="bg-white border border-slate-200 rounded-xl p-4 col-span-1">
          <div className="text-xs font-medium text-slate-500">E-mails ativos</div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {counters.totalAllowedActive}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            {counters.totalAllowedAll} cadastrados
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 col-span-1">
          <div className="text-xs font-medium text-slate-500">Sites publicados</div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {counters.totalPublished}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">Total ativo</div>
        </div>

        {(Object.keys(TYPE_LABELS) as StoreType[]).map((st) => (
          <div key={st} className="bg-white border border-slate-200 rounded-xl p-4 col-span-1">
            <div className="text-xs font-medium text-slate-500 truncate">{TYPE_LABELS[st]}</div>
            <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
              {counters.byType[st] ?? 0}
            </div>
          </div>
        ))}

        <div className="bg-white border border-slate-200 rounded-xl p-4 col-span-1">
          <div className="text-xs font-medium text-slate-500 truncate">Agendas</div>
          <div className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {totalAgendasCount}
          </div>
        </div>

        <div
          className={`rounded-xl p-4 col-span-2 md:col-span-1 border ${
            todayTotalWrites > 15000
              ? 'bg-amber-50 border-amber-300'
              : 'bg-white border-slate-200'
          }`}
        >
          <div className="text-xs font-medium text-slate-500 truncate">Escritas hoje</div>
          <div
            className={`text-2xl font-bold tabular-nums mt-1 ${
              todayTotalWrites > 15000 ? 'text-amber-800' : 'text-slate-900'
            }`}
          >
            {todayTotalWrites.toLocaleString('pt-BR')}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">Estimativa</div>
        </div>
      </section>

      {/* Seção 1: E-mails liberados */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <MailCheck className="w-5 h-5 text-slate-700" />
              <span>E-mails liberados</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Apenas e-mails com status ativo (além do administrador) conseguem criar conta e entrar no painel.
            </p>
          </div>
        </div>

        <form onSubmit={(e) => void handleAddEmail(e)} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5">
            <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="admin-add-email">
              E-mail para liberar
            </label>
            <input
              id="admin-add-email"
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="cliente@empresa.com"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div className="md:col-span-5">
            <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="admin-add-note">
              Observação (opcional)
            </label>
            <input
              id="admin-add-note"
              type="text"
              maxLength={300}
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Ex.: Restaurante Bela Vista · Plano Mensal"
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div className="md:col-span-2 flex items-end">
            <button
              type="submit"
              disabled={addingEmail}
              className="w-full py-2 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {addingEmail ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              <span>Adicionar</span>
            </button>
          </div>
        </form>

        {loadingEmails ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-14 rounded-xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : allowedEmails.length === 0 ? (
          <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center text-sm text-slate-600">
            Nenhum e-mail liberado cadastrado ainda. Use o formulário acima para liberar o primeiro acesso.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
            {allowedEmails.map((rec) => {
              const isBusy = busyEmailAction === rec.email;
              const confirmingRemove = confirmRemoveEmail === rec.email;

              return (
                <div
                  key={rec.email}
                  className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900 break-all">{rec.email}</span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                          rec.active
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        {rec.active ? 'Ativo' : 'Inativo'}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600">
                      {rec.note ? <span>{rec.note} · </span> : null}
                      <span className="text-slate-400">
                        Adicionado em {formatDateBr(rec.createdAtIso)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleToggleActive(rec)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer disabled:opacity-50 ${
                        rec.active
                          ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      }`}
                    >
                      {rec.active ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                      <span>{rec.active ? 'Desativar' : 'Ativar'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleResetUserPassword(rec.email)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 cursor-pointer disabled:opacity-50"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Enviar e-mail para redefinir senha</span>
                    </button>

                    {confirmingRemove ? (
                      <div className="inline-flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-lg px-2 py-1">
                        <span className="text-[11px] font-semibold text-red-800">Remover?</span>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleRemoveEmail(rec.email)}
                          className="px-2 py-1 rounded bg-red-600 hover:bg-red-700 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          Sim
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setConfirmRemoveEmail(null)}
                          className="px-2 py-1 rounded bg-white border border-slate-200 text-slate-700 text-[11px] font-semibold cursor-pointer"
                        >
                          Não
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setConfirmRemoveEmail(rec.email)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-red-200 bg-white hover:bg-red-50 text-red-700 cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remover</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Seção 2: Sites criados (publicados) */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Globe className="w-5 h-5 text-slate-700" />
              <span>Sites criados (Publicados)</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Listagem paginada de 20 sites por página com filtros por e-mail do dono e tipo de negócio.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <form onSubmit={handleApplySiteFilters} className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={ownerFilterInput}
                  onChange={(e) => setOwnerFilterInput(e.target.value)}
                  placeholder="Filtrar por e-mail do dono..."
                  className="border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-900 w-56"
                />
              </div>
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
              >
                Filtrar
              </button>
              {appliedOwnerFilter && (
                <button
                  type="button"
                  onClick={() => {
                    setOwnerFilterInput('');
                    setAppliedOwnerFilter('');
                    setCursorStack([]);
                    setCurrentCursor(null);
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Limpar
                </button>
              )}
            </form>

            <select
              value={typeFilter}
              onChange={(e) => handleChangeTypeFilter(e.target.value as StoreType | 'all')}
              aria-label="Filtrar por tipo de site"
              className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-800 bg-white"
            >
              <option value="all">Todos os tipos</option>
              <option value="food">Cardápio</option>
              <option value="roupas">Loja de Roupas</option>
              <option value="joias">Joias</option>
              <option value="petshop">Pet Shop</option>
              <option value="cosmeticos">Cosméticos</option>
            </select>

            <select
              value={sitesSort}
              onChange={(e) => setSitesSort(e.target.value as 'recent' | 'visits')}
              aria-label="Ordenar sites"
              className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-800 bg-white"
            >
              <option value="recent">Mais recentes</option>
              <option value="visits">Mais visitas (7 dias)</option>
            </select>
          </div>
        </div>

        {loadingSites ? (
          <div className="space-y-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-16 rounded-xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : sites.length === 0 ? (
          <div className="p-8 rounded-xl bg-slate-50 border border-slate-200 text-center text-sm text-slate-600">
            Nenhum site publicado encontrado para os filtros selecionados.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
            {sortedSites.map((site) => {
              const isBusy = busySiteId === site.menuId;
              const confirmingDelete = confirmDeleteSiteId === site.menuId;
              const siteVisits7d = visits7dBySlug[site.slug] ?? 0;

              return (
                <div
                  key={site.menuId}
                  className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900 truncate">
                        {site.nomeRestaurante}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold">
                        {TYPE_LABELS[site.storeType]}
                      </span>
                      <a
                        href={`/m/${site.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-mono text-slate-600 underline hover:text-slate-900"
                      >
                        /m/{site.slug}
                      </a>
                    </div>
                    <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span>Dono: {site.ownerEmail || site.ownerId}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-slate-700 tabular-nums">
                        {siteVisits7d} {siteVisits7d === 1 ? 'visita (7d)' : 'visitas (7d)'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Atualizado em {formatDateBr(site.updatedAtIso)}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                      href={`/m/${site.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                    >
                      <span>Abrir</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleUnpublishSite(site)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 cursor-pointer disabled:opacity-50"
                    >
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Despublicar</span>
                    </button>

                    {confirmingDelete ? (
                      <div className="inline-flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-lg px-2 py-1">
                        <span className="text-[11px] font-semibold text-red-800">Apagar site?</span>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleDeleteSite(site)}
                          className="px-2 py-1 rounded bg-red-600 hover:bg-red-700 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          Sim
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setConfirmDeleteSiteId(null)}
                          className="px-2 py-1 rounded bg-white border border-slate-200 text-slate-700 text-[11px] font-semibold cursor-pointer"
                        >
                          Não
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setConfirmDeleteSiteId(site.menuId)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-red-200 bg-white hover:bg-red-50 text-red-700 cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Apagar</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Paginação (20 por página) */}
        <div className="flex items-center justify-between pt-2">
          <div className="text-xs text-slate-500">
            Página {cursorStack.length + 1} · {sites.length} {sites.length === 1 ? 'site exibido' : 'sites exibidos'}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={cursorStack.length === 0 || loadingSites}
              onClick={handlePrevPage}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Anterior</span>
            </button>
            <button
              type="button"
              disabled={!hasMoreSites || loadingSites}
              onClick={handleNextPage}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span>Próxima</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Seção 3: Agendas criadas (paginação de 20 por página) */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-slate-700" />
              <span>Agendas criadas</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Listagem global paginada de 20 agendas por página com total de reservas por estabelecimento.
            </p>
          </div>

          <select
            value={agendasSort}
            onChange={(e) => setAgendasSort(e.target.value as 'recent' | 'visits')}
            aria-label="Ordenar agendas"
            className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-800 bg-white self-start sm:self-auto"
          >
            <option value="recent">Mais recentes</option>
            <option value="visits">Mais visitas (7 dias)</option>
          </select>
        </div>

        {loadingAgendas ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 rounded-xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : agendas.length === 0 ? (
          <div className="p-8 rounded-xl bg-slate-50 border border-slate-200 text-center text-sm text-slate-600">
            Nenhuma agenda criada ainda.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
            {sortedAgendas.map((ag) => {
              const bCfg = getBusinessTypeConfig(ag.businessType);
              const agendaVisits7d = visits7dBySlug[ag.slug] ?? 0;
              return (
                <div
                  key={ag.slug}
                  className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900 truncate">{ag.nome}</span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold">
                        {bCfg.label}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                          ag.publicado
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {ag.publicado ? 'Publicada' : 'Rascunho'}
                      </span>
                      <a
                        href={`/a/${ag.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-mono text-slate-600 underline hover:text-slate-900"
                      >
                        /a/{ag.slug}
                      </a>
                    </div>
                    <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span>Dono: {ag.ownerEmail || ag.ownerId}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-slate-700 tabular-nums">
                        {agendaVisits7d} {agendaVisits7d === 1 ? 'visita (7d)' : 'visitas (7d)'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-slate-700">
                        {ag.totalBookings} {ag.totalBookings === 1 ? 'reserva' : 'reservas'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Atualizada em {formatDateBr(ag.updatedAtIso)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {ag.publicado && (
                      <a
                        href={`/a/${ag.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                      >
                        <span>Abrir</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          <div className="text-xs text-slate-500">
            Página {agendaCursorStack.length + 1} · {agendas.length}{' '}
            {agendas.length === 1 ? 'agenda exibida' : 'agendas exibidas'}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={agendaCursorStack.length === 0 || loadingAgendas}
              onClick={handlePrevAgendasPage}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Anterior</span>
            </button>
            <button
              type="button"
              disabled={!hasMoreAgendas || loadingAgendas}
              onClick={handleNextAgendasPage}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span>Próxima</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>
        </>
      )}
    </div>
  );
}
