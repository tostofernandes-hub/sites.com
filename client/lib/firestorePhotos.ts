/**
 * /client/lib/firestorePhotos.ts
 * Persistência econômica de fotos próprias no Firestore em duas versões:
 * - Miniaturas (160px): empacotadas em até 700 KB em sites/{slug}/photoPacks/thumbs1, thumbs2...
 * - Fotos grandes (360px): 1 documento por item em sites/{slug}/photosLarge/{itemId}
 * Sincronização incremental (reava só o que mudou), exclusão total ao despublicar
 * e leitura pública com cache em memória (5 min para miniaturas, 30 min para grande), sem onSnapshot.
 */
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { sanitizePhotoDocId } from '../../shared/imageUrls.ts';
import { db } from './firebase.ts';
import {
  byteLengthUtf8,
  computeContentHash,
  MAX_THUMB_PACK_BYTES,
  type CompressedTwoVersions,
} from './imageCompression.ts';

const THUMB_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutos
const LARGE_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutos
const THUMB_PACK_PREFIX = 'thumbs';

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const thumbPackCache = new Map<string, CacheEntry<Record<string, string>>>();
const largePhotoCache = new Map<string, CacheEntry<string | null>>();

export interface ThumbPackPayload {
  packId: string;
  packIndex: number;
  items: Record<string, string>;
  byteSize: number;
  hash: string;
}

export interface SitePhotosEditorSnapshot {
  thumbMap: Record<string, string>;
  thumbBytesByItem: Record<string, number>;
  largeBytesByItem: Record<string, number>;
  largeHashByItem: Record<string, string>;
  totalBytes: number;
}

export function invalidateSitePhotoCache(slug: string): void {
  const clean = slug.trim().toLowerCase();
  if (!clean) return;
  thumbPackCache.delete(clean);
  const prefix = `${clean}::`;
  for (const key of largePhotoCache.keys()) {
    if (key.startsWith(prefix)) {
      largePhotoCache.delete(key);
    }
  }
}

export function packThumbnails(entries: Array<[string, string]>): ThumbPackPayload[] {
  const sorted = entries
    .map(([rawId, dataUrl]) => [sanitizePhotoDocId(rawId), dataUrl] as [string, string])
    .filter(([id, dataUrl]) => Boolean(id) && Boolean(dataUrl))
    .sort((a, b) => a[0].localeCompare(b[0]));

  const packs: ThumbPackPayload[] = [];
  let currentItems: Record<string, string> = {};
  let currentBytes = 0;

  const flush = () => {
    const keys = Object.keys(currentItems);
    if (keys.length === 0) return;
    const packIndex = packs.length + 1;
    const serialized = JSON.stringify(currentItems);
    const byteSize = byteLengthUtf8(serialized);
    const hash = computeContentHash(serialized);
    packs.push({
      packId: `${THUMB_PACK_PREFIX}${packIndex}`,
      packIndex,
      items: currentItems,
      byteSize,
      hash,
    });
    currentItems = {};
    currentBytes = 0;
  };

  for (const [id, dataUrl] of sorted) {
    const entryBytes = byteLengthUtf8(id) + byteLengthUtf8(dataUrl) + 8;
    if (currentBytes > 0 && currentBytes + entryBytes > MAX_THUMB_PACK_BYTES) {
      flush();
    }
    currentItems[id] = dataUrl;
    currentBytes += entryBytes;
  }
  flush();

  return packs;
}

function isThumbPackId(id: string): boolean {
  return /^thumbs[0-9]+$/.test(id);
}

/**
 * Lê todas as miniaturas publicadas de um site (sem listener em tempo real), com cache de 5 minutos.
 */
export async function getSiteThumbnailsCached(slug: string): Promise<Record<string, string>> {
  const clean = slug.trim().toLowerCase();
  if (!clean) return {};
  const now = Date.now();
  const cached = thumbPackCache.get(clean);
  if (cached && cached.expiresAt > now) {
    return cached.value;
  }

  try {
    const snap = await getDocs(collection(db, 'sites', clean, 'photoPacks'));
    const map: Record<string, string> = {};
    for (const d of snap.docs) {
      if (!isThumbPackId(d.id)) continue;
      const items = d.data()?.items;
      if (items && typeof items === 'object') {
        for (const [itemId, dataUrl] of Object.entries(items)) {
          if (typeof dataUrl === 'string' && dataUrl.startsWith('data:image/')) {
            map[itemId] = dataUrl;
          }
        }
      }
    }
    thumbPackCache.set(clean, { value: map, expiresAt: now + THUMB_CACHE_TTL_MS });
    return map;
  } catch {
    return {};
  }
}

/**
 * Lê a foto grande (360px) de UM único item quando o modal é aberto, com cache de 30 minutos.
 */
export async function getLargePhotoCached(slug: string, itemId: string): Promise<string | null> {
  const cleanSlug = slug.trim().toLowerCase();
  const safeId = sanitizePhotoDocId(itemId);
  if (!cleanSlug || !safeId) return null;

  const cacheKey = `${cleanSlug}::${safeId}`;
  const now = Date.now();
  const cached = largePhotoCache.get(cacheKey);
  if (cached && cached.expiresAt > now) {
    return cached.value;
  }

  try {
    const snap = await getDoc(doc(db, 'sites', cleanSlug, 'photosLarge', safeId));
    const dataUrl = snap.exists() ? String(snap.data()?.dataUrl || '') : '';
    const value = dataUrl.startsWith('data:image/') ? dataUrl : null;
    largePhotoCache.set(cacheKey, { value, expiresAt: now + LARGE_CACHE_TTL_MS });
    return value;
  } catch {
    return null;
  }
}

/**
 * Carrega uso atual (bytes de miniaturas + grandes) para exibir no editor: "Fotos: 0,6 MB de 3 MB".
 */
export async function loadSitePhotosUsageForEditor(slug: string): Promise<SitePhotosEditorSnapshot> {
  const cleanSlug = slug.trim().toLowerCase();
  const empty: SitePhotosEditorSnapshot = {
    thumbMap: {},
    thumbBytesByItem: {},
    largeBytesByItem: {},
    largeHashByItem: {},
    totalBytes: 0,
  };
  if (!cleanSlug) return empty;

  try {
    const [packsSnap, largeSnap] = await Promise.all([
      getDocs(collection(db, 'sites', cleanSlug, 'photoPacks')),
      getDocs(collection(db, 'sites', cleanSlug, 'photosLarge')),
    ]);

    const thumbMap: Record<string, string> = {};
    const thumbBytesByItem: Record<string, number> = {};
    let totalBytes = 0;

    for (const d of packsSnap.docs) {
      if (!isThumbPackId(d.id)) continue;
      const items = d.data()?.items;
      if (items && typeof items === 'object') {
        for (const [itemId, dataUrl] of Object.entries(items)) {
          if (typeof dataUrl === 'string' && dataUrl.startsWith('data:image/')) {
            const bytes = byteLengthUtf8(dataUrl);
            thumbMap[itemId] = dataUrl;
            thumbBytesByItem[itemId] = bytes;
            totalBytes += bytes;
          }
        }
      }
    }

    const largeBytesByItem: Record<string, number> = {};
    const largeHashByItem: Record<string, string> = {};
    for (const d of largeSnap.docs) {
      const data = d.data();
      const bytes =
        typeof data?.byteSize === 'number'
          ? data.byteSize
          : typeof data?.dataUrl === 'string'
            ? byteLengthUtf8(data.dataUrl)
            : 0;
      largeBytesByItem[d.id] = bytes;
      if (typeof data?.hash === 'string') {
        largeHashByItem[d.id] = data.hash;
      }
      totalBytes += bytes;
    }

    return {
      thumbMap,
      thumbBytesByItem,
      largeBytesByItem,
      largeHashByItem,
      totalBytes,
    };
  } catch {
    return empty;
  }
}

/**
 * Sincroniza de forma incremental (regravando somente o que mudou) as miniaturas e fotos grandes de um site.
 * - `activeItemIds`: conjunto de IDs de itens que atualmente possuem foto própria (fsphoto:)
 * - `stagedPhotos`: fotos recém-comprimidas (ou migradas) que ainda não foram gravadas ou foram atualizadas
 * Preserva fotos já existentes no Firestore para os itens em `activeItemIds` que não mudaram.
 */
export async function syncSitePhotosToFirestore(params: {
  ownerUid: string;
  slug: string;
  activeItemIds: string[];
  stagedPhotos: Record<string, CompressedTwoVersions>;
}): Promise<{ writtenPacks: number; writtenLarge: number; deletedLarge: number; deletedPacks: number }> {
  const cleanSlug = params.slug.trim().toLowerCase();
  if (!cleanSlug) {
    return { writtenPacks: 0, writtenLarge: 0, deletedLarge: 0, deletedPacks: 0 };
  }

  const activeSet = new Set(params.activeItemIds.map((id) => sanitizePhotoDocId(id)).filter(Boolean));
  const stagedBySafeId: Record<string, CompressedTwoVersions> = {};
  for (const [rawId, value] of Object.entries(params.stagedPhotos || {})) {
    const safeId = sanitizePhotoDocId(rawId);
    if (safeId && activeSet.has(safeId)) {
      stagedBySafeId[safeId] = value;
    }
  }

  const [existingPacksSnap, existingLargeSnap] = await Promise.all([
    getDocs(collection(db, 'sites', cleanSlug, 'photoPacks')),
    getDocs(collection(db, 'sites', cleanSlug, 'photosLarge')),
  ]);

  // Reconstrói mapa existente de miniaturas e hashes
  const existingPackHashes = new Map<string, string>();
  const existingThumbs = new Map<string, string>();
  const existingThumbPackIds: string[] = [];

  for (const d of existingPacksSnap.docs) {
    if (!isThumbPackId(d.id)) continue;
    existingThumbPackIds.push(d.id);
    const data = d.data();
    if (typeof data?.hash === 'string') {
      existingPackHashes.set(d.id, data.hash);
    }
    if (data?.items && typeof data.items === 'object') {
      for (const [itemId, dataUrl] of Object.entries(data.items)) {
        if (typeof dataUrl === 'string' && dataUrl.startsWith('data:image/')) {
          existingThumbs.set(itemId, dataUrl);
        }
      }
    }
  }

  const existingLargeHashes = new Map<string, string>();
  const existingLargeIds: string[] = [];
  for (const d of existingLargeSnap.docs) {
    existingLargeIds.push(d.id);
    const hash = d.data()?.hash;
    if (typeof hash === 'string') {
      existingLargeHashes.set(d.id, hash);
    }
  }

  // Monta lista final de miniaturas apenas dos itens ativos
  const finalThumbEntries: Array<[string, string]> = [];
  for (const safeId of activeSet) {
    const staged = stagedBySafeId[safeId];
    if (staged) {
      finalThumbEntries.push([safeId, staged.thumbDataUrl]);
    } else if (existingThumbs.has(safeId)) {
      finalThumbEntries.push([safeId, existingThumbs.get(safeId)!]);
    }
  }

  const desiredPacks = packThumbnails(finalThumbEntries);
  const desiredPackIds = new Set(desiredPacks.map((p) => p.packId));

  let writtenPacks = 0;
  for (const pack of desiredPacks) {
    if (existingPackHashes.get(pack.packId) === pack.hash) continue;
    await setDoc(doc(db, 'sites', cleanSlug, 'photoPacks', pack.packId), {
      slug: cleanSlug,
      ownerId: params.ownerUid,
      packIndex: pack.packIndex,
      items: pack.items,
      byteSize: pack.byteSize,
      hash: pack.hash,
      updatedAt: serverTimestamp(),
    });
    writtenPacks += 1;
  }

  let deletedPacks = 0;
  for (const oldPackId of existingThumbPackIds) {
    if (!desiredPackIds.has(oldPackId)) {
      await deleteDoc(doc(db, 'sites', cleanSlug, 'photoPacks', oldPackId));
      deletedPacks += 1;
    }
  }

  let writtenLarge = 0;
  for (const [safeId, compressed] of Object.entries(stagedBySafeId)) {
    if (existingLargeHashes.get(safeId) === compressed.hash) continue;
    await setDoc(doc(db, 'sites', cleanSlug, 'photosLarge', safeId), {
      slug: cleanSlug,
      ownerId: params.ownerUid,
      itemId: safeId,
      dataUrl: compressed.largeDataUrl,
      mimeType: compressed.mimeType,
      byteSize: compressed.largeBytes,
      hash: compressed.hash,
      updatedAt: serverTimestamp(),
    });
    writtenLarge += 1;
  }

  let deletedLarge = 0;
  for (const oldItemId of existingLargeIds) {
    if (!activeSet.has(oldItemId)) {
      await deleteDoc(doc(db, 'sites', cleanSlug, 'photosLarge', oldItemId));
      deletedLarge += 1;
    }
  }

  invalidateSitePhotoCache(cleanSlug);
  return { writtenPacks, writtenLarge, deletedLarge, deletedPacks };
}

/**
 * Remove todas as miniaturas (thumbs*) e todas as fotos grandes ao despublicar ou excluir o site.
 */
export async function deleteAllSitePhotosFromFirestore(slug: string): Promise<void> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!cleanSlug) return;
  try {
    const [packsSnap, largeSnap] = await Promise.all([
      getDocs(collection(db, 'sites', cleanSlug, 'photoPacks')),
      getDocs(collection(db, 'sites', cleanSlug, 'photosLarge')),
    ]);
    await Promise.all([
      ...packsSnap.docs
        .filter((d) => isThumbPackId(d.id))
        .map((d) => deleteDoc(d.ref)),
      ...largeSnap.docs.map((d) => deleteDoc(d.ref)),
    ]);
  } catch {
    // ignora caso não haja fotos salvas ou site ainda não tenha sido publicado
  } finally {
    invalidateSitePhotoCache(cleanSlug);
  }
}

/**
 * Grava uma única foto grande e atualiza somente o pacote de miniatura correspondente (usado ao enviar
 * uma foto individual em um site já publicado).
 */
export async function saveSingleItemPhotoToFirestore(params: {
  ownerUid: string;
  slug: string;
  itemId: string;
  compressed: CompressedTwoVersions;
}): Promise<void> {
  const cleanSlug = params.slug.trim().toLowerCase();
  const safeId = sanitizePhotoDocId(params.itemId);
  if (!cleanSlug || !safeId) return;

  await setDoc(doc(db, 'sites', cleanSlug, 'photosLarge', safeId), {
    slug: cleanSlug,
    ownerId: params.ownerUid,
    itemId: safeId,
    dataUrl: params.compressed.largeDataUrl,
    mimeType: params.compressed.mimeType,
    byteSize: params.compressed.largeBytes,
    hash: params.compressed.hash,
    updatedAt: serverTimestamp(),
  });

  const existingPacksSnap = await getDocs(collection(db, 'sites', cleanSlug, 'photoPacks'));
  const existingPackHashes = new Map<string, string>();
  const thumbMap = new Map<string, string>();
  const existingThumbPackIds: string[] = [];

  for (const d of existingPacksSnap.docs) {
    if (!isThumbPackId(d.id)) continue;
    existingThumbPackIds.push(d.id);
    const data = d.data();
    if (typeof data?.hash === 'string') existingPackHashes.set(d.id, data.hash);
    if (data?.items && typeof data.items === 'object') {
      for (const [k, v] of Object.entries(data.items)) {
        if (typeof v === 'string' && v.startsWith('data:image/')) {
          thumbMap.set(k, v);
        }
      }
    }
  }

  thumbMap.set(safeId, params.compressed.thumbDataUrl);
  const desiredPacks = packThumbnails(Array.from(thumbMap.entries()));
  const desiredIds = new Set(desiredPacks.map((p) => p.packId));

  for (const pack of desiredPacks) {
    if (existingPackHashes.get(pack.packId) === pack.hash) continue;
    await setDoc(doc(db, 'sites', cleanSlug, 'photoPacks', pack.packId), {
      slug: cleanSlug,
      ownerId: params.ownerUid,
      packIndex: pack.packIndex,
      items: pack.items,
      byteSize: pack.byteSize,
      hash: pack.hash,
      updatedAt: serverTimestamp(),
    });
  }
  for (const oldId of existingThumbPackIds) {
    if (!desiredIds.has(oldId)) {
      await deleteDoc(doc(db, 'sites', cleanSlug, 'photoPacks', oldId));
    }
  }

  invalidateSitePhotoCache(cleanSlug);
}

/**
 * Remove a foto grande e a miniatura de um único item (quando trocada para banco de imagens,
 * deixada sem foto ou quando o item é excluído).
 */
export async function deleteSingleItemPhotoFromFirestore(params: {
  ownerUid: string;
  slug: string;
  itemId: string;
}): Promise<void> {
  const cleanSlug = params.slug.trim().toLowerCase();
  const safeId = sanitizePhotoDocId(params.itemId);
  if (!cleanSlug || !safeId) return;

  try {
    await deleteDoc(doc(db, 'sites', cleanSlug, 'photosLarge', safeId));
  } catch {
    // ignora se o doc não existia
  }

  try {
    const existingPacksSnap = await getDocs(collection(db, 'sites', cleanSlug, 'photoPacks'));
    const existingPackHashes = new Map<string, string>();
    const thumbMap = new Map<string, string>();
    const existingThumbPackIds: string[] = [];

    for (const d of existingPacksSnap.docs) {
      if (!isThumbPackId(d.id)) continue;
      existingThumbPackIds.push(d.id);
      const data = d.data();
      if (typeof data?.hash === 'string') existingPackHashes.set(d.id, data.hash);
      if (data?.items && typeof data.items === 'object') {
        for (const [k, v] of Object.entries(data.items)) {
          if (typeof v === 'string' && v.startsWith('data:image/')) {
            thumbMap.set(k, v);
          }
        }
      }
    }

    if (!thumbMap.has(safeId)) {
      invalidateSitePhotoCache(cleanSlug);
      return;
    }

    thumbMap.delete(safeId);
    const desiredPacks = packThumbnails(Array.from(thumbMap.entries()));
    const desiredIds = new Set(desiredPacks.map((p) => p.packId));

    for (const pack of desiredPacks) {
      if (existingPackHashes.get(pack.packId) === pack.hash) continue;
      await setDoc(doc(db, 'sites', cleanSlug, 'photoPacks', pack.packId), {
        slug: cleanSlug,
        ownerId: params.ownerUid,
        packIndex: pack.packIndex,
        items: pack.items,
        byteSize: pack.byteSize,
        hash: pack.hash,
        updatedAt: serverTimestamp(),
      });
    }
    for (const oldId of existingThumbPackIds) {
      if (!desiredIds.has(oldId)) {
        await deleteDoc(doc(db, 'sites', cleanSlug, 'photoPacks', oldId));
      }
    }
  } catch {
    // ignora erro silenciosamente se site não estiver publicado
  } finally {
    invalidateSitePhotoCache(cleanSlug);
  }
}
