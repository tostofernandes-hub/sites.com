/**
 * /client/components/AgendaReviewsModerationTab.tsx
 * Aba de moderação de avaliações do módulo Agendamentos (dono/admin).
 * - Lista todas as avaliações da agenda (sem onSnapshot)
 * - Botão "Apagar" com confirmação na própria página (sem window.confirm)
 * - Botão "Recalcular avaliações" para manter /agendas/{slug}/resumo/geral sincronizado
 */
import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Loader2, RefreshCw, Star, Trash2 } from 'lucide-react';
import {
  formatAgendaRatingLabel,
  type AgendaRatingSummary,
  type AgendaReview,
} from '../../shared/agendamentoModels.ts';
import { deriveMutedColor, ensureReadableText, hexToRgba, isLightColor } from '../../shared/themeColors.ts';
import {
  deleteAgendaReviewAndRecalculate,
  getAgendaRatingSummaryCached,
  listAllAgendaReviewsForOwner,
  recalculateAgendaRatingSummary,
} from '../lib/firestoreAgendas.ts';

interface AgendaReviewsModerationTabProps {
  slug: string;
  reviewsEnabled: boolean;
  accentColor: string;
  bgColor: string;
  cardColor: string;
  textColor: string;
}

function formatDateBrFromIso(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function AgendaReviewsModerationTab({
  slug,
  reviewsEnabled,
  accentColor,
  bgColor,
  cardColor,
  textColor,
}: AgendaReviewsModerationTabProps) {
  const isLight = isLightColor(cardColor);
  const safeText = ensureReadableText(textColor, cardColor);
  const safeMuted = deriveMutedColor(safeText, bgColor, cardColor);
  const safeAccentText = ensureReadableText(accentColor, cardColor);
  const hairlineBorder = hexToRgba(safeText, isLight ? 0.14 : 0.18);

  const [reviews, setReviews] = useState<AgendaReview[]>([]);
  const [summary, setSummary] = useState<AgendaRatingSummary>({
    soma: 0,
    contagem: 0,
    hasSummaryDoc: false,
  });
  const [loading, setLoading] = useState(true);
  const [recalculating, setRecalculating] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadAll = useCallback(
    async (forceSummary = false) => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const [revList, sumDoc] = await Promise.all([
          listAllAgendaReviewsForOwner(slug),
          getAgendaRatingSummaryCached(slug, forceSummary),
        ]);
        setReviews(revList);
        setSummary(sumDoc);
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : 'Não foi possível carregar as avaliações.'
        );
      } finally {
        setLoading(false);
      }
    },
    [slug]
  );

  useEffect(() => {
    void loadAll(false);
  }, [loadAll]);

  async function handleRecalculate() {
    setRecalculating(true);
    setErrorMsg(null);
    setFeedback(null);
    try {
      const next = await recalculateAgendaRatingSummary(slug);
      setSummary(next);
      setFeedback('Resumo de avaliações recalculado com sucesso.');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível recalcular as avaliações.'
      );
    } finally {
      setRecalculating(false);
    }
  }

  async function handleDelete(reviewId: string) {
    setDeletingId(reviewId);
    setErrorMsg(null);
    setFeedback(null);
    try {
      const nextSummary = await deleteAgendaReviewAndRecalculate(slug, reviewId);
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      setSummary(nextSummary);
      setConfirmDeleteId(null);
      setFeedback('Avaliação apagada e média atualizada.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Não foi possível apagar a avaliação.');
    } finally {
      setDeletingId(null);
    }
  }

  const ratingInfo = formatAgendaRatingLabel(summary);

  return (
    <div className="space-y-5">
      <div
        style={{ backgroundColor: cardColor, border: `1px solid ${hairlineBorder}` }}
        className="rounded-xl p-5 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold" style={{ color: safeText }}>
              Avaliações dos clientes
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-sm" style={{ color: safeMuted }}>
              <span className="inline-flex items-center gap-1 font-semibold" style={{ color: safeAccentText }}>
                <Star
                  className="w-4 h-4"
                  fill={ratingInfo.hasRatings ? 'currentColor' : 'none'}
                />
                <span>{ratingInfo.label}</span>
              </span>
              {!reviewsEnabled && (
                <span className="text-xs px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold">
                  Avaliações desativadas na agenda pública
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={loading || recalculating}
              onClick={() => void loadAll(true)}
              style={{
                backgroundColor: bgColor,
                color: safeText,
                border: `1px solid ${hairlineBorder}`,
              }}
              className="inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Atualizar</span>
            </button>

            <button
              type="button"
              disabled={loading || recalculating}
              onClick={() => void handleRecalculate()}
              style={{
                backgroundColor: accentColor,
                color: isLightColor(accentColor) ? '#0f172a' : '#ffffff',
              }}
              className="inline-flex items-center gap-1.5 px-4 min-h-[40px] rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              {recalculating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              <span>Recalcular avaliações</span>
            </button>
          </div>
        </div>

        {!loading && !summary.hasSummaryDoc && reviews.length > 0 && (
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
            <span>
              Esta agenda ainda não possui o documento de resumo atualizado. Clique em{' '}
              <strong>Recalcular avaliações</strong> para sincronizar a média exibida no topo e nos cartões.
            </span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-semibold text-red-800">
            {errorMsg}
          </div>
        )}

        {feedback && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {loading ? (
          <div className="py-10 flex items-center justify-center gap-2 text-sm" style={{ color: safeMuted }}>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Carregando avaliações...</span>
          </div>
        ) : reviews.length === 0 ? (
          <div
            className="py-10 text-center rounded-lg border border-dashed text-sm"
            style={{ borderColor: hairlineBorder, color: safeMuted }}
          >
            Nenhuma avaliação recebida ainda. Elas aparecem aqui após atendimentos concluídos.
          </div>
        ) : (
          <div className="space-y-3">
            {reviews.map((rev) => {
              const isConfirming = confirmDeleteId === rev.id;
              const isDeleting = deletingId === rev.id;
              const formattedDate = formatDateBrFromIso(rev.createdAtIso);

              return (
                <article
                  key={rev.id}
                  style={{
                    backgroundColor: bgColor,
                    border: `1px solid ${hairlineBorder}`,
                  }}
                  className="rounded-lg p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold" style={{ color: safeText }}>
                          {rev.customerName}
                        </span>
                        {formattedDate && (
                          <span className="text-xs" style={{ color: safeMuted }}>
                            {formattedDate}
                          </span>
                        )}
                      </div>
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

                    {isConfirming ? (
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-red-700">Apagar?</span>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => void handleDelete(rev.id)}
                          className="inline-flex items-center gap-1 px-2.5 min-h-[34px] rounded-md bg-red-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                        >
                          {isDeleting && <Loader2 className="w-3 h-3 animate-spin" />}
                          <span>Confirmar</span>
                        </button>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2.5 min-h-[34px] rounded-md border border-slate-300 bg-white text-slate-700 text-xs font-semibold cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(rev.id)}
                        className="inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-md border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Apagar</span>
                      </button>
                    )}
                  </div>

                  {rev.comment && (
                    <p className="text-sm leading-relaxed" style={{ color: safeText }}>
                      {rev.comment}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
