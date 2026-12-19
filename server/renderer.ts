/**
 * /server/renderer.ts
 * Compilador Handlebars para os 5 modelos temáticos do MenuForge.
 * Aplica rigorosamente a Regra de Escala Adaptativa por categoria
 * e grava os cardápios publicados em /menus/:slug.html.
 */
import fs from 'fs';
import path from 'path';
import Handlebars from 'handlebars';
import { fileURLToPath } from 'url';
import type { FullMenu, ThemeModel } from './db.ts';
import { getDoodleMode, getItemDoodles, getSectionDoodles, renderDoodlesToHtml } from '../shared/doodles.ts';
import { renderTopoBackgroundHtml } from '../shared/topo.ts';
import { getDefaultThemeColors, getStoreConfig, resolveStoreType, resolveStoreVisualModel } from '../shared/storeTypes.ts';
import { formatStockPhotoUrl, isFsPhotoRef } from '../shared/imageUrls.ts';
import {
  buildDynamicCardPattern,
  deriveMutedColor,
  ensureReadableText,
  getReadableOnColor,
  hexToRgba,
  isLightColor,
  mixHex,
} from '../shared/themeColors.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
export const TEMPLATES_DIR = path.join(ROOT_DIR, 'templates');
export const MENUS_DIR = path.join(ROOT_DIR, 'menus');

if (!fs.existsSync(MENUS_DIR)) {
  fs.mkdirSync(MENUS_DIR, { recursive: true });
}

export type AdaptiveScaleTier = 'large' | 'medium' | 'compact';

export interface AdaptiveScaleMetrics {
  tier: AdaptiveScaleTier;
  scaleClass: string;
  imageSizePx: number;
  titleFontPx: number;
  truncateDescription: boolean;
  label: string;
}

/**
 * REGRA DE ESCALA ADAPTATIVA (Obrigatória e Estrita):
 * - 1 a 10 itens na categoria: Cards Grandes (imagem 96x96px). Fonte do nome: 20px.
 * - 11 a 30 itens na categoria: Cards Médios (imagem 72x72px). Fonte do nome: 18px.
 * - Mais de 30 itens na categoria: Cards Compactos (imagem 56x56px). Fonte do nome: 16px.
 *   Descrição truncada com "..." (nome e preço intocáveis e sempre visíveis).
 */
export function computeAdaptiveScale(itemCount: number): AdaptiveScaleMetrics {
  if (itemCount <= 10) {
    return {
      tier: 'large',
      scaleClass: 'scale-large',
      imageSizePx: 96,
      titleFontPx: 20,
      truncateDescription: false,
      label: 'Grande (96px · 20px)',
    };
  }
  if (itemCount <= 30) {
    return {
      tier: 'medium',
      scaleClass: 'scale-medium',
      imageSizePx: 72,
      titleFontPx: 18,
      truncateDescription: false,
      label: 'Médio (72px · 18px)',
    };
  }
  return {
    tier: 'compact',
    scaleClass: 'scale-compact',
    imageSizePx: 56,
    titleFontPx: 16,
    truncateDescription: true,
    label: 'Compacto (56px · 16px)',
  };
}

function formatPriceBRL(value: number): string {
  return Number(value || 0).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function sanitizeDescription(desc: string, truncate: boolean): string {
  const clean = (desc || '').trim();
  if (!truncate || clean.length <= 72) return clean;
  return `${clean.slice(0, 69).trimEnd()}...`;
}

// Registra helpers globais do Handlebars
Handlebars.registerHelper('eq', (a: unknown, b: unknown) => a === b);
Handlebars.registerHelper('json', (obj: unknown) => JSON.stringify(obj));
Handlebars.registerHelper('italicSecond', (text: unknown) => {
  const str = String(text ?? '').trim();
  if (!str) return '';
  const parts = str.split(/\s+/);
  if (parts.length < 2) return Handlebars.escapeExpression(str);
  const first = Handlebars.escapeExpression(parts[0]);
  const second = Handlebars.escapeExpression(parts[1]);
  const rest = parts.slice(2).map((p) => Handlebars.escapeExpression(p)).join(' ');
  return new Handlebars.SafeString(`${first} <em>${second}</em>${rest ? ` ${rest}` : ''}`);
});

function iconSvgForKey(key: string): string {
  const common = 'width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  const storeCommon = 'width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
  switch (key) {
    case 'hanger':
      return `<svg ${storeCommon}><path d="M12 10c0-1.6-1.4-2.5 0-3.8 1.2-1.1 2.8.1 2.2 1.6L12 10Z"/><path d="M12 10 3.2 16.4A1.2 1.2 0 0 0 3.9 18.5h16.2a1.2 1.2 0 0 0 .7-2.1L12 10Z"/></svg>`;
    case 'diamond':
      return `<svg ${storeCommon}><path d="M6.5 4h11l4 5.5L12 20 2.5 9.5 6.5 4Z"/><path d="M2.5 9.5h19"/><path d="M6.5 4 9 9.5 12 20l3-10.5L17.5 4"/><path d="M9 9.5 12 4l3 5.5"/></svg>`;
    case 'paw':
      return `<svg ${storeCommon}><circle cx="6.2" cy="9.5" r="1.7"/><circle cx="10" cy="5.8" r="1.7"/><circle cx="14.2" cy="5.8" r="1.7"/><circle cx="18" cy="9.5" r="1.7"/><path d="M7.2 16.3c0-2.6 2.1-4.3 4.8-4.3s4.8 1.7 4.8 4.3c0 2.1-2 3.2-4.8 3.2s-4.8-1.1-4.8-3.2Z"/></svg>`;
    case 'lipstick':
      return `<svg ${storeCommon}><rect x="8.2" y="13.5" width="7.6" height="7.5" rx="1"/><path d="M9.4 9.5h5.2v4H9.4v-4Z"/><path d="M10.2 9.5V4.8L13.8 3v6.5"/></svg>`;
    case 'flame':
      return `<svg ${common}><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`;
    case 'snowflake':
      return `<svg ${common}><line x1="2" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="22"/><path d="m20 16-4-4 4-4"/><path d="m4 8 4 4-4 4"/><path d="m16 4-4 4-4-4"/><path d="m8 20 4-4 4 4"/></svg>`;
    case 'fish':
      return `<svg ${common}><path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.46-3.44 6-7 6s-7.56-2.54-8.5-6Z"/><path d="M18 12v.5"/><path d="M16 17.93a9.77 9.77 0 0 1 0-11.86"/><path d="M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33"/></svg>`;
    case 'wine':
      return `<svg ${common}><path d="M8 22h8"/><path d="M7 10h10"/><path d="M12 15v7"/><path d="M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5Z"/></svg>`;
    case 'beef':
      return `<svg ${common}><circle cx="12.5" cy="8.5" r="2.5"/><path d="M12.5 2a6.5 6.5 0 0 0-6.22 4.6c-1.1 3.13-.78 3.9-3.18 6.08A3 3 0 0 0 5 18c4 0 8.4-1.8 11.4-4.3A6.5 6.5 0 0 0 12.5 2Z"/><path d="m18.5 6 2.19 4.5a6.48 6.48 0 0 1 .31 2 6.49 6.49 0 0 1-2.6 5.2C15.4 20.2 11 22 7 22a3 3 0 0 1-2.68-1.66L2.4 16.5"/></svg>`;
    case 'leaf':
      return `<svg ${common}><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`;
    case 'cake':
      return `<svg ${common}><path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/><path d="M2 21h20"/><path d="M7 8v3"/><path d="M12 8v3"/><path d="M17 8v3"/></svg>`;
    default:
      return `<svg ${common}><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>`;
  }
}

const VALID_THEMES: ThemeModel[] = ['japones', 'brasileiro', 'arabe', 'neutro', 'bar-hamburgueria'];

const THEME_ACCENT_DEFAULTS: Record<ThemeModel, string> = {
  japones: '#d4af37',
  brasileiro: '#facc15',
  arabe: '#d97736',
  neutro: '#1a1a1a',
  'bar-hamburgueria': '#ff5a1f',
};

export function buildStoreThemeCss(
  menu: Pick<FullMenu, 'store_type' | 'visual_model' | 'modelo_tema' | 'cor_destaque' | 'theme'>
): string {
  const storeType = resolveStoreType(menu.store_type);
  const storeConfig = getStoreConfig(storeType);
  const storeVisual = storeConfig.isStore ? resolveStoreVisualModel(storeType, menu.visual_model) : null;
  const activeTheme: ThemeModel = storeVisual
    ? storeVisual.baseTheme
    : VALID_THEMES.includes(menu.modelo_tema)
      ? menu.modelo_tema
      : 'japones';
  const defaults = getDefaultThemeColors(storeType, activeTheme, storeVisual?.id, menu.cor_destaque);
  const bg = menu.theme?.bg || defaults.bg;
  const card = menu.theme?.card || defaults.card;
  const accent = menu.theme?.accent || defaults.accent;
  const safeText = ensureReadableText(menu.theme?.text || defaults.text, bg, 4.5, card);
  const safeMuted = deriveMutedColor(safeText, bg, card);
  const accentText = getReadableOnColor(accent);
  const safeAccentOnBg = ensureReadableText(accent, bg, 4.5);
  const safeAccentOnCard = ensureReadableText(accent, card, 4.5);
  const isLight = isLightColor(bg);
  const hasCustomTheme = Boolean(
    menu.theme && (menu.theme.bg || menu.theme.card || menu.theme.text || menu.theme.accent)
  );

  if (!storeConfig.isStore && !hasCustomTheme) return '';

  const secondary = storeVisual && !menu.theme?.accent ? storeVisual.secondary : mixHex(accent, safeText, 0.2);
  const tertiary = storeVisual && !menu.theme?.accent ? storeVisual.tertiary : mixHex(accent, bg, 0.24);
  const dynamicPattern = buildDynamicCardPattern(storeType, activeTheme, accent, isLight);
  const heroTex = storeVisual?.heroTextureUrl || '/src/assets/images/hero_texture_travertine_1797042166256.jpg';
  const rootSelector = storeConfig.isStore ? '.mf-is-store' : ':root';
  const bodySelector = storeConfig.isStore ? 'body.mf-is-store' : 'body';
  const prefix = storeConfig.isStore ? '.mf-is-store ' : '';
  const fontVars = storeVisual
    ? `
  --font-display: ${storeVisual.fontDisplay};
  --font-body: ${storeVisual.fontBody};
  --font-jp: ${storeVisual.fontBody};`
    : '';

  const lightOverrides = isLight
    ? `
${bodySelector} {
  background-color: var(--bg);
  background-image:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='0.035'/%3E%3C/svg%3E"),
    radial-gradient(ellipse 85% 55% at 12% 8%, ${hexToRgba(accent, 0.09)} 0%, transparent 62%),
    radial-gradient(ellipse 75% 50% at 88% 22%, ${hexToRgba(card, 0.65)} 0%, transparent 58%),
    linear-gradient(170deg, ${bg} 0%, ${bg} 100%);
  color: var(--text);
}
${prefix}.mf-sticky-top {
  background: ${hexToRgba(bg, 0.7)};
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid ${hexToRgba(accent, 0.24)};
  box-shadow: 0 8px 24px ${hexToRgba(accent, 0.12)};
}
${prefix}.mf-brand { color: ${safeAccentOnBg}; text-shadow: none; }
${prefix}.mf-icon-btn {
  background: ${hexToRgba(card, 0.88)};
  color: var(--text);
  border-color: ${hexToRgba(accent, 0.28)};
}
${prefix}.mf-cat-link { color: var(--text); }
${prefix}.mf-cat-link:hover, ${prefix}.mf-cat-link.active {
  color: ${safeAccentOnBg};
  border-color: ${hexToRgba(accent, 0.34)};
  background: ${hexToRgba(accent, 0.1)};
}
${prefix}.mf-hero-wrap {
  background-image:
    linear-gradient(to bottom, ${hexToRgba(bg, 0.56)} 0%, ${hexToRgba(bg, 0.86)} 62%, ${bg} 100%),
    url('${heroTex}');
}
${prefix}.mf-hero-kicker { color: ${safeAccentOnBg}; text-shadow: none; }
${prefix}.mf-hero-title, ${prefix}.mf-hero-subtitle { color: var(--text); text-shadow: none; }
${prefix}.mf-hero-desc, ${prefix}.mf-hero-meta { color: var(--text-muted); text-shadow: none; }
${prefix}.mf-btn-secondary { background: ${hexToRgba(card, 0.9)}; color: var(--text); border-color: ${hexToRgba(accent, 0.28)}; }
${prefix}.mf-category-icon {
  background: var(--card);
  color: ${safeAccentOnBg};
  border-color: ${hexToRgba(accent, 0.34)};
  box-shadow: 0 8px 24px ${hexToRgba(accent, 0.18)};
}
${prefix}.mf-category-title { color: var(--text); text-shadow: none; }
${prefix}.mf-doodle-svg { filter: none; opacity: 0.14 !important; }
${prefix}.mf-item-card {
  background-color: var(--card);
  background-image: ${dynamicPattern};
  background-repeat: repeat;
  border-color: ${hexToRgba(accent, 0.24)};
  box-shadow: 0 8px 24px ${hexToRgba(accent, 0.18)};
}
${prefix}.mf-item-card:hover {
  background-color: var(--card);
  box-shadow: 0 12px 30px ${hexToRgba(accent, 0.25)};
}
${prefix}.mf-item-price { color: ${safeAccentOnCard}; }
${prefix}.mf-btn-primary, ${prefix}.mf-comanda-btn, ${prefix}.mf-add-btn, ${prefix}.mf-counter-plus, ${prefix}.mf-back-top, ${prefix}.mf-review-submit {
  background: var(--accent);
  color: var(--accent-text);
  border-color: var(--accent);
  box-shadow: 0 8px 24px ${hexToRgba(accent, 0.18)};
}
${prefix}.mf-counter-minus {
  background: ${hexToRgba(accent, 0.1)};
  border: 1.5px solid ${safeAccentOnCard};
  color: ${safeAccentOnCard};
  box-shadow: 0 4px 12px ${hexToRgba(accent, 0.16)};
}
`
    : `
${bodySelector} {
  background-color: var(--bg);
  background-image:
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)' opacity='0.08'/%3E%3C/svg%3E"),
    radial-gradient(ellipse 80% 55% at 15% 10%, color-mix(in srgb, var(--accent) 11%, transparent) 0%, transparent 60%),
    radial-gradient(ellipse 70% 50% at 88% 35%, color-mix(in srgb, var(--secondary) 8%, transparent) 0%, transparent 55%),
    linear-gradient(180deg, var(--bg) 0%, var(--bg) 100%);
  color: var(--text);
}
${prefix}.mf-sticky-top {
  background: ${hexToRgba(bg, 0.76)};
  border-bottom: 1px solid ${hexToRgba(accent, 0.3)};
}
${prefix}.mf-item-card {
  background-color: var(--card);
  background-image: ${dynamicPattern};
  background-repeat: repeat;
  border-color: ${hexToRgba(accent, 0.28)};
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.34), 0 0 18px ${hexToRgba(accent, 0.18)};
}
${prefix}.mf-item-price { color: ${safeAccentOnCard}; }
${prefix}.mf-btn-primary, ${prefix}.mf-comanda-btn, ${prefix}.mf-add-btn, ${prefix}.mf-counter-plus, ${prefix}.mf-back-top, ${prefix}.mf-review-submit {
  background: var(--accent);
  color: var(--accent-text);
  border-color: var(--accent);
}
`;

  return `
/* Theme & site.theme CSS variables (${storeType}:${storeVisual?.id || activeTheme}) */
${rootSelector} {
  --bg: ${bg};
  --card: ${card};
  --card-bg: ${card};
  --text: ${safeText};
  --accent: ${accent};
  --neon: ${accent};
  --secondary: ${secondary};
  --tertiary: ${tertiary};
  --accent-text: ${accentText};
  --text-muted: ${safeMuted};
  --border-gold: ${hexToRgba(accent, 0.34)};
  --border-subtle: ${hexToRgba(accent, 0.16)};${fontVars}
}
${lightOverrides}
${prefix}.mf-item-media.mf-media-photo::after {
  background: linear-gradient(to right, transparent 70%, var(--card) 100%);
}
${prefix}.mf-drawer {
  background: ${hexToRgba(card, 0.94)};
  color: var(--text);
}
${prefix}.mf-modal-dialog {
  background: var(--card);
  color: var(--text);
}
${prefix}.mf-modal-hero::after {
  background: linear-gradient(to top, var(--card) 0%, transparent 45%);
}
`;
}

/**
 * Compila o template Handlebars correspondente ao modelo temático do cardápio
 * e retorna o documento HTML completo pronto para publicação.
 */
export function renderMenuToHtml(menu: FullMenu): string {
  const storeType = resolveStoreType(menu.store_type);
  const storeConfig = getStoreConfig(storeType);
  const storeVisual = storeConfig.isStore ? resolveStoreVisualModel(storeType, menu.visual_model) : null;
  const theme: ThemeModel = storeVisual
    ? storeVisual.baseTheme
    : VALID_THEMES.includes(menu.modelo_tema)
      ? menu.modelo_tema
      : 'japones';
  const hbsPath = path.join(TEMPLATES_DIR, `${theme}.hbs`);
  const cssPath = path.join(TEMPLATES_DIR, `${theme}.css`);

  const templateSource = fs.readFileSync(hbsPath, 'utf-8');
  const cssSource = fs.readFileSync(cssPath, 'utf-8');
  const template = Handlebars.compile(templateSource);

  let totalMaisPedidos = 0;
  let totalEspecialidades = 0;

  const categoriasVM = menu.categorias.map((cat, catIndex) => {
    const scale = computeAdaptiveScale(cat.itens.length);
    const anchorId = `cat-${cat.id}`;
    const effectiveIconKey = storeConfig.isStore ? storeConfig.categoryIconKey : cat.icone;
    const categoryIconSvg = iconSvgForKey(effectiveIconKey);
    const sectionDoodlesHtml = renderDoodlesToHtml(
      getSectionDoodles({
        nome: cat.nome,
        icone: effectiveIconKey,
        theme,
        sectionIndex: catIndex,
        storeType,
      })
    );

    const itensVM = cat.itens.map((item, itemIndex) => {
      if (item.mais_pedido) totalMaisPedidos += 1;
      if (item.especialidade) totalEspecialidades += 1;

      const hasImage = Boolean(
        item.imagem_url &&
          item.imagem_url.trim().length > 0 &&
          !isFsPhotoRef(item.imagem_url) &&
          menu.modo_imagem !== 'none'
      );
      const showPlaceholder = !hasImage && menu.modo_imagem === 'all';
      const hasMedia = hasImage || showPlaceholder;
      const itemId = String(item.id ?? `${menu.slug}-${catIndex}-${itemIndex}`);
      const visibilityMode = getDoodleMode(itemId);
      const doodlesHtml = renderDoodlesToHtml(
        getItemDoodles({
          itemId,
          nome: item.nome,
          descricao: item.descricao,
          categoriaNome: cat.nome,
          icone: effectiveIconKey,
          theme,
          itemIndex,
          visibilityMode,
          storeType,
        })
      );
      return {
        id: item.id,
        nome: item.nome,
        categoriaNome: cat.nome,
        descricao: sanitizeDescription(item.descricao, scale.truncateDescription),
        descricaoCompleta: item.descricao,
        preco: Number(item.preco || 0),
        precoFormatado: formatPriceBRL(item.preco),
        imagemUrl: hasImage ? formatStockPhotoUrl(item.imagem_url, 360) : '',
        hasImage,
        showPlaceholder,
        hasMedia,
        maisPedido: Boolean(item.mais_pedido),
        especialidade: Boolean(item.especialidade),
        scaleClass: scale.scaleClass,
        imageSizePx: scale.imageSizePx,
        titleFontPx: scale.titleFontPx,
        iconeSvg: categoryIconSvg,
        doodlesHtml,
      };
    });

    return {
      id: cat.id,
      anchorId,
      nome: cat.nome,
      nomeTraduzido: storeConfig.isStore ? '' : cat.nome_traduzido,
      descricao: cat.descricao,
      icone: effectiveIconKey,
      iconeSvg: categoryIconSvg,
      count: cat.itens.length,
      scale,
      sectionDoodlesHtml,
      itens: itensVM,
    };
  });

  const baseDefaults = getDefaultThemeColors(storeType, theme, storeVisual?.id, menu.cor_destaque);
  const resolvedBg = menu.theme?.bg || baseDefaults.bg;
  const resolvedAccent =
    menu.theme?.accent ||
    (storeVisual
      ? storeVisual.accent
      : theme === 'neutro'
        ? menu.cor_destaque || '#1a1a1a'
        : THEME_ACCENT_DEFAULTS[theme]);
  const topoSvgHtml = renderTopoBackgroundHtml(resolvedAccent, isLightColor(resolvedBg));
  const storeThemeCss = buildStoreThemeCss({
    store_type: storeType,
    visual_model: storeVisual?.id || menu.visual_model,
    modelo_tema: theme,
    cor_destaque: menu.cor_destaque,
    theme: menu.theme,
  });
  const extraFontsHtml = storeVisual
    ? `<link href="https://fonts.googleapis.com/css2?family=${storeVisual.googleFontsFamilyParam}&display=swap" rel="stylesheet" />`
    : '';

  const html = template({
    menu: {
      id: menu.id,
      slug: menu.slug,
      storeType,
      isStore: storeConfig.isStore,
      visualModelId: storeVisual?.id || '',
      nomeRestaurante: menu.nome_restaurante,
      subtitulo: menu.subtitulo,
      descricaoExperiencia: menu.descricao_experiencia,
      endereco: menu.endereco,
      horarioFuncionamento: menu.horario_funcionamento,
      modeloTema: theme,
      corDestaque: resolvedAccent,
      modoImagem: menu.modo_imagem,
      reviewsEnabled: menu.reviewsEnabled !== false,
      totalItens: menu.stats.total_itens,
      totalMaisPedidos,
      totalEspecialidades,
      texts: storeConfig.texts,
    },
    storeConfig,
    categorias: categoriasVM,
    extraFontsHtml,
    inlineCss: `${cssSource}${storeThemeCss}`,
    topoSvgHtml,
  });

  return html;
}

/**
 * Grava o arquivo HTML renderizado em /menus/:slug.html
 */
export function writePublishedMenuSnapshot(menu: FullMenu): string {
  const html = renderMenuToHtml(menu);
  const safeSlug = menu.slug.replace(/[^a-z0-9-]/gi, '');
  const outPath = path.resolve(MENUS_DIR, `${safeSlug}.html`);
  if (!outPath.startsWith(MENUS_DIR + path.sep)) {
    throw new Error('Caminho de cardápio inválido.');
  }
  fs.writeFileSync(outPath, html, 'utf-8');
  return outPath;
}
