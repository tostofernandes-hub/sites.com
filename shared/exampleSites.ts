/**
 * /shared/exampleSites.ts
 * Dados fictícios fixos para o cartão "Site de exemplo" em cada aba
 * (Meus Cardápios, Loja de Roupas, Joias, Pet Shop, Cosméticos e Agendamentos).
 * Nenhum dado aqui é salvo no Firestore, aparece no Admin ou entra em estatísticas.
 */
import type { FullMenu, MenuCategory, MenuItem, StoreType } from '../client/types.ts';
import { THEME_CATALOG } from '../client/types.ts';
import {
  AGENDA_VISUAL_MODELS,
  createDefaultWeeklySchedule,
  getBusinessTypeConfig,
  type AgendaBusinessType,
  type AgendaDoc,
  type AgendaReview,
  type AgendaVisualModel,
} from './agendamentoModels.ts';
import { pickRandomExampleRecebimento } from './storeOrders.ts';
import { resolveStoreVisualModel } from './storeTypes.ts';

const NOW_ISO = '2026-01-15T12:00:00.000Z';

function makeItem(
  id: string,
  nome: string,
  descricao: string,
  preco: number,
  imagem_url: string,
  opts?: {
    popular?: boolean;
    specialty?: boolean;
    ordem?: number;
    para?: MenuItem['para'];
    porte_peso?: string;
    tamanhos?: MenuItem['tamanhos'];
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
): MenuItem {
  return {
    id,
    nome,
    descricao,
    preco,
    imagem_url,
    imagem_fonte: imagem_url ? 'stock' : 'none',
    mais_pedido: Boolean(opts?.popular),
    especialidade: Boolean(opts?.specialty),
    ordem: opts?.ordem ?? 0,
    ...(opts?.para ? { para: opts.para } : {}),
    ...(opts?.porte_peso ? { porte_peso: opts.porte_peso } : {}),
    ...(opts?.tamanhos && opts.tamanhos.length ? { tamanhos: opts.tamanhos } : {}),
    ...(opts?.cores && opts.cores.length ? { cores: opts.cores } : {}),
    ...(opts?.material ? { material: opts.material } : {}),
    ...(opts?.embalagem_presente_preco !== undefined
      ? { embalagem_presente_preco: opts.embalagem_presente_preco }
      : {}),
    ...(opts?.volume ? { volume: opts.volume } : {}),
    ...(opts?.tipo_pele ? { tipo_pele: opts.tipo_pele } : {}),
    ...(opts?.tom ? { tom: opts.tom } : {}),
    ...(opts?.vegetariano === true ? { vegetariano: true } : {}),
    ...(opts?.picante === true ? { picante: true } : {}),
    ...(opts?.sem_gluten === true ? { sem_gluten: true } : {}),
    ...(opts?.alcoolico === true ? { alcoolico: true } : {}),
    ...(opts?.serve_pessoas !== undefined ? { serve_pessoas: opts.serve_pessoas } : {}),
  };
}

function buildMenuExample(params: {
  id: string;
  slug: string;
  nome_restaurante: string;
  subtitulo: string;
  descricao_experiencia: string;
  endereco: string;
  horario_funcionamento: string;
  store_type: StoreType;
  modelo_tema: FullMenu['modelo_tema'];
  visual_model?: string;
  cor_destaque: string;
  giftWrapPrice?: number;
  categorias: MenuCategory[];
}): FullMenu {
  const total_itens = params.categorias.reduce((sum, cat) => sum + cat.itens.length, 0);
  const itens_com_imagem = params.categorias.reduce(
    (sum, cat) => sum + cat.itens.filter((it) => Boolean(it.imagem_url)).length,
    0
  );

  return {
    id: params.id,
    usuario_id: 'example-owner',
    slug: params.slug,
    nome_restaurante: params.nome_restaurante,
    subtitulo: params.subtitulo,
    descricao_experiencia: params.descricao_experiencia,
    endereco: params.endereco,
    horario_funcionamento: params.horario_funcionamento,
    modelo_tema: params.modelo_tema,
    visual_model: params.visual_model,
    store_type: params.store_type,
    cor_destaque: params.cor_destaque,
    modo_imagem: 'all',
    reviews_enabled: 1,
    reviewsEnabled: true,
    ...(params.giftWrapPrice !== undefined ? { giftWrapPrice: params.giftWrapPrice } : {}),
    publicado: 0,
    criado_em: NOW_ISO,
    atualizado_em: NOW_ISO,
    stats: {
      total_itens,
      itens_com_imagem,
      itens_sem_imagem: total_itens - itens_com_imagem,
      total_categorias: params.categorias.length,
    },
    categorias: params.categorias,
  };
}

const FOOD_EXAMPLES: FullMenu[] = [
  buildMenuExample({
    id: 'ex-food-japones',
    slug: 'exemplo-kuro-izakaya',
    nome_restaurante: 'Kuro Izakaya',
    subtitulo: 'Cozinha japonesa contemporânea na brasa',
    descricao_experiencia:
      'Cortes frescos do dia, espetos no carvão binchotan e coquetéis autorais com cítricos japoneses em ambiente intimista.',
    endereco: 'Rua Harmonia, 412 · Vila Madalena, São Paulo',
    horario_funcionamento: 'Terça a domingo · 18h30 às 23h30',
    store_type: 'food',
    modelo_tema: 'japones',
    cor_destaque: '#d4af37',
    categorias: [
      {
        id: 'ex-jp-c1',
        nome: 'Entradas Frias',
        nome_traduzido: 'Sashimi & Crudos',
        icone: 'snowflake',
        descricao: 'Lâminas finas e temperos delicados da casa.',
        ordem: 0,
        itens: [
          makeItem(
            'ex-jp-1',
            'Carpaccio de Salmão Trufado',
            'Salmão curado por 4 horas com azeite trufado, raspas de limão siciliano e flor de sal.',
            62,
            '/src/assets/images/stock_sushi_carpaccio_1797041498473.jpg',
            { popular: true, ordem: 0 }
          ),
          makeItem(
            'ex-jp-2',
            'Tartar de Atum com Yuzu',
            'Cubos de atum fresco, abacate, gergelim tostado e crocância de nori.',
            68,
            '/src/assets/images/stock_ceviche_salada_1797042970870.jpg',
            { specialty: true, ordem: 1 }
          ),
          makeItem(
            'ex-jp-3',
            'Ususukuri de Peixe Branco',
            'Lâminas translúcidas ao ponzu artesanal de laranja-da-terra e cebolinha.',
            56,
            '/src/assets/images/stock_sushi_carpaccio_1797041498473.jpg',
            { ordem: 2 }
          ),
        ],
      },
      {
        id: 'ex-jp-c2',
        nome: 'Brasa & Quentes',
        nome_traduzido: 'Robatayaki',
        icone: 'flame',
        descricao: 'Preparos saídos direto da chapa e do carvão.',
        ordem: 1,
        itens: [
          makeItem(
            'ex-jp-4',
            'Gyoza Suíno na Chapa',
            'Seis unidades feitas na casa com crosta dourada, óleo de pimenta suave e molho da casa.',
            42,
            '/src/assets/images/stock_izakaya_gyoza_1797041498489.jpg',
            { popular: true, picante: true, ordem: 0 }
          ),
          makeItem(
            'ex-jp-5',
            'Yakitori de Sobrecoxa',
            'Espeto grelhado lentamente no tarê defumado com toque de sansho.',
            36,
            '/src/assets/images/stock_robata_yakitori_1797041498462.jpg',
            { specialty: true, ordem: 1 }
          ),
          makeItem(
            'ex-jp-6',
            'Robata de Shiitake e Miso',
            'Cogumelos frescos glaceados em missô branco e manteiga de gengibre. Opção vegetariana.',
            38,
            '/src/assets/images/stock_robata_yakitori_1797041498462.jpg',
            { vegetariano: true, ordem: 2 }
          ),
        ],
      },
      {
        id: 'ex-jp-c3',
        nome: 'Drinks & Saques',
        nome_traduzido: 'Coquetelaria',
        icone: 'wine',
        descricao: 'Autorais refrescantes pensados para harmonizar.',
        ordem: 2,
        itens: [
          makeItem(
            'ex-jp-7',
            'Yuzu Highball',
            'Whisky japonês, cordial de yuzu, tônica seca e gelo cristalino.',
            48,
            '/src/assets/images/stock_craft_cocktail_1797041500826.jpg',
            { popular: true, alcoolico: true, ordem: 0 }
          ),
          makeItem(
            'ex-jp-8',
            'Matcha Sour da Casa',
            'Gin botânico, matcha cerimonial, limão tahiti e espuma cítrica.',
            46,
            '/src/assets/images/stock_craft_cocktail_1797041500826.jpg',
            { alcoolico: true, ordem: 1 }
          ),
          makeItem(
            'ex-jp-9',
            'Chá Verde Gelado com Pêssego',
            'Infusão fria sem álcool com toque suave de pêssego branco.',
            24,
            '/src/assets/images/stock_chope_caipirinha_1797042971127.jpg',
            { ordem: 2 }
          ),
        ],
      },
    ],
  }),

  buildMenuExample({
    id: 'ex-food-brasileiro',
    slug: 'exemplo-casa-brasa-raiz',
    nome_restaurante: 'Casa Brasa & Raiz',
    subtitulo: 'Culinária brasileira de quintal e fogo lento',
    descricao_experiencia:
      'Receitas afetivas feitas com ingredientes regionais, grelha de lenha frutífera e mesa farta para compartilhar.',
    endereco: 'Rua das Laranjeiras, 208 · Belo Horizonte',
    horario_funcionamento: 'Quarta a domingo · 12h às 23h',
    store_type: 'food',
    modelo_tema: 'brasileiro',
    cor_destaque: '#facc15',
    categorias: [
      {
        id: 'ex-br-c1',
        nome: 'Petiscos da Casa',
        nome_traduzido: 'Para abrir a mesa',
        icone: 'utensils',
        descricao: 'Clássicos crocantes que chegam quentes à mesa.',
        ordem: 0,
        itens: [
          makeItem(
            'ex-br-1',
            'Bolinho de Bacalhau da Vó',
            'Seis unidades macias por dentro e sequinhas por fora com aioli de limão cravo.',
            46,
            '/src/assets/images/stock_bolinho_bacalhau_1797042970269.jpg',
            { popular: true, ordem: 0 }
          ),
          makeItem(
            'ex-br-2',
            'Pastel de Carne Seca com Catupiry',
            'Massa artesanal fina recheada com carne seca desfiada e cebola caramelizada.',
            39,
            '/src/assets/images/stock_pastel_crocante_1797042969924.jpg',
            { popular: true, ordem: 1 }
          ),
          makeItem(
            'ex-br-3',
            'Salada Verde com Manga e Castanha',
            'Folhas orgânicas, manga grelhada, queijo coalho e vinagrete de maracujá. Vegetariana e sem glúten.',
            38,
            '/src/assets/images/stock_ceviche_salada_1797042970870.jpg',
            { vegetariano: true, sem_gluten: true, ordem: 2 }
          ),
        ],
      },
      {
        id: 'ex-br-c2',
        nome: 'Principais na Brasa',
        nome_traduzido: 'Do fogo',
        icone: 'beef',
        descricao: 'Cortes selecionados e acompanhamentos de fazenda.',
        ordem: 1,
        itens: [
          makeItem(
            'ex-br-4',
            'Picanha na Chapa com Farofa',
            'Corte nobre fatiado ao ponto com manteiga de garrafa, mandioca frita e vinagrete. Serve 2.',
            128,
            '/src/assets/images/stock_picanha_brasileira_1797042970668.jpg',
            { specialty: true, popular: true, serve_pessoas: 2, ordem: 0 }
          ),
          makeItem(
            'ex-br-5',
            'Cupim Assado 12 Horas',
            'Desmanchando no garfo, servido com arroz biro-biro e banana-da-terra assada.',
            112,
            '/src/assets/images/stock_picanha_brasileira_1797042970668.jpg',
            { specialty: true, ordem: 1 }
          ),
          makeItem(
            'ex-br-6',
            'Espetinho de Legumes Defumados',
            'Abobrinha, berinjela, pimentão e queijo coalho ao azeite de ervas.',
            54,
            '/src/assets/images/stock_robata_yakitori_1797041498462.jpg',
            { ordem: 2 }
          ),
        ],
      },
      {
        id: 'ex-br-c3',
        nome: 'Sobremesas & Bebidas',
        nome_traduzido: 'Finalização',
        icone: 'cake',
        descricao: 'Doces de infância e refrescos gelados.',
        ordem: 2,
        itens: [
          makeItem(
            'ex-br-7',
            'Pudim de Leite Condensado',
            'Textura aveludada sem furinhos, calda de caramelo âmbar feita na hora.',
            28,
            '/src/assets/images/stock_sobremesa_pudim_1797042970956.jpg',
            { popular: true, ordem: 0 }
          ),
          makeItem(
            'ex-br-8',
            'Caipirinha de Limão Cravo',
            'Cachaça artesanal envelhecida em amburana, limão fresco e açúcar demerara.',
            32,
            '/src/assets/images/stock_chope_caipirinha_1797042971127.jpg',
            { alcoolico: true, ordem: 1 }
          ),
          makeItem(
            'ex-br-9',
            'Chope Pilsen Gelado 500ml',
            'Cervejaria local com colarinho cremoso e serviço na caneca trincando.',
            22,
            '/src/assets/images/stock_chope_caipirinha_1797042971127.jpg',
            { alcoolico: true, ordem: 2 }
          ),
        ],
      },
    ],
  }),

  buildMenuExample({
    id: 'ex-food-arabe',
    slug: 'exemplo-al-zahar-mezzes',
    nome_restaurante: 'Al-Zahar Mezzes',
    subtitulo: 'Cozinha libanesa artesanal e forno à lenha',
    descricao_experiencia:
      'Pastas frescas batidas diariamente, especiarias do Levante, pães assados na pedra e hospitalidade para dividir.',
    endereco: 'Alameda Campinas, 890 · Jardins, São Paulo',
    horario_funcionamento: 'Terça a domingo · 12h às 22h30',
    store_type: 'food',
    modelo_tema: 'arabe',
    cor_destaque: '#d97736',
    categorias: [
      {
        id: 'ex-ar-c1',
        nome: 'Mezzes Frios',
        nome_traduzido: 'Pastas & Saladas',
        icone: 'leaf',
        descricao: 'Acompanham pão pita quentinho recém-saído do forno.',
        ordem: 0,
        itens: [
          makeItem(
            'ex-ar-1',
            'Degustação de Mezzes Clássicos',
            'Homus, babaganuche defumado, coalhada seca, tabule e azeite extravirgem com zaatar. Serve 2.',
            74,
            '/src/assets/images/stock_arab_mezze_1797041499585.jpg',
            { popular: true, specialty: true, serve_pessoas: 2, ordem: 0 }
          ),
          makeItem(
            'ex-ar-2',
            'Homus com Cordeiro e Pinoli',
            'Pasta aveludada de grão-de-bico coberta com cordeiro salteado nas sete especiarias.',
            58,
            '/src/assets/images/stock_arab_mezze_1797041499585.jpg',
            { popular: true, ordem: 1 }
          ),
          makeItem(
            'ex-ar-3',
            'Fattoush da Casa',
            'Salada fresca com rabanete, romã, hortelã, sumagre e lascas de pão crocante. Vegetariana.',
            42,
            '/src/assets/images/stock_ceviche_salada_1797042970870.jpg',
            { vegetariano: true, ordem: 2 }
          ),
        ],
      },
      {
        id: 'ex-ar-c2',
        nome: 'Forno & Grelha',
        nome_traduzido: 'Quentes',
        icone: 'flame',
        descricao: 'Esfihas abertas e espetos assados na brasa.',
        ordem: 1,
        itens: [
          makeItem(
            'ex-ar-4',
            'Kafta na Brasa com Tahine',
            'Carne temperada com salsinha, hortelã e especiarias acompanhada de arroz com lentilha.',
            68,
            '/src/assets/images/stock_robata_yakitori_1797041498462.jpg',
            { specialty: true, ordem: 0 }
          ),
          makeItem(
            'ex-ar-5',
            'Dupla de Esfihas Folhadas',
            'Massa amanteigada recheada com carne temperada ao melaço de romã.',
            34,
            '/src/assets/images/stock_pastel_crocante_1797042969924.jpg',
            { ordem: 1 }
          ),
          makeItem(
            'ex-ar-6',
            'Kibe Frito Recheado',
            'Quatro unidades crocantes com recheio de nozes e cebola caramelizada.',
            38,
            '/src/assets/images/stock_bolinho_bacalhau_1797042970269.jpg',
            { popular: true, ordem: 2 }
          ),
        ],
      },
      {
        id: 'ex-ar-c3',
        nome: 'Doces & Bebidas',
        nome_traduzido: 'Tradição',
        icone: 'wine',
        descricao: 'Sabores florais de água de laranjeira e hortelã.',
        ordem: 2,
        itens: [
          makeItem(
            'ex-ar-7',
            'Malabie com Calda de Damasco',
            'Manjar cremoso de água de rosas finalizado com pistache triturado.',
            30,
            '/src/assets/images/stock_sobremesa_pudim_1797042970956.jpg',
            { ordem: 0 }
          ),
          makeItem(
            'ex-ar-8',
            'Limonada Árabe com Hortelã',
            'Batida na hora com limão siciliano, folhas frescas de hortelã e gelo.',
            22,
            '/src/assets/images/stock_chope_caipirinha_1797042971127.jpg',
            { popular: true, ordem: 1 }
          ),
          makeItem(
            'ex-ar-9',
            'Arak Sour com Cardamomo',
            'Destilado de anis suavizado com cítricos e xarope leve de cardamomo.',
            44,
            '/src/assets/images/stock_craft_cocktail_1797041500826.jpg',
            { alcoolico: true, ordem: 2 }
          ),
        ],
      },
    ],
  }),

  buildMenuExample({
    id: 'ex-food-neutro',
    slug: 'exemplo-atelier-mesa',
    nome_restaurante: 'Atelier Mesa',
    subtitulo: 'Bistrô sazonal e cozinha autoral leve',
    descricao_experiencia:
      'Menu enxuto que acompanha o ritmo das estações, com ingredientes orgânicos de pequenos produtores locais.',
    endereco: 'Rua Barão da Torre, 355 · Ipanema, Rio de Janeiro',
    horario_funcionamento: 'Segunda a sábado · 12h às 22h',
    store_type: 'food',
    modelo_tema: 'neutro',
    cor_destaque: '#1a1a1a',
    categorias: [
      {
        id: 'ex-nt-c1',
        nome: 'Entradas',
        nome_traduzido: 'Sazonais',
        icone: 'leaf',
        descricao: 'Combinações frescas e leves para começar.',
        ordem: 0,
        itens: [
          makeItem(
            'ex-nt-1',
            'Ceviche de Peixe do Dia',
            'Leche de tigre suave, milho tostado, coentro fresco e cebola roxa marinada. Sem glúten.',
            58,
            '/src/assets/images/stock_ceviche_salada_1797042970870.jpg',
            { popular: true, sem_gluten: true, ordem: 0 }
          ),
          makeItem(
            'ex-nt-2',
            'Carpaccio de Salmão com Alcaparras',
            'Ervas finas, azeite de limão e torradinhas de pão de fermentação natural.',
            60,
            '/src/assets/images/stock_sushi_carpaccio_1797041498473.jpg',
            { ordem: 1 }
          ),
          makeItem(
            'ex-nt-3',
            'Croquete Cremoso de Peixe',
            'Empanado em panko leve, acompanhado de emulsão de ervas frescas.',
            42,
            '/src/assets/images/stock_bolinho_bacalhau_1797042970269.jpg',
            { ordem: 2 }
          ),
        ],
      },
      {
        id: 'ex-nt-c2',
        nome: 'Pratos Principais',
        nome_traduzido: 'Cozinha',
        icone: 'utensils',
        descricao: 'Preparos equilibrados com técnica clássica.',
        ordem: 1,
        itens: [
          makeItem(
            'ex-nt-4',
            'Bife de Chorizo ao Molho de Vinho',
            'Servido com purê de mandioquinha sedoso e aspargos grelhados.',
            118,
            '/src/assets/images/stock_picanha_brasileira_1797042970668.jpg',
            { specialty: true, popular: true, ordem: 0 }
          ),
          makeItem(
            'ex-nt-5',
            'Tartine de Cogumelos Selvagens',
            'Pão rústico na chapa, creme de ricota temperada e tomilho fresco.',
            64,
            '/src/assets/images/stock_arab_mezze_1797041499585.jpg',
            { ordem: 1 }
          ),
          makeItem(
            'ex-nt-6',
            'Trio de Espetos Artesanais',
            'Proteínas da estação marinadas em ervas mediterrâneas e legumes assados.',
            82,
            '/src/assets/images/stock_robata_yakitori_1797041498462.jpg',
            { ordem: 2 }
          ),
        ],
      },
      {
        id: 'ex-nt-c3',
        nome: 'Doces & Drinks',
        nome_traduzido: 'Mesa Doce',
        icone: 'cake',
        descricao: 'Clássicos reinterpretados e taças frescas.',
        ordem: 2,
        itens: [
          makeItem(
            'ex-nt-7',
            'Pudim de Baunilha do Cerrado',
            'Receita leve com fava natural e caramelo salgado.',
            32,
            '/src/assets/images/stock_sobremesa_pudim_1797042970956.jpg',
            { popular: true, ordem: 0 }
          ),
          makeItem(
            'ex-nt-8',
            'Spritz Botânico da Casa',
            'Vermute seco, espumante brut e casca de laranja-bahia.',
            42,
            '/src/assets/images/stock_craft_cocktail_1797041500826.jpg',
            { alcoolico: true, ordem: 1 }
          ),
          makeItem(
            'ex-nt-9',
            'Água Saborizada de Cítricos',
            'Preparada com água com gás, alecrim fresco e limão siciliano.',
            18,
            '/src/assets/images/stock_chope_caipirinha_1797042971127.jpg',
            { ordem: 2 }
          ),
        ],
      },
    ],
  }),

  buildMenuExample({
    id: 'ex-food-bar-hamburgueria',
    slug: 'exemplo-brava-smash-beer',
    nome_restaurante: 'Brava Smash & Beer',
    subtitulo: 'Burgers na chapa, petiscos crocantes e torneiras',
    descricao_experiencia:
      'Blend bovino moído diariamente, pão brioche selado na manteiga e chope artesanal tirado direto da câmara fria.',
    endereco: 'Rua Augusta, 1420 · Consolação, São Paulo',
    horario_funcionamento: 'Terça a domingo · 18h às 01h',
    store_type: 'food',
    modelo_tema: 'bar-hamburgueria',
    cor_destaque: '#ff5a1f',
    categorias: [
      {
        id: 'ex-bh-c1',
        nome: 'Burgers Artesanais',
        nome_traduzido: 'Na chapa',
        icone: 'beef',
        descricao: 'Servidos no pão brioche amanteigado.',
        ordem: 0,
        itens: [
          makeItem(
            'ex-bh-1',
            'Brava Duplo Bacon Smash',
            'Dois discos de 100g com crosta, cheddar inglês, bacon crocante e maionese defumada.',
            44,
            '/src/assets/images/stock_craft_burger_1797041499439.jpg',
            { popular: true, specialty: true, ordem: 0 }
          ),
          makeItem(
            'ex-bh-2',
            'Classic Cheese Brava',
            'Blend 160g, queijo prato derretido, picles artesanal da casa e cebola roxa.',
            38,
            '/src/assets/images/stock_craft_burger_1797041499439.jpg',
            { popular: true, ordem: 1 }
          ),
          makeItem(
            'ex-bh-3',
            'Crispy Smoke Burger',
            'Burger grelhado com cebola crispy, barbecue de café e queijo muçarela.',
            46,
            '/src/assets/images/stock_craft_burger_1797041499439.jpg',
            { ordem: 2 }
          ),
        ],
      },
      {
        id: 'ex-bh-c2',
        nome: 'Para Dividir',
        nome_traduzido: 'Porções',
        icone: 'flame',
        descricao: 'Crocrância garantida para acompanhar a roda.',
        ordem: 1,
        itens: [
          makeItem(
            'ex-bh-4',
            'Pastéis de Boteco Mix',
            'Seis mini pastéis bem recheados (carne e queijo) com molho de pimenta doce. Serve 2.',
            34,
            '/src/assets/images/stock_pastel_crocante_1797042969924.jpg',
            { popular: true, picante: true, serve_pessoas: 2, ordem: 0 }
          ),
          makeItem(
            'ex-bh-5',
            'Bolinho Crocante de Boteco',
            'Porção generosa dourada na hora com maionese de limão e ervas.',
            36,
            '/src/assets/images/stock_bolinho_bacalhau_1797042970269.jpg',
            { ordem: 1 }
          ),
          makeItem(
            'ex-bh-6',
            'Espetinhos da Brasa',
            'Dois espetos grelhados na hora com farofa temperada e vinagrete.',
            42,
            '/src/assets/images/stock_robata_yakitori_1797041498462.jpg',
            { ordem: 2 }
          ),
        ],
      },
      {
        id: 'ex-bh-c3',
        nome: 'Chopes & Drinks',
        nome_traduzido: 'Torneiras',
        icone: 'wine',
        descricao: 'Drinks intensos e chopes artesanais gelados.',
        ordem: 2,
        itens: [
          makeItem(
            'ex-bh-7',
            'Chope IPA da Casa 500ml',
            'Notas cítricas de lúpulo americano, amargor equilibrado e espuma persistente.',
            26,
            '/src/assets/images/stock_chope_caipirinha_1797042971127.jpg',
            { popular: true, alcoolico: true, ordem: 0 }
          ),
          makeItem(
            'ex-bh-8',
            'Smoked Old Fashioned',
            'Bourbon, bitter aromático, xarope de açúcar mascavo e fumaça de macieira.',
            44,
            '/src/assets/images/stock_craft_cocktail_1797041500826.jpg',
            { specialty: true, alcoolico: true, ordem: 1 }
          ),
          makeItem(
            'ex-bh-9',
            'Pudim de Caramelo Salgado',
            'Sobremesa cremosa servida gelada para fechar a noite.',
            24,
            '/src/assets/images/stock_sobremesa_pudim_1797042970956.jpg',
            { ordem: 2 }
          ),
        ],
      },
    ],
  }),
];

const STORE_EXAMPLES: Record<Exclude<StoreType, 'food'>, FullMenu[]> = {
  roupas: [
    buildMenuExample({
      id: 'ex-roupas-linho',
      slug: 'exemplo-casa-linho',
      nome_restaurante: 'Casa Linho',
      subtitulo: 'Alfaiataria descomplicada e essenciais em fibras naturais',
      descricao_experiencia:
        'Peças atemporais produzidas em pequenos lotes com linho europeu, algodão pima e modelagem pensada para o dia inteiro.',
      endereco: 'Rua Oscar Freire, 610 · Pinheiros, São Paulo',
      horario_funcionamento: 'Segunda a sábado · 10h às 20h',
      store_type: 'roupas',
      modelo_tema: 'neutro',
      visual_model: resolveStoreVisualModel('roupas')?.id || 'roupas-editorial-neon',
      cor_destaque: '#e2452b',
      categorias: [
        {
          id: 'ex-rp-c1',
          nome: 'Essenciais & Camisetas',
          nome_traduzido: 'Base',
          icone: 'hanger',
          descricao: 'Malhas nobres de toque macio e caimento reto.',
          ordem: 0,
          itens: [
            makeItem(
              'ex-rp-1',
              'Camiseta Algodão Pima Off-White',
              'Gramatura 180g, gola reforçada e acabamento pré-lavado que não deforma.',
              159,
              '/src/assets/images/stock_clothes_tshirt_1797279785188.jpg',
              { popular: true, ordem: 0, tamanhos: ['PP', 'P', 'M', 'G', 'GG'], cores: ['Off-White', 'Preto'] }
            ),
            makeItem(
              'ex-rp-2',
              'Camiseta Relaxed Tomate',
              'Modelagem levemente ampla em algodão penteado tingido em lavanderia.',
              149,
              '/src/assets/images/stock_clothes_tshirt_1797279785188.jpg',
              { specialty: true, ordem: 1, tamanhos: ['P', 'M', 'G', 'GG'], cores: ['Tomate', 'Areia', 'Preto'] }
            ),
            makeItem(
              'ex-rp-3',
              'Regata Ribana Canelada',
              'Algodão com elastano leve para sobreposição ou uso solo.',
              119,
              '/src/assets/images/stock_clothes_tshirt_1797279785188.jpg',
              { ordem: 2, tamanhos: ['PP', 'P', 'M', 'G'], cores: ['Branco', 'Preto', 'Bege'] }
            ),
          ],
        },
        {
          id: 'ex-rp-c2',
          nome: 'Vestidos & Peças Únicas',
          nome_traduzido: 'Coleção',
          icone: 'hanger',
          descricao: 'Movimento leve e recortes limpos para diversas ocasiões.',
          ordem: 1,
          itens: [
            makeItem(
              'ex-rp-4',
              'Vestido Midi Seda Champagne',
              'Alças reguláveis, fenda discreta lateral e forro integral respirável.',
              489,
              '/src/assets/images/stock_clothes_dress_1797279785427.jpg',
              { popular: true, specialty: true, ordem: 0, tamanhos: ['PP', 'P', 'M', 'G'], cores: ['Champagne', 'Preto'] }
            ),
            makeItem(
              'ex-rp-5',
              'Vestido Longo Linho Cru',
              'Botões frontais forrados e faixa removível para marcar a cintura.',
              459,
              '/src/assets/images/stock_clothes_dress_1797279785427.jpg',
              { ordem: 1, tamanhos: ['P', 'M', 'G'], cores: ['Cru', 'Oliva'] }
            ),
            makeItem(
              'ex-rp-6',
              'Chemise Algodão Egípcio',
              'Corte amplo com punhos estruturados e bolsos invisíveis.',
              379,
              '/src/assets/images/stock_clothes_dress_1797279785427.jpg',
              { ordem: 2, tamanhos: ['P', 'M', 'G', 'GG'], cores: ['Azul Marinho', 'Branco'] }
            ),
          ],
        },
        {
          id: 'ex-rp-c3',
          nome: 'Calças & Sobreposições',
          nome_traduzido: 'Alfaiataria',
          icone: 'hanger',
          descricao: 'Estruturas versáteis do trabalho ao fim de semana.',
          ordem: 2,
          itens: [
            makeItem(
              'ex-rp-7',
              'Calça Pantalona em Linho',
              'Cintura alta com pregas frontais e cós com ajuste interno.',
              349,
              '/src/assets/images/stock_clothes_dress_1797279785427.jpg',
              { popular: true, ordem: 0, tamanhos: ['PP', 'P', 'M', 'G'], cores: ['Areia', 'Preto', 'Caramelo'] }
            ),
            makeItem(
              'ex-rp-8',
              'Camisa Oversized Branca',
              'Tricoline encorpado com ombros deslocados e barra arredondada.',
              289,
              '/src/assets/images/stock_clothes_tshirt_1797279785188.jpg',
              { ordem: 1, tamanhos: ['P', 'M', 'G', 'GG'], cores: ['Branco'] }
            ),
            makeItem(
              'ex-rp-9',
              'Blazer Reto Areia',
              'Meia-forro em viscose, lapela clássica e bolsos embutidos.',
              549,
              '/src/assets/images/stock_clothes_dress_1797279785427.jpg',
              { specialty: true, ordem: 2, tamanhos: ['P', 'M', 'G'], cores: ['Areia', 'Preto'] }
            ),
          ],
        },
      ],
    }),
  ],

  joias: [
    buildMenuExample({
      id: 'ex-joias-aurea',
      slug: 'exemplo-maison-aurea',
      nome_restaurante: 'Maison Aurea',
      subtitulo: 'Joalheria autoral em ouro 18k e pedras naturais',
      descricao_experiencia:
        'Cada joia é cravada manualmente por ourives parceiros, com certificado de autenticidade e garantia permanente do metal.',
      endereco: 'Av. Brigadeiro Faria Lima, 2180 · São Paulo',
      horario_funcionamento: 'Segunda a sábado · 10h às 20h',
      store_type: 'joias',
      modelo_tema: 'japones',
      visual_model: resolveStoreVisualModel('joias')?.id || 'joias-atelier-champagne',
      cor_destaque: '#d9b46a',
      giftWrapPrice: 25,
      categorias: [
        {
          id: 'ex-jw-c1',
          nome: 'Anéis & Solitários',
          nome_traduzido: 'Ouro 18k',
          icone: 'diamond',
          descricao: 'Design esculpido com conforto anatômico interno.',
          ordem: 0,
          itens: [
            makeItem(
              'ex-jw-1',
              'Anel Solitário Ouro 18k',
              'Aro fino polido com cravação quatro garras e diamante natural lapidação brilhante.',
              2890,
              '/src/assets/images/stock_jewelry_ring_1797279785245.jpg',
              { popular: true, specialty: true, ordem: 0, material: 'Ouro 18k' }
            ),
            makeItem(
              'ex-jw-2',
              'Aliança Anatômica Escovada',
              'Largura 3mm com acabamento acetinado e brilho interno espelhado.',
              1450,
              '/src/assets/images/stock_jewelry_ring_1797279785245.jpg',
              { popular: true, ordem: 1, material: 'Ouro 18k' }
            ),
            makeItem(
              'ex-jw-3',
              'Anel Aparador Meia Aliança',
              'Fileira de microcravações para usar sozinho ou acompanhado.',
              1690,
              '/src/assets/images/stock_jewelry_ring_1797279785245.jpg',
              { ordem: 2, material: 'Prata 925' }
            ),
          ],
        },
        {
          id: 'ex-jw-c2',
          nome: 'Colares & Pingentes',
          nome_traduzido: 'Pescoço',
          icone: 'diamond',
          descricao: 'Correntes delicadas pensadas para composição em camadas.',
          ordem: 1,
          itens: [
            makeItem(
              'ex-jw-4',
              'Colar Ponto de Luz Ouro',
              'Corrente veneziana 45cm com extensor e pedra de brilho intenso.',
              1320,
              '/src/assets/images/stock_jewelry_necklace_1797279785557.jpg',
              { popular: true, ordem: 0, material: 'Ouro 18k' }
            ),
            makeItem(
              'ex-jw-5',
              'Gargantilha Elos Delicados',
              'Design contemporâneo com fecho lagosta reforçado em ouro amarelo.',
              1580,
              '/src/assets/images/stock_jewelry_necklace_1797279785557.jpg',
              { specialty: true, ordem: 1, material: 'Ouro 18k' }
            ),
            makeItem(
              'ex-jw-6',
              'Colar Medalha Lua Cheia',
              'Pingente texturizado artesanalmente com acabamento fosco sedoso.',
              980,
              '/src/assets/images/stock_jewelry_necklace_1797279785557.jpg',
              { ordem: 2, material: 'Semijoia banhada' }
            ),
          ],
        },
        {
          id: 'ex-jw-c3',
          nome: 'Brincos & Pulseiras',
          nome_traduzido: 'Detalhes',
          icone: 'diamond',
          descricao: 'Leveza diária com acabamento de alta joalheria.',
          ordem: 2,
          itens: [
            makeItem(
              'ex-jw-7',
              'Pulseira Riviera Zircônia',
              'Articulação flexível que acompanha suavemente o pulso com fecho duplo.',
              790,
              '/src/assets/images/stock_jewelry_necklace_1797279785557.jpg',
              { popular: true, ordem: 0, material: 'Prata 925' }
            ),
            makeItem(
              'ex-jw-8',
              'Argola Torcida Ouro 18k',
              'Peso pluma para uso confortável o dia inteiro.',
              890,
              '/src/assets/images/stock_jewelry_ring_1797279785245.jpg',
              { ordem: 1, material: 'Ouro 18k' }
            ),
            makeItem(
              'ex-jw-9',
              'Brinco Gota Pérola Natural',
              'Pérola de água doce selecionada com pino hipoalergênico.',
              680,
              '/src/assets/images/stock_jewelry_necklace_1797279785557.jpg',
              { specialty: true, ordem: 2, material: 'Semijoia banhada' }
            ),
          ],
        },
      ],
    }),
  ],

  petshop: [
    buildMenuExample({
      id: 'ex-petshop-bicho-feliz',
      slug: 'exemplo-bicho-feliz-pet',
      nome_restaurante: 'Bicho Feliz Pet',
      subtitulo: 'Nutrição natural, acessórios e cuidado diário para pets',
      descricao_experiencia:
        'Curadoria feita por veterinários com rações selecionadas, petiscos sem conservantes e acessórios confortáveis para cães e gatos.',
      endereco: 'Rua Mateus Grou, 290 · Pinheiros, São Paulo',
      horario_funcionamento: 'Segunda a sábado · 9h às 19h',
      store_type: 'petshop',
      modelo_tema: 'neutro',
      visual_model: resolveStoreVisualModel('petshop')?.id || 'petshop-mel-botanico',
      cor_destaque: '#14a6a0',
      categorias: [
        {
          id: 'ex-pt-c1',
          nome: 'Rações & Nutrição',
          nome_traduzido: 'Alimentação',
          icone: 'paw',
          descricao: 'Fórmulas equilibradas com proteína nobre.',
          ordem: 0,
          itens: [
            makeItem(
              'ex-pt-1',
              'Ração Super Premium Cães Adultos 10kg',
              'Frango fresco, prebióticos naturais e ômega 3 para pelagem brilhante.',
              219,
              '/src/assets/images/stock_pet_food_1797279811524.jpg',
              { popular: true, ordem: 0, para: 'caes', porte_peso: '10 kg' }
            ),
            makeItem(
              'ex-pt-2',
              'Ração Salmão Gatos Castrados 3kg',
              'Controle do pH urinário e fibras que ajudam contra bolas de pelo.',
              148,
              '',
              { popular: true, ordem: 1, para: 'gatos', porte_peso: '3 kg' }
            ),
            makeItem(
              'ex-pt-3',
              'Alimento Completo Peixes Tropicais',
              'Flocos nutritivos para aquário que mantêm a água limpa e cristalina.',
              42,
              '',
              { ordem: 2, para: 'peixes' }
            ),
          ],
        },
        {
          id: 'ex-pt-c2',
          nome: 'Passeio & Acessórios',
          nome_traduzido: 'Estilo',
          icone: 'paw',
          descricao: 'Segurança e conforto para cada caminhada.',
          ordem: 1,
          itens: [
            makeItem(
              'ex-pt-4',
              'Coleira Couro Artesanal com Medalha',
              'Ferragens em latão escovado e gravação personalizada do telefone.',
              89,
              '/src/assets/images/stock_pet_collar_1797279814077.jpg',
              { specialty: true, popular: true, ordem: 0, para: 'caes' }
            ),
            makeItem(
              'ex-pt-5',
              'Mistura de Sementes para Calopsita',
              'Grãos selecionados para aves ornamentais com vitaminas diárias.',
              36,
              '',
              { ordem: 1, para: 'aves' }
            ),
            makeItem(
              'ex-pt-6',
              'Guia com Amortecedor 1,5m',
              'Ideal para passeios urbanos sem trancos no ombro.',
              78,
              '',
              { ordem: 2 }
            ),
          ],
        },
        {
          id: 'ex-pt-c3',
          nome: 'Petiscos & Diversão',
          nome_traduzido: 'Bem-estar',
          icone: 'paw',
          descricao: 'Recompensas saudáveis e estímulos mentais.',
          ordem: 2,
          itens: [
            makeItem(
              'ex-pt-7',
              'Petisco Natural Bifinho de Frango',
              'Desidratado lentamente sem corantes ou conservantes artificiais.',
              34,
              '',
              { specialty: true, ordem: 0, para: 'caes' }
            ),
            makeItem(
              'ex-pt-8',
              'Biscoito Funcional Felinos Digestão Leve',
              'Com abóbora, aveia e hortelã para o lanche da tarde dos gatos.',
              29,
              '',
              { ordem: 1, para: 'gatos' }
            ),
            makeItem(
              'ex-pt-9',
              'Kit Tag Identificadora & Porta-Saco',
              'Praticidade em silicone macio para acoplar direto na guia.',
              46,
              '',
              { popular: true, ordem: 2 }
            ),
          ],
        },
      ],
    }),
  ],

  cosmeticos: [
    buildMenuExample({
      id: 'ex-cosmeticos-flor-rose',
      slug: 'exemplo-flor-de-rose',
      nome_restaurante: 'Flor de Rosé',
      subtitulo: 'Skincare botânico, maquiagem limpa e perfumaria suave',
      descricao_experiencia:
        'Fórmulas dermatologicamente testadas, livres de crueldade animal e ricas em ativos vegetais para o seu ritual diário.',
      endereco: 'Rua Haddock Lobo, 1140 · Cerqueira César, São Paulo',
      horario_funcionamento: 'Segunda a sábado · 10h às 20h',
      store_type: 'cosmeticos',
      modelo_tema: 'neutro',
      visual_model: resolveStoreVisualModel('cosmeticos')?.id || 'cosmeticos-velvet-rose',
      cor_destaque: '#b8566b',
      categorias: [
        {
          id: 'ex-cs-c1',
          nome: 'Skincare & Tratamento',
          nome_traduzido: 'Rotina',
          icone: 'lipstick',
          descricao: 'Hidratação profunda e viço natural desde a primeira semana.',
          ordem: 0,
          itens: [
            makeItem(
              'ex-cs-1',
              'Sérum Vitamina C 15% Antioxidante',
              'Ilumina, uniformiza o tom da pele e protege contra o estresse oxidativo.',
              139,
              '/src/assets/images/stock_cosmetic_serum_1797279814520.jpg',
              { popular: true, specialty: true, ordem: 0, volume: '30 ml', tipo_pele: 'mista' }
            ),
            makeItem(
              'ex-cs-2',
              'Gota Hidratante Ácido Hialurônico',
              'Triplo peso molecular para preenchimento imediato sem sensação oleosa.',
              118,
              '/src/assets/images/stock_cosmetic_serum_1797279814520.jpg',
              { popular: true, ordem: 1, volume: '30 ml', tipo_pele: 'oleosa' }
            ),
            makeItem(
              'ex-cs-3',
              'Elixir Noturno de Rosa Mosqueta',
              'Regeneração suave enquanto você dorme com toque seco botânico.',
              146,
              '/src/assets/images/stock_cosmetic_serum_1797279814520.jpg',
              { ordem: 2, volume: '50 ml', tipo_pele: 'seca' }
            ),
          ],
        },
        {
          id: 'ex-cs-c2',
          nome: 'Maquiagem',
          nome_traduzido: 'Cor',
          icone: 'lipstick',
          descricao: 'Pigmentos confortáveis com acabamento aveludado.',
          ordem: 1,
          itens: [
            makeItem(
              'ex-cs-4',
              'Batom Matte Veludo Rosé',
              'Alta cobertura em uma passada, enriquecido com manteiga de karité.',
              72,
              '/src/assets/images/stock_cosmetic_lipstick_1797279814632.jpg',
              { popular: true, ordem: 0, volume: '4 g', tom: 'Rosé' }
            ),
            makeItem(
              'ex-cs-5',
              'Batom Cetim Nude Terracota',
              'Brilho delicado e hidratação prolongada para o uso diário.',
              68,
              '/src/assets/images/stock_cosmetic_lipstick_1797279814632.jpg',
              { ordem: 1, volume: '4 g', tom: 'Nude' }
            ),
            makeItem(
              'ex-cs-6',
              'Lip Tint Frutas Vermelhas',
              'Cor translúcida construtível para lábios e maçãs do rosto.',
              54,
              '/src/assets/images/stock_cosmetic_lipstick_1797279814632.jpg',
              { specialty: true, ordem: 2, volume: '10 ml', tom: 'Frutas Vermelhas' }
            ),
          ],
        },
        {
          id: 'ex-cs-c3',
          nome: 'Corpo & Ritual',
          nome_traduzido: 'Cuidado',
          icone: 'lipstick',
          descricao: 'Texturas leves com fragrância floral discreta.',
          ordem: 2,
          itens: [
            makeItem(
              'ex-cs-7',
              'Bruma Facial Calmante de Camomila',
              'Refresca a pele ao longo do dia e ajuda a fixar a maquiagem.',
              64,
              '/src/assets/images/stock_cosmetic_serum_1797279814520.jpg',
              { ordem: 0, volume: '120 ml', tipo_pele: 'seca' }
            ),
            makeItem(
              'ex-cs-8',
              'Balm Labial Hidratante com Cor',
              'Óleo de jojoba e vitamina E para lábios macios o dia todo.',
              46,
              '/src/assets/images/stock_cosmetic_lipstick_1797279814632.jpg',
              { popular: true, ordem: 1, volume: '12 g', tom: 'Rosé' }
            ),
            makeItem(
              'ex-cs-9',
              'Sérum Fortalecedor de Sobrancelhas',
              'Peptídeos vegetais que nutrem e dão volume natural aos fios.',
              88,
              '/src/assets/images/stock_cosmetic_serum_1797279814520.jpg',
              { ordem: 2, volume: '8 ml' }
            ),
          ],
        },
      ],
    }),
  ],
};

function buildAgendaExample(params: {
  slug: string;
  nome: string;
  businessType: AgendaBusinessType;
  visualModel: AgendaVisualModel;
  whatsapp: string;
  endereco: string;
  instagram: string;
  sobre?: string;
  slotMinutos: 15 | 30 | 60;
  servicos: AgendaDoc['servicos'];
  profissionais: AgendaDoc['profissionais'];
}): AgendaDoc {
  const bCfg = getBusinessTypeConfig(params.businessType);
  return {
    id: params.slug,
    slug: params.slug,
    ownerId: 'example-owner',
    ownerEmail: 'exemplo@sites.com',
    businessType: params.businessType,
    visualModel: params.visualModel,
    nome: params.nome,
    whatsapp: params.whatsapp,
    endereco: params.endereco,
    instagram: params.instagram,
    sobre: params.sobre,
    heroImage: bCfg.defaultHeroImage,
    servicos: params.servicos,
    profissionais: params.profissionais,
    horarioSemana: createDefaultWeeklySchedule(),
    almoco: { enabled: true, start: '12:00', end: '13:00' },
    slotMinutos: params.slotMinutos,
    antecedenciaMin: 60,
    diasAFrente: 30,
    cancelamentoPrazoMin: 120,
    diasBloqueados: [],
    datasEspeciais: [],
    reviewsEnabled: true,
    publicado: false,
    createdAtIso: NOW_ISO,
    updatedAtIso: NOW_ISO,
  };
}

const AGENDA_EXAMPLES: AgendaDoc[] = [
  buildAgendaExample({
    slug: 'exemplo-navalha-latao',
    nome: 'Navalha & Latão Barbearia',
    businessType: 'barbearia',
    visualModel: 'barbearia',
    whatsapp: '(11) 99999-0101',
    endereco: 'Rua Mourato Coelho, 520 · Vila Madalena, São Paulo',
    instagram: '@navalhaelatao.exemplo',
    sobre:
      'Barbearia tradicional na Vila Madalena especializada em corte na tesoura, degradê limpo e barba na toalha quente. Café passado na hora e atendimento sem pressa.',
    slotMinutos: 30,
    servicos: [
      {
        id: 'ex-ag-b1',
        nome: 'Corte Masculino Clássico',
        duracaoMin: 45,
        bufferMin: 0,
        ativo: true,
        preco: 65,
        descricao: 'Tesoura ou máquina com acabamento na navalha e lavagem rápida.',
      },
      {
        id: 'ex-ag-b2',
        nome: 'Barba na Navalha & Toalha Quente',
        duracaoMin: 30,
        bufferMin: 5,
        ativo: true,
        preco: 50,
        descricao: 'Modelagem completa com óleo essencial e balm pós-barba.',
      },
      {
        id: 'ex-ag-b3',
        nome: 'Combo Corte + Barba',
        duracaoMin: 75,
        bufferMin: 0,
        ativo: true,
        preco: 105,
        descricao: 'Experiência completa com hidratação e finalização com pomada.',
      },
      {
        id: 'ex-ag-b4',
        nome: 'Acabamento & Pezinho',
        duracaoMin: 15,
        bufferMin: 0,
        ativo: true,
        preco: 30,
        descricao: 'Manutenção rápida dos contornos e nuca entre cortes.',
      },
    ],
    profissionais: [
      { id: 'ex-pr-b1', nome: 'Rafael Mendes', especialidade: 'Corte clássico & degradê', usaHorarioCasa: true },
      { id: 'ex-pr-b2', nome: 'Diego Rocha', especialidade: 'Barba e navalha', usaHorarioCasa: true },
    ],
  }),

  buildAgendaExample({
    slug: 'exemplo-atelier-marfim',
    nome: 'Atelier Marfim Beleza',
    businessType: 'salao',
    visualModel: 'atelier',
    whatsapp: '(11) 99999-0202',
    endereco: 'Alameda Lorena, 940 · Jardins, São Paulo',
    instagram: '@ateliermarfim.exemplo',
    sobre:
      'Salão boutique nos Jardins dedicado a cortes com visagismo, cor suave sem amônia e tratamentos que preservam o brilho natural dos fios.',
    slotMinutos: 30,
    servicos: [
      {
        id: 'ex-ag-s1',
        nome: 'Corte & Finalização',
        duracaoMin: 60,
        bufferMin: 0,
        ativo: true,
        preco: 160,
        descricao: 'Consultoria de visagismo, lavagem relaxante e escova modelada.',
      },
      {
        id: 'ex-ag-s2',
        nome: 'Escova Modelada',
        duracaoMin: 45,
        bufferMin: 0,
        ativo: true,
        preco: 95,
        descricao: 'Brilho intenso com proteção térmica e movimento natural.',
      },
      {
        id: 'ex-ag-s3',
        nome: 'Hidratação Nutritiva',
        duracaoMin: 45,
        bufferMin: 10,
        ativo: true,
        preco: 120,
        descricao: 'Reposição lipídica para fios macios e alinhados.',
      },
      {
        id: 'ex-ag-s4',
        nome: 'Tonalização & Brilho',
        duracaoMin: 60,
        bufferMin: 0,
        ativo: true,
        preco: 190,
        descricao: 'Realce da cor sem amônia com resultado suave e luminoso.',
      },
    ],
    profissionais: [
      { id: 'ex-pr-s1', nome: 'Camila Duarte', especialidade: 'Corte & visagismo', usaHorarioCasa: true },
      { id: 'ex-pr-s2', nome: 'Beatriz Alves', especialidade: 'Cor & tratamentos', usaHorarioCasa: true },
    ],
  }),

  buildAgendaExample({
    slug: 'exemplo-clinica-serena',
    nome: 'Clínica Serena Saúde',
    businessType: 'clinica',
    visualModel: 'clinica',
    whatsapp: '(11) 99999-0303',
    endereco: 'Rua Joaquim Floriano, 410 · Itaim Bibi, São Paulo',
    instagram: '@clinicaserena.exemplo',
    sobre:
      'Cuidado integrativo e fisioterapia individualizada em ambiente calmo e acolhedor no Itaim Bibi, com consultas no horário marcado.',
    slotMinutos: 30,
    servicos: [
      {
        id: 'ex-ag-c1',
        nome: 'Consulta Inicial',
        duracaoMin: 60,
        bufferMin: 10,
        ativo: true,
        preco: 280,
        descricao: 'Avaliação completa, escuta detalhada e plano personalizado.',
      },
      {
        id: 'ex-ag-c2',
        nome: 'Retorno e Acompanhamento',
        duracaoMin: 30,
        bufferMin: 5,
        ativo: true,
        preco: 160,
        descricao: 'Revisão de exames, evolução e ajustes no tratamento.',
      },
      {
        id: 'ex-ag-c3',
        nome: 'Sessão de Fisioterapia',
        duracaoMin: 45,
        bufferMin: 10,
        ativo: true,
        preco: 190,
        descricao: 'Atendimento individualizado com foco em mobilidade e alívio.',
      },
      {
        id: 'ex-ag-c4',
        nome: 'Orientação Nutricional Express',
        duracaoMin: 30,
        bufferMin: 0,
        ativo: true,
        preco: 140,
        descricao: 'Dúvidas pontuais e organização prática da rotina alimentar.',
      },
    ],
    profissionais: [
      { id: 'ex-pr-c1', nome: 'Dra. Helena Costa', especialidade: 'Clínica integrativa', usaHorarioCasa: true },
      { id: 'ex-pr-c2', nome: 'Dr. Lucas Ribeiro', especialidade: 'Fisioterapia & reabilitação', usaHorarioCasa: true },
    ],
  }),

  buildAgendaExample({
    slug: 'exemplo-estudio-pulso',
    nome: 'Estúdio Pulso Treino',
    businessType: 'personal',
    visualModel: 'pulso',
    whatsapp: '(11) 99999-0404',
    endereco: 'Rua Cardoso de Almeida, 780 · Perdizes, São Paulo',
    instagram: '@estudiopulso.exemplo',
    sobre:
      'Estúdio de treinamento personalizado focado em força, mobilidade e constância. Sessões acompanhadas de perto em Perdizes.',
    slotMinutos: 30,
    servicos: [
      {
        id: 'ex-ag-p1',
        nome: 'Treino Personal Individual',
        duracaoMin: 60,
        bufferMin: 0,
        ativo: true,
        preco: 140,
        descricao: 'Sessão 100% acompanhada de força, condicionamento e postura.',
      },
      {
        id: 'ex-ag-p2',
        nome: 'Avaliação Física Completa',
        duracaoMin: 45,
        bufferMin: 10,
        ativo: true,
        preco: 120,
        descricao: 'Composição corporal, mobilidade e definição de metas.',
      },
      {
        id: 'ex-ag-p3',
        nome: 'Sessão de Mobilidade & Core',
        duracaoMin: 30,
        bufferMin: 0,
        ativo: true,
        preco: 85,
        descricao: 'Recuperação ativa e estabilidade para prevenir lesões.',
      },
      {
        id: 'ex-ag-p4',
        nome: 'Treino Funcional em Dupla',
        duracaoMin: 60,
        bufferMin: 0,
        ativo: true,
        preco: 190,
        descricao: 'Dinâmica intensa para treinar junto com um parceiro.',
      },
    ],
    profissionais: [
      { id: 'ex-pr-p1', nome: 'Thiago Martins', especialidade: 'Força & performance', usaHorarioCasa: true },
      { id: 'ex-pr-p2', nome: 'Fernanda Lima', especialidade: 'Mobilidade & funcional', usaHorarioCasa: true },
    ],
  }),

  buildAgendaExample({
    slug: 'exemplo-espaco-calma',
    nome: 'Espaço Calma Estética',
    businessType: 'estetica',
    visualModel: 'neutro',
    whatsapp: '(11) 99999-0505',
    endereco: 'Rua da Consolação, 2300 · Bela Vista, São Paulo',
    instagram: '@espacocalma.exemplo',
    sobre:
      'Estética facial, unhas e sobrancelhas com protocolos delicados e produtos selecionados para uma pausa tranquila no meio da semana.',
    slotMinutos: 30,
    servicos: [
      {
        id: 'ex-ag-e1',
        nome: 'Limpeza de Pele Profunda',
        duracaoMin: 60,
        bufferMin: 10,
        ativo: true,
        preco: 165,
        descricao: 'Extração delicada, máscara calmante e proteção solar final.',
      },
      {
        id: 'ex-ag-e2',
        nome: 'Design de Sobrancelhas',
        duracaoMin: 30,
        bufferMin: 5,
        ativo: true,
        preco: 65,
        descricao: 'Mapeamento facial suave respeitando o formato natural.',
      },
      {
        id: 'ex-ag-e3',
        nome: 'Manicure & Esmaltação em Gel',
        duracaoMin: 60,
        bufferMin: 0,
        ativo: true,
        preco: 95,
        descricao: 'Acabamento duradouro e brilho impecável por até duas semanas.',
      },
      {
        id: 'ex-ag-e4',
        nome: 'Drenagem Facial Relaxante',
        duracaoMin: 45,
        bufferMin: 5,
        ativo: true,
        preco: 120,
        descricao: 'Reduz inchaço e devolve o viço com massagem suave.',
      },
    ],
    profissionais: [
      { id: 'ex-pr-e1', nome: 'Juliana Freitas', especialidade: 'Estética facial', usaHorarioCasa: true },
      { id: 'ex-pr-e2', nome: 'Mariana Souza', especialidade: 'Unhas & sobrancelhas', usaHorarioCasa: true },
    ],
  }),
];

export const EXAMPLE_AGENDA_REVIEWS: AgendaReview[] = [];

function pickFromPool<T extends { id: string | number }>(pool: T[], excludeId?: string): T {
  if (pool.length === 1) return pool[0];
  const filtered = excludeId ? pool.filter((item) => String(item.id) !== excludeId) : pool;
  const candidates = filtered.length > 0 ? filtered : pool;
  const idx = Math.floor(Math.random() * candidates.length);
  return candidates[idx];
}

export function getMenuExamplePool(storeType: StoreType): FullMenu[] {
  if (storeType === 'food') return FOOD_EXAMPLES;
  return STORE_EXAMPLES[storeType] || FOOD_EXAMPLES;
}

export function pickRandomMenuExample(storeType: StoreType, excludeId?: string): FullMenu {
  const picked = pickFromPool(getMenuExamplePool(storeType), excludeId);
  if (storeType === 'food') return picked;
  return {
    ...picked,
    recebimento: pickRandomExampleRecebimento(),
  };
}

export function pickRandomAgendaExample(excludeId?: string): AgendaDoc {
  return pickFromPool(AGENDA_EXAMPLES, excludeId);
}

export function getMenuExampleLabel(example: FullMenu): string {
  if (example.store_type === 'food') {
    return THEME_CATALOG[example.modelo_tema]?.name || example.modelo_tema;
  }
  return resolveStoreVisualModel(example.store_type, example.visual_model)?.name || example.store_type;
}

export function getAgendaExampleLabel(example: AgendaDoc): string {
  return AGENDA_VISUAL_MODELS[example.visualModel]?.name || example.visualModel;
}
