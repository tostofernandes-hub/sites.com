/**
 * /server/gemini.ts
 * Serviço de IA (somente texto) utilizando o SDK @google/genai e o modelo gemini-4-hydrogen
 * para estruturar listas brutas (texto colado, .txt ou .csv) em categorias,
 * itens/produtos, descrições e preços em Reais (BRL), adaptado para cardápios ou lojas.
 */
import { GoogleGenAI, Type } from '@google/genai';
import type { ThemeModel } from './db.ts';
import { getStoreConfig, resolveStoreType, type StoreType } from '../shared/storeTypes.ts';
import { isAlcoholicItem } from '../shared/doodles.ts';

export interface ParsedMenuItem {
  nome: string;
  descricao: string;
  preco: number;
  mais_pedido: boolean;
  especialidade: boolean;
  para?: 'caes' | 'gatos' | 'aves' | 'peixes' | '';
  porte_peso?: string;
  tamanhos?: Array<'PP' | 'P' | 'M' | 'G' | 'GG'>;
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

export interface ParsedMenuCategory {
  nome: string;
  nome_traduzido: string;
  icone: string;
  descricao: string;
  itens: ParsedMenuItem[];
}

export interface ParsedMenuStructure {
  nome_restaurante_sugerido: string;
  subtitulo_sugerido: string;
  categorias: ParsedMenuCategory[];
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const THEME_LANGUAGE_HINTS: Record<ThemeModel, string> = {
  japones: 'Traduza os nomes das categorias para japonês (kanji/katakana) no campo nome_traduzido (ex: "Entradas Quentes" -> "温かい前菜", ou "Acessórios" -> "アクセサリー").',
  brasileiro: 'Use uma expressão regional ou subtítulo curto em português no campo nome_traduzido (ex: "Seleção Especial", "Linha Essencial").',
  arabe: 'Traduza os nomes das categorias para árabe no campo nome_traduzido (ex: "Coleção Exclusiva" -> "مجموعة حصرية").',
  neutro: 'Coloque uma breve palavra-chave editorial no campo nome_traduzido ou deixe vazio se não necessário.',
  'bar-hamburgueria': 'Use um subtítulo curto e moderno em inglês ou português no campo nome_traduzido (ex: "Essential Drops", "Best Sellers").',
};

const VALID_ICONS = ['flame', 'snowflake', 'fish', 'utensils', 'wine', 'coffee', 'salad', 'beef', 'cake', 'sparkles'];

/**
 * Estrutura uma lista bruta (texto livre ou CSV) em categorias e itens/produtos usando Gemini
 */
export async function parseMenuTextWithGemini(
  rawText: string,
  themeModel: ThemeModel = 'japones',
  rawStoreType: StoreType = 'food'
): Promise<ParsedMenuStructure> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY não configurada no servidor.');
  }

  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new Error('O texto informado está vazio.');
  }

  const storeType = resolveStoreType(rawStoreType);
  const storeCfg = getStoreConfig(storeType);
  const themeHint = THEME_LANGUAGE_HINTS[themeModel] ?? THEME_LANGUAGE_HINTS.japones;

  const isStore = storeCfg.isStore;
  const suggestedCats = storeCfg.suggestedCategories.join(', ');

  const isPetShop = storeType === 'petshop';
  const isRoupas = storeType === 'roupas';
  const isJoias = storeType === 'joias';
  const isCosmeticos = storeType === 'cosmeticos';
  const systemInstruction = isStore
    ? [
        `Você é um especialista em curadoria de catálogo e editor de e-commerce para ${storeCfg.texts.aiDomainInstruction}.`,
        `Sua função é receber um texto colado ou conteúdo CSV/TXT de uma loja (${storeCfg.tabName}) e transformá-lo em uma estrutura organizada de categorias e produtos (nome, descrição, preço) estritamente em português do Brasil.`,
        'Regras obrigatórias:',
        `1. Extraia todas as categorias e todos os produtos com fidelidade. Se não houver categorias explícitas, agrupe logicamente em categorias adequadas ao segmento (ex: ${suggestedCats}).`,
        '2. Cada produto deve ter nome, descrição e preço. Se algum produto não tiver descrição, crie uma descrição comercial atraente, curta e clara (10 a 22 palavras) destacando material, acabamento, estilo, uso ou benefício do produto — NUNCA use palavras de culinária ou restaurante (como prato, sabor, apetite, cardápio ou comanda).',
        '3. Converta preços para número decimal (ex: "R$ 149,90" -> 149.9). Se não houver preço no texto, use 0.',
        '4. Marque até 20% dos produtos mais populares como mais_pedido=true e alguns produtos destaque/exclusivos como especialidade=true.',
        '5. Escreva TUDO exclusivamente em português do Brasil. NUNCA traduza categorias nem gere palavras em japonês, chinês, árabe ou inglês.',
        `6. Use exatamente "${storeCfg.categoryIconKey}" no campo icone de todas as categorias.`,
        '7. Crie uma descrição curta de 1 frase em português para cada categoria falando sobre os produtos da coleção (nunca sobre comida).',
        '8. NUNCA invente, gere ou inclua avaliações, notas, estrelas, médias ou comentários de clientes no resultado.',
        ...(isPetShop
          ? [
              '9. Campo "para" (Pet Shop): preencha SOMENTE se o texto citar explicitamente o animal: "caes" (cão, cães, cachorro, dog), "gatos" (gato, gatos, felino), "aves" (ave, aves, pássaro, calopsita, periquito) ou "peixes" (peixe, peixes, aquário). Se o texto não citar, deixe "". NUNCA invente.',
              '10. Campo "porte_peso" (Pet Shop): preencha SOMENTE se o texto citar explicitamente porte ou peso (ex: "10 kg", "2,5 kg", "500 g", "porte pequeno", "porte médio", "porte grande"). Se o texto não citar, deixe "". NUNCA invente.',
            ]
          : []),
        ...(isRoupas
          ? [
              '9. Campo "tamanhos" (Loja de Roupas): preencha SOMENTE com tamanhos citados explicitamente no texto dentre "PP", "P", "M", "G", "GG". Se o texto não citar tamanhos, retorne []. NUNCA invente.',
              '10. Campo "cores" (Loja de Roupas): preencha SOMENTE com nomes de cores citados explicitamente no texto (ex: ["Preto", "Off-White"]). Se o texto não citar cores, retorne []. NUNCA invente.',
            ]
          : []),
        ...(isJoias
          ? [
              '9. Campo "material" (Joias): preencha SOMENTE se o texto citar explicitamente o material (ex: "Ouro 18k", "Prata 925", "Semijoia banhada"). Se não citar, deixe "". NUNCA invente.',
              '10. Campo "embalagem_presente_preco" (Joias): preencha com o valor numérico em reais SOMENTE se o texto citar explicitamente embalagem para presente com valor (0 se disser que é grátis/inclusa). Se não citar, retorne -1. NUNCA invente.',
            ]
          : []),
        ...(isCosmeticos
          ? [
              '9. Campo "volume" (Cosméticos): preencha SOMENTE se o texto citar explicitamente volume ou peso líquido (ex: "50 ml", "30 ml", "200 g"). Se não citar, deixe "". NUNCA invente.',
              '10. Campo "tipo_pele" (Cosméticos): preencha SOMENTE se o texto citar explicitamente tipo de pele ("oleosa", "seca" ou "mista"). Se não citar, deixe "". NUNCA invente.',
              '11. Campo "tom" (Cosméticos): preencha SOMENTE se o texto citar explicitamente um tom ou cor do produto (ex: "Rosé", "Nude", "Claro"). Se não citar, deixe "". NUNCA invente.',
            ]
          : []),
      ].join('\n')
    : [
        'Você é um especialista gastronômico e editor de cardápios da plataforma sites.com.',
        'Sua função é receber um texto colado ou conteúdo CSV/TXT de um restaurante e transformá-lo em uma estrutura organizada em português do Brasil.',
        'Regras obrigatórias:',
        '1. Extraia todas as categorias e todos os itens com fidelidade. Se não houver categorias explícitas, agrupe logicamente (ex: Entradas, Pratos Principais, Bebidas, Sobremesas).',
        '2. Se algum item não tiver descrição, crie uma descrição apetitosa, curta e elegante (10 a 22 palavras) coerente com o prato.',
        '3. Converta preços para número decimal (ex: "R$ 42,90" -> 42.9). Se não houver preço no texto, use 0.',
        '4. Marque até 20% dos itens mais icônicos como mais_pedido=true e alguns pratos autorais como especialidade=true.',
        `5. ${themeHint}`,
        `6. Escolha o campo icone estritamente entre: ${VALID_ICONS.join(', ')}.`,
        '7. Crie uma descrição curta de 1 frase para cada categoria.',
        '8. NUNCA invente, gere ou inclua avaliações, notas, estrelas, médias ou comentários de clientes no resultado.',
        '9. Campos opcionais de selos do cardápio (NUNCA invente):',
        '   - "vegetariano": true SOMENTE se o texto citar explicitamente "vegetariano", "vegetariana" ou "vegano". Caso contrário false.',
        '   - "picante": true SOMENTE se o texto citar explicitamente "picante", "apimentado", "apimentada", "ardido" ou "pimenta". Caso contrário false.',
        '   - "sem_gluten": true SOMENTE se o texto citar explicitamente "sem glúten" ou "gluten free". Caso contrário false.',
        '   - "alcoolico": true SOMENTE se o item for bebida alcoólica (ex: vinho, cerveja, chope, saquê, caipirinha, whisky, gin, vodka, espumante, arak, drink com álcool; NUNCA marque se disser "sem álcool" ou "zero álcool"). Caso contrário false.',
        '   - "serve_pessoas": número inteiro (ex: 2, 3, 4) SOMENTE se o texto citar explicitamente "serve 2", "para 2 pessoas", "duas pessoas", etc. Caso contrário 0.',
      ].join('\n');

  const promptLead = isStore
    ? `Analise e estruture o seguinte catálogo de produtos de ${storeCfg.tabName} apenas em português do Brasil (extraia categorias, nome, descrição e preço de cada produto):`
    : 'Analise e estruture o seguinte conteúdo de cardápio:';

  const itemSchemaProperties: Record<string, unknown> = {
    nome: { type: Type.STRING },
    descricao: { type: Type.STRING },
    preco: { type: Type.NUMBER },
    mais_pedido: { type: Type.BOOLEAN },
    especialidade: { type: Type.BOOLEAN },
    ...(isPetShop
      ? {
          para: {
            type: Type.STRING,
            description: 'Somente "caes", "gatos", "aves", "peixes" ou "" se o texto não citar. Nunca invente.',
          },
          porte_peso: {
            type: Type.STRING,
            description: 'Somente porte ou peso citado explicitamente no texto (ex: "10 kg"). Caso contrário "". Nunca invente.',
          },
        }
      : {}),
    ...(isRoupas
      ? {
          tamanhos: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Somente tamanhos dentre "PP", "P", "M", "G", "GG" citados explicitamente no texto. Caso contrário []. Nunca invente.',
          },
          cores: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Somente nomes de cores citados explicitamente no texto. Caso contrário []. Nunca invente.',
          },
        }
      : {}),
    ...(isJoias
      ? {
          material: {
            type: Type.STRING,
            description: 'Somente material citado explicitamente no texto (ex: "Ouro 18k", "Prata 925", "Semijoia banhada"). Caso contrário "". Nunca invente.',
          },
          embalagem_presente_preco: {
            type: Type.NUMBER,
            description: 'Valor numérico em reais SOMENTE se o texto citar preço de embalagem para presente (0 se inclusa). Caso contrário -1. Nunca invente.',
          },
        }
      : {}),
    ...(isCosmeticos
      ? {
          volume: {
            type: Type.STRING,
            description: 'Somente volume citado explicitamente no texto (ex: "50 ml"). Caso contrário "". Nunca invente.',
          },
          tipo_pele: {
            type: Type.STRING,
            description: 'Somente "oleosa", "seca", "mista" se citado explicitamente no texto. Caso contrário "". Nunca invente.',
          },
          tom: {
            type: Type.STRING,
            description: 'Somente tom ou cor citado explicitamente no texto (ex: "Rosé", "Nude"). Caso contrário "". Nunca invente.',
          },
        }
      : {}),
    ...(!isStore
      ? {
          vegetariano: {
            type: Type.BOOLEAN,
            description: 'true SOMENTE se o texto citar explicitamente vegetariano/vegano. Caso contrário false. Nunca invente.',
          },
          picante: {
            type: Type.BOOLEAN,
            description: 'true SOMENTE se o texto citar explicitamente picante/apimentado/pimenta. Caso contrário false. Nunca invente.',
          },
          sem_gluten: {
            type: Type.BOOLEAN,
            description: 'true SOMENTE se o texto citar explicitamente sem glúten / gluten free. Caso contrário false. Nunca invente.',
          },
          alcoolico: {
            type: Type.BOOLEAN,
            description: 'true SOMENTE para bebida alcoólica (nunca se disser sem álcool/zero álcool). Caso contrário false.',
          },
          serve_pessoas: {
            type: Type.NUMBER,
            description: 'Número de pessoas SOMENTE se o texto citar explicitamente (ex: "serve 2" -> 2). Caso contrário 0. Nunca invente.',
          },
        }
      : {}),
  };

  const categoryProperties = isStore
    ? {
        nome: { type: Type.STRING },
        icone: { type: Type.STRING },
        descricao: { type: Type.STRING },
        itens: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: itemSchemaProperties,
            required: ['nome', 'descricao', 'preco', 'mais_pedido', 'especialidade'],
          },
        },
      }
    : {
        nome: { type: Type.STRING },
        nome_traduzido: { type: Type.STRING },
        icone: { type: Type.STRING },
        descricao: { type: Type.STRING },
        itens: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: itemSchemaProperties,
            required: ['nome', 'descricao', 'preco', 'mais_pedido', 'especialidade'],
          },
        },
      };

  const categoryRequired = isStore
    ? ['nome', 'icone', 'descricao', 'itens']
    : ['nome', 'nome_traduzido', 'icone', 'descricao', 'itens'];

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `${promptLead}\n\n${trimmed}`,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          nome_restaurante_sugerido: {
            type: Type.STRING,
            description: isStore
              ? 'Nome da loja se estiver presente no texto, ou sugestão elegante em português para a marca.'
              : 'Nome do restaurante se estiver presente no texto, ou sugestão elegante.',
          },
          subtitulo_sugerido: {
            type: Type.STRING,
            description: isStore
              ? 'Subtítulo curto em português para a capa da loja.'
              : 'Subtítulo curto para a capa do cardápio.',
          },
          categorias: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: categoryProperties,
              required: categoryRequired,
            },
          },
        },
        required: ['nome_restaurante_sugerido', 'subtitulo_sugerido', 'categorias'],
      },
    },
  });

  const jsonText = (response.text ?? '').trim();
  if (!jsonText) {
    throw new Error('A IA não retornou resposta estruturada.');
  }

  const parsed = JSON.parse(jsonText) as ParsedMenuStructure;
  if (!Array.isArray(parsed.categorias) || parsed.categorias.length === 0) {
    throw new Error('Nenhuma categoria pôde ser identificada no texto informado.');
  }

  const fallbackCat = isStore ? 'Produtos' : 'Cardápio';
  const fallbackItem = isStore ? 'Produto' : 'Prato';
  const defaultIcon = isStore ? storeCfg.categoryIconKey : 'utensils';

  parsed.categorias = parsed.categorias.map((cat) => ({
    nome: String(cat.nome || fallbackCat).trim(),
    nome_traduzido: isStore ? '' : String(cat.nome_traduzido || '').trim(),
    icone: isStore
      ? storeCfg.categoryIconKey
      : VALID_ICONS.includes(cat.icone)
        ? cat.icone
        : defaultIcon,
    descricao: String(cat.descricao || '').trim(),
    itens: (cat.itens || []).map((item) => {
      const base: ParsedMenuItem = {
        nome: String(item.nome || fallbackItem).trim(),
        descricao: String(item.descricao || '').trim(),
        preco: Number.isFinite(Number(item.preco)) ? Math.max(0, Number(item.preco)) : 0,
        mais_pedido: Boolean(item.mais_pedido),
        especialidade: Boolean(item.especialidade),
      };
      if (isPetShop) {
        const rawPara = String(item.para || '').trim().toLowerCase();
        if (rawPara === 'caes' || rawPara === 'gatos' || rawPara === 'aves' || rawPara === 'peixes') {
          base.para = rawPara;
        }
        const rawPorte = String(item.porte_peso || '').trim().slice(0, 40);
        if (rawPorte) {
          base.porte_peso = rawPorte;
        }
      }
      if (isRoupas) {
        const validSizes = new Set(['PP', 'P', 'M', 'G', 'GG']);
        if (Array.isArray(item.tamanhos)) {
          const filteredSizes = Array.from(
            new Set(
              item.tamanhos
                .map((s) => String(s || '').trim().toUpperCase())
                .filter((s): s is 'PP' | 'P' | 'M' | 'G' | 'GG' => validSizes.has(s))
            )
          );
          if (filteredSizes.length > 0) {
            const order: Record<string, number> = { PP: 0, P: 1, M: 2, G: 3, GG: 4 };
            base.tamanhos = filteredSizes.sort((a, b) => order[a] - order[b]);
          }
        }
        if (Array.isArray(item.cores)) {
          const filteredCores = Array.from(
            new Set(
              item.cores
                .map((c) => String(c || '').trim().slice(0, 40))
                .filter(Boolean)
            )
          ).slice(0, 12);
          if (filteredCores.length > 0) {
            base.cores = filteredCores;
          }
        }
      }
      if (isJoias) {
        const rawMaterial = String(item.material || '').trim().slice(0, 60);
        if (rawMaterial) {
          base.material = rawMaterial;
        }
        const rawWrap = item.embalagem_presente_preco;
        if (rawWrap !== undefined && rawWrap !== null && Number.isFinite(Number(rawWrap)) && Number(rawWrap) >= 0) {
          base.embalagem_presente_preco = Math.min(10000, Number(rawWrap));
        }
      }
      if (isCosmeticos) {
        const rawVol = String(item.volume || '').trim().slice(0, 40);
        if (rawVol) {
          base.volume = rawVol;
        }
        const rawSkin = String(item.tipo_pele || '').trim().toLowerCase().slice(0, 40);
        if (rawSkin === 'oleosa' || rawSkin === 'seca' || rawSkin === 'mista') {
          base.tipo_pele = rawSkin;
        }
        const rawTom = String(item.tom || '').trim().slice(0, 40);
        if (rawTom) {
          base.tom = rawTom;
        }
      }
      if (!isStore) {
        if (item.vegetariano === true) base.vegetariano = true;
        if (item.picante === true) base.picante = true;
        if (item.sem_gluten === true) base.sem_gluten = true;
        if (item.alcoolico === true || isAlcoholicItem(`${base.nome} ${base.descricao}`)) {
          base.alcoolico = true;
        }
        const rawServe = Math.round(Number(item.serve_pessoas));
        if (Number.isFinite(rawServe) && rawServe >= 1 && rawServe <= 50) {
          base.serve_pessoas = rawServe;
        }
      }
      return base;
    }),
  }));

  return parsed;
}

export interface ParsedBookingServiceItem {
  nome: string;
  duracaoMin: number;
  preco: number;
  descricao: string;
}

const BUSINESS_TYPE_AI_LABEL: Record<string, string> = {
  barbearia: 'Barbearia',
  salao: 'Salão de beleza',
  estetica: 'Estética e unhas',
  clinica: 'Consultório e clínica',
  personal: 'Estúdio e personal trainer',
};

/**
 * Extrai serviços (nome, duração em minutos, preço e descrição curta) a partir de texto colado.
 */
export async function parseBookingServicesWithGemini(
  rawText: string,
  businessType: string = 'barbearia'
): Promise<{ servicos: ParsedBookingServiceItem[] }> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY não configurada no servidor.');
  }

  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new Error('Cole a lista de serviços para analisar.');
  }

  const businessLabel = BUSINESS_TYPE_AI_LABEL[businessType] || 'Serviços e Agendamentos';
  const systemInstruction = [
    `Você é um especialista em organização de catálogos de atendimento para "${businessLabel}".`,
    'Receba um texto livre com serviços, preços e durações (em português) e devolva uma lista estruturada em português do Brasil.',
    'Regras obrigatórias:',
    '1. Para cada serviço identifique nome, duração em minutos (número inteiro, ex: 1h = 60, 45min = 45; se não houver duração informada, estime de forma realista entre 30 e 60 minutos), preço em Reais (número decimal; 0 se ausente) e uma descrição curta e natural (6 a 18 palavras).',
    '2. Escreva TUDO em português do Brasil direto, sem clichês.',
    '3. Nunca invente avaliações ou notas de clientes.',
  ].join('\n');

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Extraia todos os serviços de "${businessLabel}" deste texto:\n\n${trimmed}`,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          servicos: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                nome: { type: Type.STRING },
                duracaoMin: { type: Type.NUMBER },
                preco: { type: Type.NUMBER },
                descricao: { type: Type.STRING },
              },
              required: ['nome', 'duracaoMin', 'preco', 'descricao'],
            },
          },
        },
        required: ['servicos'],
      },
    },
  });

  const jsonText = (response.text ?? '').trim();
  if (!jsonText) {
    throw new Error('A IA não retornou resposta estruturada.');
  }

  const parsed = JSON.parse(jsonText) as { servicos?: ParsedBookingServiceItem[] };
  if (!Array.isArray(parsed.servicos) || parsed.servicos.length === 0) {
    throw new Error('Nenhum serviço pôde ser identificado no texto.');
  }

  return {
    servicos: parsed.servicos.map((s) => {
      const rawDur = Math.round(Number(s.duracaoMin) || 30);
      const duracaoMin = Math.max(15, Math.min(240, rawDur));
      return {
        nome: String(s.nome || 'Serviço').trim().slice(0, 120),
        duracaoMin,
        preco: Number.isFinite(Number(s.preco)) ? Math.max(0, Number(s.preco)) : 0,
        descricao: String(s.descricao || '').trim().slice(0, 260),
      };
    }),
  };
}

