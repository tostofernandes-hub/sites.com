/**
 * /client/lib/firestoreOrders.ts
 * Persistência Firestore de pedidos das 4 lojas (/sites/{slug}/pedidos/{id}).
 * - Login anônimo (ensureAnonymousAuth) acionado SOMENTE ao confirmar pedido.
 * - Cliente não lê pedidos (apenas dono da loja e administrador).
 * - Listagem do lojista paginada (50 mais recentes + "Ver mais"), sem onSnapshot.
 */
import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
  Timestamp,
  updateDoc,
  where,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import {
  generateShortOrderCode,
  type StoreOrder,
  type StoreOrderCustomer,
  type StoreOrderItem,
  type StoreOrderStatus,
} from '../../shared/storeOrders.ts';
import { auth, db, ensureAnonymousAuth, handleFirestoreError, OperationType } from './firebase.ts';

export const STORE_ORDERS_PAGE_SIZE = 50;
const LAST_SEEN_ORDERS_KEY_PREFIX = 'orders_last_seen:';

function clampStr(raw: unknown, maxLen: number): string {
  return String(raw ?? '').trim().slice(0, maxLen);
}

function toIsoDate(ts: unknown): string {
  if (ts instanceof Timestamp) return ts.toDate().toISOString();
  if (typeof ts === 'string') return ts;
  return new Date().toISOString();
}

function mapDocToOrder(id: string, data: DocumentData): StoreOrder {
  const rawItens = Array.isArray(data.itens) ? data.itens : [];
  const itens: StoreOrderItem[] = rawItens.slice(0, 40).map((it: Record<string, unknown>, idx: number) => ({
    id: clampStr(it?.id || `item_${idx}`, 128),
    nome: clampStr(it?.nome || 'Produto', 300),
    qtd: Math.max(1, Math.min(999, Math.round(Number(it?.qtd) || 1))),
    preco: Math.max(0, Number(it?.preco) || 0),
    ...(it?.tamanho ? { tamanho: clampStr(it.tamanho, 40) } : {}),
    ...(it?.cor ? { cor: clampStr(it.cor, 60) } : {}),
    ...(it?.embalagemPresente ? { embalagemPresente: true } : {}),
    ...(typeof it?.embalagemPresentePreco === 'number' && it.embalagemPresentePreco > 0
      ? { embalagemPresentePreco: it.embalagemPresentePreco }
      : {}),
  }));

  const rawStatus = String(data.status || 'aguardando_pagamento');
  const status: StoreOrderStatus =
    rawStatus === 'pago' || rawStatus === 'entregue' || rawStatus === 'cancelado'
      ? rawStatus
      : 'aguardando_pagamento';

  const rawCliente = (data.cliente && typeof data.cliente === 'object' ? data.cliente : {}) as Record<string, unknown>;

  return {
    id,
    code: clampStr(data.code || id.slice(0, 8).toUpperCase(), 32),
    itens,
    total: Math.max(0, Number(data.total) || 0),
    cliente: {
      nome: clampStr(rawCliente.nome, 300),
      whatsapp: clampStr(rawCliente.whatsapp, 300),
      endereco: clampStr(rawCliente.endereco, 300),
    },
    status,
    customerUid: String(data.customerUid || ''),
    createdAtIso: toIsoDate(data.createdAt),
    updatedAtIso: toIsoDate(data.updatedAt),
  };
}

export async function createStoreOrderInFirestore(params: {
  slug: string;
  itens: StoreOrderItem[];
  total: number;
  cliente: StoreOrderCustomer;
}): Promise<StoreOrder> {
  const safeSlug = clampStr(params.slug, 120);
  if (!safeSlug) {
    throw new Error('Loja inválida para registrar o pedido.');
  }

  // Login anônimo ocorre SOMENTE ao confirmar o pedido (nunca no carregamento da página).
  const user = auth.currentUser ?? (await ensureAnonymousAuth());

  const safeItens = params.itens.slice(0, 40).map((item) => {
    const clean: Record<string, unknown> = {
      id: clampStr(item.id, 128) || 'item',
      nome: clampStr(item.nome, 300) || 'Produto',
      qtd: Math.max(1, Math.min(999, Math.round(Number(item.qtd) || 1))),
      preco: Math.max(0, Math.min(1000000, Number(item.preco) || 0)),
    };
    if (item.tamanho) clean.tamanho = clampStr(item.tamanho, 40);
    if (item.cor) clean.cor = clampStr(item.cor, 60);
    if (item.embalagemPresente) {
      clean.embalagemPresente = true;
      clean.embalagemPresentePreco = Math.max(0, Math.min(10000, Number(item.embalagemPresentePreco) || 0));
    }
    return clean;
  });

  if (safeItens.length === 0) {
    throw new Error('Seu carrinho está vazio.');
  }

  const safeCliente: StoreOrderCustomer = {
    nome: clampStr(params.cliente.nome, 300),
    whatsapp: clampStr(params.cliente.whatsapp, 300),
    endereco: clampStr(params.cliente.endereco, 300),
  };

  if (!safeCliente.nome) {
    throw new Error('Informe seu nome para registrar o pedido.');
  }

  const safeTotal = Math.max(0, Math.min(1000000, Number(Number(params.total || 0).toFixed(2))));
  const code = generateShortOrderCode();
  const orderId = `ord_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `sites/${safeSlug}/pedidos/${orderId}`;

  try {
    await setDoc(doc(db, 'sites', safeSlug, 'pedidos', orderId), {
      code,
      itens: safeItens,
      total: safeTotal,
      cliente: safeCliente,
      status: 'aguardando_pagamento',
      customerUid: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }

  const nowIso = new Date().toISOString();
  return {
    id: orderId,
    code,
    itens: safeItens.map((it) => ({
      id: String(it.id),
      nome: String(it.nome),
      qtd: Number(it.qtd),
      preco: Number(it.preco),
      ...(it.tamanho ? { tamanho: String(it.tamanho) } : {}),
      ...(it.cor ? { cor: String(it.cor) } : {}),
      ...(it.embalagemPresente ? { embalagemPresente: true } : {}),
      ...(typeof it.embalagemPresentePreco === 'number'
        ? { embalagemPresentePreco: it.embalagemPresentePreco }
        : {}),
    })),
    total: safeTotal,
    cliente: safeCliente,
    status: 'aguardando_pagamento',
    customerUid: user.uid,
    createdAtIso: nowIso,
    updatedAtIso: nowIso,
  };
}

export interface StoreOrdersPageResult {
  items: StoreOrder[];
  lastCursor: QueryDocumentSnapshot<DocumentData> | null;
  hasMore: boolean;
}

export async function listStoreOrdersPage(
  slug: string,
  statusFilter: StoreOrderStatus | 'todos' = 'todos',
  pageSize = STORE_ORDERS_PAGE_SIZE,
  cursor: QueryDocumentSnapshot<DocumentData> | null = null
): Promise<StoreOrdersPageResult> {
  if (!slug) return { items: [], lastCursor: null, hasMore: false };
  const colRef = collection(db, 'sites', slug, 'pedidos');
  try {
    const q =
      statusFilter === 'todos'
        ? query(
            colRef,
            orderBy('createdAt', 'desc'),
            ...(cursor ? [startAfter(cursor)] : []),
            limit(pageSize + 1)
          )
        : query(
            colRef,
            where('status', '==', statusFilter),
            orderBy('createdAt', 'desc'),
            ...(cursor ? [startAfter(cursor)] : []),
            limit(pageSize + 1)
          );
    const snap = await getDocs(q);
    const hasMore = snap.docs.length > pageSize;
    const docs = hasMore ? snap.docs.slice(0, pageSize) : snap.docs;
    return {
      items: docs.map((d) => mapDocToOrder(d.id, d.data())),
      lastCursor: docs.length > 0 ? docs[docs.length - 1] : null,
      hasMore,
    };
  } catch (err) {
    // Fallback sem índice composto (filtra no cliente enquanto o índice é criado)
    if (statusFilter !== 'todos' && !cursor) {
      try {
        const snap = await getDocs(query(colRef, orderBy('createdAt', 'desc'), limit(150)));
        const filtered = snap.docs
          .map((d) => mapDocToOrder(d.id, d.data()))
          .filter((o) => o.status === statusFilter);
        return {
          items: filtered.slice(0, pageSize),
          lastCursor: null,
          hasMore: false,
        };
      } catch (innerErr) {
        handleFirestoreError(innerErr, OperationType.LIST, `sites/${slug}/pedidos`);
      }
    }
    handleFirestoreError(err, OperationType.LIST, `sites/${slug}/pedidos`);
  }
}

export async function updateStoreOrderStatus(
  slug: string,
  orderId: string,
  nextStatus: StoreOrderStatus
): Promise<void> {
  const path = `sites/${slug}/pedidos/${orderId}`;
  try {
    await updateDoc(doc(db, 'sites', slug, 'pedidos', orderId), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export function getLastSeenOrdersIso(slug: string): string | null {
  if (typeof window === 'undefined' || !slug) return null;
  try {
    return window.localStorage.getItem(`${LAST_SEEN_ORDERS_KEY_PREFIX}${slug}`);
  } catch {
    return null;
  }
}

export function markOrdersSeenNow(slug: string): void {
  if (typeof window === 'undefined' || !slug) return;
  try {
    window.localStorage.setItem(`${LAST_SEEN_ORDERS_KEY_PREFIX}${slug}`, new Date().toISOString());
  } catch {
    // localStorage indisponível
  }
}
