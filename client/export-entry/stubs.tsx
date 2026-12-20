/**
 * /client/export-entry/stubs.tsx
 * Stubs neutros usados APENAS no bundle estático offline (ZIP).
 * Garantem que nenhum código de banco, autenticação, API ou modal do editor
 * entre no site exportado.
 */
import type { ReactNode } from 'react';

export interface FirestoreItemReview {
  itemId: string;
  reviewerId: string;
  stars: number;
  comment: string;
  authorName: string;
  createdAt?: unknown;
}

export function useAuthStub() {
  return {
    authReady: false,
    acctUser: null as null | { uid: string; email?: string | null; displayName?: string | null },
    isAuthenticated: false,
  };
}

export { useAuthStub as useFirebaseAuth };

export function getSessionToken(): string | null {
  return null;
}

export const api = {
  async publishMenu() {
    throw new Error('Indisponível na versão estática.');
  },
  async unpublishMenu() {
    throw new Error('Indisponível na versão estática.');
  },
  async updateMenu() {
    throw new Error('Indisponível na versão estática.');
  },
  async exportMenuPdf() {
    throw new Error('Indisponível na versão estática.');
  },
  async exportMenuZip() {
    throw new Error('Indisponível na versão estática.');
  },
  async getMenuQrCode() {
    throw new Error('Indisponível na versão estática.');
  },
  async publishSnapshot() {
    return { ok: false };
  },
  async deleteSnapshot() {
    return { ok: false };
  },
};

export async function listMenuReviewsFromFirestore(): Promise<FirestoreItemReview[]> {
  return [];
}
export async function listPublishedReviewsFromFirestore(): Promise<FirestoreItemReview[]> {
  return [];
}
export async function publishMenuInFirestore(): Promise<never> {
  throw new Error('Indisponível na versão estática.');
}
export async function unpublishMenuInFirestore(): Promise<never> {
  throw new Error('Indisponível na versão estática.');
}
export async function updateMenuInFirestore(): Promise<never> {
  throw new Error('Indisponível na versão estática.');
}
export async function submitMenuReviewToFirestore(): Promise<never> {
  throw new Error('Indisponível na versão estática.');
}
export async function submitPublishedReviewToFirestore(): Promise<never> {
  throw new Error('Indisponível na versão estática.');
}

export async function getLargePhotoCached(): Promise<string | null> {
  return null;
}
export async function getSiteThumbnailsCached(): Promise<Record<string, string>> {
  return {};
}

export interface ItemRatingAggregate {
  soma: number;
  contagem: number;
}
export interface SiteRatingsSummary {
  items: Record<string, ItemRatingAggregate>;
  hasSummaryDoc: boolean;
}
export interface SiteReviewItem {
  id: string;
  itemId: string;
  uid: string;
  nota: number;
  comentario: string;
  authorLabel?: string;
  createdAtMs: number;
  dateLabel: string;
  source: 'sites' | 'published_sites';
  isLegacy: boolean;
}
export const REVIEWS_PAGE_SIZE = 10;
export function sanitizeReviewItemId(itemId: string): string {
  return String(itemId ?? '').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 60) || 'item';
}
export function formatDeviceRatedLabel(nota: number): string {
  return `Você avaliou: ${'★'.repeat(Math.min(5, Math.max(1, Math.round(nota))))}`;
}
export function getLocalSubmittedReview(): null {
  return null;
}
export async function getRatingsSummaryCached(): Promise<SiteRatingsSummary> {
  return { items: {}, hasSummaryDoc: false };
}
export async function listItemReviewsPage(): Promise<{
  items: SiteReviewItem[];
  lastCursor: null;
  hasMore: boolean;
}> {
  return { items: [], lastCursor: null, hasMore: false };
}
export async function submitSiteItemReview(): Promise<never> {
  throw new Error('Indisponível na versão estática.');
}

export function CheckoutPlaceholder(): ReactNode {
  return null;
}
export function handleCheckout(): void {
  // no-op
}
export function PublishModal(): ReactNode {
  return null;
}
export function ThemeCustomizerDrawer(): ReactNode {
  return null;
}
