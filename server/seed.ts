/**
 * /server/seed.ts
 * Cria o cardápio de exemplo completo "Imai Izakaya" no MODELO 1 (Japonês),
 * demonstrando os 3 modos de imagem (automático, sem imagem/placeholder e seleção curada)
 * e gerando o snapshot HTML inicial em /menus/imai-izakaya.html.
 */
import { db, createFullMenu, getFullMenuBySlug } from './db.ts';
import { ensureDemoUser } from './auth.ts';
import { writePublishedMenuSnapshot } from './renderer.ts';

const PHOTO_SUSHI = '/src/assets/images/stock_sushi_carpaccio_1797041498473.jpg';
const PHOTO_GYOZA = '/src/assets/images/stock_izakaya_gyoza_1797041498489.jpg';
const PHOTO_ROBATA = '/src/assets/images/stock_robata_yakitori_1797041498462.jpg';
const PHOTO_BURGER = '/src/assets/images/stock_craft_burger_1797041499439.jpg';
const PHOTO_COCKTAIL = '/src/assets/images/stock_craft_cocktail_1797041500826.jpg';

export function seedInitialMenus(): void {
  const demoUser = ensureDemoUser();
  const existing = db.prepare('SELECT id FROM cardapios WHERE usuario_id = ? LIMIT 1').get(demoUser.id) as
    | { id: number }
    | undefined;

  if (existing) {
    // Atualiza URLs legadas do acervo antigo (/api/stock-photo/...) para as fotos reais caso já existam no SQLite
    db.prepare("UPDATE itens SET imagem_url = ? WHERE imagem_url LIKE '/api/stock-photo/sushi%'").run(PHOTO_SUSHI);
    db.prepare("UPDATE itens SET imagem_url = ? WHERE imagem_url LIKE '/api/stock-photo/ramen%'").run(PHOTO_GYOZA);
    db.prepare("UPDATE itens SET imagem_url = ? WHERE imagem_url LIKE '/api/stock-photo/yakitori%'").run(PHOTO_ROBATA);
    db.prepare("UPDATE itens SET imagem_url = ? WHERE imagem_url LIKE '/api/stock-photo/drink%'").run(PHOTO_COCKTAIL);

    const imai = getFullMenuBySlug('imai-izakaya');
    if (imai) {
      writePublishedMenuSnapshot(imai);
    }
    const vila = getFullMenuBySlug('bistro-vila-clara');
    if (vila) {
      writePublishedMenuSnapshot(vila);
    }
    return;
  }

  // 1) Exemplo Principal — MODELO 1 (Japonês): Imai Izakaya
  const imaiMenu = createFullMenu({
    usuario_id: demoUser.id,
    nome_restaurante: 'Imai Izakaya',
    subtitulo: 'Izakaya Contemporâneo & Robata no Fogo de Carvão',
    descricao_experiencia:
      'Inspirado nas vielas de Tóquio, o Imai Izakaya combina cortes de peixes frescos, espetos assados na brasa de binchotan e saquês artesanais selecionados para compartilhar.',
    endereco: 'Rua Harmonia, 412 · Vila Madalena, São Paulo',
    horario_funcionamento: 'Terça a Domingo · 18h30 às 23h45',
    modelo_tema: 'japones',
    cor_destaque: '#d4af37',
    modo_imagem: 'pick',
    publicado: true,
    categorias: [
      {
        nome: 'Entradas Frias',
        nome_traduzido: '冷たい前菜',
        icone: 'snowflake',
        descricao: 'Lâminas delicadas, tartares e marinados cítricos preparados na hora no balcão.',
        itens: [
          {
            nome: 'Carpaccio de Salmão Trufado',
            descricao: 'Fatias finas de salmão fresco, azeite de trufas brancas, flor de sal, raspas de limão siciliano e brotos.',
            preco: 58.0,
            imagem_url: PHOTO_SUSHI,
            imagem_fonte: 'stock',
            mais_pedido: true,
            especialidade: true,
          },
          {
            nome: 'Tartar de Atum Bluefin com Abacate',
            descricao: 'Atum picado na ponta da faca, shoyu envelhecido, gergelim tostado, abacate cremoso e chips de nori.',
            preco: 64.0,
            imagem_url: PHOTO_SUSHI,
            imagem_fonte: 'stock',
            mais_pedido: true,
            especialidade: false,
          },
          {
            nome: 'Sunomono Especial de Polvo',
            descricao: 'Pepino japonês agridoce com fatias tenras de polvo cozido no saquê e kani-kama artesanal.',
            preco: 39.0,
            imagem_url: '', // Demonstra placeholder elegante texturizado com ícone SVG
            imagem_fonte: 'none',
            mais_pedido: false,
            especialidade: false,
          },
          {
            nome: 'Edamame no Sal Marinho e Togarashi',
            descricao: 'Vagens de soja verde cozidas no vapor, finalizadas com sal marinho em flocos e pimenta japonesa.',
            preco: 28.0,
            imagem_url: PHOTO_GYOZA,
            imagem_fonte: 'stock',
            mais_pedido: false,
            especialidade: false,
          },
        ],
      },
      {
        nome: 'Entradas Quentes',
        nome_traduzido: '温かい前菜',
        icone: 'flame',
        descricao: 'Petiscos fumegantes de cozinha quente, perfeitos para abrir a noite.',
        itens: [
          {
            nome: 'Gyoza Suíno na Chapa (6 unid.)',
            descricao: 'Massa fina selada até ficar crocante na base, recheio de copa lombo, gengibre e cebolinha com molho ponzu.',
            preco: 38.0,
            imagem_url: PHOTO_GYOZA,
            imagem_fonte: 'stock',
            mais_pedido: true,
            especialidade: false,
          },
          {
            nome: 'Karaage Crocante com Mayo de Yuzu',
            descricao: 'Sobrecoxas marinadas no alho e shoyu por 24h, empanadas no amido e servidas com maionese cítrica.',
            preco: 44.0,
            imagem_url: PHOTO_GYOZA,
            imagem_fonte: 'stock',
            mais_pedido: true,
            especialidade: true,
          },
          {
            nome: 'Nasu Dengaku (Berinjela ao Missô)',
            descricao: 'Berinjela assada e caramelizada com pasta doce de missô branco, saquê mirin e gergelim torrado.',
            preco: 36.0,
            imagem_url: '',
            imagem_fonte: 'none',
            mais_pedido: false,
            especialidade: true,
          },
          {
            nome: 'Katsu Sando de Wagyu',
            descricao: 'Pão shokupan tostado na manteiga, contrafilé wagyu empanado em panko e molho tonkatsu da casa.',
            preco: 89.0,
            imagem_url: PHOTO_BURGER,
            imagem_fonte: 'stock',
            mais_pedido: false,
            especialidade: true,
          },
        ],
      },
      {
        nome: 'Robata & Espetos',
        nome_traduzido: '炉端焼き・串',
        icone: 'beef',
        descricao: 'Assados lentamente no carvão binchotan com tare da casa ou sal marinho.',
        itens: [
          {
            nome: 'Yakitori Negima (Coxa & Alho-Poró)',
            descricao: 'Dois espetos tradicionais de frango caipira intercalados com alho-poró tostado e glacê tare.',
            preco: 32.0,
            imagem_url: PHOTO_ROBATA,
            imagem_fonte: 'stock',
            mais_pedido: true,
            especialidade: false,
          },
          {
            nome: 'Barriga de Porco Glaceada no Missô',
            descricao: 'Pancetta cozida em baixa temperatura e finalizada na brasa com mel de flor de laranjeira.',
            preco: 46.0,
            imagem_url: PHOTO_ROBATA,
            imagem_fonte: 'stock',
            mais_pedido: false,
            especialidade: true,
          },
          {
            nome: 'Cogumelos Shiitake na Manteiga de Shoyu',
            descricao: 'Espeto de shiitakes frescos assados na brasa com manteiga noisette e cebolinha picada.',
            preco: 30.0,
            imagem_url: '',
            imagem_fonte: 'none',
            mais_pedido: false,
            especialidade: false,
          },
        ],
      },
      {
        nome: 'Saquês & Coquetéis',
        nome_traduzido: '日本酒・カクテル',
        icone: 'wine',
        descricao: 'Carta curada de saquês Junmai, highballs japoneses e coquetéis autorais.',
        itens: [
          {
            nome: 'Yuzu Highball',
            descricao: 'Whisky japonês single malt, cordial artesanal de yuzu fresco, água com gás ultrafina e gelo cristalino.',
            preco: 48.0,
            imagem_url: PHOTO_COCKTAIL,
            imagem_fonte: 'stock',
            mais_pedido: true,
            especialidade: true,
          },
          {
            nome: 'Junmai Daiginjo (Taça 120ml)',
            descricao: 'Saquê premium de arroz polido a 45%, notas florais de pêra e finalização limpa e sedosa.',
            preco: 54.0,
            imagem_url: PHOTO_COCKTAIL,
            imagem_fonte: 'stock',
            mais_pedido: false,
            especialidade: true,
          },
          {
            nome: 'Matcha Tonic Sem Álcool',
            descricao: 'Chá verde ceremonial batido na hora sobre água tônica botânica e lâmina de gengibre.',
            preco: 26.0,
            imagem_url: PHOTO_COCKTAIL,
            imagem_fonte: 'stock',
            mais_pedido: false,
            especialidade: false,
          },
        ],
      },
    ],
  });

  writePublishedMenuSnapshot(imaiMenu);

  // 2) Exemplo secundário (Modo B: Sem imagens — Layout Limpo, Modelo 2 Brasileiro)
  const minimalExample = createFullMenu({
    usuario_id: demoUser.id,
    nome_restaurante: 'Bistrô Vila Clara',
    subtitulo: 'Cozinha Brasileira Sazonal',
    descricao_experiencia: 'Ingredientes de pequenos produtores paulistas em um cardápio enxuto e minimalista.',
    endereco: 'Alameda Tietê, 198 · Jardins, São Paulo',
    horario_funcionamento: 'Quarta a Sábado · 12h às 23h',
    modelo_tema: 'brasileiro',
    cor_destaque: '#facc15',
    modo_imagem: 'none',
    publicado: true,
    categorias: [
      {
        nome: 'Para Compartilhar',
        nome_traduzido: 'Da Roça & Mar',
        icone: 'leaf',
        descricao: 'Porções pensadas para abrir o apetite no centro da mesa.',
        itens: [
          {
            nome: 'Dadinho de Tapioca com Melado Picante',
            descricao: 'Queijo coalho curado e tapioca granulada servidos crocantes com redução de pimenta dedo-de-moça.',
            preco: 34.0,
            imagem_url: '',
            imagem_fonte: 'none',
            mais_pedido: true,
            especialidade: false,
          },
          {
            nome: 'Croqueta de Costela no Bafo',
            descricao: 'Desfiada por 10 horas, empanada em farinha de mandioca fina e aioli de limão cravo.',
            preco: 42.0,
            imagem_url: '',
            imagem_fonte: 'none',
            mais_pedido: true,
            especialidade: true,
          },
        ],
      },
      {
        nome: 'Pratos da Casa',
        nome_traduzido: 'Fogo & Panelas',
        icone: 'flame',
        descricao: 'Clássicos brasileiros com técnica contemporânea.',
        itens: [
          {
            nome: 'Baião de Dois com Carne de Sol',
            descricao: 'Feijão fradinho, arroz da terra, queijo coalho grelhado, manteiga de garrafa e picles de maxixe.',
            preco: 74.0,
            imagem_url: '',
            imagem_fonte: 'none',
            mais_pedido: true,
            especialidade: true,
          },
        ],
      },
    ],
  });

  writePublishedMenuSnapshot(minimalExample);
}
