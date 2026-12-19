/**
 * /shared/themeColors.ts
 * Utilitários compartilhados de cores, contraste WCAG (>= 4.5:1),
 * paletas prontas por segmento, padrões SVG dinâmicos e diff de site.theme.
 */
import type { SiteThemeOverrides, ThemeModel } from '../client/types.ts';
import type { StoreType } from './storeTypes.ts';

export interface ThemeColorSet {
  bg: string;
  card: string;
  text: string;
  accent: string;
}

export interface ThemePreset {
  id: string;
  name: string;
  colors: ThemeColorSet;
}

export function normalizeHex(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) {
    return trimmed.toLowerCase();
  }
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const r = trimmed[1];
    const g = trimmed[2];
    const b = trimmed[3];
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  if (/^#[0-9a-fA-F]{8}$/.test(trimmed)) {
    return `#${trimmed.slice(1, 7).toLowerCase()}`;
  }
  return null;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const norm = normalizeHex(hex);
  if (!norm) return null;
  const intVal = parseInt(norm.slice(1), 16);
  return {
    r: (intVal >> 16) & 255,
    g: (intVal >> 8) & 255,
    b: intVal & 255,
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

export function hexToRgba(hex: string, alpha: number, fallback = 'rgba(0,0,0,0.5)'): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return fallback;
  const a = Math.max(0, Math.min(1, alpha));
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${Number(a.toFixed(3))})`;
}

export function mixHex(hexA: string, hexB: string, weightB: number): string {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  if (!a || !b) return normalizeHex(hexA) || '#141414';
  const t = Math.max(0, Math.min(1, weightB));
  return rgbToHex(
    a.r + (b.r - a.r) * t,
    a.g + (b.g - a.g) * t,
    a.b + (b.b - a.b) * t
  );
}

function linearizeChannel(channel255: number): number {
  const s = channel255 / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function getRelativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  return (
    0.2126 * linearizeChannel(rgb.r) +
    0.7152 * linearizeChannel(rgb.g) +
    0.0722 * linearizeChannel(rgb.b)
  );
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const lumA = getRelativeLuminance(hexA);
  const lumB = getRelativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

export function isLightColor(hex: string): boolean {
  return getRelativeLuminance(hex) > 0.34;
}

export function getReadableOnColor(bgHex: string): string {
  const norm = normalizeHex(bgHex) || '#141414';
  const darkCandidate = '#141414';
  const deepDarkCandidate = '#0b0b0d';
  const lightCandidate = '#ffffff';
  const darkRatio = getContrastRatio(darkCandidate, norm);
  const lightRatio = getContrastRatio(lightCandidate, norm);
  if (darkRatio >= lightRatio) {
    return darkRatio >= 4.5 ? darkCandidate : deepDarkCandidate;
  }
  return lightCandidate;
}

/**
 * Ajusta uma cor de texto (ou destaque usado como texto) preservando o matiz
 * até atingir pelo menos `minRatio` contra `bgHex` (e opcionalmente `cardHex`).
 */
export function ensureReadableText(
  preferredHex: string,
  bgHex: string,
  minRatio = 4.5,
  cardHex?: string
): string {
  const normText = normalizeHex(preferredHex) || '#141414';
  const normBg = normalizeHex(bgHex) || '#ffffff';
  const normCard = cardHex ? normalizeHex(cardHex) || normBg : normBg;

  const passesBoth = (candidate: string) =>
    getContrastRatio(candidate, normBg) >= minRatio &&
    getContrastRatio(candidate, normCard) >= minRatio;

  if (passesBoth(normText)) return normText;

  const bgLight = isLightColor(normBg) && isLightColor(normCard);
  const targetAnchor = bgLight ? '#0a0a0c' : '#ffffff';

  for (let step = 1; step <= 20; step += 1) {
    const candidate = mixHex(normText, targetAnchor, step / 20);
    if (passesBoth(candidate)) return candidate;
  }

  // Caso fundo e card tenham polaridades opostas, tenta ambos os extremos e escolhe o maior contraste mínimo
  const blackMin = Math.min(getContrastRatio('#141414', normBg), getContrastRatio('#141414', normCard));
  const whiteMin = Math.min(getContrastRatio('#ffffff', normBg), getContrastRatio('#ffffff', normCard));
  return blackMin >= whiteMin ? '#141414' : '#ffffff';
}

/**
 * Gera uma cor secundária (muted) mantendo contraste >= 4.5:1 contra fundo e card.
 */
export function deriveMutedColor(textHex: string, bgHex: string, cardHex: string): string {
  const normText = ensureReadableText(textHex, bgHex, 4.5, cardHex);
  const normBg = normalizeHex(bgHex) || '#ffffff';
  const normCard = normalizeHex(cardHex) || normBg;

  for (let w = 0.34; w >= 0.04; w -= 0.04) {
    const candidate = mixHex(normText, normBg, w);
    if (
      getContrastRatio(candidate, normBg) >= 4.6 &&
      getContrastRatio(candidate, normCard) >= 4.6
    ) {
      return candidate;
    }
  }
  return normText;
}

/**
 * Verifica contraste de texto vs fundo e texto vs card.
 */
export function evaluateThemeContrast(colors: ThemeColorSet): {
  textOnBg: number;
  textOnCard: number;
  minRatio: number;
  isValid: boolean;
} {
  const textOnBg = getContrastRatio(colors.text, colors.bg);
  const textOnCard = getContrastRatio(colors.text, colors.card);
  const minRatio = Math.min(textOnBg, textOnCard);
  return {
    textOnBg,
    textOnCard,
    minRatio,
    isValid: minRatio >= 4.5,
  };
}

/**
 * Corrige automaticamente a paleta para garantir contraste >= 4.5:1 entre texto e fundo/cards.
 */
export function autoFixThemeContrast(colors: ThemeColorSet): ThemeColorSet {
  const bg = normalizeHex(colors.bg) || '#ece7df';
  let card = normalizeHex(colors.card) || bg;

  // Se fundo e card tiverem luminâncias incompatíveis (um claro e outro escuro), aproxima o card do mesmo polo do fundo
  const bgIsLight = isLightColor(bg);
  const cardIsLight = isLightColor(card);
  if (bgIsLight !== cardIsLight) {
    card = bgIsLight ? mixHex(bg, '#ffffff', 0.55) : mixHex(bg, '#ffffff', 0.07);
  }

  const fixedText = ensureReadableText(colors.text, bg, 4.6, card);
  return {
    bg,
    card,
    text: fixedText,
    accent: normalizeHex(colors.accent) || '#d4af37',
  };
}

/**
 * Retorna APENAS as cores alteradas em relação ao padrão do modelo.
 * Se todas coincidirem com o padrão, retorna undefined.
 */
export function diffThemeOverrides(
  current: ThemeColorSet,
  defaults: ThemeColorSet
): SiteThemeOverrides | undefined {
  const out: SiteThemeOverrides = {};
  const keys: Array<keyof ThemeColorSet> = ['bg', 'card', 'text', 'accent'];
  for (const key of keys) {
    const cur = normalizeHex(current[key]);
    const def = normalizeHex(defaults[key]);
    if (cur && cur !== def) {
      out[key] = cur;
    }
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

export function sanitizeThemeOverrides(raw: unknown): SiteThemeOverrides | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const out: SiteThemeOverrides = {};
  for (const key of ['bg', 'card', 'text', 'accent'] as const) {
    const norm = normalizeHex(obj[key]);
    if (norm) out[key] = norm;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

/**
 * Gera dinamicamente o padrão SVG de fundo dos cards usando a cor --accent atual
 * e respeitando a opacidade menor (0.10 a 0.18) nos temas claros.
 */
export function buildDynamicCardPattern(
  storeType: StoreType,
  themeModel: ThemeModel,
  accentHex: string,
  isLight: boolean
): string {
  const color = normalizeHex(accentHex) || '#d4af37';
  const stroke = encodeURIComponent(color);
  const opacity = isLight ? '0.13' : '0.095';

  if (storeType === 'roupas') {
    return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3E%3Cg fill='none' stroke='${stroke}' stroke-width='1' stroke-opacity='${opacity}' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M16 14C16 12.2 14.5 11 16 9.8C17.4 8.7 19.2 10 18.2 11.7L16 14Z'/%3E%3Cpath d='M16 14L6 21.5H26L16 14Z'/%3E%3Cpath d='M42 40C42 38.2 40.5 37 42 35.8C43.4 34.7 45.2 36 44.2 37.7L42 40Z'/%3E%3Cpath d='M42 40L32 47.5H52L42 40Z'/%3E%3Cpath d='M4 32H26 M30 14H52' stroke-dasharray='3 3'/%3E%3Cpath d='M28 4V26 M28 32V52' stroke-dasharray='3 3'/%3E%3C/g%3E%3C/svg%3E")`;
  }
  if (storeType === 'joias') {
    return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='52' height='52' viewBox='0 0 52 52'%3E%3Cg fill='none' stroke='${stroke}' stroke-width='1' stroke-opacity='${opacity}' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 6H24L29 13L18 26L7 13L12 6Z'/%3E%3Cpath d='M7 13H29 M12 6L15 13L18 26L21 13L24 6 M15 13L18 6L21 13'/%3E%3Cpath d='M40 30L42 35.5L47.5 37.5L42 39.5L40 45L38 39.5L32.5 37.5L38 35.5Z'/%3E%3Cpath d='M40 9L41.2 12L44 13L41.2 14L40 17L38.8 14L36 13L38.8 12Z'/%3E%3Cpath d='M12 36L13 38.5L15.5 39.5L13 40.5L12 43L11 40.5L8.5 39.5L11 38.5Z'/%3E%3C/g%3E%3C/svg%3E")`;
  }
  if (storeType === 'petshop') {
    return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3E%3Cg fill='none' stroke='${stroke}' stroke-width='1' stroke-opacity='${opacity}' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='10' cy='14' r='1.7'/%3E%3Ccircle cx='14.5' cy='10.5' r='1.7'/%3E%3Ccircle cx='19.5' cy='10.5' r='1.7'/%3E%3Ccircle cx='24' cy='14' r='1.7'/%3E%3Cpath d='M12.5 21C12.5 18 14.5 16.2 17 16.2C19.5 16.2 21.5 18 21.5 21C21.5 23.2 19.6 24.4 17 24.4C14.4 24.4 12.5 23.2 12.5 21Z'/%3E%3Cpath d='M34.5 15C33 15 32 13.8 32 12.4C32 11 33.2 10 34.5 10C35.8 10 36.8 10.9 37 12H45C45.2 10.9 46.2 10 47.5 10C48.8 10 50 11 50 12.4C50 13.8 49 15 47.5 15C49 15 50 16.2 50 17.6C50 19 48.8 20 47.5 20C46.2 20 45.2 19.1 45 18H37C36.8 19.1 35.8 20 34.5 20C33.2 20 32 19 32 17.6C32 16.2 33 15 34.5 15Z'/%3E%3Cpath d='M8.5 41C7 41 6 39.8 6 38.4C6 37 7.2 36 8.5 36C9.8 36 10.8 36.9 11 38H19C19.2 36.9 20.2 36 21.5 36C22.8 36 24 37 24 38.4C24 39.8 23 41 21.5 41C23 41 24 42.2 24 43.6C24 45 22.8 46 21.5 46C20.2 46 19.2 45.1 19 44H11C10.8 45.1 9.8 46 8.5 46C7.2 46 6 45 6 43.6C6 42.2 7 41 8.5 41Z'/%3E%3Ccircle cx='35' cy='40' r='1.7'/%3E%3Ccircle cx='39.5' cy='36.5' r='1.7'/%3E%3Ccircle cx='44.5' cy='36.5' r='1.7'/%3E%3Ccircle cx='49' cy='40' r='1.7'/%3E%3Cpath d='M37.5 47C37.5 44 39.5 42.2 42 42.2C44.5 42.2 46.5 44 46.5 47C46.5 49.2 44.6 50.4 42 50.4C39.4 50.4 37.5 49.2 37.5 47Z'/%3E%3C/g%3E%3C/svg%3E")`;
  }
  if (storeType === 'cosmeticos') {
    return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='52' height='52' viewBox='0 0 52 52'%3E%3Cg fill='none' stroke='${stroke}' stroke-width='1' stroke-opacity='${opacity}' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M14 7C14 7 20 14.5 20 19A6 6 0 1 1 8 19C8 14.5 14 7 14 7Z'/%3E%3Cpath d='M38 28C38 28 43 34.5 43 38.5A5 5 0 1 1 33 38.5C33 34.5 38 28 38 28Z'/%3E%3Cpath d='M32 20C32 12.5 37.5 7 45 7C45 14.5 39.5 20 32 20Z'/%3E%3Cline x1='32' y1='20' x2='41' y2='11'/%3E%3Cpath d='M8 44C8 37.5 13 32.5 19.5 32.5C19.5 39 14.5 44 8 44Z'/%3E%3Cline x1='8' y1='44' x2='16' y2='36'/%3E%3C/g%3E%3C/svg%3E")`;
  }

  // Padrões para Cardápios de Comida
  if (themeModel === 'brasileiro') {
    return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'%3E%3Cg fill='none' stroke='${stroke}' stroke-width='1' stroke-opacity='${opacity}' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M7 25Q15 16 24 8 M11 21Q7 15 9 10 M15 17Q12 11 15 7 M19 13Q17 8 20 6 M12 21Q18 22 22 18 M16 17Q22 17 25 13 M20 13Q24 12 26 9'/%3E%3Cpath d='M28 42Q35 34 42 26 M32 37Q28 31 30 27 M36 33Q33 27 36 24 M33 37Q39 38 43 35 M37 33Q42 33 44 30'/%3E%3Cpath d='M38 6L41 10L38 14L35 10Z M7 39Q11 33 15 37Q11 43 7 39Z'/%3E%3C/g%3E%3C/svg%3E")`;
  }
  if (themeModel === 'arabe') {
    return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='36' height='36' viewBox='0 0 36 36'%3E%3Cpath d='M18 0L22 14L36 18L22 22L18 36L14 22L0 18L14 14Z' fill='none' stroke='${stroke}' stroke-opacity='${opacity}'/%3E%3C/svg%3E")`;
  }
  if (themeModel === 'neutro') {
    return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Cg fill='none' stroke='${stroke}' stroke-width='1' stroke-opacity='${isLight ? '0.12' : '0.09'}' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 0L40 20L20 40L0 20Z M20 8Q25 15 32 20Q25 25 20 32Q15 25 8 20Q15 15 20 8Z M0 6L6 0 M34 0L40 6 M40 34L34 40 M6 40L0 34'/%3E%3Ccircle cx='20' cy='20' r='2.5'/%3E%3C/g%3E%3C/svg%3E")`;
  }
  if (themeModel === 'bar-hamburgueria') {
    return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'%3E%3Cg fill='none' stroke='${stroke}' stroke-width='1' stroke-opacity='${opacity}' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 5L13.8 10.2L19 12L13.8 13.8L12 19L10.2 13.8L5 12L10.2 10.2Z'/%3E%3Cpath d='M37 5L31.5 12.5L35.5 12.5L34.5 19L40.5 11.2L36.5 11.2Z'/%3E%3Cpath d='M12 29C14.5 32 16.5 34.2 16.5 37A4.5 4.5 0 1 1 7.5 37C7.5 34.5 9.2 32.8 10.2 31.2C10.4 33 11.4 33.6 12 29Z'/%3E%3Cpath d='M36 29.2L37.8 30.8L40.2 30.2L40.8 32.6L42.8 34.2L41.8 36.4L42.8 38.6L40.8 40.2L40.2 42.4L37.8 41.8L36 43.2L34.2 41.8L31.8 42.4L31.2 40.2L29.2 38.6L30.2 36.4L29.2 34.2L31.2 32.6L31.8 30.2L34.2 30.8Z'/%3E%3Ccircle cx='36' cy='36.2' r='3'/%3E%3C/g%3E%3C/svg%3E")`;
  }
  return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='24' viewBox='0 0 40 24'%3E%3Cpath d='M-0.3 16.0A20 20 0 0 1 16.2 24.2 M-0.3 21.5A14.5 14.5 0 0 1 8.7 24.4 M23.8 24.2A20 20 0 0 1 40.3 16.0 M31.3 24.4A14.5 14.5 0 0 1 40.3 21.5 M1.7 15.9A20 20 0 0 1 38.3 15.9 M7.2 17.2A14.5 14.5 0 0 1 32.8 17.2 M12.0 19.9A9 9 0 0 1 28.0 19.9 M15.8 -0.3A20 20 0 0 1 18.3 3.9 M7.5 -0.4A14.5 14.5 0 0 1 12.8 5.2 M-0.5 3.0A9 9 0 0 1 8.0 7.9 M21.7 3.9A20 20 0 0 1 24.2 -0.3 M27.2 5.2A14.5 14.5 0 0 1 32.5 -0.4 M32.0 7.9A9 9 0 0 1 40.5 3.0' fill='none' stroke='${stroke}' stroke-width='1' stroke-opacity='${opacity}' stroke-linecap='round'/%3E%3C/svg%3E")`;
}

/**
 * 4 paletas prontas exclusivas para cada tipo de site (todas com contraste >= 4.5:1).
 */
export const THEME_PRESETS_BY_STORE_TYPE: Record<StoreType, ThemePreset[]> = {
  food: [
    {
      id: 'food-izakaya',
      name: 'Izakaya Ouro',
      colors: { bg: '#0f0f11', card: '#18181d', text: '#f5f5f4', accent: '#d4af37' },
    },
    {
      id: 'food-cantina',
      name: 'Bistrô Linho',
      colors: { bg: '#f6f2ea', card: '#ffffff', text: '#1d1c1a', accent: '#b83b28' },
    },
    {
      id: 'food-botanico',
      name: 'Oliva & Brasa',
      colors: { bg: '#0b1f16', card: '#152b21', text: '#f6f4ec', accent: '#facc15' },
    },
    {
      id: 'food-terracota',
      name: 'Trattoria Terracota',
      colors: { bg: '#faf4ee', card: '#ffffff', text: '#2b1e16', accent: '#c2541c' },
    },
  ],
  roupas: [
    {
      id: 'roupas-linho',
      name: 'Linho & Tomate',
      colors: { bg: '#ece7df', card: '#f7f3ec', text: '#141414', accent: '#e2452b' },
    },
    {
      id: 'roupas-atelier',
      name: 'Atelier Carvão',
      colors: { bg: '#141417', card: '#1f1f24', text: '#f5f4f0', accent: '#ff4d6d' },
    },
    {
      id: 'roupas-oliva',
      name: 'Cru & Oliva',
      colors: { bg: '#f3efe6', card: '#fbf9f4', text: '#1c241b', accent: '#3b6e4c' },
    },
    {
      id: 'roupas-marinho',
      name: 'Alfaiataria Marinho',
      colors: { bg: '#eef2f6', card: '#ffffff', text: '#101828', accent: '#1d4ed8' },
    },
  ],
  joias: [
    {
      id: 'joias-noite',
      name: 'Noite & Ouro',
      colors: { bg: '#0c1020', card: '#151b33', text: '#f1ece3', accent: '#d9b46a' },
    },
    {
      id: 'joias-marfim',
      name: 'Marfim & Bronze',
      colors: { bg: '#f7f4ee', card: '#ffffff', text: '#1c1814', accent: '#9a6e2f' },
    },
    {
      id: 'joias-esmeralda',
      name: 'Esmeralda Imperial',
      colors: { bg: '#0a1917', card: '#122925', text: '#f2f7f4', accent: '#e6c27a' },
    },
    {
      id: 'joias-onix',
      name: 'Ônix & Platina',
      colors: { bg: '#111115', card: '#1b1b22', text: '#f4f4f6', accent: '#93c5fd' },
    },
  ],
  petshop: [
    {
      id: 'pet-creme',
      name: 'Creme & Turquesa',
      colors: { bg: '#fff6e5', card: '#ffffff', text: '#23323a', accent: '#14a6a0' },
    },
    {
      id: 'pet-selva',
      name: 'Selva & Mel',
      colors: { bg: '#0f1d1a', card: '#17302b', text: '#f5faf7', accent: '#ffb020' },
    },
    {
      id: 'pet-menta',
      name: 'Menta & Tangerina',
      colors: { bg: '#eef9f6', card: '#ffffff', text: '#1b2e2b', accent: '#e86f2c' },
    },
    {
      id: 'pet-ceu',
      name: 'Céu & Caramelo',
      colors: { bg: '#f0f7ff', card: '#ffffff', text: '#172536', accent: '#0284c7' },
    },
  ],
  cosmeticos: [
    {
      id: 'cosm-rose',
      name: 'Porcelana & Rosé',
      colors: { bg: '#f8ece8', card: '#fffaf8', text: '#3a2328', accent: '#b8566b' },
    },
    {
      id: 'cosm-velvet',
      name: 'Ameixa Velvet',
      colors: { bg: '#1a1015', card: '#2a1a22', text: '#fdf2f6', accent: '#f4a3b8' },
    },
    {
      id: 'cosm-lavanda',
      name: 'Lavanda Seda',
      colors: { bg: '#f4f0f8', card: '#fcfbfe', text: '#281e36', accent: '#7e4ea8' },
    },
    {
      id: 'cosm-pessego',
      name: 'Pêssego Glow',
      colors: { bg: '#fdf2ec', card: '#ffffff', text: '#382218', accent: '#c95c3c' },
    },
  ],
};
