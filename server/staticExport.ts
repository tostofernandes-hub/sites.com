/**
 * /server/staticExport.ts
 * Gera o pacote ZIP estático offline a partir do MESMO renderizador React (MenuPreviewRenderer)
 * e do MESMO CSS (src/index.css) compilados em dist-export/, com fontes .woff2 locais,
 * imagens locais em /img, zero dependências externas e sanitização estrita de dados privados.
 */
import fs from 'fs';
import path from 'path';
import JSZip from 'jszip';
import { fileURLToPath } from 'url';
import {
  formatStockPhotoUrl,
  getFsPhotoItemId,
  isFsPhotoRef,
  sanitizePhotoDocId,
} from '../shared/imageUrls.ts';
import { resolveStoreType, resolveStoreVisualModel } from '../shared/storeTypes.ts';
import { sanitizeThemeOverrides } from '../shared/themeColors.ts';
import {
  THEME_CATALOG,
  type ClothingSize,
  type FullMenu,
  type MenuCategory,
  type MenuItem,
  type PetTarget,
  type ThemeModel,
} from '../client/types.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_EXPORT_DIR = path.resolve(ROOT_DIR, 'dist-export');
const EXPORT_FONTS_DIR = path.resolve(__dirname, 'export-fonts');
const STOCK_ASSETS_DIR = path.resolve(ROOT_DIR, 'src', 'assets', 'images');
const UPLOADS_DIR = path.resolve(ROOT_DIR, 'uploads');

const HERO_TEXTURE_BY_THEME: Record<ThemeModel, string> = {
  japones: '/src/assets/images/hero_texture_slate_1797042164488.jpg',
  brasileiro: '/src/assets/images/hero_texture_wood_1797042165682.jpg',
  arabe: '/src/assets/images/hero_texture_terracotta_1797042165590.jpg',
  neutro: '/src/assets/images/hero_texture_travertine_1797042166256.jpg',
  'bar-hamburgueria': '/src/assets/images/hero_texture_concrete_1797042166987.jpg',
};

interface FontManifestEntry {
  file: string;
  subset: string;
  css: string;
}

type FontManifest = Record<string, FontManifestEntry[]>;

export interface SelfHostZipInput {
  menu: FullMenu;
  thumbMap?: Record<string, string>;
  largeMap?: Record<string, string>;
}

export interface SelfHostZipResult {
  buffer: Buffer;
  fileName: string;
  scanMatches: string[];
}

function stripEmailsFromText(value: string): string {
  return value.replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '').trim();
}

function sanitizeString(value: unknown): string {
  if (typeof value !== 'string') return '';
  return stripEmailsFromText(value);
}

function sanitizeStringArray(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const cleaned = value
    .map((v) => sanitizeString(v))
    .filter((v) => v.length > 0);
  return cleaned.length > 0 ? cleaned : undefined;
}

function sanitizeItemForPublicExport(item: MenuItem): MenuItem {
  const safe: MenuItem = {
    id: item.id !== undefined ? String(item.id) : undefined,
    nome: sanitizeString(item.nome),
    descricao: sanitizeString(item.descricao),
    preco: Number.isFinite(Number(item.preco)) ? Number(item.preco) : 0,
    imagem_url: typeof item.imagem_url === 'string' ? item.imagem_url.trim() : '',
    imagem_fonte: item.imagem_fonte === 'upload' || item.imagem_fonte === 'stock' ? item.imagem_fonte : 'none',
    mais_pedido: Boolean(item.mais_pedido),
    especialidade: Boolean(item.especialidade),
    ordem: Number.isFinite(Number(item.ordem)) ? Number(item.ordem) : 0,
  };

  if (item.para === 'caes' || item.para === 'gatos' || item.para === 'aves' || item.para === 'peixes') {
    safe.para = item.para as PetTarget;
  }
  if (typeof item.porte_peso === 'string' && item.porte_peso.trim()) {
    safe.porte_peso = sanitizeString(item.porte_peso);
  }
  const validSizes = new Set<ClothingSize>(['PP', 'P', 'M', 'G', 'GG']);
  const tamanhos = sanitizeStringArray(item.tamanhos)?.filter((s): s is ClothingSize =>
    validSizes.has(s as ClothingSize)
  );
  if (tamanhos && tamanhos.length > 0) safe.tamanhos = tamanhos;
  const cores = sanitizeStringArray(item.cores);
  if (cores) safe.cores = cores;
  if (typeof item.material === 'string' && item.material.trim()) {
    safe.material = sanitizeString(item.material);
  }
  if (typeof item.embalagem_presente_preco === 'number' && Number.isFinite(item.embalagem_presente_preco)) {
    safe.embalagem_presente_preco = item.embalagem_presente_preco;
  }
  if (typeof item.volume === 'string' && item.volume.trim()) {
    safe.volume = sanitizeString(item.volume);
  }
  if (typeof item.tipo_pele === 'string' && item.tipo_pele.trim()) {
    safe.tipo_pele = sanitizeString(item.tipo_pele);
  }
  if (typeof item.tom === 'string' && item.tom.trim()) {
    safe.tom = sanitizeString(item.tom);
  }
  if (item.vegetariano === true) safe.vegetariano = true;
  if (item.picante === true) safe.picante = true;
  if (item.sem_gluten === true) safe.sem_gluten = true;
  if (item.alcoolico === true) safe.alcoolico = true;
  if (typeof item.serve_pessoas === 'number' && Number.isFinite(item.serve_pessoas)) {
    safe.serve_pessoas = item.serve_pessoas;
  }

  return safe;
}

/**
 * Allowlist estrita: descarta ownerId, ownerEmail, usuario_id, e-mails e metadados internos.
 */
function sanitizeMenuForPublicExport(raw: FullMenu): FullMenu {
  const storeType = resolveStoreType(raw.store_type);
  const storeModel = storeType !== 'food' ? resolveStoreVisualModel(storeType, raw.visual_model) : null;
  const validThemes: ThemeModel[] = ['japones', 'brasileiro', 'arabe', 'neutro', 'bar-hamburgueria'];
  const modeloTema: ThemeModel = storeModel
    ? storeModel.baseTheme
    : validThemes.includes(raw.modelo_tema)
      ? raw.modelo_tema
      : 'japones';

  const categorias: MenuCategory[] = (Array.isArray(raw.categorias) ? raw.categorias : []).map((cat, idx) => ({
    id: cat.id !== undefined ? String(cat.id) : `cat-${idx}`,
    nome: sanitizeString(cat.nome),
    nome_traduzido: sanitizeString(cat.nome_traduzido),
    icone: sanitizeString(cat.icone) || 'utensils',
    descricao: sanitizeString(cat.descricao),
    ordem: Number.isFinite(Number(cat.ordem)) ? Number(cat.ordem) : idx,
    itens: (Array.isArray(cat.itens) ? cat.itens : []).map(sanitizeItemForPublicExport),
  }));

  let totalItens = 0;
  let itensComImagem = 0;
  for (const c of categorias) {
    totalItens += c.itens.length;
    itensComImagem += c.itens.filter((i) => Boolean(i.imagem_url)).length;
  }

  const safeSlug =
    String(raw.slug || 'site')
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') || 'site';

  const cleanTheme = sanitizeThemeOverrides(raw.theme);

  return {
    id: `export-${safeSlug}`,
    usuario_id: '',
    slug: safeSlug,
    store_type: storeType,
    visual_model: storeModel ? storeModel.id : undefined,
    nome_restaurante: sanitizeString(raw.nome_restaurante) || 'Meu Site',
    subtitulo: sanitizeString(raw.subtitulo),
    descricao_experiencia: sanitizeString(raw.descricao_experiencia),
    endereco: sanitizeString(raw.endereco),
    horario_funcionamento: sanitizeString(raw.horario_funcionamento),
    modelo_tema: modeloTema,
    cor_destaque: sanitizeString(raw.cor_destaque) || (storeModel ? storeModel.accent : THEME_CATALOG[modeloTema].accent),
    theme: cleanTheme || undefined,
    modo_imagem: raw.modo_imagem === 'none' || raw.modo_imagem === 'pick' ? raw.modo_imagem : 'all',
    reviewsEnabled: false,
    ...(typeof raw.giftWrapPrice === 'number' && Number.isFinite(raw.giftWrapPrice)
      ? { giftWrapPrice: raw.giftWrapPrice }
      : {}),
    publicado: 1,
    criado_em: '',
    atualizado_em: '',
    stats: {
      total_itens: totalItens,
      itens_com_imagem: itensComImagem,
      itens_sem_imagem: Math.max(0, totalItens - itensComImagem),
    },
    categorias,
  };
}

function extractFontFamilies(cssFontStack: string): string[] {
  return cssFontStack
    .split(',')
    .map((part) => part.trim().replace(/^['"]|['"]$/g, ''))
    .filter(Boolean);
}

function loadLocalFontAssets(menu: FullMenu): { css: string; files: Array<{ name: string; data: Buffer }> } {
  const manifestPath = path.resolve(EXPORT_FONTS_DIR, 'manifest.json');
  if (!fs.existsSync(manifestPath)) {
    return { css: '', files: [] };
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as FontManifest;
  const storeModel = menu.store_type !== 'food' ? resolveStoreVisualModel(menu.store_type, menu.visual_model) : null;
  const themeMeta = storeModel || THEME_CATALOG[menu.modelo_tema];

  const wantedFamilies = new Set<string>([
    ...extractFontFamilies(themeMeta.fontDisplay),
    ...extractFontFamilies(themeMeta.fontBody),
  ]);

  const cssParts: string[] = [];
  const copiedFiles = new Map<string, Buffer>();

  for (const family of wantedFamilies) {
    const entries = manifest[family];
    if (!entries || entries.length === 0) continue;
    for (const entry of entries) {
      cssParts.push(entry.css);
      if (!copiedFiles.has(entry.file)) {
        const fontPath = path.resolve(EXPORT_FONTS_DIR, entry.file);
        if (fontPath.startsWith(EXPORT_FONTS_DIR + path.sep) && fs.existsSync(fontPath)) {
          copiedFiles.set(entry.file, fs.readFileSync(fontPath));
        }
      }
    }
  }

  return {
    css: cssParts.join('\n'),
    files: Array.from(copiedFiles.entries()).map(([name, data]) => ({ name, data })),
  };
}

function decodeImageDataUrl(dataUrl: string): { ext: string; buffer: Buffer } | null {
  const match = dataUrl.match(/^data:image\/(webp|jpeg|jpg|png|gif);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return null;
  const rawExt = match[1].toLowerCase();
  const ext = rawExt === 'jpeg' ? 'jpg' : rawExt;
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) return null;
  return { ext, buffer };
}

function isSafeExternalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host.endsWith('.local') ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^169\.254\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

async function fetchExternalImage(url: string): Promise<{ ext: string; buffer: Buffer } | null> {
  if (!isSafeExternalUrl(url)) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': 'SitesStaticExporter/1.0',
      },
    });
    if (!res.ok) return null;
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (!contentType.startsWith('image/')) return null;
    const arrayBuf = await res.arrayBuffer();
    if (arrayBuf.byteLength === 0 || arrayBuf.byteLength > 5 * 1024 * 1024) return null;
    let ext = 'jpg';
    if (contentType.includes('webp')) ext = 'webp';
    else if (contentType.includes('png')) ext = 'png';
    else if (contentType.includes('gif')) ext = 'gif';
    return { ext, buffer: Buffer.from(arrayBuf) };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function escapeJsonForInlineScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildReadmePtBr(siteName: string): string {
  return [
    `${siteName} — Guia para publicar por conta própria`,
    '================================================',
    '',
    'ATENÇÃO:',
    'O site fica como está hoje. Para mudar algo, baixe de novo e envie de novo.',
    'Avaliações e carrinho não funcionam nesta versão.',
    '',
    'CONTEÚDO DESTA PASTA:',
    '- index.html : página principal do seu site (pode abrir direto no navegador, sem internet).',
    '- styles.css : visual completo do modelo escolhido.',
    '- app.js     : interações do catálogo (busca, categorias, filtros e janela de detalhes).',
    '- /fonts     : fontes originais do modelo em formato .woff2.',
    '- /img       : imagens e texturas do site.',
    '',
    'PASSO 1 — DESCOMPACTAR O ARQUIVO ZIP',
    '- No celular (Android): abra o gerenciador de arquivos (Files), toque no ZIP e toque em "Extrair".',
    '- No celular (iPhone): abra o app Arquivos, toque no ZIP para criar a pasta descompactada.',
    '- No computador (Windows): clique com o botão direito no ZIP e escolha "Extrair tudo...".',
    '- No computador (Mac): dê dois cliques no ZIP para extrair a pasta.',
    '',
    'PASSO 2 — PUBLICAR NA INTERNET (ESCOLHA UMA OPÇÃO)',
    '',
    'Opção A: Netlify Drop',
    '1. Acesse: https://app.netlify.com/drop',
    '2. Arraste a pasta descompactada (a que contém index.html) para a área indicada.',
    '3. Crie uma conta gratuita no Netlify para não perder o site depois.',
    '4. Copie o link gerado.',
    '',
    'Opção B: Cloudflare Pages',
    '1. Crie uma conta gratuita na Cloudflare.',
    '2. Entre em "Workers & Pages".',
    '3. Crie um projeto usando "Direct Upload".',
    '4. Envie a pasta descompactada e publique.',
    '5. Copie o endereço terminado em .pages.dev.',
    '',
    'PASSO 3 — TESTAR NO CELULAR',
    'Abra o link no celular e confira fotos, preços e botões de WhatsApp (se houver).',
    '',
    'PASSO 4 — ATUALIZAR DEPOIS E DOMÍNIO PRÓPRIO',
    '- Para atualizar: faça as alterações no editor, baixe um novo ZIP e envie novamente a nova pasta.',
    '- Domínio próprio (opcional, pago): você pode conectar um endereço .com ou .com.br nas configurações do Netlify ou Cloudflare Pages.',
    '',
    'PERGUNTAS RÁPIDAS',
    '- Custa alguma coisa? Não, Netlify Drop e Cloudflare Pages têm plano gratuito para sites estáticos.',
    '- Posso apagar depois? Sim, basta excluir o projeto no painel da plataforma.',
    '- Preciso manter o sites.com? Não para manter este site no ar, mas você precisa dele se quiser editar e baixar novas versões.',
    '',
  ].join('\n');
}

function scanExportContentForLeaks(files: Array<{ name: string; content: string }>): string[] {
  const patterns: Array<{ label: string; regex: RegExp }> = [
    { label: 'firebase', regex: /firebase/i },
    { label: 'apiKey', regex: /apiKey/i },
    { label: 'email', regex: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/ },
  ];
  const matches: string[] = [];
  for (const file of files) {
    for (const pat of patterns) {
      if (pat.regex.test(file.content)) {
        matches.push(`${file.name}:${pat.label}`);
      }
    }
  }
  return matches;
}

export async function buildSelfHostZip(input: SelfHostZipInput): Promise<SelfHostZipResult> {
  const appJsPath = path.resolve(DIST_EXPORT_DIR, 'app.js');
  const stylesCssPath = path.resolve(DIST_EXPORT_DIR, 'styles.css');
  if (!fs.existsSync(appJsPath) || !fs.existsSync(stylesCssPath)) {
    throw new Error('Bundle estático ainda não compilado. Execute o build do projeto.');
  }

  const menu = sanitizeMenuForPublicExport(input.menu);
  const rawThumbMap = input.thumbMap || {};
  const rawLargeMap = input.largeMap || {};

  const zip = new JSZip();
  const imgFolder = zip.folder('img');
  const fontsFolder = zip.folder('fonts');

  // 1) Textura do hero local
  const storeModel = menu.store_type !== 'food' ? resolveStoreVisualModel(menu.store_type, menu.visual_model) : null;
  const heroSourceUrl = storeModel ? storeModel.heroTextureUrl : HERO_TEXTURE_BY_THEME[menu.modelo_tema];
  let heroTexturePath = '';
  if (heroSourceUrl && heroSourceUrl.startsWith('/src/assets/images/')) {
    const safeHeroBase = path.basename(heroSourceUrl);
    const absHero = path.resolve(STOCK_ASSETS_DIR, safeHeroBase);
    if (absHero.startsWith(STOCK_ASSETS_DIR + path.sep) && fs.existsSync(absHero)) {
      const ext = path.extname(safeHeroBase) || '.jpg';
      const targetName = `hero${ext}`;
      imgFolder?.file(targetName, fs.readFileSync(absHero));
      heroTexturePath = `./img/${targetName}`;
    }
  }

  // 2) Fontes locais do modelo
  const fontBundle = loadLocalFontAssets(menu);
  for (const f of fontBundle.files) {
    fontsFolder?.file(f.name, f.data);
  }

  // 3) Imagens locais (miniaturas + grandes + banco de imagens + uploads locais)
  const outThumbMap: Record<string, string> = {};
  const outLargeMap: Record<string, string> = {};
  const localAssetCache = new Map<string, string>();
  const remoteDownloadTasks: Array<() => Promise<void>> = [];

  menu.categorias.forEach((cat, catIdx) => {
    cat.itens.forEach((item, itemIdx) => {
      const rawUrl = (item.imagem_url || '').trim();
      if (!rawUrl) return;

      const rawId = item.id !== undefined ? String(item.id) : `${catIdx}-${itemIdx}`;
      const safeId = sanitizePhotoDocId(rawId) || `item-${catIdx}-${itemIdx}`;

      if (isFsPhotoRef(rawUrl)) {
        const refRawId = getFsPhotoItemId(rawUrl) || rawId;
        const refSafeId = sanitizePhotoDocId(refRawId);
        const thumbData = rawThumbMap[refSafeId] || rawThumbMap[refRawId] || '';
        const largeData = rawLargeMap[refSafeId] || rawLargeMap[refRawId] || '';

        if (thumbData) {
          const decoded = decodeImageDataUrl(thumbData);
          if (decoded) {
            const fname = `thumb-${refSafeId}.${decoded.ext}`;
            imgFolder?.file(fname, decoded.buffer);
            outThumbMap[refSafeId] = `./img/${fname}`;
          }
        }
        if (largeData) {
          const decoded = decodeImageDataUrl(largeData);
          if (decoded) {
            const fname = `large-${refSafeId}.${decoded.ext}`;
            imgFolder?.file(fname, decoded.buffer);
            outLargeMap[refSafeId] = `./img/${fname}`;
          }
        }
        if (!outThumbMap[refSafeId] && outLargeMap[refSafeId]) {
          outThumbMap[refSafeId] = outLargeMap[refSafeId];
        }
        if (!outLargeMap[refSafeId] && outThumbMap[refSafeId]) {
          outLargeMap[refSafeId] = outThumbMap[refSafeId];
        }
        if (!outThumbMap[refSafeId] && !outLargeMap[refSafeId]) {
          item.imagem_url = '';
        }
        return;
      }

      if (rawUrl.startsWith('data:image/')) {
        const decoded = decodeImageDataUrl(rawUrl);
        if (decoded) {
          const fname = `item-${safeId}.${decoded.ext}`;
          imgFolder?.file(fname, decoded.buffer);
          item.imagem_url = `./img/${fname}`;
        } else {
          item.imagem_url = '';
        }
        return;
      }

      if (rawUrl.startsWith('/src/assets/images/')) {
        if (localAssetCache.has(rawUrl)) {
          item.imagem_url = localAssetCache.get(rawUrl)!;
          return;
        }
        const safeBase = path.basename(rawUrl);
        const absPath = path.resolve(STOCK_ASSETS_DIR, safeBase);
        if (absPath.startsWith(STOCK_ASSETS_DIR + path.sep) && fs.existsSync(absPath)) {
          imgFolder?.file(safeBase, fs.readFileSync(absPath));
          const rel = `./img/${safeBase}`;
          localAssetCache.set(rawUrl, rel);
          item.imagem_url = rel;
        } else {
          item.imagem_url = '';
        }
        return;
      }

      if (rawUrl.startsWith('/uploads/')) {
        if (localAssetCache.has(rawUrl)) {
          item.imagem_url = localAssetCache.get(rawUrl)!;
          return;
        }
        const safeBase = path.basename(rawUrl);
        const absPath = path.resolve(UPLOADS_DIR, safeBase);
        if (absPath.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(absPath)) {
          imgFolder?.file(safeBase, fs.readFileSync(absPath));
          const rel = `./img/${safeBase}`;
          localAssetCache.set(rawUrl, rel);
          item.imagem_url = rel;
        } else {
          item.imagem_url = '';
        }
        return;
      }

      if (/^https?:\/\//i.test(rawUrl)) {
        // Baixa versão de card (360px) e modal (720px) em /img para zero requisições externas offline
        const cardUrl = formatStockPhotoUrl(rawUrl, 360);
        const modalUrl = formatStockPhotoUrl(rawUrl, 720);
        remoteDownloadTasks.push(async () => {
          const [cardImg, modalImg] = await Promise.all([
            fetchExternalImage(cardUrl),
            modalUrl === cardUrl ? Promise.resolve(null) : fetchExternalImage(modalUrl),
          ]);
          const chosenCard = cardImg || modalImg;
          const chosenModal = modalImg || cardImg;
          if (!chosenCard || !chosenModal) {
            item.imagem_url = '';
            return;
          }
          const thumbName = `thumb-${safeId}.${chosenCard.ext}`;
          imgFolder?.file(thumbName, chosenCard.buffer);
          outThumbMap[safeId] = `./img/${thumbName}`;

          if (modalImg) {
            const largeName = `large-${safeId}.${chosenModal.ext}`;
            imgFolder?.file(largeName, chosenModal.buffer);
            outLargeMap[safeId] = `./img/${largeName}`;
          } else {
            outLargeMap[safeId] = `./img/${thumbName}`;
          }
          item.imagem_url = `fsphoto:${safeId}`;
        });
        return;
      }

      item.imagem_url = '';
    });
  });

  // Executa downloads em lotes pequenos para não sobrecarregar
  const BATCH_SIZE = 6;
  for (let i = 0; i < remoteDownloadTasks.length; i += BATCH_SIZE) {
    await Promise.all(remoteDownloadTasks.slice(i, i + BATCH_SIZE).map((fn) => fn()));
  }

  // 4) CSS e JS locais (remove comentário de licença com URL externa do Tailwind)
  const rawStylesCss = fs.readFileSync(stylesCssPath, 'utf-8').replace(/\/\*![\s\S]*?\*\//g, '');
  const finalStylesCss = `${fontBundle.css}\n${rawStylesCss}`;
  const appJs = fs.readFileSync(appJsPath, 'utf-8');

  // 5) index.html 100% offline (script clássico IIFE, sem type="module", sem links externos)
  const sitePayload = {
    menu,
    thumbMap: outThumbMap,
    largeMap: outLargeMap,
    heroTexture: heroTexturePath,
  };
  const safeTitle = escapeHtmlAttr(menu.nome_restaurante);
  const safeDescription = escapeHtmlAttr(
    menu.subtitulo || menu.descricao_experiencia || menu.nome_restaurante
  );
  const indexHtml = `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle}</title>
    <meta name="description" content="${safeDescription}" />
    <link rel="stylesheet" href="./styles.css" />
  </head>
  <body>
    <div id="root"></div>
    <script>window.__SITE_DATA__=${escapeJsonForInlineScript(sitePayload)};</script>
    <script src="./app.js" defer></script>
  </body>
</html>
`;

  const readmeTxt = buildReadmePtBr(menu.nome_restaurante);

  // 6) Auditoria automática contra vazamento de chaves, emails e nomes de backend
  const scanMatches = scanExportContentForLeaks([
    { name: 'index.html', content: indexHtml },
    { name: 'styles.css', content: finalStylesCss },
    { name: 'app.js', content: appJs },
    { name: 'LEIA-ME.txt', content: readmeTxt },
  ]);

  zip.file('index.html', indexHtml);
  zip.file('styles.css', finalStylesCss);
  zip.file('app.js', appJs);
  zip.file('LEIA-ME.txt', readmeTxt);

  const buffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
  const fileName = `${menu.slug}-site-estatico.zip`;

  return { buffer, fileName, scanMatches };
}
