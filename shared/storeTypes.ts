/**
 * /shared/storeTypes.ts
 * Configuração central por tipo de negócio (Cardápios + 4 tipos de Loja).
 * Cada tipo de loja possui seu array `visualModels` (atualmente 1 modelo exclusivo por tipo),
 * permitindo adicionar novos modelos visuais por segmento sem alterar o motor do MenuForge.
 */
import type { ThemeModel } from '../client/types.ts';

export type StoreType = 'food' | 'roupas' | 'joias' | 'petshop' | 'cosmeticos';
export type CategoryIconKey = 'utensils' | 'hanger' | 'diamond' | 'paw' | 'lipstick';

export interface StoreVisualModel {
  id: string;
  name: string;
  subtitle: string;
  baseTheme: ThemeModel;
  bg: string;
  card: string;
  accent: string;
  accentText: string;
  text: string;
  muted: string;
  primary: string;
  secondary: string;
  tertiary: string;
  fontDisplay: string;
  fontBody: string;
  googleFontsFamilyParam: string;
  heroTextureUrl: string;
  backgroundPattern: string;
}

export interface StoreTypeConfig {
  id: StoreType;
  tabName: string;
  isStore: boolean;
  defaultTheme: ThemeModel;
  categoryIconKey: CategoryIconKey;
  visualModels: StoreVisualModel[];
  colors: {
    bg: string;
    card: string;
    accent: string;
    primary: string;
    secondary: string;
    tertiary: string;
  };
  fonts: {
    display: string;
    body: string;
  };
  suggestedCategories: string[];
  doodleKeywords: string[];
  imageSearchKeywords: string[];
  backgroundPattern: string;
  texts: {
    panelTitle: string;
    panelSubtitle: string;
    newButton: string;
    createFirstButton: string;
    emptyTitle: string;
    emptyDesc: string;
    wizardTitle: string;
    wizardSubtitle: string;
    editHeaderLabel: string;
    nameLabel: string;
    namePlaceholder: string;
    subtitlePlaceholder: string;
    experienceLabel: string;
    experiencePlaceholder: string;
    pastePlaceholder: string;
    samplePasteText: string;
    itemSingular: string;
    itemPlural: string;
    addItemButton: string;
    newItemDefaultName: string;
    ctaLabel: string;
    modalCtaLabel: string;
    cartLabel: string;
    cartTitle: string;
    emptyCartText: string;
    clearCartLabel: string;
    checkoutButtonLabel: string;
    viewAllCta: string;
    viewCartCta: string;
    heroKicker: string;
    searchPlaceholder: string;
    emptyFilterText: string;
    reviewPlaceholder: string;
    fallbackDesc: string;
    popularFilterLabel: string;
    specialtyFilterLabel: string;
    popularBadgeLabel: string;
    specialtyBadgeLabel: string;
    publishButtonLabel: string;
    publishedStatusLabel: string;
    publicUrlPrefix: string;
    aiDomainInstruction: string;
  };
}

// Padrões SVG repetidos de fundo dos cards (stroke-width 1px, fill: none; opacidade menor 0.10–0.18 nos temas claros)
const ROUPAS_CARD_PATTERN =
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3E%3Cg fill='none' stroke='%23e2452b' stroke-width='1' stroke-opacity='0.13' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M16 14C16 12.2 14.5 11 16 9.8C17.4 8.7 19.2 10 18.2 11.7L16 14Z'/%3E%3Cpath d='M16 14L6 21.5H26L16 14Z'/%3E%3Cpath d='M42 40C42 38.2 40.5 37 42 35.8C43.4 34.7 45.2 36 44.2 37.7L42 40Z'/%3E%3Cpath d='M42 40L32 47.5H52L42 40Z'/%3E%3Cpath d='M4 32H26 M30 14H52' stroke-dasharray='3 3'/%3E%3Cpath d='M28 4V26 M28 32V52' stroke-dasharray='3 3'/%3E%3C/g%3E%3C/svg%3E")`;

const JOIAS_CARD_PATTERN =
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='52' height='52' viewBox='0 0 52 52'%3E%3Cg fill='none' stroke='%23d9b46a' stroke-width='1' stroke-opacity='0.095' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 6H24L29 13L18 26L7 13L12 6Z'/%3E%3Cpath d='M7 13H29 M12 6L15 13L18 26L21 13L24 6 M15 13L18 6L21 13'/%3E%3Cpath d='M40 30L42 35.5L47.5 37.5L42 39.5L40 45L38 39.5L32.5 37.5L38 35.5Z'/%3E%3Cpath d='M40 9L41.2 12L44 13L41.2 14L40 17L38.8 14L36 13L38.8 12Z'/%3E%3Cpath d='M12 36L13 38.5L15.5 39.5L13 40.5L12 43L11 40.5L8.5 39.5L11 38.5Z'/%3E%3C/g%3E%3C/svg%3E")`;

const PETSHOP_CARD_PATTERN =
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3E%3Cg fill='none' stroke='%2314a6a0' stroke-width='1' stroke-opacity='0.13' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='10' cy='14' r='1.7'/%3E%3Ccircle cx='14.5' cy='10.5' r='1.7'/%3E%3Ccircle cx='19.5' cy='10.5' r='1.7'/%3E%3Ccircle cx='24' cy='14' r='1.7'/%3E%3Cpath d='M12.5 21C12.5 18 14.5 16.2 17 16.2C19.5 16.2 21.5 18 21.5 21C21.5 23.2 19.6 24.4 17 24.4C14.4 24.4 12.5 23.2 12.5 21Z'/%3E%3Cpath d='M34.5 15C33 15 32 13.8 32 12.4C32 11 33.2 10 34.5 10C35.8 10 36.8 10.9 37 12H45C45.2 10.9 46.2 10 47.5 10C48.8 10 50 11 50 12.4C50 13.8 49 15 47.5 15C49 15 50 16.2 50 17.6C50 19 48.8 20 47.5 20C46.2 20 45.2 19.1 45 18H37C36.8 19.1 35.8 20 34.5 20C33.2 20 32 19 32 17.6C32 16.2 33 15 34.5 15Z'/%3E%3Cpath d='M8.5 41C7 41 6 39.8 6 38.4C6 37 7.2 36 8.5 36C9.8 36 10.8 36.9 11 38H19C19.2 36.9 20.2 36 21.5 36C22.8 36 24 37 24 38.4C24 39.8 23 41 21.5 41C23 41 24 42.2 24 43.6C24 45 22.8 46 21.5 46C20.2 46 19.2 45.1 19 44H11C10.8 45.1 9.8 46 8.5 46C7.2 46 6 45 6 43.6C6 42.2 7 41 8.5 41Z'/%3E%3Ccircle cx='35' cy='40' r='1.7'/%3E%3Ccircle cx='39.5' cy='36.5' r='1.7'/%3E%3Ccircle cx='44.5' cy='36.5' r='1.7'/%3E%3Ccircle cx='49' cy='40' r='1.7'/%3E%3Cpath d='M37.5 47C37.5 44 39.5 42.2 42 42.2C44.5 42.2 46.5 44 46.5 47C46.5 49.2 44.6 50.4 42 50.4C39.4 50.4 37.5 49.2 37.5 47Z'/%3E%3C/g%3E%3C/svg%3E")`;

const COSMETICOS_CARD_PATTERN =
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='52' height='52' viewBox='0 0 52 52'%3E%3Cg fill='none' stroke='%23b8566b' stroke-width='1' stroke-opacity='0.13' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M14 7C14 7 20 14.5 20 19A6 6 0 1 1 8 19C8 14.5 14 7 14 7Z'/%3E%3Cpath d='M38 28C38 28 43 34.5 43 38.5A5 5 0 1 1 33 38.5C33 34.5 38 28 38 28Z'/%3E%3Cpath d='M32 20C32 12.5 37.5 7 45 7C45 14.5 39.5 20 32 20Z'/%3E%3Cline x1='32' y1='20' x2='41' y2='11'/%3E%3Cpath d='M8 44C8 37.5 13 32.5 19.5 32.5C19.5 39 14.5 44 8 44Z'/%3E%3Cline x1='8' y1='44' x2='16' y2='36'/%3E%3C/g%3E%3C/svg%3E")`;

export const STORE_TYPES: Record<StoreType, StoreTypeConfig> = {
  food: {
    id: 'food',
    tabName: 'Meus Cardápios',
    isStore: false,
    defaultTheme: 'japones',
    categoryIconKey: 'utensils',
    visualModels: [],
    colors: {
      bg: '#0f0f11',
      card: '#151518',
      accent: '#d4af37',
      primary: '#f5cd47',
      secondary: '#e88ca5',
      tertiary: '#5eead4',
    },
    fonts: {
      display: "'Playfair Display', Georgia, serif",
      body: "'Inter', system-ui, sans-serif",
    },
    suggestedCategories: ['Entradas Frias', 'Entradas Quentes', 'Pratos Principais', 'Sobremesas', 'Drinks e Bebidas'],
    doodleKeywords: ['sushi', 'ramen', 'burger', 'steak', 'cocktail', 'dessert', 'coffee', 'salad'],
    imageSearchKeywords: ['gourmet dish', 'restaurant food', 'craft cocktail'],
    backgroundPattern: '',
    texts: {
      panelTitle: 'Painel de Cardápios',
      panelSubtitle:
        'Gerencie cardápios digitais publicados, acompanhe a cobertura de fotos por prato, baixe em PDF, exporte o código ZIP ou gere o QR Code das mesas.',
      newButton: 'Novo Cardápio',
      createFirstButton: 'Criar Primeiro Cardápio',
      emptyTitle: 'Nenhum cardápio criado ainda',
      emptyDesc:
        'Cole uma lista de pratos ou envie um arquivo .txt/.csv para estruturar seu cardápio automaticamente com IA.',
      wizardTitle: 'Criar Novo Cardápio Digital',
      wizardSubtitle: 'Importe sua lista de pratos, escolha o modo de imagens e publique com link próprio.',
      editHeaderLabel: 'Editar Cardápio',
      nameLabel: 'Nome do Restaurante *',
      namePlaceholder: 'Ex: Imai Izakaya',
      subtitlePlaceholder: 'Ex: Cozinha Japonesa Contemporânea',
      experienceLabel: 'Texto sobre a experiência',
      experiencePlaceholder: 'Conte brevemente a proposta gastronômica da casa...',
      pastePlaceholder: 'Cole aqui seu cardápio completo (categorias, pratos, descrições e preços em R$)...',
      samplePasteText: `Imai Izakaya - Cozinha Japonesa na Brasa

ENTRADAS FRIAS
Carpaccio de Salmao Trufado - R$ 58,00
Tartar de Atum com Abacate e Nori - R$ 64,00
Sunomono de Polvo - R$ 39,00

ENTRADAS QUENTES
Gyoza Suino na Chapa (6 unidades) - R$ 38,00
Karaage Crocante com Maionese de Yuzu - R$ 44,00
Katsu Sando de Wagyu - R$ 89,00

DRINKS E SAQUES
Yuzu Highball - R$ 48,00
Matcha Tonic Sem Alcool - R$ 26,00`,
      itemSingular: 'prato',
      itemPlural: 'itens',
      addItemButton: 'Adicionar prato nesta categoria',
      newItemDefaultName: 'Novo Prato',
      ctaLabel: 'Pedir / Adicionar',
      modalCtaLabel: 'Adicionar à Comanda',
      cartLabel: 'Comanda',
      cartTitle: 'Sua Comanda',
      emptyCartText: 'Sua comanda está vazia. Clique em "Pedir / Adicionar" nos pratos para simular o pedido.',
      clearCartLabel: 'Limpar Comanda',
      checkoutButtonLabel: 'Finalizar pedido',
      viewAllCta: 'Ver Cardápio Completo',
      viewCartCta: 'Ver Comanda',
      heroKicker: 'Cardápio Oficial',
      searchPlaceholder: 'Buscar prato, ingrediente ou categoria...',
      emptyFilterText: 'Nenhum prato encontrado para este filtro ou termo de busca.',
      reviewPlaceholder: 'Conte o que você achou deste prato...',
      fallbackDesc: 'Prato preparado na hora com ingredientes selecionados.',
      popularFilterLabel: 'Mais Pedidos',
      specialtyFilterLabel: 'Especialidades',
      popularBadgeLabel: 'Mais Pedido',
      specialtyBadgeLabel: 'Especialidade',
      publishButtonLabel: 'Publicar Cardápio (mesmo sem fotos)',
      publishedStatusLabel: 'Cardápio publicado',
      publicUrlPrefix: '/cardapio/',
      aiDomainInstruction: 'restaurante',
    },
  },

  roupas: {
    id: 'roupas',
    tabName: 'Loja de Roupas',
    isStore: true,
    defaultTheme: 'japones',
    categoryIconKey: 'hanger',
    visualModels: [
      {
        id: 'roupas-editorial-neon',
        name: 'Modelo Roupas — Linho & Tomate',
        subtitle: 'Linho #ece7df & Vermelho Tomate #e2452b · Bodoni Moda & Inter',
        baseTheme: 'neutro',
        bg: '#ece7df',
        card: '#f7f3ec',
        accent: '#e2452b',
        accentText: '#0b0b0d',
        text: '#141414',
        muted: '#4b453f',
        primary: '#e2452b',
        secondary: '#262626',
        tertiary: '#8c3322',
        fontDisplay: "'Bodoni Moda', 'Playfair Display', Georgia, serif",
        fontBody: "'Inter', system-ui, sans-serif",
        googleFontsFamilyParam: 'Bodoni+Moda:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Inter:wght@400;500;600;700',
        heroTextureUrl: '/src/assets/images/hero_texture_travertine_1797042166256.jpg',
        backgroundPattern: ROUPAS_CARD_PATTERN,
      },
    ],
    colors: {
      bg: '#ece7df',
      card: '#f7f3ec',
      accent: '#e2452b',
      primary: '#e2452b',
      secondary: '#262626',
      tertiary: '#8c3322',
    },
    fonts: {
      display: "'Bodoni Moda', 'Playfair Display', Georgia, serif",
      body: "'Inter', system-ui, sans-serif",
    },
    suggestedCategories: ['Camisetas', 'Calças', 'Vestidos', 'Casacos', 'Calçados', 'Acessórios'],
    doodleKeywords: ['camiseta', 'cabide', 'tênis', 'óculos', 'bolsa', 'boné', 'vestido'],
    imageSearchKeywords: ['t-shirt fashion', 'silk dress fashion', 'denim jacket fashion', 'leather handbag fashion', 'sneakers fashion'],
    backgroundPattern: ROUPAS_CARD_PATTERN,
    texts: {
      panelTitle: 'Loja de Roupas',
      panelSubtitle:
        'Gerencie suas lojas de moda e vestuário, importe catálogos com IA, configure fotos, exporte o código ZIP ou compartilhe o link e QR Code.',
      newButton: 'Nova Loja',
      createFirstButton: 'Criar Primeira Loja',
      emptyTitle: 'Nenhuma loja de roupas criada ainda',
      emptyDesc:
        'Cole sua lista de produtos ou envie um arquivo .txt/.csv para estruturar seu catálogo de moda com IA.',
      wizardTitle: 'Criar Nova Loja de Roupas',
      wizardSubtitle: 'Importe seu catálogo de produtos, escolha o modo de imagens e publique sua vitrine.',
      editHeaderLabel: 'Editar Loja',
      nameLabel: 'Nome da Loja *',
      namePlaceholder: 'Ex: Atelier Aura Moda',
      subtitlePlaceholder: 'Ex: Moda Contemporânea & Alfaiataria Autoral',
      experienceLabel: 'Texto sobre a marca',
      experiencePlaceholder: 'Apresente a curadoria de tecidos, caimento e coleção da loja...',
      pastePlaceholder: 'Cole aqui sua lista de produtos (categorias, nomes das peças, descrições e preços em R$)...',
      samplePasteText: `Atelier Aura - Colecao Essenciais

CAMISETAS
Camiseta Algodao Pima Preta - R$ 149,00
Camiseta Oversized Rosa Neon - R$ 169,00

VESTIDOS
Vestido Midi Seda Champagne - R$ 489,00

CALCADOS E ACESSORIOS
Tenis Urbano Couro Branco - R$ 429,00
Bolsa Tiracolo Couro Legitimo - R$ 390,00
Oculos de Sol Acetato - R$ 240,00`,
      itemSingular: 'produto',
      itemPlural: 'produtos',
      addItemButton: 'Adicionar produto nesta categoria',
      newItemDefaultName: 'Novo Produto',
      ctaLabel: 'Adicionar ao carrinho',
      modalCtaLabel: 'Adicionar ao carrinho',
      cartLabel: 'Carrinho',
      cartTitle: 'Seu Carrinho',
      emptyCartText: 'Seu carrinho está vazio. Clique em "Adicionar ao carrinho" nos produtos para começar.',
      clearCartLabel: 'Limpar carrinho',
      checkoutButtonLabel: 'Finalizar compra',
      viewAllCta: 'Ver Catálogo Completo',
      viewCartCta: 'Ver Carrinho',
      heroKicker: 'Coleção Oficial · Moda & Estilo',
      searchPlaceholder: 'Buscar peça, tecido, categoria...',
      emptyFilterText: 'Nenhum produto encontrado para este filtro ou termo de busca.',
      reviewPlaceholder: 'Conte o que você achou deste produto...',
      fallbackDesc: 'Peça selecionada com acabamento premium e caimento impecável.',
      popularFilterLabel: 'Mais Vendidos',
      specialtyFilterLabel: 'Destaques',
      popularBadgeLabel: 'Mais Vendido',
      specialtyBadgeLabel: 'Destaque',
      publishButtonLabel: 'Publicar Loja (mesmo sem fotos)',
      publishedStatusLabel: 'Loja publicada',
      publicUrlPrefix: '/cardapio/',
      aiDomainInstruction: 'loja de roupas e moda',
    },
  },

  joias: {
    id: 'joias',
    tabName: 'Joias',
    isStore: true,
    defaultTheme: 'japones',
    categoryIconKey: 'diamond',
    visualModels: [
      {
        id: 'joias-atelier-champagne',
        name: 'Modelo Joias — Azul-Noite & Ouro',
        subtitle: 'Azul-Noite #0c1020 & Ouro #d9b46a · Cormorant Garamond & Inter',
        baseTheme: 'japones',
        bg: '#0c1020',
        card: '#151b33',
        accent: '#d9b46a',
        accentText: '#0c1020',
        text: '#f1ece3',
        muted: '#c5bfb5',
        primary: '#d9b46a',
        secondary: '#e2e8f0',
        tertiary: '#c084fc',
        fontDisplay: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
        fontBody: "'Inter', system-ui, sans-serif",
        googleFontsFamilyParam: 'Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Inter:wght@400;500;600;700',
        heroTextureUrl: '/src/assets/images/hero_texture_slate_1797042164488.jpg',
        backgroundPattern: JOIAS_CARD_PATTERN,
      },
    ],
    colors: {
      bg: '#0c1020',
      card: '#151b33',
      accent: '#d9b46a',
      primary: '#d9b46a',
      secondary: '#e2e8f0',
      tertiary: '#c084fc',
    },
    fonts: {
      display: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
      body: "'Inter', system-ui, sans-serif",
    },
    suggestedCategories: ['Anéis', 'Colares', 'Brincos', 'Pulseiras', 'Conjuntos', 'Alianças'],
    doodleKeywords: ['anel', 'colar', 'brinco', 'pulseira', 'diamante', 'pérola', 'relógio'],
    imageSearchKeywords: ['gold ring jewelry', 'diamond necklace jewelry', 'luxury earrings jewelry', 'gold bracelet jewelry'],
    backgroundPattern: JOIAS_CARD_PATTERN,
    texts: {
      panelTitle: 'Joias & Semijoias',
      panelSubtitle:
        'Gerencie suas vitrines de joalheria, importe peças com IA, selecione fotos em alta resolução, baixe em PDF ou exporte o código ZIP.',
      newButton: 'Nova Loja',
      createFirstButton: 'Criar Primeira Loja',
      emptyTitle: 'Nenhuma loja de joias criada ainda',
      emptyDesc:
        'Cole sua lista de peças ou envie um arquivo .txt/.csv para estruturar seu catálogo de joias com IA.',
      wizardTitle: 'Criar Nova Loja de Joias',
      wizardSubtitle: 'Importe seu catálogo de joias, configure imagens e publique sua vitrine digital.',
      editHeaderLabel: 'Editar Joalheria',
      nameLabel: 'Nome da Loja *',
      namePlaceholder: 'Ex: Maison Lumière Joias',
      subtitlePlaceholder: 'Ex: Alta Joalheria & Design Autoral em Ouro 18k',
      experienceLabel: 'Texto sobre a joalheria',
      experiencePlaceholder: 'Descreva os materiais nobres, cravação artesanal e garantia das peças...',
      pastePlaceholder: 'Cole aqui sua lista de joias (categorias, nomes das peças, descrições e preços em R$)...',
      samplePasteText: `Maison Lumiere - Joalheria Autoral

ANEIS
Anel Solitario Ouro 18k com Diamante - R$ 2.890,00
Alianca Anatomica Fosca - R$ 1.450,00

COLARES E BRINCOS
Colar Ponto de Luz Ouro Branco - R$ 1.320,00
Brinco Perola Natural e Champagne - R$ 680,00
Pulseira Riviera Zirconias - R$ 790,00`,
      itemSingular: 'produto',
      itemPlural: 'produtos',
      addItemButton: 'Adicionar produto nesta categoria',
      newItemDefaultName: 'Nova Joia',
      ctaLabel: 'Adicionar ao carrinho',
      modalCtaLabel: 'Adicionar ao carrinho',
      cartLabel: 'Carrinho',
      cartTitle: 'Seu Carrinho',
      emptyCartText: 'Seu carrinho está vazio. Clique em "Adicionar ao carrinho" nas peças para selecionar.',
      clearCartLabel: 'Limpar carrinho',
      checkoutButtonLabel: 'Finalizar compra',
      viewAllCta: 'Ver Coleção Completa',
      viewCartCta: 'Ver Carrinho',
      heroKicker: 'Joalheria Fina · Ouro & Pedras',
      searchPlaceholder: 'Buscar anel, colar, brinco, ouro...',
      emptyFilterText: 'Nenhum produto encontrado para este filtro ou termo de busca.',
      reviewPlaceholder: 'Conte o que você achou desta joia...',
      fallbackDesc: 'Peça de acabamento fino produzida com metais selecionados.',
      popularFilterLabel: 'Mais Vendidos',
      specialtyFilterLabel: 'Edição Limitada',
      popularBadgeLabel: 'Mais Vendido',
      specialtyBadgeLabel: 'Exclusivo',
      publishButtonLabel: 'Publicar Loja (mesmo sem fotos)',
      publishedStatusLabel: 'Loja publicada',
      publicUrlPrefix: '/cardapio/',
      aiDomainInstruction: 'joalheria e loja de joias e acessórios',
    },
  },

  petshop: {
    id: 'petshop',
    tabName: 'Pet Shop',
    isStore: true,
    defaultTheme: 'japones',
    categoryIconKey: 'paw',
    visualModels: [
      {
        id: 'petshop-mel-botanico',
        name: 'Modelo Pet Shop — Creme & Turquesa',
        subtitle: 'Creme #fff6e5 & Turquesa #14a6a0 · Fredoka & Nunito',
        baseTheme: 'neutro',
        bg: '#fff6e5',
        card: '#ffffff',
        accent: '#14a6a0',
        accentText: '#0c181d',
        text: '#23323a',
        muted: '#485b66',
        primary: '#14a6a0',
        secondary: '#ff8a1f',
        tertiary: '#23323a',
        fontDisplay: "'Fredoka', 'Nunito', system-ui, sans-serif",
        fontBody: "'Nunito', system-ui, sans-serif",
        googleFontsFamilyParam: 'Fredoka:wght@500;600;700&family=Nunito:wght@400;600;700;800',
        heroTextureUrl: '/src/assets/images/hero_texture_travertine_1797042166256.jpg',
        backgroundPattern: PETSHOP_CARD_PATTERN,
      },
    ],
    colors: {
      bg: '#fff6e5',
      card: '#ffffff',
      accent: '#14a6a0',
      primary: '#14a6a0',
      secondary: '#ff8a1f',
      tertiary: '#23323a',
    },
    fonts: {
      display: "'Fredoka', 'Nunito', system-ui, sans-serif",
      body: "'Nunito', system-ui, sans-serif",
    },
    suggestedCategories: ['Rações', 'Petiscos', 'Brinquedos', 'Higiene', 'Camas e Casinhas', 'Banho e Tosa'],
    doodleKeywords: ['patinha', 'osso', 'bolinha', 'peixe', 'coleira', 'comedouro', 'gato', 'cachorro'],
    imageSearchKeywords: ['dog food', 'dog collar', 'cat toy', 'pet grooming', 'dog treats'],
    backgroundPattern: PETSHOP_CARD_PATTERN,
    texts: {
      panelTitle: 'Pet Shop',
      panelSubtitle:
        'Gerencie lojas pet com rações, acessórios, brinquedos e higiene. Importe seu catálogo com IA, gere QR Code, PDF ou exporte em ZIP.',
      newButton: 'Nova Loja',
      createFirstButton: 'Criar Primeira Loja',
      emptyTitle: 'Nenhum pet shop criado ainda',
      emptyDesc:
        'Cole sua lista de produtos pet ou envie um arquivo .txt/.csv para organizar seu catálogo com IA.',
      wizardTitle: 'Criar Novo Pet Shop',
      wizardSubtitle: 'Importe rações, petiscos e acessórios, escolha as fotos e publique sua loja.',
      editHeaderLabel: 'Editar Pet Shop',
      nameLabel: 'Nome do Pet Shop *',
      namePlaceholder: 'Ex: Patas & Afeto Pet Boutique',
      subtitlePlaceholder: 'Ex: Nutrição Natural, Acessórios & Bem-Estar Animal',
      experienceLabel: 'Texto sobre a loja',
      experiencePlaceholder: 'Conte sobre o cuidado com cães e gatos, entrega rápida e linha natural...',
      pastePlaceholder: 'Cole aqui sua lista de produtos pet (categorias, produtos, descrições e preços em R$)...',
      samplePasteText: `Patas & Afeto - Pet Shop Boutique

RACOES
Racao Super Premium Caes Adultos 10kg - R$ 219,00
Racao Salmao e Peixe Gatos Castrados 3kg - R$ 148,00

PETISCOS E BRINQUEDOS
Petisco Natural Osso Assado - R$ 34,00
Bolinha Interativa Pula-Pula - R$ 42,00
Coleira Couro Artesanal com Medalha - R$ 89,00
Comedouro Duplo Ceramica - R$ 96,00`,
      itemSingular: 'produto',
      itemPlural: 'produtos',
      addItemButton: 'Adicionar produto nesta categoria',
      newItemDefaultName: 'Novo Produto Pet',
      ctaLabel: 'Adicionar ao carrinho',
      modalCtaLabel: 'Adicionar ao carrinho',
      cartLabel: 'Carrinho',
      cartTitle: 'Seu Carrinho',
      emptyCartText: 'Seu carrinho está vazio. Adicione produtos para o seu pet!',
      clearCartLabel: 'Limpar carrinho',
      checkoutButtonLabel: 'Finalizar compra',
      viewAllCta: 'Ver Produtos Pet',
      viewCartCta: 'Ver Carrinho',
      heroKicker: 'Cuidado, Nutrição & Diversão Pet',
      searchPlaceholder: 'Buscar ração, coleira, brinquedo, higiene...',
      emptyFilterText: 'Nenhum produto encontrado para este filtro ou termo de busca.',
      reviewPlaceholder: 'Conte o que seu pet achou deste produto...',
      fallbackDesc: 'Produto selecionado com segurança e qualidade para o bem-estar do seu pet.',
      popularFilterLabel: 'Favoritos dos Pets',
      specialtyFilterLabel: 'Linha Natural',
      popularBadgeLabel: 'Mais Vendido',
      specialtyBadgeLabel: 'Natural',
      publishButtonLabel: 'Publicar Pet Shop (mesmo sem fotos)',
      publishedStatusLabel: 'Loja publicada',
      publicUrlPrefix: '/cardapio/',
      aiDomainInstruction: 'pet shop e loja de produtos para animais de estimação',
    },
  },

  cosmeticos: {
    id: 'cosmeticos',
    tabName: 'Cosméticos',
    isStore: true,
    defaultTheme: 'japones',
    categoryIconKey: 'lipstick',
    visualModels: [
      {
        id: 'cosmeticos-velvet-rose',
        name: 'Modelo Cosméticos — Rosé & Porcelana',
        subtitle: 'Porcelana #f8ece8 & Rosé #b8566b · Playfair Display & Poppins',
        baseTheme: 'neutro',
        bg: '#f8ece8',
        card: '#fffaf8',
        accent: '#b8566b',
        accentText: '#ffffff',
        text: '#3a2328',
        muted: '#614148',
        primary: '#b8566b',
        secondary: '#e9c7bd',
        tertiary: '#7c4553',
        fontDisplay: "'Playfair Display', Georgia, serif",
        fontBody: "'Poppins', 'Inter', system-ui, sans-serif",
        googleFontsFamilyParam: 'Playfair+Display:ital,wght@0,600;0,700;1,500;1,600&family=Poppins:wght@400;500;600;700',
        heroTextureUrl: '/src/assets/images/hero_texture_travertine_1797042166256.jpg',
        backgroundPattern: COSMETICOS_CARD_PATTERN,
      },
    ],
    colors: {
      bg: '#f8ece8',
      card: '#fffaf8',
      accent: '#b8566b',
      primary: '#b8566b',
      secondary: '#e9c7bd',
      tertiary: '#7c4553',
    },
    fonts: {
      display: "'Playfair Display', Georgia, serif",
      body: "'Poppins', 'Inter', system-ui, sans-serif",
    },
    suggestedCategories: ['Maquiagem', 'Skincare', 'Cabelos', 'Perfumes', 'Corpo e Banho', 'Unhas'],
    doodleKeywords: ['batom', 'frasco de perfume', 'pincel', 'esmalte', 'gota', 'folha', 'espelho'],
    imageSearchKeywords: ['lipstick', 'skincare serum', 'perfume bottle', 'face cream cosmetic', 'makeup palette'],
    backgroundPattern: COSMETICOS_CARD_PATTERN,
    texts: {
      panelTitle: 'Cosméticos & Beleza',
      panelSubtitle:
        'Gerencie catálogos de skincare, maquiagem e perfumaria. Estruture produtos com IA, adicione fotos, gere QR Code ou exporte o ZIP.',
      newButton: 'Nova Loja',
      createFirstButton: 'Criar Primeira Loja',
      emptyTitle: 'Nenhuma loja de cosméticos criada ainda',
      emptyDesc:
        'Cole sua lista de cosméticos ou envie um arquivo .txt/.csv para organizar seu catálogo com IA.',
      wizardTitle: 'Criar Nova Loja de Cosméticos',
      wizardSubtitle: 'Importe produtos de beleza, escolha fotos em alta definição e publique sua vitrine.',
      editHeaderLabel: 'Editar Loja de Cosméticos',
      nameLabel: 'Nome da Loja *',
      namePlaceholder: 'Ex: Botanica Glow Beauty',
      subtitlePlaceholder: 'Ex: Skincare Botânico, Maquiagem & Perfumaria',
      experienceLabel: 'Texto sobre a marca',
      experiencePlaceholder: 'Apresente os ativos naturais, fórmulas veganas e rituais de beleza...',
      pastePlaceholder: 'Cole aqui sua lista de produtos de beleza (categorias, produtos, descrições e preços em R$)...',
      samplePasteText: `Botanica Glow - Beleza & Skincare

SKINCARE
Serum Vitamina C 15% Antioxidante - R$ 139,00
Gota Hidratante Acido Hialuronico - R$ 118,00

MAQUIAGEM
Batom Matte Veludo Carmim - R$ 72,00
Pincel Kabuki Cerdas Macias - R$ 64,00

PERFUMES E UNHAS
Perfume Flor de Laranjeira 50ml - R$ 289,00
Esmalte Gel Rosa Nude - R$ 34,00`,
      itemSingular: 'produto',
      itemPlural: 'produtos',
      addItemButton: 'Adicionar produto nesta categoria',
      newItemDefaultName: 'Novo Cosmético',
      ctaLabel: 'Adicionar ao carrinho',
      modalCtaLabel: 'Adicionar ao carrinho',
      cartLabel: 'Carrinho',
      cartTitle: 'Seu Carrinho',
      emptyCartText: 'Seu carrinho está vazio. Adicione seus produtos favoritos de beleza!',
      clearCartLabel: 'Limpar carrinho',
      checkoutButtonLabel: 'Finalizar compra',
      viewAllCta: 'Ver Catálogo de Beleza',
      viewCartCta: 'Ver Carrinho',
      heroKicker: 'Beleza Botânica & Skincare',
      searchPlaceholder: 'Buscar sérum, batom, perfume, creme...',
      emptyFilterText: 'Nenhum cosmético encontrado para este filtro ou termo de busca.',
      reviewPlaceholder: 'Conte sua experiência com este produto...',
      fallbackDesc: 'Fórmula de alta performance dermatologicamente testada.',
      popularFilterLabel: 'Mais Vendidos',
      specialtyFilterLabel: 'Fórmula Exclusiva',
      popularBadgeLabel: 'Best-seller',
      specialtyBadgeLabel: 'Exclusivo',
      publishButtonLabel: 'Publicar Loja (mesmo sem fotos)',
      publishedStatusLabel: 'Loja publicada',
      publicUrlPrefix: '/cardapio/',
      aiDomainInstruction: 'loja de cosméticos, maquiagem, skincare e perfumaria',
    },
  },
};

export const STORE_TAB_LIST: StoreTypeConfig[] = [
  STORE_TYPES.food,
  STORE_TYPES.roupas,
  STORE_TYPES.joias,
  STORE_TYPES.petshop,
  STORE_TYPES.cosmeticos,
];

export const VALID_STORE_TYPES: StoreType[] = ['food', 'roupas', 'joias', 'petshop', 'cosmeticos'];

export function resolveStoreType(raw?: unknown): StoreType {
  if (typeof raw === 'string' && VALID_STORE_TYPES.includes(raw as StoreType)) {
    return raw as StoreType;
  }
  return 'food';
}

export function getStoreConfig(raw?: unknown): StoreTypeConfig {
  return STORE_TYPES[resolveStoreType(raw)];
}

export function getStoreVisualModels(raw?: unknown): StoreVisualModel[] {
  return getStoreConfig(raw).visualModels;
}

export function resolveStoreVisualModel(rawStoreType?: unknown, modelId?: string | null): StoreVisualModel | null {
  const cfg = getStoreConfig(rawStoreType);
  if (!cfg.isStore || cfg.visualModels.length === 0) return null;
  if (modelId) {
    const found = cfg.visualModels.find((m) => m.id === modelId);
    if (found) return found;
  }
  return cfg.visualModels[0];
}

const FOOD_THEME_DEFAULTS: Record<ThemeModel, { bg: string; card: string; text: string; accent: string }> = {
  japones: { bg: '#0f0f11', card: '#1a1a1e', text: '#f5f5f4', accent: '#d4af37' },
  brasileiro: { bg: '#0b1f16', card: '#1c2a22', text: '#f6f4ec', accent: '#facc15' },
  arabe: { bg: '#1a1510', card: '#2e1f18', text: '#f7efe5', accent: '#d97736' },
  neutro: { bg: '#faf9f6', card: '#ffffff', text: '#1a1a1a', accent: '#1a1a1a' },
  'bar-hamburgueria': { bg: '#0a0a0a', card: '#171717', text: '#fafafa', accent: '#ff5a1f' },
};

export function getDefaultThemeColors(
  rawStoreType?: unknown,
  themeModel?: ThemeModel,
  visualModelId?: string | null,
  neutralAccent?: string
): { bg: string; card: string; text: string; accent: string } {
  const storeVisual = resolveStoreVisualModel(rawStoreType, visualModelId);
  if (storeVisual) {
    return {
      bg: storeVisual.bg,
      card: storeVisual.card,
      text: storeVisual.text,
      accent: storeVisual.accent,
    };
  }
  const key = themeModel && FOOD_THEME_DEFAULTS[themeModel] ? themeModel : 'japones';
  const base = FOOD_THEME_DEFAULTS[key];
  if (key === 'neutro' && neutralAccent && /^#[0-9a-fA-F]{3,8}$/.test(neutralAccent)) {
    return { ...base, accent: neutralAccent };
  }
  return { ...base };
}
