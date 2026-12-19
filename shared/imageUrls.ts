/**
 * /shared/imageUrls.ts
 * Helpers puros para referências de fotos próprias armazenadas no Firestore (fsphoto:{itemId})
 * e ajuste automático de largura/qualidade para URLs de banco de imagens (Unsplash e Pexels).
 */

export const FS_PHOTO_PREFIX = 'fsphoto:';

export function makeFsPhotoRef(itemId: string): string {
  const safe = String(itemId || '').trim();
  return `${FS_PHOTO_PREFIX}${safe}`;
}

export function isFsPhotoRef(url?: string | null): boolean {
  return typeof url === 'string' && url.startsWith(FS_PHOTO_PREFIX) && url.length > FS_PHOTO_PREFIX.length;
}

export function getFsPhotoItemId(url?: string | null): string | null {
  if (!isFsPhotoRef(url)) return null;
  const id = String(url).slice(FS_PHOTO_PREFIX.length).trim();
  return id || null;
}

export function sanitizePhotoDocId(rawId: string): string {
  return String(rawId || '')
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 120);
}

/**
 * Para fotos de busca (Unsplash e Pexels), solicita a versão otimizada pela própria API:
 * - Cards: 360px de largura
 * - Modal: 720px de largura
 * Mantém inalteradas URLs próprias, data URLs e referências fsphoto:.
 */
export function formatStockPhotoUrl(url: string | undefined | null, width: 360 | 720): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed || trimmed.startsWith('data:') || trimmed.startsWith(FS_PHOTO_PREFIX) || trimmed.startsWith('/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (host.includes('unsplash.com')) {
      parsed.searchParams.set('w', String(width));
      parsed.searchParams.set('q', '70');
      if (!parsed.searchParams.has('auto')) {
        parsed.searchParams.set('auto', 'format');
      }
      if (!parsed.searchParams.has('fit')) {
        parsed.searchParams.set('fit', 'crop');
      }
      return parsed.toString();
    }
    if (host.includes('pexels.com')) {
      parsed.searchParams.set('auto', 'compress');
      parsed.searchParams.set('cs', 'tinysrgb');
      parsed.searchParams.set('w', String(width));
      return parsed.toString();
    }
    return trimmed;
  } catch {
    return trimmed;
  }
}

/**
 * Identifica se uma imagem própria ainda está no formato antigo (ex: /uploads/... ou Storage URL)
 * e precisa ser recomprimida para as duas versões (miniatura 160px + grande 360px).
 */
export function isLegacyOwnPhoto(imagemFonte?: string | null, imagemUrl?: string | null): boolean {
  if (imagemFonte !== 'upload') return false;
  if (!imagemUrl || typeof imagemUrl !== 'string') return false;
  const trimmed = imagemUrl.trim();
  if (!trimmed) return false;
  return !isFsPhotoRef(trimmed);
}
