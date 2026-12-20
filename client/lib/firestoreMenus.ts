/**
 * /client/lib/firestoreMenus.ts
 * Camada de persistência Firestore para cardápios, lojas, categorias, itens, avaliações
 * e snapshots públicos em /published_sites/{slug} para publicação em 1 clique (/m/:slug).
 * Garante sincronia estrita com firebase-blueprint.json / firestore.rules,
 * uso de writeBatch atômico, queries limitadas e tratamento estruturado de erros.
 */
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
} from 'firebase/firestore';
import { normalizeEmail } from '../../shared/adminConfig.ts';
import { getStoreConfig, resolveStoreType, resolveStoreVisualModel, type StoreType } from '../../shared/storeTypes.ts';
import { sanitizeThemeOverrides } from '../../shared/themeColors.ts';
import type {
  FullMenu,
  ImageMode,
  ImageSource,
  MenuCategory,
  MenuItem,
  MenuSummary,
  SiteThemeOverrides,
  ThemeModel,
} from '../types.ts';
import { api } from './api.ts';
import { auth, db, handleFirestoreError, OperationType } from './firebase.ts';
import { getFsPhotoItemId, isFsPhotoRef, makeFsPhotoRef } from '../../shared/imageUrls.ts';
import {
  deleteAllSitePhotosFromFirestore,
  deleteSingleItemPhotoFromFirestore,
  syncSitePhotosToFirestore,
} from './firestorePhotos.ts';
import {
  sanitizeStorePaymentConfig,
  sanitizeStoreRecebimento,
  type StorePaymentConfig,
  type StoreRecebimento,
} from '../../shared/storeOrders.ts';
import type { CompressedTwoVersions } from './imageCompression.ts';

const VALID_THEMES: ThemeModel[] = ['japones', 'brasileiro', 'arabe', 'neutro', 'bar-hamburgueria'];

function clampStr(value: unknown, maxLen: number, fallback = ''): string {
  const s = String(value ?? '').trim();
  if (!s) return fallback;
  return s.slice(0, maxLen);
}

function clampRequiredStr(value: unknown, maxLen: number, fallback: string): string {
  const s = clampStr(value, maxLen);
  return s || fallback.slice(0, maxLen);
}

function clampNum(value: unknown, min: number, max: number, fallback = 0): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function sanitizeHexColor(value: unknown, fallback = '#d4af37'): string {
  const s = String(value ?? '').trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(s) ? s.slice(0, 24) : fallback;
}

function normalizeTheme(value: unknown): ThemeModel {
  return VALID_THEMES.includes(value as ThemeModel) ? (value as ThemeModel) : 'japones';
}

function normalizeImageMode(value: unknown): ImageMode {
  return value === 'none' || value === 'pick' ? value : 'all';
}

function normalizeImageSource(value: unknown, hasUrl: boolean): ImageSource {
  if (!hasUrl) return 'none';
  return value === 'upload' || value === 'stock' ? value : 'stock';
}

const VALID_CLOTHING_SIZES = new Set(['PP', 'P', 'M', 'G', 'GG']);
const SIZE_ORDER: Record<string, number> = { PP: 0, P: 1, M: 2, G: 3, GG: 4 };

function sanitizeClothingSizes(value: unknown): Array<'PP' | 'P' | 'M' | 'G' | 'GG'> {
  if (!Array.isArray(value)) return [];
  const unique = Array.from(
    new Set(
      value
        .map((s) => String(s ?? '').trim().toUpperCase())
        .filter((s): s is 'PP' | 'P' | 'M' | 'G' | 'GG' => VALID_CLOTHING_SIZES.has(s))
    )
  );
  return unique.sort((a, b) => SIZE_ORDER[a] - SIZE_ORDER[b]);
}

function sanitizeClothingColors(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return Array.from(
    new Set(
      value
        .map((c) => clampStr(c, 40))
        .filter(Boolean)
    )
  ).slice(0, 12);
}

function sanitizeOptionalPrice(value: unknown): number | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return undefined;
  return Math.min(10000, n);
}

function sanitizeServeCount(value: unknown): number | undefined {
  if (value === undefined || value === null || value === '') return undefined;
  const n = Math.round(Number(value));
  if (!Number.isFinite(n) || n < 1 || n > 50) return undefined;
  return n;
}

function extractItemExtrasFromData(data: Record<string, unknown>): Partial<MenuItem> {
  const tamanhos = sanitizeClothingSizes(data.tamanhos);
  const cores = sanitizeClothingColors(data.cores);
  const material = typeof data.material === 'string' ? data.material.trim().slice(0, 60) : '';
  const embalagemPreco = sanitizeOptionalPrice(data.embalagemPresentePreco);
  const volume = typeof data.volume === 'string' ? data.volume.trim().slice(0, 40) : '';
  const tipoPele = typeof data.tipoPele === 'string' ? data.tipoPele.trim().toLowerCase().slice(0, 40) : '';
  const tom = typeof data.tom === 'string' ? data.tom.trim().slice(0, 40) : '';
  const servePessoas = sanitizeServeCount(data.servePessoas);
  return {
    ...(data.para === 'caes' || data.para === 'gatos' || data.para === 'aves' || data.para === 'peixes'
      ? { para: data.para }
      : {}),
    ...(typeof data.portePeso === 'string' && data.portePeso.trim()
      ? { porte_peso: data.portePeso.trim() }
      : {}),
    ...(tamanhos.length > 0 ? { tamanhos } : {}),
    ...(cores.length > 0 ? { cores } : {}),
    ...(material ? { material } : {}),
    ...(embalagemPreco !== undefined ? { embalagem_presente_preco: embalagemPreco } : {}),
    ...(volume ? { volume } : {}),
    ...(tipoPele === 'oleosa' || tipoPele === 'seca' || tipoPele === 'mista' ? { tipo_pele: tipoPele } : {}),
    ...(tom ? { tom } : {}),
    ...(data.vegetariano === true ? { vegetariano: true } : {}),
    ...(data.picante === true ? { picante: true } : {}),
    ...(data.semGluten === true ? { sem_gluten: true } : {}),
    ...(data.alcoolico === true ? { alcoolico: true } : {}),
    ...(servePessoas !== undefined ? { serve_pessoas: servePessoas } : {}),
  };
}

function buildItemExtrasForFirestore(item: Partial<MenuItem>): Record<string, unknown> {
  const rawPara = String(item.para || '').trim().toLowerCase();
  const safePara =
    rawPara === 'caes' || rawPara === 'gatos' || rawPara === 'aves' || rawPara === 'peixes'
      ? rawPara
      : '';
  const safePortePeso = clampStr(item.porte_peso, 40);
  const tamanhos = sanitizeClothingSizes(item.tamanhos);
  const cores = sanitizeClothingColors(item.cores);
  const material = clampStr(item.material, 60);
  const embalagemPreco = sanitizeOptionalPrice(item.embalagem_presente_preco);
  const volume = clampStr(item.volume, 40);
  const rawSkin = clampStr(item.tipo_pele, 40).toLowerCase();
  const tipoPele = rawSkin === 'oleosa' || rawSkin === 'seca' || rawSkin === 'mista' ? rawSkin : '';
  const tom = clampStr(item.tom, 40);
  const servePessoas = sanitizeServeCount(item.serve_pessoas);
  return {
    ...(safePara ? { para: safePara } : {}),
    ...(safePortePeso ? { portePeso: safePortePeso } : {}),
    ...(tamanhos.length > 0 ? { tamanhos } : {}),
    ...(cores.length > 0 ? { cores } : {}),
    ...(material ? { material } : {}),
    ...(embalagemPreco !== undefined ? { embalagemPresentePreco: embalagemPreco } : {}),
    ...(volume ? { volume } : {}),
    ...(tipoPele ? { tipoPele } : {}),
    ...(tom ? { tom } : {}),
    ...(item.vegetariano === true ? { vegetariano: true } : {}),
    ...(item.picante === true ? { picante: true } : {}),
    ...(item.sem_gluten === true ? { semGluten: true } : {}),
    ...(item.alcoolico === true ? { alcoolico: true } : {}),
    ...(servePessoas !== undefined ? { servePessoas } : {}),
  };
}

export function makeSlug(name: string, uniqueSuffix = false): string {
  const base =
    name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'site';

  if (!uniqueSuffix) {
    return base.slice(0, 120);
  }
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base.slice(0, 110)}-${suffix}`;
}

export async function findAvailablePublishedSlug(
  baseName: string,
  currentMenuId: string
): Promise<string> {
  const base = makeSlug(baseName, false);
  for (let attempt = 1; attempt <= 50; attempt += 1) {
    const candidate =
      attempt === 1 ? base : `${base.slice(0, 112)}-${attempt}`.slice(0, 120);
    try {
      const snap = await getDoc(doc(db, 'published_sites', candidate));
      if (!snap.exists()) {
        return candidate;
      }
      if (snap.data()?.menuId === currentMenuId) {
        return candidate;
      }
    } catch {
      // Caso o documento exista sem acesso de leitura, tenta próximo sufixo numérico
    }
  }
  return `${base.slice(0, 108)}-${Date.now().toString(36)}`.slice(0, 120);
}

function formatTs(ts: unknown): string {
  if (ts instanceof Timestamp) {
    return ts.toDate().toISOString();
  }
  if (typeof ts === 'string') return ts;
  return new Date().toISOString();
}

function mapDocToSummary(id: string, data: DocumentData): MenuSummary {
  const storeType = resolveStoreType(data.storeType);
  return {
    id,
    usuario_id: String(data.ownerId || ''),
    slug: String(data.slug || id),
    nome_restaurante: String(data.nomeRestaurante || 'Sem nome'),
    subtitulo: String(data.subtitulo || ''),
    descricao_experiencia: String(data.descricaoExperiencia || ''),
    endereco: String(data.endereco || ''),
    horario_funcionamento: String(data.horarioFuncionamento || ''),
    modelo_tema: normalizeTheme(data.modeloTema),
    visual_model: String(data.visualModel || ''),
    store_type: storeType,
    cor_destaque: String(data.corDestaque || '#d4af37'),
    theme: sanitizeThemeOverrides(data.theme),
    modo_imagem: normalizeImageMode(data.modoImagem),
    reviews_enabled: data.reviewsEnabled === false ? 0 : 1,
    reviewsEnabled: data.reviewsEnabled !== false,
    ...(sanitizeOptionalPrice(data.giftWrapPrice) !== undefined
      ? { giftWrapPrice: sanitizeOptionalPrice(data.giftWrapPrice) }
      : {}),
    ...(sanitizeStorePaymentConfig(data.paymentConfig)
      ? { paymentConfig: sanitizeStorePaymentConfig(data.paymentConfig) }
      : {}),
    ...(sanitizeStoreRecebimento(data.recebimento)
      ? { recebimento: sanitizeStoreRecebimento(data.recebimento) }
      : {}),
    publicado: data.publicado === false ? 0 : 1,
    criado_em: formatTs(data.createdAt),
    atualizado_em: formatTs(data.updatedAt),
    stats: {
      total_itens: Number(data.totalItens || 0),
      itens_com_imagem: Number(data.itensComImagem || 0),
      itens_sem_imagem: Number(data.itensSemImagem || 0),
      total_categorias: Number(data.totalCategorias || 0),
    },
  };
}

function computeStatsFromCategories(categories: Array<{ itens: Array<{ imagem_url?: string }> }>) {
  let totalItens = 0;
  let itensComImagem = 0;
  for (const cat of categories) {
    for (const item of cat.itens || []) {
      totalItens += 1;
      if (item.imagem_url && item.imagem_url.trim().length > 0) {
        itensComImagem += 1;
      }
    }
  }
  return {
    totalItens: clampNum(totalItens, 0, 10000),
    itensComImagem: clampNum(itensComImagem, 0, 10000),
    itensSemImagem: clampNum(Math.max(0, totalItens - itensComImagem), 0, 10000),
    totalCategorias: clampNum(categories.length, 0, 1000),
  };
}

async function syncSnapshotBestEffort(menu: FullMenu): Promise<void> {
  if (!menu.publicado) return;
  try {
    await fetch('/api/snapshots/publish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ menu }),
    });
  } catch {
    // snapshot estático é auxiliar para rotas /cardapio/:slug
  }
}

async function deleteSnapshotBestEffort(slug: string): Promise<void> {
  if (!slug) return;
  try {
    await fetch(`/api/snapshots/${encodeURIComponent(slug)}`, { method: 'DELETE' });
  } catch {
    // ignore
  }
}

async function deletePublishedSiteDocs(uid: string, slug: string): Promise<void> {
  const safeSlug = slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (!safeSlug) return;

  const siteRef = doc(db, 'published_sites', safeSlug);
  let siteSnap;
  try {
    siteSnap = await getDoc(siteRef);
  } catch {
    return;
  }
  if (!siteSnap.exists() || siteSnap.data()?.ownerId !== uid) {
    return;
  }

  const childRefs: Array<ReturnType<typeof doc>> = [];
  for (const sub of ['reviews', 'items', 'categories'] as const) {
    const subPath = `published_sites/${safeSlug}/${sub}`;
    try {
      const snap = await getDocs(query(collection(db, 'published_sites', safeSlug, sub), limit(1000)));
      snap.forEach((d) => childRefs.push(d.ref));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, subPath);
    }
  }

  for (let i = 0; i < childRefs.length; i += 400) {
    const slice = childRefs.slice(i, i + 400);
    const batch = writeBatch(db);
    for (const ref of slice) {
      batch.delete(ref);
    }
    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `published_sites/${safeSlug}`);
    }
  }

  try {
    await deleteAllSitePhotosFromFirestore(safeSlug);
  } catch {
    // garante remoção do doc raiz mesmo sem fotos
  }

  try {
    await deleteDoc(siteRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `published_sites/${safeSlug}`);
  }
}

async function syncPublishedSiteDocs(uid: string, menu: FullMenu): Promise<void> {
  const slug = menu.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (!slug) throw new Error('Slug inválido para publicação.');

  const menuId = String(menu.id);
  const storeType = resolveStoreType(menu.store_type);
  const storeCfg = getStoreConfig(storeType);
  const storeVisual = storeType !== 'food' ? resolveStoreVisualModel(storeType, menu.visual_model) : null;
  const stats = computeStatsFromCategories(menu.categorias);

  const siteRef = doc(db, 'published_sites', slug);
  const sitePath = `published_sites/${slug}`;

  let existingSiteSnap;
  try {
    existingSiteSnap = await getDoc(siteRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, sitePath);
  }

  const isUpdate = existingSiteSnap.exists();
  if (isUpdate && existingSiteSnap.data()?.ownerId !== uid) {
    throw new Error('Este link público já pertence a outro usuário.');
  }

  let existingCatIds = new Set<string>();
  let existingItemsMap = new Map<string, string>();
  if (isUpdate) {
    try {
      const [catSnap, itemSnap] = await Promise.all([
        getDocs(query(collection(db, 'published_sites', slug, 'categories'), limit(500))),
        getDocs(query(collection(db, 'published_sites', slug, 'items'), limit(1000))),
      ]);
      existingCatIds = new Set(catSnap.docs.map((d) => d.id));
      itemSnap.docs.forEach((d) => {
        existingItemsMap.set(d.id, String(d.data()?.categoryId || ''));
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, sitePath);
    }
  }

  const desiredCatIds = new Set<string>();
  const desiredItems = new Map<string, string>();
  for (const cat of menu.categorias) {
    const cid = String(cat.id || '');
    if (!cid) continue;
    desiredCatIds.add(cid);
    for (const item of cat.itens || []) {
      const iid = String(item.id || '');
      if (iid) desiredItems.set(iid, cid);
    }
  }

  // 1) Remove itens obsoletos (ou cuja categoria mudou) e categorias removidas antes de atualizar o restante
  const deleteRefs: Array<ReturnType<typeof doc>> = [];
  for (const [oldItemId, oldCatId] of existingItemsMap.entries()) {
    const nextCatId = desiredItems.get(oldItemId);
    if (!nextCatId || nextCatId !== oldCatId) {
      deleteRefs.push(doc(db, 'published_sites', slug, 'items', oldItemId));
      existingItemsMap.delete(oldItemId);
    }
  }
  for (const oldCatId of existingCatIds) {
    if (!desiredCatIds.has(oldCatId)) {
      deleteRefs.push(doc(db, 'published_sites', slug, 'categories', oldCatId));
      existingCatIds.delete(oldCatId);
    }
  }
  for (let i = 0; i < deleteRefs.length; i += 400) {
    const batch = writeBatch(db);
    for (const ref of deleteRefs.slice(i, i + 400)) {
      batch.delete(ref);
    }
    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, sitePath);
    }
  }

  // 2) Escreve documento raiz /published_sites/{slug} + categorias
  const sanitizedTheme = sanitizeThemeOverrides(menu.theme);
  const rootFields: Record<string, unknown> = {
    storeType,
    nomeRestaurante: clampRequiredStr(menu.nome_restaurante, 120, 'Novo Site'),
    subtitulo: clampStr(menu.subtitulo, 200),
    descricaoExperiencia: clampStr(menu.descricao_experiencia, 1000),
    endereco: clampStr(menu.endereco, 240),
    horarioFuncionamento: clampStr(menu.horario_funcionamento, 160),
    modeloTema: storeVisual ? storeVisual.baseTheme : normalizeTheme(menu.modelo_tema),
    visualModel: storeVisual ? clampStr(storeVisual.id, 80) : '',
    corDestaque: sanitizeHexColor(sanitizedTheme?.accent || (storeVisual ? storeVisual.accent : menu.cor_destaque)),
    ...(sanitizedTheme ? { theme: sanitizedTheme } : isUpdate ? { theme: deleteField() } : {}),
    modoImagem: normalizeImageMode(menu.modo_imagem),
    reviewsEnabled: menu.reviewsEnabled !== false,
    ...(sanitizeOptionalPrice(menu.giftWrapPrice) !== undefined
      ? { giftWrapPrice: sanitizeOptionalPrice(menu.giftWrapPrice) }
      : isUpdate
        ? { giftWrapPrice: deleteField() }
        : {}),
    ...(storeType !== 'food' && sanitizeStorePaymentConfig(menu.paymentConfig)
      ? { paymentConfig: sanitizeStorePaymentConfig(menu.paymentConfig) }
      : isUpdate
        ? { paymentConfig: deleteField() }
        : {}),
    ...(storeType !== 'food' && sanitizeStoreRecebimento(menu.recebimento)
      ? { recebimento: sanitizeStoreRecebimento(menu.recebimento) }
      : isUpdate
        ? { recebimento: deleteField() }
        : {}),
    publicado: true,
    totalItens: stats.totalItens,
    itensComImagem: stats.itensComImagem,
    itensSemImagem: stats.itensSemImagem,
    totalCategorias: stats.totalCategorias,
    updatedAt: serverTimestamp(),
  };

  type BatchOp =
    | { kind: 'set'; ref: ReturnType<typeof doc>; data: Record<string, unknown> }
    | { kind: 'update'; ref: ReturnType<typeof doc>; data: Record<string, unknown> };

  const headerAndCatOps: BatchOp[] = [
    isUpdate
      ? { kind: 'update', ref: siteRef, data: rootFields }
      : {
          kind: 'set',
          ref: siteRef,
          data: {
            menuId,
            ownerId: uid,
            slug,
            ...rootFields,
            createdAt: serverTimestamp(),
          },
        },
  ];

  for (let cIdx = 0; cIdx < menu.categorias.length; cIdx += 1) {
    const cat = menu.categorias[cIdx];
    const cid = String(cat.id || '');
    if (!cid) continue;
    const catRef = doc(db, 'published_sites', slug, 'categories', cid);
    const catUpdateData = {
      nome: clampRequiredStr(cat.nome, 120, 'Categoria'),
      nomeTraduzido: storeCfg.isStore ? '' : clampStr(cat.nome_traduzido, 120),
      icone: storeCfg.isStore ? storeCfg.categoryIconKey : clampRequiredStr(cat.icone, 40, 'utensils'),
      descricao: clampStr(cat.descricao, 500),
      ordem: clampNum(cat.ordem ?? cIdx, 0, 1000),
      updatedAt: serverTimestamp(),
    };
    if (existingCatIds.has(cid)) {
      headerAndCatOps.push({ kind: 'update', ref: catRef, data: catUpdateData });
    } else {
      headerAndCatOps.push({
        kind: 'set',
        ref: catRef,
        data: {
          slug,
          ownerId: uid,
          ...catUpdateData,
          createdAt: serverTimestamp(),
        },
      });
    }
  }

  for (let i = 0; i < headerAndCatOps.length; i += 400) {
    const batch = writeBatch(db);
    for (const op of headerAndCatOps.slice(i, i + 400)) {
      if (op.kind === 'set') batch.set(op.ref, op.data);
      else batch.update(op.ref, op.data);
    }
    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, sitePath);
    }
  }

  // 3) Escreve itens em /published_sites/{slug}/items
  const itemOps: BatchOp[] = [];
  for (const cat of menu.categorias) {
    const cid = String(cat.id || '');
    if (!cid) continue;
    const items = cat.itens || [];
    for (let iIdx = 0; iIdx < items.length; iIdx += 1) {
      const item = items[iIdx];
      const iid = String(item.id || '');
      if (!iid) continue;
      const itemRef = doc(db, 'published_sites', slug, 'items', iid);
      const imgUrl = clampStr(item.imagem_url, 500);
      const itemUpdateData: Record<string, unknown> = {
        nome: clampRequiredStr(item.nome, 140, storeCfg.texts.newItemDefaultName),
        descricao: clampStr(item.descricao, 600),
        preco: clampNum(item.preco, 0, 1000000),
        imagemUrl: imgUrl,
        imagemFonte: normalizeImageSource(item.imagem_fonte, Boolean(imgUrl)),
        maisPedido: Boolean(item.mais_pedido),
        especialidade: Boolean(item.especialidade),
        disponivel: true,
        ordem: clampNum(item.ordem ?? iIdx, 0, 5000),
        ...buildItemExtrasForFirestore(item),
        updatedAt: serverTimestamp(),
      };
      if (existingItemsMap.get(iid) === cid) {
        itemOps.push({ kind: 'update', ref: itemRef, data: itemUpdateData });
      } else {
        itemOps.push({
          kind: 'set',
          ref: itemRef,
          data: {
            slug,
            categoryId: cid,
            ownerId: uid,
            ...itemUpdateData,
            createdAt: serverTimestamp(),
          },
        });
      }
    }
  }

  for (let i = 0; i < itemOps.length; i += 400) {
    const batch = writeBatch(db);
    for (const op of itemOps.slice(i, i + 400)) {
      if (op.kind === 'set') batch.set(op.ref, op.data);
      else batch.update(op.ref, op.data);
    }
    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `${sitePath}/items`);
    }
  }
}

async function syncMenuStatsFromSubcollections(uid: string, menuId: string, nextMode?: ImageMode): Promise<void> {
  const catPath = `menus/${menuId}/categories`;
  const itemPath = `menus/${menuId}/items`;
  let catCount = 0;
  let totalItens = 0;
  let itensComImagem = 0;

  try {
    const catSnap = await getDocs(
      query(collection(db, 'menus', menuId, 'categories'), where('ownerId', '==', uid), limit(1000))
    );
    catCount = catSnap.size;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, catPath);
  }

  try {
    const itemSnap = await getDocs(
      query(collection(db, 'menus', menuId, 'items'), where('ownerId', '==', uid), limit(1000))
    );
    itemSnap.forEach((d) => {
      totalItens += 1;
      const url = String(d.data().imagemUrl || '').trim();
      if (url.length > 0) itensComImagem += 1;
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, itemPath);
  }

  const menuPath = `menus/${menuId}`;
  try {
    const patch: Record<string, unknown> = {
      totalItens: clampNum(totalItens, 0, 10000),
      itensComImagem: clampNum(itensComImagem, 0, 10000),
      itensSemImagem: clampNum(Math.max(0, totalItens - itensComImagem), 0, 10000),
      totalCategorias: clampNum(catCount, 0, 1000),
      updatedAt: serverTimestamp(),
    };
    if (nextMode) {
      patch.modoImagem = nextMode;
    }
    await updateDoc(doc(db, 'menus', menuId), patch);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, menuPath);
  }
}

export async function listMenusFromFirestore(
  uid: string,
  storeType?: StoreType
): Promise<MenuSummary[]> {
  const path = 'menus';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(100));
    const snap = await getDocs(q);
    const list = snap.docs
      .map((d) => mapDocToSummary(d.id, d.data()))
      .filter((m) => (storeType ? m.store_type === storeType : true))
      .sort((a, b) => b.atualizado_em.localeCompare(a.atualizado_em));
    return list;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function getFullMenuFromFirestore(uid: string, menuId: string): Promise<FullMenu | null> {
  const menuPath = `menus/${menuId}`;
  let menuSnap;
  try {
    menuSnap = await getDoc(doc(db, 'menus', menuId));
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, menuPath);
  }

  if (!menuSnap.exists()) return null;
  const summary = mapDocToSummary(menuSnap.id, menuSnap.data());
  if (summary.usuario_id !== uid) return null;

  const storeCfg = getStoreConfig(summary.store_type);
  const catPath = `menus/${menuId}/categories`;
  const itemPath = `menus/${menuId}/items`;

  let catDocs;
  try {
    const snap = await getDocs(
      query(collection(db, 'menus', menuId, 'categories'), where('ownerId', '==', uid), limit(200))
    );
    catDocs = snap.docs;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, catPath);
  }

  let itemDocs;
  try {
    const snap = await getDocs(
      query(collection(db, 'menus', menuId, 'items'), where('ownerId', '==', uid), limit(1000))
    );
    itemDocs = snap.docs;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, itemPath);
  }

  const itemsByCat = new Map<string, MenuItem[]>();
  for (const d of itemDocs) {
    const data = d.data();
    const catId = String(data.categoryId || '');
    const list = itemsByCat.get(catId) || [];
    list.push({
      id: d.id,
      categoria_id: catId,
      nome: String(data.nome || ''),
      descricao: String(data.descricao || ''),
      preco: Number(data.preco || 0),
      imagem_url: String(data.imagemUrl || ''),
      imagem_fonte: normalizeImageSource(data.imagemFonte, Boolean(data.imagemUrl)),
      mais_pedido: Boolean(data.maisPedido),
      especialidade: Boolean(data.especialidade),
      ordem: Number(data.ordem || 0),
      ...extractItemExtrasFromData(data),
    });
    itemsByCat.set(catId, list);
  }

  const categorias: MenuCategory[] = catDocs
    .map((d) => {
      const data = d.data();
      const catItems = (itemsByCat.get(d.id) || []).sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0));
      return {
        id: d.id,
        cardapio_id: menuId,
        nome: String(data.nome || ''),
        nome_traduzido: storeCfg.isStore ? '' : String(data.nomeTraduzido || ''),
        icone: storeCfg.isStore ? storeCfg.categoryIconKey : String(data.icone || 'utensils'),
        descricao: String(data.descricao || ''),
        ordem: Number(data.ordem || 0),
        itens: catItems,
      };
    })
    .sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0));

  const stats = computeStatsFromCategories(categorias);

  return {
    ...summary,
    stats: {
      total_itens: stats.totalItens,
      itens_com_imagem: stats.itensComImagem,
      itens_sem_imagem: stats.itensSemImagem,
      total_categorias: stats.totalCategorias,
    },
    categorias,
  };
}

export async function getPublishedSiteBySlugFromFirestore(slug: string): Promise<FullMenu | null> {
  const safeSlug = slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (!safeSlug) return null;

  const sitePath = `published_sites/${safeSlug}`;
  let siteSnap;
  try {
    siteSnap = await getDoc(doc(db, 'published_sites', safeSlug));
  } catch (err) {
    const msg = err instanceof Error ? err.message.toLowerCase() : '';
    if (msg.includes('permission') || msg.includes('missing or insufficient')) {
      return null;
    }
    handleFirestoreError(err, OperationType.GET, sitePath);
  }

  if (!siteSnap.exists()) return null;
  const siteData = siteSnap.data();
  if (siteData.publicado !== true) return null;

  const menuId = String(siteData.menuId || safeSlug);
  const summary = mapDocToSummary(menuId, siteData);
  const storeCfg = getStoreConfig(summary.store_type);

  let catDocs;
  try {
    const snap = await getDocs(query(collection(db, 'published_sites', safeSlug, 'categories'), limit(200)));
    catDocs = snap.docs;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `${sitePath}/categories`);
  }

  let itemDocs;
  try {
    const snap = await getDocs(query(collection(db, 'published_sites', safeSlug, 'items'), limit(1000)));
    itemDocs = snap.docs;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `${sitePath}/items`);
  }

  const itemsByCat = new Map<string, MenuItem[]>();
  for (const d of itemDocs) {
    const data = d.data();
    const catId = String(data.categoryId || '');
    const list = itemsByCat.get(catId) || [];
    list.push({
      id: d.id,
      categoria_id: catId,
      nome: String(data.nome || ''),
      descricao: String(data.descricao || ''),
      preco: Number(data.preco || 0),
      imagem_url: String(data.imagemUrl || ''),
      imagem_fonte: normalizeImageSource(data.imagemFonte, Boolean(data.imagemUrl)),
      mais_pedido: Boolean(data.maisPedido),
      especialidade: Boolean(data.especialidade),
      ordem: Number(data.ordem || 0),
      ...extractItemExtrasFromData(data),
    });
    itemsByCat.set(catId, list);
  }

  const categorias: MenuCategory[] = catDocs
    .map((d) => {
      const data = d.data();
      const catItems = (itemsByCat.get(d.id) || []).sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0));
      return {
        id: d.id,
        cardapio_id: menuId,
        nome: String(data.nome || ''),
        nome_traduzido: storeCfg.isStore ? '' : String(data.nomeTraduzido || ''),
        icone: storeCfg.isStore ? storeCfg.categoryIconKey : String(data.icone || 'utensils'),
        descricao: String(data.descricao || ''),
        ordem: Number(data.ordem || 0),
        itens: catItems,
      };
    })
    .sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0));

  const stats = computeStatsFromCategories(categorias);

  return {
    ...summary,
    slug: safeSlug,
    publicado: 1,
    stats: {
      total_itens: stats.totalItens,
      itens_com_imagem: stats.itensComImagem,
      itens_sem_imagem: stats.itensSemImagem,
      total_categorias: stats.totalCategorias,
    },
    categorias,
  };
}

export async function createMenuInFirestore(
  uid: string,
  payload: {
    store_type?: StoreType;
    nome_restaurante: string;
    subtitulo: string;
    descricao_experiencia: string;
    endereco: string;
    horario_funcionamento: string;
    modelo_tema: ThemeModel;
    visual_model?: string;
    cor_destaque: string;
    theme?: SiteThemeOverrides;
    modo_imagem: ImageMode;
    reviewsEnabled?: boolean;
    recebimento?: StoreRecebimento;
    publicado: boolean;
    categorias: MenuCategory[];
  }
): Promise<FullMenu> {
  const storeType = resolveStoreType(payload.store_type);
  const storeCfg = getStoreConfig(storeType);
  const storeVisual = storeType !== 'food' ? resolveStoreVisualModel(storeType, payload.visual_model) : null;
  const modoImagem = normalizeImageMode(payload.modo_imagem);

  // Deduplicação de imagens em modo automático ('all')
  const usedUrls: string[] = [];
  for (const cat of payload.categorias) {
    for (const item of cat.itens || []) {
      if (modoImagem !== 'none' && item.imagem_url) {
        usedUrls.push(item.imagem_url);
      }
    }
  }

  const resolvedCats: MenuCategory[] = [];
  for (let cIdx = 0; cIdx < payload.categorias.length; cIdx += 1) {
    const cat = payload.categorias[cIdx];
    const items: MenuItem[] = [];
    for (let iIdx = 0; iIdx < (cat.itens || []).length; iIdx += 1) {
      const item = cat.itens[iIdx];
      let imagemUrl = clampStr(item.imagem_url, 500);
      let imagemFonte: ImageSource = normalizeImageSource(item.imagem_fonte, Boolean(imagemUrl));

      if (modoImagem === 'none') {
        imagemUrl = '';
        imagemFonte = 'none';
      } else if (modoImagem === 'all' && !imagemUrl) {
        try {
          const found = await api.searchImages(item.nome, 8, {
            category: cat.nome,
            exclude: usedUrls,
            storeType,
          });
          const picked =
            storeType === 'petshop'
              ? found.photos.find((p) => !usedUrls.includes(p.url))
              : found.photos.find((p) => !usedUrls.includes(p.url)) || found.photos[0];
          if (picked?.url) {
            usedUrls.push(picked.url);
            imagemUrl = clampStr(picked.url, 500);
            imagemFonte = 'stock';
          }
        } catch {
          // segue sem imagem caso a busca falhe
        }
      }

      const extras = buildItemExtrasForFirestore(item);
      items.push({
        nome: clampRequiredStr(item.nome, 140, storeCfg.texts.newItemDefaultName),
        descricao: clampStr(item.descricao, 600),
        preco: clampNum(item.preco, 0, 1000000),
        imagem_url: imagemUrl,
        imagem_fonte: imagemFonte,
        mais_pedido: Boolean(item.mais_pedido),
        especialidade: Boolean(item.especialidade),
        ordem: clampNum(iIdx, 0, 5000),
        ...extractItemExtrasFromData(extras),
      });
    }

    resolvedCats.push({
      nome: clampRequiredStr(cat.nome, 120, 'Categoria'),
      nome_traduzido: storeCfg.isStore ? '' : clampStr(cat.nome_traduzido, 120),
      icone: storeCfg.isStore ? storeCfg.categoryIconKey : clampRequiredStr(cat.icone, 40, 'utensils'),
      descricao: clampStr(cat.descricao, 500),
      ordem: clampNum(cIdx, 0, 1000),
      itens: items,
    });
  }

  const menuRef = doc(collection(db, 'menus'));
  const menuId = menuRef.id;
  const nomeRestaurante = clampRequiredStr(payload.nome_restaurante, 120, 'Novo Site');
  const shouldPublish = payload.publicado !== false;
  const slug = shouldPublish
    ? await findAvailablePublishedSlug(nomeRestaurante, menuId)
    : makeSlug(nomeRestaurante, true);
  const stats = computeStatsFromCategories(resolvedCats);

  const currentOwnerEmail = clampStr(normalizeEmail(auth.currentUser?.email), 200);
  const sanitizedTheme = sanitizeThemeOverrides(payload.theme);

  const menuDoc = {
    ownerId: uid,
    ...(currentOwnerEmail ? { ownerEmail: currentOwnerEmail } : {}),
    slug,
    storeType,
    nomeRestaurante,
    subtitulo: clampStr(payload.subtitulo, 200),
    descricaoExperiencia: clampStr(payload.descricao_experiencia, 1000),
    endereco: clampStr(payload.endereco, 240),
    horarioFuncionamento: clampStr(payload.horario_funcionamento, 160),
    modeloTema: storeVisual ? storeVisual.baseTheme : normalizeTheme(payload.modelo_tema),
    visualModel: storeVisual ? clampStr(storeVisual.id, 80) : '',
    corDestaque: sanitizeHexColor(sanitizedTheme?.accent || (storeVisual ? storeVisual.accent : payload.cor_destaque)),
    ...(sanitizedTheme ? { theme: sanitizedTheme } : {}),
    modoImagem,
    reviewsEnabled: payload.reviewsEnabled !== false,
    ...(storeType !== 'food' && sanitizeStoreRecebimento(payload.recebimento)
      ? { recebimento: sanitizeStoreRecebimento(payload.recebimento) }
      : {}),
    publicado: shouldPublish,
    totalItens: stats.totalItens,
    itensComImagem: stats.itensComImagem,
    itensSemImagem: stats.itensSemImagem,
    totalCategorias: stats.totalCategorias,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const allOps: Array<{ ref: ReturnType<typeof doc>; data: Record<string, unknown> }> = [
    { ref: menuRef, data: menuDoc },
  ];

  for (const cat of resolvedCats) {
    const catRef = doc(collection(db, 'menus', menuId, 'categories'));
    cat.id = catRef.id;
    cat.cardapio_id = menuId;
    allOps.push({
      ref: catRef,
      data: {
        menuId,
        ownerId: uid,
        nome: cat.nome,
        nomeTraduzido: cat.nome_traduzido,
        icone: cat.icone,
        descricao: cat.descricao,
        ordem: cat.ordem ?? 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
    });

    for (const item of cat.itens) {
      const itemRef = doc(collection(db, 'menus', menuId, 'items'));
      item.id = itemRef.id;
      item.categoria_id = catRef.id;
      allOps.push({
        ref: itemRef,
        data: {
          menuId,
          categoryId: catRef.id,
          ownerId: uid,
          nome: item.nome,
          descricao: item.descricao,
          preco: item.preco,
          imagemUrl: item.imagem_url,
          imagemFonte: item.imagem_fonte,
          maisPedido: Boolean(item.mais_pedido),
          especialidade: Boolean(item.especialidade),
          disponivel: true,
          ordem: item.ordem ?? 0,
          ...buildItemExtrasForFirestore(item),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
      });
    }
  }

  for (let i = 0; i < allOps.length; i += 400) {
    const slice = allOps.slice(i, i + 400);
    const batch = writeBatch(db);
    for (const op of slice) {
      batch.set(op.ref, op.data);
    }
    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `menus/${menuId}`);
    }
  }

  const created = await getFullMenuFromFirestore(uid, menuId);
  if (!created) {
    throw new Error('Não foi possível carregar o registro recém-criado no Firestore.');
  }

  if (shouldPublish) {
    await syncPublishedSiteDocs(uid, created);
    await syncSnapshotBestEffort(created);
  }
  return created;
}

export async function publishMenuInFirestore(
  uid: string,
  menuId: string,
  options?: {
    stagedPhotos?: Record<string, CompressedTwoVersions>;
    migratedItemIds?: string[];
  }
): Promise<FullMenu> {
  const existing = await getFullMenuFromFirestore(uid, menuId);
  if (!existing) {
    throw new Error('Site não encontrado.');
  }

  // Se houver fotos migradas ou recém-comprimidas em staging, atualiza imagemUrl para fsphoto:{itemId}
  const stagedMap = options?.stagedPhotos || {};
  const migratedSet = new Set<string>([
    ...(options?.migratedItemIds || []),
    ...Object.keys(stagedMap),
  ]);
  if (migratedSet.size > 0) {
    for (const cat of existing.categorias) {
      for (const item of cat.itens || []) {
        const iid = String(item.id || '');
        if (!iid || !migratedSet.has(iid)) continue;
        const refUrl = makeFsPhotoRef(iid);
        if (item.imagem_url !== refUrl || item.imagem_fonte !== 'upload') {
          try {
            await updateDoc(doc(db, 'menus', menuId, 'items', iid), {
              imagemUrl: refUrl,
              imagemFonte: 'upload',
              updatedAt: serverTimestamp(),
            });
            item.imagem_url = refUrl;
            item.imagem_fonte = 'upload';
          } catch (err) {
            handleFirestoreError(err, OperationType.UPDATE, `menus/${menuId}/items/${iid}`);
          }
        }
      }
    }
  }

  // Ao republicar ("Atualizar publicação"), mantém EXATAMENTE o mesmo link/slug já publicado
  const alreadyPublished = Boolean(existing.publicado);
  const cleanExistingSlug = (existing.slug || '').trim().toLowerCase();
  let targetSlug = cleanExistingSlug;

  if (!alreadyPublished || !/^[a-z0-9-]+$/.test(cleanExistingSlug)) {
    targetSlug = await findAvailablePublishedSlug(existing.nome_restaurante, menuId);
  } else {
    // Confere se o slug atual não colide com outro menu
    try {
      const snap = await getDoc(doc(db, 'published_sites', cleanExistingSlug));
      if (snap.exists() && snap.data()?.menuId !== menuId) {
        targetSlug = await findAvailablePublishedSlug(existing.nome_restaurante, menuId);
      }
    } catch {
      targetSlug = await findAvailablePublishedSlug(existing.nome_restaurante, menuId);
    }
  }

  const currentOwnerEmail = clampStr(normalizeEmail(auth.currentUser?.email), 200);
  const menuPath = `menus/${menuId}`;
  try {
    await updateDoc(doc(db, 'menus', menuId), {
      ...(currentOwnerEmail ? { ownerEmail: currentOwnerEmail } : {}),
      slug: targetSlug,
      publicado: true,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, menuPath);
  }

  const updatedMenu: FullMenu = {
    ...existing,
    slug: targetSlug,
    publicado: 1,
  };

  await syncPublishedSiteDocs(uid, updatedMenu);

  // Sincronização incremental das fotos em duas versões (miniatura 160px + grande 360px)
  const activeItemIds = updatedMenu.categorias
    .flatMap((c) => c.itens || [])
    .map((it) => getFsPhotoItemId(it.imagem_url))
    .filter((id): id is string => Boolean(id));

  await syncSitePhotosToFirestore({
    ownerUid: uid,
    slug: targetSlug,
    activeItemIds,
    stagedPhotos: stagedMap,
  });

  await syncSnapshotBestEffort(updatedMenu);

  const reloaded = await getFullMenuFromFirestore(uid, menuId);
  return reloaded || updatedMenu;
}

export async function unpublishMenuInFirestore(uid: string, menuId: string): Promise<FullMenu> {
  const existing = await getFullMenuFromFirestore(uid, menuId);
  if (!existing) {
    throw new Error('Site não encontrado.');
  }

  const menuPath = `menus/${menuId}`;
  try {
    await updateDoc(doc(db, 'menus', menuId), {
      publicado: false,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, menuPath);
  }

  if (existing.slug) {
    await deletePublishedSiteDocs(uid, existing.slug);
    await deleteSnapshotBestEffort(existing.slug);
  }

  const reloaded = await getFullMenuFromFirestore(uid, menuId);
  return reloaded || { ...existing, publicado: 0 };
}

export async function updateMenuInFirestore(
  uid: string,
  menuId: string,
  payload: Partial<{
    nome_restaurante: string;
    subtitulo: string;
    descricao_experiencia: string;
    endereco: string;
    horario_funcionamento: string;
    modelo_tema: ThemeModel;
    visual_model: string;
    cor_destaque: string;
    theme: SiteThemeOverrides | null;
    modo_imagem: ImageMode;
    reviewsEnabled: boolean;
    giftWrapPrice: number | null;
    paymentConfig: StorePaymentConfig | null;
    recebimento: StoreRecebimento | null;
    publicado: boolean;
  }>
): Promise<FullMenu> {
  const existing = await getFullMenuFromFirestore(uid, menuId);
  if (!existing) {
    throw new Error('Registro não encontrado.');
  }

  const storeType = resolveStoreType(existing.store_type);
  const storeVisual =
    storeType !== 'food'
      ? resolveStoreVisualModel(storeType, payload.visual_model ?? existing.visual_model)
      : null;

  const newName = clampRequiredStr(payload.nome_restaurante ?? existing.nome_restaurante, 120, existing.nome_restaurante);
  const nextPublished = payload.publicado === undefined ? Boolean(existing.publicado) : Boolean(payload.publicado);

  // Mantém o mesmo slug se o site já está publicado
  const newSlug =
    existing.publicado || nextPublished
      ? existing.slug
      : newName !== existing.nome_restaurante
        ? makeSlug(newName, true)
        : existing.slug;

  const currentOwnerEmail = clampStr(normalizeEmail(auth.currentUser?.email), 200);
  const resolvedTheme =
    payload.theme !== undefined
      ? sanitizeThemeOverrides(payload.theme)
      : sanitizeThemeOverrides(existing.theme);
  const themeFieldPatch: Record<string, unknown> =
    payload.theme !== undefined
      ? resolvedTheme
        ? { theme: resolvedTheme }
        : { theme: deleteField() }
      : {};
  const menuPath = `menus/${menuId}`;
  try {
    await updateDoc(doc(db, 'menus', menuId), {
      ...(currentOwnerEmail ? { ownerEmail: currentOwnerEmail } : {}),
      slug: newSlug,
      nomeRestaurante: newName,
      subtitulo: clampStr(payload.subtitulo ?? existing.subtitulo, 200),
      descricaoExperiencia: clampStr(payload.descricao_experiencia ?? existing.descricao_experiencia, 1000),
      endereco: clampStr(payload.endereco ?? existing.endereco, 240),
      horarioFuncionamento: clampStr(payload.horario_funcionamento ?? existing.horario_funcionamento, 160),
      modeloTema: storeVisual ? storeVisual.baseTheme : normalizeTheme(payload.modelo_tema ?? existing.modelo_tema),
      visualModel: storeVisual ? clampStr(storeVisual.id, 80) : '',
      corDestaque: sanitizeHexColor(
        resolvedTheme?.accent || (storeVisual ? storeVisual.accent : (payload.cor_destaque ?? existing.cor_destaque))
      ),
      ...themeFieldPatch,
      ...(payload.giftWrapPrice !== undefined
        ? sanitizeOptionalPrice(payload.giftWrapPrice) !== undefined
          ? { giftWrapPrice: sanitizeOptionalPrice(payload.giftWrapPrice) }
          : { giftWrapPrice: deleteField() }
        : {}),
      ...(payload.paymentConfig !== undefined
        ? sanitizeStorePaymentConfig(payload.paymentConfig)
          ? { paymentConfig: sanitizeStorePaymentConfig(payload.paymentConfig) }
          : { paymentConfig: deleteField() }
        : {}),
      ...(payload.recebimento !== undefined
        ? sanitizeStoreRecebimento(payload.recebimento)
          ? { recebimento: sanitizeStoreRecebimento(payload.recebimento) }
          : { recebimento: deleteField() }
        : {}),
      modoImagem: normalizeImageMode(payload.modo_imagem ?? existing.modo_imagem),
      reviewsEnabled: payload.reviewsEnabled === undefined ? existing.reviewsEnabled !== false : Boolean(payload.reviewsEnabled),
      publicado: nextPublished,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, menuPath);
  }

  const updated = await getFullMenuFromFirestore(uid, menuId);
  if (!updated) throw new Error('Erro ao recarregar registro atualizado.');

  if (nextPublished) {
    await syncPublishedSiteDocs(uid, updated);
    await syncSnapshotBestEffort(updated);
  } else if (existing.publicado && !nextPublished && existing.slug) {
    await deletePublishedSiteDocs(uid, existing.slug);
    await deleteSnapshotBestEffort(existing.slug);
  }

  return updated;
}

export async function duplicateMenuInFirestore(uid: string, menuId: string): Promise<FullMenu> {
  const source = await getFullMenuFromFirestore(uid, menuId);
  if (!source) {
    throw new Error('Registro não encontrado.');
  }
  return createMenuInFirestore(uid, {
    store_type: source.store_type,
    nome_restaurante: `${source.nome_restaurante} (Cópia)`.slice(0, 120),
    subtitulo: source.subtitulo,
    descricao_experiencia: source.descricao_experiencia,
    endereco: source.endereco,
    horario_funcionamento: source.horario_funcionamento,
    modelo_tema: source.modelo_tema,
    visual_model: source.visual_model,
    cor_destaque: source.cor_destaque,
    theme: source.theme,
    modo_imagem: source.modo_imagem,
    reviewsEnabled: source.reviewsEnabled !== false,
    publicado: false,
    categorias: source.categorias,
  });
}

export async function deleteMenuInFirestore(uid: string, menuId: string, slug?: string): Promise<void> {
  if (slug) {
    await deletePublishedSiteDocs(uid, slug);
    await deleteAllSitePhotosFromFirestore(slug);
    await deleteSnapshotBestEffort(slug);
  }

  const refsToDelete: Array<ReturnType<typeof doc>> = [];
  for (const sub of ['items', 'categories', 'reviews'] as const) {
    const subPath = `menus/${menuId}/${sub}`;
    try {
      const q =
        sub === 'reviews'
          ? query(collection(db, 'menus', menuId, sub), limit(500))
          : query(collection(db, 'menus', menuId, sub), where('ownerId', '==', uid), limit(1000));
      const snap = await getDocs(q);
      snap.forEach((d) => refsToDelete.push(d.ref));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, subPath);
    }
  }

  for (let i = 0; i < refsToDelete.length; i += 400) {
    const slice = refsToDelete.slice(i, i + 400);
    const batch = writeBatch(db);
    for (const ref of slice) {
      batch.delete(ref);
    }
    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `menus/${menuId}`);
    }
  }

  const menuPath = `menus/${menuId}`;
  try {
    await deleteDoc(doc(db, 'menus', menuId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, menuPath);
  }
}

export async function addCategoryInFirestore(
  uid: string,
  menuId: string,
  payload: { nome: string; nome_traduzido?: string; icone?: string; descricao?: string }
): Promise<FullMenu> {
  const menu = await getFullMenuFromFirestore(uid, menuId);
  if (!menu) throw new Error('Registro não encontrado.');

  const storeCfg = getStoreConfig(menu.store_type);
  const catRef = doc(collection(db, 'menus', menuId, 'categories'));
  const catPath = `menus/${menuId}/categories/${catRef.id}`;
  try {
    await setDoc(catRef, {
      menuId,
      ownerId: uid,
      nome: clampRequiredStr(payload.nome, 120, 'Nova Categoria'),
      nomeTraduzido: storeCfg.isStore ? '' : clampStr(payload.nome_traduzido, 120),
      icone: storeCfg.isStore ? storeCfg.categoryIconKey : clampRequiredStr(payload.icone, 40, 'utensils'),
      descricao: clampStr(payload.descricao, 500),
      ordem: clampNum(menu.categorias.length, 0, 1000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, catPath);
  }

  await syncMenuStatsFromSubcollections(uid, menuId);
  const updated = await getFullMenuFromFirestore(uid, menuId);
  if (!updated) throw new Error('Erro ao recarregar após adicionar categoria.');
  if (updated.publicado) {
    await syncPublishedSiteDocs(uid, updated);
    await syncSnapshotBestEffort(updated);
  }
  return updated;
}

export async function addItemInFirestore(
  uid: string,
  menuId: string,
  categoryId: string,
  payload: {
    nome: string;
    descricao?: string;
    preco: number;
    imagem_url?: string;
    imagem_fonte?: ImageSource;
    mais_pedido?: boolean;
    especialidade?: boolean;
    para?: MenuItem['para'];
    porte_peso?: string;
  }
): Promise<FullMenu> {
  const menu = await getFullMenuFromFirestore(uid, menuId);
  if (!menu) throw new Error('Registro não encontrado.');

  const targetCat = menu.categorias.find((c) => String(c.id) === categoryId);
  const ordem = targetCat ? targetCat.itens.length : 0;
  const imgUrl = clampStr(payload.imagem_url, 500);
  const fonte = normalizeImageSource(payload.imagem_fonte, Boolean(imgUrl));

  const itemRef = doc(collection(db, 'menus', menuId, 'items'));
  const itemPath = `menus/${menuId}/items/${itemRef.id}`;
  try {
    await setDoc(itemRef, {
      menuId,
      categoryId,
      ownerId: uid,
      nome: clampRequiredStr(payload.nome, 140, 'Novo Item'),
      descricao: clampStr(payload.descricao, 600),
      preco: clampNum(payload.preco, 0, 1000000),
      imagemUrl: imgUrl,
      imagemFonte: fonte,
      maisPedido: Boolean(payload.mais_pedido),
      especialidade: Boolean(payload.especialidade),
      disponivel: true,
      ordem: clampNum(ordem, 0, 5000),
      ...buildItemExtrasForFirestore(payload),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, itemPath);
  }

  const nextMode = imgUrl && menu.modo_imagem === 'none' ? 'pick' : undefined;
  await syncMenuStatsFromSubcollections(uid, menuId, nextMode);
  const updated = await getFullMenuFromFirestore(uid, menuId);
  if (!updated) throw new Error('Erro ao recarregar após adicionar item.');
  if (updated.publicado) {
    await syncPublishedSiteDocs(uid, updated);
    await syncSnapshotBestEffort(updated);
  }
  return updated;
}

export async function updateItemInFirestore(
  uid: string,
  menuId: string,
  itemId: string,
  payload: Partial<{
    nome: string;
    descricao: string;
    preco: number;
    imagem_url: string;
    imagem_fonte: ImageSource;
    mais_pedido: boolean;
    especialidade: boolean;
    para: MenuItem['para'];
    porte_peso: string;
  }>
): Promise<FullMenu> {
  const menu = await getFullMenuFromFirestore(uid, menuId);
  if (!menu) throw new Error('Registro não encontrado.');

  const current = menu.categorias.flatMap((c) => c.itens).find((it) => String(it.id) === itemId);
  if (!current) throw new Error('Item não encontrado.');

  const nextImgUrl =
    payload.imagem_url !== undefined ? clampStr(payload.imagem_url, 500) : clampStr(current.imagem_url, 500);
  const nextFonte: ImageSource =
    payload.imagem_url !== undefined
      ? nextImgUrl
        ? normalizeImageSource(
            payload.imagem_fonte ||
              (nextImgUrl.startsWith('/uploads/') || isFsPhotoRef(nextImgUrl) ? 'upload' : 'stock'),
            true
          )
        : 'none'
      : normalizeImageSource(current.imagem_fonte, Boolean(nextImgUrl));

  const hadFsPhoto = isFsPhotoRef(current.imagem_url);
  const hasFsPhoto = isFsPhotoRef(nextImgUrl);
  const mergedItemExtras: Partial<MenuItem> = {
    ...current,
    ...payload,
  };

  const itemPath = `menus/${menuId}/items/${itemId}`;
  try {
    await updateDoc(doc(db, 'menus', menuId, 'items', itemId), {
      nome: clampRequiredStr(payload.nome ?? current.nome, 140, current.nome),
      descricao: clampStr(payload.descricao ?? current.descricao, 600),
      preco: clampNum(payload.preco ?? current.preco, 0, 1000000),
      imagemUrl: nextImgUrl,
      imagemFonte: nextFonte,
      maisPedido: payload.mais_pedido !== undefined ? Boolean(payload.mais_pedido) : Boolean(current.mais_pedido),
      especialidade: payload.especialidade !== undefined ? Boolean(payload.especialidade) : Boolean(current.especialidade),
      ...buildItemExtrasForFirestore(mergedItemExtras),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, itemPath);
  }

  if (hadFsPhoto && !hasFsPhoto && menu.publicado && menu.slug) {
    await deleteSingleItemPhotoFromFirestore({
      ownerUid: uid,
      slug: menu.slug,
      itemId,
    });
  }

  const nextMode = nextImgUrl && menu.modo_imagem === 'none' ? 'pick' : undefined;
  await syncMenuStatsFromSubcollections(uid, menuId, nextMode);
  const updated = await getFullMenuFromFirestore(uid, menuId);
  if (!updated) throw new Error('Erro ao recarregar após atualizar item.');
  if (updated.publicado) {
    await syncPublishedSiteDocs(uid, updated);
    await syncSnapshotBestEffort(updated);
  }
  return updated;
}

export async function deleteItemInFirestore(uid: string, menuId: string, itemId: string): Promise<FullMenu> {
  const existingMenu = await getFullMenuFromFirestore(uid, menuId);
  const existingItem = existingMenu?.categorias
    .flatMap((c) => c.itens || [])
    .find((it) => String(it.id) === itemId);

  const itemPath = `menus/${menuId}/items/${itemId}`;
  try {
    await deleteDoc(doc(db, 'menus', menuId, 'items', itemId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, itemPath);
  }

  if (existingMenu?.publicado && existingMenu.slug && existingItem && isFsPhotoRef(existingItem.imagem_url)) {
    await deleteSingleItemPhotoFromFirestore({
      ownerUid: uid,
      slug: existingMenu.slug,
      itemId,
    });
  }

  await syncMenuStatsFromSubcollections(uid, menuId);
  const updated = await getFullMenuFromFirestore(uid, menuId);
  if (!updated) throw new Error('Erro ao recarregar após remover item.');
  if (updated.publicado) {
    await syncPublishedSiteDocs(uid, updated);
    await syncSnapshotBestEffort(updated);
  }
  return updated;
}

export interface FirestoreItemReview {
  id: string;
  itemId: string;
  authorId: string;
  authorName: string;
  stars: number;
  comment: string;
  dateLabel: string;
}

function mapReviewDocs(docs: Array<{ id: string; data: () => DocumentData }>): FirestoreItemReview[] {
  return docs.map((d) => {
    const data = d.data();
    const created = data.createdAt instanceof Timestamp ? data.createdAt.toDate() : null;
    const dateLabel = created
      ? created.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
      : 'Agora';
    return {
      id: d.id,
      itemId: String(data.itemId || ''),
      authorId: String(data.authorId || ''),
      authorName: String(data.authorName || 'Cliente'),
      stars: clampNum(data.stars, 1, 5, 5),
      comment: String(data.comment || ''),
      dateLabel,
    };
  });
}

export async function listMenuReviewsFromFirestore(menuId: string): Promise<FirestoreItemReview[]> {
  const revPath = `menus/${menuId}/reviews`;
  try {
    const snap = await getDocs(query(collection(db, 'menus', menuId, 'reviews'), limit(300)));
    return mapReviewDocs(snap.docs);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, revPath);
  }
}

export async function listPublishedReviewsFromFirestore(slug: string): Promise<FirestoreItemReview[]> {
  const safeSlug = slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (!safeSlug) return [];
  const revPath = `published_sites/${safeSlug}/reviews`;
  try {
    const snap = await getDocs(query(collection(db, 'published_sites', safeSlug, 'reviews'), limit(300)));
    return mapReviewDocs(snap.docs);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, revPath);
  }
}

export async function submitMenuReviewToFirestore(params: {
  uid: string;
  authorName: string;
  menuId: string;
  itemId: string;
  stars: number;
  comment: string;
}): Promise<void> {
  const safeItemId = params.itemId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60) || 'item';
  const reviewId = `${safeItemId}_${params.uid}`.slice(0, 128);
  const revPath = `menus/${params.menuId}/reviews/${reviewId}`;
  const revRef = doc(db, 'menus', params.menuId, 'reviews', reviewId);

  try {
    const existingSnap = await getDoc(revRef);
    const authorName = clampRequiredStr(params.authorName, 80, 'Você');
    const stars = clampNum(params.stars, 1, 5, 5);
    const comment = clampStr(params.comment, 500);

    if (!existingSnap.exists()) {
      await setDoc(revRef, {
        menuId: params.menuId,
        itemId: params.itemId,
        authorId: params.uid,
        authorName,
        stars,
        comment,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(revRef, {
        authorName,
        stars,
        comment,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, revPath);
  }
}

export async function submitPublishedReviewToFirestore(params: {
  uid?: string;
  authorName: string;
  slug: string;
  itemId: string;
  stars: number;
  comment: string;
}): Promise<void> {
  const safeSlug = params.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (!safeSlug) throw new Error('Slug inválido.');
  const safeItemId = params.itemId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 60) || 'item';
  const safeAuthorId =
    (params.uid || `guest_${Date.now().toString(36)}`).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'guest';
  const reviewId = `${safeItemId}_${safeAuthorId}`.slice(0, 128);
  const revPath = `published_sites/${safeSlug}/reviews/${reviewId}`;
  const revRef = doc(db, 'published_sites', safeSlug, 'reviews', reviewId);

  try {
    const existingSnap = await getDoc(revRef);
    const authorName = clampRequiredStr(params.authorName, 80, 'Cliente');
    const stars = clampNum(params.stars, 1, 5, 5);
    const comment = clampStr(params.comment, 500);

    if (!existingSnap.exists()) {
      await setDoc(revRef, {
        slug: safeSlug,
        itemId: params.itemId,
        authorId: safeAuthorId,
        authorName,
        stars,
        comment,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else if (auth.currentUser && existingSnap.data()?.authorId === auth.currentUser.uid) {
      await updateDoc(revRef, {
        authorName,
        stars,
        comment,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, revPath);
  }
}
