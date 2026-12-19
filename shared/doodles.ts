/**
 * /shared/doodles.ts
 * Gerador determinístico com PRNG seeded (mulberry32) para "Ilustrações de Fundo em Linhas"
 * (Doodles SVG minimalistas) com variação por item de modo, desenho, posição, rotação (-25° a +25°),
 * tamanho e espessura (1 a 1.5px), efeito neon glow e vazamento pelas bordas dos cards.
 */

import type { StoreType } from './storeTypes.ts';

export type DoodleThemeKey = 'japones' | 'brasileiro' | 'arabe' | 'neutro' | 'bar-hamburgueria';
export type DoodleTone = 'primary' | 'secondary' | 'tertiary';
export type DoodleZone = 'bg' | 'edge';
export type DoodleMode = 'fundo' | 'fora' | 'ambos' | 'nenhum';
export type DoodleVisibilityMode = DoodleMode;

export type SvgPrimitive =
  | { tag: 'path'; d: string }
  | { tag: 'circle'; cx: number; cy: number; r: number }
  | { tag: 'line'; x1: number; y1: number; x2: number; y2: number };

export interface DoodlePlacement {
  id: string;
  motif: string;
  viewBox: string;
  primitives: SvgPrimitive[];
  sizePx: number;
  top?: string;
  right?: string;
  bottom?: string;
  left?: string;
  rotateDeg: number;
  opacity: number;
  strokeWidth: number;
  tone: DoodleTone;
  zone: DoodleZone;
  isAlcoholWarning?: boolean;
}

interface MotifDef {
  viewBox: string;
  primitives: SvgPrimitive[];
  strokeWidth?: number;
}

const MOTIFS: Record<string, MotifDef> = {
  // Carpaccio: fatias finas de carne sobrepostas com veios de marmorização e alcaparras
  carpaccio: {
    viewBox: '0 0 52 44',
    strokeWidth: 1.4,
    primitives: [
      { tag: 'path', d: 'M8 24C8 14.5 16.5 8 27 8C37.5 8 44 14 44 22C44 30.5 36.5 36 26 36C15.5 36 8 31.5 8 24Z' },
      { tag: 'path', d: 'M14 25C15 18 22 14 31 14C37 14 41 18 41 23' },
      { tag: 'path', d: 'M17 21C22 19 27 21 32 18' },
      { tag: 'path', d: 'M16 28C22 26 28 29 35 26' },
      { tag: 'circle', cx: 24, cy: 23, r: 1.4 },
      { tag: 'circle', cx: 31, cy: 22, r: 1.2 },
    ],
  },

  // Burrata: trouxinha de queijo artesanal com topo amarrado e creme derretendo na base
  burrata: {
    viewBox: '0 0 48 48',
    strokeWidth: 1.4,
    primitives: [
      { tag: 'path', d: 'M20 7L22 12H26L28 7' },
      { tag: 'path', d: 'M21 12H27' },
      {
        tag: 'path',
        d: 'M21 12C13 13 8 20 8 28C8 35 12 39 17 38.5C19.5 38.2 20 42 22.5 42C25 42 25.5 37.5 28 38C30.5 38.5 31 41 33.5 40.5C36 40 40 35.5 40 28C40 20 35 13 27 12',
      },
      { tag: 'path', d: 'M14 27C17 30 21 29 24 31C27 33 31 30 34 27' },
      { tag: 'path', d: 'M13 38.5C12.5 41 14 43 16 42.5C18 42 18 39 17.5 38' },
    ],
  },

  // Bruschetta: fatia rústica de pão italiano com cubinhos de tomate e folha de manjericão
  bruschetta: {
    viewBox: '0 0 52 44',
    strokeWidth: 1.4,
    primitives: [
      { tag: 'path', d: 'M7 26L14 14C19 10 35 10 41 15L45 25C43 32 35 35 24 35C14 35 8 31 7 26Z' },
      { tag: 'path', d: 'M11 26C17 30 34 30 42 24' },
      { tag: 'path', d: 'M19 18L23 15L26 19L22 22Z' },
      { tag: 'path', d: 'M28 17L32 14L35 18L31 21Z' },
      { tag: 'path', d: 'M24 14C24 10 28 7 32 7C32 11 28 14 24 14Z' },
    ],
  },

  // Queijos variados
  cheese: {
    viewBox: '0 0 48 40',
    strokeWidth: 1.4,
    primitives: [
      { tag: 'path', d: 'M7 21L33 10L41 19V31L7 33V21Z' },
      { tag: 'line', x1: 7, y1: 21, x2: 41, y2: 19 },
      { tag: 'circle', cx: 18, cy: 26, r: 2.3 },
      { tag: 'circle', cx: 29, cy: 24, r: 1.8 },
      { tag: 'circle', cx: 35, cy: 27, r: 1.4 },
    ],
  },

  // Massa / Espaguete no garfo
  pasta: {
    viewBox: '0 0 48 48',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'line', x1: 11, y1: 7, x2: 18, y2: 24 },
      { tag: 'line', x1: 15, y1: 6, x2: 21, y2: 23 },
      { tag: 'line', x1: 19, y1: 5, x2: 24, y2: 22 },
      { tag: 'path', d: 'M14 27C17 22 31 22 34 27C36 31 31 35 24 35C17 35 12 31 14 27Z' },
      { tag: 'path', d: 'M16 30C20 27.5 28 27.5 32 30' },
      { tag: 'path', d: 'M9 38C15 42 33 42 39 38' },
    ],
  },

  // Pizza
  pizza: {
    viewBox: '0 0 44 44',
    strokeWidth: 1.4,
    primitives: [
      { tag: 'path', d: 'M9 12C17 7 27 7 35 12L22 39L9 12Z' },
      { tag: 'path', d: 'M11 16C18 12 26 12 33 16' },
      { tag: 'circle', cx: 20, cy: 21, r: 2.2 },
      { tag: 'circle', cx: 26, cy: 25, r: 2.0 },
      { tag: 'circle', cx: 21, cy: 30, r: 1.5 },
    ],
  },

  // Burger / Sanduíche artesanal
  burger: {
    viewBox: '0 0 46 42',
    strokeWidth: 1.4,
    primitives: [
      { tag: 'path', d: 'M9 18C9 11 15 7 23 7C31 7 37 11 37 18H9Z' },
      { tag: 'path', d: 'M8 22H38' },
      { tag: 'path', d: 'M10 22L15 26L21 22L27 26L33 22L36 25' },
      { tag: 'path', d: 'M9 28H37V32C37 34.2 35.2 36 33 36H13C10.8 36 9 34.2 9 32V28Z' },
      { tag: 'line', x1: 18, y1: 12, x2: 20, y2: 12 },
      { tag: 'line', x1: 26, y1: 11, x2: 28, y2: 11 },
    ],
  },

  // Pastel / Esfiha / Petisco meia-lua crocante
  snack: {
    viewBox: '0 0 48 38',
    strokeWidth: 1.4,
    primitives: [
      { tag: 'path', d: 'M8 26C8 15 15 9 24 9C33 9 40 15 40 26L36 29L30 27L24 30L18 27L12 29L8 26Z' },
      { tag: 'path', d: 'M14 23C18 18 30 18 34 23' },
    ],
  },

  // Camarão / Frutos do mar
  shrimp: {
    viewBox: '0 0 44 44',
    strokeWidth: 1.4,
    primitives: [
      {
        tag: 'path',
        d: 'M32 14C28 9 18 9 13 15C8 21 10 30 17 34C21 36 26 35 28 32L33 35L31 29C27 30 22 30 19 27C16 24 16 19 20 16C24 13 29 14 32 14Z',
      },
      { tag: 'path', d: 'M17 12L12 8M20 11L18 6' },
      { tag: 'circle', cx: 26, cy: 13.5, r: 1.1 },
    ],
  },

  // Sobremesa / Torta / Pudim
  dessert: {
    viewBox: '0 0 46 44',
    strokeWidth: 1.4,
    primitives: [
      { tag: 'path', d: 'M10 30L14 16H32L36 30H10Z' },
      { tag: 'path', d: 'M13 16C14 13 17 12 23 12C29 12 32 13 33 16' },
      { tag: 'path', d: 'M14 19C16 23 19 19 22 22C25 25 28 19 32 21' },
      { tag: 'line', x1: 7, y1: 34, x2: 39, y2: 34 },
    ],
  },

  // Café / Expresso / Cappuccino
  coffee: {
    viewBox: '0 0 46 44',
    strokeWidth: 1.4,
    primitives: [
      { tag: 'path', d: 'M11 19H31V28C31 32.4 27.4 36 23 36H19C14.6 36 11 32.4 11 28V19Z' },
      { tag: 'path', d: 'M31 21H34C36.2 21 37.5 22.5 37.5 24.5C37.5 26.5 36.2 28 34 28H31' },
      { tag: 'line', x1: 8, y1: 39, x2: 34, y2: 39 },
      { tag: 'path', d: 'M17 15C15.5 12 18.5 10 17 7' },
      { tag: 'path', d: 'M24 15C22.5 12 25.5 10 24 7' },
    ],
  },

  // Feijões em forma de rim (traço simples + hilo interno) para feijoada / feijão
  bean: {
    viewBox: '0 0 48 48',
    strokeWidth: 1.4,
    primitives: [
      {
        tag: 'path',
        d: 'M15 9C22 6 31 10 32 19C33 27.5 25 34 16.5 31.5C12 30.2 9.5 26 11.4 22.3C12.8 19.6 16.5 19.5 16.5 16.2C16.5 13.5 12 10.4 15 9Z',
      },
      { tag: 'path', d: 'M19 17.2C20.5 19.2 20.5 21.8 18.8 23.8' },
      {
        tag: 'path',
        d: 'M29 25C34 23 40 26 40.5 32C41 37.5 35.5 41.5 30 39.8C27 38.8 25.5 36.2 26.7 33.8C27.6 32 30 31.8 30 29.6C30 28 27 26 29 25Z',
      },
      { tag: 'path', d: 'M31.8 30.6C32.8 32 32.8 33.8 31.6 35.2' },
    ],
  },

  // Grão-de-bico estilizado (homus, falafel, pasta árabe)
  chickpea: {
    viewBox: '0 0 48 48',
    strokeWidth: 1.4,
    primitives: [
      { tag: 'path', d: 'M14 14C19 9 29 10 31 17C32.5 22.5 28 28 22 29C15.5 30 10 25 11 19C11.4 16.6 12.6 15.2 14 14Z' },
      { tag: 'path', d: 'M14 14C15.5 16 17 16.5 19 15.5' },
      { tag: 'path', d: 'M21 15C22.5 18 22 22 19.5 25' },
      { tag: 'path', d: 'M29 29C33 26 40 27.5 41 32.5C42 37 38 41 33 40.5C28 40 25.5 36 27 32C27.5 30.6 28.2 29.7 29 29Z' },
      { tag: 'path', d: 'M33.5 31C34.5 33 34 35.5 32.5 37.5' },
      { tag: 'path', d: 'M9 32C12 29.5 17 31 17.5 35C18 38.5 14.5 41.5 11 40.5C8 39.5 6.5 36 8 33.5C8.3 32.8 8.6 32.3 9 32Z' },
    ],
  },

  // Peixe estilizado (sushi / peixe / sashimi)
  fish: {
    viewBox: '0 0 48 32',
    strokeWidth: 1.4,
    primitives: [
      {
        tag: 'path',
        d: 'M4 16C11 6.8 24.5 6.2 34 15C38.2 11 42.6 9.2 45 9.2C43 13.2 43 18.8 45 22.8C42.6 22.8 38.2 21 34 17C24.5 25.8 11 25.2 4 16Z',
      },
      { tag: 'circle', cx: 12.5, cy: 15, r: 1.4 },
      { tag: 'path', d: 'M19.5 11.5C21.3 14.1 21.3 17.9 19.5 20.5' },
    ],
  },

  // Hashi + tigela minimalista
  chopsticks: {
    viewBox: '0 0 48 48',
    strokeWidth: 1.4,
    primitives: [
      { tag: 'line', x1: 8, y1: 38, x2: 39, y2: 7 },
      { tag: 'line', x1: 14, y1: 42, x2: 43, y2: 14 },
      { tag: 'path', d: 'M9 27H29C29 33 24.5 37 19 37C13.5 37 9 33 9 27Z' },
      { tag: 'line', x1: 15, y1: 39.5, x2: 23, y2: 39.5 },
    ],
  },

  // Flor de cerejeira (sakura)
  sakura: {
    viewBox: '0 0 48 48',
    strokeWidth: 1.3,
    primitives: [
      { tag: 'circle', cx: 24, cy: 24, r: 2.8 },
      { tag: 'path', d: 'M24 21C21.5 15 20 9 22.4 7.4L24 9.5L25.6 7.4C28 9 26.5 15 24 21Z' },
      { tag: 'path', d: 'M26.8 23.1C32.2 19.3 38 17.2 39.8 19.5L37.5 21.2L39.6 22.9C38.1 25.4 32.3 24.4 26.8 23.1Z' },
      { tag: 'path', d: 'M25.7 26.3C30.2 31.3 33.4 36.6 31.2 38.6L29.1 36.9L27.9 39.4C25.2 38.6 25.2 32.3 25.7 26.3Z' },
      { tag: 'path', d: 'M22.3 26.3C22.8 32.3 22.8 38.6 20.1 39.4L18.9 36.9L16.8 38.6C14.6 36.6 17.8 31.3 22.3 26.3Z' },
      { tag: 'path', d: 'M21.2 23.1C15.7 24.4 9.9 25.4 8.4 22.9L10.5 21.2L8.2 19.5C10 17.2 15.8 19.3 21.2 23.1Z' },
    ],
  },

  // Osso pequeno
  bone: {
    viewBox: '0 0 48 26',
    strokeWidth: 1.4,
    primitives: [
      {
        tag: 'path',
        d: 'M10.5 13C8 13 6 11 6 8.5C6 6 8 4 10.5 4C12.7 4 14.5 5.5 14.9 7.5H33.1C33.5 5.5 35.3 4 37.5 4C40 4 42 6 42 8.5C42 11 40 13 37.5 13C40 13 42 15 42 17.5C42 20 40 22 37.5 22C35.3 22 33.5 20.5 33.1 18.5H14.9C14.5 20.5 12.7 22 10.5 22C8 22 6 20 6 17.5C6 15 8 13 10.5 13Z',
      },
    ],
  },

  // Fumaça subindo (churrasco / brasa)
  smoke: {
    viewBox: '0 0 40 48',
    strokeWidth: 1.4,
    primitives: [
      { tag: 'path', d: 'M11 42C7 35 15 28 11 20C7 14 14 8 11 4' },
      { tag: 'path', d: 'M20 44C16 36 24 27 19 18C15 12 22 7 20 3' },
      { tag: 'path', d: 'M29 40C26 34 32 28 28 21C25 16 30 11 28 7' },
    ],
  },

  // Copo com canudo e cubo de gelo
  glass: {
    viewBox: '0 0 40 48',
    strokeWidth: 1.4,
    primitives: [
      { tag: 'path', d: 'M10 12L13.2 42H26.8L30 12' },
      {
        tag: 'path',
        d: 'M10 12C10 10.4 14.5 9.2 20 9.2C25.5 9.2 30 10.4 30 12C30 13.6 25.5 14.8 20 14.8C14.5 14.8 10 13.6 10 12Z',
      },
      { tag: 'path', d: 'M22.5 14L27 4.5H32.5' },
      { tag: 'path', d: 'M15.5 24.5L19.5 21.5L22.5 25.5L18.5 28.5Z' },
    ],
  },

  // Taça (vinho / saquê / espumante)
  wineglass: {
    viewBox: '0 0 40 48',
    strokeWidth: 1.4,
    primitives: [
      { tag: 'path', d: 'M12 8H28L27 17C26.5 22 23.5 25.5 20 25.5C16.5 25.5 13.5 22 13 17L12 8Z' },
      { tag: 'line', x1: 20, y1: 25.5, x2: 20, y2: 41 },
      { tag: 'line', x1: 14, y1: 41, x2: 26, y2: 41 },
      { tag: 'path', d: 'M13.5 16.5C16 15.5 24 17.5 26.5 16.5' },
    ],
  },

  // Garrafa
  bottle: {
    viewBox: '0 0 36 48',
    strokeWidth: 1.4,
    primitives: [
      {
        tag: 'path',
        d: 'M15 4H21V11L25 17V42C25 43.1 24.1 44 23 44H13C11.9 44 11 43.1 11 42V17L15 11V4Z',
      },
      { tag: 'line', x1: 14.5, y1: 7.5, x2: 21.5, y2: 7.5 },
      { tag: 'path', d: 'M11 24H25V35H11' },
    ],
  },

  // Lata
  can: {
    viewBox: '0 0 36 48',
    strokeWidth: 1.4,
    primitives: [
      { tag: 'path', d: 'M10 12L12.2 8.5H23.8L26 12V40L23.8 43H12.2L10 40V12Z' },
      { tag: 'line', x1: 10, y1: 13, x2: 26, y2: 13 },
      { tag: 'line', x1: 10, y1: 38.5, x2: 26, y2: 38.5 },
      { tag: 'line', x1: 15, y1: 20, x2: 21, y2: 29 },
    ],
  },

  // Garrafa + símbolo +18 para bebidas alcoólicas
  alcoholWarning: {
    viewBox: '0 0 54 48',
    strokeWidth: 1.45,
    primitives: [
      {
        tag: 'path',
        d: 'M12 6H18V13L22 19V40C22 41.2 21.1 42 20 42H10C8.9 42 8 41.2 8 40V19L12 13V6Z',
      },
      { tag: 'line', x1: 11.5, y1: 9.5, x2: 18.5, y2: 9.5 },
      { tag: 'path', d: 'M8 25H22V34H8' },
      { tag: 'circle', cx: 38, cy: 26, r: 12 },
      { tag: 'line', x1: 29, y1: 26, x2: 33, y2: 26 },
      { tag: 'line', x1: 31, y1: 24, x2: 31, y2: 28 },
      { tag: 'path', d: 'M35.2 23.5L36.8 22V30' },
      { tag: 'circle', cx: 42.5, cy: 24.1, r: 1.8 },
      { tag: 'circle', cx: 42.5, cy: 28.0, r: 2.0 },
    ],
  },

  // Folha botânica
  leaf: {
    viewBox: '0 0 40 40',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'path', d: 'M8 32C8 17.5 17.5 8 32 8C32 22.5 22.5 32 8 32Z' },
      { tag: 'line', x1: 8, y1: 32, x2: 25, y2: 15 },
      { tag: 'line', x1: 15, y1: 25, x2: 15, y2: 19 },
      { tag: 'line', x1: 19, y1: 21, x2: 25, y2: 21 },
    ],
  },

  // Talheres minimalistas
  cutlery: {
    viewBox: '0 0 40 40',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'line', x1: 11, y1: 33, x2: 27, y2: 17 },
      { tag: 'path', d: 'M24 14L29 9M27 17L32 12M30 20L35 15' },
      { tag: 'path', d: 'M23.5 13.5C25.5 17 26.5 18 30.5 20.5' },
      { tag: 'line', x1: 29, y1: 33, x2: 12, y2: 16 },
      { tag: 'path', d: 'M12 16C9.5 13.5 9 9.5 11.5 7L19 14.5' },
    ],
  },

  // Ondas fluidas
  waves: {
    viewBox: '0 0 48 28',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'path', d: 'M4 8C9 4.5 14 4.5 19 8C24 11.5 29 11.5 34 8C38 5.2 41.5 5.2 44 7' },
      { tag: 'path', d: 'M4 15.5C9 12 14 12 19 15.5C24 19 29 19 34 15.5C38 12.7 41.5 12.7 44 14.5' },
      { tag: 'path', d: 'M7 22.5C11.5 19.5 16 19.5 20.5 22.5C25 25.5 29.5 25.5 34 22.5' },
    ],
  },

  // Estrela geométrica árabe
  star: {
    viewBox: '0 0 40 40',
    strokeWidth: 1.25,
    primitives: [
      { tag: 'path', d: 'M20 4L23.8 16.2L36 20L23.8 23.8L20 36L16.2 23.8L4 20L16.2 16.2Z' },
      { tag: 'circle', cx: 20, cy: 20, r: 4.5 },
    ],
  },

  // Combo: Garrafa de vinho com rótulo + taça elegante
  wineCombo: {
    viewBox: '0 0 80 68',
    strokeWidth: 1.2,
    primitives: [
      { tag: 'path', d: 'M21 6H29V15L35 23V58C35 60.2 33.2 62 31 62H19C16.8 62 15 60.2 15 58V23L21 15V6Z' },
      { tag: 'line', x1: 20.5, y1: 10.5, x2: 29.5, y2: 10.5 },
      { tag: 'path', d: 'M15 31H35V49H15' },
      { tag: 'path', d: 'M19 37H31M19 41H27' },
      { tag: 'circle', cx: 25, cy: 45, r: 1.8 },
      { tag: 'path', d: 'M46 25H64L62.5 36C61.8 42.2 58.6 46 55 46C51.4 46 48.2 42.2 47.5 36L46 25Z' },
      { tag: 'path', d: 'M47.8 34.5C51.2 33.2 58.8 36 62.2 34.5' },
      { tag: 'line', x1: 55, y1: 46, x2: 55, y2: 61 },
      { tag: 'path', d: 'M47.5 61.5H62.5' },
    ],
  },

  // Prato de massa artesanal com garfo enrolando o espaguete
  pastaFork: {
    viewBox: '0 0 84 68',
    strokeWidth: 1.2,
    primitives: [
      { tag: 'path', d: 'M10 43C10 53 24 60 42 60C60 60 74 53 74 43' },
      { tag: 'path', d: 'M14 40C14 33 26.5 28 42 28C57.5 28 70 33 70 40C70 47 57.5 52 42 52C26.5 52 14 47 14 40Z' },
      { tag: 'path', d: 'M22 41C25 36.5 33 34.5 42 35C51 35.5 58 37.5 61 42' },
      { tag: 'path', d: 'M25 44.5C30 41 37 40 44 41C50 42 55 43.5 58 45.5' },
      { tag: 'path', d: 'M32 37C35 32 45 31.5 49 36.5C52 40 46 44 39 43.5C33 43 30 39.5 32 37Z' },
      { tag: 'line', x1: 59, y1: 8, x2: 43, y2: 33 },
      { tag: 'line', x1: 55.5, y1: 6.5, x2: 40.5, y2: 30.5 },
      { tag: 'line', x1: 62.5, y1: 9.5, x2: 46, y2: 34.5 },
      { tag: 'path', d: 'M59 8C60.5 5.5 64 5 66 7L57 21' },
      { tag: 'path', d: 'M38.5 34.5C41 32 45.5 32.5 47.5 35.5' },
    ],
  },

  // Tábua rústica com corte grelhado na brasa e alecrim
  steakBoard: {
    viewBox: '0 0 84 64',
    strokeWidth: 1.2,
    primitives: [
      { tag: 'path', d: 'M12 18C12 14.7 14.7 12 18 12H62C65.3 12 68 14.7 68 18V46C68 49.3 65.3 52 62 52H18C14.7 52 12 49.3 12 46V18Z' },
      { tag: 'path', d: 'M68 28H74C76.2 28 78 29.8 78 32C78 34.2 76.2 36 74 36H68' },
      { tag: 'path', d: 'M21 31C21 23.5 28 19 39 19C49.5 19 56 23 56 30.5C56 38.5 48.5 44 37.5 44C27 44 21 38.5 21 31Z' },
      { tag: 'line', x1: 27, y1: 26, x2: 37, y2: 38 },
      { tag: 'line', x1: 35, y1: 24, x2: 45, y2: 37 },
      { tag: 'line', x1: 43, y1: 24, x2: 51, y2: 34 },
      { tag: 'path', d: 'M56 39L64 46M59 42L62 39M61 44L58 47' },
    ],
  },

  // Coquetel com rodela de limão e hortelã
  cocktailCitrus: {
    viewBox: '0 0 72 68',
    strokeWidth: 1.2,
    primitives: [
      { tag: 'path', d: 'M17 20H49L33 41L17 20Z' },
      { tag: 'line', x1: 33, y1: 41, x2: 33, y2: 59 },
      { tag: 'path', d: 'M24 59H42' },
      { tag: 'path', d: 'M23 27.5C27 26.5 39 29 43 27.5' },
      { tag: 'circle', cx: 50, cy: 19, r: 8.5 },
      { tag: 'line', x1: 44, y1: 13, x2: 56, y2: 25 },
      { tag: 'line', x1: 56, y1: 13, x2: 44, y2: 25 },
      { tag: 'path', d: 'M31 27L38 9H44' },
    ],
  },

  // Combinado japonês na travessa geta + hashis
  sushiPlatter: {
    viewBox: '0 0 84 64',
    strokeWidth: 1.2,
    primitives: [
      { tag: 'path', d: 'M12 24H62V48H12V24Z' },
      { tag: 'line', x1: 20, y1: 48, x2: 20, y2: 54 },
      { tag: 'line', x1: 54, y1: 48, x2: 54, y2: 54 },
      { tag: 'path', d: 'M18 35C18 31 22 29 27 29C32 29 36 31 36 35V41H18V35Z' },
      { tag: 'path', d: 'M18 36C23 34 31 34 36 36' },
      { tag: 'circle', cx: 49, cy: 36, r: 6.5 },
      { tag: 'circle', cx: 49, cy: 36, r: 2.3 },
      { tag: 'line', x1: 38, y1: 21, x2: 74, y2: 9 },
      { tag: 'line', x1: 41, y1: 25, x2: 76, y2: 16 },
    ],
  },

  // Café especial: xícara com pires, vapor e grão
  coffeeSet: {
    viewBox: '0 0 76 64',
    strokeWidth: 1.2,
    primitives: [
      { tag: 'path', d: 'M18 26H48V38C48 44.6 42.6 50 36 50H30C23.4 50 18 44.6 18 38V26Z' },
      { tag: 'path', d: 'M48 29H52.5C55.5 29 57.5 31.2 57.5 34.2C57.5 37.2 55.5 39.5 52.5 39.5H48' },
      { tag: 'path', d: 'M12 53C18 56 48 56 54 53' },
      { tag: 'path', d: 'M26 21C24 16 29 13 27 8' },
      { tag: 'path', d: 'M36 20C34 15 39 12 37 7' },
      { tag: 'circle', cx: 63, cy: 46, r: 4.5 },
      { tag: 'path', d: 'M61 42.5C63 44.5 63 47.5 61 49.5' },
    ],
  },

  // Lua crescente elegante com estrela
  crescentMoon: {
    viewBox: '0 0 44 44',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'path', d: 'M27 8C19 9 13 15.5 13 23.5C13 31.5 19.5 37.5 27.5 37.5C30.8 37.5 33.8 36.4 36.2 34.4C29.5 34.8 23.8 29.8 23.8 22.8C23.8 16.5 27.8 11.4 33.4 9.5C31.4 8.5 29.2 8 27 8Z' },
      { tag: 'path', d: 'M32 14L33.2 17.5L36.8 18.6L33.2 19.7L32 23.2L30.8 19.7L27.2 18.6L30.8 17.5Z' },
    ],
  },

  // Especiarias: anis estrelado e grãos aromáticos
  spice: {
    viewBox: '0 0 44 44',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'path', d: 'M22 6L24.8 15.2L34 14L27.5 20.8L35 27L25.5 26.8L22 36L18.5 26.8L9 27L16.5 20.8L10 14L19.2 15.2Z' },
      { tag: 'circle', cx: 22, cy: 20.5, r: 2.2 },
      { tag: 'circle', cx: 10, cy: 34, r: 1.8 },
      { tag: 'circle', cx: 35, cy: 35, r: 1.5 },
    ],
  },

  // Ramo de oliveira / ervas aromáticas
  olive: {
    viewBox: '0 0 46 44',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'path', d: 'M8 34C16 28 26 20 38 10' },
      { tag: 'path', d: 'M15 28C11 22 14 15 20 17C20 23 18 27 15 28Z' },
      { tag: 'path', d: 'M25 20C24 13 28 9 34 11C33 17 29 20 25 20Z' },
      { tag: 'circle', cx: 23, cy: 27, r: 3.4 },
      { tag: 'circle', cx: 33, cy: 21, r: 3.0 },
    ],
  },

  // Fatia cítrica (limão siciliano / laranja)
  citrus: {
    viewBox: '0 0 44 44',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'circle', cx: 22, cy: 22, r: 15 },
      { tag: 'circle', cx: 22, cy: 22, r: 11.5 },
      { tag: 'line', x1: 22, y1: 10.5, x2: 22, y2: 33.5 },
      { tag: 'line', x1: 10.5, y1: 22, x2: 33.5, y2: 22 },
      { tag: 'line', x1: 14, y1: 14, x2: 30, y2: 30 },
      { tag: 'line', x1: 30, y1: 14, x2: 14, y2: 30 },
    ],
  },

  // Pimenta aromática estilizada
  chili: {
    viewBox: '0 0 44 44',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'path', d: 'M28 8C30 10 32 10 34 9' },
      { tag: 'path', d: 'M27 12C20 13 13 20 10 30C9 33.5 11.5 36 15 34.5C23 31 30 23 31 15C31.2 13.2 29.4 11.7 27 12Z' },
      { tag: 'path', d: 'M25 16C22 19 18 24 15 29' },
    ],
  },

  // Espetinho / Shawarma / Kafta / Robata na brasa
  skewer: {
    viewBox: '0 0 56 44',
    strokeWidth: 1.3,
    primitives: [
      { tag: 'line', x1: 7, y1: 37, x2: 49, y2: 7 },
      { tag: 'path', d: 'M15 25C13 23 14 19 17 18C20 17 23 19 23 22C23 25 18 27 15 25Z' },
      { tag: 'path', d: 'M25 18C23 16 24 12 27 11C30 10 33 12 33 15C33 18 28 20 25 18Z' },
      { tag: 'path', d: 'M34 12C32 10 33 6 36 5C39 4 42 6 42 9C42 12 37 14 34 12Z' },
      { tag: 'path', d: 'M13 33L9 35' },
    ],
  },

  // Bule árabe tradicional de chá / café
  teapot: {
    viewBox: '0 0 72 64',
    strokeWidth: 1.25,
    primitives: [
      { tag: 'path', d: 'M22 28C20 21 26 16 34 16C42 16 48 21 46 28L49 46C49 49.5 46 52 42 52H26C22 52 19 49.5 19 46L22 28Z' },
      { tag: 'path', d: 'M28 16C29 12 31 10 34 10C37 10 39 12 40 16' },
      { tag: 'circle', cx: 34, cy: 8, r: 2 },
      { tag: 'path', d: 'M46 29C53 26 57 20 56 15' },
      { tag: 'path', d: 'M20 29C13 29 10 34 11 39C12 43 16 45 19 44' },
      { tag: 'path', d: 'M24 55H44' },
    ],
  },

  // Constelação de brilhos minimalistas
  sparkle: {
    viewBox: '0 0 40 40',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'path', d: 'M18 6L20.5 15.5L30 18L20.5 20.5L18 30L15.5 20.5L6 18L15.5 15.5Z' },
      { tag: 'path', d: 'M31 7L32 10L35 11L32 12L31 15L30 12L27 11L30 10Z' },
      { tag: 'circle', cx: 10, cy: 31, r: 1.6 },
    ],
  },

  // --- ROUPAS ---
  hanger: {
    viewBox: '0 0 48 40',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'path', d: 'M24 14C24 11 21.5 9 24 7C26.5 5 29 7.5 27.5 10L24 14Z' },
      { tag: 'path', d: 'M24 14L6 27C4.8 27.8 5.4 30 7 30H41C42.6 30 43.2 27.8 42 27L24 14Z' },
    ],
  },
  tshirt: {
    viewBox: '0 0 48 44',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'path', d: 'M16 8C18 11 30 11 32 8L41 14L37 22L33 20V37H15V20L11 22L7 14L16 8Z' },
      { tag: 'path', d: 'M19 8.5C21 12 27 12 29 8.5' },
    ],
  },
  dress: {
    viewBox: '0 0 44 48',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'path', d: 'M17 7L19 15H25L27 7' },
      { tag: 'path', d: 'M16 15L14 21H30L28 15' },
      { tag: 'path', d: 'M14 21L8 41H36L30 21' },
      { tag: 'line', x1: 15, y1: 21, x2: 29, y2: 21 },
    ],
  },
  handbag: {
    viewBox: '0 0 44 44',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'path', d: 'M16 16V12C16 8.7 18.7 6 22 6C25.3 6 28 8.7 28 12V16' },
      { tag: 'path', d: 'M9 16H35L37 37H7L9 16Z' },
      { tag: 'circle', cx: 22, cy: 23, r: 2 },
    ],
  },
  sneaker: {
    viewBox: '0 0 52 36',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'path', d: 'M7 24L11 11L17 15C21 15 25 12 28 10L34 18C39 19 45 20 45 25V28H7V24Z' },
      { tag: 'line', x1: 7, y1: 24.5, x2: 45, y2: 24.5 },
      { tag: 'line', x1: 23, y1: 14, x2: 26, y2: 16.5 },
      { tag: 'line', x1: 27, y1: 12.5, x2: 30, y2: 15 },
    ],
  },
  glasses: {
    viewBox: '0 0 52 32',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'path', d: 'M6 14H22L20 24C19.5 26 17.5 27 14 27C10 27 7 25 6.5 21L6 14Z' },
      { tag: 'path', d: 'M30 14H46L45.5 21C45 25 42 27 38 27C34.5 27 32.5 26 32 24L30 14Z' },
      { tag: 'path', d: 'M22 15C24 13.5 28 13.5 30 15' },
      { tag: 'path', d: 'M6 14L12 7M46 14L40 7' },
    ],
  },
  cap: {
    viewBox: '0 0 48 36',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'path', d: 'M9 22C9 13 15.5 7 24 7C32.5 7 39 13 39 22H9Z' },
      { tag: 'path', d: 'M39 22L45 24C43 26.5 36 27 28 26H9' },
      { tag: 'path', d: 'M24 7C21 12 20 17 20 22' },
      { tag: 'circle', cx: 24, cy: 6, r: 1.4 },
    ],
  },

  // --- JOIAS ---
  ring: {
    viewBox: '0 0 44 44',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'circle', cx: 22, cy: 26, r: 11 },
      { tag: 'circle', cx: 22, cy: 26, r: 7.5 },
      { tag: 'path', d: 'M17 14L20 9H24L27 14L22 18L17 14Z' },
    ],
  },
  diamond: {
    viewBox: '0 0 48 42',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'path', d: 'M13 9H35L42 18L24 36L6 18L13 9Z' },
      { tag: 'line', x1: 6, y1: 18, x2: 42, y2: 18 },
      { tag: 'path', d: 'M13 9L18 18L24 36L30 18L35 9' },
      { tag: 'path', d: 'M18 18L24 9L30 18' },
    ],
  },
  necklace: {
    viewBox: '0 0 44 44',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'path', d: 'M10 8C10 19 15.5 27 22 27C28.5 27 34 19 34 8' },
      { tag: 'path', d: 'M22 27L26 32L22 38L18 32L22 27Z' },
    ],
  },
  // Brinco de pérola (gancho + pérola com brilho)
  earring: {
    viewBox: '0 0 44 48',
    strokeWidth: 2,
    primitives: [
      { tag: 'path', d: 'M14 9C14 6.8 15.8 5 18 5C20.2 5 22 6.8 22 9V12' },
      { tag: 'line', x1: 14, y1: 9, x2: 14, y2: 17 },
      { tag: 'circle', cx: 14, cy: 23, r: 6 },
      { tag: 'path', d: 'M12 21C12.5 20 13.5 19.5 14.5 19.7' },
      { tag: 'path', d: 'M30 14C30 11.8 31.8 10 34 10C36.2 10 38 11.8 38 14V17' },
      { tag: 'line', x1: 30, y1: 14, x2: 30, y2: 22 },
      { tag: 'circle', cx: 30, cy: 28, r: 6 },
      { tag: 'path', d: 'M28 26C28.5 25 29.5 24.5 30.5 24.7' },
    ],
  },
  bracelet: {
    viewBox: '0 0 48 36',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'path', d: 'M7 18C7 11.5 14.5 7 24 7C33.5 7 41 11.5 41 18C41 24.5 33.5 29 24 29C14.5 29 7 24.5 7 18Z' },
      { tag: 'path', d: 'M11 18C11 13.8 16.8 10.5 24 10.5C31.2 10.5 37 13.8 37 18C37 22.2 31.2 25.5 24 25.5C16.8 25.5 11 22.2 11 18Z' },
      { tag: 'circle', cx: 24, cy: 29, r: 2.3 },
    ],
  },
  pearl: {
    viewBox: '0 0 44 44',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'circle', cx: 22, cy: 23, r: 8.5 },
      { tag: 'path', d: 'M18.5 19.5C19.5 17.8 21.5 17 23.5 17.3' },
      { tag: 'path', d: 'M8 27C10 34 15.5 37 22 37C28.5 37 34 34 36 27' },
      { tag: 'path', d: 'M22 7L23.3 10.5L26.8 11.8L23.3 13.1L22 16.6L20.7 13.1L17.2 11.8L20.7 10.5Z' },
    ],
  },
  watch: {
    viewBox: '0 0 40 48',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'path', d: 'M15 6H25V13H15V6Z' },
      { tag: 'path', d: 'M15 35H25V42H15V35Z' },
      { tag: 'circle', cx: 20, cy: 24, r: 10 },
      { tag: 'line', x1: 20, y1: 24, x2: 20, y2: 18 },
      { tag: 'line', x1: 20, y1: 24, x2: 24.5, y2: 26 },
      { tag: 'line', x1: 30, y1: 24, x2: 32.5, y2: 24 },
    ],
  },

  // --- PET SHOP (5 desenhos oficiais em linha limpa) ---
  paw: {
    viewBox: '0 0 48 48',
    strokeWidth: 2,
    primitives: [
      { tag: 'circle', cx: 11.5, cy: 19, r: 3.6 },
      { tag: 'circle', cx: 19, cy: 11.5, r: 3.8 },
      { tag: 'circle', cx: 29, cy: 11.5, r: 3.8 },
      { tag: 'circle', cx: 36.5, cy: 19, r: 3.6 },
      { tag: 'path', d: 'M14 31C14 25.5 18.5 22 24 22C29.5 22 34 25.5 34 31C34 36.2 30.8 39 27.2 38.2C25.9 37.9 25 37 24 37C23 37 22.1 37.9 20.8 38.2C17.2 39 14 36.2 14 31Z' },
    ],
  },
  // Cachorro sentado de perfil
  dog: {
    viewBox: '0 0 48 48',
    strokeWidth: 2,
    primitives: [
      { tag: 'path', d: 'M29 10C32.5 10 35 12.2 35.8 14.2L40.5 15.2C41.4 15.4 41.8 16.5 41.2 17.3L39.6 19.2C38.4 20.4 36.5 20.5 34.8 20.2L33.5 24.5C34.2 28.5 34.2 34 33.8 40H37.2' },
      { tag: 'path', d: 'M29 10C25 10 22.5 12.8 22 16.8C20 19.5 16.8 23.2 15.8 29.2C14.8 34.5 17.8 40 24.2 40H33.8' },
      { tag: 'path', d: 'M26 12.2C24 14.2 23.5 18.5 25.8 20.2C27.5 21.4 29 19.2 28.5 16.2' },
      { tag: 'path', d: 'M22 40C20 35.5 21.5 31.2 26.2 31.2' },
      { tag: 'path', d: 'M16 33.5C11.2 33 8.2 29.5 9.2 24.8' },
      { tag: 'circle', cx: 34.2, cy: 14.4, r: 1 },
      { tag: 'circle', cx: 40.3, cy: 16.2, r: 1.1 },
    ],
  },
  // Gato sentado com o rabo curvo
  cat: {
    viewBox: '0 0 48 48',
    strokeWidth: 2,
    primitives: [
      { tag: 'path', d: 'M21 13L22.2 7.5L26.8 11.4H31.2L35.8 7.5L37 13C38.6 15.2 38.2 18.8 35.4 20.4C35.2 23.5 33.8 27 33.8 31.5V40H23.2C20.2 40 18.5 37.5 19.2 33.5C20 28.5 21.8 24.5 23.2 20.6C20 19 19.5 15.4 21 13Z' },
      { tag: 'path', d: 'M19.4 37.5C12.8 38.8 8.2 35.8 8.5 29.5C8.8 24.2 13 22.8 13.8 18.5C14.3 15.8 12.2 13.8 9.8 14.5' },
      { tag: 'path', d: 'M28.2 28.5V40' },
      { tag: 'circle', cx: 26.8, cy: 15.8, r: 1 },
      { tag: 'circle', cx: 32.8, cy: 15.8, r: 1 },
      { tag: 'path', d: 'M29 18L29.8 18.8L30.6 18' },
    ],
  },
  // Peixinho com 3 bolhas
  petFish: {
    viewBox: '0 0 48 48',
    strokeWidth: 2,
    primitives: [
      { tag: 'path', d: 'M16 26C21 17 31 17 36.5 25C39.8 21.8 42.5 20.5 44 20.5C43 24 43 28 44 31.5C42.5 31.5 39.8 30.2 36.5 27C31 35 21 35 16 26Z' },
      { tag: 'path', d: 'M24 19.5C26.5 15.5 30.5 15.2 32.5 18.8' },
      { tag: 'path', d: 'M24.8 21.8C26.2 24.2 26.2 27.8 24.8 30.2' },
      { tag: 'circle', cx: 20.8, cy: 24.8, r: 1.3 },
      { tag: 'circle', cx: 11.5, cy: 20.5, r: 2.2 },
      { tag: 'circle', cx: 7.5, cy: 14.2, r: 2.8 },
      { tag: 'circle', cx: 12.2, cy: 9.2, r: 1.6 },
    ],
  },
  // Biscoito em forma de osso
  boneBiscuit: {
    viewBox: '0 0 48 48',
    strokeWidth: 2,
    primitives: [
      { tag: 'path', d: 'M11.5 24C8.8 24 6.5 21.8 6.5 19.2C6.5 16.5 8.8 14.3 11.5 14.3C13.9 14.3 15.8 15.9 16.2 18.2H31.8C32.2 15.9 34.1 14.3 36.5 14.3C39.2 14.3 41.5 16.5 41.5 19.2C41.5 21.8 39.2 24 36.5 24C39.2 24 41.5 26.2 41.5 28.8C41.5 31.5 39.2 33.7 36.5 33.7C34.1 33.7 32.2 32.1 31.8 29.8H16.2C15.8 32.1 13.9 33.7 11.5 33.7C8.8 33.7 6.5 31.5 6.5 28.8C6.5 26.2 8.8 24 11.5 24Z' },
      { tag: 'circle', cx: 20, cy: 23.5, r: 0.9 },
      { tag: 'circle', cx: 24.5, cy: 25.5, r: 0.9 },
      { tag: 'circle', cx: 28.2, cy: 22.8, r: 0.9 },
    ],
  },
  // Biscoito em forma de peixe
  fishBiscuit: {
    viewBox: '0 0 48 48',
    strokeWidth: 2,
    primitives: [
      { tag: 'path', d: 'M8 24C13.5 14.5 25.5 14 33.5 22.5C36.8 19.2 39.6 18 41.5 18C40.5 22 40.5 26 41.5 30C39.6 30 36.8 28.8 33.5 25.5C25.5 34 13.5 33.5 8 24Z' },
      { tag: 'circle', cx: 15.5, cy: 22.5, r: 1.4 },
      { tag: 'circle', cx: 21.8, cy: 25.2, r: 0.9 },
      { tag: 'circle', cx: 25.8, cy: 22, r: 0.9 },
      { tag: 'circle', cx: 29, cy: 25.6, r: 0.9 },
    ],
  },

  // --- COSMÉTICOS ---
  lipstick: {
    viewBox: '0 0 40 48',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'path', d: 'M14 25H26V41H14V25Z' },
      { tag: 'path', d: 'M15.5 18H24.5V25H15.5V18Z' },
      { tag: 'path', d: 'M16.5 18V10L23.5 7V18' },
    ],
  },
  perfume: {
    viewBox: '0 0 44 48',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'path', d: 'M17 7H27V13H17V7Z' },
      { tag: 'path', d: 'M19 13H25V17H19V13Z' },
      { tag: 'path', d: 'M11 19C11 17.9 11.9 17 13 17H31C32.1 17 33 17.9 33 19V39C33 40.7 31.7 42 30 42H14C12.3 42 11 40.7 11 39V19Z' },
      { tag: 'path', d: 'M15 23H29V35H15V23Z' },
    ],
  },
  serum: {
    viewBox: '0 0 40 48',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'path', d: 'M17 6C17 4.9 18.3 4 20 4C21.7 4 23 4.9 23 6V12H17V6Z' },
      { tag: 'path', d: 'M15 12H25V17H15V12Z' },
      { tag: 'path', d: 'M12 20L15 17H25L28 20V40C28 41.7 26.7 43 25 43H15C13.3 43 12 41.7 12 40V20Z' },
      { tag: 'path', d: 'M20 25C20 25 24 30 24 33A4 4 0 1 1 16 33C16 30 20 25 20 25Z' },
    ],
  },
  brush: {
    viewBox: '0 0 40 48',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'path', d: 'M17 24H23L22 43H18L17 24Z' },
      { tag: 'path', d: 'M16 19H24V24H16V19Z' },
      { tag: 'path', d: 'M16 19C12 16 12 10 15 6C18 4.5 22 4.5 25 6C28 10 28 16 24 19' },
      { tag: 'line', x1: 19, y1: 11, x2: 19, y2: 19 },
      { tag: 'line', x1: 22, y1: 10, x2: 22, y2: 19 },
    ],
  },
  nailPolish: {
    viewBox: '0 0 40 48',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'path', d: 'M16 6H24L23 18H17L16 6Z' },
      { tag: 'path', d: 'M11 22C11 19.8 12.8 18 15 18H25C27.2 18 29 19.8 29 22V39C29 41.2 27.2 43 25 43H15C12.8 43 11 41.2 11 39V22Z' },
      { tag: 'path', d: 'M14 29C17 27 23 31 26 29' },
    ],
  },
  drop: {
    viewBox: '0 0 40 46',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'path', d: 'M20 6C20 6 31 19 31 27A11 11 0 1 1 9 27C9 19 20 6 20 6Z' },
      { tag: 'path', d: 'M15 27C15 30.5 17 33 20 33.5' },
    ],
  },
  mirror: {
    viewBox: '0 0 42 48',
    strokeWidth: 1.35,
    primitives: [
      { tag: 'circle', cx: 21, cy: 18, r: 12 },
      { tag: 'circle', cx: 21, cy: 18, r: 9 },
      { tag: 'path', d: 'M18.5 30H23.5L22.5 44H19.5L18.5 30Z' },
      { tag: 'line', x1: 17, y1: 14, x2: 22, y2: 19 },
    ],
  },
};

type MotifKey = keyof typeof MOTIFS;

function normalizeText(value: string): string {
  return (value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Sorteia o modo do doodle UMA VEZ de forma determinística pelo id do item:
 * fundo ~28%, fora ~28%, ambos ~30%, nenhum ~14% (claramente o menos frequente).
 */
export function getDoodleMode(itemId: string | number): DoodleMode {
  const rng = mulberry32(hashSeed(`mf-doodle-mode:${String(itemId)}`));
  // Warm-up para evitar correlação em IDs numéricos sequenciais ("1", "2", "3"...)
  rng();
  rng();
  const r = rng();
  if (r < 0.28) return 'fundo';
  if (r < 0.56) return 'fora';
  if (r < 0.86) return 'ambos';
  return 'nenhum';
}

function makePlacement(
  id: string,
  motifKey: MotifKey,
  opts: {
    sizePx: number;
    top?: string;
    right?: string;
    bottom?: string;
    left?: string;
    rotateDeg: number;
    opacity: number;
    tone: DoodleTone;
    zone: DoodleZone;
    strokeWidth: number;
    isAlcoholWarning?: boolean;
  }
): DoodlePlacement {
  const def = MOTIFS[motifKey];
  return {
    id,
    motif: String(motifKey),
    viewBox: def.viewBox,
    primitives: def.primitives,
    strokeWidth: opts.strokeWidth,
    sizePx: opts.sizePx,
    top: opts.top,
    right: opts.right,
    bottom: opts.bottom,
    left: opts.left,
    rotateDeg: opts.rotateDeg,
    opacity: opts.opacity,
    tone: opts.tone,
    zone: opts.zone,
    isAlcoholWarning: opts.isAlcoholWarning,
  };
}

function pickFrom<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

function shuffleWithRng<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

interface BoxPos {
  top?: string;
  right?: string;
  bottom?: string;
  left?: string;
}

function generateBgPosition(rng: () => number): BoxPos {
  const slot = Math.floor(rng() * 5);
  const jx = Math.round(rng() * 20 - 8);
  const jy = Math.round(rng() * 18 - 8);
  switch (slot) {
    case 0:
      return { top: `${-8 + jy}px`, right: `${12 + jx}px` };
    case 1:
      return { bottom: `${-10 + jy}px`, right: `${10 + jx}px` };
    case 2:
      return { top: `${14 + jy}px`, left: `${36 + Math.round(rng() * 22)}%` };
    case 3:
      return { bottom: `${-8 + jy}px`, left: `${26 + Math.round(rng() * 24)}%` };
    default:
      return { top: `${-6 + jy}px`, right: `${18 + Math.round(rng() * 14)}%` };
  }
}

function generateEdgePositions(count: number, theme: DoodleThemeKey, rng: () => number): BoxPos[] {
  const isBar = theme === 'bar-hamburgueria';
  const j1 = () => Math.round(rng() * 6 - 3);
  const candidates: BoxPos[] = [
    ...(isBar
      ? [{ bottom: `${-16 + j1()}px`, right: `${-15 + j1()}px` }]
      : [{ top: `${-18 + j1()}px`, right: `${-16 + j1()}px` }]),
    { bottom: `${-17 + j1()}px`, left: `${-14 + j1()}px` },
    { top: `${-16 + j1()}px`, left: `${-13 + j1()}px` },
    { bottom: `${-16 + j1()}px`, right: `${18 + Math.round(rng() * 14)}%` },
    { top: `${-15 + j1()}px`, right: `${22 + Math.round(rng() * 18)}%` },
    { top: `${36 + Math.round(rng() * 24)}%`, right: `${-16 + j1()}px` },
    { bottom: `${-15 + j1()}px`, left: `${22 + Math.round(rng() * 22)}%` },
  ];
  return shuffleWithRng(candidates, rng).slice(0, count);
}

interface MotifPool {
  bgs: MotifKey[];
  edges: MotifKey[];
  primaryMotif?: MotifKey;
  forceAlcoholEdge?: boolean;
}

function resolveStoreMotifPool(
  text: string,
  catText: string,
  storeType: StoreType,
  rng: () => number
): MotifPool {
  const combined = `${text} ${catText}`;
  if (storeType === 'roupas') {
    const roupasAll: MotifKey[] = ['hanger', 'tshirt', 'sneaker', 'glasses', 'handbag'];
    let primary: MotifKey | null = null;
    if (/\b(tenis|sapato|calcado|calcados|bota|sandalia|sneaker)\b/.test(combined)) {
      primary = 'sneaker';
    } else if (/\b(oculos|armacao|lente|sol)\b/.test(combined)) {
      primary = 'glasses';
    } else if (/\b(bolsa|carteira|mochila|bag|tote|clutch)\b/.test(combined)) {
      primary = 'handbag';
    } else if (/\b(cabide|cabides|organizador|arara)\b/.test(combined)) {
      primary = 'hanger';
    } else if (/\b(camiseta|camisa|blusa|regata|tee|polo|top)\b/.test(combined)) {
      primary = 'tshirt';
    }
    const chosen = primary ?? pickFrom(roupasAll, rng);
    const others = roupasAll.filter((k) => k !== chosen);
    return {
      primaryMotif: chosen,
      bgs: [chosen],
      edges: shuffleWithRng(others, rng).slice(0, 3),
    };
  }
  if (storeType === 'joias') {
    const joiasAll: MotifKey[] = ['ring', 'necklace', 'earring', 'diamond', 'watch'];
    let primary: MotifKey | null = null;
    if (/\b(brinco|brincos|argola|argolas|perola|perolas)\b/.test(combined)) {
      primary = 'earring';
    } else if (/\b(relogio|relogios|cronografo|pulso)\b/.test(combined)) {
      primary = 'watch';
    } else if (/\b(colar|colares|gargantilha|corrente|pingente|choker)\b/.test(combined)) {
      primary = 'necklace';
    } else if (/\b(anel|aneis|alianca|aliancas|solitario)\b/.test(combined)) {
      primary = 'ring';
    } else if (/\b(diamante|diamantes|brilhante|lapidado|cristal|zirconia)\b/.test(combined)) {
      primary = 'diamond';
    }
    const chosen = primary ?? pickFrom(joiasAll, rng);
    const others = joiasAll.filter((k) => k !== chosen);
    return {
      primaryMotif: chosen,
      bgs: [chosen],
      edges: shuffleWithRng(others, rng).slice(0, 3),
    };
  }
  if (storeType === 'petshop') {
    const primary = resolvePetShopMotifKey(combined, rng);
    const otherAll: MotifKey[] = ['dog', 'cat', 'petFish', 'boneBiscuit', 'fishBiscuit', 'paw'].filter(
      (k) => k !== primary
    ) as MotifKey[];
    return {
      primaryMotif: primary,
      bgs: [primary],
      edges: shuffleWithRng(otherAll, rng).slice(0, 3),
    };
  }
  // cosmeticos: batom, frasco de perfume, pincel de maquiagem, esmalte, gota
  const cosmeticosAll: MotifKey[] = ['lipstick', 'perfume', 'brush', 'nailPolish', 'drop'];
  let primary: MotifKey | null = null;
  if (/\b(pincel|pinceis|blush|sombra|contorno|kabuki|po compacto|maquiagem)\b/.test(combined)) {
    primary = /\bbatom|gloss|balm|lip|labial\b/.test(combined) ? 'lipstick' : 'brush';
  } else if (/\b(esmalte|esmaltes|unha|unhas|manicure)\b/.test(combined)) {
    primary = 'nailPolish';
  } else if (/\b(batom|gloss|balm|lip|labial|tint)\b/.test(combined)) {
    primary = 'lipstick';
  } else if (/\b(perfume|perfumes|frasco|parfum|colonia|fragrancia|bruma|body splash)\b/.test(combined)) {
    primary = 'perfume';
  } else if (/\b(gota|gotas|serum|elixir|hidratante|creme|oleo|acido|skincare|gel|locao)\b/.test(combined)) {
    primary = 'drop';
  }
  const chosen = primary ?? pickFrom(cosmeticosAll, rng);
  const others = cosmeticosAll.filter((k) => k !== chosen);
  return {
    primaryMotif: chosen,
    bgs: [chosen],
    edges: shuffleWithRng(others, rng).slice(0, 3),
  };
}

function resolveMotifPool(
  text: string,
  catText: string,
  theme: DoodleThemeKey,
  icone: string | undefined,
  rng: () => number,
  storeType: StoreType = 'food'
): MotifPool {
  if (storeType !== 'food') {
    return resolveStoreMotifPool(text, catText, storeType, rng);
  }
  // 1. Álcool (com proteção contra "sem álcool" / "zero álcool")
  const explicitlyNonAlcoholic = /\b(sem alcool|zero alcool|nao alcoolic[oa]|0,?0%\s*alcool)\b/.test(text);
  const alcoholPattern =
    /\b(alcool|alcoolic[oa]|cerveja|chope|chopp|vinho|vinhos|prosecco|espumante|champagne|cachaca|caipirinha|caipiroska|vodka|whisky|whiskey|bourbon|scotch|gin|tequila|rum|saque|sake|junmai|daiginjo|soju|negroni|mojito|margarita|aperol|spritz|martini|boulevardier|highball|licor|conhaque|brandy|aguardente|fernet|campari|vermute|sidra|ipa|pilsen|lager|stout|weiss)\b/;
  const isAlcoholic = !explicitlyNonAlcoholic && alcoholPattern.test(text);

  // 2. Bebidas
  const textWithoutButterBottle = text.replace(/\bmanteiga de garrafa\b/g, '');
  const hasCopo = /\bcopo(s)?\b/.test(text);
  const hasGarrafa = /\b(garrafa(s)?|long neck|600\s?ml|750\s?ml|1\s?litro)\b/.test(textWithoutButterBottle);
  const hasLata = /\b(lata(s)?|latinha(s)?|350\s?ml|310\s?ml|269\s?ml)\b/.test(text);
  const hasWineCup = /\b(taca(s)?|vinho|vinhos|saque|sake|espumante|prosecco|champagne)\b/.test(text);
  const hasCocktail = /\b(coquetel|drink|negroni|mojito|margarita|aperol|spritz|martini|gin|caipirinha|caipiroska)\b/.test(text);
  const hasGeneralDrink =
    /\b(suco|refrigerante|refri|limonada|agua|tonica|tonic|cha gelado|milkshake|soda|chope|chopp|cerveja|highball|vodka)\b/.test(
      text
    );

  if (isAlcoholic) {
    return {
      primaryMotif: 'alcoholWarning',
      bgs: hasCocktail
        ? ['cocktailCitrus', 'alcoholWarning', 'wineCombo']
        : hasLata
          ? ['can', 'alcoholWarning', 'wineCombo']
          : ['alcoholWarning', 'wineCombo', 'bottle'],
      edges: [
        'alcoholWarning',
        hasLata ? 'can' : hasGarrafa ? 'bottle' : hasWineCup ? 'wineglass' : 'citrus',
        hasCocktail ? 'citrus' : 'sparkle',
        'glass',
      ],
      forceAlcoholEdge: true,
    };
  }

  if (hasLata || hasGarrafa || hasCopo || hasWineCup || hasCocktail || hasGeneralDrink) {
    return {
      bgs: hasCocktail ? ['cocktailCitrus', 'glass'] : hasLata ? ['can', 'glass'] : ['glass', 'citrus'],
      edges: [hasLata ? 'can' : hasGarrafa ? 'bottle' : 'glass', 'citrus', 'leaf', 'sparkle'],
    };
  }

  // 3. Pratos específicos por palavras-chave
  if (/\b(feijoada|feijao|feijoes|baiao de dois|tutu|feijao tropeiro)\b/.test(text)) {
    return {
      primaryMotif: 'bean',
      bgs: ['bean', 'cutlery'],
      edges: ['bean', 'chili', 'leaf', 'citrus'],
    };
  }

  if (/\b(homus|hummus|falafel|grao de bico|tahine)\b/.test(text)) {
    return {
      primaryMotif: 'chickpea',
      bgs: ['chickpea', 'olive'],
      edges: ['chickpea', 'olive', 'spice', 'crescentMoon'],
    };
  }

  if (/\b(shawarma|espeto|espetinho|kafta|michui|kebab|robata|yakitori)\b/.test(text)) {
    return {
      primaryMotif: 'skewer',
      bgs: ['skewer', 'smoke', 'steakBoard'],
      edges: ['skewer', 'smoke', 'chili', 'spice', 'star'],
    };
  }

  if (/\b(sushi|sashimi|temaki|nigiri|uramaki|hossomaki|hot roll|combinado|poke)\b/.test(text)) {
    return {
      primaryMotif: 'fish',
      bgs: ['fish', 'sushiPlatter', 'sakura'],
      edges: ['fish', 'sakura', 'chopsticks', 'waves', 'sparkle'],
    };
  }

  if (/\b(salmao|atum|peixe|tilapia|robalo|bacalhau|truta|pirarucu|dourado|anchova|sardinha|pescado|ceviche|moqueca)\b/.test(text)) {
    return {
      primaryMotif: 'fish',
      bgs: ['fish', 'waves'],
      edges: ['fish', theme === 'japones' ? 'sakura' : 'citrus', 'waves', 'leaf'],
    };
  }

  if (/\b(ramen|lamen|udon|yakisoba|gyoza|guioza|harumaki|sakura|cerejeira|matcha|motchi|mochi|misso|missoshiro|tofu|teriyaki|karaage|nasu)\b/.test(text)) {
    return {
      primaryMotif: 'chopsticks',
      bgs: ['sakura', 'chopsticks', 'sushiPlatter'],
      edges: ['sakura', 'chopsticks', 'sparkle', 'leaf'],
    };
  }

  if (/\bcarpaccio\b/.test(text)) {
    return { bgs: ['carpaccio', 'olive'], edges: ['olive', 'citrus', 'sparkle', 'leaf'] };
  }

  if (/\b(burrata|bufala|mussarela de bufala|brie|camembert|fondue)\b/.test(text)) {
    return { bgs: ['burrata', 'cheese'], edges: ['olive', 'leaf', 'sparkle', 'bruschetta'] };
  }

  if (/\b(bruschetta|crostini|focaccia|ciabatta|torrada|pao italiano|baguete|couvert|pita|pao sirio)\b/.test(text)) {
    return { bgs: ['bruschetta', 'olive'], edges: ['olive', 'spice', 'leaf', 'sparkle'] };
  }

  if (/\b(tabua de queijos|queijo|gorgonzola|parmesao|provolone)\b/.test(text) && !/\b(burger|hamburguer|pao de queijo|pastel|tapioca)\b/.test(text)) {
    return { bgs: ['cheese', 'olive'], edges: ['cheese', 'olive', 'cutlery', 'sparkle'] };
  }

  if (/\b(camarao|polvo|lula|lagosta|lagostim|marisco)\b/.test(text)) {
    return { bgs: ['shrimp', 'waves'], edges: ['shrimp', 'citrus', 'waves', 'spice'] };
  }

  if (/\b(esfiha|esfirra|kibe|quibe|baklava|halawa|zaatar|coalhada|babaganuche|babaganoush|tabule|charuto|arroz marroquino)\b/.test(text)) {
    return {
      bgs: ['teapot', 'star', 'crescentMoon', 'olive'],
      edges: ['crescentMoon', 'spice', 'star', 'olive', 'snack'],
    };
  }

  if (/\b(burger|hamburguer|cheeseburger|smash|x-bacon|x-salada|katsu sando|sanduiche)\b/.test(text)) {
    return { bgs: ['burger', 'steakBoard'], edges: ['burger', 'smoke', 'chili', 'citrus', 'sparkle'] };
  }

  if (/\b(massa|espaguete|spaghetti|fettuccine|tagliatelle|penne|rigatoni|ravioli|lasanha|gnocchi|nhoque|carbonara|bolonhesa|risoto|risotto)\b/.test(text)) {
    return { bgs: ['pastaFork', 'pasta'], edges: ['olive', 'leaf', 'spice', 'pasta'] };
  }

  if (/\b(pizza|calzone|margherita|pepperoni|quatro queijos)\b/.test(text)) {
    return { bgs: ['pizza', 'olive'], edges: ['pizza', 'leaf', 'chili', 'olive'] };
  }

  if (/\b(pastel|empanada|bolinho|coxinha|croquete|croqueta|risole|dadinho)\b/.test(text)) {
    return { bgs: ['snack', 'chili'], edges: ['snack', 'chili', 'smoke', 'citrus'] };
  }

  const hasBoneMeat = /\b(costela|osso|t-bone|tomahawk|bisteca|pernil|joelho|cordeiro|frango|sobrecoxa|coxa)\b/.test(text);
  const hasGrillSmoke =
    /\b(carne|churrasco|picanha|alcatra|maminha|cupim|contrafile|contra-file|file mignon|bife|steak|entrecote|ancho|chorizo|wagyu|grelhado|brasa|bacon|defumado|bafo|parrilla|suino|porco|pancetta|barriga)\b/.test(
      text
    );

  if (hasBoneMeat) {
    return { bgs: ['steakBoard', 'bone'], edges: ['bone', 'smoke', 'chili', 'spice'] };
  }
  if (hasGrillSmoke) {
    return { bgs: ['steakBoard', 'smoke'], edges: ['smoke', 'skewer', 'spice', 'chili'] };
  }

  if (/\b(pudim|torta|bolo|tiramisu|petit gateau|brownie|cheesecake|brigadeiro|quindim|mousse|sorvete|gelato|pave|sobremesa)\b/.test(text)) {
    return { bgs: ['dessert', 'sparkle'], edges: ['dessert', 'sparkle', 'coffee', 'leaf'] };
  }

  if (/\b(cafe|expresso|espresso|cappuccino|latte|macchiato|mocha|cha|hortela)\b/.test(text)) {
    return { bgs: ['coffeeSet', 'coffee'], edges: ['coffee', 'spice', 'leaf', 'sparkle'] };
  }

  if (/\b(salada|rucula|alface|edamame|shiitake|legumes|palmito|vegano|vegetariano)\b/.test(text)) {
    return { bgs: ['leaf', 'olive'], edges: ['leaf', 'olive', 'citrus', 'spice'] };
  }

  // 4. Fallback genérico variado por categoria / tema do modelo
  if (/\b(bebida|drink|carta|vinho)\b/.test(catText) || icone === 'wine') {
    return { bgs: ['wineCombo', 'glass'], edges: ['citrus', 'sparkle', 'leaf', 'wineglass'] };
  }
  if (/\b(sobremesa|doce)\b/.test(catText) || icone === 'cake') {
    return { bgs: ['dessert', 'coffeeSet'], edges: ['sparkle', 'spice', 'coffee', 'leaf'] };
  }

  if (theme === 'japones') {
    const pool = pickFrom(
      [
        { bgs: ['fish', 'sakura'] as MotifKey[], edges: ['sakura', 'chopsticks', 'waves', 'sparkle'] as MotifKey[] },
        { bgs: ['sushiPlatter', 'waves'] as MotifKey[], edges: ['fish', 'chopsticks', 'sakura', 'citrus'] as MotifKey[] },
        { bgs: ['chopsticks', 'fish'] as MotifKey[], edges: ['waves', 'sakura', 'sparkle', 'leaf'] as MotifKey[] },
      ],
      rng
    );
    return pool;
  }

  if (theme === 'brasileiro') {
    return pickFrom(
      [
        { bgs: ['cutlery', 'bean'] as MotifKey[], edges: ['leaf', 'chili', 'citrus', 'bean'] as MotifKey[] },
        { bgs: ['steakBoard', 'smoke'] as MotifKey[], edges: ['chili', 'citrus', 'spice', 'sparkle'] as MotifKey[] },
        { bgs: ['snack', 'olive'] as MotifKey[], edges: ['leaf', 'citrus', 'spice', 'chili'] as MotifKey[] },
      ],
      rng
    );
  }

  if (theme === 'arabe') {
    return pickFrom(
      [
        { bgs: ['teapot', 'crescentMoon'] as MotifKey[], edges: ['crescentMoon', 'spice', 'olive', 'star'] as MotifKey[] },
        { bgs: ['star', 'chickpea'] as MotifKey[], edges: ['star', 'olive', 'spice', 'crescentMoon'] as MotifKey[] },
        { bgs: ['skewer', 'olive'] as MotifKey[], edges: ['skewer', 'chili', 'crescentMoon', 'sparkle'] as MotifKey[] },
      ],
      rng
    );
  }

  if (theme === 'bar-hamburgueria') {
    return pickFrom(
      [
        { bgs: ['burger', 'smoke'] as MotifKey[], edges: ['smoke', 'chili', 'citrus', 'sparkle'] as MotifKey[] },
        { bgs: ['steakBoard', 'skewer'] as MotifKey[], edges: ['skewer', 'spice', 'chili', 'smoke'] as MotifKey[] },
        { bgs: ['snack', 'chili'] as MotifKey[], edges: ['chili', 'citrus', 'smoke', 'sparkle'] as MotifKey[] },
      ],
      rng
    );
  }

  return pickFrom(
    [
      { bgs: ['cutlery', 'olive'] as MotifKey[], edges: ['olive', 'citrus', 'sparkle', 'leaf'] as MotifKey[] },
      { bgs: ['pastaFork', 'leaf'] as MotifKey[], edges: ['leaf', 'spice', 'waves', 'sparkle'] as MotifKey[] },
      { bgs: ['coffeeSet', 'sparkle'] as MotifKey[], edges: ['citrus', 'olive', 'sparkle', 'leaf'] as MotifKey[] },
    ],
    rng
  );
}

export interface ItemDoodleInput {
  itemId?: string | number;
  nome: string;
  descricao?: string;
  categoriaNome?: string;
  icone?: string;
  theme: DoodleThemeKey;
  storeType?: StoreType;
  itemIndex?: number;
  visibilityMode?: DoodleMode;
}

/**
 * Gera ilustrações neon por item com PRNG seeded pelo itemId:
 * varia modo ('fundo' ~28%, 'fora' ~28%, 'ambos' ~30%, 'nenhum' ~14%),
 * desenho por palavra-chave/tema, posição, rotação (-25° a 25°), tamanho e strokeWidth (1 a 1.5px).
 */
export function getItemDoodles(input: ItemDoodleInput): DoodlePlacement[] {
  const idKey = input.itemId !== undefined ? String(input.itemId) : `${input.nome}:${input.itemIndex ?? 0}`;
  const mode = input.visibilityMode ?? getDoodleMode(idKey);
  if (mode === 'nenhum') {
    return [];
  }

  const storeType = input.storeType ?? 'food';
  const rng = mulberry32(hashSeed(`mf-doodles:${idKey}:${input.theme}:${storeType}`));
  rng();
  rng();

  const text = normalizeText(`${input.nome} ${input.descricao || ''}`);
  const catText = normalizeText(input.categoriaNome || '');
  const pool = resolveMotifPool(text, catText, input.theme, input.icone, rng, storeType);
  const tones = shuffleWithRng<DoodleTone>(['primary', 'secondary', 'tertiary'], rng);
  const isLight = input.theme === 'neutro';

  const result: DoodlePlacement[] = [];
  let bgMotifChosen: MotifKey | null = null;
  const isStoreDoodleStyle =
    storeType === 'petshop' ||
    storeType === 'roupas' ||
    storeType === 'joias' ||
    storeType === 'cosmeticos';

  if (mode === 'fundo' || mode === 'ambos') {
    const bgMotif = pool.primaryMotif && (mode === 'fundo' || isStoreDoodleStyle) ? pool.primaryMotif : pickFrom(pool.bgs, rng);
    bgMotifChosen = bgMotif;
    const bgPos = generateBgPosition(rng);
    const bgSize = isStoreDoodleStyle ? Math.round(80 + rng() * 40) : Math.round(112 + rng() * 48);
    const bgRot = Math.round(rng() * 40 - 20);
    const bgOpacity = isStoreDoodleStyle
      ? Number((0.18 + rng() * 0.06).toFixed(2))
      : Number(((isLight ? 0.14 : 0.15) + rng() * 0.06).toFixed(2));
    const bgStroke = isStoreDoodleStyle ? 1.8 : Number((1.05 + rng() * 0.35).toFixed(2));

    result.push(
      makePlacement(`${idKey}-bg`, bgMotif, {
        ...bgPos,
        sizePx: bgSize,
        rotateDeg: bgRot,
        opacity: bgOpacity,
        tone: isStoreDoodleStyle ? 'primary' : tones[0],
        zone: 'bg',
        strokeWidth: bgStroke,
        isAlcoholWarning: bgMotif === 'alcoholWarning',
      })
    );
  }

  if (mode === 'fora' || mode === 'ambos') {
    const edgeCount = isStoreDoodleStyle ? 2 : mode === 'fora' ? (rng() < 0.48 ? 2 : 3) : 2;
    const edgePositions = generateEdgePositions(edgeCount, input.theme, rng);
    const shuffledEdges = shuffleWithRng(pool.edges, rng);

    const chosenMotifs: MotifKey[] = [];
    if (pool.forceAlcoholEdge) {
      chosenMotifs.push('alcoholWarning');
    } else if (pool.primaryMotif && bgMotifChosen !== pool.primaryMotif) {
      chosenMotifs.push(pool.primaryMotif);
    }
    for (const m of shuffledEdges) {
      if (chosenMotifs.length >= edgeCount) break;
      if (!chosenMotifs.includes(m)) {
        chosenMotifs.push(m);
      }
    }
    while (chosenMotifs.length < edgeCount) {
      chosenMotifs.push(shuffledEdges[chosenMotifs.length % shuffledEdges.length]);
    }

    for (let i = 0; i < edgeCount; i += 1) {
      const motif = chosenMotifs[i];
      const pos = edgePositions[i];
      const isAlc = motif === 'alcoholWarning';
      const sizePx = isStoreDoodleStyle
        ? Math.round(28 + rng() * 12)
        : isAlc
          ? Math.round(34 + rng() * 8)
          : Math.round(24 + rng() * 18);
      const rotateDeg = isAlc ? Math.round(rng() * 20 - 10) : Math.round(rng() * 50 - 25);
      const opacity = isStoreDoodleStyle
        ? Number((0.72 + rng() * 0.14).toFixed(2))
        : Number(((isLight ? 0.62 : 0.7) + rng() * 0.14).toFixed(2));
      const strokeWidth = isStoreDoodleStyle ? 2 : Number((1.15 + rng() * 0.35).toFixed(2));

      result.push(
        makePlacement(`${idKey}-edge-${i}`, motif, {
          ...pos,
          sizePx,
          rotateDeg,
          opacity,
          tone: isStoreDoodleStyle ? 'primary' : isAlc ? 'secondary' : tones[(i + 1) % tones.length],
          zone: 'edge',
          strokeWidth,
          isAlcoholWarning: isAlc,
        })
      );
    }
  }

  return result;
}

/**
 * Resolve o desenho oficial do Pet Shop pelas palavras-chave:
 * cão/cachorro/dog = cachorro; gato/felino = gato; peixe/aquário = peixe;
 * ração/petisco/biscoito/osso = biscoito (osso ou peixe); sem correspondência = patinha.
 */
function resolvePetShopMotifKey(combinedNormalized: string, rng?: () => number): MotifKey {
  if (/\b(cao|caes|cachorro|cachorros|dog|dogs)\b/.test(combinedNormalized)) {
    return 'dog';
  }
  if (/\b(gato|gatos|felino|felinos)\b/.test(combinedNormalized)) {
    return 'cat';
  }
  if (/\b(peixe|peixes|aquario|aquarios)\b/.test(combinedNormalized)) {
    return 'petFish';
  }
  if (/\b(racao|racoes|petisco|petiscos|biscoito|biscoitos|osso|ossos)\b/.test(combinedNormalized)) {
    if (rng) {
      return rng() < 0.5 ? 'boneBiscuit' : 'fishBiscuit';
    }
    return 'boneBiscuit';
  }
  return 'paw';
}

export function getPetShopDrawingDef(input: {
  nome: string;
  descricao?: string;
  categoriaNome?: string;
  seed?: string;
}): { motif: string; viewBox: string; primitives: SvgPrimitive[] } {
  const combined = normalizeText(`${input.nome} ${input.descricao || ''} ${input.categoriaNome || ''}`);
  const rng = input.seed ? mulberry32(hashSeed(`petshop-draw:${input.seed}`)) : undefined;
  const motifKey = resolvePetShopMotifKey(combined, rng);
  const def = MOTIFS[motifKey] || MOTIFS.paw;
  return {
    motif: motifKey,
    viewBox: def.viewBox,
    primitives: def.primitives,
  };
}

/**
 * Ilustração nítida no canto da seção de categoria.
 */
export function getSectionDoodles(input: {
  nome: string;
  icone?: string;
  theme: DoodleThemeKey;
  storeType?: StoreType;
  sectionIndex?: number;
}): DoodlePlacement[] {
  const text = normalizeText(input.nome);
  const secIdx = input.sectionIndex ?? 0;
  const tones: DoodleTone[] = ['primary', 'secondary', 'tertiary'];
  const opacity = input.theme === 'neutro' ? 0.42 : 0.48;
  const storeType = input.storeType ?? 'food';

  let motif: MotifKey = 'cutlery';
  if (storeType === 'roupas') {
    motif = /\b(calcado|calcados|tenis|sapato|bota|sandalia)\b/.test(text)
      ? 'sneaker'
      : /\b(oculos|sol|lente)\b/.test(text)
        ? 'glasses'
        : /\b(bolsa|bolsas|mochila|carteira|acessorio|acessorios)\b/.test(text)
          ? 'handbag'
          : /\b(camiseta|camisa|blusa|regata)\b/.test(text)
            ? 'tshirt'
            : 'hanger';
  } else if (storeType === 'joias') {
    motif = /\b(colar|colares|pingente|gargantilha)\b/.test(text)
      ? 'necklace'
      : /\b(brinco|brincos|argola|perola)\b/.test(text)
        ? 'earring'
        : /\b(relogio|relogios|pulso)\b/.test(text)
          ? 'watch'
          : /\b(anel|aneis|alianca|aliancas|solitario)\b/.test(text)
            ? 'ring'
            : 'diamond';
  } else if (storeType === 'petshop') {
    motif = resolvePetShopMotifKey(text);
  } else if (storeType === 'cosmeticos') {
    motif = /\b(batom|labio|labial|gloss|balm)\b/.test(text)
      ? 'lipstick'
      : /\b(pincel|pinceis|maquiagem|blush|sombra)\b/.test(text)
        ? 'brush'
        : /\b(perfume|perfumes|fragrancia|colonia|parfum)\b/.test(text)
          ? 'perfume'
          : /\b(unha|unhas|esmalte)\b/.test(text)
            ? 'nailPolish'
            : 'drop';
  } else if (/\b(bebida|saque|drink|chope|vinho|cerveja|coquetel)\b/.test(text) || input.icone === 'wine') {
    motif = 'wineCombo';
  } else if (/\b(fria|sashimi|peixe|mar|sushi|salmao)\b/.test(text) || input.icone === 'fish' || input.icone === 'snowflake') {
    motif = input.theme === 'japones' ? 'sakura' : 'fish';
  } else if (/\b(churrasco|brasa|robata|espeto|carne|burger|quente)\b/.test(text) || input.icone === 'beef' || input.icone === 'flame') {
    motif = 'steakBoard';
  } else if (/\b(sobremesa|doce)\b/.test(text) || input.icone === 'cake') {
    motif = 'dessert';
  } else if (input.theme === 'arabe') {
    motif = 'star';
  }

  return [
    makePlacement(`sec-${secIdx}`, motif, {
      sizePx: 64,
      top: '-4px',
      right: '82px',
      rotateDeg: -10,
      opacity,
      tone: tones[(secIdx + 1) % 3],
      zone: 'edge',
      strokeWidth: 1.25,
    }),
  ];
}

function escapeAttr(val: string): string {
  return val.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * Serializa uma lista de DoodlePlacement em SVGs inline puros para os templates Handlebars.
 */
export function renderDoodlesToHtml(doodles: DoodlePlacement[]): string {
  if (!doodles || doodles.length === 0) return '';
  return doodles
    .map((d) => {
      const styleParts = [
        `width:${d.sizePx}px`,
        `height:${d.sizePx}px`,
        d.top ? `top:${d.top}` : '',
        d.right ? `right:${d.right}` : '',
        d.bottom ? `bottom:${d.bottom}` : '',
        d.left ? `left:${d.left}` : '',
        `opacity:${d.opacity}`,
        d.rotateDeg !== 0 ? `transform:rotate(${d.rotateDeg}deg)` : '',
      ]
        .filter(Boolean)
        .join(';');

      const inner = d.primitives
        .map((p) => {
          if (p.tag === 'path') {
            return `<path d="${escapeAttr(p.d)}"/>`;
          }
          if (p.tag === 'circle') {
            return `<circle cx="${p.cx}" cy="${p.cy}" r="${p.r}"/>`;
          }
          return `<line x1="${p.x1}" y1="${p.y1}" x2="${p.x2}" y2="${p.y2}"/>`;
        })
        .join('');

      return `<svg class="mf-doodle-svg mf-doodle-tone-${d.tone} mf-doodle-zone-${d.zone}" viewBox="${escapeAttr(d.viewBox)}" fill="none" stroke="currentColor" stroke-width="${d.strokeWidth}" stroke-linecap="round" stroke-linejoin="round" style="${styleParts}" aria-hidden="true">${inner}</svg>`;
    })
    .join('');
}
