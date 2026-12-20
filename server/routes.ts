/**
 * /server/routes.ts
 * Rotas REST da API MenuForge: autenticação, parsing com Gemini, busca/upload de imagens,
 * CRUD de cardápios/categorias/itens, geração de QR Code e download em PDF.
 */
import fs from 'fs';
import path from 'path';
import express, { type Request, type Response } from 'express';
import JSZip from 'jszip';
import multer from 'multer';
import QRCode from 'qrcode';
import { fileURLToPath } from 'url';
import {
  db,
  createFullMenu,
  duplicateMenu,
  generateUniqueSlug,
  getFullMenuById,
  getFullMenuBySlug,
  listMenusForUser,
  type ImageMode,
  type ImageSource,
  type ThemeModel,
} from './db.ts';
import {
  hashPassword,
  resolveUserMiddleware,
  signToken,
  verifyPassword,
  type AuthenticatedRequest,
} from './auth.ts';
import { parseBookingServicesWithGemini, parseMenuTextWithGemini } from './gemini.ts';
import {
  searchStockPhotos,
  UPLOADS_DIR,
  uploadImageMiddleware,
} from './images.ts';
import { buildMenuPdfBuffer } from './pdf.ts';
import { buildStoreThemeCss, MENUS_DIR, renderMenuToHtml, TEMPLATES_DIR, writePublishedMenuSnapshot } from './renderer.ts';
import { buildSelfHostZip } from './staticExport.ts';
import { getStoreConfig, resolveStoreType, resolveStoreVisualModel, type StoreType } from '../shared/storeTypes.ts';
import { sanitizeThemeOverrides } from '../shared/themeColors.ts';
import type { FullMenu, SiteThemeOverrides } from '../client/types.ts';

const __routesFilename = fileURLToPath(import.meta.url);
const __routesDirname = path.dirname(__routesFilename);
const ROOT_DIR = path.resolve(__routesDirname, '..');
const STOCK_ASSETS_DIR = path.resolve(ROOT_DIR, 'src', 'assets', 'images');

const textFileUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
});

export function createApiRouter(): express.Router {
  const router = express.Router();

  // --- AUTENTICAÇÃO ---
  router.post('/auth/register', (req: Request, res: Response) => {
    const { nome, email, senha } = req.body as { nome?: string; email?: string; senha?: string };
    if (!nome?.trim() || !email?.trim() || !senha || senha.length < 6) {
      res.status(400).json({ error: 'Informe nome, e-mail válido e senha com ao menos 6 caracteres.' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = db.prepare('SELECT id FROM usuarios WHERE email = ?').get(normalizedEmail);
    if (existing) {
      res.status(409).json({ error: 'Já existe uma conta cadastrada com este e-mail.' });
      return;
    }

    const senhaHash = hashPassword(senha);
    const result = db
      .prepare('INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)')
      .run(nome.trim(), normalizedEmail, senhaHash);

    const user = { id: Number(result.lastInsertRowid), nome: nome.trim(), email: normalizedEmail };
    const token = signToken(user);
    res.status(201).json({ user, token });
  });

  router.post('/auth/login', (req: Request, res: Response) => {
    const { email, senha } = req.body as { email?: string; senha?: string };
    if (!email?.trim() || !senha) {
      res.status(400).json({ error: 'E-mail e senha são obrigatórios.' });
      return;
    }

    const row = db
      .prepare('SELECT id, nome, email, senha_hash FROM usuarios WHERE email = ?')
      .get(email.trim().toLowerCase()) as
      | { id: number; nome: string; email: string; senha_hash: string }
      | undefined;

    if (!row || !verifyPassword(senha, row.senha_hash)) {
      res.status(401).json({ error: 'Credenciais inválidas.' });
      return;
    }

    const user = { id: row.id, nome: row.nome, email: row.email };
    const token = signToken(user);
    res.json({ user, token });
  });

  router.get('/auth/me', resolveUserMiddleware, (req: AuthenticatedRequest, res: Response) => {
    res.json({ user: req.user, isDemo: req.user?.email === 'chef@imaiizakaya.com.br' });
  });

  // --- PARSER DE IA (GEMINI - SOMENTE TEXTO) ---
  router.post(
    '/ai/parse-menu',
    resolveUserMiddleware,
    textFileUpload.single('file'),
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        let rawText = typeof req.body?.text === 'string' ? req.body.text : '';
        if (req.file) {
          const ext = path.extname(req.file.originalname).toLowerCase();
          if (ext !== '.txt' && ext !== '.csv') {
            res.status(400).json({ error: 'Envie apenas arquivos .txt ou .csv.' });
            return;
          }
          rawText = req.file.buffer.toString('utf-8');
        }

        const themeModel = (req.body?.themeModel as ThemeModel) || 'japones';
        const storeType = resolveStoreType(req.body?.storeType);
        if (!rawText.trim()) {
          res.status(400).json({
            error:
              storeType === 'food'
                ? 'Cole o texto do cardápio ou envie um arquivo .txt/.csv.'
                : 'Cole a lista de produtos ou envie um arquivo .txt/.csv.',
          });
          return;
        }

        const structured = await parseMenuTextWithGemini(rawText, themeModel, storeType);
        res.json(structured);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erro ao analisar os dados com IA.';
        res.status(500).json({ error: message });
      }
    }
  );

  // --- PARSER DE IA PARA SERVIÇOS DE AGENDAMENTO ---
  router.post(
    '/ai/parse-booking-services',
    resolveUserMiddleware,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const rawText = typeof req.body?.text === 'string' ? req.body.text : '';
        const businessType = typeof req.body?.businessType === 'string' ? req.body.businessType : 'barbearia';
        if (!rawText.trim()) {
          res.status(400).json({ error: 'Cole o texto com os serviços para importar.' });
          return;
        }
        const parsed = await parseBookingServicesWithGemini(rawText, businessType);
        res.json(parsed);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erro ao analisar os serviços com IA.';
        res.status(500).json({ error: message });
      }
    }
  );

  // --- IMAGENS: BUSCA EM BANCO DE IMAGENS E UPLOAD PRÓPRIO (NUNCA GERA POR IA) ---
  router.get('/images/search', resolveUserMiddleware, async (req: AuthenticatedRequest, res: Response) => {
    const query = String(req.query.q || '').trim();
    const category = String(req.query.category || '').trim();
    const storeType = resolveStoreType(req.query.storeType);
    const excludeRaw = String(req.query.exclude || '').trim();
    const exclude = excludeRaw
      ? excludeRaw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
    const limit = Math.max(1, Math.min(12, Number(req.query.limit) || 8));
    const photos = await searchStockPhotos(query, { category, exclude, limit, storeType });
    res.json({ photos });
  });

  const runSingleImageUpload = (req: Request, res: Response): Promise<void> =>
    new Promise((resolve, reject) => {
      uploadImageMiddleware.single('image')(req, res, (err: unknown) => {
        if (!err) {
          resolve();
          return;
        }
        if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
          reject(new Error('A imagem deve ter no máximo 2 MB.'));
          return;
        }
        reject(err instanceof Error ? err : new Error('Erro ao enviar imagem.'));
      });
    });

  router.post(
    '/images/upload',
    resolveUserMiddleware,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        await runSingleImageUpload(req, res);
      } catch (err) {
        res.status(400).json({ error: err instanceof Error ? err.message : 'Erro no upload.' });
        return;
      }
      if (!req.file) {
        res.status(400).json({ error: 'Nenhuma imagem enviada.' });
        return;
      }
      res.status(201).json({
        url: `/uploads/${req.file.filename}`,
        source: 'upload' as ImageSource,
      });
    }
  );

  // --- CRUD DE CARDÁPIOS / LOJAS ---
  router.get('/menus', resolveUserMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const storeTypeParam = req.query.storeType ? resolveStoreType(req.query.storeType) : undefined;
    const menus = listMenusForUser(req.user!.id, storeTypeParam);
    res.json({ menus });
  });

  router.get('/menus/:id', resolveUserMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const id = Number(req.params.id);
    const menu = getFullMenuById(id);
    if (!menu || menu.usuario_id !== req.user!.id) {
      res.status(404).json({ error: 'Cardápio não encontrado.' });
      return;
    }
    res.json({ menu });
  });

  router.get('/public/menus/:slug', (req: Request, res: Response) => {
    const menu = getFullMenuBySlug(String(req.params.slug || ''));
    if (!menu || !menu.publicado) {
      res.status(404).json({ error: 'Cardápio não encontrado.' });
      return;
    }
    res.json({ menu });
  });

  router.post('/menus', resolveUserMiddleware, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const body = req.body as {
        store_type?: StoreType;
        nome_restaurante?: string;
        subtitulo?: string;
        descricao_experiencia?: string;
        endereco?: string;
        horario_funcionamento?: string;
        modelo_tema?: ThemeModel;
        visual_model?: string;
        cor_destaque?: string;
        theme?: SiteThemeOverrides;
        modo_imagem?: ImageMode;
        reviewsEnabled?: boolean;
        publicado?: boolean;
        categorias?: Array<{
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
      };

      const storeType = resolveStoreType(body.store_type);

      if (!body.nome_restaurante?.trim() || !Array.isArray(body.categorias) || body.categorias.length === 0) {
        res.status(400).json({
          error:
            storeType === 'food'
              ? 'Informe o nome do restaurante e ao menos uma categoria.'
              : 'Informe o nome da loja e ao menos uma categoria.',
        });
        return;
      }

      const modoImagem: ImageMode =
        body.modo_imagem === 'none' || body.modo_imagem === 'pick' ? body.modo_imagem : 'all';

      // Aplica a regra do modo de imagem selecionado (com deduplicação entre itens)
      const usedUrls: string[] = [];
      for (const cat of body.categorias) {
        for (const item of cat.itens || []) {
          if (modoImagem !== 'none' && item.imagem_url) {
            usedUrls.push(item.imagem_url);
          }
        }
      }

      const storeCfg = getStoreConfig(storeType);
      const processedCategories = [];
      for (const cat of body.categorias) {
        const items = [];
        for (const item of cat.itens || []) {
          if (modoImagem === 'none') {
            items.push({ ...item, imagem_url: '', imagem_fonte: 'none' as ImageSource });
            continue;
          }
          if (modoImagem === 'all' && !item.imagem_url) {
            const found = await searchStockPhotos(item.nome, {
              category: cat.nome,
              exclude: usedUrls,
              limit: 8,
              storeType,
            });
            const picked =
              storeType === 'petshop'
                ? found.find((p) => !usedUrls.includes(p.url))
                : found.find((p) => !usedUrls.includes(p.url)) || found[0];
            if (picked?.url) {
              usedUrls.push(picked.url);
            }
            items.push({
              ...item,
              imagem_url: picked?.url || '',
              imagem_fonte: (picked?.url ? 'stock' : 'none') as ImageSource,
            });
            continue;
          }
          items.push({
            ...item,
            imagem_url: item.imagem_url || '',
            imagem_fonte: item.imagem_url ? (item.imagem_fonte || 'stock') : ('none' as ImageSource),
          });
        }
        processedCategories.push({
          ...cat,
          nome_traduzido: storeCfg.isStore ? '' : cat.nome_traduzido,
          icone: storeCfg.isStore ? storeCfg.categoryIconKey : cat.icone,
          itens: items,
        });
      }

      const storeVisual = storeType !== 'food' ? resolveStoreVisualModel(storeType, body.visual_model) : null;
      const sanitizedTheme = sanitizeThemeOverrides(body.theme);

      const created = createFullMenu({
        usuario_id: req.user!.id,
        store_type: storeType,
        visual_model: storeVisual ? storeVisual.id : '',
        nome_restaurante: body.nome_restaurante,
        subtitulo: body.subtitulo,
        descricao_experiencia: body.descricao_experiencia,
        endereco: body.endereco,
        horario_funcionamento: body.horario_funcionamento,
        modelo_tema: storeVisual ? storeVisual.baseTheme : (body.modelo_tema || 'japones'),
        cor_destaque: sanitizedTheme?.accent || (storeVisual ? storeVisual.accent : (body.cor_destaque || '#2563eb')),
        theme: sanitizedTheme,
        modo_imagem: modoImagem,
        reviewsEnabled: body.reviewsEnabled !== false,
        publicado: body.publicado !== false,
        categorias: processedCategories,
      });

      writePublishedMenuSnapshot(created);
      res.status(201).json({ menu: created });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao criar cardápio.';
      res.status(500).json({ error: msg });
    }
  });

  router.put('/menus/:id', resolveUserMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const id = Number(req.params.id);
    const existing = getFullMenuById(id);
    if (!existing || existing.usuario_id !== req.user!.id) {
      res.status(404).json({ error: 'Cardápio não encontrado.' });
      return;
    }

    const body = req.body as Partial<{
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
      publicado: boolean;
    }>;

    const newName = body.nome_restaurante?.trim() || existing.nome_restaurante;
    const isRepublishOrAlreadyPublished = Boolean(existing.publicado);
    const newSlug =
      !isRepublishOrAlreadyPublished && newName !== existing.nome_restaurante
        ? generateUniqueSlug(newName, existing.id)
        : existing.slug;
    const storeType = resolveStoreType(existing.store_type);
    const storeVisual =
      storeType !== 'food'
        ? resolveStoreVisualModel(storeType, body.visual_model ?? existing.visual_model)
        : null;
    const resolvedTheme =
      body.theme !== undefined
        ? sanitizeThemeOverrides(body.theme)
        : sanitizeThemeOverrides(existing.theme);

    db.prepare(`
      UPDATE cardapios
      SET slug = ?, nome_restaurante = ?, subtitulo = ?, descricao_experiencia = ?,
          endereco = ?, horario_funcionamento = ?, modelo_tema = ?, visual_model = ?, cor_destaque = ?,
          theme_json = ?, modo_imagem = ?, reviews_enabled = ?, publicado = ?, atualizado_em = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      newSlug,
      newName,
      body.subtitulo ?? existing.subtitulo,
      body.descricao_experiencia ?? existing.descricao_experiencia,
      body.endereco ?? existing.endereco,
      body.horario_funcionamento ?? existing.horario_funcionamento,
      storeVisual ? storeVisual.baseTheme : (body.modelo_tema ?? existing.modelo_tema),
      storeVisual ? storeVisual.id : '',
      resolvedTheme?.accent || (storeVisual ? storeVisual.accent : (body.cor_destaque ?? existing.cor_destaque)),
      resolvedTheme ? JSON.stringify(resolvedTheme) : '',
      body.modo_imagem ?? existing.modo_imagem,
      body.reviewsEnabled === undefined
        ? (existing.reviewsEnabled === false ? 0 : 1)
        : body.reviewsEnabled
          ? 1
          : 0,
      body.publicado === undefined ? existing.publicado : body.publicado ? 1 : 0,
      existing.id
    );

    const updated = getFullMenuById(existing.id)!;
    writePublishedMenuSnapshot(updated);
    res.json({ menu: updated });
  });

  router.post('/menus/:id/duplicate', resolveUserMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const id = Number(req.params.id);
    const duplicated = duplicateMenu(id, req.user!.id);
    if (!duplicated) {
      res.status(404).json({ error: 'Cardápio não encontrado.' });
      return;
    }
    writePublishedMenuSnapshot(duplicated);
    res.status(201).json({ menu: duplicated });
  });

  router.delete('/menus/:id', resolveUserMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const id = Number(req.params.id);
    const existing = getFullMenuById(id);
    if (!existing || existing.usuario_id !== req.user!.id) {
      res.status(404).json({ error: 'Cardápio não encontrado.' });
      return;
    }
    db.prepare('DELETE FROM cardapios WHERE id = ?').run(id);
    const safeSlug = existing.slug.replace(/[^a-z0-9-]/gi, '');
    const snapPath = path.resolve(MENUS_DIR, `${safeSlug}.html`);
    if (snapPath.startsWith(MENUS_DIR + path.sep) && fs.existsSync(snapPath)) {
      fs.unlinkSync(snapPath);
    }
    res.json({ deleted: true });
  });

  // --- GESTÃO DE CATEGORIAS E ITENS (INCLUSIVE TROCA DE IMAGEM PÓS-PUBLICAÇÃO) ---
  router.post('/menus/:id/categories', resolveUserMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const menuId = Number(req.params.id);
    const menu = getFullMenuById(menuId);
    if (!menu || menu.usuario_id !== req.user!.id) {
      res.status(404).json({ error: 'Cardápio não encontrado.' });
      return;
    }
    const { nome, nome_traduzido, icone, descricao } = req.body as {
      nome?: string;
      nome_traduzido?: string;
      icone?: string;
      descricao?: string;
    };
    if (!nome?.trim()) {
      res.status(400).json({ error: 'Nome da categoria é obrigatório.' });
      return;
    }
    const order = menu.categorias.length;
    const storeCfg = getStoreConfig(menu.store_type);
    db.prepare(
      'INSERT INTO categorias (cardapio_id, nome, nome_traduzido, icone, descricao, ordem) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(
      menuId,
      nome.trim(),
      storeCfg.isStore ? '' : (nome_traduzido ?? '').trim(),
      storeCfg.isStore ? storeCfg.categoryIconKey : icone || 'utensils',
      (descricao ?? '').trim(),
      order
    );

    const updated = getFullMenuById(menuId)!;
    writePublishedMenuSnapshot(updated);
    res.status(201).json({ menu: updated });
  });

  router.post('/categories/:catId/items', resolveUserMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const catId = Number(req.params.catId);
    const cat = db
      .prepare(
        'SELECT c.id, c.cardapio_id, m.usuario_id FROM categorias c JOIN cardapios m ON m.id = c.cardapio_id WHERE c.id = ?'
      )
      .get(catId) as { id: number; cardapio_id: number; usuario_id: number } | undefined;

    if (!cat || cat.usuario_id !== req.user!.id) {
      res.status(404).json({ error: 'Categoria não encontrada.' });
      return;
    }

    const { nome, descricao, preco, imagem_url, imagem_fonte, mais_pedido, especialidade } = req.body as {
      nome?: string;
      descricao?: string;
      preco?: number;
      imagem_url?: string;
      imagem_fonte?: ImageSource;
      mais_pedido?: boolean;
      especialidade?: boolean;
    };
    if (!nome?.trim()) {
      res.status(400).json({ error: 'Nome do prato é obrigatório.' });
      return;
    }

    const countRow = db.prepare('SELECT COUNT(*) as total FROM itens WHERE categoria_id = ?').get(catId) as {
      total: number;
    };
    const imgUrl = (imagem_url ?? '').trim();
    const fonte: ImageSource = imgUrl ? imagem_fonte || 'stock' : 'none';

    db.prepare(
      `INSERT INTO itens (categoria_id, nome, descricao, preco, imagem_url, imagem_fonte, mais_pedido, especialidade, ordem)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      catId,
      nome.trim(),
      (descricao ?? '').trim(),
      Number(preco) || 0,
      imgUrl,
      fonte,
      mais_pedido ? 1 : 0,
      especialidade ? 1 : 0,
      countRow.total
    );

    // Se um item recebeu foto em um cardápio que era "Sem imagens", habilita exibição mista (pick)
    if (imgUrl) {
      db.prepare("UPDATE cardapios SET modo_imagem = CASE WHEN modo_imagem = 'none' THEN 'pick' ELSE modo_imagem END, atualizado_em = CURRENT_TIMESTAMP WHERE id = ?").run(
        cat.cardapio_id
      );
    }

    const updated = getFullMenuById(cat.cardapio_id)!;
    writePublishedMenuSnapshot(updated);
    res.status(201).json({ menu: updated });
  });

  router.patch('/items/:itemId', resolveUserMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const itemId = Number(req.params.itemId);
    const row = db
      .prepare(
        `SELECT i.*, c.cardapio_id, m.usuario_id
         FROM itens i
         JOIN categorias c ON c.id = i.categoria_id
         JOIN cardapios m ON m.id = c.cardapio_id
         WHERE i.id = ?`
      )
      .get(itemId) as (Record<string, unknown> & { cardapio_id: number; usuario_id: number }) | undefined;

    if (!row || row.usuario_id !== req.user!.id) {
      res.status(404).json({ error: 'Item não encontrado.' });
      return;
    }

    const body = req.body as Partial<{
      nome: string;
      descricao: string;
      preco: number;
      imagem_url: string;
      imagem_fonte: ImageSource;
      mais_pedido: boolean;
      especialidade: boolean;
    }>;

    const nextImgUrl = body.imagem_url !== undefined ? body.imagem_url.trim() : String(row.imagem_url || '');
    const nextFonte: ImageSource =
      body.imagem_url !== undefined
        ? nextImgUrl
          ? body.imagem_fonte || (nextImgUrl.startsWith('/uploads/') ? 'upload' : 'stock')
          : 'none'
        : (row.imagem_fonte as ImageSource);

    db.prepare(`
      UPDATE itens
      SET nome = ?, descricao = ?, preco = ?, imagem_url = ?, imagem_fonte = ?, mais_pedido = ?, especialidade = ?
      WHERE id = ?
    `).run(
      body.nome?.trim() ?? row.nome,
      body.descricao ?? row.descricao,
      body.preco !== undefined ? Number(body.preco) || 0 : row.preco,
      nextImgUrl,
      nextFonte,
      body.mais_pedido !== undefined ? (body.mais_pedido ? 1 : 0) : row.mais_pedido,
      body.especialidade !== undefined ? (body.especialidade ? 1 : 0) : row.especialidade,
      itemId
    );

    // Se o dono adicionou foto a um item específico num cardápio antes "Sem imagens", libera exibição de imagens
    if (nextImgUrl) {
      db.prepare("UPDATE cardapios SET modo_imagem = CASE WHEN modo_imagem = 'none' THEN 'pick' ELSE modo_imagem END, atualizado_em = CURRENT_TIMESTAMP WHERE id = ?").run(
        row.cardapio_id
      );
    } else {
      db.prepare('UPDATE cardapios SET atualizado_em = CURRENT_TIMESTAMP WHERE id = ?').run(row.cardapio_id);
    }

    const updated = getFullMenuById(row.cardapio_id)!;
    writePublishedMenuSnapshot(updated);
    res.json({ menu: updated });
  });

  router.post(
    '/items/:itemId/upload-image',
    resolveUserMiddleware,
    async (req: AuthenticatedRequest, res: Response) => {
      const itemId = Number(req.params.itemId);
      const row = db
        .prepare(
          `SELECT i.id, c.cardapio_id, m.usuario_id
           FROM itens i
           JOIN categorias c ON c.id = i.categoria_id
           JOIN cardapios m ON m.id = c.cardapio_id
           WHERE i.id = ?`
        )
        .get(itemId) as { id: number; cardapio_id: number; usuario_id: number } | undefined;

      if (!row || row.usuario_id !== req.user!.id) {
        res.status(404).json({ error: 'Item não encontrado.' });
        return;
      }

      try {
        await runSingleImageUpload(req, res);
      } catch (err) {
        res.status(400).json({ error: err instanceof Error ? err.message : 'Erro no upload.' });
        return;
      }

      if (!req.file) {
        res.status(400).json({ error: 'Arquivo de imagem obrigatório.' });
        return;
      }

      const imageUrl = `/uploads/${req.file.filename}`;
      db.prepare("UPDATE itens SET imagem_url = ?, imagem_fonte = 'upload' WHERE id = ?").run(imageUrl, itemId);
      db.prepare("UPDATE cardapios SET modo_imagem = CASE WHEN modo_imagem = 'none' THEN 'pick' ELSE modo_imagem END, atualizado_em = CURRENT_TIMESTAMP WHERE id = ?").run(
        row.cardapio_id
      );

      const updated = getFullMenuById(row.cardapio_id)!;
      writePublishedMenuSnapshot(updated);
      res.json({ menu: updated, imageUrl });
    }
  );

  router.delete('/items/:itemId', resolveUserMiddleware, (req: AuthenticatedRequest, res: Response) => {
    const itemId = Number(req.params.itemId);
    const row = db
      .prepare(
        `SELECT i.id, c.cardapio_id, m.usuario_id
         FROM itens i
         JOIN categorias c ON c.id = i.categoria_id
         JOIN cardapios m ON m.id = c.cardapio_id
         WHERE i.id = ?`
      )
      .get(itemId) as { id: number; cardapio_id: number; usuario_id: number } | undefined;

    if (!row || row.usuario_id !== req.user!.id) {
      res.status(404).json({ error: 'Item não encontrado.' });
      return;
    }

    db.prepare('DELETE FROM itens WHERE id = ?').run(itemId);
    const updated = getFullMenuById(row.cardapio_id)!;
    writePublishedMenuSnapshot(updated);
    res.json({ menu: updated });
  });

  // --- QR CODE & PDF ---
  router.get('/menus/:id/qrcode', resolveUserMiddleware, async (req: AuthenticatedRequest, res: Response) => {
    const id = Number(req.params.id);
    const menu = getFullMenuById(id);
    if (!menu || menu.usuario_id !== req.user!.id) {
      res.status(404).json({ error: 'Cardápio não encontrado.' });
      return;
    }
    const baseUrl = process.env.APP_URL && !process.env.APP_URL.includes('MY_APP_URL')
      ? process.env.APP_URL.replace(/\/$/, '')
      : `${req.protocol}://${req.get('host')}`;
    const publicUrl = `${baseUrl}/m/${menu.slug}`;
    const dataUrl = await QRCode.toDataURL(publicUrl, { width: 320, margin: 2 });
    res.json({ publicUrl, qrDataUrl: dataUrl });
  });

  router.get('/menus/:id/pdf', resolveUserMiddleware, async (req: AuthenticatedRequest, res: Response) => {
    const id = Number(req.params.id);
    const menu = getFullMenuById(id);
    if (!menu || menu.usuario_id !== req.user!.id) {
      res.status(404).json({ error: 'Registro não encontrado.' });
      return;
    }
    const pdfBuffer = await buildMenuPdfBuffer(menu);
    const suffix = menu.store_type === 'food' ? 'cardapio' : 'catalogo';
    const safeSlug = menu.slug.replace(/[^a-z0-9-]/gi, '') || 'sites';
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${safeSlug}-${suffix}.pdf"`);
    res.send(pdfBuffer);
  });

  // --- EXPORTAR CÓDIGO ZIP (HTML + CSS + ASSETS LOCAIS) ---
  router.get('/menus/:id/export-zip', resolveUserMiddleware, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const id = Number(req.params.id);
      const menu = getFullMenuById(id);
      if (!menu || menu.usuario_id !== req.user!.id) {
        res.status(404).json({ error: 'Registro não encontrado.' });
        return;
      }

      const zip = new JSZip();
      let html = renderMenuToHtml(menu);

      // Extrai CSS do tema para styles.css independente (incluindo overrides do modelo de loja)
      const themeCssName =
        menu.store_type !== 'food'
          ? resolveStoreVisualModel(menu.store_type, menu.visual_model)?.baseTheme || 'japones'
          : menu.modelo_tema;
      const cssPath = path.resolve(TEMPLATES_DIR, `${themeCssName}.css`);
      if (cssPath.startsWith(TEMPLATES_DIR + path.sep) && fs.existsSync(cssPath)) {
        const extraStoreCss = buildStoreThemeCss(menu);
        zip.file('styles.css', `${fs.readFileSync(cssPath, 'utf-8')}${extraStoreCss}`);
      }

      // Empacota imagens locais (/src/assets/images/... e /uploads/...) com confinamento de caminho
      const assetsFolder = zip.folder('assets');
      const assetMap = new Map<string, string>();
      for (const cat of menu.categorias) {
        for (const item of cat.itens) {
          const url = (item.imagem_url || '').trim();
          if (!url || assetMap.has(url)) continue;

          if (url.startsWith('/src/assets/images/')) {
            const safeBase = path.basename(url);
            const absPath = path.resolve(STOCK_ASSETS_DIR, safeBase);
            if (absPath.startsWith(STOCK_ASSETS_DIR + path.sep) && fs.existsSync(absPath)) {
              const relZipPath = `assets/${safeBase}`;
              assetsFolder?.file(safeBase, fs.readFileSync(absPath));
              assetMap.set(url, `./${relZipPath}`);
            }
          } else if (url.startsWith('/uploads/')) {
            const safeBase = path.basename(url);
            const absPath = path.resolve(UPLOADS_DIR, safeBase);
            if (absPath.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(absPath)) {
              const relZipPath = `assets/${safeBase}`;
              assetsFolder?.file(safeBase, fs.readFileSync(absPath));
              assetMap.set(url, `./${relZipPath}`);
            }
          }
        }
      }

      for (const [origUrl, localZipUrl] of assetMap.entries()) {
        html = html.split(origUrl).join(localZipUrl);
      }

      zip.file('index.html', html);
      zip.file(
        'README.txt',
        `${menu.nome_restaurante} — Exportado via sites.com\n\n` +
          `Arquivos incluídos:\n` +
          `- index.html: Página completa pronta para publicar em qualquer hospedagem estática.\n` +
          `- styles.css: Folha de estilo do tema "${menu.modelo_tema}".\n` +
          `- assets/: Imagens locais referenciadas no catálogo.\n`
      );

      const zipBuffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
      const safeSlug = menu.slug.replace(/[^a-z0-9-]/gi, '') || 'sites';
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="${safeSlug}-codigo.zip"`);
      res.send(zipBuffer);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao exportar pacote ZIP.';
      res.status(500).json({ error: msg });
    }
  });

  // --- EXPORTAÇÃO E SNAPSHOTS STATELESS (PARA REGISTROS PERSISTIDOS NO FIRESTORE) ---
  router.post('/export/qrcode', async (req: Request, res: Response) => {
    const slug = String((req.body as { slug?: string })?.slug || '').replace(/[^a-z0-9-]/gi, '');
    if (!slug) {
      res.status(400).json({ error: 'Slug inválido.' });
      return;
    }
    const baseUrl =
      process.env.APP_URL && !process.env.APP_URL.includes('MY_APP_URL')
        ? process.env.APP_URL.replace(/\/$/, '')
        : `${req.protocol}://${req.get('host')}`;
    const publicUrl = `${baseUrl}/m/${slug}`;
    const dataUrl = await QRCode.toDataURL(publicUrl, { width: 320, margin: 2 });
    res.json({ publicUrl, qrDataUrl: dataUrl });
  });

  router.post('/export/booking-qrcode', async (req: Request, res: Response) => {
    const slug = String((req.body as { slug?: string })?.slug || '').replace(/[^a-z0-9-]/gi, '');
    if (!slug) {
      res.status(400).json({ error: 'Slug inválido.' });
      return;
    }
    const baseUrl =
      process.env.APP_URL && !process.env.APP_URL.includes('MY_APP_URL')
        ? process.env.APP_URL.replace(/\/$/, '')
        : `${req.protocol}://${req.get('host')}`;
    const publicUrl = `${baseUrl}/a/${slug}`;
    const dataUrl = await QRCode.toDataURL(publicUrl, { width: 320, margin: 2 });
    res.json({ publicUrl, qrDataUrl: dataUrl });
  });

  router.post('/export/pdf', async (req: Request, res: Response) => {
    try {
      const menu = (req.body as { menu?: Parameters<typeof buildMenuPdfBuffer>[0] })?.menu;
      if (!menu || !menu.nome_restaurante || !Array.isArray(menu.categorias)) {
        res.status(400).json({ error: 'Dados inválidos para gerar PDF.' });
        return;
      }
      const pdfBuffer = await buildMenuPdfBuffer(menu);
      const suffix = menu.store_type === 'food' ? 'cardapio' : 'catalogo';
      const safeSlug = String(menu.slug || 'sites').replace(/[^a-z0-9-]/gi, '') || 'sites';
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${safeSlug}-${suffix}.pdf"`);
      res.send(pdfBuffer);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao gerar PDF.';
      res.status(500).json({ error: msg });
    }
  });

  router.post('/export/zip', async (req: Request, res: Response) => {
    try {
      const menu = (req.body as { menu?: Parameters<typeof renderMenuToHtml>[0] })?.menu;
      if (!menu || !menu.nome_restaurante || !Array.isArray(menu.categorias)) {
        res.status(400).json({ error: 'Dados inválidos para exportar ZIP.' });
        return;
      }
      const zip = new JSZip();
      let html = renderMenuToHtml(menu);

      const themeCssName =
        menu.store_type !== 'food'
          ? resolveStoreVisualModel(menu.store_type, menu.visual_model)?.baseTheme || 'japones'
          : menu.modelo_tema;
      const cssPath = path.resolve(TEMPLATES_DIR, `${themeCssName}.css`);
      if (cssPath.startsWith(TEMPLATES_DIR + path.sep) && fs.existsSync(cssPath)) {
        const extraStoreCss = buildStoreThemeCss(menu);
        zip.file('styles.css', `${fs.readFileSync(cssPath, 'utf-8')}${extraStoreCss}`);
      }

      const assetsFolder = zip.folder('assets');
      const assetMap = new Map<string, string>();
      for (const cat of menu.categorias) {
        for (const item of cat.itens || []) {
          const url = (item.imagem_url || '').trim();
          if (!url || assetMap.has(url)) continue;

          if (url.startsWith('/src/assets/images/')) {
            const safeBase = path.basename(url);
            const absPath = path.resolve(STOCK_ASSETS_DIR, safeBase);
            if (absPath.startsWith(STOCK_ASSETS_DIR + path.sep) && fs.existsSync(absPath)) {
              const relZipPath = `assets/${safeBase}`;
              assetsFolder?.file(safeBase, fs.readFileSync(absPath));
              assetMap.set(url, `./${relZipPath}`);
            }
          } else if (url.startsWith('/uploads/')) {
            const safeBase = path.basename(url);
            const absPath = path.resolve(UPLOADS_DIR, safeBase);
            if (absPath.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(absPath)) {
              const relZipPath = `assets/${safeBase}`;
              assetsFolder?.file(safeBase, fs.readFileSync(absPath));
              assetMap.set(url, `./${relZipPath}`);
            }
          }
        }
      }

      for (const [origUrl, localZipUrl] of assetMap.entries()) {
        html = html.split(origUrl).join(localZipUrl);
      }

      zip.file('index.html', html);
      zip.file(
        'README.txt',
        `${menu.nome_restaurante} — Exportado via sites.com\n\n` +
          `Arquivos incluídos:\n` +
          `- index.html: Página completa pronta para publicar em qualquer hospedagem estática.\n` +
          `- styles.css: Folha de estilo do tema "${menu.modelo_tema}".\n` +
          `- assets/: Imagens locais referenciadas no catálogo.\n`
      );

      const zipBuffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
      const safeSlug = String(menu.slug || 'sites').replace(/[^a-z0-9-]/gi, '') || 'sites';
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="${safeSlug}-codigo.zip"`);
      res.send(zipBuffer);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao exportar pacote ZIP.';
      res.status(500).json({ error: msg });
    }
  });

  router.post('/export/self-host-zip', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        menu?: FullMenu;
        thumbMap?: Record<string, string>;
        largeMap?: Record<string, string>;
      };
      if (!body?.menu || !body.menu.nome_restaurante || !Array.isArray(body.menu.categorias)) {
        res.status(400).json({ error: 'Dados inválidos para gerar o site estático.' });
        return;
      }
      const result = await buildSelfHostZip({
        menu: body.menu,
        thumbMap: body.thumbMap,
        largeMap: body.largeMap,
      });
      if (result.scanMatches.length > 0) {
        res.status(500).json({ error: 'A verificação de segurança bloqueou o pacote exportado.' });
        return;
      }
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="${result.fileName}"`);
      res.send(result.buffer);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao gerar pacote ZIP estático.';
      res.status(500).json({ error: msg });
    }
  });

  router.post('/snapshots/publish', (req: Request, res: Response) => {
    try {
      const menu = (req.body as { menu?: Parameters<typeof writePublishedMenuSnapshot>[0] })?.menu;
      if (!menu || !menu.slug || !menu.nome_restaurante || !Array.isArray(menu.categorias)) {
        res.status(400).json({ error: 'Payload inválido para snapshot.' });
        return;
      }
      writePublishedMenuSnapshot(menu);
      res.json({ ok: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao publicar snapshot.';
      res.status(500).json({ error: msg });
    }
  });

  router.delete('/snapshots/:slug', (req: Request, res: Response) => {
    const safeSlug = String(req.params.slug || '').replace(/[^a-z0-9-]/gi, '');
    if (safeSlug) {
      const snapPath = path.resolve(MENUS_DIR, `${safeSlug}.html`);
      if (snapPath.startsWith(MENUS_DIR + path.sep) && fs.existsSync(snapPath)) {
        fs.unlinkSync(snapPath);
      }
    }
    res.json({ deleted: true });
  });

  return router;
}

/**
 * Rotas públicas de entrega dos cardápios renderizados via Handlebars (/cardapio/:slug)
 * e arquivos estáticos (/uploads e /menus).
 */
export function registerPublicMenuRoutes(app: express.Express): void {
  app.use('/uploads', express.static(UPLOADS_DIR));

  app.get('/cardapio/:slug', (req: Request, res: Response) => {
    const slug = String(req.params.slug || '');
    const menu = getFullMenuBySlug(slug);
    if (menu && menu.publicado) {
      const html = renderMenuToHtml(menu);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(html);
      return;
    }
    if (!menu) {
      const safeSlug = slug.replace(/[^a-z0-9-]/gi, '');
      const snapPath = path.resolve(MENUS_DIR, `${safeSlug}.html`);
      if (safeSlug && snapPath.startsWith(MENUS_DIR + path.sep) && fs.existsSync(snapPath)) {
        res.sendFile(snapPath);
        return;
      }
    }
    res.status(404).send('<h1>Cardápio não encontrado</h1>');
  });

  app.get('/menus/:file', (req: Request, res: Response) => {
    const fileName = path.basename(String(req.params.file || ''));
    const targetPath = path.resolve(MENUS_DIR, fileName);
    if (!targetPath.startsWith(MENUS_DIR + path.sep) || !fs.existsSync(targetPath)) {
      res.status(404).send('Snapshot não encontrado.');
      return;
    }
    res.sendFile(targetPath);
  });
}
