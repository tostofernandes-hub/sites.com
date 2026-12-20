/**
 * /client/lib/api.ts
 * Cliente HTTP tipado para comunicação com a API MenuForge.
 * O token Bearer permanece exclusivamente em memória de sessão (sem localStorage).
 */
import type { AuthUser, FullMenu, ImageMode, MenuCategory, MenuSummary, SiteThemeOverrides, StockPhotoOption, StoreRecebimento, StoreType, ThemeModel } from '../types.ts';

let authToken: string | null = null;

export function setSessionToken(token: string | null): void {
  authToken = token;
}

export function getSessionToken(): string | null {
  return authToken;
}

async function requestJson<T>(url: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (authToken) {
    headers.set('Authorization', `Bearer ${authToken}`);
  }
  if (!(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(url, { ...init, headers });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Erro HTTP ${res.status}`);
  }
  return data;
}

export const api = {
  getMe: () => requestJson<{ user: AuthUser; isDemo: boolean }>('/api/auth/me'),

  login: (email: string, senha: string) =>
    requestJson<{ user: AuthUser; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, senha }),
    }),

  register: (nome: string, email: string, senha: string) =>
    requestJson<{ user: AuthUser; token: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ nome, email, senha }),
    }),

  listMenus: (storeType?: StoreType) => {
    const query = storeType ? `?storeType=${encodeURIComponent(storeType)}` : '';
    return requestJson<{ menus: MenuSummary[] }>(`/api/menus${query}`);
  },

  getMenu: (id: number) => requestJson<{ menu: FullMenu }>(`/api/menus/${id}`),

  getPublicMenuBySlug: (slug: string) => requestJson<{ menu: FullMenu }>(`/api/public/menus/${slug}`),

  parseMenuText: (payload: { text?: string; file?: File | null; themeModel: ThemeModel; storeType?: StoreType }) => {
    const form = new FormData();
    form.append('themeModel', payload.themeModel);
    form.append('storeType', payload.storeType || 'food');
    if (payload.file) {
      form.append('file', payload.file);
    } else {
      form.append('text', payload.text || '');
    }
    return requestJson<{
      nome_restaurante_sugerido: string;
      subtitulo_sugerido: string;
      categorias: MenuCategory[];
    }>('/api/ai/parse-menu', {
      method: 'POST',
      body: form,
    });
  },

  parseBookingServices: (payload: { text: string; businessType: string }) =>
    requestJson<{
      servicos: Array<{
        nome: string;
        duracaoMin: number;
        preco: number;
        descricao: string;
      }>;
    }>('/api/ai/parse-booking-services', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  searchImages: (
    query: string,
    limit = 8,
    options?: { category?: string; exclude?: string[]; storeType?: StoreType }
  ) => {
    const params = new URLSearchParams({
      q: query,
      limit: String(limit),
    });
    if (options?.category) params.set('category', options.category);
    if (options?.storeType) params.set('storeType', options.storeType);
    if (options?.exclude && options.exclude.length > 0) {
      params.set('exclude', options.exclude.join(','));
    }
    return requestJson<{ photos: StockPhotoOption[] }>(`/api/images/search?${params.toString()}`);
  },

  uploadImage: (file: File) => {
    const form = new FormData();
    form.append('image', file);
    return requestJson<{ url: string; source: 'upload' }>('/api/images/upload', {
      method: 'POST',
      body: form,
    });
  },

  createMenu: (payload: {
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
  }) =>
    requestJson<{ menu: FullMenu }>('/api/menus', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateMenu: (
    id: number,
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
      recebimento: StoreRecebimento;
      publicado: boolean;
    }>
  ) =>
    requestJson<{ menu: FullMenu }>(`/api/menus/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  duplicateMenu: (id: number) =>
    requestJson<{ menu: FullMenu }>(`/api/menus/${id}/duplicate`, {
      method: 'POST',
    }),

  deleteMenu: (id: number) =>
    requestJson<{ deleted: boolean }>(`/api/menus/${id}`, {
      method: 'DELETE',
    }),

  addCategory: (
    menuId: number,
    payload: { nome: string; nome_traduzido?: string; icone?: string; descricao?: string }
  ) =>
    requestJson<{ menu: FullMenu }>(`/api/menus/${menuId}/categories`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  addItem: (
    catId: number,
    payload: {
      nome: string;
      descricao?: string;
      preco: number;
      imagem_url?: string;
      imagem_fonte?: 'none' | 'stock' | 'upload';
      mais_pedido?: boolean;
      especialidade?: boolean;
    }
  ) =>
    requestJson<{ menu: FullMenu }>(`/api/categories/${catId}/items`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateItem: (
    itemId: number,
    payload: Partial<{
      nome: string;
      descricao: string;
      preco: number;
      imagem_url: string;
      imagem_fonte: 'none' | 'stock' | 'upload';
      mais_pedido: boolean;
      especialidade: boolean;
    }>
  ) =>
    requestJson<{ menu: FullMenu }>(`/api/items/${itemId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  uploadItemImage: (itemId: number, file: File) => {
    const form = new FormData();
    form.append('image', file);
    return requestJson<{ menu: FullMenu; imageUrl: string }>(`/api/items/${itemId}/upload-image`, {
      method: 'POST',
      body: form,
    });
  },

  deleteItem: (itemId: number) =>
    requestJson<{ menu: FullMenu }>(`/api/items/${itemId}`, {
      method: 'DELETE',
    }),

  getQrCode: (menuId: number) =>
    requestJson<{ publicUrl: string; qrDataUrl: string }>(`/api/menus/${menuId}/qrcode`),
};
