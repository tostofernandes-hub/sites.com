/**
 * /server/db.ts
 * Inicialização do banco SQLite (better-sqlite3) e funções de acesso parametrizadas
 * para usuários, cardápios, categorias e itens.
 */
import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DB_PATH = path.join(ROOT_DIR, 'menuforge.sqlite');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

import type { StoreType } from '../shared/storeTypes.ts';
import { getStoreConfig, resolveStoreType, resolveStoreVisualModel } from '../shared/storeTypes.ts';
import { sanitizeThemeOverrides } from '../shared/themeColors.ts';
import type { SiteThemeOverrides } from '../client/types.ts';

export type { StoreType };
export type ThemeModel = 'japones' | 'brasileiro' | 'arabe' | 'neutro' | 'bar-hamburgueria';
export type ImageMode = 'all' | 'none' | 'pick';
export type ImageSource = 'none' | 'stock' | 'upload';

export interface UserRow {
  id: number;
  nome: string;
  email: string;
  senha_hash: string;
  criado_em: string;
}

export interface MenuRow {
  id: number;
  usuario_id: number;
  slug: string;
  nome_restaurante: string;
  subtitulo: string;
  descricao_experiencia: string;
  endereco: string;
  horario_funcionamento: string;
  modelo_tema: ThemeModel;
  store_type: StoreType;
  visual_model?: string;
  cor_destaque: string;
  theme_json?: string;
  theme?: SiteThemeOverrides;
  modo_imagem: ImageMode;
  reviews_enabled?: number;
  reviewsEnabled?: boolean;
  publicado: number;
  criado_em: string;
  atualizado_em: string;
}

export interface CategoryRow {
  id: number;
  cardapio_id: number;
  nome: string;
  nome_traduzido: string;
  icone: string;
  descricao: string;
  ordem: number;
}

export interface ItemRow {
  id: number;
  categoria_id: number;
  nome: string;
  descricao: string;
  preco: number;
  imagem_url: string;
  imagem_fonte: ImageSource;
  mais_pedido: number;
  especialidade: number;
  disponivel: number;
  ordem: number;
}

export interface FullCategory extends CategoryRow {
  itens: ItemRow[];
}

export interface FullMenu extends MenuRow {
  categorias: FullCategory[];
  stats: {
    total_itens: number;
    itens_com_imagem: number;
    itens_sem_imagem: number;
  };
}

// Abre conexão única com WAL para performance e integridade referencial
export const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Executa o script SQL de criação das tabelas
const schemaSql = fs.readFileSync(SCHEMA_PATH, 'utf-8');
db.exec(schemaSql);

// Migração idempotente caso o SQLite já exista em disco sem reviews_enabled ou store_type
const cardapioCols = db.prepare("PRAGMA table_info('cardapios')").all() as Array<{ name: string }>;
if (!cardapioCols.some((c) => c.name === 'reviews_enabled')) {
  db.exec('ALTER TABLE cardapios ADD COLUMN reviews_enabled INTEGER NOT NULL DEFAULT 1');
}
if (!cardapioCols.some((c) => c.name === 'store_type')) {
  db.exec("ALTER TABLE cardapios ADD COLUMN store_type TEXT NOT NULL DEFAULT 'food'");
}
if (!cardapioCols.some((c) => c.name === 'visual_model')) {
  db.exec("ALTER TABLE cardapios ADD COLUMN visual_model TEXT NOT NULL DEFAULT ''");
}
if (!cardapioCols.some((c) => c.name === 'theme_json')) {
  db.exec("ALTER TABLE cardapios ADD COLUMN theme_json TEXT NOT NULL DEFAULT ''");
}

function parseThemeJson(raw?: string): SiteThemeOverrides | undefined {
  if (!raw || !raw.trim()) return undefined;
  try {
    return sanitizeThemeOverrides(JSON.parse(raw));
  } catch {
    return undefined;
  }
}

/**
 * Gera um slug único e amigável para URL pública do cardápio
 */
export function generateUniqueSlug(baseName: string, excludeMenuId?: number): string {
  const normalized = baseName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'cardapio';

  let candidate = normalized;
  let counter = 2;
  while (true) {
    const existing = excludeMenuId
      ? (db.prepare('SELECT id FROM cardapios WHERE slug = ? AND id != ?').get(candidate, excludeMenuId) as { id: number } | undefined)
      : (db.prepare('SELECT id FROM cardapios WHERE slug = ?').get(candidate) as { id: number } | undefined);
    if (!existing) return candidate;
    candidate = `${normalized}-${counter}`;
    counter += 1;
  }
}

/**
 * Monta um objeto completo de cardápio com categorias, itens e estatísticas de imagem
 */
export function getFullMenuById(menuId: number): FullMenu | null {
  const menu = db.prepare('SELECT * FROM cardapios WHERE id = ?').get(menuId) as MenuRow | undefined;
  if (!menu) return null;
  return hydrateMenu(menu);
}

export function getFullMenuBySlug(slug: string): FullMenu | null {
  const menu = db.prepare('SELECT * FROM cardapios WHERE slug = ?').get(slug) as MenuRow | undefined;
  if (!menu) return null;
  return hydrateMenu(menu);
}

function hydrateMenu(menu: MenuRow): FullMenu {
  const categories = db
    .prepare('SELECT * FROM categorias WHERE cardapio_id = ? ORDER BY ordem ASC, id ASC')
    .all(menu.id) as CategoryRow[];

  const getItemsStmt = db.prepare('SELECT * FROM itens WHERE categoria_id = ? ORDER BY ordem ASC, id ASC');

  let totalItens = 0;
  let comImagem = 0;

  const storeType = resolveStoreType(menu.store_type);
  const storeCfg = getStoreConfig(storeType);
  const storeVisual = storeType !== 'food' ? resolveStoreVisualModel(storeType, menu.visual_model) : null;

  const fullCategories: FullCategory[] = categories.map((cat) => {
    const itens = getItemsStmt.all(cat.id) as ItemRow[];
    for (const item of itens) {
      totalItens += 1;
      if (item.imagem_url && item.imagem_url.trim().length > 0) {
        comImagem += 1;
      }
    }
    return {
      ...cat,
      nome_traduzido: storeCfg.isStore ? '' : cat.nome_traduzido,
      icone: storeCfg.isStore ? storeCfg.categoryIconKey : cat.icone,
      itens,
    };
  });

  return {
    ...menu,
    store_type: storeType,
    visual_model: storeVisual ? storeVisual.id : '',
    theme: parseThemeJson(menu.theme_json),
    reviewsEnabled: menu.reviews_enabled === undefined ? true : Boolean(menu.reviews_enabled),
    categorias: fullCategories,
    stats: {
      total_itens: totalItens,
      itens_com_imagem: comImagem,
      itens_sem_imagem: totalItens - comImagem,
    },
  };
}

/**
 * Lista todos os cardápios de um usuário com contagem de imagens
 */
export function listMenusForUser(
  userId: number,
  storeType?: StoreType
): Array<MenuRow & { stats: { total_itens: number; itens_com_imagem: number; itens_sem_imagem: number; total_categorias: number } }> {
  const menus = storeType
    ? (db
        .prepare('SELECT * FROM cardapios WHERE usuario_id = ? AND store_type = ? ORDER BY atualizado_em DESC, id DESC')
        .all(userId, storeType) as MenuRow[])
    : (db
        .prepare('SELECT * FROM cardapios WHERE usuario_id = ? ORDER BY atualizado_em DESC, id DESC')
        .all(userId) as MenuRow[]);

  const countStmt = db.prepare(`
    SELECT
      COUNT(i.id) AS total_itens,
      SUM(CASE WHEN i.imagem_url IS NOT NULL AND TRIM(i.imagem_url) != '' THEN 1 ELSE 0 END) AS itens_com_imagem,
      COUNT(DISTINCT c.id) AS total_categorias
    FROM categorias c
    LEFT JOIN itens i ON i.categoria_id = c.id
    WHERE c.cardapio_id = ?
  `);

  return menus.map((menu) => {
    const counts = countStmt.get(menu.id) as {
      total_itens: number | null;
      itens_com_imagem: number | null;
      total_categorias: number | null;
    };
    const total = counts.total_itens ?? 0;
    const withImg = counts.itens_com_imagem ?? 0;
    const resolvedType = resolveStoreType(menu.store_type);
    const storeVisual = resolvedType !== 'food' ? resolveStoreVisualModel(resolvedType, menu.visual_model) : null;
    return {
      ...menu,
      store_type: resolvedType,
      visual_model: storeVisual ? storeVisual.id : '',
      theme: parseThemeJson(menu.theme_json),
      reviewsEnabled: menu.reviews_enabled === undefined ? true : Boolean(menu.reviews_enabled),
      stats: {
        total_itens: total,
        itens_com_imagem: withImg,
        itens_sem_imagem: total - withImg,
        total_categorias: counts.total_categorias ?? 0,
      },
    };
  });
}

export interface CreateMenuPayload {
  usuario_id: number;
  nome_restaurante: string;
  subtitulo?: string;
  descricao_experiencia?: string;
  endereco?: string;
  horario_funcionamento?: string;
  modelo_tema: ThemeModel;
  store_type?: StoreType;
  visual_model?: string;
  cor_destaque?: string;
  theme?: SiteThemeOverrides;
  modo_imagem: ImageMode;
  reviewsEnabled?: boolean;
  publicado?: boolean;
  categorias: Array<{
    nome: string;
    nome_traduzido?: string;
    icone?: string;
    descricao?: string;
    itens: Array<{
      nome: string;
      descricao?: string;
      preco: number;
      imagem_url?: string;
      imagem_fonte?: ImageSource;
      mais_pedido?: boolean;
      especialidade?: boolean;
    }>;
  }>;
}

/**
 * Cria cardápio completo de forma transacional (cardápio + categorias + itens)
 */
export function createFullMenu(payload: CreateMenuPayload): FullMenu {
  const slug = generateUniqueSlug(payload.nome_restaurante);

  const insertMenu = db.prepare(`
    INSERT INTO cardapios (
      usuario_id, slug, nome_restaurante, subtitulo, descricao_experiencia,
      endereco, horario_funcionamento, modelo_tema, store_type, visual_model, cor_destaque, theme_json, modo_imagem, reviews_enabled, publicado
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertCategory = db.prepare(`
    INSERT INTO categorias (cardapio_id, nome, nome_traduzido, icone, descricao, ordem)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const insertItem = db.prepare(`
    INSERT INTO itens (
      categoria_id, nome, descricao, preco, imagem_url, imagem_fonte,
      mais_pedido, especialidade, disponivel, ordem
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
  `);

  const tx = db.transaction((data: CreateMenuPayload) => {
    const storeType = resolveStoreType(data.store_type);
    const storeCfg = getStoreConfig(storeType);
    const storeVisual = storeType !== 'food' ? resolveStoreVisualModel(storeType, data.visual_model) : null;
    const sanitizedTheme = sanitizeThemeOverrides(data.theme);
    const res = insertMenu.run(
      data.usuario_id,
      slug,
      data.nome_restaurante.trim(),
      (data.subtitulo ?? '').trim(),
      (data.descricao_experiencia ?? '').trim(),
      (data.endereco ?? '').trim(),
      (data.horario_funcionamento ?? '').trim(),
      storeVisual ? storeVisual.baseTheme : data.modelo_tema,
      storeType,
      storeVisual ? storeVisual.id : '',
      sanitizedTheme?.accent || (storeVisual ? storeVisual.accent : (data.cor_destaque ?? '#2563eb')),
      sanitizedTheme ? JSON.stringify(sanitizedTheme) : '',
      data.modo_imagem,
      data.reviewsEnabled === false ? 0 : 1,
      data.publicado === false ? 0 : 1
    );

    const menuId = Number(res.lastInsertRowid);

    data.categorias.forEach((cat, catIdx) => {
      const catRes = insertCategory.run(
        menuId,
        cat.nome.trim(),
        storeCfg.isStore ? '' : (cat.nome_traduzido ?? '').trim(),
        storeCfg.isStore ? storeCfg.categoryIconKey : (cat.icone ?? 'utensils').trim(),
        (cat.descricao ?? '').trim(),
        catIdx
      );
      const catId = Number(catRes.lastInsertRowid);

      cat.itens.forEach((item, itemIdx) => {
        const imgUrl = (item.imagem_url ?? '').trim();
        const imgFonte: ImageSource = imgUrl
          ? (item.imagem_fonte ?? (imgUrl.startsWith('/uploads/') ? 'upload' : 'stock'))
          : 'none';
        insertItem.run(
          catId,
          item.nome.trim(),
          (item.descricao ?? '').trim(),
          Number.isFinite(Number(item.preco)) ? Number(item.preco) : 0,
          imgUrl,
          imgFonte,
          item.mais_pedido ? 1 : 0,
          item.especialidade ? 1 : 0,
          itemIdx
        );
      });
    });

    return menuId;
  });

  const newMenuId = tx(payload);
  return getFullMenuById(newMenuId)!;
}

/**
 * Duplica um cardápio inteiro com suas categorias e itens
 */
export function duplicateMenu(menuId: number, userId: number): FullMenu | null {
  const original = getFullMenuById(menuId);
  if (!original || original.usuario_id !== userId) return null;

  return createFullMenu({
    usuario_id: userId,
    nome_restaurante: `${original.nome_restaurante} (Cópia)`,
    subtitulo: original.subtitulo,
    descricao_experiencia: original.descricao_experiencia,
    endereco: original.endereco,
    horario_funcionamento: original.horario_funcionamento,
    modelo_tema: original.modelo_tema,
    store_type: original.store_type,
    visual_model: original.visual_model,
    cor_destaque: original.cor_destaque,
    theme: original.theme,
    modo_imagem: original.modo_imagem,
    reviewsEnabled: original.reviewsEnabled !== false,
    publicado: false,
    categorias: original.categorias.map((c) => ({
      nome: c.nome,
      nome_traduzido: c.nome_traduzido,
      icone: c.icone,
      descricao: c.descricao,
      itens: c.itens.map((i) => ({
        nome: i.nome,
        descricao: i.descricao,
        preco: i.preco,
        imagem_url: i.imagem_url,
        imagem_fonte: i.imagem_fonte,
        mais_pedido: Boolean(i.mais_pedido),
        especialidade: Boolean(i.especialidade),
      })),
    })),
  });
}
