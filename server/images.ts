/**
 * /server/images.ts
 * Busca precisa de imagens em bancos prontos (Unsplash / Pexels quando configurados via env)
 * usando palavras-chave exatas do prato, variações culinárias e fallback inteligente por categoria,
 * com deduplicação entre itens e acervo gastronômico fotográfico local expandido (12 fotos).
 */
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
export const UPLOADS_DIR = path.join(ROOT_DIR, 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

import { getStoreConfig, resolveStoreType, type StoreType } from '../shared/storeTypes.ts';

export interface StockPhotoResult {
  id: string;
  url: string;
  thumbUrl: string;
  provider: 'unsplash' | 'pexels' | 'acervo-local';
  author: string;
  alt: string;
}

export interface StockSearchOptions {
  category?: string;
  exclude?: string[];
  limit?: number;
  storeType?: StoreType;
}

// Configuração segura de upload para /uploads (apenas imagens até 2MB)
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const extMap: Record<string, string> = {
      'image/jpeg': '.jpg',
      'image/jpg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
    };
    const ext = extMap[file.mimetype] ?? '.jpg';
    const randomId = crypto.randomBytes(12).toString('hex');
    cb(null, `item-${Date.now()}-${randomId}${ext}`);
  },
});

export const uploadImageMiddleware = multer({
  storage,
  limits: {
    fileSize: 2 * 1024 * 1024, // 2 MB
  },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.mimetype)) {
      cb(new Error('Formato inválido. Envie apenas JPG, PNG ou WebP.'));
      return;
    }
    cb(null, true);
  },
});

interface CuratedPhotoEntry {
  id: string;
  url: string;
  label: string;
  storeType?: StoreType;
  exactTerms: string[];
  keywords: string[];
  categoryHints: string[];
  negativeKeywords?: string[];
}

export const STOCK_GALLERY: CuratedPhotoEntry[] = [
  {
    id: 'curated-clothes-tshirt',
    url: '/src/assets/images/stock_clothes_tshirt_1797279785188.jpg',
    label: 'Camisetas, Camisas & Alfaiataria',
    storeType: 'roupas',
    exactTerms: ['camiseta', 'camisa', 't-shirt fashion', 'overshirt', 'regata', 'blazer', 'calca'],
    keywords: ['camiseta', 'camisa', 'linho', 'algodao', 'blazer', 'calca', 'jaqueta', 'roupa', 'moda', 'fashion', 'shirt'],
    categoryHints: ['camisetas', 'tops', 'alfaiataria', 'calcas', 'casacos', 'jaquetas', 'moda', 'roupas'],
  },
  {
    id: 'curated-clothes-dress',
    url: '/src/assets/images/stock_clothes_dress_1797279785427.jpg',
    label: 'Vestidos, Conjuntos & Acessórios',
    storeType: 'roupas',
    exactTerms: ['vestido', 'vestido midi', 'silk dress', 'saia', 'conjunto', 'bolsa'],
    keywords: ['vestido', 'seda', 'midi', 'saia', 'conjunto', 'bolsa', 'cinto', 'acessorio', 'dress', 'fashion', 'boutique'],
    categoryHints: ['vestidos', 'conjuntos', 'bolsas', 'acessorios', 'moda', 'roupas'],
  },
  {
    id: 'curated-jewelry-ring',
    url: '/src/assets/images/stock_jewelry_ring_1797279785245.jpg',
    label: 'Anéis, Alianças & Ouro',
    storeType: 'joias',
    exactTerms: ['anel', 'alianca', 'solitario', 'gold ring jewelry', 'aparador'],
    keywords: ['anel', 'alianca', 'ouro', 'diamante', 'solitario', 'prata', 'cravejado', 'ring', 'gold', 'jewelry'],
    categoryHints: ['aneis', 'aliancas', 'joias', 'ouro'],
  },
  {
    id: 'curated-jewelry-necklace',
    url: '/src/assets/images/stock_jewelry_necklace_1797279785557.jpg',
    label: 'Colares, Brincos & Pulseiras',
    storeType: 'joias',
    exactTerms: ['colar', 'brinco', 'pulseira', 'pingente', 'diamond necklace', 'riviera'],
    keywords: ['colar', 'brinco', 'argola', 'pulseira', 'pingente', 'ponto de luz', 'riviera', 'corrente', 'necklace', 'earrings', 'jewelry'],
    categoryHints: ['colares', 'pingentes', 'brincos', 'pulseiras', 'relogios', 'conjuntos', 'joias'],
  },
  {
    id: 'curated-pet-food',
    url: '/src/assets/images/stock_pet_food_1797279811524.jpg',
    label: 'Rações, Petiscos & Nutrição Pet',
    storeType: 'petshop',
    exactTerms: ['racao', 'petisco', 'dog food', 'comedouro', 'nutricao pet'],
    keywords: ['racao', 'petisco', 'cachorro', 'cao', 'gato', 'filhote', 'natural', 'frango', 'salmao', 'food', 'dog', 'cat', 'pet'],
    categoryHints: ['racoes', 'nutricao', 'petiscos', 'alimentacao', 'pet'],
  },
  {
    id: 'curated-pet-collar',
    url: '/src/assets/images/stock_pet_collar_1797279814077.jpg',
    label: 'Coleiras, Brinquedos & Higiene Pet',
    storeType: 'petshop',
    exactTerms: ['coleira', 'guia', 'brinquedo', 'mordedor', 'shampoo pet', 'dog collar'],
    keywords: ['coleira', 'guia', 'peitoral', 'brinquedo', 'corda', 'mordedor', 'shampoo', 'banho', 'higiene', 'collar', 'leash', 'toy', 'pet'],
    categoryHints: ['coleiras', 'guias', 'brinquedos', 'acessorios', 'higiene', 'banho', 'pet'],
  },
  {
    id: 'curated-cosmetic-lipstick',
    url: '/src/assets/images/stock_cosmetic_lipstick_1797279814632.jpg',
    label: 'Batons, Maquiagem & Lábios',
    storeType: 'cosmeticos',
    exactTerms: ['batom', 'gloss', 'lipstick', 'blush', 'maquiagem', 'base'],
    keywords: ['batom', 'matte', 'gloss', 'labial', 'maquiagem', 'blush', 'base', 'paleta', 'sombra', 'lipstick', 'makeup', 'cosmetic'],
    categoryHints: ['maquiagem', 'labios', 'batons', 'cosmeticos'],
  },
  {
    id: 'curated-cosmetic-serum',
    url: '/src/assets/images/stock_cosmetic_serum_1797279814520.jpg',
    label: 'Séruns, Skincare & Perfumaria',
    storeType: 'cosmeticos',
    exactTerms: ['serum', 'hidratante', 'perfume', 'oleo facial', 'skincare serum'],
    keywords: ['serum', 'vitamina c', 'hidratante', 'creme', 'acido', 'oleo', 'perfume', 'parfum', 'shampoo', 'skincare', 'cream', 'beauty'],
    categoryHints: ['skincare', 'serums', 'seruns', 'perfumes', 'perfumaria', 'cabelos', 'corpo', 'banho', 'cosmeticos'],
  },
  {
    id: 'curated-bolinho-bacalhau',
    url: '/src/assets/images/stock_bolinho_bacalhau_1797042970269.jpg',
    label: 'Bolinho de Bacalhau & Petiscos',
    exactTerms: ['bolinho de bacalhau', 'bacalhau frito', 'bolinho', 'croquete', 'coxinha', 'mandioca frita'],
    keywords: ['bacalhau', 'bolinho', 'croquete', 'coxinha', 'mandioca', 'aipim', 'frito', 'petisco', 'boteco', 'dadinho', 'torresmo'],
    categoryHints: ['petisco', 'petiscos', 'boteco', 'brasileiro', 'comida brasileira', 'porcoes', 'porcao', 'salgados'],
    negativeKeywords: ['burrata', 'carpaccio', 'bruschetta', 'caprese', 'salmao', 'sushi'],
  },
  {
    id: 'curated-pastel-crocante',
    url: '/src/assets/images/stock_pastel_crocante_1797042969924.jpg',
    label: 'Pastel de Vento & Salgados',
    exactTerms: ['pastel de vento', 'pastel', 'pastel frito', 'empanada', 'trouxinha'],
    keywords: ['pastel', 'vento', 'feira', 'pastelaria', 'empanada', 'risole', 'tapioca'],
    categoryHints: ['petisco', 'petiscos', 'salgados', 'lanches', 'boteco', 'comida brasileira', 'porcoes'],
    negativeKeywords: ['burrata', 'carpaccio', 'bruschetta', 'caprese', 'salada', 'mignon', 'file', 'brie', 'stracciatella', 'queijo'],
  },
  {
    id: 'curated-picanha-brasileira',
    url: '/src/assets/images/stock_picanha_brasileira_1797042970668.jpg',
    label: 'Carnes Nobres, Carpaccio & Pratos Brasileiros',
    exactTerms: [
      'carpaccio de file mignon',
      'carpaccio de carne',
      'beef carpaccio',
      'file mignon',
      'picanha',
      'contrafile',
      'contra-file',
      'maminha',
      'costela',
      'churrasco',
      'baiao de dois',
      'feijoada',
      'feijao tropeiro',
      'carne de sol',
      'escondidinho',
    ],
    keywords: [
      'picanha',
      'bife',
      'carne',
      'churrasco',
      'costela',
      'alcatra',
      'file',
      'mignon',
      'parrilla',
      'assado',
      'feijoada',
      'baiao',
      'feijao',
      'arroz',
      'farofa',
      'nordestino',
      'mineiro',
      'caseiro',
      'brasileiro',
      'moqueca',
      'frango',
      'bife acebolado',
      'steak',
      'beef',
    ],
    categoryHints: ['prato principal', 'pratos principais', 'carnes', 'brasa', 'grelhados', 'executivo', 'brasileiro', 'comida brasileira', 'feijao', 'nordestina', 'mineira', 'tipicos'],
    negativeKeywords: ['salmao', 'atum', 'peixe', 'polvo', 'burrata', 'bruschetta', 'caprese', 'camarao', 'sushi', 'sashimi'],
  },
  {
    id: 'curated-ceviche-salada',
    url: '/src/assets/images/stock_ceviche_salada_1797042970870.jpg',
    label: 'Ceviche & Entradas Frescas',
    exactTerms: ['ceviche', 'salada', 'poke', 'carpaccio de peixe', 'vinagrete'],
    keywords: ['ceviche', 'salada', 'peixe branco', 'limao', 'folhas', 'fresco', 'tartar', 'poke', 'marinado', 'vinagrete', 'rucula', 'caesar'],
    categoryHints: ['entradas frias', 'frias', 'saladas', 'leve', 'peixes', 'frutos do mar'],
    negativeKeywords: ['pastel', 'file mignon', 'mignon', 'carne', 'picanha'],
  },
  {
    id: 'curated-sobremesa-pudim',
    url: '/src/assets/images/stock_sobremesa_pudim_1797042970956.jpg',
    label: 'Pudim, Torta & Sobremesas',
    exactTerms: ['pudim', 'pudim de leite', 'torta de chocolate', 'petit gateau', 'brigadeiro', 'quindim', 'romeu e julieta'],
    keywords: ['pudim', 'sobremesa', 'doce', 'chocolate', 'torta', 'caramelo', 'brigadeiro', 'mousse', 'bolo', 'cheesecake', 'sorvete', 'cocada', 'doce de leite'],
    categoryHints: ['sobremesa', 'sobremesas', 'doces', 'confeitaria'],
  },
  {
    id: 'curated-chope-caipirinha',
    url: '/src/assets/images/stock_chope_caipirinha_1797042971127.jpg',
    label: 'Caipirinha & Chope Artesanal',
    exactTerms: ['caipirinha', 'chope', 'chopp', 'cerveja artesanal', 'caipiroska'],
    keywords: ['caipirinha', 'caipiroska', 'limao', 'cachaca', 'chope', 'chopp', 'cerveja', 'ipa', 'pilsen', 'lager', 'batida', 'suco'],
    categoryHints: ['bebidas', 'chopes', 'cervejas', 'bar', 'drinks', 'caipirinhas'],
  },
  {
    id: 'curated-sushi',
    url: '/src/assets/images/stock_sushi_carpaccio_1797041498473.jpg',
    label: 'Sashimi & Carpaccio de Peixe',
    exactTerms: ['carpaccio de salmao', 'tartar de atum', 'sashimi', 'combinado sushi', 'sushi'],
    keywords: ['sushi', 'sashimi', 'carpaccio de salmao', 'salmao', 'atum', 'sunomono', 'polvo', 'temaki', 'nigiri', 'urumaki', 'niguiri'],
    categoryHints: ['japones', 'japonesa', 'sushi', 'sashimi', 'crus'],
    negativeKeywords: ['file mignon', 'mignon', 'carne', 'bovino', 'beef', 'steak', 'picanha', 'contrafile', 'burrata', 'bruschetta'],
  },
  {
    id: 'curated-gyoza',
    url: '/src/assets/images/stock_izakaya_gyoza_1797041498489.jpg',
    label: 'Gyoza & Karaage na Chapa',
    exactTerms: ['gyoza', 'karaage', 'edamame', 'harumaki', 'tempura'],
    keywords: ['gyoza', 'guioza', 'karaage', 'edamame', 'tempura', 'ramen', 'lamen', 'berinjela', 'nasu', 'misso', 'frango empanado'],
    categoryHints: ['entradas quentes', 'izakaya', 'asiatico', 'japones', 'japonesa'],
    negativeKeywords: ['burrata', 'carpaccio', 'bruschetta', 'picanha'],
  },
  {
    id: 'curated-robata',
    url: '/src/assets/images/stock_robata_yakitori_1797041498462.jpg',
    label: 'Robata, Yakitori & Espetos',
    exactTerms: ['yakitori', 'robata', 'espetinho', 'barriga de porco'],
    keywords: ['yakitori', 'robata', 'espeto', 'espetinho', 'porco', 'barriga', 'pancetta', 'shiitake', 'cogumelo', 'wagyu'],
    categoryHints: ['robata', 'espetos', 'espetinhos', 'grelhados', 'brasa', 'izakaya'],
    negativeKeywords: ['burrata', 'bruschetta'],
  },
  {
    id: 'curated-burger',
    url: '/src/assets/images/stock_craft_burger_1797041499439.jpg',
    label: 'Burger Artesanal & Sanduíche',
    exactTerms: ['hamburguer', 'smash burger', 'katsu sando', 'cheeseburger', 'x-bacon'],
    keywords: ['burger', 'hamburguer', 'smash', 'bacon', 'cheddar', 'sanduiche', 'sando', 'lanche', 'batata'],
    categoryHints: ['burgers', 'hamburgueria', 'hamburgueres', 'lanches', 'sanduiches'],
  },
  {
    id: 'curated-arabe',
    url: '/src/assets/images/stock_arab_mezze_1797041499585.jpg',
    label: 'Mezze, Esfiha & Kibe',
    exactTerms: ['kibe', 'esfiha', 'homus', 'babaganoush', 'tabule', 'falafel'],
    keywords: ['esfiha', 'kibe', 'quibe', 'homus', 'babaganoush', 'coalhada', 'falafel', 'tabule', 'arabe', 'shawarma', 'pita', 'tahine', 'kafta'],
    categoryHints: ['arabe', 'mezze', 'pastas arabes', 'entradas arabes', 'esfihas'],
    negativeKeywords: ['carpaccio', 'burrata', 'bruschetta', 'caprese', 'pizza', 'risoto', 'lasanha', 'feijoada', 'sushi', 'sashimi', 'file mignon'],
  },
  {
    id: 'curated-cocktail',
    url: '/src/assets/images/stock_craft_cocktail_1797041500826.jpg',
    label: 'Coquetéis Autorais & Saquês',
    exactTerms: ['yuzu highball', 'junmai', 'matcha tonic', 'negroni', 'gin tonica'],
    keywords: ['highball', 'yuzu', 'sake', 'saque', 'junmai', 'matcha', 'drink', 'coquetel', 'cocktail', 'vinho', 'gin', 'tonic', 'whisky', 'spritz'],
    categoryHints: ['coqueteis', 'saques', 'drinks', 'carta de bebidas', 'sem alcool', 'bebidas'],
  },
];

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

const STOP_WORDS = new Set([
  'de', 'da', 'do', 'das', 'dos', 'com', 'e', 'em', 'na', 'no', 'nas', 'nos', 'ao', 'a', 'o', 'por', 'para', 'unid', 'un', 'ml', 'gr', 'g',
]);

const NON_FOOD_BLOCKLIST = [
  'rose', 'roses', 'rosa', 'rosas', 'flower', 'flowers', 'flor', 'flores', 'bouquet', 'petal', 'petals',
  'wedding', 'bride', 'portrait', 'selfie', 'fashion', 'building', 'skyscraper', 'architecture',
  'highway', 'traffic', 'dog', 'cat', 'puppy', 'kitten', 'mountain', 'forest', 'landscape', 'wallpaper',
];

const NON_STORE_BLOCKLIST = [
  'building', 'skyscraper', 'highway', 'traffic', 'mountain', 'landscape', 'wallpaper', 'sushi', 'pizza', 'burger',
];

const CULINARY_CONTEXT_TERMS = [
  'food', 'dish', 'meal', 'plate', 'bowl', 'cuisine', 'culinary', 'gastronomy', 'restaurant', 'dining',
  'cook', 'cooked', 'baked', 'fried', 'grilled', 'roasted', 'soup', 'salad', 'rice', 'beans', 'meat',
  'beef', 'pork', 'chicken', 'fish', 'seafood', 'sushi', 'pasta', 'bread', 'cheese', 'burger', 'sandwich',
  'dessert', 'cake', 'sweet', 'drink', 'cocktail', 'beer', 'wine', 'coffee', 'comida', 'prato', 'carne',
  'peixe', 'feijao', 'arroz', 'sobremesa', 'doce', 'bebida', 'cerveja', 'chopp', 'suco', 'cafe',
  'carpaccio', 'burrata', 'bruschetta', 'mozzarella', 'stracciatella', 'tenderloin', 'fillet', 'filet',
  'steak', 'basil', 'pesto', 'prosciutto', 'parmesan', 'crostini', 'baguette', 'toast', 'tomato', 'tomatoes',
  'risotto', 'truffle', 'olive', 'balsamic', 'appetizer', 'starter', 'antipasti', 'caprese', 'cream',
  'creamy', 'italian', 'bistro', 'pizza', 'gnocchi', 'ravioli', 'lasagna', 'tiramisu', 'shrimp', 'tartare',
];

const STORE_CONTEXT_TERMS: Record<Exclude<StoreType, 'food'>, string[]> = {
  roupas: [
    'fashion', 'clothing', 'clothes', 'apparel', 'shirt', 't-shirt', 'dress', 'jacket', 'coat', 'blazer',
    'pants', 'jeans', 'skirt', 'bag', 'handbag', 'shoes', 'sneakers', 'boutique', 'wardrobe', 'outfit', 'linen',
    'cotton', 'silk', 'fashionable', 'wear', 'garment', 'camiseta', 'vestido', 'roupa',
  ],
  joias: [
    'jewelry', 'jewellery', 'ring', 'gold', 'silver', 'diamond', 'necklace', 'pendant', 'earring', 'earrings',
    'bracelet', 'watch', 'gem', 'gemstone', 'luxury', 'pearl', 'anel', 'colar', 'brinco', 'pulseira', 'ouro',
  ],
  petshop: [
    'pet', 'dog', 'puppy', 'cat', 'kitten', 'kibble', 'dog food', 'cat food', 'collar', 'leash', 'toy',
    'grooming', 'shampoo', 'bowl', 'treats', 'animal', 'cachorro', 'gato', 'racao', 'coleira',
  ],
  cosmeticos: [
    'cosmetic', 'cosmetics', 'skincare', 'serum', 'lipstick', 'makeup', 'beauty', 'perfume', 'fragrance',
    'cream', 'lotion', 'moisturizer', 'cleanser', 'gloss', 'foundation', 'bottle', 'dropper', 'batom', 'creme',
  ],
};

const BILINGUAL_DISH_RULES: Array<[RegExp, string[]]> = [
  [/carpaccio.*(file|mignon|carne|bovino|beef|steak)/, ['beef carpaccio', 'steak carpaccio', 'carpaccio de carne']],
  [/carpaccio.*(salmao|salmon)/, ['salmon carpaccio', 'carpaccio de salmao']],
  [/carpaccio.*(polvo|octopus)/, ['octopus carpaccio', 'carpaccio de polvo']],
  [/\bcarpaccio\b/, ['beef carpaccio', 'carpaccio appetizer']],
  [/\bburrata\b/, ['burrata cheese', 'burrata salad tomato', 'queijo burrata']],
  [/\bbruschetta\b/, ['bruschetta tomato', 'italian bruschetta', 'bruschetta tomate']],
  [/\bcaprese\b/, ['caprese salad mozzarella tomato', 'salada caprese']],
  [/bacalhau/, ['codfish fritters', 'bolinho de bacalhau', 'bacalhau frito']],
  [/pastel/, ['brazilian pastel fried pastry', 'pastel frito brasileiro']],
  [/baiao/, ['baiao de dois', 'brazilian rice beans beef', 'comida brasileira']],
  [/feijoada|feijao/, ['feijoada brazilian stew', 'feijoada comida brasileira']],
  [/picanha|contrafile|alcatra|file mignon|bife|churrasco|costela/, ['grilled beef steak', 'sliced steak', 'churrasco carne grelhada']],
  [/ceviche/, ['fish ceviche', 'fresh ceviche']],
  [/tartar.*atum|tuna/, ['tuna tartare', 'tartar de atum']],
  [/sushi|sashimi/, ['sushi sashimi platter', 'japanese sashimi']],
  [/gyoza|guioza/, ['gyoza dumplings', 'japanese gyoza']],
  [/karaage/, ['chicken karaage', 'japanese fried chicken']],
  [/yakitori|robata|espetinho/, ['yakitori skewers', 'grilled skewers']],
  [/hamburguer|burger|smash/, ['gourmet cheeseburger', 'craft burger']],
  [/esfiha|kibe|quibe|homus|babaganoush|tabule|falafel/, ['middle eastern mezze platter', 'arabic appetizer']],
  [/pudim/, ['caramel flan dessert', 'pudim de leite']],
  [/tiramisu/, ['tiramisu dessert']],
  [/brownie|petit gateau|chocolate/, ['chocolate cake dessert']],
  [/caipirinha/, ['caipirinha lime cocktail']],
  [/chope|chopp|cerveja/, ['craft draft beer glass', 'cerveja artesanal']],
  [/highball|negroni|gin|spritz|coquetel|drink/, ['craft cocktail bar']],
  [/vinho|wine/, ['wine glass']],
  [/cafe|espresso|cappuccino/, ['espresso coffee cup']],
  [/risoto|risotto/, ['creamy risotto dish']],
  [/pasta|espaguete|fettuccine|nhoque|gnocchi|ravioli|lasanha/, ['italian pasta dish']],
  [/pizza/, ['artisan neapolitan pizza']],
  [/camarao|shrimp/, ['grilled shrimp dish']],
];

const BILINGUAL_STORE_RULES: Record<Exclude<StoreType, 'food'>, Array<[RegExp, string[]]>> = {
  roupas: [
    [/camiseta|t-shirt|tee|regata/, ['t-shirt fashion', 'cotton t-shirt studio']],
    [/camisa|linho|overshirt/, ['linen shirt fashion', 'button shirt apparel']],
    [/vestido|dress/, ['silk dress fashion', 'midi dress fashion']],
    [/calca|pantalona|jeans|denim/, ['tailored trousers fashion', 'denim jeans apparel']],
    [/blazer|jaqueta|casaco|coat|jacket/, ['blazer jacket fashion', 'tailored coat fashion']],
    [/saia|skirt/, ['pleated skirt fashion']],
    [/bolsa|bag|mochila/, ['leather handbag fashion']],
    [/tenis|sapato|sandalia|bota|shoe|sneaker/, ['minimalist sneakers fashion', 'leather shoes fashion']],
    [/cinto|oculos|bone|chapeu/, ['fashion accessories boutique']],
  ],
  joias: [
    [/anel|alianca|solitario|ring/, ['gold ring jewelry', 'diamond ring luxury']],
    [/colar|corrente|gargantilha|pingente|necklace/, ['gold necklace jewelry', 'diamond pendant jewelry']],
    [/brinco|argola|earring/, ['gold earrings jewelry', 'pearl earrings jewelry']],
    [/pulseira|bracelete|riviera|bracelet/, ['gold bracelet jewelry', 'luxury bracelet']],
    [/relogio|watch/, ['luxury wrist watch']],
    [/ouro|prata|diamante|perola|joia/, ['fine gold jewelry', 'minimalist jewelry']],
  ],
  petshop: [
    [/racao|nutricao|alimento|kibble|food/, ['dog food', 'cat food bowl']],
    [/petisco|biscoito|osso|snack|treat/, ['dog treats', 'pet snacks']],
    [/coleira|guia|peitoral|collar|leash/, ['dog collar', 'pet leash']],
    [/brinquedo|bola|corda|pelucia|mordedor|toy/, ['dog toy', 'cat toy']],
    [/shampoo|sabonete|banho|escova|perfume|higiene/, ['pet grooming shampoo', 'dog bath']],
    [/cama|casinha|tapete|comedouro|bebedouro/, ['pet bed', 'dog bowl']],
  ],
  cosmeticos: [
    [/batom|gloss|lip|labial|lipstick/, ['lipstick', 'matte lipstick cosmetic']],
    [/serum|vitamina c|acido|retinol|niacinamida/, ['skincare serum', 'vitamin c serum dropper']],
    [/hidratante|creme|gel|locao|protetor|moisturizer/, ['face cream cosmetic', 'skincare moisturizer jar']],
    [/perfume|parfum|colonia|fragrancia|body splash/, ['perfume bottle', 'luxury fragrance bottle']],
    [/paleta|sombra|blush|base|corretivo|rimel|mascara/, ['makeup palette', 'cosmetic foundation']],
    [/oleo|mascara capilar|shampoo|condicionador/, ['hair care oil bottle', 'botanical skincare']],
  ],
};

const PT_TO_EN_TOKENS: Record<string, string> = {
  carne: 'beef',
  bife: 'steak',
  file: 'beef tenderloin',
  mignon: 'tenderloin',
  frango: 'chicken',
  peixe: 'fish',
  salmao: 'salmon',
  atum: 'tuna',
  camarao: 'shrimp',
  polvo: 'octopus',
  queijo: 'cheese',
  tomate: 'tomato',
  manjericao: 'basil',
  pao: 'bread',
  salada: 'salad',
  sopa: 'soup',
  arroz: 'rice',
  feijao: 'beans',
  batata: 'potato',
  cogumelo: 'mushroom',
  cogumelos: 'mushrooms',
  chocolate: 'chocolate',
  morango: 'strawberry',
  limao: 'lime',
  vinho: 'wine',
  cerveja: 'beer',
  cafe: 'coffee',
  massa: 'pasta',
};

const STORE_PT_TO_EN_TOKENS: Record<string, string> = {
  camiseta: 't-shirt fashion',
  camisa: 'shirt fashion',
  vestido: 'dress fashion',
  calca: 'trousers fashion',
  blazer: 'blazer fashion',
  jaqueta: 'jacket fashion',
  bolsa: 'handbag fashion',
  tenis: 'sneakers fashion',
  sapato: 'shoes fashion',
  cinto: 'leather belt fashion',
  anel: 'gold ring jewelry',
  alianca: 'wedding ring jewelry',
  colar: 'gold necklace jewelry',
  brinco: 'gold earrings jewelry',
  pulseira: 'gold bracelet jewelry',
  pingente: 'pendant jewelry',
  relogio: 'luxury watch',
  racao: 'dog food',
  petisco: 'dog treats',
  coleira: 'dog collar',
  guia: 'dog leash',
  brinquedo: 'dog toy',
  shampoo: 'pet shampoo',
  batom: 'lipstick',
  gloss: 'lip gloss',
  serum: 'skincare serum',
  hidratante: 'moisturizer cream',
  creme: 'face cream cosmetic',
  perfume: 'perfume bottle',
  oleo: 'facial oil bottle',
  protetor: 'sunscreen bottle',
};

function translateTokensToEn(normExact: string, storeType: StoreType): string | null {
  const tokens = normExact.split(/\s+/).filter((t) => t.length >= 3 && !STOP_WORDS.has(t));
  const enTokens: string[] = [];
  const dict = storeType === 'food' ? PT_TO_EN_TOKENS : STORE_PT_TO_EN_TOKENS;
  for (const tok of tokens) {
    const mapped = dict[tok];
    if (mapped && !enTokens.includes(mapped)) {
      enTokens.push(mapped);
    }
  }
  if (enTokens.length === 0) return null;
  if (storeType === 'food') {
    return `${enTokens.slice(0, 3).join(' ')} dish`;
  }
  return enTokens.slice(0, 2).join(' ');
}

function isRelevantPhoto(
  altText: string,
  queryText: string,
  categoryText: string,
  storeType: StoreType = 'food'
): boolean {
  const normAlt = normalizeText(altText);
  if (!normAlt) return false;
  const normQuery = normalizeText(`${queryText} ${categoryText}`);

  if (storeType === 'food') {
    for (const blocked of NON_FOOD_BLOCKLIST) {
      if (normAlt.includes(blocked) && !normQuery.includes(blocked)) {
        return false;
      }
    }
    const queryTokens = normQuery.split(/\s+/).filter((t) => t.length >= 3 && !STOP_WORDS.has(t));
    if (queryTokens.some((tok) => normAlt.includes(tok))) {
      return true;
    }
    return CULINARY_CONTEXT_TERMS.some((term) => normAlt.includes(term));
  }

  for (const blocked of NON_STORE_BLOCKLIST) {
    if (normAlt.includes(blocked) && !normQuery.includes(blocked)) {
      return false;
    }
  }

  const queryTokens = normQuery.split(/\s+/).filter((t) => t.length >= 3 && !STOP_WORDS.has(t));
  if (queryTokens.some((tok) => normAlt.includes(tok))) {
    return true;
  }

  const domainTerms = STORE_CONTEXT_TERMS[storeType];
  return domainTerms.some((term) => normAlt.includes(term));
}

/**
 * Limpa o nome do item preservando a expressão exata principal
 * (ex: "Bolinho de Bacalhau (6 unid.)" -> "Bolinho de Bacalhau").
 */
export function cleanDishQuery(rawName: string): string {
  return rawName
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\b\d+\s*(unid\.?|un\.?|pcs?|ml|g|kg)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Gera variações bilíngues (EN + PT) de busca em ordem estrita de prioridade:
 * Para lojas (roupas/joias/petshop/cosmeticos), prioriza termos de busca em inglês (ex: "gold ring jewelry", "dog food", "lipstick", "t-shirt fashion").
 */
export function buildQueryCascade(
  rawQuery: string,
  rawCategory?: string,
  rawStoreType?: StoreType
): {
  dishQueries: string[];
  categoryQueries: string[];
} {
  const storeType = resolveStoreType(rawStoreType);
  const exact = cleanDishQuery(rawQuery);
  const normExact = normalizeText(exact);
  const dishQueries: string[] = [];
  const categoryQueries: string[] = [];

  if (storeType === 'food') {
    for (const [pattern, bilingualQueries] of BILINGUAL_DISH_RULES) {
      if (pattern.test(normExact)) {
        dishQueries.push(...bilingualQueries);
      }
    }
    if (exact) {
      dishQueries.push(exact);
    }
    const autoEn = translateTokensToEn(normExact, 'food');
    if (autoEn) {
      dishQueries.push(autoEn);
    }
    if (normExact.includes('baiao') || normExact.includes('feijao') || normExact.includes('feijoada')) {
      categoryQueries.push('comida brasileira', 'feijão');
    }

    const normCat = normalizeText(rawCategory || '');
    if (normCat) {
      categoryQueries.push(cleanDishQuery(rawCategory || ''));
      if (normCat.includes('petisco') || normCat.includes('boteco') || normCat.includes('compartilhar')) {
        categoryQueries.push('petisco brasileiro', 'bar appetizer');
      } else if (normCat.includes('entrada') && normCat.includes('fria')) {
        categoryQueries.push('cold appetizer gourmet', 'entrada fria gastronomia');
      } else if (normCat.includes('entrada')) {
        categoryQueries.push('restaurant appetizer', 'entrada restaurante');
      } else if (normCat.includes('brasil') || normCat.includes('nordest') || normCat.includes('mineir') || normCat.includes('tipic')) {
        categoryQueries.push('comida brasileira', 'brazilian food');
      } else if (normCat.includes('principal') || normCat.includes('carne') || normCat.includes('brasa')) {
        categoryQueries.push('grilled steak main dish', 'prato principal carne grelhada');
      } else if (normCat.includes('sobremesa') || normCat.includes('doce')) {
        categoryQueries.push('artisan dessert', 'sobremesa artesanal');
      } else if (normCat.includes('bebida') || normCat.includes('drink') || normCat.includes('saque') || normCat.includes('chope')) {
        categoryQueries.push('craft cocktail bar', 'coquetel drink bar');
      } else if (normCat.includes('burger') || normCat.includes('lanche')) {
        categoryQueries.push('gourmet burger', 'hamburguer artesanal');
      }
    }
  } else {
    const storeConfig = getStoreConfig(storeType);
    const rules = BILINGUAL_STORE_RULES[storeType];
    if (storeType === 'petshop' && exact) {
      dishQueries.push(`${exact} pet`);
    }
    for (const [pattern, enQueries] of rules) {
      if (pattern.test(normExact)) {
        dishQueries.push(...enQueries);
      }
    }
    const autoEn = translateTokensToEn(normExact, storeType);
    if (autoEn) {
      dishQueries.push(storeType === 'petshop' && !/\bpet\b/i.test(autoEn) ? `${autoEn} pet` : autoEn);
    }
    if (exact) {
      dishQueries.push(exact);
    }

    const normCat = normalizeText(rawCategory || '');
    if (normCat) {
      for (const [pattern, enQueries] of rules) {
        if (pattern.test(normCat)) {
          categoryQueries.push(...enQueries);
        }
      }
      categoryQueries.push(cleanDishQuery(rawCategory || ''));
    }
    categoryQueries.push(...storeConfig.imageSearchKeywords);
  }

  return {
    dishQueries: Array.from(new Set(dishQueries.filter((q) => q.length > 0))),
    categoryQueries: Array.from(new Set(categoryQueries.filter((q) => q.length > 0))),
  };
}

function stableHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

interface RankedCuratedEntry {
  entry: CuratedPhotoEntry;
  dishScore: number;
  catScore: number;
  totalScore: number;
  isExcluded: boolean;
}

function rankCuratedPhotos(
  dishQuery: string,
  category?: string,
  excludeSet: Set<string> = new Set(),
  rawStoreType?: StoreType
): RankedCuratedEntry[] {
  const storeType = resolveStoreType(rawStoreType);
  const normDish = normalizeText(cleanDishQuery(dishQuery));
  const dishTokens = normDish.split(/\s+/).filter((t) => t.length >= 3 && !STOP_WORDS.has(t));
  const normCat = normalizeText(category || '');
  const catTokens = normCat.split(/\s+/).filter((t) => t.length >= 3 && !STOP_WORDS.has(t));
  const querySeed = stableHash(`${storeType}|${normDish}|${normCat}`);

  const domainPool = STOCK_GALLERY.filter((entry) => (entry.storeType ?? 'food') === storeType);

  const scored = domainPool.map((entry) => {
    // Rejeita entradas incompatíveis explicitamente
    if (entry.negativeKeywords?.some((nk) => normDish.includes(normalizeText(nk)))) {
      return null;
    }

    let dishScore = 0;
    let catScore = 0;

    // 1) Correspondência exata de expressão do item/produto
    for (const term of entry.exactTerms) {
      const nt = normalizeText(term);
      if (normDish === nt || normDish.includes(nt) || (dishTokens.length > 0 && nt.includes(normDish))) {
        dishScore += 20;
      }
    }

    // 2) Palavras-chave específicas
    for (const kw of entry.keywords) {
      const nkw = normalizeText(kw);
      if (normDish.includes(nkw)) {
        dishScore += 8;
      } else if (dishTokens.some((tok) => nkw.includes(tok) || tok.includes(nkw))) {
        dishScore += 5;
      }
    }

    // 3) Fallback por categoria
    if (normCat) {
      for (const ch of entry.categoryHints) {
        const nch = normalizeText(ch);
        if (normCat === nch || normCat.includes(nch) || catTokens.some((tok) => tok === nch)) {
          catScore += 3;
        }
      }
    }

    // Para lojas (acervo enxuto de alta fidelidade por categoria), garante correspondência por domínio se nenhum token bater
    if (dishScore === 0 && catScore === 0) {
      if (storeType !== 'food') {
        catScore = 1;
      } else {
        return null;
      }
    }

    const totalScore = dishScore + catScore;
    const isExcluded = excludeSet.has(entry.url);
    const tieBreaker = stableHash(`${entry.id}:${querySeed}`);

    return { entry, dishScore, catScore, totalScore, isExcluded, tieBreaker };
  }).filter((item): item is RankedCuratedEntry & { tieBreaker: number } => item !== null);

  scored.sort((a, b) => {
    if (a.isExcluded !== b.isExcluded) {
      return a.isExcluded ? 1 : -1;
    }
    if (b.dishScore !== a.dishScore) return b.dishScore - a.dishScore;
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    return a.tieBreaker - b.tieBreaker;
  });

  return scored;
}

async function fetchUnsplashByQuery(
  q: string,
  perPage: number,
  dishContext: string,
  categoryContext: string,
  storeType: StoreType
): Promise<StockPhotoResult[]> {
  if (!process.env.UNSPLASH_ACCESS_KEY) return [];
  try {
    const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(q)}&per_page=${perPage}&orientation=squarish`;
    const resp = await fetch(url, {
      headers: {
        Authorization: `Client-ID ${process.env.UNSPLASH_ACCESS_KEY}`,
        'Accept-Version': 'v1',
      },
      signal: AbortSignal.timeout(4500),
    });
    if (!resp.ok) return [];
    const data = (await resp.json()) as {
      results?: Array<{
        id: string;
        alt_description?: string;
        description?: string;
        urls?: { small?: string; regular?: string };
        user?: { name?: string };
      }>;
    };
    const out: StockPhotoResult[] = [];
    for (const photo of data.results ?? []) {
      const desc = `${photo.alt_description || ''} ${photo.description || ''}`.trim();
      if (photo.urls?.small && isRelevantPhoto(desc, dishContext, categoryContext, storeType)) {
        out.push({
          id: `unsplash-${photo.id}`,
          url: photo.urls.small,
          thumbUrl: photo.urls.small,
          provider: 'unsplash',
          author: photo.user?.name || 'Unsplash',
          alt: photo.alt_description || q,
        });
      }
    }
    return out;
  } catch {
    return [];
  }
}

async function fetchPexelsByQuery(
  q: string,
  perPage: number,
  dishContext: string,
  categoryContext: string,
  storeType: StoreType
): Promise<StockPhotoResult[]> {
  if (!process.env.PEXELS_API_KEY) return [];
  try {
    const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(q)}&per_page=${perPage}&orientation=square`;
    const resp = await fetch(url, {
      headers: {
        Authorization: process.env.PEXELS_API_KEY,
      },
      signal: AbortSignal.timeout(4500),
    });
    if (!resp.ok) return [];
    const data = (await resp.json()) as {
      photos?: Array<{
        id: number;
        alt?: string;
        photographer?: string;
        src?: { medium?: string; small?: string };
      }>;
    };
    const out: StockPhotoResult[] = [];
    for (const photo of data.photos ?? []) {
      if (photo.src?.medium && isRelevantPhoto(photo.alt || '', dishContext, categoryContext, storeType)) {
        out.push({
          id: `pexels-${photo.id}`,
          url: photo.src.medium,
          thumbUrl: photo.src.small || photo.src.medium,
          provider: 'pexels',
          author: photo.photographer || 'Pexels',
          alt: photo.alt || q,
        });
      }
    }
    return out;
  } catch {
    return [];
  }
}

/**
 * Busca de imagens em 3 níveis rígidos por tipo de negócio (cardápio ou loja):
 * 1. Nome exato / termos em inglês do produto ou prato
 * 2. Fallback pela categoria ou palavras-chave do segmento em inglês
 * 3. Acervo curado local filtrado estritamente por storeType
 */
export async function searchStockPhotos(
  query: string,
  limitOrOptions: number | StockSearchOptions = 8
): Promise<StockPhotoResult[]> {
  const opts: StockSearchOptions =
    typeof limitOrOptions === 'number' ? { limit: limitOrOptions } : limitOrOptions;
  const limit = Math.max(1, Math.min(12, opts.limit ?? 8));
  const excludeSet = new Set((opts.exclude ?? []).filter(Boolean));
  const storeType = resolveStoreType(opts.storeType);
  const cleanQuery = cleanDishQuery(query);
  const category = (opts.category || '').trim();

  if (!cleanQuery && !category && storeType === 'food') {
    return [];
  }

  const { dishQueries, categoryQueries } = buildQueryCascade(cleanQuery, category, storeType);
  const collected: StockPhotoResult[] = [];
  const seenUrls = new Set<string>();

  const pushUnique = (items: StockPhotoResult[]) => {
    for (const item of items) {
      if (seenUrls.has(item.url) || excludeSet.has(item.url)) continue;
      seenUrls.add(item.url);
      collected.push(item);
      if (collected.length >= limit) break;
    }
  };

  // 1. Prioridade máxima: busca externa pelo nome/termo em inglês
  for (const term of dishQueries) {
    if (collected.length >= limit) break;
    const needed = limit - collected.length;
    const [uPhotos, pPhotos] = await Promise.all([
      fetchUnsplashByQuery(term, Math.min(10, needed + 4), cleanQuery, category, storeType),
      fetchPexelsByQuery(term, Math.min(10, needed + 4), cleanQuery, category, storeType),
    ]);
    pushUnique([...uPhotos, ...pPhotos]);
  }

  // 2. Fallback externo pela categoria se o nome não trouxe resultados suficientes
  if (collected.length === 0) {
    for (const catTerm of categoryQueries) {
      if (collected.length >= limit) break;
      const needed = limit - collected.length;
      const [uPhotos, pPhotos] = await Promise.all([
        fetchUnsplashByQuery(catTerm, Math.min(10, needed + 4), cleanQuery, category, storeType),
        fetchPexelsByQuery(catTerm, Math.min(10, needed + 4), cleanQuery, category, storeType),
      ]);
      pushUnique([...uPhotos, ...pPhotos]);
    }
  }

  // 3. Acervo curado local filtrado por storeType
  if (collected.length < limit) {
    const ranked = rankCuratedPhotos(cleanQuery, category, excludeSet, storeType);
    for (const item of ranked) {
      if (collected.length >= limit) break;
      if (seenUrls.has(item.entry.url) || item.isExcluded) continue;
      seenUrls.add(item.entry.url);
      collected.push({
        id: item.entry.id,
        url: item.entry.url,
        thumbUrl: item.entry.url,
        provider: 'acervo-local',
        author: item.entry.label,
        alt: cleanQuery || category || storeType,
      });
    }

    // Pet Shop: nunca reutiliza uma foto já usada no mesmo site
    if (storeType !== 'petshop' && collected.length < limit) {
      for (const item of ranked) {
        if (collected.length >= limit) break;
        if (seenUrls.has(item.entry.url)) continue;
        seenUrls.add(item.entry.url);
        collected.push({
          id: item.entry.id,
          url: item.entry.url,
          thumbUrl: item.entry.url,
          provider: 'acervo-local',
          author: item.entry.label,
          alt: cleanQuery || category || storeType,
        });
      }
    }
  }

  return collected.slice(0, limit);
}
