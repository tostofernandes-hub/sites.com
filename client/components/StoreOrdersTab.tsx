/**
 * /client/components/StoreOrdersTab.tsx
 * Aba "Pedidos" do painel do lojista (exclusiva das 4 lojas).
 * - Busca os 50 pedidos mais recentes (sem onSnapshot) + paginação "Ver mais"
 * - Indicador "N novos" ao abrir comparando com última visualização no localStorage
 * - Filtro por status, detalhe expansível com itens e endereço
 * - Mudança de status com confirmação na própria página (sem window.confirm)
 * - "Marcar como pago" alerta: "Confira o valor no seu extrato antes"
 */
import { useCallback, useEffect, useState } from 'react';
import { type DocumentData, type QueryDocumentSnapshot } from 'firebase/firestore';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Loader2,
  MessageCircle,
  Package,
  RefreshCw,
} from 'lucide-react';
import {
  buildStoreWhatsAppLink,
  STORE_ORDER_STATUS_LIST,
  STORE_ORDER_STATUS_META,
  type StoreOrder,
  type StoreOrderStatus,
} from '../../shared/storeOrders.ts';
import { formatBRL } from '../lib/adaptiveScale.ts';
import {
  getLastSeenOrdersIso,
  listStoreOrdersPage,
  markOrdersSeenNow,
  STORE_ORDERS_PAGE_SIZE,
  updateStoreOrderStatus,
} from '../lib/firestoreOrders.ts';

interface StoreOrdersTabProps {
  slug: string;
  storeName: string;
}

function formatDateTimePt(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function StoreOrdersTab({ slug, storeName }: StoreOrdersTabProps) {
  const [statusFilter, setStatusFilter] = useState<StoreOrderStatus | 'todos'>('todos');
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [cursor, setCursor] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [newCount, setNewCount] = useState<number>(0);

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<{
    orderId: string;
    nextStatus: StoreOrderStatus;
  } | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadOrders = useCallback(
    async (filter: StoreOrderStatus | 'todos', isInitialOpen = false) => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const lastSeenIso = isInitialOpen ? getLastSeenOrdersIso(slug) : null;
        const page = await listStoreOrdersPage(slug, filter, STORE_ORDERS_PAGE_SIZE, null);
        setOrders(page.items);
        setCursor(page.lastCursor);
        setHasMore(page.hasMore);

        if (isInitialOpen) {
          const fresh = lastSeenIso
            ? page.items.filter((o) => o.createdAtIso > lastSeenIso).length
            : page.items.filter((o) => o.status === 'aguardando_pagamento').length;
          setNewCount(fresh);
          markOrdersSeenNow(slug);
        }
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : 'Não foi possível carregar os pedidos.'
        );
      } finally {
        setLoading(false);
      }
    },
    [slug]
  );

  useEffect(() => {
    void loadOrders(statusFilter, statusFilter === 'todos');
  }, [loadOrders, statusFilter]);

  async function handleLoadMore() {
    if (!hasMore || loadingMore) return;
    setLoadingMore(true);
    setErrorMsg(null);
    try {
      const page = await listStoreOrdersPage(slug, statusFilter, STORE_ORDERS_PAGE_SIZE, cursor);
      setOrders((prev) => {
        const seen = new Set(prev.map((o) => o.id));
        return [...prev, ...page.items.filter((o) => !seen.has(o.id))];
      });
      setCursor(page.lastCursor);
      setHasMore(page.hasMore);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao carregar mais pedidos.');
    } finally {
      setLoadingMore(false);
    }
  }

  async function handleConfirmStatusChange(orderId: string, nextStatus: StoreOrderStatus) {
    setUpdatingId(orderId);
    setErrorMsg(null);
    try {
      await updateStoreOrderStatus(slug, orderId, nextStatus);
      setOrders((prev) =>
        prev
          .map((o) =>
            o.id === orderId
              ? { ...o, status: nextStatus, updatedAtIso: new Date().toISOString() }
              : o
          )
          .filter((o) => statusFilter === 'todos' || o.status === statusFilter)
      );
      setPendingAction(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Não foi possível atualizar o status.');
    } finally {
      setUpdatingId(null);
    }
  }

  function getStatusActionLabel(nextStatus: StoreOrderStatus): string {
    if (nextStatus === 'pago') return 'Marcar como pago';
    if (nextStatus === 'entregue') return 'Marcar como entregue';
    if (nextStatus === 'cancelado') return 'Cancelar pedido';
    return 'Voltar p/ aguardando';
  }

  return (
    <div className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-bold text-slate-900">Pedidos da loja</h2>
            {newCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold">
                {newCount} {newCount === 1 ? 'novo' : 'novos'}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => void loadOrders(statusFilter, false)}
            className="inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Atualizar</span>
          </button>
        </div>

        {/* Filtros por status */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setStatusFilter('todos')}
            className={`px-3 min-h-[36px] rounded-lg text-xs font-semibold cursor-pointer border ${
              statusFilter === 'todos'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Todos
          </button>
          {STORE_ORDER_STATUS_LIST.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 min-h-[36px] rounded-lg text-xs font-semibold cursor-pointer border ${
                statusFilter === st
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {STORE_ORDER_STATUS_META[st].label}
            </button>
          ))}
        </div>

        {errorMsg && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-semibold text-red-800">
            {errorMsg}
          </div>
        )}

        {loading ? (
          <div className="py-10 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Carregando pedidos...</span>
          </div>
        ) : orders.length === 0 ? (
          <div className="py-10 text-center rounded-xl border border-dashed border-slate-200 space-y-2">
            <Package className="w-7 h-7 mx-auto text-slate-400" />
            <p className="text-sm font-medium text-slate-600">
              {statusFilter === 'todos'
                ? 'Nenhum pedido registrado ainda.'
                : 'Nenhum pedido com este status.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => {
              const meta = STORE_ORDER_STATUS_META[order.status];
              const isExpanded = expandedId === order.id;
              const isUpdating = updatingId === order.id;
              const confirmingForThis =
                pendingAction?.orderId === order.id ? pendingAction.nextStatus : null;
              const waLink = buildStoreWhatsAppLink(
                order.cliente.whatsapp,
                `Olá, ${order.cliente.nome}! Sobre o seu pedido ${order.code} em ${storeName}:`
              );

              return (
                <article
                  key={order.id}
                  className="border border-slate-200 rounded-xl overflow-hidden bg-white"
                >
                  <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-bold text-slate-900">
                          {order.code}
                        </span>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {formatDateTimePt(order.createdAtIso)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-700">
                        <span className="font-semibold">{order.cliente.nome}</span>
                        {waLink ? (
                          <a
                            href={waLink}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-emerald-700 font-semibold hover:underline"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>{order.cliente.whatsapp}</span>
                          </a>
                        ) : (
                          <span>{order.cliente.whatsapp}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      <span className="font-mono tabular-nums text-base font-bold text-slate-900">
                        {formatBRL(order.total)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : order.id)}
                        className="inline-flex items-center gap-1 px-3 min-h-[36px] rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 cursor-pointer"
                      >
                        <span>{isExpanded ? 'Fechar' : 'Detalhes'}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="border-t border-slate-100 bg-slate-50/70 p-4 space-y-4">
                      {/* Itens */}
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          Itens ({order.itens.length})
                        </div>
                        <div className="space-y-1.5">
                          {order.itens.map((item, idx) => {
                            const extraLabel = [
                              item.tamanho ? `Tam: ${item.tamanho}` : '',
                              item.cor ? `Cor: ${item.cor}` : '',
                              item.embalagemPresente ? 'Embalagem p/ presente' : '',
                            ]
                              .filter(Boolean)
                              .join(' · ');
                            const lineTotal =
                              (item.preco +
                                (item.embalagemPresente ? item.embalagemPresentePreco || 0 : 0)) *
                              item.qtd;
                            return (
                              <div
                                key={`${item.id}-${idx}`}
                                className="flex items-start justify-between gap-2 text-xs text-slate-800"
                              >
                                <div className="min-w-0">
                                  <span className="font-mono font-bold">{item.qtd}×</span>{' '}
                                  <span>{item.nome}</span>
                                  {extraLabel && (
                                    <span className="block text-[11px] text-slate-500">
                                      {extraLabel}
                                    </span>
                                  )}
                                </div>
                                <span className="font-mono tabular-nums font-semibold shrink-0">
                                  {formatBRL(lineTotal)}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Endereço / Observações */}
                      {order.cliente.endereco && (
                        <div className="space-y-1">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            Endereço / Observações
                          </div>
                          <p className="text-xs text-slate-800 whitespace-pre-wrap">
                            {order.cliente.endereco}
                          </p>
                        </div>
                      )}

                      {/* Mudança de status com confirmação in-page */}
                      <div className="space-y-2 pt-2 border-t border-slate-200">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          Atualizar status
                        </div>

                        {confirmingForThis ? (
                          <div className="p-3 rounded-lg bg-white border border-slate-300 space-y-2.5">
                            <div className="text-xs font-semibold text-slate-900">
                              Confirmar mudança para{' '}
                              <strong>{STORE_ORDER_STATUS_META[confirmingForThis].label}</strong>?
                            </div>
                            {confirmingForThis === 'pago' && (
                              <div className="flex items-center gap-2 p-2.5 rounded-md bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900">
                                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700" />
                                <span>Confira o valor no seu extrato antes</span>
                              </div>
                            )}
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                disabled={isUpdating}
                                onClick={() =>
                                  void handleConfirmStatusChange(order.id, confirmingForThis)
                                }
                                className="inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-lg bg-slate-900 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                              >
                                {isUpdating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                                <span>Confirmar</span>
                              </button>
                              <button
                                type="button"
                                disabled={isUpdating}
                                onClick={() => setPendingAction(null)}
                                className="px-3.5 min-h-[38px] rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold cursor-pointer"
                              >
                                Voltar
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2">
                            {STORE_ORDER_STATUS_LIST.filter((s) => s !== order.status).map(
                              (nextStatus) => (
                                <button
                                  key={nextStatus}
                                  type="button"
                                  onClick={() =>
                                    setPendingAction({ orderId: order.id, nextStatus })
                                  }
                                  className={`px-3 min-h-[38px] rounded-lg text-xs font-semibold cursor-pointer border ${
                                    nextStatus === 'pago'
                                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600'
                                      : nextStatus === 'cancelado'
                                        ? 'bg-white hover:bg-red-50 text-red-700 border-red-200'
                                        : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-300'
                                  }`}
                                >
                                  {getStatusActionLabel(nextStatus)}
                                </button>
                              )
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}

            {hasMore && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  disabled={loadingMore}
                  onClick={() => void handleLoadMore()}
                  className="inline-flex items-center gap-2 px-5 min-h-[42px] rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 cursor-pointer disabled:opacity-60"
                >
                  {loadingMore && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Ver mais</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
