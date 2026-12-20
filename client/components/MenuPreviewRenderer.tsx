/**
 * /client/components/MenuPreviewRenderer.tsx
 * Renderizador interativo de alta fidelidade no React que espelha os 5 modelos Handlebars
 * com topo fixo unificado (glassmorphism), luz glow nos cards, bordas gradiente 1px,
 * fundos radiais com ruído, mídia arredondada com máscara e Hero com texturas orgânicas.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  Beef,
  Cake,
  ExternalLink,
  EyeOff,
  FileArchive,
  Flame,
  Globe,
  Leaf,
  Loader2,
  Minus,
  Monitor,
  Palette,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  Smartphone,
  Snowflake,
  Star,
  Trash2,
  Utensils,
  Wine,
  X,
} from 'lucide-react';
import { api, getSessionToken } from '../lib/api.ts';
import { useFirebaseAuth } from '../lib/FirebaseProvider.tsx';
import {
  publishMenuInFirestore,
  unpublishMenuInFirestore,
  updateMenuInFirestore,
} from '../lib/firestoreMenus.ts';
import { getLargePhotoCached, getSiteThumbnailsCached } from '../lib/firestorePhotos.ts';
import {
  formatDeviceRatedLabel,
  getLocalSubmittedReview,
  getRatingsSummaryCached,
  listItemReviewsPage,
  REVIEWS_PAGE_SIZE,
  sanitizeReviewItemId,
  submitSiteItemReview,
  type SiteRatingsSummary,
  type SiteReviewItem,
} from '../lib/firestoreReviews.ts';
import {
  formatStockPhotoUrl,
  getFsPhotoItemId,
  isFsPhotoRef,
  sanitizePhotoDocId,
} from '../../shared/imageUrls.ts';
import { formatBRL, formatDescriptionForScale, getAdaptiveScale } from '../lib/adaptiveScale.ts';
import { THEME_CATALOG, type FullMenu, type MenuItem, type PetTarget, type SiteThemeOverrides, type ThemeModel } from '../types.ts';
import { TopoBackground } from './TopoBackground.tsx';
import { CheckoutPlaceholder, handleCheckout } from './CheckoutPlaceholder.tsx';
import { PublishModal } from './PublishModal.tsx';
import { ThemeCustomizerDrawer } from './ThemeCustomizerDrawer.tsx';
import {
  getDoodleMode,
  getItemDoodles,
  getPetShopDrawingDef,
  getSectionDoodles,
  isAlcoholicItem,
  type DoodleMode,
  type DoodlePlacement,
} from '../../shared/doodles.ts';
import { formatRatingValue, summarizeRealReviews, type UserReview } from '../../shared/ratings.ts';
import { hasStoreWhatsApp, resolveStoreRecebimento } from '../../shared/storeOrders.ts';
import { getDefaultThemeColors, getStoreConfig, resolveStoreType, resolveStoreVisualModel } from '../../shared/storeTypes.ts';
import {
  buildDynamicCardPattern,
  deriveMutedColor,
  ensureReadableText,
  getReadableOnColor,
  hexToRgba,
  isLightColor,
  mixHex,
} from '../../shared/themeColors.ts';

function getFoodCardBadges(item: MenuItem): string[] {
  const badges: string[] = [];
  if (item.vegetariano === true) badges.push('Vegetariano');
  if (item.picante === true) badges.push('Picante');
  if (item.sem_gluten === true) badges.push('Sem glúten');
  if (item.alcoolico === true || isAlcoholicItem(`${item.nome} ${item.descricao || ''}`)) {
    badges.push('+18');
  }
  const serveN = Math.round(Number(item.serve_pessoas));
  if (Number.isFinite(serveN) && serveN >= 1 && serveN <= 50) {
    badges.push(`Serve ${serveN}`);
  }
  return badges;
}

function DoodleLayer({
  doodles,
  palette,
  className,
  isLight = false,
  accent,
  preserveOpacity = false,
}: {
  doodles: DoodlePlacement[];
  palette: { primary: string; secondary: string; tertiary: string };
  className: string;
  isLight?: boolean;
  accent?: string;
  preserveOpacity?: boolean;
}) {
  if (!doodles.length) return null;
  return (
    <div className={className} aria-hidden="true">
      {doodles.map((d) => {
        const effectiveOpacity = preserveOpacity
          ? d.opacity
          : isLight
            ? Math.min(0.18, Math.max(0.1, Number((d.opacity * 0.34).toFixed(2))))
            : d.opacity;
        const effectiveColor = isLight
          ? accent || palette.primary
          : palette[d.tone] || palette.primary;
        return (
          <svg
            key={d.id}
            className={`mf-doodle-svg mf-doodle-zone-${d.zone}`}
            viewBox={d.viewBox}
            fill="none"
            stroke="currentColor"
            strokeWidth={d.strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              color: effectiveColor,
              width: `${d.sizePx}px`,
              height: `${d.sizePx}px`,
              top: d.top,
              right: d.right,
              bottom: d.bottom,
              left: d.left,
              opacity: effectiveOpacity,
              transform: d.rotateDeg !== 0 ? `rotate(${d.rotateDeg}deg)` : undefined,
            }}
          >
            {d.primitives.map((p, idx) => {
              if (p.tag === 'path') {
                return <path key={idx} d={p.d} />;
              }
              if (p.tag === 'circle') {
                return <circle key={idx} cx={p.cx} cy={p.cy} r={p.r} />;
              }
              return <line key={idx} x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2} />;
            })}
          </svg>
        );
      })}
    </div>
  );
}

interface MenuPreviewRendererProps {
  menu: FullMenu;
  publicMode?: boolean;
  exampleMode?: boolean;
  staticExportMode?: boolean;
  thumbMap?: Record<string, string>;
  largeMap?: Record<string, string>;
  ratingsSummary?: SiteRatingsSummary;
  heroTextureOverride?: string;
  onMenuUpdated?: (updated: FullMenu) => void;
  onBackToDashboard?: () => void;
  onExitExample?: () => void;
  onEditMenu?: () => void;
  onOpenSelfHost?: () => void;
  onTrackItemOpen?: (itemId: string) => void;
  onTrackAddToCart?: () => void;
}

function CategoryIcon({ iconKey }: { iconKey: string }) {
  switch (iconKey) {
    case 'hanger':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 10c0-1.6-1.4-2.5 0-3.8 1.2-1.1 2.8.1 2.2 1.6L12 10Z" />
          <path d="M12 10 3.2 16.4A1.2 1.2 0 0 0 3.9 18.5h16.2a1.2 1.2 0 0 0 .7-2.1L12 10Z" />
        </svg>
      );
    case 'diamond':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6.5 4h11l4 5.5L12 20 2.5 9.5 6.5 4Z" />
          <path d="M2.5 9.5h19" />
          <path d="M6.5 4 9 9.5 12 20l3-10.5L17.5 4" />
          <path d="M9 9.5 12 4l3 5.5" />
        </svg>
      );
    case 'paw':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="6.2" cy="9.5" r="1.7" />
          <circle cx="10" cy="5.8" r="1.7" />
          <circle cx="14.2" cy="5.8" r="1.7" />
          <circle cx="18" cy="9.5" r="1.7" />
          <path d="M7.2 16.3c0-2.6 2.1-4.3 4.8-4.3s4.8 1.7 4.8 4.3c0 2.1-2 3.2-4.8 3.2s-4.8-1.1-4.8-3.2Z" />
        </svg>
      );
    case 'lipstick':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="8.2" y="13.5" width="7.6" height="7.5" rx="1" />
          <path d="M9.4 9.5h5.2v4H9.4v-4Z" />
          <path d="M10.2 9.5V4.8L13.8 3v6.5" />
        </svg>
      );
    case 'flame':
      return <Flame className="w-4 h-4" />;
    case 'snowflake':
      return <Snowflake className="w-4 h-4" />;
    case 'wine':
      return <Wine className="w-4 h-4" />;
    case 'beef':
      return <Beef className="w-4 h-4" />;
    case 'leaf':
      return <Leaf className="w-4 h-4" />;
    case 'cake':
      return <Cake className="w-4 h-4" />;
    default:
      return <Utensils className="w-4 h-4" />;
  }
}

function ItalicSecondWord({ text, accentColor }: { text: string; accentColor: string }) {
  const parts = text.trim().split(/\s+/);
  if (parts.length < 2) return <>{text}</>;
  return (
    <>
      {parts[0]}{' '}
      <em style={{ fontStyle: 'italic', color: accentColor, fontWeight: 600 }}>{parts[1]}</em>
      {parts.length > 2 ? ` ${parts.slice(2).join(' ')}` : ''}
    </>
  );
}

const NOISE_SVG_DATA =
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)' opacity='0.11'/%3E%3C/svg%3E")`;

const LIGHT_NOISE_SVG_DATA =
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='0.035'/%3E%3C/svg%3E")`;



const ARABESQUE_SVG_DATA =
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Cg fill='none' stroke='%23d4a338' stroke-opacity='0.14' stroke-width='1'%3E%3Cpath d='M32 0L40 24L64 32L40 40L32 64L24 40L0 32L24 24Z'/%3E%3Ccircle cx='32' cy='32' r='10'/%3E%3C/g%3E%3C/svg%3E")`;

const HERO_TEXTURE_BY_THEME: Record<ThemeModel, string> = {
  japones: '/src/assets/images/hero_texture_slate_1797042164488.jpg',
  brasileiro: '/src/assets/images/hero_texture_wood_1797042165682.jpg',
  arabe: '/src/assets/images/hero_texture_terracotta_1797042165590.jpg',
  neutro: '/src/assets/images/hero_texture_travertine_1797042166256.jpg',
  'bar-hamburgueria': '/src/assets/images/hero_texture_concrete_1797042166987.jpg',
};

const CLOTHING_COLOR_MAP: Record<string, string> = {
  preto: '#18181b',
  preta: '#18181b',
  branco: '#f8fafc',
  branca: '#f8fafc',
  'off-white': '#f3efe6',
  'off white': '#f3efe6',
  champagne: '#e8dcc4',
  creme: '#f5eedc',
  cru: '#e7decb',
  areia: '#d8c7ad',
  bege: '#d5bfa3',
  nude: '#d9b59e',
  caqui: '#b5a27a',
  caramelo: '#9c5a2c',
  marrom: '#6b4226',
  chocolate: '#4a2c20',
  terracota: '#c06244',
  tomate: '#e2452b',
  vermelho: '#c62828',
  vermelha: '#c62828',
  vinho: '#6b1d2f',
  bordo: '#6b1d2f',
  rosa: '#e68fa3',
  rose: '#b8566b',
  pink: '#db2777',
  lilas: '#c4b5fd',
  roxo: '#6d28d9',
  azul: '#2563eb',
  'azul marinho': '#1e293b',
  marinho: '#1e293b',
  celeste: '#7dd3fc',
  jeans: '#3b5998',
  turquesa: '#14a6a0',
  verde: '#2f6f4e',
  oliva: '#556b2f',
  militar: '#4b5320',
  menta: '#99f6e4',
  amarelo: '#eab308',
  mostarda: '#ca8a04',
  laranja: '#ea580c',
  cinza: '#71717a',
  grafite: '#3f3f46',
  prata: '#cbd5e1',
  dourado: '#d4af37',
  ouro: '#d4af37',
};

function resolveColorSwatchHex(colorName: string): string {
  const raw = (colorName || '').trim();
  if (/^#[0-9a-fA-F]{3,8}$/.test(raw)) return raw;
  const key = raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
  return CLOTHING_COLOR_MAP[key] || '#9ca3af';
}

const SKIN_TYPE_LABELS: Record<string, string> = {
  oleosa: 'Pele oleosa',
  seca: 'Pele seca',
  mista: 'Pele mista',
};

export function MenuPreviewRenderer({
  menu,
  publicMode = false,
  exampleMode = false,
  staticExportMode = false,
  thumbMap,
  largeMap,
  ratingsSummary,
  heroTextureOverride,
  onMenuUpdated,
  onBackToDashboard,
  onExitExample,
  onEditMenu,
  onOpenSelfHost,
  onTrackItemOpen,
  onTrackAddToCart,
}: MenuPreviewRendererProps) {
  const isEdgeToEdge = publicMode || exampleMode || staticExportMode;
  const storeType = resolveStoreType(menu.store_type);
  const storeConfig = getStoreConfig(storeType);
  const isStore = storeConfig.isStore;
  const isPetShop = storeType === 'petshop';
  const isRoupas = storeType === 'roupas';
  const isJoias = storeType === 'joias';
  const isCosmeticos = storeType === 'cosmeticos';
  const storeRecebimento = useMemo(
    () => resolveStoreRecebimento(menu.recebimento, menu.paymentConfig),
    [menu.recebimento, menu.paymentConfig]
  );
  const isVitrine = isStore && storeRecebimento.vitrine === true;
  const cartStorageKey = `cart:${menu.id}`;

  const initialStoreModel = isStore ? resolveStoreVisualModel(storeType, menu.visual_model) : null;
  const [activeTheme, setActiveTheme] = useState<ThemeModel>(
    initialStoreModel ? initialStoreModel.baseTheme : menu.modelo_tema
  );
  const [activeStoreModelId, setActiveStoreModelId] = useState<string>(
    initialStoreModel ? initialStoreModel.id : ''
  );
  const [neutralAccent, setNeutralAccent] = useState<string>(menu.cor_destaque || '#1a1a1a');
  const [liveThemeOverride, setLiveThemeOverride] = useState<SiteThemeOverrides | undefined>(menu.theme);
  const [themeDrawerOpen, setThemeDrawerOpen] = useState(false);
  const [savingTheme, setSavingTheme] = useState(false);
  const [viewportMode, setViewportMode] = useState<'desktop' | 'mobile'>('desktop');
  const [simulatedTier, setSimulatedTier] = useState<'auto' | 'large' | 'medium' | 'compact'>('auto');

  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [unpublishing, setUnpublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'popular' | 'specialty'>('all');
  const [petTargetFilter, setPetTargetFilter] = useState<'todos' | PetTarget>('todos');
  const [cosmeticSkinFilter, setCosmeticSkinFilter] = useState<string>('todos');
  const [cosmeticToneFilter, setCosmeticToneFilter] = useState<string>('todos');
  const [comandaOpen, setComandaOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [itemQuantities, setItemQuantities] = useState<Record<string, number>>({});
  const [comandaItems, setComandaItems] = useState<Record<string, MenuItem>>({});
  const [cartMeta, setCartMeta] = useState<
    Record<
      string,
      {
        baseItemId: string;
        tamanho?: string;
        cor?: string;
        embalagemPresente?: boolean;
        embalagemPresentePreco?: number;
      }
    >
  >({});
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [giftWrapSelected, setGiftWrapSelected] = useState<boolean>(false);
  const [cartHydrated, setCartHydrated] = useState(false);
  const [reviewVersion, setReviewVersion] = useState(0);

  const reviewsEnabled = staticExportMode
    ? false
    : typeof menu.reviewsEnabled === 'boolean'
      ? menu.reviewsEnabled
      : typeof menu.reviews_enabled === 'number'
        ? menu.reviews_enabled !== 0
        : true;
  const [selectedModalItem, setSelectedModalItem] = useState<{
    item: MenuItem;
    itemId: string;
    catIdx: number;
    itemIdx: number;
    catNome: string;
    catIcon: string;
    showPhoto: boolean;
    cardAccent: string;
  } | null>(null);
  const [selectedStars, setSelectedStars] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [localSummary, setLocalSummary] = useState<SiteRatingsSummary>(
    ratingsSummary ?? { items: {}, hasSummaryDoc: false }
  );
  const [modalComments, setModalComments] = useState<SiteReviewItem[]>([]);
  const [modalCommentsCursor, setModalCommentsCursor] = useState<unknown>(null);
  const [modalCommentsHasMore, setModalCommentsHasMore] = useState(false);
  const [modalCommentsLoading, setModalCommentsLoading] = useState(false);
  const [localRatedMap, setLocalRatedMap] = useState<Record<string, { nota: number; comentario: string }>>({});
  const [exampleReviews, setExampleReviews] = useState<
    Record<string, { stars: number; comment: string; dateLabel: string }>
  >({});
  const [loadedThumbMap, setLoadedThumbMap] = useState<Record<string, string>>({});
  const [modalLargePhoto, setModalLargePhoto] = useState<string | null>(null);
  const { authReady, firebaseUser, isAuthenticated } = useFirebaseAuth();
  const isFirestoreMenu =
    !staticExportMode && !exampleMode && authReady && isAuthenticated && Boolean(firebaseUser) && typeof menu.id === 'string';
  const isFirestoreReviewsActive =
    !staticExportMode && !exampleMode && Boolean(menu.slug);

  const effectiveThumbMap = useMemo(
    () => (thumbMap && Object.keys(thumbMap).length > 0 ? thumbMap : loadedThumbMap),
    [thumbMap, loadedThumbMap]
  );

  const hasFsPhotoItems = useMemo(
    () =>
      menu.categorias.some((c) =>
        (c.itens || []).some((it) => isFsPhotoRef(it.imagem_url))
      ),
    [menu.categorias]
  );

  useEffect(() => {
    if (staticExportMode || exampleMode || thumbMap !== undefined || !hasFsPhotoItems || !menu.slug) return;
    let cancelled = false;
    void getSiteThumbnailsCached(menu.slug).then((map) => {
      if (!cancelled) setLoadedThumbMap(map);
    });
    return () => {
      cancelled = true;
    };
  }, [staticExportMode, exampleMode, thumbMap, hasFsPhotoItems, menu.slug]);

  useEffect(() => {
    if (!selectedModalItem) {
      setModalLargePhoto(null);
      return;
    }
    const rawUrl = selectedModalItem.item.imagem_url;
    if (staticExportMode) {
      if (isFsPhotoRef(rawUrl)) {
        const refId = sanitizePhotoDocId(getFsPhotoItemId(rawUrl) || '');
        setModalLargePhoto(refId && largeMap ? largeMap[refId] || null : null);
      } else {
        setModalLargePhoto(rawUrl || null);
      }
      return;
    }
    if (exampleMode || !menu.slug) {
      setModalLargePhoto(null);
      return;
    }
    if (!isFsPhotoRef(rawUrl)) {
      setModalLargePhoto(null);
      return;
    }
    const refId = getFsPhotoItemId(rawUrl);
    if (!refId) {
      setModalLargePhoto(null);
      return;
    }
    let cancelled = false;
    setModalLargePhoto(null);
    void getLargePhotoCached(menu.slug, refId).then((dataUrl) => {
      if (!cancelled && dataUrl) {
        setModalLargePhoto(dataUrl);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [selectedModalItem, menu.slug, staticExportMode, exampleMode, largeMap]);

  function resolveCardImageSrc(item: MenuItem): string {
    if (!item.imagem_url) return '';
    if (isFsPhotoRef(item.imagem_url)) {
      const refId = sanitizePhotoDocId(getFsPhotoItemId(item.imagem_url) || '');
      return refId ? effectiveThumbMap[refId] || '' : '';
    }
    if (staticExportMode) return item.imagem_url;
    return formatStockPhotoUrl(item.imagem_url, 360);
  }

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ratingsSummary) {
      setLocalSummary(ratingsSummary);
      return;
    }
    if (!isFirestoreReviewsActive || !reviewsEnabled || !menu.slug) {
      setLocalSummary({ items: {}, hasSummaryDoc: false });
      return;
    }
    let cancelled = false;
    void getRatingsSummaryCached(menu.slug).then((summary) => {
      if (!cancelled) setLocalSummary(summary);
    });
    return () => {
      cancelled = true;
    };
  }, [ratingsSummary, isFirestoreReviewsActive, reviewsEnabled, menu.slug]);

  // Hidrata e persiste o carrinho por loja no localStorage sob a chave cart:{storeId}
  useEffect(() => {
    const resolved = isStore ? resolveStoreVisualModel(storeType, menu.visual_model) : null;
    setActiveTheme(resolved ? resolved.baseTheme : menu.modelo_tema);
    setActiveStoreModelId(resolved ? resolved.id : '');
    setNeutralAccent(menu.cor_destaque || '#1a1a1a');
    setLiveThemeOverride(menu.theme);
    setCheckoutOpen(false);
    setComandaOpen(false);
    setExampleReviews({});
    setPetTargetFilter('todos');
    setCosmeticSkinFilter('todos');
    setCosmeticToneFilter('todos');
    setCartHydrated(false);

    if (staticExportMode || exampleMode || !isStore || typeof window === 'undefined') {
      setItemQuantities({});
      setComandaItems({});
      setCartMeta({});
      setCartHydrated(true);
      return;
    }

    try {
      const raw = window.localStorage.getItem(cartStorageKey);
      if (!raw) {
        setItemQuantities({});
        setComandaItems({});
        setCartMeta({});
        setCartHydrated(true);
        return;
      }
      const parsed = JSON.parse(raw) as Array<{
        key: string;
        qty: number;
        item: MenuItem;
        baseItemId?: string;
        tamanho?: string;
        cor?: string;
        embalagemPresente?: boolean;
        embalagemPresentePreco?: number;
      }>;
      if (Array.isArray(parsed)) {
        const nextQty: Record<string, number> = {};
        const nextItems: Record<string, MenuItem> = {};
        const nextMeta: Record<
          string,
          {
            baseItemId: string;
            tamanho?: string;
            cor?: string;
            embalagemPresente?: boolean;
            embalagemPresentePreco?: number;
          }
        > = {};
        for (const row of parsed) {
          if (row && row.key && row.item && Number(row.qty) > 0) {
            nextQty[row.key] = Number(row.qty);
            nextItems[row.key] = row.item;
            if (row.baseItemId || row.tamanho || row.cor || row.embalagemPresente) {
              nextMeta[row.key] = {
                baseItemId: row.baseItemId || row.key.split('__v_')[0],
                ...(row.tamanho ? { tamanho: row.tamanho } : {}),
                ...(row.cor ? { cor: row.cor } : {}),
                ...(row.embalagemPresente ? { embalagemPresente: true } : {}),
                ...(typeof row.embalagemPresentePreco === 'number'
                  ? { embalagemPresentePreco: row.embalagemPresentePreco }
                  : {}),
              };
            }
          }
        }
        setItemQuantities(nextQty);
        setComandaItems(nextItems);
        setCartMeta(nextMeta);
      }
    } catch {
      setItemQuantities({});
      setComandaItems({});
      setCartMeta({});
    } finally {
      setCartHydrated(true);
    }
  }, [menu.id, menu.modelo_tema, menu.visual_model, menu.cor_destaque, menu.theme, isStore, storeType, cartStorageKey, exampleMode]);

  useEffect(() => {
    if (!selectedModalItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedModalItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedModalItem]);

  const doodleModeMap = useMemo(() => {
    const map = new Map<string, DoodleMode>();
    menu.categorias.forEach((cat, catIdx) => {
      cat.itens.forEach((item, itemIdx) => {
        const itemId = String(item.id ?? `${menu.slug}-${catIdx}-${itemIdx}`);
        map.set(itemId, getDoodleMode(itemId));
      });
    });
    return map;
  }, [menu.slug, menu.categorias]);

  const activeStoreModel = useMemo(
    () => (isStore ? resolveStoreVisualModel(storeType, activeStoreModelId) : null),
    [isStore, storeType, activeStoreModelId]
  );

  const baseThemeDefaults = useMemo(
    () => getDefaultThemeColors(storeType, activeTheme, activeStoreModel?.id, neutralAccent),
    [storeType, activeTheme, activeStoreModel?.id, neutralAccent]
  );

  const resolvedColors = useMemo(
    () => ({
      bg: liveThemeOverride?.bg || baseThemeDefaults.bg,
      card: liveThemeOverride?.card || baseThemeDefaults.card,
      text: liveThemeOverride?.text || baseThemeDefaults.text,
      accent: liveThemeOverride?.accent || baseThemeDefaults.accent,
    }),
    [liveThemeOverride, baseThemeDefaults]
  );

  const hasCustomTheme = Boolean(
    liveThemeOverride &&
      (liveThemeOverride.bg || liveThemeOverride.card || liveThemeOverride.text || liveThemeOverride.accent)
  );
  const isLightTheme = isLightColor(resolvedColors.bg);
  const isLightCard = isLightColor(resolvedColors.card);
  const safeText = ensureReadableText(resolvedColors.text, resolvedColors.bg, 4.5, resolvedColors.card);
  const safeMuted = deriveMutedColor(safeText, resolvedColors.bg, resolvedColors.card);
  const accentText = getReadableOnColor(resolvedColors.accent);
  const safeAccentOnBg = ensureReadableText(resolvedColors.accent, resolvedColors.bg, 4.5);
  const safeAccentOnCard = ensureReadableText(resolvedColors.accent, resolvedColors.card, 4.5);

  const theme = useMemo(() => {
    if (activeStoreModel) {
      return {
        id: activeStoreModel.baseTheme,
        name: activeStoreModel.name,
        subtitle: activeStoreModel.subtitle,
        bg: resolvedColors.bg,
        card: resolvedColors.card,
        accent: resolvedColors.accent,
        text: safeText,
        muted: safeMuted,
        fontDisplay: activeStoreModel.fontDisplay,
        fontBody: activeStoreModel.fontBody,
      };
    }
    const base = THEME_CATALOG[activeTheme] || THEME_CATALOG.japones;
    return {
      ...base,
      bg: resolvedColors.bg,
      card: resolvedColors.card,
      accent: resolvedColors.accent,
      text: safeText,
      muted: safeMuted,
    };
  }, [activeStoreModel, activeTheme, resolvedColors, safeText, safeMuted]);

  const borderColor = isLightTheme ? hexToRgba(safeText, 0.1) : 'rgba(255,255,255,0.1)';
  const accentBorder = hexToRgba(resolvedColors.accent, isLightTheme ? 0.28 : 0.36);

  const palette = useMemo(() => {
    if (liveThemeOverride?.accent) {
      return {
        primary: resolvedColors.accent,
        secondary: mixHex(resolvedColors.accent, safeText, 0.2),
        tertiary: mixHex(resolvedColors.accent, resolvedColors.bg, 0.24),
      };
    }
    if (activeStoreModel) {
      return {
        primary: resolvedColors.accent,
        secondary: activeStoreModel.secondary,
        tertiary: activeStoreModel.tertiary,
      };
    }
    if (activeTheme === 'japones') {
      return { primary: '#f5cd47', secondary: '#e88ca5', tertiary: '#5eead4' };
    }
    if (activeTheme === 'brasileiro') {
      return { primary: '#fde047', secondary: '#4ade80', tertiary: '#fb923c' };
    }
    if (activeTheme === 'arabe') {
      return { primary: '#f58b3c', secondary: '#38bdf8', tertiary: '#eab308' };
    }
    if (activeTheme === 'bar-hamburgueria') {
      return { primary: '#ff6b2c', secondary: '#fbbf24', tertiary: '#38bdf8' };
    }
    return { primary: resolvedColors.accent, secondary: '#689f86', tertiary: '#9d7fe6' };
  }, [liveThemeOverride?.accent, activeStoreModel, activeTheme, resolvedColors.accent, resolvedColors.bg, safeText]);

  const dynamicCardPattern = useMemo(
    () => buildDynamicCardPattern(storeType, activeTheme, resolvedColors.accent, isLightTheme),
    [storeType, activeTheme, resolvedColors.accent, isLightTheme]
  );

  const themeVars = useMemo((): React.CSSProperties => {
    const softLightShadow = `0 8px 24px ${hexToRgba(resolvedColors.accent, 0.18)}`;
    const softLightShadowHover = `0 12px 30px ${hexToRgba(resolvedColors.accent, 0.25)}`;
    const darkGlow = `0 4px 20px rgba(0, 0, 0, 0.34), 0 0 16px ${hexToRgba(resolvedColors.accent, 0.2)}`;
    const darkGlowHover = `0 8px 28px rgba(0, 0, 0, 0.42), 0 0 26px ${hexToRgba(resolvedColors.accent, 0.34)}`;

    return {
      ['--bg' as string]: resolvedColors.bg,
      ['--card' as string]: resolvedColors.card,
      ['--text' as string]: safeText,
      ['--accent' as string]: resolvedColors.accent,
      ['--pv-card-bg' as string]: resolvedColors.card,
      ['--pv-glow' as string]: isLightTheme ? softLightShadow : darkGlow,
      ['--pv-glow-hover' as string]: isLightTheme ? softLightShadowHover : darkGlowHover,
      ['--pv-grad-start' as string]: hexToRgba(resolvedColors.accent, isLightTheme ? 0.34 : 0.55),
      ['--pv-grad-mid' as string]: isLightTheme
        ? hexToRgba(safeText, 0.08)
        : 'rgba(255, 255, 255, 0.12)',
      ['--pv-grad-end' as string]: hexToRgba(resolvedColors.accent, isLightTheme ? 0.18 : 0.26),
      ['--pv-btn-glow' as string]: isLightTheme
        ? softLightShadow
        : `0 0 16px ${hexToRgba(resolvedColors.accent, 0.36)}`,
      ['--pv-btn-glow-hover' as string]: isLightTheme
        ? softLightShadowHover
        : `0 0 24px ${hexToRgba(resolvedColors.accent, 0.58)}`,
    };
  }, [resolvedColors, safeText, isLightTheme]);

  const containerBackgroundStyle = useMemo((): React.CSSProperties => {
    if (isLightTheme) {
      return {
        backgroundColor: 'var(--bg)',
        backgroundImage: `${LIGHT_NOISE_SVG_DATA}, radial-gradient(ellipse 85% 55% at 12% 8%, ${hexToRgba(resolvedColors.accent, 0.09)} 0%, transparent 62%), radial-gradient(ellipse 75% 50% at 88% 22%, ${hexToRgba(resolvedColors.card, 0.65)} 0%, transparent 58%), linear-gradient(170deg, ${resolvedColors.bg} 0%, ${resolvedColors.bg} 100%)`,
        backgroundSize: '160px 160px, auto, auto, auto',
      };
    }
    if (hasCustomTheme || activeStoreModel) {
      return {
        backgroundColor: 'var(--bg)',
        backgroundImage: `${NOISE_SVG_DATA}, radial-gradient(ellipse 80% 55% at 15% 10%, ${hexToRgba(resolvedColors.accent, 0.1)} 0%, transparent 60%), radial-gradient(ellipse 70% 50% at 88% 35%, ${hexToRgba(palette.secondary, 0.08)} 0%, transparent 55%), linear-gradient(170deg, ${resolvedColors.bg} 0%, ${resolvedColors.bg} 100%)`,
        backgroundSize: '180px 180px, auto, auto, auto',
      };
    }
    if (activeTheme === 'japones') {
      return {
        backgroundColor: 'var(--bg)',
        backgroundImage: `${NOISE_SVG_DATA}, radial-gradient(ellipse 80% 55% at 15% 10%, rgba(212, 175, 55, 0.09) 0%, transparent 60%), radial-gradient(ellipse 70% 50% at 88% 35%, rgba(232, 140, 165, 0.07) 0%, transparent 55%), radial-gradient(circle at top left, #201c26 0%, #0f0f11 55%, #070709 100%)`,
        backgroundSize: '180px 180px, auto, auto, auto',
      };
    }
    if (activeTheme === 'brasileiro') {
      return {
        backgroundColor: 'var(--bg)',
        backgroundImage: `${NOISE_SVG_DATA}, radial-gradient(ellipse 80% 55% at 15% 12%, rgba(74, 222, 128, 0.1) 0%, transparent 58%), radial-gradient(ellipse 70% 50% at 88% 36%, rgba(250, 204, 21, 0.08) 0%, transparent 56%), radial-gradient(circle at top left, #1a2e24 0%, #0a1c14 55%, #050e0a 100%)`,
        backgroundSize: '180px 180px, auto, auto, auto',
      };
    }
    if (activeTheme === 'arabe') {
      return {
        backgroundColor: 'var(--bg)',
        backgroundImage: `${NOISE_SVG_DATA}, radial-gradient(ellipse 80% 55% at 14% 10%, rgba(217, 119, 54, 0.1) 0%, transparent 58%), radial-gradient(ellipse 70% 50% at 88% 36%, rgba(56, 189, 248, 0.06) 0%, transparent 56%), radial-gradient(circle at top left, #342a1f 0%, #2c241b 55%, #17120d 100%)`,
        backgroundSize: '180px 180px, auto, auto, auto',
      };
    }
    return {
      backgroundColor: 'var(--bg)',
      backgroundImage: `${NOISE_SVG_DATA}, radial-gradient(ellipse 80% 55% at 14% 10%, rgba(255, 90, 31, 0.1) 0%, transparent 58%), radial-gradient(ellipse 70% 50% at 88% 36%, rgba(251, 191, 36, 0.07) 0%, transparent 56%), radial-gradient(circle at top left, #24130d 0%, #0a0a0a 55%, #050505 100%), linear-gradient(335deg, rgba(255,255,255,0.02) 23px, transparent 23px), linear-gradient(155deg, rgba(255,255,255,0.02) 23px, transparent 23px)`,
      backgroundSize: '180px 180px, auto, auto, auto, 58px 58px, 58px 58px',
    };
  }, [isLightTheme, hasCustomTheme, activeStoreModel, activeTheme, resolvedColors.bg, resolvedColors.card, resolvedColors.accent, palette.secondary]);

  const heroBackgroundStyle = useMemo((): React.CSSProperties => {
    const tex =
      heroTextureOverride ||
      (activeStoreModel ? activeStoreModel.heroTextureUrl : HERO_TEXTURE_BY_THEME[activeTheme]);
    if (isLightTheme) {
      return {
        backgroundImage: `linear-gradient(to bottom, ${hexToRgba(resolvedColors.bg, 0.56)} 0%, ${hexToRgba(resolvedColors.bg, 0.86)} 62%, ${resolvedColors.bg} 100%), url('${tex}')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      };
    }
    if (!activeStoreModel && activeTheme === 'arabe' && !hasCustomTheme) {
      return {
        backgroundImage: `linear-gradient(to bottom, rgba(0, 0, 0, 0.24) 0%, rgba(44, 36, 27, 0.72) 62%, ${resolvedColors.bg} 100%), ${ARABESQUE_SVG_DATA}, url('${tex}')`,
        backgroundSize: 'auto, 64px 64px, cover',
        backgroundPosition: 'center',
      };
    }
    return {
      backgroundImage: `linear-gradient(to bottom, rgba(0, 0, 0, 0.26) 0%, ${hexToRgba(resolvedColors.bg, 0.72)} 62%, ${resolvedColors.bg} 100%), url('${tex}')`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    };
  }, [heroTextureOverride, activeStoreModel, activeTheme, isLightTheme, hasCustomTheme, resolvedColors.bg]);

  const totals = useMemo(() => {
    let total = 0;
    let popular = 0;
    let specialty = 0;
    for (const cat of menu.categorias) {
      for (const item of cat.itens) {
        total += 1;
        if (item.mais_pedido) popular += 1;
        if (item.especialidade) specialty += 1;
      }
    }
    return { total, popular, specialty };
  }, [menu]);

  const petUniquePhotoAllowedIds = useMemo(() => {
    const allowed = new Set<string>();
    if (!isPetShop) return allowed;
    const usedUrls = new Set<string>();
    menu.categorias.forEach((cat, origCatIdx) => {
      cat.itens.forEach((item, origItemIdx) => {
        const itemId = String(item.id ?? `${menu.slug}-${origCatIdx}-${origItemIdx}`);
        const rawUrl = (item.imagem_url || '').trim();
        if (!rawUrl || menu.modo_imagem === 'none') return;
        if (usedUrls.has(rawUrl)) return;
        usedUrls.add(rawUrl);
        allowed.add(itemId);
      });
    });
    return allowed;
  }, [isPetShop, menu.categorias, menu.slug, menu.modo_imagem]);

  const cosmeticFilterOptions = useMemo(() => {
    if (!isCosmeticos) {
      return { skinTypes: [] as string[], tones: [] as string[] };
    }
    const skinSet = new Set<string>();
    const toneSet = new Set<string>();
    menu.categorias.forEach((cat) => {
      cat.itens.forEach((item) => {
        const s = (item.tipo_pele || '').trim().toLowerCase();
        if (s === 'oleosa' || s === 'seca' || s === 'mista') skinSet.add(s);
        const t = (item.tom || '').trim();
        if (t) toneSet.add(t);
      });
    });
    const skinOrder = ['oleosa', 'seca', 'mista'];
    return {
      skinTypes: skinOrder.filter((s) => skinSet.has(s)),
      tones: Array.from(toneSet),
    };
  }, [isCosmeticos, menu.categorias]);

  const hasCosmeticFilters =
    isCosmeticos &&
    (cosmeticFilterOptions.skinTypes.length > 0 || cosmeticFilterOptions.tones.length > 0);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menu.categorias
      .map((cat, origCatIdx) => {
        const items = cat.itens
          .map((item, origItemIdx) => ({
            item,
            itemId: String(item.id ?? `${menu.slug}-${origCatIdx}-${origItemIdx}`),
            origCatIdx,
            origItemIdx,
          }))
          .filter(({ item }) => {
            const matchesFilter = isPetShop
              ? petTargetFilter === 'todos' || item.para === petTargetFilter
              : hasCosmeticFilters
                ? (cosmeticSkinFilter === 'todos' ||
                    (item.tipo_pele || '').trim().toLowerCase() === cosmeticSkinFilter) &&
                  (cosmeticToneFilter === 'todos' ||
                    (item.tom || '').trim().toLowerCase() === cosmeticToneFilter.toLowerCase())
                : filterMode === 'all' ||
                  (filterMode === 'popular' && Boolean(item.mais_pedido)) ||
                  (filterMode === 'specialty' && Boolean(item.especialidade));
            const matchesSearch =
              !q ||
              item.nome.toLowerCase().includes(q) ||
              (item.descricao || '').toLowerCase().includes(q) ||
              cat.nome.toLowerCase().includes(q);
            return matchesFilter && matchesSearch;
          });

        const effectiveCount =
          simulatedTier === 'auto'
            ? cat.itens.length
            : simulatedTier === 'large'
              ? 6
              : simulatedTier === 'medium'
                ? 18
                : 35;

        return {
          ...cat,
          origCatIdx,
          filteredItems: items,
          scale: getAdaptiveScale(effectiveCount),
        };
      })
      .filter((c) => c.filteredItems.length > 0);
  }, [
    menu.categorias,
    menu.slug,
    searchQuery,
    filterMode,
    petTargetFilter,
    isPetShop,
    hasCosmeticFilters,
    cosmeticSkinFilter,
    cosmeticToneFilter,
    simulatedTier,
  ]);

  const comanda = useMemo(
    () =>
      Object.entries(itemQuantities)
        .filter(([, qty]) => qty > 0)
        .map(([key, qty]) => {
          const meta = cartMeta[key];
          return {
            key,
            item: comandaItems[key],
            qty,
            baseItemId: meta?.baseItemId || key.split('__v_')[0],
            ...(meta?.tamanho ? { tamanho: meta.tamanho } : {}),
            ...(meta?.cor ? { cor: meta.cor } : {}),
            ...(meta?.embalagemPresente ? { embalagemPresente: true } : {}),
            ...(typeof meta?.embalagemPresentePreco === 'number'
              ? { embalagemPresentePreco: meta.embalagemPresentePreco }
              : {}),
          };
        })
        .filter((entry) => Boolean(entry.item)),
    [itemQuantities, comandaItems, cartMeta]
  );

  const comandaTotalQty = comanda.reduce((sum, entry) => sum + entry.qty, 0);
  const comandaTotalPrice = comanda.reduce((sum, entry) => {
    const unitPrice =
      entry.item.preco + (entry.embalagemPresente ? entry.embalagemPresentePreco || 0 : 0);
    return sum + unitPrice * entry.qty;
  }, 0);

  function getTotalQtyForBaseItem(baseItemId: string): number {
    let sum = 0;
    for (const entry of comanda) {
      if (entry.baseItemId === baseItemId || entry.key === baseItemId) {
        sum += entry.qty;
      }
    }
    return sum;
  }

  useEffect(() => {
    if (staticExportMode || exampleMode || !isStore || !cartHydrated || typeof window === 'undefined') return;
    try {
      if (comanda.length === 0) {
        window.localStorage.removeItem(cartStorageKey);
      } else {
        window.localStorage.setItem(cartStorageKey, JSON.stringify(comanda));
      }
    } catch {
      // ignora falha de armazenamento privado
    }
  }, [exampleMode, isStore, cartHydrated, comanda, cartStorageKey]);

  function changeItemQty(
    itemId: string,
    item: MenuItem,
    delta: number,
    variant?: {
      tamanho?: string;
      cor?: string;
      embalagemPresente?: boolean;
      embalagemPresentePreco?: number;
    }
  ) {
    const hasVariant = Boolean(
      variant?.tamanho || variant?.cor || variant?.embalagemPresente
    );
    const lineKey = hasVariant
      ? `${itemId}__v_${[
          variant?.tamanho ? `t=${variant.tamanho}` : '',
          variant?.cor ? `c=${variant.cor}` : '',
          variant?.embalagemPresente ? `g=${variant.embalagemPresentePreco || 0}` : '',
        ]
          .filter(Boolean)
          .join('|')}`
      : itemId;

    if (delta > 0) {
      setComandaItems((prev) => (prev[lineKey] ? prev : { ...prev, [lineKey]: item }));
      if (hasVariant) {
        setCartMeta((prev) => ({
          ...prev,
          [lineKey]: {
            baseItemId: itemId,
            ...(variant?.tamanho ? { tamanho: variant.tamanho } : {}),
            ...(variant?.cor ? { cor: variant.cor } : {}),
            ...(variant?.embalagemPresente ? { embalagemPresente: true } : {}),
            ...(typeof variant?.embalagemPresentePreco === 'number'
              ? { embalagemPresentePreco: variant.embalagemPresentePreco }
              : {}),
          },
        }));
      }
    }
    setItemQuantities((prev) => {
      const nextQty = (prev[lineKey] || 0) + delta;
      if (nextQty <= 0) {
        if (!(lineKey in prev)) return prev;
        const copy = { ...prev };
        delete copy[lineKey];
        setCartMeta((prevMeta) => {
          if (!(lineKey in prevMeta)) return prevMeta;
          const mCopy = { ...prevMeta };
          delete mCopy[lineKey];
          return mCopy;
        });
        return copy;
      }
      return { ...prev, [lineKey]: nextQty };
    });
  }

  function removeItemFromCart(itemId: string) {
    setItemQuantities((prev) => {
      if (!(itemId in prev)) return prev;
      const copy = { ...prev };
      delete copy[itemId];
      return copy;
    });
    setCartMeta((prev) => {
      if (!(itemId in prev)) return prev;
      const copy = { ...prev };
      delete copy[itemId];
      return copy;
    });
  }

  function clearCart() {
    setItemQuantities({});
    setComandaItems({});
    setCartMeta({});
    if (!exampleMode && isStore && typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(cartStorageKey);
      } catch {
        // ignore
      }
    }
  }

  function updateQty(key: string, delta: number) {
    const item = comandaItems[key];
    if (!item) return;
    setItemQuantities((prev) => {
      const nextQty = (prev[key] || 0) + delta;
      if (nextQty <= 0) {
        if (!(key in prev)) return prev;
        const copy = { ...prev };
        delete copy[key];
        setCartMeta((prevMeta) => {
          if (!(key in prevMeta)) return prevMeta;
          const mCopy = { ...prevMeta };
          delete mCopy[key];
          return mCopy;
        });
        return copy;
      }
      return { ...prev, [key]: nextQty };
    });
  }

  async function handleExportZipFromPreview() {
    try {
      let res: Response;
      if (typeof menu.id === 'string') {
        res = await fetch('/api/export/zip', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ menu }),
        });
      } else {
        const token = getSessionToken();
        res = await fetch(`/api/menus/${menu.id}/export-zip`, {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });
      }
      if (!res.ok) return;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${menu.slug}-codigo.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  }

  async function handleOneClickPublish() {
    setPublishing(true);
    setPublishError(null);
    setPublishModalOpen(true);
    try {
      const updated =
        isFirestoreMenu && firebaseUser
          ? await publishMenuInFirestore(firebaseUser.uid, String(menu.id))
          : (await api.updateMenu(Number(menu.id), { publicado: true })).menu;
      onMenuUpdated?.(updated);
    } catch (err) {
      setPublishError(err instanceof Error ? err.message : 'Erro ao publicar o site.');
    } finally {
      setPublishing(false);
    }
  }

  async function handleUnpublishFromPreview() {
    setUnpublishing(true);
    setPublishError(null);
    try {
      const updated =
        isFirestoreMenu && firebaseUser
          ? await unpublishMenuInFirestore(firebaseUser.uid, String(menu.id))
          : (await api.updateMenu(Number(menu.id), { publicado: false })).menu;
      onMenuUpdated?.(updated);
      setPublishModalOpen(false);
    } catch (err) {
      setPublishError(err instanceof Error ? err.message : 'Erro ao despublicar o site.');
    } finally {
      setUnpublishing(false);
    }
  }

  async function handleSaveCustomTheme(nextOverrides: SiteThemeOverrides | undefined) {
    setSavingTheme(true);
    try {
      const payload = {
        modelo_tema: activeStoreModel ? activeStoreModel.baseTheme : activeTheme,
        visual_model: activeStoreModel ? activeStoreModel.id : '',
        cor_destaque: nextOverrides?.accent || baseThemeDefaults.accent,
        theme: nextOverrides ?? null,
      };
      const updated =
        isFirestoreMenu && firebaseUser
          ? await updateMenuInFirestore(firebaseUser.uid, String(menu.id), payload)
          : (await api.updateMenu(Number(menu.id), payload)).menu;
      setLiveThemeOverride(updated.theme);
      onMenuUpdated?.(updated);
    } finally {
      setSavingTheme(false);
    }
  }

  function getSavedReview(itemId: string): { stars: number; comment: string; dateLabel?: string } | null {
    if (exampleMode) {
      return exampleReviews[itemId] || null;
    }
    const safeItemId = sanitizeReviewItemId(itemId);
    const sessionSaved = localRatedMap[safeItemId];
    if (sessionSaved) {
      return { stars: sessionSaved.nota, comment: sessionSaved.comentario, dateLabel: 'Agora' };
    }
    if (isFirestoreReviewsActive && menu.slug) {
      const fromLocal = getLocalSubmittedReview(menu.slug, safeItemId);
      if (fromLocal) {
        return { stars: fromLocal.nota, comment: fromLocal.comentario };
      }
      return null;
    }
    try {
      if (typeof window === 'undefined' || window.localStorage.getItem(`reviewed_${itemId}`) !== 'true') {
        return null;
      }
      const raw = window.localStorage.getItem(`review_data_${itemId}`);
      return raw ? JSON.parse(raw) : { stars: 5, comment: '', dateLabel: 'Agora' };
    } catch {
      return null;
    }
  }

  function getItemRatingInfo(itemId: string) {
    if (isFirestoreReviewsActive) {
      const safeItemId = sanitizeReviewItemId(itemId);
      const agg = localSummary.items[safeItemId];
      const saved = getSavedReview(itemId);
      if (agg && agg.contagem > 0) {
        const avg = Number((agg.soma / agg.contagem).toFixed(1));
        return {
          hasRatings: true,
          average: avg,
          averageFormatted: formatRatingValue(avg),
          count: agg.contagem,
          reviews: [] as UserReview[],
          saved,
        };
      }
      return {
        hasRatings: false,
        average: 0,
        averageFormatted: '',
        count: 0,
        reviews: [] as UserReview[],
        saved,
      };
    }
    const saved = getSavedReview(itemId);
    const reviews: UserReview[] = saved
      ? [
          {
            author: 'Você',
            stars: Number(saved.stars || 5),
            comment: String(saved.comment || '').trim(),
            dateLabel: saved.dateLabel || 'Agora',
          },
        ]
      : [];
    return {
      ...summarizeRealReviews(reviews),
      saved,
    };
  }

  async function loadModalComments(itemId: string, cursor: unknown = null, append = false) {
    if (!isFirestoreReviewsActive || !reviewsEnabled || !menu.slug) return;
    setModalCommentsLoading(true);
    try {
      const page = await listItemReviewsPage({
        slug: menu.slug,
        itemId,
        pageSize: REVIEWS_PAGE_SIZE,
        cursor: cursor as Parameters<typeof listItemReviewsPage>[0]['cursor'],
      });
      setModalComments((prev) => {
        if (!append) return page.items;
        const seen = new Set(prev.map((p) => `${p.source}:${p.id}`));
        return [...prev, ...page.items.filter((it) => !seen.has(`${it.source}:${it.id}`))];
      });
      setModalCommentsCursor(page.lastCursor);
      setModalCommentsHasMore(page.hasMore);
    } catch {
      if (!append) {
        setModalComments([]);
        setModalCommentsHasMore(false);
      }
    } finally {
      setModalCommentsLoading(false);
    }
  }

  function openItemModal(params: {
    item: MenuItem;
    itemId: string;
    catIdx: number;
    itemIdx: number;
    catNome: string;
    catIcon: string;
    showPhoto: boolean;
    cardAccent: string;
  }) {
    const saved = getSavedReview(params.itemId);
    setSelectedStars(saved ? Number(saved.stars || 5) : 0);
    setReviewComment(saved ? saved.comment || '' : '');
    setReviewError('');
    setModalComments([]);
    setModalCommentsCursor(null);
    setModalCommentsHasMore(false);
    setSelectedSize('');
    setSelectedColor('');
    setGiftWrapSelected(false);
    setSelectedModalItem(params);
    if (isFirestoreReviewsActive && reviewsEnabled && menu.slug) {
      void loadModalComments(params.itemId, null, false);
    }
    if (publicMode && !exampleMode) {
      onTrackItemOpen?.(params.itemId);
    }
  }

  async function handleSubmitReview() {
    if (!selectedModalItem || submittingReview) return;
    if (getSavedReview(selectedModalItem.itemId)) return;
    if (selectedStars < 1) {
      setReviewError('Selecione de 1 a 5 estrelas antes de enviar.');
      return;
    }
    const cleanComment = reviewComment.trim().slice(0, 500);
    if (exampleMode) {
      setExampleReviews((prev) => ({
        ...prev,
        [selectedModalItem.itemId]: {
          stars: selectedStars,
          comment: cleanComment,
          dateLabel: 'Agora (exemplo)',
        },
      }));
      setReviewError('');
      setReviewVersion((v) => v + 1);
      return;
    }
    if (isFirestoreReviewsActive && menu.slug) {
      setSubmittingReview(true);
      setReviewError('');
      try {
        const result = await submitSiteItemReview({
          slug: menu.slug,
          itemId: selectedModalItem.itemId,
          nota: selectedStars,
          comentario: cleanComment,
        });
        const safeItemId = sanitizeReviewItemId(selectedModalItem.itemId);
        setLocalRatedMap((prev) => ({
          ...prev,
          [safeItemId]: { nota: result.nota, comentario: result.comentario },
        }));
        setLocalSummary((prev) => {
          const oldEntry = prev.items[safeItemId] ?? { soma: 0, contagem: 0 };
          return {
            hasSummaryDoc: true,
            items: {
              ...prev.items,
              [safeItemId]: {
                soma: oldEntry.soma + result.nota,
                contagem: oldEntry.contagem + 1,
              },
            },
          };
        });
        setModalComments((prev) => [
          {
            id: result.reviewId,
            itemId: safeItemId,
            uid: result.uid,
            nota: result.nota,
            comentario: result.comentario,
            createdAtMs: result.createdAtMs,
            dateLabel: 'Agora',
            source: 'sites',
            isLegacy: false,
          },
          ...prev.filter((c) => c.id !== result.reviewId),
        ]);
        setReviewComment('');
        setReviewVersion((v) => v + 1);
      } catch (err) {
        const safeItemId = sanitizeReviewItemId(selectedModalItem.itemId);
        const alreadySaved = getLocalSubmittedReview(menu.slug, safeItemId);
        if (alreadySaved) {
          setLocalRatedMap((prev) => ({
            ...prev,
            [safeItemId]: { nota: alreadySaved.nota, comentario: alreadySaved.comentario },
          }));
        }
        setReviewError(
          err instanceof Error ? err.message : 'Não foi possível enviar a avaliação no momento.'
        );
      } finally {
        setSubmittingReview(false);
      }
      return;
    }
    const payload = {
      stars: selectedStars,
      comment: cleanComment,
      dateLabel: 'Agora',
    };
    try {
      window.localStorage.setItem(`reviewed_${selectedModalItem.itemId}`, 'true');
      window.localStorage.setItem(`review_data_${selectedModalItem.itemId}`, JSON.stringify(payload));
    } catch {
      // ignora erro de armazenamento privado
    }
    setReviewError('');
    setReviewVersion((v) => v + 1);
  }

  return (
    <div
      className={
        isEdgeToEdge ? 'w-full min-h-screen' : 'max-w-[1280px] mx-auto px-4 sm:px-6 py-6 space-y-5'
      }
    >
      {/* Faixa discreta no topo quando em modo Site de exemplo */}
      {exampleMode && (
        <div className="sticky top-0 z-[60] h-9 px-4 bg-slate-900/95 backdrop-blur text-slate-100 text-xs flex items-center justify-center gap-2 border-b border-white/10">
          <span>Exemplo, não é salvo.</span>
          {onExitExample && (
            <button
              type="button"
              onClick={onExitExample}
              className="underline font-semibold text-white hover:text-slate-200 cursor-pointer"
            >
              Voltar
            </button>
          )}
        </div>
      )}

      {/* Barra de controles do preview SaaS (oculta em modo público /m/:slug e em modo exemplo) */}
      {!isEdgeToEdge && (
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2.5">
          {onBackToDashboard && (
            <button
              type="button"
              onClick={onBackToDashboard}
              className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer whitespace-nowrap"
            >
              Voltar ao Painel
            </button>
          )}
          {onEditMenu && (
            <button
              type="button"
              onClick={onEditMenu}
              className="px-3 py-2 text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer whitespace-nowrap"
            >
              Editar {isStore ? 'Produtos & Fotos' : 'Itens & Fotos'}
            </button>
          )}
          <button
            type="button"
            onClick={handleExportZipFromPreview}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <FileArchive className="w-3.5 h-3.5" />
            <span>Exportar ZIP</span>
          </button>

          <button
            type="button"
            disabled={publishing || unpublishing}
            onClick={() => void handleOneClickPublish()}
            className="inline-flex items-center gap-1.5 h-[36px] px-3.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            {publishing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : menu.publicado ? (
              <RefreshCw className="w-3.5 h-3.5" />
            ) : (
              <Globe className="w-3.5 h-3.5" />
            )}
            <span>
              {publishing
                ? 'Publicando...'
                : menu.publicado
                  ? 'Atualizar publicação'
                  : 'Publicar'}
            </span>
          </button>

          {onOpenSelfHost && (
            <button
              type="button"
              onClick={onOpenSelfHost}
              className="inline-flex items-center gap-1.5 h-[36px] px-3.5 text-xs font-semibold text-slate-900 bg-white hover:bg-slate-50 border-[1.5px] border-slate-900 rounded-lg cursor-pointer whitespace-nowrap"
            >
              <FileArchive className="w-3.5 h-3.5" />
              <span>Publicar em outro lugar</span>
            </button>
          )}

          {Boolean(menu.publicado) && (
            <>
              <a
                href={`/m/${menu.slug}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-lg whitespace-nowrap"
              >
                <span>Abrir</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                disabled={publishing || unpublishing}
                onClick={() => void handleUnpublishFromPreview()}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-700 border border-red-200 bg-white hover:bg-red-50 rounded-lg cursor-pointer whitespace-nowrap disabled:opacity-50"
              >
                {unpublishing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <EyeOff className="w-3.5 h-3.5" />
                )}
                <span>Despublicar</span>
              </button>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs font-medium text-slate-600 flex items-center gap-2">
            <span>Modelo visual:</span>
            {isStore ? (
              <select
                value={activeStoreModel?.id || ''}
                onChange={(e) => {
                  const next = resolveStoreVisualModel(storeType, e.target.value);
                  if (next) {
                    setActiveStoreModelId(next.id);
                    setActiveTheme(next.baseTheme);
                  }
                }}
                className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-900 bg-white"
              >
                {storeConfig.visualModels.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            ) : (
              <select
                value={activeTheme}
                onChange={(e) => setActiveTheme(e.target.value as ThemeModel)}
                className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-900 bg-white"
              >
                {Object.values(THEME_CATALOG).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            )}
          </label>

          {!isStore && activeTheme === 'neutro' && (
            <label className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
              <span>Destaque:</span>
              <input
                type="color"
                value={neutralAccent}
                onChange={(e) => setNeutralAccent(e.target.value)}
                className="w-7 h-7 rounded cursor-pointer border border-slate-200"
              />
            </label>
          )}

          <button
            type="button"
            onClick={() => setThemeDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer whitespace-nowrap"
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Cores do site</span>
          </button>

          <label className="text-xs font-medium text-slate-600 flex items-center gap-2">
            <span>Escala adaptativa:</span>
            <select
              value={simulatedTier}
              onChange={(e) => setSimulatedTier(e.target.value as 'auto' | 'large' | 'medium' | 'compact')}
              className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-900 bg-white"
            >
              <option value="auto">Automática (por categoria)</option>
              <option value="large">Simular 1–10 itens (Grande)</option>
              <option value="medium">Simular 11–30 itens (Média)</option>
              <option value="compact">Simular &gt;30 itens (Compacta)</option>
            </select>
          </label>

          <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50">
            <button
              type="button"
              onClick={() => setViewportMode('desktop')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                viewportMode === 'desktop' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              onClick={() => setViewportMode('mobile')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                viewportMode === 'mobile' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile</span>
            </button>
          </div>
        </div>
      </div>
      )}

      {/* Frame do Cardápio Renderizado (overflow-x-clip mantém position: sticky funcional!) */}
      <div
        ref={containerRef}
        className={`${
          isEdgeToEdge
            ? 'relative w-full min-h-screen overflow-x-clip'
            : `relative mx-auto rounded-2xl overflow-x-clip border border-slate-300 shadow-sm transition-all ${
                viewportMode === 'mobile' ? 'max-w-[400px]' : 'w-full'
              }`
        }${isLightTheme ? ' mf-theme-light' : ''}`}
        style={{
          ...containerBackgroundStyle,
          ...themeVars,
          isolation: 'isolate',
          clipPath: isEdgeToEdge ? undefined : 'inset(0 round 16px)',
          color: 'var(--text)',
          fontFamily: theme.fontBody,
        }}
      >
        <TopoBackground accent={resolvedColors.accent} bg={resolvedColors.bg} isLight={isLightTheme} />

        {/* 1. TOPO FIXO UNIFICADO: Cabeçalho + Barra de Categorias com Glassmorphism */}
        <div
          className={
            exampleMode
              ? 'sticky top-9 z-50'
              : publicMode
                ? 'sticky top-0 z-50'
                : 'sticky top-0 z-50 rounded-t-2xl'
          }
          style={{
            background: isLightTheme
              ? hexToRgba(resolvedColors.bg, 0.7)
              : hexToRgba(resolvedColors.bg, 0.74),
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            borderBottom: `1px solid ${accentBorder}`,
            boxShadow: isLightTheme
              ? `0 8px 24px ${hexToRgba(resolvedColors.accent, 0.12)}`
              : '0 8px 30px rgba(0, 0, 0, 0.32)',
          }}
        >
          <header className="px-4 sm:px-6 py-2.5">
            <div className="max-w-[1000px] mx-auto flex items-center justify-between gap-3">
              <span
                className="text-xl sm:text-2xl font-bold whitespace-nowrap truncate"
                style={{
                  fontFamily: theme.fontDisplay,
                  color: isLightTheme ? safeAccentOnBg : theme.accent,
                  textShadow: isLightTheme ? 'none' : '0 2px 12px rgba(0,0,0,0.7)',
                }}
              >
                {!isStore && activeTheme === 'japones' ? (
                  <ItalicSecondWord text={menu.nome_restaurante} accentColor={safeText} />
                ) : (
                  menu.nome_restaurante
                )}
              </span>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setSearchOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap"
                  style={{
                    backgroundColor: isLightTheme
                      ? hexToRgba(resolvedColors.card, 0.88)
                      : 'rgba(255, 255, 255, 0.06)',
                    color: isLightTheme ? safeText : '#ffffff',
                    border: `1px solid ${accentBorder}`,
                  }}
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Buscar</span>
                </button>
                {!staticExportMode && !isVitrine && (
                  <button
                    type="button"
                    onClick={() => setComandaOpen(true)}
                    className="mf-preview-btn inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: accentText,
                    }}
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span className="tabular-nums">
                      {storeConfig.texts.cartLabel} ({comandaTotalQty})
                    </span>
                  </button>
                )}
              </div>
            </div>

            {searchOpen && (
              <div className="max-w-[1000px] mx-auto mt-2.5">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={storeConfig.texts.searchPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-lg text-sm outline-none"
                  style={{
                    backgroundColor: isLightTheme ? resolvedColors.card : 'rgba(15, 15, 18, 0.9)',
                    color: 'var(--text)',
                    border: `1px solid ${accentBorder}`,
                  }}
                />
              </div>
            )}
          </header>

          <nav
            className="px-4 sm:px-6 py-2 overflow-x-auto"
            style={{
              borderTop: `1px solid ${isLightTheme ? hexToRgba(safeText, 0.08) : 'rgba(255, 255, 255, 0.08)'}`,
            }}
          >
            <div className="max-w-[1000px] mx-auto flex items-center gap-2">
              {menu.categorias.map((cat, idx) => (
                <a
                  key={`${cat.nome}-${idx}`}
                  href={`#preview-cat-${idx}`}
                  className="whitespace-nowrap shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: isLightTheme
                      ? hexToRgba(resolvedColors.card, 0.8)
                      : 'rgba(255, 255, 255, 0.04)',
                    color: isLightTheme ? safeText : safeMuted,
                    border: `1px solid ${isLightTheme ? borderColor : 'rgba(255, 255, 255, 0.08)'}`,
                  }}
                >
                  {cat.nome}
                </a>
              ))}
            </div>
          </nav>
        </div>

        {/* 2. CAPA (HERO) COM TEXTURA ORGÂNICA + GRADIENTE DE CONTRASTE */}
        <section
          className="relative z-[1] px-4 sm:px-6 py-12"
          style={{
            ...heroBackgroundStyle,
            borderBottom: `1px solid ${accentBorder}`,
          }}
        >
          <div className="max-w-[1000px] mx-auto">
            <p
              className="text-xs font-semibold uppercase tracking-widest mb-2"
              style={{
                color: isLightTheme
                  ? safeAccentOnBg
                  : !hasCustomTheme && activeTheme === 'arabe'
                    ? '#d4a338'
                    : safeAccentOnBg,
                textShadow: isLightTheme ? 'none' : '0 2px 10px rgba(0, 0, 0, 0.85)',
                fontFamily:
                  !isStore && activeTheme === 'japones'
                    ? "'Noto Serif JP', serif"
                    : !isStore && activeTheme === 'arabe'
                      ? "'Amiri', serif"
                      : undefined,
              }}
            >
              {isStore
                ? storeConfig.texts.heroKicker
                : activeTheme === 'japones'
                  ? 'いらっしゃいませ · Izakaya Experience'
                  : activeTheme === 'arabe'
                    ? 'أهلاً وسهلاً · Hospitalidade & Tradição'
                    : activeTheme === 'brasileiro'
                      ? 'Sabores da Nossa Terra'
                      : activeTheme === 'bar-hamburgueria'
                        ? 'Smash · Chope Artesanal · Brasa'
                        : 'Cardápio Oficial'}
            </p>
            <h2
              className="text-3xl sm:text-5xl font-bold leading-tight mb-2"
              style={{
                fontFamily: theme.fontDisplay,
                color: isLightTheme ? safeText : '#ffffff',
                textShadow: isLightTheme ? 'none' : '0 4px 24px rgba(0, 0, 0, 0.85)',
              }}
            >
              {!isStore && activeTheme === 'japones' ? (
                <ItalicSecondWord text={menu.nome_restaurante} accentColor={safeAccentOnBg} />
              ) : (
                menu.nome_restaurante
              )}
            </h2>
            {menu.subtitulo && (
              <p
                className="text-base sm:text-lg mb-3"
                style={{
                  color: isLightTheme ? safeText : safeAccentOnBg,
                  fontFamily: theme.fontDisplay,
                  fontStyle: !isStore && (activeTheme === 'japones' || activeTheme === 'brasileiro' || isLightTheme) ? 'italic' : 'normal',
                  textShadow: isLightTheme ? 'none' : '0 2px 12px rgba(0, 0, 0, 0.8)',
                }}
              >
                {menu.subtitulo}
              </p>
            )}
            {menu.descricao_experiencia && (
              <p
                className="text-sm sm:text-base max-w-2xl mb-4"
                style={{
                  color: isLightTheme ? safeMuted : '#e7e5e4',
                  textShadow: isLightTheme ? 'none' : '0 2px 10px rgba(0, 0, 0, 0.8)',
                }}
              >
                {menu.descricao_experiencia}
              </p>
            )}
            <div
              className="flex flex-wrap gap-x-4 gap-y-1 text-xs mb-6"
              style={{ color: isLightTheme ? safeMuted : '#d6d3d1' }}
            >
              {menu.endereco && <span>{menu.endereco}</span>}
              {menu.horario_funcionamento && <span>· {menu.horario_funcionamento}</span>}
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href="#preview-menu-start"
                className="mf-preview-btn px-5 py-2.5 rounded-xl text-sm font-bold inline-flex items-center justify-center"
                style={{ backgroundColor: 'var(--accent)', color: accentText }}
              >
                {storeConfig.texts.viewAllCta}
              </a>
              {!staticExportMode && (
                <button
                  type="button"
                  onClick={() => setComandaOpen(true)}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold cursor-pointer backdrop-blur-sm"
                  style={{
                    backgroundColor: isLightTheme
                      ? hexToRgba(resolvedColors.card, 0.9)
                      : 'rgba(0,0,0,0.45)',
                    color: isLightTheme ? safeText : '#f5f5f4',
                    border: `1px solid ${accentBorder}`,
                  }}
                >
                  {storeConfig.texts.viewCartCta}
                </button>
              )}
            </div>
          </div>
        </section>

        {/* CORPO PRINCIPAL */}
        <div id="preview-menu-start" className="relative z-[1] max-w-[1000px] mx-auto px-4 sm:px-6 py-7 pb-16 overflow-visible">
          {/* 4. FILTROS */}
          {isPetShop ? (
            <div className="flex flex-wrap items-center gap-2 mb-7">
              {(
                [
                  { id: 'todos', label: 'Todos' },
                  { id: 'caes', label: 'Cães' },
                  { id: 'gatos', label: 'Gatos' },
                  { id: 'aves', label: 'Aves' },
                  { id: 'peixes', label: 'Peixes' },
                ] as const
              ).map((chip) => {
                const active = petTargetFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setPetTargetFilter(chip.id)}
                    className="h-[40px] min-h-[40px] px-4 rounded-full text-sm font-semibold cursor-pointer transition-colors inline-flex items-center justify-center"
                    style={{
                      backgroundColor: active ? 'var(--accent)' : resolvedColors.card,
                      color: active ? accentText : safeMuted,
                      border: `1px solid ${active ? resolvedColors.accent : borderColor}`,
                    }}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          ) : hasCosmeticFilters ? (
            <div className="space-y-2.5 mb-7">
              {cosmeticFilterOptions.skinTypes.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold mr-1" style={{ color: safeMuted }}>
                    Tipo de pele:
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setCosmeticSkinFilter('todos');
                      setCosmeticToneFilter('todos');
                    }}
                    className="h-[40px] min-h-[40px] px-4 rounded-full text-sm font-semibold cursor-pointer transition-colors inline-flex items-center justify-center"
                    style={{
                      backgroundColor:
                        cosmeticSkinFilter === 'todos' && cosmeticToneFilter === 'todos'
                          ? 'var(--accent)'
                          : resolvedColors.card,
                      color:
                        cosmeticSkinFilter === 'todos' && cosmeticToneFilter === 'todos'
                          ? accentText
                          : safeMuted,
                      border: `1px solid ${
                        cosmeticSkinFilter === 'todos' && cosmeticToneFilter === 'todos'
                          ? resolvedColors.accent
                          : borderColor
                      }`,
                    }}
                  >
                    Todos
                  </button>
                  {cosmeticFilterOptions.skinTypes.map((skin) => {
                    const active = cosmeticSkinFilter === skin;
                    return (
                      <button
                        key={skin}
                        type="button"
                        onClick={() => {
                          setCosmeticSkinFilter(active ? 'todos' : skin);
                          setCosmeticToneFilter('todos');
                        }}
                        className="h-[40px] min-h-[40px] px-4 rounded-full text-sm font-semibold cursor-pointer transition-colors inline-flex items-center justify-center"
                        style={{
                          backgroundColor: active ? 'var(--accent)' : resolvedColors.card,
                          color: active ? accentText : safeMuted,
                          border: `1px solid ${active ? resolvedColors.accent : borderColor}`,
                        }}
                      >
                        {SKIN_TYPE_LABELS[skin] || skin}
                      </button>
                    );
                  })}
                </div>
              )}
              {cosmeticFilterOptions.tones.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold mr-1" style={{ color: safeMuted }}>
                    Tom:
                  </span>
                  {cosmeticFilterOptions.skinTypes.length === 0 && (
                    <button
                      type="button"
                      onClick={() => setCosmeticToneFilter('todos')}
                      className="h-[40px] min-h-[40px] px-4 rounded-full text-sm font-semibold cursor-pointer transition-colors inline-flex items-center justify-center"
                      style={{
                        backgroundColor:
                          cosmeticToneFilter === 'todos' ? 'var(--accent)' : resolvedColors.card,
                        color: cosmeticToneFilter === 'todos' ? accentText : safeMuted,
                        border: `1px solid ${
                          cosmeticToneFilter === 'todos' ? resolvedColors.accent : borderColor
                        }`,
                      }}
                    >
                      Todos
                    </button>
                  )}
                  {cosmeticFilterOptions.tones.map((tone) => {
                    const active = cosmeticToneFilter.toLowerCase() === tone.toLowerCase();
                    return (
                      <button
                        key={tone}
                        type="button"
                        onClick={() => {
                          setCosmeticToneFilter(active ? 'todos' : tone);
                          setCosmeticSkinFilter('todos');
                        }}
                        className="h-[40px] min-h-[40px] px-4 rounded-full text-sm font-semibold cursor-pointer transition-colors inline-flex items-center justify-center"
                        style={{
                          backgroundColor: active ? 'var(--accent)' : resolvedColors.card,
                          color: active ? accentText : safeMuted,
                          border: `1px solid ${active ? resolvedColors.accent : borderColor}`,
                        }}
                      >
                        {tone}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2 mb-7">
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className="px-4 py-2 rounded-full text-xs font-semibold cursor-pointer transition-colors"
                style={{
                  backgroundColor:
                    filterMode === 'all'
                      ? 'var(--accent)'
                      : isLightTheme
                        ? resolvedColors.card
                        : 'rgba(255, 255, 255, 0.04)',
                  color: filterMode === 'all' ? accentText : safeMuted,
                  border: `1px solid ${filterMode === 'all' ? resolvedColors.accent : borderColor}`,
                }}
              >
                Todos ({totals.total})
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('popular')}
                className="px-4 py-2 rounded-full text-xs font-semibold cursor-pointer transition-colors"
                style={{
                  backgroundColor:
                    filterMode === 'popular'
                      ? 'var(--accent)'
                      : isLightTheme
                        ? resolvedColors.card
                        : 'rgba(255, 255, 255, 0.04)',
                  color: filterMode === 'popular' ? accentText : safeMuted,
                  border: `1px solid ${filterMode === 'popular' ? resolvedColors.accent : borderColor}`,
                }}
              >
                {storeConfig.texts.popularFilterLabel} ({totals.popular})
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('specialty')}
                className="px-4 py-2 rounded-full text-xs font-semibold cursor-pointer transition-colors"
                style={{
                  backgroundColor:
                    filterMode === 'specialty'
                      ? 'var(--accent)'
                      : isLightTheme
                        ? resolvedColors.card
                        : 'rgba(255, 255, 255, 0.04)',
                  color: filterMode === 'specialty' ? accentText : safeMuted,
                  border: `1px solid ${filterMode === 'specialty' ? resolvedColors.accent : borderColor}`,
                }}
              >
                {storeConfig.texts.specialtyFilterLabel} ({totals.specialty})
              </button>
            </div>
          )}

          {/* 5. SEÇÕES DE CATEGORIA + 6. CARDS DE ITENS */}
          <div className="space-y-11">
            {filteredCategories.map((cat, catIdx) => {
              const secAccent =
                catIdx % 3 === 1
                  ? palette.secondary
                  : catIdx % 3 === 2
                    ? palette.tertiary
                    : resolvedColors.accent;
              const catIconKey = isStore ? storeConfig.categoryIconKey : cat.icone;
              const catIconColor = isLightTheme
                ? safeAccentOnBg
                : isStore
                  ? resolvedColors.accent
                  : ensureReadableText(secAccent, resolvedColors.bg, 4.5);
              const sectionDoodles = getSectionDoodles({
                nome: cat.nome,
                icone: catIconKey,
                theme: activeTheme,
                sectionIndex: catIdx,
                storeType,
              });
              return (
              <section key={`${cat.nome}-${catIdx}`} id={`preview-cat-${catIdx}`} className="relative z-[1] scroll-mt-32 overflow-visible">
                <DoodleLayer
                  doodles={sectionDoodles}
                  palette={palette}
                  className="mf-section-doodles"
                  isLight={isLightTheme}
                  accent={resolvedColors.accent}
                  preserveOpacity
                />
                <div
                  className="relative z-[1] flex items-center justify-between gap-4 pb-3 mb-3"
                  style={{ borderBottom: `1px solid ${hexToRgba(resolvedColors.accent, isLightTheme ? 0.25 : 0.34)}` }}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span
                      className={`${isStore ? 'w-10 h-10' : 'w-9 h-9'} rounded-lg flex items-center justify-center shrink-0`}
                      style={{
                        backgroundColor: isLightTheme ? resolvedColors.card : 'rgba(255, 255, 255, 0.04)',
                        color: catIconColor,
                        border: `1px solid ${hexToRgba(resolvedColors.accent, isLightTheme ? 0.34 : 0.42)}`,
                        boxShadow: isLightTheme
                          ? `0 8px 24px ${hexToRgba(resolvedColors.accent, 0.18)}`
                          : `0 4px 14px ${hexToRgba(catIconColor, 0.2)}`,
                      }}
                    >
                      <CategoryIcon iconKey={catIconKey} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3
                        className="font-bold leading-snug"
                        style={{
                          fontFamily: theme.fontDisplay,
                          fontSize: 'clamp(1.25rem, 3vw, 1.75rem)',
                          textWrap: 'balance',
                          color: 'var(--text)',
                          textShadow: isLightTheme
                            ? 'none'
                            : `0 2px 14px rgba(0, 0, 0, 0.8), 0 0 22px ${hexToRgba(resolvedColors.accent, 0.22)}`,
                        }}
                      >
                        {cat.nome}
                      </h3>
                      {!isStore && cat.nome_traduzido && (
                        <div
                          className="text-xs mt-0.5 tracking-wide"
                          style={{
                            color: isLightTheme ? safeAccentOnBg : secAccent,
                            fontFamily:
                              activeTheme === 'japones'
                                ? "'Noto Serif JP', serif"
                                : activeTheme === 'arabe'
                                  ? "'Amiri', serif"
                                  : undefined,
                          }}
                        >
                          {cat.nome_traduzido}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-mono tabular-nums whitespace-nowrap" style={{ color: safeMuted }}>
                      {cat.filteredItems.length} {storeConfig.texts.itemPlural}
                    </div>
                  </div>
                </div>

                {cat.descricao && (
                  <p className="relative z-[1] text-sm mb-4 leading-relaxed" style={{ color: theme.muted }}>
                    {cat.descricao}
                  </p>
                )}

                <div
                  className={`relative z-[1] grid gap-5 overflow-visible ${
                    viewportMode === 'mobile'
                      ? 'grid-cols-1'
                      : isPetShop
                        ? 'grid-cols-1 min-[720px]:grid-cols-2'
                        : 'grid-cols-1 md:grid-cols-2'
                  }`}
                >
                  {cat.filteredItems.map(({ item, itemId, origCatIdx, origItemIdx }, itemIdx) => {
                    const showPhoto = Boolean(item.imagem_url && menu.modo_imagem !== 'none');
                    const showPlaceholder = !showPhoto && menu.modo_imagem === 'all';
                    const hasMediaBox = showPhoto || showPlaceholder;
                    const cardAccent =
                      liveThemeOverride?.accent
                        ? resolvedColors.accent
                        : itemIdx % 3 === 1
                          ? palette.secondary
                          : itemIdx % 3 === 2
                            ? palette.tertiary
                            : resolvedColors.accent;
                    const cardPriceColor = ensureReadableText(cardAccent, resolvedColors.card, 4.5);
                    const cardKey = `${itemId}-${origCatIdx}-${origItemIdx}`;
                    const itemQty =
                      isRoupas || isJoias
                        ? getTotalQtyForBaseItem(itemId)
                        : itemQuantities[itemId] || 0;
                    const visibilityMode = doodleModeMap.get(itemId) ?? getDoodleMode(itemId);
                    const itemDoodles = getItemDoodles({
                      itemId,
                      nome: item.nome,
                      descricao: item.descricao,
                      categoriaNome: cat.nome,
                      icone: catIconKey,
                      theme: activeTheme,
                      itemIndex: itemIdx,
                      visibilityMode,
                      storeType,
                    });
                    const ratingInfo = reviewsEnabled ? getItemRatingInfo(itemId) : null;
                    void reviewVersion;
                    const descText = formatDescriptionForScale(
                      item.descricao,
                      cat.scale.truncateDescription
                    );

                    // Layout simplificado exclusivo do Pet Shop
                    if (isPetShop) {
                      const canShowUniquePhoto =
                        showPhoto && petUniquePhotoAllowedIds.has(itemId);
                      const petCardSrc = canShowUniquePhoto ? resolveCardImageSrc(item) : '';
                      const petDrawing = getPetShopDrawingDef({
                        nome: item.nome,
                        descricao: item.descricao,
                        categoriaNome: cat.nome,
                        seed: itemId,
                      });
                      const portePesoLabel = (item.porte_peso || '').trim();

                      return (
                        <article
                          key={cardKey}
                          onClick={() =>
                            openItemModal({
                              item,
                              itemId,
                              catIdx: origCatIdx,
                              itemIdx: origItemIdx,
                              catNome: cat.nome,
                              catIcon: catIconKey,
                              showPhoto: Boolean(petCardSrc),
                              cardAccent: cardPriceColor,
                            })
                          }
                          className="mf-preview-card relative z-[1] cursor-pointer flex items-start gap-3.5 p-4 overflow-visible"
                          style={{
                            backgroundColor: 'var(--card)',
                            border: `1px solid ${hexToRgba(resolvedColors.accent, 0.24)}`,
                            borderRadius: '16px',
                            ['--pv-glow' as string]: `0 8px 24px ${hexToRgba(resolvedColors.accent, 0.18)}`,
                            ['--pv-glow-hover' as string]: `0 12px 30px ${hexToRgba(resolvedColors.accent, 0.24)}`,
                            ['--pv-grad-start' as string]: hexToRgba(resolvedColors.accent, 0.28),
                            ['--pv-grad-mid' as string]: hexToRgba(palette.secondary, 0.08),
                            ['--pv-grad-end' as string]: hexToRgba(resolvedColors.accent, 0.14),
                          }}
                        >
                          <DoodleLayer
                            doodles={itemDoodles}
                            palette={palette}
                            className="mf-card-doodles"
                            isLight={isLightTheme}
                            accent={resolvedColors.accent}
                            preserveOpacity
                          />

                          {/* Quadrado 72x72 à esquerda, sem degradê de fusão */}
                          <div
                            className="relative z-[1] w-[72px] h-[72px] rounded-[12px] shrink-0 overflow-hidden flex items-center justify-center"
                            style={{
                              backgroundColor: petCardSrc
                                ? 'transparent'
                                : hexToRgba(resolvedColors.accent, 0.08),
                            }}
                          >
                            {petCardSrc ? (
                              <img
                                src={petCardSrc}
                                alt={item.nome}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover block"
                              />
                            ) : (
                              <svg
                                viewBox={petDrawing.viewBox}
                                fill="none"
                                stroke={resolvedColors.accent}
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="w-11 h-11"
                                aria-hidden="true"
                              >
                                {petDrawing.primitives.map((p, idx) => {
                                  if (p.tag === 'path') return <path key={idx} d={p.d} />;
                                  if (p.tag === 'circle') return <circle key={idx} cx={p.cx} cy={p.cy} r={p.r} />;
                                  return <line key={idx} x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2} />;
                                })}
                              </svg>
                            )}
                          </div>

                          {/* Conteúdo à direita */}
                          <div className="relative z-[1] min-w-0 flex-1 flex flex-col gap-1.5">
                            <div className="flex items-start justify-between gap-2 min-w-0">
                              <h4
                                className="text-[18px] font-bold leading-snug min-w-0"
                                style={{ fontFamily: theme.fontDisplay, color: safeText }}
                              >
                                {item.nome}
                              </h4>
                              {portePesoLabel && (
                                <span
                                  className="shrink-0 text-[11px] font-semibold px-2 py-0.5 rounded-md tabular-nums"
                                  style={{
                                    backgroundColor: hexToRgba(resolvedColors.accent, 0.1),
                                    color: safeAccentOnCard,
                                  }}
                                >
                                  {portePesoLabel}
                                </span>
                              )}
                            </div>

                            {item.descricao && (
                              <p
                                className="text-[13px] truncate"
                                style={{ color: safeMuted }}
                              >
                                {item.descricao}
                              </p>
                            )}

                            {/* Estrelas só aparecem com 1 ou mais avaliações */}
                            {reviewsEnabled && ratingInfo && ratingInfo.hasRatings && (
                              <div
                                className="inline-flex items-center gap-1 text-xs tabular-nums"
                                style={{ color: safeMuted }}
                              >
                                <Star className="w-3.5 h-3.5 fill-[#fbbf24] text-[#fbbf24] shrink-0" />
                                <span className="font-bold" style={{ color: safeText }}>
                                  {ratingInfo.averageFormatted}
                                </span>
                                <span>({ratingInfo.count})</span>
                              </div>
                            )}

                            <div
                              className="text-[20px] font-bold tabular-nums leading-tight pt-0.5"
                              style={{ color: cardPriceColor }}
                            >
                              {formatBRL(item.preco)}
                            </div>

                            {!staticExportMode && !isVitrine && (
                              <div className="flex items-center gap-2 pt-1 min-w-0">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    changeItemQty(itemId, item, 1);
                                    if (publicMode && !exampleMode) onTrackAddToCart?.();
                                  }}
                                  className="mf-preview-btn flex-1 min-w-0 h-[44px] min-h-[44px] px-4 rounded-[10px] inline-flex items-center justify-center text-sm font-bold cursor-pointer whitespace-nowrap overflow-hidden text-ellipsis"
                                  style={{
                                    backgroundColor: resolvedColors.accent,
                                    color: accentText,
                                    border: `1px solid ${resolvedColors.accent}`,
                                  }}
                                >
                                  Adicionar ao carrinho
                                </button>
                                {itemQty > 0 && (
                                  <div
                                    className="inline-flex items-center gap-1.5 flex-none"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <button
                                      type="button"
                                      aria-label={`Diminuir quantidade de ${item.nome}`}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        changeItemQty(itemId, item, -1);
                                      }}
                                      className="w-[44px] h-[44px] min-w-[44px] min-h-[44px] rounded-[10px] inline-flex items-center justify-center cursor-pointer"
                                      style={{
                                        backgroundColor: hexToRgba(resolvedColors.accent, 0.08),
                                        border: `1.5px solid ${cardPriceColor}`,
                                        color: cardPriceColor,
                                      }}
                                    >
                                      <Minus className="w-4 h-4" strokeWidth={2.5} />
                                    </button>
                                    <span
                                      className="min-w-[20px] text-center text-base font-bold tabular-nums"
                                      style={{ color: safeText }}
                                    >
                                      {itemQty}
                                    </span>
                                    <button
                                      type="button"
                                      aria-label={`Aumentar quantidade de ${item.nome}`}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        changeItemQty(itemId, item, 1);
                                      }}
                                      className="w-[44px] h-[44px] min-w-[44px] min-h-[44px] rounded-[10px] inline-flex items-center justify-center cursor-pointer"
                                      style={{
                                        backgroundColor: resolvedColors.accent,
                                        border: `1px solid ${resolvedColors.accent}`,
                                        color: accentText,
                                      }}
                                    >
                                      <Plus className="w-4 h-4" strokeWidth={2.5} />
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </article>
                      );
                    }

                    const cardMinHeight =
                      cat.scale.tier === 'large'
                        ? hasMediaBox
                          ? '158px'
                          : '152px'
                        : cat.scale.tier === 'medium'
                          ? hasMediaBox
                            ? '136px'
                            : '132px'
                          : '118px';

                    return (
                      <article
                        key={cardKey}
                        onClick={() =>
                          openItemModal({
                            item,
                            itemId,
                            catIdx: origCatIdx,
                            itemIdx: origItemIdx,
                            catNome: cat.nome,
                            catIcon: catIconKey,
                            showPhoto,
                            cardAccent: cardPriceColor,
                          })
                        }
                        className="mf-preview-card relative z-[1] cursor-pointer flex items-stretch gap-0 p-0 overflow-visible"
                        style={{
                          minHeight: cardMinHeight,
                          backgroundColor: 'var(--card)',
                          backdropFilter: 'blur(12px)',
                          WebkitBackdropFilter: 'blur(12px)',
                          border: isLightTheme
                            ? `1px solid ${hexToRgba(resolvedColors.accent, 0.24)}`
                            : `1px solid ${hexToRgba(cardAccent, 0.28)}`,
                          borderRadius: !activeStoreModel && activeTheme === 'bar-hamburgueria' ? '12px' : '16px',
                          backgroundImage: dynamicCardPattern,
                          backgroundRepeat: 'repeat',
                          ['--pv-glow' as string]: isLightTheme
                            ? `0 8px 24px ${hexToRgba(resolvedColors.accent, 0.18)}`
                            : `0 4px 20px rgba(0, 0, 0, 0.34), 0 0 14px ${hexToRgba(cardAccent, 0.18)}`,
                          ['--pv-glow-hover' as string]: isLightTheme
                            ? `0 12px 30px ${hexToRgba(resolvedColors.accent, 0.25)}`
                            : `0 8px 28px rgba(0, 0, 0, 0.42), 0 0 24px ${hexToRgba(cardAccent, 0.3)}`,
                          ['--pv-grad-start' as string]: hexToRgba(cardAccent, isLightTheme ? 0.32 : 0.46),
                          ['--pv-grad-mid' as string]: hexToRgba(palette.secondary, isLightTheme ? 0.1 : 0.18),
                          ['--pv-grad-end' as string]: hexToRgba(cardAccent, isLightTheme ? 0.16 : 0.25),
                        }}
                      >
                        <DoodleLayer
                          doodles={itemDoodles}
                          palette={palette}
                          className="mf-card-doodles"
                          isLight={isLightTheme}
                          accent={resolvedColors.accent}
                          preserveOpacity
                        />

                        {/* Carimbo rotacionado no Modelo 5 */}
                        {activeTheme === 'bar-hamburgueria' && Boolean(item.mais_pedido) && (
                          <span
                            className="absolute -top-2 right-3 px-2.5 py-0.5 text-[11px] font-bold tracking-wider uppercase rounded shadow-md z-20"
                            style={{
                              backgroundColor: 'var(--accent)',
                              color: accentText,
                              fontFamily: theme.fontDisplay,
                              transform: 'rotate(-3deg)',
                            }}
                          >
                            {storeConfig.texts.popularBadgeLabel}
                          </span>
                        )}

                        {/* Imagem em coluna de 32% com altura total e degradê sutil na borda direita */}
                        {hasMediaBox && (
                          <div
                            className={`mf-preview-media relative z-[1] shrink-0 overflow-hidden flex items-center justify-center ${
                              showPhoto ? 'mf-media-photo' : 'mf-media-placeholder'
                            }`}
                            style={{
                              flex: '0 0 32%',
                              width: '32%',
                              alignSelf: 'stretch',
                              borderRadius: activeTheme === 'bar-hamburgueria' ? '11px 0 0 11px' : '15px 0 0 15px',
                              border: 'none',
                              background: showPhoto
                                ? 'transparent'
                                : isLightTheme
                                  ? `radial-gradient(circle at 30% 30%, ${mixHex(resolvedColors.card, resolvedColors.bg, 0.45)}, ${resolvedColors.bg} 84%)`
                                  : `radial-gradient(circle at 30% 30%, ${mixHex(resolvedColors.card, '#ffffff', 0.08)}, ${resolvedColors.bg} 84%)`,
                              color: isLightTheme ? safeAccentOnBg : resolvedColors.accent,
                            }}
                          >
                            {showPhoto ? (
                              (() => {
                                const cardSrc = resolveCardImageSrc(item);
                                return cardSrc ? (
                                  <img
                                    src={cardSrc}
                                    alt={item.nome}
                                    loading="lazy"
                                    referrerPolicy="no-referrer"
                                    className="absolute inset-0 w-full h-full object-cover block"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center relative z-[2]">
                                    <CategoryIcon iconKey={catIconKey} />
                                  </div>
                                );
                              })()
                            ) : (
                              <div className="w-full h-full flex items-center justify-center relative z-[2]">
                                <CategoryIcon iconKey={catIconKey} />
                              </div>
                            )}
                          </div>
                        )}

                        {/* Conteúdo do item (68% ou 100% sem imagem) */}
                        <div
                          className="relative z-[1] min-w-0 flex flex-col justify-between gap-2.5"
                          style={{
                            flex: hasMediaBox ? '1 1 68%' : '1 1 100%',
                            padding: hasMediaBox
                              ? cat.scale.tier === 'compact'
                                ? '12px 14px'
                                : '15px 16px'
                              : '20px',
                          }}
                        >
                          {hasMediaBox ? (
                            <div>
                              <h4
                                className="font-bold leading-snug"
                                style={{
                                  fontFamily:
                                    activeTheme === 'bar-hamburgueria'
                                      ? "'Oswald', 'Bebas Neue', sans-serif"
                                      : theme.fontDisplay,
                                  fontSize: `${cat.scale.titleFontPx}px`,
                                  textTransform:
                                    activeTheme === 'bar-hamburgueria' ? 'uppercase' : 'none',
                                }}
                              >
                                {item.nome}
                              </h4>
                              {!isStore && (() => {
                                const foodBadges = getFoodCardBadges(item);
                                if (!foodBadges.length) return null;
                                return (
                                  <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                                    {foodBadges.map((label) => {
                                      const isPlus18 = label === '+18';
                                      return (
                                        <span
                                          key={label}
                                          className="inline-flex items-center h-[24px] min-h-[24px] px-2 rounded-md text-[11px] font-semibold leading-none whitespace-nowrap"
                                          style={{
                                            backgroundColor: isPlus18
                                              ? hexToRgba('#dc2626', isLightTheme ? 0.12 : 0.22)
                                              : hexToRgba(resolvedColors.accent, isLightTheme ? 0.1 : 0.16),
                                            color: isPlus18
                                              ? isLightTheme
                                                ? '#991b1b'
                                                : '#fca5a5'
                                              : safeAccentOnCard,
                                            border: `1px solid ${
                                              isPlus18
                                                ? hexToRgba('#dc2626', isLightTheme ? 0.35 : 0.45)
                                                : hexToRgba(resolvedColors.accent, 0.3)
                                            }`,
                                          }}
                                        >
                                          {label}
                                        </span>
                                      );
                                    })}
                                  </div>
                                );
                              })()}
                              {isJoias && item.material && item.material.trim() && (
                                <span
                                  className="inline-flex items-center mt-1 px-2 py-0.5 rounded-md text-[11px] font-semibold"
                                  style={{
                                    backgroundColor: hexToRgba(resolvedColors.accent, 0.14),
                                    color: safeAccentOnCard,
                                    border: `1px solid ${hexToRgba(resolvedColors.accent, 0.3)}`,
                                  }}
                                >
                                  {item.material.trim()}
                                </span>
                              )}
                              {isCosmeticos && item.volume && item.volume.trim() && (
                                <span
                                  className="inline-flex items-center mt-1 px-2 py-0.5 rounded-md text-[11px] font-semibold"
                                  style={{
                                    backgroundColor: hexToRgba(resolvedColors.accent, 0.12),
                                    color: safeAccentOnCard,
                                    border: `1px solid ${hexToRgba(resolvedColors.accent, 0.28)}`,
                                  }}
                                >
                                  {item.volume.trim()}
                                </span>
                              )}
                              {reviewsEnabled && ratingInfo && (
                                <div
                                  className="inline-flex items-center gap-1 mt-1 text-xs tabular-nums"
                                  style={{ color: theme.muted }}
                                >
                                  {ratingInfo.hasRatings ? (
                                    <>
                                      <Star className="w-3 h-3 fill-[#fbbf24] text-[#fbbf24] shrink-0" />
                                      <span className="font-bold" style={{ color: theme.text }}>
                                        {ratingInfo.averageFormatted}
                                      </span>
                                      <span>({ratingInfo.count})</span>
                                    </>
                                  ) : (
                                    <>
                                      <Star className="w-3 h-3 shrink-0 opacity-60" />
                                      <span>Sem avaliações</span>
                                    </>
                                  )}
                                </div>
                              )}
                              {descText && (
                                <p
                                  className={`text-xs sm:text-[13px] mt-1 leading-relaxed ${
                                    cat.scale.truncateDescription ? 'line-clamp-2' : ''
                                  }`}
                                  style={{ color: theme.muted }}
                                >
                                  {descText}
                                </p>
                              )}
                            </div>
                          ) : (
                            <>
                              <div>
                                <h4
                                  className="font-bold leading-snug"
                                  style={{
                                    fontFamily:
                                      activeTheme === 'bar-hamburgueria'
                                        ? "'Oswald', 'Bebas Neue', sans-serif"
                                        : theme.fontDisplay,
                                    fontSize: `${cat.scale.titleFontPx}px`,
                                    textTransform:
                                      activeTheme === 'bar-hamburgueria' ? 'uppercase' : 'none',
                                  }}
                                >
                                  {item.nome}
                                </h4>
                                {!isStore && (() => {
                                  const foodBadges = getFoodCardBadges(item);
                                  if (!foodBadges.length) return null;
                                  return (
                                    <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                                      {foodBadges.map((label) => {
                                        const isPlus18 = label === '+18';
                                        return (
                                          <span
                                            key={label}
                                            className="inline-flex items-center h-[24px] min-h-[24px] px-2 rounded-md text-[11px] font-semibold leading-none whitespace-nowrap"
                                            style={{
                                              backgroundColor: isPlus18
                                                ? hexToRgba('#dc2626', isLightTheme ? 0.12 : 0.22)
                                                : hexToRgba(resolvedColors.accent, isLightTheme ? 0.1 : 0.16),
                                              color: isPlus18
                                                ? isLightTheme
                                                  ? '#991b1b'
                                                  : '#fca5a5'
                                                : safeAccentOnCard,
                                              border: `1px solid ${
                                                isPlus18
                                                  ? hexToRgba('#dc2626', isLightTheme ? 0.35 : 0.45)
                                                  : hexToRgba(resolvedColors.accent, 0.3)
                                              }`,
                                            }}
                                          >
                                            {label}
                                          </span>
                                        );
                                      })}
                                    </div>
                                  );
                                })()}
                                {isJoias && item.material && item.material.trim() && (
                                  <span
                                    className="inline-flex items-center mt-1 px-2 py-0.5 rounded-md text-[11px] font-semibold"
                                    style={{
                                      backgroundColor: hexToRgba(resolvedColors.accent, 0.14),
                                      color: safeAccentOnCard,
                                      border: `1px solid ${hexToRgba(resolvedColors.accent, 0.3)}`,
                                    }}
                                  >
                                    {item.material.trim()}
                                  </span>
                                )}
                                {isCosmeticos && item.volume && item.volume.trim() && (
                                  <span
                                    className="inline-flex items-center mt-1 px-2 py-0.5 rounded-md text-[11px] font-semibold"
                                    style={{
                                      backgroundColor: hexToRgba(resolvedColors.accent, 0.12),
                                      color: safeAccentOnCard,
                                      border: `1px solid ${hexToRgba(resolvedColors.accent, 0.28)}`,
                                    }}
                                  >
                                    {item.volume.trim()}
                                  </span>
                                )}
                                {reviewsEnabled && ratingInfo && (
                                  <div
                                    className="inline-flex items-center gap-1 mt-1 text-xs tabular-nums"
                                    style={{ color: theme.muted }}
                                  >
                                    {ratingInfo.hasRatings ? (
                                      <>
                                        <Star className="w-3 h-3 fill-[#fbbf24] text-[#fbbf24] shrink-0" />
                                        <span className="font-bold" style={{ color: theme.text }}>
                                          {ratingInfo.averageFormatted}
                                        </span>
                                        <span>({ratingInfo.count})</span>
                                      </>
                                    ) : (
                                      <>
                                        <Star className="w-3 h-3 shrink-0 opacity-60" />
                                        <span>Sem avaliações</span>
                                      </>
                                    )}
                                  </div>
                                )}
                              </div>
                              {descText && (
                                <p
                                  className={`text-xs sm:text-[13px] my-auto leading-relaxed ${
                                    cat.scale.truncateDescription ? 'line-clamp-2' : ''
                                  }`}
                                  style={{ color: theme.muted }}
                                >
                                  {descText}
                                </p>
                              )}
                            </>
                          )}

                          <div
                            className={`${hasMediaBox || !descText ? 'mt-auto' : 'mt-0'} flex flex-wrap items-center justify-between gap-2 pt-2`}
                            style={{ borderTop: `1px solid ${hexToRgba(resolvedColors.accent, 0.2)}` }}
                          >
                            <span
                              className="text-sm sm:text-[15.5px] font-bold tabular-nums whitespace-nowrap"
                              style={{ color: cardPriceColor }}
                            >
                              {formatBRL(item.preco)}
                            </span>
                            {!staticExportMode && !isVitrine && (
                            <div className="flex flex-row items-center gap-2 flex-nowrap flex-[1_1_240px] min-w-0">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const requiresVariant =
                                    isRoupas &&
                                    ((item.tamanhos && item.tamanhos.length > 0) ||
                                      (item.cores && item.cores.length > 0));
                                  if (requiresVariant) {
                                    openItemModal({
                                      item,
                                      itemId,
                                      catIdx: origCatIdx,
                                      itemIdx: origItemIdx,
                                      catNome: cat.nome,
                                      catIcon: catIconKey,
                                      showPhoto,
                                      cardAccent: cardPriceColor,
                                    });
                                    return;
                                  }
                                  changeItemQty(itemId, item, 1);
                                  if (publicMode && !exampleMode) onTrackAddToCart?.();
                                }}
                                className={`mf-preview-btn flex-1 min-w-0 inline-flex items-center justify-center font-bold cursor-pointer whitespace-nowrap overflow-hidden text-ellipsis ${
                                  itemQty > 0
                                    ? 'h-[36px] min-h-[36px] px-3 text-[14px]'
                                    : 'h-[44px] min-h-[44px] px-4 text-xs'
                                }`}
                                style={{
                                  borderRadius: !activeStoreModel && activeTheme === 'bar-hamburgueria' ? '8px' : '10px',
                                  background:
                                    !hasCustomTheme && !activeStoreModel && activeTheme === 'japones'
                                      ? 'linear-gradient(135deg, rgba(212, 175, 55, 0.24), rgba(212, 175, 55, 0.08))'
                                      : resolvedColors.accent,
                                  color:
                                    !hasCustomTheme && !activeStoreModel && activeTheme === 'japones'
                                      ? '#f7e396'
                                      : accentText,
                                  border: `1px solid ${resolvedColors.accent}`,
                                }}
                              >
                                {storeConfig.texts.ctaLabel}
                              </button>
                              {itemQty > 0 && (
                                <div
                                  className="inline-flex flex-row items-center gap-[6px] flex-none"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <button
                                    type="button"
                                    aria-label={`Diminuir quantidade de ${item.nome}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const hasVariantLine =
                                        (isRoupas &&
                                          ((item.tamanhos && item.tamanhos.length > 0) ||
                                            (item.cores && item.cores.length > 0))) ||
                                        !itemQuantities[itemId];
                                      if (hasVariantLine) {
                                        setComandaOpen(true);
                                        return;
                                      }
                                      changeItemQty(itemId, item, -1);
                                    }}
                                    className="relative w-[36px] h-[36px] min-w-[36px] min-h-[36px] rounded-[10px] inline-flex items-center justify-center leading-none cursor-pointer transition-all flex-none before:content-[''] before:absolute before:-inset-1"
                                    style={{
                                      backgroundColor: hexToRgba(resolvedColors.accent, isLightTheme ? 0.09 : 0.12),
                                      border: `1.5px solid ${isLightTheme ? cardPriceColor : resolvedColors.accent}`,
                                      color: isLightTheme
                                        ? cardPriceColor
                                        : !hasCustomTheme && !activeStoreModel && activeTheme === 'japones'
                                          ? '#f7e396'
                                          : safeAccentOnCard,
                                      boxShadow: isLightTheme
                                        ? `0 4px 12px ${hexToRgba(resolvedColors.accent, 0.16)}`
                                        : `0 0 12px ${hexToRgba(resolvedColors.accent, 0.24)}`,
                                    }}
                                  >
                                    <Minus className="w-4 h-4" strokeWidth={2.5} />
                                  </button>
                                  <span
                                    className="min-w-[24px] text-center text-[16px] font-bold leading-none tabular-nums"
                                    style={{ color: safeText }}
                                  >
                                    {itemQty}
                                  </span>
                                  <button
                                    type="button"
                                    aria-label={`Aumentar quantidade de ${item.nome}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const requiresVariant =
                                        isRoupas &&
                                        ((item.tamanhos && item.tamanhos.length > 0) ||
                                          (item.cores && item.cores.length > 0));
                                      if (requiresVariant) {
                                        openItemModal({
                                          item,
                                          itemId,
                                          catIdx: origCatIdx,
                                          itemIdx: origItemIdx,
                                          catNome: cat.nome,
                                          catIcon: catIconKey,
                                          showPhoto,
                                          cardAccent: cardPriceColor,
                                        });
                                        return;
                                      }
                                      changeItemQty(itemId, item, 1);
                                    }}
                                    className="mf-preview-btn relative w-[36px] h-[36px] min-w-[36px] min-h-[36px] rounded-[10px] inline-flex items-center justify-center leading-none cursor-pointer transition-all flex-none before:content-[''] before:absolute before:-inset-1"
                                    style={{
                                      background: resolvedColors.accent,
                                      border: `1px solid ${resolvedColors.accent}`,
                                      color: accentText,
                                      boxShadow: isLightTheme
                                        ? `0 6px 18px ${hexToRgba(resolvedColors.accent, 0.18)}`
                                        : `0 0 16px ${hexToRgba(resolvedColors.accent, 0.4)}`,
                                    }}
                                  >
                                    <Plus className="w-4 h-4" strokeWidth={2.5} />
                                  </button>
                                </div>
                              )}
                            </div>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
              );
            })}

            {filteredCategories.length === 0 && (
              <div
                className="p-8 text-center rounded-xl text-sm"
                style={{ border: `1px dashed ${borderColor}`, color: theme.muted }}
              >
                {storeConfig.texts.emptyFilterText}
              </div>
            )}
          </div>

          {/* 7. BOTÃO FLUTUANTE VOLTAR AO TOPO */}
          <div className="flex justify-end mt-8">
            <button
              type="button"
              onClick={() => containerRef.current?.scrollIntoView({ behavior: 'smooth' })}
              className="mf-preview-btn w-11 h-11 rounded-full flex items-center justify-center cursor-pointer"
              style={{ backgroundColor: theme.accent, color: accentText }}
              aria-label="Voltar ao topo"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
          </div>
          {publicMode && !staticExportMode && (
            <p className="mt-6 text-center text-[11px] opacity-65" style={{ color: theme.muted }}>
              {isStore
                ? 'Contamos visitas de forma anônima para mostrar estatísticas ao dono do site. Ao finalizar uma compra, seu nome, WhatsApp e endereço do pedido são usados apenas pela loja para atender seu pedido.'
                : 'Contamos visitas de forma anônima para mostrar estatísticas ao dono do site.'}
            </p>
          )}
        </div>
      </div>

      {/* BOTÃO FLUTUANTE DO CARRINHO (LOJAS — 56x56px, glassmorphism + sombra/glow, badge 20x20px) */}
      {!staticExportMode && isStore && !isVitrine && comandaTotalQty >= 1 && (
        <button
          type="button"
          onClick={() => setComandaOpen(true)}
          aria-label={`Abrir carrinho com ${comandaTotalQty} unidades`}
          style={{
            position: 'fixed',
            bottom: '16px',
            right: '16px',
            width: '56px',
            height: '56px',
            borderRadius: '9999px',
            zIndex: 60,
            backgroundColor: hexToRgba(resolvedColors.card, 0.88),
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            border: `1.5px solid ${resolvedColors.accent}`,
            color: safeAccentOnCard,
            boxShadow: isLightTheme
              ? `0 8px 24px ${hexToRgba(resolvedColors.accent, 0.22)}`
              : `0 8px 28px rgba(0,0,0,0.4), 0 0 22px ${hexToRgba(resolvedColors.accent, 0.4)}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <ShoppingBag className="w-6 h-6" />
          <span
            className="tabular-nums font-extrabold text-[11px] leading-none flex items-center justify-center"
            style={{
              position: 'absolute',
              top: '-4px',
              right: '-4px',
              width: '20px',
              height: '20px',
              borderRadius: '9999px',
              backgroundColor: resolvedColors.accent,
              color: accentText,
              boxShadow: `0 2px 8px ${hexToRgba(resolvedColors.accent, 0.35)}`,
            }}
          >
            {comandaTotalQty}
          </span>
        </button>
      )}

      {/* Gaveta Inferior do Carrinho (Lojas, height: 80vh, glassmorphism) ou Gaveta Lateral da Comanda (Food) */}
      {!staticExportMode && comandaOpen && isStore && !isVitrine && (
        <div
          className="fixed inset-0 z-[65] bg-black/65 backdrop-blur-xs flex items-end justify-center"
          onClick={() => setComandaOpen(false)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Seu Carrinho"
            className="w-full max-w-2xl rounded-t-2xl p-5 flex flex-col justify-between shadow-2xl"
            style={{
              height: '80vh',
              maxHeight: '80vh',
              backgroundColor: hexToRgba(resolvedColors.card, 0.94),
              backdropFilter: 'blur(18px)',
              WebkitBackdropFilter: 'blur(18px)',
              color: safeText,
              borderTop: `1.5px solid ${resolvedColors.accent}`,
              borderLeft: `1px solid ${accentBorder}`,
              borderRight: `1px solid ${accentBorder}`,
              boxShadow: isLightTheme
                ? `0 -10px 30px ${hexToRgba(resolvedColors.accent, 0.16)}`
                : `0 -12px 40px rgba(0,0,0,0.45), 0 0 28px ${hexToRgba(resolvedColors.accent, 0.18)}`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Topo: Título + Botão discreto "Limpar carrinho" */}
            <div
              className="flex items-center justify-between gap-3 pb-3.5 shrink-0"
              style={{ borderBottom: `1px solid ${borderColor}` }}
            >
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5" style={{ color: safeAccentOnCard }} />
                <h3 className="text-lg font-bold" style={{ fontFamily: theme.fontDisplay }}>
                  {storeConfig.texts.cartTitle}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {comanda.length > 0 && (
                  <button
                    type="button"
                    onClick={clearCart}
                    className="text-xs font-medium underline opacity-75 hover:opacity-100 cursor-pointer px-2 py-1"
                    style={{ color: safeMuted }}
                  >
                    {storeConfig.texts.clearCartLabel}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setComandaOpen(false)}
                  aria-label="Fechar carrinho"
                  className="p-2 rounded-lg cursor-pointer"
                  style={{
                    backgroundColor: isLightCard
                      ? mixHex(resolvedColors.card, resolvedColors.bg, 0.5)
                      : 'rgba(255,255,255,0.06)',
                  }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Lista de produtos no carrinho */}
            <div className="flex-1 overflow-y-auto py-4 space-y-3">
              {comanda.length === 0 ? (
                <p className="text-sm" style={{ color: safeMuted }}>
                  {storeConfig.texts.emptyCartText}
                </p>
              ) : (
                comanda.map((entry) => (
                  <div
                    key={entry.key}
                    className="flex items-center gap-3 p-3 rounded-xl"
                    style={{
                      backgroundColor: resolvedColors.bg,
                      border: `1px solid ${borderColor}`,
                    }}
                  >
                    <div
                      className="w-[56px] h-[56px] rounded-lg overflow-hidden shrink-0 flex items-center justify-center"
                      style={{
                        backgroundColor: resolvedColors.card,
                        border: `1px solid ${borderColor}`,
                        color: safeAccentOnCard,
                      }}
                    >
                      {(() => {
                        const cartImgSrc = resolveCardImageSrc(entry.item);
                        return cartImgSrc ? (
                          <img
                            src={cartImgSrc}
                            alt={entry.item.nome}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ShoppingBag className="w-5 h-5" />
                        );
                      })()}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold truncate">{entry.item.nome}</div>
                      {(entry.tamanho || entry.cor || entry.embalagemPresente) && (
                        <div className="text-[11px] truncate mt-0.5" style={{ color: safeMuted }}>
                          {[
                            entry.tamanho ? `Tamanho: ${entry.tamanho}` : '',
                            entry.cor ? `Cor: ${entry.cor}` : '',
                            entry.embalagemPresente
                              ? entry.embalagemPresentePreco && entry.embalagemPresentePreco > 0
                                ? `Embalagem p/ presente (+${formatBRL(entry.embalagemPresentePreco)})`
                                : 'Embalagem p/ presente'
                              : '',
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </div>
                      )}
                      {(() => {
                        const unitPrice =
                          entry.item.preco +
                          (entry.embalagemPresente ? entry.embalagemPresentePreco || 0 : 0);
                        return (
                          <>
                            <div className="text-xs font-mono tabular-nums" style={{ color: safeMuted }}>
                              {formatBRL(unitPrice)} un.
                            </div>
                            <div className="text-xs font-mono tabular-nums font-bold mt-0.5" style={{ color: safeAccentOnBg }}>
                              Subtotal: {formatBRL(unitPrice * entry.qty)}
                            </div>
                          </>
                        );
                      })()}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-label={`Diminuir quantidade de ${entry.item.nome}`}
                        onClick={() => updateQty(entry.key, -1)}
                        className="relative w-[36px] h-[36px] rounded-lg flex items-center justify-center cursor-pointer before:content-[''] before:absolute before:-inset-1"
                        style={{ border: `1px solid ${accentBorder}` }}
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="text-sm font-mono tabular-nums w-6 text-center font-bold">
                        {entry.qty}
                      </span>
                      <button
                        type="button"
                        aria-label={`Aumentar quantidade de ${entry.item.nome}`}
                        onClick={() => updateQty(entry.key, 1)}
                        className="relative w-[36px] h-[36px] rounded-lg flex items-center justify-center cursor-pointer before:content-[''] before:absolute before:-inset-1"
                        style={{ border: `1px solid ${accentBorder}` }}
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remover ${entry.item.nome}`}
                        onClick={() => removeItemFromCart(entry.key)}
                        className="relative w-[36px] h-[36px] rounded-lg flex items-center justify-center cursor-pointer text-red-500 hover:text-red-400 before:content-[''] before:absolute before:-inset-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Rodapé: Total em 20px negrito + Botão Finalizar compra 52px */}
            <div className="pt-4 space-y-3 shrink-0" style={{ borderTop: `1px solid ${borderColor}` }}>
              <div className="flex items-center justify-between font-bold" style={{ fontSize: '20px' }}>
                <span>Total</span>
                <span className="font-mono tabular-nums" style={{ color: safeAccentOnCard }}>
                  {formatBRL(comandaTotalPrice)}
                </span>
              </div>
              {(() => {
                const missingPaymentSetup = isStore && !exampleMode && !hasStoreWhatsApp(storeRecebimento);
                return (
                  <>
                    {missingPaymentSetup && (
                      <p className="text-xs font-semibold text-amber-500 text-center">
                        Esta loja ainda não configurou como receber pedidos
                      </p>
                    )}
                    <button
                      type="button"
                      disabled={comanda.length === 0 || missingPaymentSetup}
                      onClick={() => {
                        setComandaOpen(false);
                        setCheckoutOpen(true);
                      }}
                      className="w-full h-[52px] rounded-xl text-sm font-bold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                      style={{
                        backgroundColor: resolvedColors.accent,
                        color: accentText,
                        boxShadow: isLightTheme
                          ? `0 8px 24px ${hexToRgba(resolvedColors.accent, 0.18)}`
                          : `0 6px 20px ${hexToRgba(resolvedColors.accent, 0.3)}`,
                      }}
                    >
                      {storeConfig.texts.checkoutButtonLabel}
                    </button>
                  </>
                );
              })()}
            </div>
          </aside>
        </div>
      )}

      {!staticExportMode && comandaOpen && !isStore && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end"
          onClick={() => setComandaOpen(false)}
        >
          <aside
            className="w-full max-w-md h-full p-5 flex flex-col justify-between"
            style={{ backgroundColor: resolvedColors.card, color: safeText, borderLeft: `1px solid ${accentBorder}` }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4" style={{ borderBottom: `1px solid ${borderColor}` }}>
              <h3 className="text-lg font-bold" style={{ fontFamily: theme.fontDisplay }}>
                Sua Comanda
              </h3>
              <button
                type="button"
                onClick={() => setComandaOpen(false)}
                className="p-2 rounded-lg cursor-pointer"
                style={{
                  backgroundColor: isLightCard
                    ? mixHex(resolvedColors.card, resolvedColors.bg, 0.5)
                    : 'rgba(255,255,255,0.06)',
                }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-2.5">
              {comanda.length === 0 ? (
                <p className="text-sm" style={{ color: safeMuted }}>
                  Sua comanda está vazia. Clique em "Pedir / Adicionar" nos pratos para simular o pedido.
                </p>
              ) : (
                comanda.map((entry) => (
                  <div
                    key={entry.key}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl"
                    style={{
                      backgroundColor: resolvedColors.bg,
                      border: `1px solid ${borderColor}`,
                    }}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">{entry.item.nome}</div>
                      <div className="text-xs font-mono tabular-nums" style={{ color: safeAccentOnBg }}>
                        {formatBRL(entry.item.preco * entry.qty)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateQty(entry.key, -1)}
                        className="w-7 h-7 rounded-md flex items-center justify-center cursor-pointer"
                        style={{ border: `1px solid ${accentBorder}` }}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-sm font-mono tabular-nums w-5 text-center">{entry.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(entry.key, 1)}
                        className="w-7 h-7 rounded-md flex items-center justify-center cursor-pointer"
                        style={{ border: `1px solid ${accentBorder}` }}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="pt-4 space-y-3" style={{ borderTop: `1px solid ${borderColor}` }}>
              <div className="flex items-center justify-between font-bold">
                <span>Total estimado</span>
                <span className="font-mono tabular-nums" style={{ color: theme.accent }}>
                  {formatBRL(comandaTotalPrice)}
                </span>
              </div>
              <button
                type="button"
                onClick={clearCart}
                className="w-full py-2.5 rounded-lg text-sm font-bold cursor-pointer"
                style={{ backgroundColor: theme.accent, color: accentText }}
              >
                Limpar Comanda
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Checkout real (Pix EMV + WhatsApp) ou simulado no site de exemplo */}
      {!staticExportMode && isStore && !isVitrine && checkoutOpen && (
        <CheckoutPlaceholder
          cart={comanda}
          total={comandaTotalPrice}
          onConfirm={handleCheckout}
          onOrderSuccess={clearCart}
          onClose={() => setCheckoutOpen(false)}
          storeSlug={menu.slug}
          storeName={menu.nome_restaurante}
          recebimento={storeRecebimento}
          paymentConfig={menu.paymentConfig}
          isExampleMode={exampleMode}
          accentColor={resolvedColors.accent}
          accentText={accentText}
          surfaceBg={resolvedColors.card}
          subSurfaceBg={resolvedColors.bg}
          textColor={safeText}
          mutedColor={safeMuted}
          borderColor={accentBorder}
          fontDisplay={theme.fontDisplay}
          fontBody={theme.fontBody}
        />
      )}
      {/* Modal de Detalhes do Item e Avaliações */}
      {selectedModalItem && (() => {
        const modalRating = getItemRatingInfo(selectedModalItem.itemId);
        const alreadyReviewed = Boolean(modalRating.saved);
        const modalSurface = resolvedColors.card;
        const modalSubSurface = isLightCard
          ? mixHex(resolvedColors.card, resolvedColors.bg, 0.45)
          : 'rgba(255,255,255,0.04)';

        return (
          <div
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelectedModalItem(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="preview-modal-title"
              className="relative z-[1] w-full max-w-[580px] max-h-[90vh] overflow-y-auto rounded-[20px] shadow-2xl"
              style={{
                backgroundColor: modalSurface,
                color: safeText,
                border: `1px solid ${accentBorder}`,
                fontFamily: theme.fontBody,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                aria-label="Fechar detalhes"
                onClick={() => setSelectedModalItem(null)}
                className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full flex items-center justify-center cursor-pointer"
                style={{
                  backgroundColor: hexToRgba(resolvedColors.card, 0.92),
                  color: safeText,
                  border: `1px solid ${accentBorder}`,
                }}
              >
                <X className="w-4 h-4" />
              </button>

              <div
                className="relative w-full h-[240px] flex items-center justify-center overflow-hidden"
                style={{
                  background: isLightCard
                    ? `radial-gradient(circle at 30% 30%, ${mixHex(resolvedColors.card, resolvedColors.bg, 0.55)}, ${resolvedColors.bg} 85%)`
                    : `radial-gradient(circle at 30% 30%, ${mixHex(resolvedColors.card, '#ffffff', 0.08)}, ${resolvedColors.bg} 85%)`,
                  color: safeAccentOnCard,
                }}
              >
                {selectedModalItem.showPhoto && selectedModalItem.item.imagem_url ? (
                  isFsPhotoRef(selectedModalItem.item.imagem_url) ? (
                    (() => {
                      const thumbFallback = resolveCardImageSrc(selectedModalItem.item);
                      const showBlurredThumb = !modalLargePhoto && Boolean(thumbFallback);
                      const finalSrc = modalLargePhoto || thumbFallback;
                      return finalSrc ? (
                        <img
                          src={finalSrc}
                          alt={selectedModalItem.item.nome}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover block transition-all duration-300"
                          style={
                            showBlurredThumb
                              ? { filter: 'blur(6px)', transform: 'scale(1.04)' }
                              : undefined
                          }
                        />
                      ) : (
                        <div className="opacity-65 scale-150">
                          <CategoryIcon iconKey={selectedModalItem.catIcon} />
                        </div>
                      );
                    })()
                  ) : (
                    <img
                      src={
                        staticExportMode
                          ? selectedModalItem.item.imagem_url
                          : formatStockPhotoUrl(selectedModalItem.item.imagem_url, 720)
                      }
                      alt={selectedModalItem.item.nome}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover block"
                    />
                  )
                ) : (
                  <div className="opacity-65 scale-150">
                    <CategoryIcon iconKey={selectedModalItem.catIcon} />
                  </div>
                )}
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: `linear-gradient(to top, ${modalSurface} 0%, transparent 48%)`,
                  }}
                />
              </div>

              <div className="p-6 space-y-5">
                <div>
                  <div className="text-xs font-semibold mb-1" style={{ color: safeAccentOnCard }}>
                    {selectedModalItem.catNome}
                  </div>
                  <h2
                    id="preview-modal-title"
                    className="text-2xl sm:text-[28px] font-bold leading-tight"
                    style={{ fontFamily: theme.fontDisplay }}
                  >
                    {selectedModalItem.item.nome}
                  </h2>
                  {(
                    (!isStore && getFoodCardBadges(selectedModalItem.item).length > 0) ||
                    (isJoias && selectedModalItem.item.material?.trim()) ||
                    (isCosmeticos &&
                      (selectedModalItem.item.volume?.trim() ||
                        selectedModalItem.item.tipo_pele?.trim() ||
                        selectedModalItem.item.tom?.trim()))
                  ) && (
                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                      {!isStore &&
                        getFoodCardBadges(selectedModalItem.item).map((label) => {
                          const isPlus18 = label === '+18';
                          return (
                            <span
                              key={label}
                              className="inline-flex items-center h-[24px] min-h-[24px] px-2.5 rounded-md text-[11px] font-semibold leading-none whitespace-nowrap"
                              style={{
                                backgroundColor: isPlus18
                                  ? hexToRgba('#dc2626', isLightTheme ? 0.12 : 0.22)
                                  : hexToRgba(resolvedColors.accent, isLightTheme ? 0.1 : 0.16),
                                color: isPlus18
                                  ? isLightTheme
                                    ? '#991b1b'
                                    : '#fca5a5'
                                  : safeAccentOnCard,
                                border: `1px solid ${
                                  isPlus18
                                    ? hexToRgba('#dc2626', isLightTheme ? 0.35 : 0.45)
                                    : hexToRgba(resolvedColors.accent, 0.3)
                                }`,
                              }}
                            >
                              {label}
                            </span>
                          );
                        })}
                      {isJoias && selectedModalItem.item.material?.trim() && (
                        <span
                          className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold"
                          style={{
                            backgroundColor: hexToRgba(resolvedColors.accent, 0.14),
                            color: safeAccentOnCard,
                            border: `1px solid ${hexToRgba(resolvedColors.accent, 0.32)}`,
                          }}
                        >
                          {selectedModalItem.item.material.trim()}
                        </span>
                      )}
                      {isCosmeticos && selectedModalItem.item.volume?.trim() && (
                        <span
                          className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold"
                          style={{
                            backgroundColor: hexToRgba(resolvedColors.accent, 0.12),
                            color: safeAccentOnCard,
                            border: `1px solid ${hexToRgba(resolvedColors.accent, 0.28)}`,
                          }}
                        >
                          {selectedModalItem.item.volume.trim()}
                        </span>
                      )}
                      {isCosmeticos && selectedModalItem.item.tipo_pele?.trim() && (
                        <span
                          className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium"
                          style={{
                            backgroundColor: modalSubSurface,
                            color: safeMuted,
                            border: `1px solid ${borderColor}`,
                          }}
                        >
                          {SKIN_TYPE_LABELS[selectedModalItem.item.tipo_pele.trim().toLowerCase()] ||
                            selectedModalItem.item.tipo_pele.trim()}
                        </span>
                      )}
                      {isCosmeticos && selectedModalItem.item.tom?.trim() && (
                        <span
                          className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium"
                          style={{
                            backgroundColor: modalSubSurface,
                            color: safeMuted,
                            border: `1px solid ${borderColor}`,
                          }}
                        >
                          Tom: {selectedModalItem.item.tom.trim()}
                        </span>
                      )}
                    </div>
                  )}
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: safeMuted }}>
                    {selectedModalItem.item.descricao || storeConfig.texts.fallbackDesc}
                  </p>
                </div>

                {(() => {
                  const itemSizes = isRoupas ? selectedModalItem.item.tamanhos || [] : [];
                  const itemColors = isRoupas ? selectedModalItem.item.cores || [] : [];
                  const needsSize = itemSizes.length > 0 && !selectedSize;
                  const needsColor = itemColors.length > 0 && !selectedColor;
                  const wrapPrice = isJoias
                    ? selectedModalItem.item.embalagem_presente_preco !== undefined
                      ? selectedModalItem.item.embalagem_presente_preco
                      : menu.giftWrapPrice
                    : undefined;
                  const hasGiftWrap = isJoias && !isVitrine && typeof wrapPrice === 'number' && Number.isFinite(wrapPrice);
                  const displayPrice =
                    selectedModalItem.item.preco +
                    (hasGiftWrap && giftWrapSelected ? wrapPrice! : 0);
                  const addBlocked = needsSize || needsColor;

                  return (
                    <>
                      {itemSizes.length > 0 && (
                        <div className="space-y-2">
                          <div className="text-xs font-bold uppercase tracking-wide" style={{ color: safeMuted }}>
                            Tamanho {selectedSize ? `· ${selectedSize}` : staticExportMode ? '' : '(obrigatório)'}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {itemSizes.map((sz) => {
                              const active = selectedSize === sz;
                              return (
                                <button
                                  key={sz}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => setSelectedSize(sz)}
                                  className="h-[44px] min-h-[44px] min-w-[48px] px-4 rounded-xl text-sm font-bold cursor-pointer transition-colors"
                                  style={{
                                    backgroundColor: active ? resolvedColors.accent : modalSubSurface,
                                    color: active ? accentText : safeText,
                                    border: `1.5px solid ${active ? resolvedColors.accent : borderColor}`,
                                  }}
                                >
                                  {sz}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {itemColors.length > 0 && (
                        <div className="space-y-2">
                          <div className="text-xs font-bold uppercase tracking-wide" style={{ color: safeMuted }}>
                            Cor {selectedColor ? `· ${selectedColor}` : staticExportMode ? '' : '(obrigatório)'}
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {itemColors.map((cor) => {
                              const active = selectedColor === cor;
                              const swatchHex = resolveColorSwatchHex(cor);
                              return (
                                <button
                                  key={cor}
                                  type="button"
                                  aria-label={`Cor ${cor}`}
                                  aria-pressed={active}
                                  title={cor}
                                  onClick={() => setSelectedColor(cor)}
                                  className="w-[44px] h-[44px] min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center cursor-pointer transition-transform"
                                  style={{
                                    border: active
                                      ? `2px solid ${resolvedColors.accent}`
                                      : '2px solid transparent',
                                    backgroundColor: active
                                      ? hexToRgba(resolvedColors.accent, 0.14)
                                      : 'transparent',
                                  }}
                                >
                                  <span
                                    className="w-[28px] h-[28px] rounded-full block"
                                    style={{
                                      backgroundColor: swatchHex,
                                      border: `1px solid ${hexToRgba('#000000', 0.2)}`,
                                    }}
                                  />
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {hasGiftWrap && (
                        <label
                          className="flex items-center justify-between gap-3 p-3 rounded-xl cursor-pointer min-h-[44px]"
                          style={{
                            backgroundColor: giftWrapSelected
                              ? hexToRgba(resolvedColors.accent, 0.12)
                              : modalSubSurface,
                            border: `1px solid ${giftWrapSelected ? resolvedColors.accent : borderColor}`,
                          }}
                        >
                          <span className="inline-flex items-center gap-2.5 text-sm font-semibold">
                            <input
                              type="checkbox"
                              checked={giftWrapSelected}
                              onChange={(e) => setGiftWrapSelected(e.target.checked)}
                              className="w-4 h-4 accent-current"
                            />
                            <span>Embalagem para presente</span>
                          </span>
                          <span className="text-xs font-bold tabular-nums shrink-0" style={{ color: safeAccentOnCard }}>
                            {wrapPrice! > 0 ? `+ ${formatBRL(wrapPrice!)}` : 'Inclusa'}
                          </span>
                        </label>
                      )}

                      {!staticExportMode && !isVitrine && addBlocked && (
                        <p className="text-xs font-medium" style={{ color: safeAccentOnCard }}>
                          {needsSize && needsColor
                            ? 'Selecione tamanho e cor antes de adicionar ao carrinho.'
                            : needsSize
                              ? 'Selecione um tamanho antes de adicionar ao carrinho.'
                              : 'Selecione uma cor antes de adicionar ao carrinho.'}
                        </p>
                      )}

                      <div
                        className="flex items-center justify-between gap-3 pt-3.5"
                        style={{
                          paddingBottom: reviewsEnabled ? '14px' : '0',
                          borderTop: `1px solid ${borderColor}`,
                          borderBottom: reviewsEnabled ? `1px solid ${borderColor}` : 'none',
                        }}
                      >
                        <span
                          className="text-2xl font-bold tabular-nums"
                          style={{ color: safeAccentOnCard }}
                        >
                          {formatBRL(displayPrice)}
                        </span>
                        {!staticExportMode && !isVitrine && (
                          <button
                            type="button"
                            disabled={addBlocked}
                            onClick={() => {
                              if (addBlocked) return;
                              changeItemQty(selectedModalItem.itemId, selectedModalItem.item, 1, {
                                ...(selectedSize ? { tamanho: selectedSize } : {}),
                                ...(selectedColor ? { cor: selectedColor } : {}),
                                ...(hasGiftWrap && giftWrapSelected
                                  ? {
                                      embalagemPresente: true,
                                      embalagemPresentePreco: wrapPrice!,
                                    }
                                  : {}),
                              });
                              if (publicMode && !exampleMode) onTrackAddToCart?.();
                              if (itemSizes.length > 0 || itemColors.length > 0 || hasGiftWrap) {
                                setSelectedModalItem(null);
                                setComandaOpen(true);
                              }
                            }}
                            className="mf-preview-btn px-4 h-[44px] min-h-[44px] rounded-xl text-xs font-bold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                            style={{
                              backgroundColor: resolvedColors.accent,
                              color: accentText,
                            }}
                          >
                            {storeConfig.texts.modalCtaLabel}
                          </button>
                        )}
                      </div>
                    </>
                  );
                })()}

                {reviewsEnabled && (
                <section className="space-y-3" aria-label="Avaliações">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-bold" style={{ fontFamily: theme.fontDisplay }}>
                      Avaliações
                    </h3>
                    <div
                      className="inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums"
                      style={{ color: theme.muted }}
                    >
                      <Star
                        className={`w-3.5 h-3.5 ${
                          modalRating.hasRatings ? 'fill-[#fbbf24] text-[#fbbf24]' : 'opacity-60'
                        }`}
                      />
                      <span>
                        {modalRating.hasRatings
                          ? `${modalRating.averageFormatted} (${modalRating.count} ${
                              modalRating.count === 1 ? 'avaliação' : 'avaliações'
                            })`
                          : 'Sem avaliações'}
                      </span>
                    </div>
                  </div>

                  {alreadyReviewed && modalRating.saved ? (
                    <div
                      className="px-3.5 py-2.5 rounded-xl text-sm font-bold"
                      style={{
                        backgroundColor: modalSubSurface,
                        border: `1px solid ${borderColor}`,
                        color: isLightCard ? '#047857' : '#4ade80',
                      }}
                    >
                      {formatDeviceRatedLabel(Number(modalRating.saved.stars || 5))}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Nota de 1 a 5 estrelas">
                        {[1, 2, 3, 4, 5].map((starValue) => {
                          const lit = starValue <= selectedStars;
                          return (
                            <button
                              key={starValue}
                              type="button"
                              disabled={submittingReview}
                              aria-label={`${starValue} ${starValue > 1 ? 'estrelas' : 'estrela'}`}
                              onClick={() => {
                                setSelectedStars(starValue);
                                setReviewError('');
                              }}
                              className="p-1 transition-transform cursor-pointer hover:scale-110 disabled:opacity-50"
                            >
                              <Star
                                className={`w-6 h-6 ${
                                  lit
                                    ? 'fill-[#fbbf24] text-[#fbbf24]'
                                    : isLightTheme
                                      ? 'text-slate-300'
                                      : 'text-white/25'
                                }`}
                              />
                            </button>
                          );
                        })}
                      </div>

                      <textarea
                        value={reviewComment}
                        disabled={submittingReview}
                        maxLength={500}
                        onChange={(e) => setReviewComment(e.target.value.slice(0, 500))}
                        placeholder={storeConfig.texts.reviewPlaceholder}
                        className="w-full min-h-[82px] px-3 py-2.5 rounded-xl text-sm outline-none resize-y disabled:opacity-70"
                        style={{
                          backgroundColor: modalSubSurface,
                          color: theme.text,
                          border: `1px solid ${borderColor}`,
                        }}
                      />

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          disabled={submittingReview}
                          onClick={() => void handleSubmitReview()}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                          style={{
                            backgroundColor: theme.accent,
                            color: accentText,
                          }}
                        >
                          {submittingReview && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                          <span>{submittingReview ? 'Enviando...' : 'Enviar avaliação'}</span>
                        </button>
                        <span className="text-[11px]" style={{ color: theme.muted }}>
                          Uma avaliação por aparelho.
                        </span>
                      </div>

                      {reviewError && (
                        <p className="text-xs font-semibold text-red-500">{reviewError}</p>
                      )}
                    </div>
                  )}

                  <div className="space-y-2.5 pt-1">
                    {isFirestoreReviewsActive ? (
                      modalCommentsLoading && modalComments.length === 0 ? (
                        <div className="py-3 flex items-center gap-2 text-xs" style={{ color: theme.muted }}>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Carregando avaliações...</span>
                        </div>
                      ) : modalComments.length === 0 ? (
                        <p className="text-xs" style={{ color: theme.muted }}>
                          Nenhuma avaliação ainda. Seja o primeiro a avaliar!
                        </p>
                      ) : (
                        <>
                          {modalComments.map((rev) => (
                            <div
                              key={`${rev.source}:${rev.id}`}
                              className="p-3 rounded-xl"
                              style={{
                                backgroundColor: modalSubSurface,
                                border: `1px solid ${borderColor}`,
                              }}
                            >
                              <div className="flex items-center justify-between gap-2 text-xs">
                                <strong>
                                  {rev.authorLabel ? `${rev.authorLabel} · ` : ''}
                                  {rev.dateLabel}
                                </strong>
                                <span className="inline-flex items-center gap-0.5 text-[#fbbf24]">
                                  {[1, 2, 3, 4, 5].map((s) => (
                                    <Star
                                      key={s}
                                      className={`w-3 h-3 ${
                                        s <= rev.nota ? 'fill-[#fbbf24] text-[#fbbf24]' : 'text-slate-400/40'
                                      }`}
                                    />
                                  ))}
                                </span>
                              </div>
                              {rev.comentario && (
                                <p className="text-xs leading-relaxed mt-1.5" style={{ color: theme.muted }}>
                                  {rev.comentario}
                                </p>
                              )}
                            </div>
                          ))}
                          {modalCommentsHasMore && (
                            <button
                              type="button"
                              disabled={modalCommentsLoading}
                              onClick={() =>
                                void loadModalComments(selectedModalItem.itemId, modalCommentsCursor, true)
                              }
                              className="w-full py-2 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50"
                              style={{
                                backgroundColor: modalSubSurface,
                                color: safeText,
                                border: `1px solid ${borderColor}`,
                              }}
                            >
                              {modalCommentsLoading ? 'Carregando...' : 'Ver mais'}
                            </button>
                          )}
                        </>
                      )
                    ) : modalRating.reviews.length === 0 ? (
                      <p className="text-xs" style={{ color: theme.muted }}>
                        Nenhuma avaliação ainda. Seja o primeiro a avaliar!
                      </p>
                    ) : (
                      modalRating.reviews.map((rev, rIdx) => (
                        <div
                          key={`${rev.author}-${rIdx}`}
                          className="p-3 rounded-xl"
                          style={{
                            backgroundColor: modalSubSurface,
                            border: `1px solid ${borderColor}`,
                          }}
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <strong>
                              {rev.author} · {rev.dateLabel}
                            </strong>
                            <span className="inline-flex items-center gap-0.5 text-[#fbbf24]">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star
                                  key={s}
                                  className={`w-3 h-3 ${
                                    s <= rev.stars ? 'fill-[#fbbf24] text-[#fbbf24]' : 'text-slate-400/40'
                                  }`}
                                />
                              ))}
                            </span>
                          </div>
                          {rev.comment && (
                            <p className="text-xs leading-relaxed mt-1.5" style={{ color: theme.muted }}>
                              {rev.comment}
                            </p>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </section>
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {!publicMode && !staticExportMode && (
        <>
          <PublishModal
            menu={menu}
            isOpen={publishModalOpen}
            isPublishing={publishing}
            isUnpublishing={unpublishing}
            error={publishError}
            onClose={() => setPublishModalOpen(false)}
            onRepublish={() => void handleOneClickPublish()}
            onUnpublish={() => void handleUnpublishFromPreview()}
          />
          <ThemeCustomizerDrawer
            isOpen={themeDrawerOpen}
            storeType={storeType}
            themeModel={activeTheme}
            siteName={menu.nome_restaurante}
            defaultColors={baseThemeDefaults}
            initialOverrides={menu.theme}
            saving={savingTheme}
            onDraftChange={(next) => setLiveThemeOverride(next)}
            onSave={handleSaveCustomTheme}
            onClose={() => setThemeDrawerOpen(false)}
          />
        </>
      )}
    </div>
  );
}
