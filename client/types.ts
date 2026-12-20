/**
 * /client/types.ts
 * Definições TypeScript compartilhadas no frontend do MenuForge.
 */

import type { StorePaymentConfig, StoreRecebimento } from '../shared/storeOrders.ts';
import type { StoreType } from '../shared/storeTypes.ts';
export type { StorePaymentConfig, StoreRecebimento, StoreType };
export type ThemeModel = 'japones' | 'brasileiro' | 'arabe' | 'neutro' | 'bar-hamburgueria';
export type ImageMode = 'all' | 'none' | 'pick';
export type ImageSource = 'none' | 'stock' | 'upload';

export interface SiteThemeOverrides {
  bg?: string;
  card?: string;
  text?: string;
  accent?: string;
}

export type EntityId = string | number;

export interface AuthUser {
  id: EntityId;
  nome: string;
  email: string;
  photoURL?: string;
}

export type PetTarget = 'caes' | 'gatos' | 'aves' | 'peixes';

export type ClothingSize = 'PP' | 'P' | 'M' | 'G' | 'GG';

export interface MenuItem {
  id?: EntityId;
  categoria_id?: EntityId;
  nome: string;
  descricao: string;
  preco: number;
  imagem_url: string;
  imagem_fonte: ImageSource;
  mais_pedido: boolean | number;
  especialidade: boolean | number;
  ordem?: number;
  para?: PetTarget | '';
  porte_peso?: string;
  tamanhos?: ClothingSize[];
  cores?: string[];
  material?: string;
  embalagem_presente_preco?: number;
  volume?: string;
  tipo_pele?: string;
  tom?: string;
  vegetariano?: boolean;
  picante?: boolean;
  sem_gluten?: boolean;
  alcoolico?: boolean;
  serve_pessoas?: number;
}

export interface MenuCategory {
  id?: EntityId;
  cardapio_id?: EntityId;
  nome: string;
  nome_traduzido: string;
  icone: string;
  descricao: string;
  ordem?: number;
  itens: MenuItem[];
}

export interface MenuStats {
  total_itens: number;
  itens_com_imagem: number;
  itens_sem_imagem: number;
  total_categorias?: number;
}

export interface MenuSummary {
  id: EntityId;
  usuario_id: EntityId;
  slug: string;
  nome_restaurante: string;
  subtitulo: string;
  descricao_experiencia: string;
  endereco: string;
  horario_funcionamento: string;
  modelo_tema: ThemeModel;
  visual_model?: string;
  store_type: StoreType;
  cor_destaque: string;
  theme?: SiteThemeOverrides;
  modo_imagem: ImageMode;
  reviews_enabled?: number;
  reviewsEnabled?: boolean;
  giftWrapPrice?: number;
  paymentConfig?: StorePaymentConfig;
  recebimento?: StoreRecebimento;
  publicado: number;
  criado_em: string;
  atualizado_em: string;
  stats: MenuStats;
}

export interface FullMenu extends MenuSummary {
  categorias: MenuCategory[];
}

export interface StockPhotoOption {
  id: string;
  url: string;
  thumbUrl: string;
  provider: 'unsplash' | 'pexels' | 'acervo-local';
  author: string;
  alt: string;
}

export interface ThemeMeta {
  id: ThemeModel;
  name: string;
  subtitle: string;
  bg: string;
  card: string;
  accent: string;
  text: string;
  muted: string;
  fontDisplay: string;
  fontBody: string;
}

export const THEME_CATALOG: Record<ThemeModel, ThemeMeta> = {
  japones: {
    id: 'japones',
    name: 'Modelo 1 — Japonês',
    subtitle: 'Noise + Glassmorphism & Dourado · Playfair Display',
    bg: '#0f0f11',
    card: 'rgba(26, 26, 30, 0.72)',
    accent: '#d4af37',
    text: '#f5f5f4',
    muted: '#a1a1aa',
    fontDisplay: "'Playfair Display', Georgia, serif",
    fontBody: "'Inter', system-ui, sans-serif",
  },
  brasileiro: {
    id: 'brasileiro',
    name: 'Modelo 2 — Brasileiro',
    subtitle: 'Verde-Oliva Radial & Kraft · Lora & Nunito',
    bg: '#0b1f16',
    card: '#1c2a22',
    accent: '#facc15',
    text: '#f6f4ec',
    muted: '#c2ccc4',
    fontDisplay: "'Lora', Georgia, serif",
    fontBody: "'Nunito', system-ui, sans-serif",
  },
  arabe: {
    id: 'arabe',
    name: 'Modelo 3 — Árabe',
    subtitle: 'Areia Escura, Terracota & Arabescos · Cinzel',
    bg: '#1a1510',
    card: '#2e1f18',
    accent: '#d97736',
    text: '#f7efe5',
    muted: '#cbb8a6',
    fontDisplay: "'Cinzel', Georgia, serif",
    fontBody: "'Montserrat', system-ui, sans-serif",
  },
  neutro: {
    id: 'neutro',
    name: 'Modelo 4 — Neutro Clássico',
    subtitle: 'Off-White #faf9f6 & Sombra Suave · Cormorant Garamond',
    bg: '#faf9f6',
    card: '#ffffff',
    accent: '#1a1a1a',
    text: '#1a1a1a',
    muted: '#57534e',
    fontDisplay: "'Cormorant Garamond', Georgia, serif",
    fontBody: "'Inter', system-ui, sans-serif",
  },
  'bar-hamburgueria': {
    id: 'bar-hamburgueria',
    name: 'Modelo 5 — Bar & Hamburgueria',
    subtitle: 'Urbano Tijolo & Laranja Neon · Bebas Neue & Roboto',
    bg: '#0a0a0a',
    card: '#171717',
    accent: '#ff5a1f',
    text: '#fafafa',
    muted: '#a1a1aa',
    fontDisplay: "'Bebas Neue', 'Oswald', Impact, sans-serif",
    fontBody: "'Roboto', system-ui, sans-serif",
  },
};
