/**
 * /client/lib/imageCompression.ts
 * Compressão no navegador via <canvas> em duas versões para fotos próprias:
 * - Miniatura (cards): 160px de largura, WebP qualidade 0.6 (alvo 5–8 KB)
 * - Grande (modal): 360px de largura, WebP qualidade 0.7 (reduz até 0.5 se passar de 25 KB)
 * Com fallback automático para JPEG se o navegador não suportar WebP e limite de 10 MB por arquivo original.
 */

export const MAX_ORIGINAL_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_SITE_PHOTOS_BYTES = 3 * 1024 * 1024; // 3 MB por site
export const MAX_THUMB_PACK_BYTES = 700 * 1024; // 700 KB por pacote
export const TARGET_LARGE_MAX_BYTES = 25 * 1024; // 25 KB alvo para versão grande

export const THUMB_WIDTH = 160;
export const THUMB_QUALITY = 0.6;
export const LARGE_WIDTH = 360;
export const LARGE_START_QUALITY = 0.7;
export const LARGE_MIN_QUALITY = 0.5;
export const LARGE_QUALITY_STEP = 0.05;

export const ALLOWED_UPLOAD_MIME = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

export const QUOTA_EXCEEDED_MESSAGE = 'Limite de fotos atingido: remova alguma foto';

export interface CompressedTwoVersions {
  thumbDataUrl: string;
  thumbBytes: number;
  largeDataUrl: string;
  largeBytes: number;
  totalBytes: number;
  mimeType: 'image/webp' | 'image/jpeg';
  hash: string;
}

let cachedWebpSupport: boolean | null = null;

export function supportsWebpEncoding(): boolean {
  if (cachedWebpSupport !== null) return cachedWebpSupport;
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 4;
    canvas.height = 4;
    const dataUrl = canvas.toDataURL('image/webp', 0.6);
    cachedWebpSupport = dataUrl.startsWith('data:image/webp');
  } catch {
    cachedWebpSupport = false;
  }
  return cachedWebpSupport;
}

export function byteLengthUtf8(str: string): number {
  try {
    return new TextEncoder().encode(str).byteLength;
  } catch {
    return str.length;
  }
}

export function dataUrlBinaryBytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return byteLengthUtf8(dataUrl);
  const b64 = dataUrl.slice(commaIdx + 1);
  const padding = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((b64.length * 3) / 4) - padding);
}

/**
 * Hash rápido e determinístico (FNV-1a 64-bit truncado) para diff incremental de pacotes e fotos grandes.
 */
export function computeContentHash(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b1;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + ((i * 13) & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

export function formatMbPtBr(bytes: number): string {
  const mb = Math.max(0, bytes) / (1024 * 1024);
  const formatted = mb.toFixed(1).replace('.', ',');
  return `${formatted} MB`;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Não foi possível carregar a imagem selecionada.'));
    img.src = src;
  });
}

function renderResizedDataUrl(
  img: HTMLImageElement,
  targetWidth: number,
  mimeType: 'image/webp' | 'image/jpeg',
  quality: number
): string {
  const naturalW = img.naturalWidth || img.width || targetWidth;
  const naturalH = img.naturalHeight || img.height || targetWidth;
  const width = Math.min(targetWidth, naturalW);
  const height = Math.max(1, Math.round((naturalH * width) / naturalW));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Navegador não suporta compressão de imagem via canvas.');
  }

  if (mimeType === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL(mimeType, quality);
}

/**
 * Comprime um File/Blob ou URL existente nas duas versões exigidas (160px miniatura + 360px grande).
 */
export async function compressPhotoTwoVersions(
  source: File | Blob | string
): Promise<CompressedTwoVersions> {
  let objectUrl: string | null = null;
  let imgSrc: string;

  if (typeof source === 'string') {
    if (source.startsWith('data:')) {
      imgSrc = source;
    } else {
      const res = await fetch(source);
      if (!res.ok) {
        throw new Error('Não foi possível baixar a imagem antiga para otimização.');
      }
      const blob = await res.blob();
      if (blob.size > MAX_ORIGINAL_FILE_BYTES) {
        throw new Error('A imagem original deve ter no máximo 10 MB.');
      }
      objectUrl = URL.createObjectURL(blob);
      imgSrc = objectUrl;
    }
  } else {
    if (source instanceof File && source.type && !ALLOWED_UPLOAD_MIME.has(source.type.toLowerCase())) {
      throw new Error('Formato inválido. Envie apenas JPG, PNG ou WebP.');
    }
    if (source.size > MAX_ORIGINAL_FILE_BYTES) {
      throw new Error('A imagem original deve ter no máximo 10 MB.');
    }
    objectUrl = URL.createObjectURL(source);
    imgSrc = objectUrl;
  }

  try {
    const img = await loadImageElement(imgSrc);
    const mimeType: 'image/webp' | 'image/jpeg' = supportsWebpEncoding() ? 'image/webp' : 'image/jpeg';

    const thumbDataUrl = renderResizedDataUrl(img, THUMB_WIDTH, mimeType, THUMB_QUALITY);
    const thumbBytes = byteLengthUtf8(thumbDataUrl);

    let quality = LARGE_START_QUALITY;
    let largeDataUrl = renderResizedDataUrl(img, LARGE_WIDTH, mimeType, quality);
    let largeBytes = dataUrlBinaryBytes(largeDataUrl);

    while (largeBytes > TARGET_LARGE_MAX_BYTES && quality > LARGE_MIN_QUALITY + 0.001) {
      quality = Math.max(LARGE_MIN_QUALITY, Number((quality - LARGE_QUALITY_STEP).toFixed(2)));
      largeDataUrl = renderResizedDataUrl(img, LARGE_WIDTH, mimeType, quality);
      largeBytes = dataUrlBinaryBytes(largeDataUrl);
    }

    const storedLargeBytes = byteLengthUtf8(largeDataUrl);
    const totalBytes = thumbBytes + storedLargeBytes;
    const hash = computeContentHash(`${thumbDataUrl}|${largeDataUrl}`);

    return {
      thumbDataUrl,
      thumbBytes,
      largeDataUrl,
      largeBytes: storedLargeBytes,
      totalBytes,
      mimeType,
      hash,
    };
  } finally {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
  }
}

export function dataUrlToFile(dataUrl: string, baseName = 'foto'): File {
  const [header, b64] = dataUrl.split(',');
  const mimeMatch = header?.match(/data:([^;]+);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/webp';
  const ext = mime === 'image/jpeg' ? 'jpg' : 'webp';
  const bin = atob(b64 || '');
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new File([bytes], `${baseName}.${ext}`, { type: mime });
}
