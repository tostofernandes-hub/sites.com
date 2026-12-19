/**
 * /client/lib/firestoreAdmin.ts
 * Consultas e mutações exclusivas do painel Admin no Firestore:
 * - Gestão da coleção allowedEmails (adicionar, ativar/desativar, remover)
 * - Contadores gerais via getCountFromServer e consulta limitada
 * - Listagem paginada (20 por página) de sites publicados sem listeners em tempo real e sem índices compostos
 * - Ações administrativas de Despublicar e Apagar qualquer site
 */
import {
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { normalizeEmail } from '../../shared/adminConfig.ts';
import { resolveStoreType, type StoreType } from '../../shared/storeTypes.ts';
import { db, handleFirestoreError, OperationType, sendResetPasswordEmail } from './firebase.ts';

export interface AllowedEmailRecord {
  email: string;
  active: boolean;
  note: string;
  addedBy: string;
  createdAtIso: string;
}

export interface AdminPublishedSiteRecord {
  menuId: string;
  ownerId: string;
  ownerEmail: string;
  nomeRestaurante: string;
  storeType: StoreType;
  slug: string;
  updatedAtIso: string;
}

export interface AdminCounters {
  totalAllowedActive: number;
  totalAllowedAll: number;
  totalPublished: number;
  byType: Record<StoreType, number>;
}

function toIsoDate(ts: unknown): string {
  if (ts instanceof Timestamp) return ts.toDate().toISOString();
  if (typeof ts === 'string') return ts;
  return new Date().toISOString();
}

export async function listAllowedEmailsFromFirestore(): Promise<AllowedEmailRecord[]> {
  const path = 'allowedEmails';
  try {
    const snap = await getDocs(query(collection(db, path), limit(250)));
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          email: String(data.email || d.id).toLowerCase(),
          active: data.active === true,
          note: String(data.note || ''),
          addedBy: String(data.addedBy || ''),
          createdAtIso: toIsoDate(data.createdAt),
        };
      })
      .sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function addOrReactivateAllowedEmail(params: {
  email: string;
  note: string;
  adminEmail: string;
}): Promise<void> {
  const normalized = normalizeEmail(params.email);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(normalized) || normalized.length > 200) {
    throw new Error('Informe um e-mail válido.');
  }
  const safeNote = String(params.note || '').trim().slice(0, 300);
  const safeAdmin = normalizeEmail(params.adminEmail).slice(0, 200);
  const ref = doc(db, 'allowedEmails', normalized);
  const path = `allowedEmails/${normalized}`;

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        active: true,
        note: safeNote,
        addedBy: safeAdmin || String(existing.data().addedBy || ''),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        email: normalized,
        active: true,
        note: safeNote,
        addedBy: safeAdmin,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function toggleAllowedEmailActive(email: string, nextActive: boolean): Promise<void> {
  const normalized = normalizeEmail(email);
  const path = `allowedEmails/${normalized}`;
  try {
    await updateDoc(doc(db, 'allowedEmails', normalized), {
      active: nextActive,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function removeAllowedEmail(email: string): Promise<void> {
  const normalized = normalizeEmail(email);
  const path = `allowedEmails/${normalized}`;
  try {
    await deleteDoc(doc(db, 'allowedEmails', normalized));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function sendPasswordResetToAllowedEmail(email: string): Promise<void> {
  await sendResetPasswordEmail(email);
}

export async function getPublishedSitesCounters(): Promise<{
  totalPublished: number;
  byType: Record<StoreType, number>;
}> {
  const byType: Record<StoreType, number> = {
    food: 0,
    roupas: 0,
    joias: 0,
    petshop: 0,
    cosmeticos: 0,
  };

  let totalPublished = 0;
  try {
    const pubSnap = await getDocs(
      query(collection(db, 'menus'), where('publicado', '==', true), limit(500))
    );
    pubSnap.forEach((d) => {
      totalPublished += 1;
      const st = resolveStoreType(d.data().storeType);
      byType[st] = (byType[st] || 0) + 1;
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'menus');
  }

  return { totalPublished, byType };
}

export async function getAdminCounters(cachedEmails?: AllowedEmailRecord[]): Promise<AdminCounters> {
  let totalAllowedActive = 0;
  let totalAllowedAll = 0;

  if (cachedEmails && cachedEmails.length < 250) {
    totalAllowedAll = cachedEmails.length;
    totalAllowedActive = cachedEmails.filter((item) => item.active).length;
  } else {
    try {
      const [activeAgg, allAgg] = await Promise.all([
        getCountFromServer(query(collection(db, 'allowedEmails'), where('active', '==', true))),
        getCountFromServer(collection(db, 'allowedEmails')),
      ]);
      totalAllowedActive = activeAgg.data().count;
      totalAllowedAll = allAgg.data().count;
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'allowedEmails');
    }
  }

  const { totalPublished, byType } = await getPublishedSitesCounters();

  return {
    totalAllowedActive,
    totalAllowedAll,
    totalPublished,
    byType,
  };
}

export interface PaginatedSitesResult {
  items: AdminPublishedSiteRecord[];
  lastCursor: QueryDocumentSnapshot<DocumentData> | null;
  hasMore: boolean;
}

export async function listPublishedSitesPaginated(params: {
  pageSize?: number;
  cursor?: QueryDocumentSnapshot<DocumentData> | null;
  ownerEmailFilter?: string;
  storeTypeFilter?: StoreType | 'all';
}): Promise<PaginatedSitesResult> {
  const pageSize = params.pageSize ?? 20;
  const emailFilter = normalizeEmail(params.ownerEmailFilter);
  const typeFilter = params.storeTypeFilter && params.storeTypeFilter !== 'all' ? params.storeTypeFilter : null;

  const collected: AdminPublishedSiteRecord[] = [];
  let cursor = params.cursor ?? null;
  let hasMore = false;
  let iterations = 0;

  try {
    // Usa sempre 1 filtro por query (sem necessidade de índice composto) e pagina em blocos de 20
    while (collected.length < pageSize && iterations < 5) {
      iterations += 1;
      const baseQuery = emailFilter
        ? query(
            collection(db, 'menus'),
            where('ownerEmail', '==', emailFilter),
            ...(cursor ? [startAfter(cursor)] : []),
            limit(pageSize)
          )
        : typeFilter
          ? query(
              collection(db, 'menus'),
              where('storeType', '==', typeFilter),
              ...(cursor ? [startAfter(cursor)] : []),
              limit(pageSize)
            )
          : query(
              collection(db, 'menus'),
              where('publicado', '==', true),
              ...(cursor ? [startAfter(cursor)] : []),
              limit(pageSize)
            );

      const snap = await getDocs(baseQuery);
      if (snap.empty) {
        hasMore = false;
        break;
      }

      for (const docSnap of snap.docs) {
        const data = docSnap.data();
        cursor = docSnap;

        if (data.publicado !== true) continue;
        const st = resolveStoreType(data.storeType);
        if (typeFilter && st !== typeFilter) continue;
        const docEmail = normalizeEmail(String(data.ownerEmail || ''));
        if (emailFilter && docEmail !== emailFilter) continue;

        collected.push({
          menuId: docSnap.id,
          ownerId: String(data.ownerId || ''),
          ownerEmail: docEmail,
          nomeRestaurante: String(data.nomeRestaurante || 'Sem nome'),
          storeType: st,
          slug: String(data.slug || docSnap.id),
          updatedAtIso: toIsoDate(data.updatedAt || data.createdAt),
        });

        if (collected.length >= pageSize) break;
      }

      if (snap.docs.length < pageSize) {
        hasMore = false;
        break;
      }
      hasMore = true;
    }

    return {
      items: collected,
      lastCursor: cursor,
      hasMore,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'menus');
  }
}

async function deletePublishedSnapshotAsAdmin(slug: string): Promise<void> {
  const safeSlug = slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (!safeSlug) return;

  const siteRef = doc(db, 'published_sites', safeSlug);
  const snap = await getDoc(siteRef);
  if (snap.exists()) {
    const childRefs: Array<ReturnType<typeof doc>> = [];
    for (const sub of ['reviews', 'items', 'categories'] as const) {
      const subSnap = await getDocs(query(collection(db, 'published_sites', safeSlug, sub), limit(1000)));
      subSnap.forEach((d) => childRefs.push(d.ref));
    }
    for (let i = 0; i < childRefs.length; i += 400) {
      const batch = writeBatch(db);
      for (const ref of childRefs.slice(i, i + 400)) {
        batch.delete(ref);
      }
      await batch.commit();
    }
    await deleteDoc(siteRef);
  }

  try {
    await fetch(`/api/snapshots/${encodeURIComponent(safeSlug)}`, { method: 'DELETE' });
  } catch {
    // ignore
  }
}

export async function adminUnpublishSite(menuId: string, slug: string): Promise<void> {
  const menuPath = `menus/${menuId}`;
  try {
    await updateDoc(doc(db, 'menus', menuId), {
      publicado: false,
      updatedAt: serverTimestamp(),
    });
    if (slug) {
      await deletePublishedSnapshotAsAdmin(slug);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, menuPath);
  }
}

export async function adminDeleteSite(menuId: string, slug: string): Promise<void> {
  const menuPath = `menus/${menuId}`;
  try {
    if (slug) {
      await deletePublishedSnapshotAsAdmin(slug);
    }

    const refsToDelete: Array<ReturnType<typeof doc>> = [];
    for (const sub of ['reviews', 'items', 'categories'] as const) {
      const subSnap = await getDocs(query(collection(db, 'menus', menuId, sub), limit(1000)));
      subSnap.forEach((d) => refsToDelete.push(d.ref));
    }

    for (let i = 0; i < refsToDelete.length; i += 400) {
      const batch = writeBatch(db);
      for (const ref of refsToDelete.slice(i, i + 400)) {
        batch.delete(ref);
      }
      await batch.commit();
    }

    await deleteDoc(doc(db, 'menus', menuId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, menuPath);
  }
}
