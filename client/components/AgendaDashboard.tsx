/**
 * /client/components/AgendaDashboard.tsx
 * Painel inicial da aba "Agendamentos" listando exclusivamente as agendas do dono logado,
 * com botão "Nova Agenda", acesso direto para gerenciar horários/reservas e link /a/:slug.
 */
import { useEffect, useState } from 'react';
import { CalendarDays, ExternalLink, Eye, Loader2, Plus, Settings2, Shuffle, Star, Trash2 } from 'lucide-react';
import { AgendaThemeIcon } from '../../shared/agendamentoIcons.tsx';
import {
  formatAgendaRatingLabel,
  getAgendaVisualModel,
  getBusinessTypeConfig,
  type AgendaDoc,
  type AgendaRatingSummary,
} from '../../shared/agendamentoModels.ts';
import { getAgendaExampleLabel } from '../../shared/exampleSites.ts';
import { deleteAgendaInFirestore, getAgendaRatingSummaryCached } from '../lib/firestoreAgendas.ts';

interface AgendaDashboardProps {
  agendas: AgendaDoc[];
  loading: boolean;
  exampleAgenda: AgendaDoc;
  onViewExample: (agenda: AgendaDoc) => void;
  onDrawAnotherExample: () => void;
  onCreateNew: () => void;
  onOpenManage: (agenda: AgendaDoc) => void;
  onRefresh: () => void;
}

export function AgendaDashboard({
  agendas,
  loading,
  exampleAgenda,
  onViewExample,
  onDrawAnotherExample,
  onCreateNew,
  onOpenManage,
  onRefresh,
}: AgendaDashboardProps) {
  const [confirmDeleteSlug, setConfirmDeleteSlug] = useState<string | null>(null);
  const [deletingSlug, setDeletingSlug] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [summariesBySlug, setSummariesBySlug] = useState<Record<string, AgendaRatingSummary>>({});
  const exampleVisual = getAgendaVisualModel(exampleAgenda.visualModel);
  const exampleBusiness = getBusinessTypeConfig(exampleAgenda.businessType);
  const exampleLabel = getAgendaExampleLabel(exampleAgenda);

  useEffect(() => {
    let cancelled = false;
    const targets = agendas.filter((a) => a.reviewsEnabled && a.slug);
    if (targets.length === 0) return;

    void Promise.all(
      targets.map(async (a) => ({
        slug: a.slug,
        summary: await getAgendaRatingSummaryCached(a.slug),
      }))
    ).then((entries) => {
      if (cancelled) return;
      setSummariesBySlug((prev) => {
        const next = { ...prev };
        for (const entry of entries) {
          next[entry.slug] = entry.summary;
        }
        return next;
      });
    });

    return () => {
      cancelled = true;
    };
  }, [agendas]);

  async function handleDelete(slug: string) {
    setDeletingSlug(slug);
    setErrorMsg(null);
    try {
      await deleteAgendaInFirestore(slug);
      setConfirmDeleteSlug(null);
      onRefresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Não foi possível excluir a agenda.');
    } finally {
      setDeletingSlug(null);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
            <CalendarDays className="w-4 h-4 text-slate-900" />
            <span>Agendamentos</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Minhas Agendas</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Crie sua página de horários online, gerencie atendimentos e acompanhe reservas em tempo real.
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Nova Agenda</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
          {errorMsg}
        </div>
      )}

      {/* Cartão fixo "Site de exemplo" (não salvo no Firestore) */}
      <article className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <img
            src={exampleAgenda.heroImage || exampleBusiness.defaultHeroImage}
            alt={exampleAgenda.nome}
            className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-200"
          />
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: exampleVisual.colors.accent }}
              />
              <span className="font-semibold text-slate-700">Site de exemplo</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{exampleLabel}</span>
            </div>
            <h2 className="text-base font-bold text-slate-900 truncate">{exampleAgenda.nome}</h2>
            <p className="text-xs text-slate-600 truncate">
              {exampleAgenda.servicos.length} serviços · {exampleAgenda.profissionais.length} profissionais · simulação sem login
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onViewExample(exampleAgenda)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Ver exemplo</span>
          </button>

          <button
            type="button"
            onClick={onDrawAnotherExample}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Sortear outro</span>
          </button>
        </div>
      </article>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-52 rounded-2xl bg-slate-200/70 animate-pulse" />
          ))}
        </div>
      ) : agendas.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 text-slate-800 flex items-center justify-center">
            <AgendaThemeIcon icon="tesoura" size={28} />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h2 className="text-lg font-bold text-slate-900">Nenhuma agenda criada ainda</h2>
            <p className="text-sm text-slate-600">
              Configure seus serviços, profissionais e horários de funcionamento para receber agendamentos em{' '}
              <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">/a/seu-negocio</code>.
            </p>
          </div>
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Criar primeira agenda</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {agendas.map((agenda) => {
            const bCfg = getBusinessTypeConfig(agenda.businessType);
            const vCfg = getAgendaVisualModel(agenda.visualModel);
            const isDeleting = deletingSlug === agenda.slug;
            const confirming = confirmDeleteSlug === agenda.slug;
            const accent = agenda.theme?.accent || vCfg.colors.accent;
            const bg = agenda.theme?.bg || vCfg.colors.bg;

            return (
              <article
                key={agenda.slug}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
              >
                <div className="relative h-32 bg-slate-900 overflow-hidden">
                  <img
                    src={agenda.heroImage || bCfg.defaultHeroImage}
                    alt={agenda.nome}
                    className="w-full h-full object-cover opacity-85"
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background: 'linear-gradient(to top, rgba(15,23,42,0.85), rgba(15,23,42,0.15))',
                    }}
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span
                      className="px-2.5 py-1 rounded-md text-[11px] font-bold"
                      style={{
                        backgroundColor: bg,
                        color: accent,
                        border: `1px solid ${accent}`,
                      }}
                    >
                      {bCfg.label}
                    </span>
                    <span
                      className={`px-2 py-1 rounded-md text-[11px] font-semibold ${
                        agenda.publicado
                          ? 'bg-emerald-500/90 text-white'
                          : 'bg-slate-700/90 text-slate-100'
                      }`}
                    >
                      {agenda.publicado ? 'Publicada' : 'Rascunho'}
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <h2 className="text-base font-bold truncate">{agenda.nome}</h2>
                    <p className="text-xs text-slate-200 truncate">
                      {vCfg.name} · {agenda.servicos.length} serviço(s) · {agenda.profissionais.length} profissional(is)
                    </p>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1 text-xs text-slate-600">
                    <div className="truncate font-mono text-[11px] text-slate-500">/a/{agenda.slug}</div>
                    {agenda.endereco && <div className="truncate">{agenda.endereco}</div>}
                    <div>
                      Horários de {agenda.slotMinutos} min · cancelamento até{' '}
                      {Math.round(agenda.cancelamentoPrazoMin / 60)}h antes
                    </div>
                    {agenda.reviewsEnabled && (() => {
                      const rating = formatAgendaRatingLabel(summariesBySlug[agenda.slug]);
                      return (
                        <div className="inline-flex items-center gap-1 pt-0.5 text-xs font-semibold text-slate-800">
                          <Star
                            className="w-3.5 h-3.5 text-amber-500"
                            fill={rating.hasRatings ? 'currentColor' : 'none'}
                          />
                          <span>{rating.label}</span>
                        </div>
                      );
                    })()}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => onOpenManage(agenda)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Settings2 className="w-3.5 h-3.5" />
                      <span>Gerenciar agenda</span>
                    </button>

                    {agenda.publicado && (
                      <a
                        href={`/a/${agenda.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Abrir ${agenda.nome}`}
                        className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Abrir</span>
                      </a>
                    )}

                    {confirming ? (
                      <div className="w-full flex items-center justify-between gap-2 bg-red-50 border border-red-200 rounded-xl px-3 py-2 mt-1">
                        <span className="text-[11px] font-semibold text-red-800">Excluir agenda?</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => void handleDelete(agenda.slug)}
                            className="px-2.5 py-1 rounded bg-red-600 text-white text-[11px] font-semibold cursor-pointer"
                          >
                            {isDeleting ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Sim'}
                          </button>
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => setConfirmDeleteSlug(null)}
                            className="px-2.5 py-1 rounded bg-white border border-slate-200 text-slate-700 text-[11px] font-semibold cursor-pointer"
                          >
                            Não
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteSlug(agenda.slug)}
                        aria-label={`Excluir ${agenda.nome}`}
                        className="p-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
