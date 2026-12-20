/**
 * /client/components/SiteReviewsModerationTab.tsx
 * Aba "Avaliações" no editor de cardápios e lojas:
 * - Lista todas as avaliações (incluindo legadas em published_sites/{slug}/reviews)
 * - Botão "Recalcular avaliações" (em destaque quando o documento de resumo ainda não existe)
 * - Exclusão com confirmação na própria tela (sem window.confirm) recalculando o resumo automaticamente
 */
import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Loader2, RefreshCw, Star, Trash2 } from 'lucide-react';
import { parseReadableFirestoreError } from '../lib/firebase.ts';
import {
  deleteReviewAndRecalculate,
  getRatingsSummaryCached,
  listAllSiteReviewsForModeration,
  recalculateRatingsSummary,
  type SiteReviewItem,
} from '../lib/firestoreReviews.ts';

interface SiteReviewsModerationTabProps {
  slug: string;
  itemNamesById: Record<string, string>;
}

export function SiteReviewsModerationTab({ slug, itemNamesById }: SiteReviewsModerationTabProps) {
  const [reviews, setReviews] = useState<SiteReviewItem[]>([]);
  const [hasSummaryDoc, setHasSummaryDoc] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [recalculating, setRecalculating] = useState(false);
  const [deletingKey, setDeletingKey] = useState<string | null>(null);
  const [confirmKey, setConfirmKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [list, summary] = await Promise.all([
        listAllSiteReviewsForModeration(slug),
        getRatingsSummaryCached(slug, true),
      ]);
      setReviews(list);
      setHasSummaryDoc(summary.hasSummaryDoc);
    } catch (err) {
      setErrorMsg(parseReadableFirestoreError(err, 'Não foi possível carregar as avaliações.'));
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleRecalculate() {
    setRecalculating(true);
    setErrorMsg(null);
    setFeedback(null);
    try {
      await recalculateRatingsSummary(slug);
      setHasSummaryDoc(true);
      setFeedback('Resumo de avaliações recalculado com sucesso.');
    } catch (err) {
      setErrorMsg(parseReadableFirestoreError(err, 'Não foi possível recalcular as avaliações.'));
    } finally {
      setRecalculating(false);
    }
  }

  async function handleConfirmDelete(rev: SiteReviewItem) {
    const key = `${rev.source}:${rev.id}`;
    setDeletingKey(key);
    setErrorMsg(null);
    setFeedback(null);
    try {
      await deleteReviewAndRecalculate({
        slug,
        reviewId: rev.id,
        source: rev.source,
      });
      setReviews((prev) => prev.filter((item) => `${item.source}:${item.id}` !== key));
      setHasSummaryDoc(true);
      setConfirmKey(null);
      setFeedback('Avaliação apagada e resumo atualizado.');
    } catch (err) {
      setErrorMsg(parseReadableFirestoreError(err, 'Não foi possível apagar esta avaliação.'));
    } finally {
      setDeletingKey(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">Avaliações dos visitantes</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {reviews.length === 0
              ? 'Nenhuma avaliação registrada até o momento.'
              : `${reviews.length} ${reviews.length === 1 ? 'avaliação registrada' : 'avaliações registradas'}.`}
          </p>
        </div>

        <button
          type="button"
          disabled={recalculating || loading}
          onClick={() => void handleRecalculate()}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
        >
          {recalculating ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <RefreshCw className="w-3.5 h-3.5" />
          )}
          <span>{recalculating ? 'Recalculando...' : 'Recalcular avaliações'}</span>
        </button>
      </div>

      {hasSummaryDoc === false && !loading && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <span>
            Este site ainda não possui o documento de resumo das notas. Clique em{' '}
            <strong>Recalcular avaliações</strong> para gerar as médias exibidas nos cards.
          </span>
          <button
            type="button"
            disabled={recalculating}
            onClick={() => void handleRecalculate()}
            className="px-3 py-1.5 rounded-lg bg-amber-900 hover:bg-amber-800 text-white font-bold cursor-pointer disabled:opacity-50 shrink-0"
          >
            Recalcular avaliações
          </button>
        </div>
      )}

      {feedback && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-xl bg-slate-100 animate-pulse" />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
          Nenhuma avaliação encontrada para este site ainda.
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
          {reviews.map((rev) => {
            const key = `${rev.source}:${rev.id}`;
            const itemName = itemNamesById[rev.itemId] || rev.itemId;
            const isConfirming = confirmKey === key;
            const isDeleting = deletingKey === key;

            return (
              <div
                key={key}
                className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">{itemName}</span>
                    <span className="inline-flex items-center gap-0.5 text-amber-400" aria-label={`Nota ${rev.nota} de 5`}>
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= rev.nota ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                          }`}
                        />
                      ))}
                    </span>
                    <span className="text-[11px] text-slate-400">{rev.dateLabel}</span>
                    {rev.isLegacy && (
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
                        Antiga
                      </span>
                    )}
                  </div>

                  {rev.authorLabel && (
                    <div className="text-xs font-medium text-slate-500">{rev.authorLabel}</div>
                  )}

                  {rev.comentario ? (
                    <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                      {rev.comentario}
                    </p>
                  ) : (
                    <p className="text-xs italic text-slate-400">Sem comentário</p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isConfirming ? (
                    <div className="inline-flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5">
                      <span className="text-[11px] font-semibold text-red-800">Apagar?</span>
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => void handleConfirmDelete(rev)}
                        className="px-2.5 py-1 rounded bg-red-600 hover:bg-red-700 text-white text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                      >
                        {isDeleting ? 'Apagando...' : 'Confirmar'}
                      </button>
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => setConfirmKey(null)}
                        className="px-2.5 py-1 rounded bg-white border border-slate-200 text-slate-700 text-[11px] font-semibold cursor-pointer"
                      >
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => setConfirmKey(key)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-700 text-xs font-semibold cursor-pointer disabled:opacity-50"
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
    </div>
  );
}
