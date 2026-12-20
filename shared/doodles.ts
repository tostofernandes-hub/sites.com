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

  // --- MEUS CARDÁPIOS: JAPONÊS (5 desenhos) ---
  // Nigiri
  nigiri: {
    viewBox: '0 0 48 48',
    strokeWidth: 2,
    primitives: [
      { tag: 'path', d: 'M9 28C9 33.5 15 36 24 36C33 36 39 33.5 39 28C39 26 37.5 24 35.5 23.2H12.5C10.5 24 9 26 9 28Z' },
      { tag: 'path', d: 'M7 22.5C9 15 16 12 24 12C32 12 39 15 41 22.5C41.6 24.8 39.2 26.8 36 26.5C32.5 26 28 24.5 24 24.5C20 24.5 15.5 26 12 26.5C8.8 26.8 6.4 24.8 7 22.5Z' },
      { tag: 'path', d: 'M15 15.5C17 18.5 18 21.5 18 24.8' },
      { tag: 'path', d: 'M22 12.6C23.6 16 24.4 19.6 24.4 24.2' },
      { tag: 'path', d: 'M29.5 13.5C30.8 17 31.6 20.5 31.5 25' },
    ],
  },
  // Tigela de lámen com hashi
  ramenBowl: {
    viewBox: '0 0 48 48',
    strokeWidth: 2,
    primitives: [
      { tag: 'path', d: 'M7 23H41C41 32 34 38 24 38C14 38 7 32 7 23Z' },
      { tag: 'line', x1: 16, y1: 38, x2: 32, y2: 38 },
      { tag: 'path', d: 'M17 38V41H31V38' },
      { tag: 'path', d: 'M11 23C13 19.5 17 19.5 19 22.5C21 19 25 19 27 22.5C29 19.5 33 19.5 35 22.5' },
      { tag: 'line', x1: 20, y1: 17, x2: 42, y2: 8 },
      { tag: 'line', x1: 24, y1: 19, x2: 44, y2: 12 },
      { tag: 'path', d: 'M14 14C12.5 12 15.5 10 14 7.5' },
      { tag: 'path', d: 'M20 13C18.5 11 21.5 9 20 6.5' },
    ],
  },
  // Onigiri
  onigiri: {
    viewBox: '0 0 48 48',
    strokeWidth: 2,
    primitives: [
      { tag: 'path', d: 'M24 9C27.5 9 39 27 40 33.5C40.6 37.2 37.5 39.5 33.5 39.5H14.5C10.5 39.5 7.4 37.2 8 33.5C9 27 20.5 9 24 9Z' },
      { tag: 'path', d: 'M17 39.5V29.5C17 28.4 17.9 27.5 19 27.5H29C30.1 27.5 31 28.4 31 29.5V39.5' },
      { tag: 'circle', cx: 20.5, cy: 19.5, r: 0.9 },
      { tag: 'circle', cx: 26.8, cy: 21.2, r: 0.9 },
      { tag: 'circle', cx: 24, cy: 16.5, r: 0.9 },
    ],
  },
  // Camarão tempurá
  tempuraShrimp: {
    viewBox: '0 0 48 48',
    strokeWidth: 2,
    primitives: [
      { tag: 'path', d: 'M14 33C11 29 10 21 15 15C20 9.5 29 9.5 34.5 14C37.5 16.5 37.5 20.5 34.5 22C31.5 23.5 28 21.5 26.5 19C24 18 21 20 20.5 23.5C20 27 22.5 30 26 30.5L22.5 37L17.5 34.5L14 39L14 33Z' },
      { tag: 'path', d: 'M15 21L18.5 23' },
      { tag: 'path', d: 'M18 15.5L21 18.5' },
      { tag: 'path', d: 'M24.5 12.2L26 16' },
      { tag: 'circle', cx: 32.2, cy: 16.5, r: 1 },
    ],
  },
  // Garrafa de saquê (+18)
  sakeBottle18: {
    viewBox: '0 0 50 50',
    strokeWidth: 2,
    primitives: [
      { tag: 'path', d: 'M14 11H22L20.5 17C20.5 19 27.5 22.5 27.5 30.5V39.5C27.5 41.2 26.2 42.5 24.5 42.5H11.5C9.8 42.5 8.5 41.2 8.5 39.5V30.5C8.5 22.5 15.5 19 15.5 17L14 11Z' },
      { tag: 'path', d: 'M11 31H25' },
      { tag: 'path', d: 'M31 35H41L39.5 42.5H32.5L31 35Z' },
      { tag: 'circle', cx: 37, cy: 12, r: 9.5 },
      { tag: 'line', x1: 30.5, y1: 12, x2: 33.7, y2: 12 },
      { tag: 'line', x1: 32.1, y1: 10.4, x2: 32.1, y2: 13.6 },
      { tag: 'line', x1: 36.2, y1: 9.2, x2: 36.2, y2: 14.8 },
      { tag: 'line', x1: 35.1, y1: 10.1, x2: 36.2, y2: 9.2 },
      { tag: 'circle', cx: 40.4, cy: 10.5, r: 1.5 },
      { tag: 'circle', cx: 40.4, cy: 13.5, r: 1.65 },
    ],
  },

  // --- MEUS CARDÁPIOS: BRASILEIRO (5 desenhos) ---
  // Panela de feijoada
  feijoadaPot: {
    viewBox: '0 0 48 48',
    strokeWidth: 2,
    primitives: [
      { tag: 'path', d: 'M11 23H37C37 33 32 39 24 39C16 39 11 33 11 23Z' },
      { tag: 'path', d: 'M11 25H8C6.5 25 6.5 28.5 8 28.5H11.5' },
      { tag: 'path', d: 'M37 25H40C41.5 25 41.5 28.5 40 28.5H36.5' },
      { tag: 'path', d: 'M9 23C10 19.5 38 19.5 39 23' },
      { tag: 'circle', cx: 20, cy: 20.5, r: 1.6 },
      { tag: 'circle', cx: 27, cy: 20.8, r: 1.6 },
      { tag: 'path', d: 'M18 14.5C16.5 12 19.5 10 18 7.5' },
      { tag: 'path', d: 'M24 14C22.5 11.5 25.5 9.5 24 7' },
      { tag: 'path', d: 'M30 14.5C28.5 12 31.5 10 30 7.5' },
    ],
  },
  // Pão de queijo
  paoDeQueijo: {
    viewBox: '0 0 48 48',
    strokeWidth: 2,
    primitives: [
      { tag: 'path', d: 'M9 32C9 21 15 14 24 14C33 14 39 21 39 32C39 35.5 35.5 37 24 37C12.5 37 9 35.5 9 32Z' },
      { tag: 'path', d: 'M15 26C19 23.5 22 26.5 26 23.5' },
      { tag: 'path', d: 'M25 27.5C28.5 26.5 31 28.5 34 26.5' },
      { tag: 'circle', cx: 19, cy: 20, r: 1.2 },
      { tag: 'circle', cx: 29, cy: 20.5, r: 1 },
      { tag: 'circle', cx: 23.5, cy: 31.5, r: 1.1 },
    ],
  },
  // Coxinha
  coxinha: {
    viewBox: '0 0 48 48',
    strokeWidth: 2,
    primitives: [
      { tag: 'path', d: 'M24 8C26.5 15 36.5 22 36.5 30.5C36.5 37 31 41 24 41C17 41 11.5 37 11.5 30.5C11.5 22 21.5 15 24 8Z' },
      { tag: 'path', d: 'M18.5 31C19 34 21.2 35.8 24 36' },
      { tag: 'circle', cx: 27.5, cy: 26, r: 1 },
      { tag: 'circle', cx: 29.5, cy: 31.5, r: 0.9 },
      { tag: 'circle', cx: 21.5, cy: 24, r: 0.8 },
    ],
  },
  // Brigadeiro
  brigadeiro: {
    viewBox: '0 0 48 48',
    strokeWidth: 2,
    primitives: [
      { tag: 'path', d: 'M14 27C14 20.5 18.5 15.5 24 15.5C29.5 15.5 34 20.5 34 27' },
      { tag: 'path', d: 'M11.5 27H36.5L33 40H15L11.5 27Z' },
      { tag: 'line', x1: 18, y1: 27, x2: 20, y2: 40 },
      { tag: 'line', x1: 24, y1: 27, x2: 24, y2: 40 },
      { tag: 'line', x1: 30, y1: 27, x2: 28, y2: 40 },
      { tag: 'line', x1: 20, y1: 21, x2: 22.5, y2: 19.5 },
      { tag: 'line', x1: 25.5, y1: 22.5, x2: 28.5, y2: 21 },
      { tag: 'line', x1: 23, y1: 17.5, x2: 25, y2: 18.5 },
    ],
  },
  // Caipirinha (+18)
  caipirinha18: {
    viewBox: '0 0 50 50',
    strokeWidth: 2,
    primitives: [
      { tag: 'path', d: 'M10 18H29L26.5 42H12.5L10 18Z' },
      { tag: 'line', x1: 11.2, y1: 24, x2: 27.8, y2: 24 },
      { tag: 'path', d: 'M14 28H19V33H14V28Z' },
      { tag: 'path', d: 'M20 33H25V38H20V33Z' },
      { tag: 'path', d: 'M12.5 18C10 14.5 12 10 16.5 10C18.8 10 20.5 11.5 21 13.5' },
      { tag: 'line', x1: 21, y1: 24, x2: 26, y2: 9 },
      { tag: 'circle', cx: 37, cy: 12, r: 9.5 },
      { tag: 'line', x1: 30.5, y1: 12, x2: 33.7, y2: 12 },
      { tag: 'line', x1: 32.1, y1: 10.4, x2: 32.1, y2: 13.6 },
      { tag: 'line', x1: 36.2, y1: 9.2, x2: 36.2, y2: 14.8 },
      { tag: 'line', x1: 35.1, y1: 10.1, x2: 36.2, y2: 9.2 },
      { tag: 'circle', cx: 40.4, cy: 10.5, r: 1.5 },
      { tag: 'circle', cx: 40.4, cy: 13.5, r: 1.65 },
    ],
  },

  // --- MEUS CARDÁPIOS: ÁRABE (5 desenhos) ---
  // Espeto de shawarma
  shawarmaSkewer: {
    viewBox: '0 0 48 48',
    strokeWidth: 2,
    primitives: [
      { tag: 'line', x1: 24, y1: 5, x2: 24, y2: 43 },
      { tag: 'line', x1: 15, y1: 42, x2: 33, y2: 42 },
      { tag: 'path', d: 'M12 14C16 11.5 32 11.5 36 14L31 35C27.5 37 20.5 37 17 35L12 14Z' },
      { tag: 'path', d: 'M14 20C19 22 29 22 34 20' },
      { tag: 'path', d: 'M15.5 26C20 27.8 28 27.8 32.5 26' },
      { tag: 'path', d: 'M17 31.5C21 33 27 33 31 31.5' },
    ],
  },
  // Tigela de homus com grão-de-bico
  hummusBowl: {
    viewBox: '0 0 48 48',
    strokeWidth: 2,
    primitives: [
      { tag: 'path', d: 'M7 24H41C41 33.5 33.5 39 24 39C14.5 39 7 33.5 7 24Z' },
      { tag: 'path', d: 'M10 24C14 19 34 19 38 24' },
      { tag: 'circle', cx: 20.5, cy: 20, r: 2.1 },
      { tag: 'circle', cx: 26.5, cy: 19.5, r: 2.1 },
      { tag: 'circle', cx: 23.5, cy: 16.2, r: 2 },
      { tag: 'path', d: 'M15 29C20 31.5 28 31.5 33 29' },
    ],
  },
  // Esfiha
  esfiha: {
    viewBox: '0 0 48 48',
    strokeWidth: 2,
    primitives: [
      { tag: 'path', d: 'M24 9L40 36.5H8L24 9Z' },
      { tag: 'path', d: 'M24 16L33.5 32.5H14.5L24 16Z' },
      { tag: 'circle', cx: 24, cy: 25, r: 1.2 },
      { tag: 'circle', cx: 20.5, cy: 29, r: 1.1 },
      { tag: 'circle', cx: 27.5, cy: 29, r: 1.1 },
    ],
  },
  // Baklava
  baklava: {
    viewBox: '0 0 48 48',
    strokeWidth: 2,
    primitives: [
      { tag: 'path', d: 'M24 10L41 19L24 28L7 19L24 10Z' },
      { tag: 'path', d: 'M7 19V30L24 39L41 30V19' },
      { tag: 'line', x1: 24, y1: 28, x2: 24, y2: 39 },
      { tag: 'path', d: 'M7 24.5L24 33.5L41 24.5' },
      { tag: 'circle', cx: 24, cy: 18.5, r: 1.4 },
      { tag: 'circle', cx: 19.5, cy: 19.5, r: 0.9 },
      { tag: 'circle', cx: 28.5, cy: 19.5, r: 0.9 },
    ],
  },
  // Bule de café árabe (Dallah)
  arabicCoffeePot: {
    viewBox: '0 0 48 48',
    strokeWidth: 2,
    primitives: [
      { tag: 'path', d: 'M20 13C20 10 22.5 8 24 6.5C25.5 8 28 10 28 13' },
      { tag: 'path', d: 'M18 13H30L28 21C32.5 23.5 34.5 28 33.5 33.5C32.8 37.5 29.5 40 24 40C18.5 40 15.2 37.5 14.5 33.5C13.5 28 15.5 23.5 20 21L18 13Z' },
      { tag: 'path', d: 'M15.5 28C11.5 25.5 8 21 6.5 15.5C9.5 18 13.5 19.5 18.2 20.5' },
      { tag: 'path', d: 'M29.5 16C36 15.5 40 20 39 27C38.5 30.5 36.5 32.5 33.5 33' },
      { tag: 'line', x1: 16.5, y1: 40, x2: 31.5, y2: 40 },
    ],
  },

  // --- MEUS CARDÁPIOS: NEUTRO (5 desenhos) ---
  // Prato com talheres
  plateCutlery: {
    viewBox: '0 0 48 48',
    strokeWidth: 2,
    primitives: [
      { tag: 'circle', cx: 24, cy: 24, r: 12 },
      { tag: 'circle', cx: 24, cy: 24, r: 7.5 },
      { tag: 'line', x1: 6.5, y1: 11, x2: 6.5, y2: 37 },
      { tag: 'path', d: 'M4.5 11V18C4.5 20 8.5 20 8.5 18V11' },
      { tag: 'line', x1: 41.5, y1: 11, x2: 41.5, y2: 37 },
      { tag: 'path', d: 'M41.5 11C43.5 13 43.5 20 41.5 22.5' },
    ],
  },
  // Xícara de café
  coffeeCup: {
    viewBox: '0 0 48 48',
    strokeWidth: 2,
    primitives: [
      { tag: 'path', d: 'M11 21H33V29C33 34.5 28.5 38 22 38C15.5 38 11 34.5 11 29V21Z' },
      { tag: 'path', d: 'M33 23.5H36.5C39 23.5 40.5 25.2 40.5 27.5C40.5 29.8 39 31.5 36.5 31.5H32.5' },
      { tag: 'line', x1: 8, y1: 41, x2: 36, y2: 41 },
      { tag: 'path', d: 'M17.5 16C16 13.5 19 11.5 17.5 9' },
      { tag: 'path', d: 'M24.5 16C23 13.5 26 11.5 24.5 9' },
    ],
  },
  // Taça de vinho (+18)
  wineGlass18: {
    viewBox: '0 0 50 50',
    strokeWidth: 2,
    primitives: [
      { tag: 'path', d: 'M11 10H26L25 20.5C24.5 25.5 21.8 28.5 18.5 28.5C15.2 28.5 12.5 25.5 12 20.5L11 10Z' },
      { tag: 'path', d: 'M12 19.5C14.5 18 22.5 21 25 19.5' },
      { tag: 'line', x1: 18.5, y1: 28.5, x2: 18.5, y2: 41.5 },
      { tag: 'line', x1: 12, y1: 41.5, x2: 25, y2: 41.5 },
      { tag: 'circle', cx: 37, cy: 12, r: 9.5 },
      { tag: 'line', x1: 30.5, y1: 12, x2: 33.7, y2: 12 },
      { tag: 'line', x1: 32.1, y1: 10.4, x2: 32.1, y2: 13.6 },
      { tag: 'line', x1: 36.2, y1: 9.2, x2: 36.2, y2: 14.8 },
      { tag: 'line', x1: 35.1, y1: 10.1, x2: 36.2, y2: 9.2 },
      { tag: 'circle', cx: 40.4, cy: 10.5, r: 1.5 },
      { tag: 'circle', cx: 40.4, cy: 13.5, r: 1.65 },
    ],
  },
  // Fatia de bolo
  cakeSlice: {
    viewBox: '0 0 48 48',
    strokeWidth: 2,
    primitives: [
      { tag: 'path', d: 'M9 24L39 14V37H9V24Z' },
      { tag: 'path', d: 'M9 24H39' },
      { tag: 'path', d: 'M9 30.5H39' },
      { tag: 'circle', cx: 29, cy: 12, r: 3.2 },
      { tag: 'path', d: 'M29 8.8C29.5 6.5 31 5.5 33 5.5' },
    ],
  },
  // Folhas de salada
  saladLeaves: {
    viewBox: '0 0 48 48',
    strokeWidth: 2,
    primitives: [
      { tag: 'path', d: 'M24 40C16 32 16 17 24 8C32 17 32 32 24 40Z' },
      { tag: 'line', x1: 24, y1: 13, x2: 24, y2: 40 },
      { tag: 'path', d: 'M24 40C13 38 7 29 9 20C15 21 20.5 26 22.5 33' },
      { tag: 'path', d: 'M24 40C35 38 41 29 39 20C33 21 27.5 26 25.5 33' },
    ],
  },

  // --- MEUS CARDÁPIOS: BAR/HAMBURGUERIA (5 desenhos; reutiliza burger) ---
  // Batata frita
  fries: {
    viewBox: '0 0 48 48',
    strokeWidth: 2,
    primitives: [
      { tag: 'path', d: 'M12 22H36L33 41H15L12 22Z' },
      { tag: 'path', d: 'M16 22C18 25.5 30 25.5 32 22' },
      { tag: 'path', d: 'M14 22L12.5 11H16.5L17.5 22' },
      { tag: 'path', d: 'M19 22L19.5 7.5H23.5L23 22' },
      { tag: 'path', d: 'M24.5 22L25.5 9.5H29.5L28 22' },
      { tag: 'path', d: 'M30 22L32 12H36L33.5 22' },
    ],
  },
  // Caneca de chopp (+18)
  beerMug18: {
    viewBox: '0 0 50 50',
    strokeWidth: 2,
    primitives: [
      { tag: 'path', d: 'M8 18H27V39.5C27 41.2 25.7 42.5 24 42.5H11C9.3 42.5 8 41.2 8 39.5V18Z' },
      { tag: 'path', d: 'M27 22.5H30.5C32.5 22.5 34 24 34 26V33C34 35 32.5 36.5 30.5 36.5H27' },
      { tag: 'path', d: 'M7 18C7 14 10 12 13 13C14.5 9.5 20.5 9.5 22 13C25.5 12 28 14 28 18' },
      { tag: 'line', x1: 13.5, y1: 23, x2: 13.5, y2: 37.5 },
      { tag: 'line', x1: 18, y1: 23, x2: 18, y2: 37.5 },
      { tag: 'line', x1: 22.5, y1: 23, x2: 22.5, y2: 37.5 },
      { tag: 'circle', cx: 38.5, cy: 11.5, r: 9.2 },
      { tag: 'line', x1: 32.1, y1: 11.5, x2: 35.1, y2: 11.5 },
      { tag: 'line', x1: 33.6, y1: 10, x2: 33.6, y2: 13 },
      { tag: 'line', x1: 37.7, y1: 8.8, x2: 37.7, y2: 14.2 },
      { tag: 'line', x1: 36.6, y1: 9.7, x2: 37.7, y2: 8.8 },
      { tag: 'circle', cx: 41.8, cy: 10.1, r: 1.45 },
      { tag: 'circle', cx: 41.8, cy: 13, r: 1.6 },
    ],
  },
  // Cachorro-quente
  hotDog: {
    viewBox: '0 0 48 48',
    strokeWidth: 2,
    primitives: [
      { tag: 'path', d: 'M7 29.5L29.5 7C33.5 3 40 9.5 36 13.5L13.5 36C9.5 40 3 33.5 7 29.5Z' },
      { tag: 'path', d: 'M12 29L29 12C31.5 9.5 35.5 13.5 33 16L16 33C13.5 35.5 9.5 31.5 12 29Z' },
      { tag: 'path', d: 'M14 29C15.5 25 18.5 28 20 24C21.5 20 24.5 23 26 19C27.5 15 30.5 18 32 14' },
    ],
  },
  // Tampinha de cerveja (+18)
  beerCap18: {
    viewBox: '0 0 48 48',
    strokeWidth: 2,
    primitives: [
      { tag: 'path', d: 'M24 6L27.5 8.5L31.8 7.6L33.8 11.4L38.1 12.6L38.2 17L41.5 19.8L39.6 23.8L41.5 27.8L38.2 30.6L38.1 35L33.8 36.2L31.8 40L27.5 39.1L24 41.6L20.5 39.1L16.2 40L14.2 36.2L9.9 35L9.8 30.6L6.5 27.8L8.4 23.8L6.5 19.8L9.8 17L9.9 12.6L14.2 11.4L16.2 7.6L20.5 8.5L24 6Z' },
      { tag: 'circle', cx: 24, cy: 23.8, r: 12 },
      { tag: 'line', x1: 15.2, y1: 23.8, x2: 19.8, y2: 23.8 },
      { tag: 'line', x1: 17.5, y1: 21.5, x2: 17.5, y2: 26.1 },
      { tag: 'line', x1: 23.2, y1: 19.8, x2: 23.2, y2: 27.8 },
      { tag: 'line', x1: 21.6, y1: 21.1, x2: 23.2, y2: 19.8 },
      { tag: 'circle', cx: 29.2, cy: 21.8, r: 2 },
      { tag: 'circle', cx: 29.2, cy: 25.8, r: 2.2 },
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

/**
 * Detecta se um item é bebida alcoólica (excluindo explícitos "sem álcool" / "zero álcool"
 * e usos puramente culinários como "molho de vinho" / "redução de vinho").
 */
export function isAlcoholicItem(rawText: string): boolean {
  const norm = normalizeText(rawText);
  if (!norm) return false;
  if (/\b(sem alcool|zero alcool|nao alcoolic[oa]|0,?0%\s*alcool|0,?0%)\b/.test(norm)) {
    return false;
  }
  const culinaryStripped = norm.replace(
    /\b(ao molho de vinho|molho de vinho|reducao de vinho|ao vinho|molho de cerveja|massa de cerveja|flambad[oa] (?:no|na|com) \w+|geleia de vinho|calda de vinho)\b/g,
    ''
  );
  const alcoholPattern =
    /\b(alcool|alcoolic[oa]|cerveja|chope|chopp|vinho|vinhos|prosecco|espumante|champagne|cachaca|caipirinha|caipiroska|vodka|whisky|whiskey|bourbon|scotch|gin|tequila|rum|saque|sake|junmai|daiginjo|soju|arak|negroni|mojito|margarita|aperol|spritz|martini|boulevardier|highball|licor|conhaque|brandy|aguardente|fernet|campari|vermute|sidra|ipa|pilsen|lager|stout|weiss)\b/;
  return alcoholPattern.test(culinaryStripped);
}

const FOOD_MODEL_MOTIFS: Record<DoodleThemeKey, MotifKey[]> = {
  japones: ['nigiri', 'ramenBowl', 'onigiri', 'tempuraShrimp', 'sakeBottle18'],
  brasileiro: ['feijoadaPot', 'paoDeQueijo', 'coxinha', 'brigadeiro', 'caipirinha18'],
  arabe: ['shawarmaSkewer', 'hummusBowl', 'esfiha', 'baklava', 'arabicCoffeePot'],
  neutro: ['plateCutlery', 'coffeeCup', 'wineGlass18', 'cakeSlice', 'saladLeaves'],
  'bar-hamburgueria': ['burger', 'fries', 'beerMug18', 'hotDog', 'beerCap18'],
};

const ALCOHOL_MOTIF_BY_THEME: Record<DoodleThemeKey, MotifKey> = {
  japones: 'sakeBottle18',
  brasileiro: 'caipirinha18',
  arabe: 'alcoholWarning',
  neutro: 'wineGlass18',
  'bar-hamburgueria': 'beerMug18',
};

function isPlus18Motif(motif: MotifKey): boolean {
  return (
    motif === 'alcoholWarning' ||
    motif === 'sakeBottle18' ||
    motif === 'caipirinha18' ||
    motif === 'wineGlass18' ||
    motif === 'beerMug18' ||
    motif === 'beerCap18'
  );
}

function resolveFoodMotifByTheme(
  text: string,
  catText: string,
  theme: DoodleThemeKey,
  rng: () => number
): MotifPool {
  const combined = `${text} ${catText}`;
  const isAlcoholic = isAlcoholicItem(text);
  const all = FOOD_MODEL_MOTIFS[theme] ?? FOOD_MODEL_MOTIFS.neutro;

  if (isAlcoholic) {
    let alcMotif: MotifKey = ALCOHOL_MOTIF_BY_THEME[theme] ?? 'alcoholWarning';
    if (theme === 'bar-hamburgueria' && /\b(garrafa|tampinha|long neck|lata|cerveja|ipa|pilsen|lager|stout|weiss)\b/.test(text)) {
      alcMotif = /\b(chope|chopp|caneca|draft)\b/.test(text) ? 'beerMug18' : 'beerCap18';
    }
    const others = all.filter((k) => k !== alcMotif);
    return {
      primaryMotif: alcMotif,
      bgs: [alcMotif],
      edges: [alcMotif, ...shuffleWithRng(others, rng)],
      forceAlcoholEdge: true,
    };
  }

  let primary: MotifKey | null = null;

  if (theme === 'japones') {
    if (/\b(ramen|lamen|udon|soba|missoshiro|sopa|caldo|yakisoba)\b/.test(combined)) {
      primary = 'ramenBowl';
    } else if (/\b(tempura|camarao|empanado|crocante|ebiten)\b/.test(combined)) {
      primary = 'tempuraShrimp';
    } else if (/\b(onigiri|bolinho de arroz|nori|arroz)\b/.test(combined)) {
      primary = 'onigiri';
    } else if (/\b(saque|sake|drink|coquetel|cha|suco|bebida)\b/.test(combined)) {
      primary = isAlcoholicItem(combined) ? 'sakeBottle18' : 'ramenBowl';
    } else if (/\b(nigiri|sushi|sashimi|salmao|atum|peixe|temaki|uramaki|carpaccio|tartar|ususukuri|poke|combinado)\b/.test(combined)) {
      primary = 'nigiri';
    }
  } else if (theme === 'brasileiro') {
    if (/\b(feijoada|feijao|caldo|moqueca|ensopado|picadinho|cupim|baiao|tutu|panelinha)\b/.test(combined)) {
      primary = 'feijoadaPot';
    } else if (/\b(pao de queijo|queijo|biscoito|chipa|tapioca)\b/.test(combined)) {
      primary = 'paoDeQueijo';
    } else if (/\b(coxinha|bolinho|pastel|risole|salgado|croquete|dadinho)\b/.test(combined)) {
      primary = 'coxinha';
    } else if (/\b(brigadeiro|pudim|quindim|doce|sobremesa|bolo|torta|mousse|pav[eê]|brownie)\b/.test(combined)) {
      primary = 'brigadeiro';
    } else if (/\b(caipirinha|limao|maracuja)\b/.test(combined) && isAlcoholic) {
      primary = 'caipirinha18';
    }
  } else if (theme === 'arabe') {
    if (/\b(shawarma|espeto|kafta|kebab|michui|churrasco|grelha|brasa|cordeiro)\b/.test(combined)) {
      primary = 'shawarmaSkewer';
    } else if (/\b(homus|hummus|grao de bico|babaganuche|babaganoush|coalhada|tahine|pasta|mezze|mezzes)\b/.test(combined)) {
      primary = 'hummusBowl';
    } else if (/\b(esfiha|esfirra|kibe|quibe|forno|pita|pao sirio)\b/.test(combined)) {
      primary = 'esfiha';
    } else if (/\b(baklava|malabie|pistache|damasco|doce|sobremesa|halawa)\b/.test(combined)) {
      primary = 'baklava';
    } else if (/\b(cafe|cha|hortela|limonada|bule|bebida|infusao|cardamomo)\b/.test(combined)) {
      primary = 'arabicCoffeePot';
    }
  } else if (theme === 'neutro') {
    if (/\b(cafe|expresso|espresso|cappuccino|latte|mocha|cha|infusao|bule)\b/.test(combined)) {
      primary = 'coffeeCup';
    } else if (/\b(bolo|torta|pudim|doce|sobremesa|tiramisu|brownie|cheesecake|mousse|tartine doce|folhado doce)\b/.test(combined)) {
      primary = 'cakeSlice';
    } else if (/\b(salada|folha|folhas|verde|rucula|alface|legumes|vegetariano|vegano|ceviche|aspargos|ervas)\b/.test(combined)) {
      primary = 'saladLeaves';
    } else if (/\b(prato|bife|chorizo|file|carne|peixe|massa|risoto|carpaccio|jantar|almoco|espeto|croquete)\b/.test(combined)) {
      primary = 'plateCutlery';
    }
  } else {
    // bar-hamburgueria
    if (/\b(burger|hamburguer|cheeseburger|smash|x-bacon|x-salada|blend|brioche)\b/.test(combined)) {
      primary = 'burger';
    } else if (/\b(batata|frita|fritas|fries|porcao|pastel|bolinho|crocante|anel de cebola|nugget)\b/.test(combined)) {
      primary = 'fries';
    } else if (/\b(cachorro|hot dog|hotdog|salsicha|dogao|sanduiche)\b/.test(combined)) {
      primary = 'hotDog';
    }
  }

  // Sem correspondência: sorteia entre os 5 do próprio modelo (evitando +18 em item NÃO alcoólico)
  const nonAlcPool = all.filter((k) => !isPlus18Motif(k));
  const chosen = primary ?? pickFrom(nonAlcPool.length > 0 ? nonAlcPool : all, rng);
  const candidateEdges = (nonAlcPool.length >= 2 ? nonAlcPool : all).filter((k) => k !== chosen);
  return {
    primaryMotif: chosen,
    bgs: [chosen],
    edges: shuffleWithRng(candidateEdges.length > 0 ? candidateEdges : all, rng),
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
  void icone;
  return resolveFoodMotifByTheme(text, catText, theme, rng);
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
  const isVisibleDoodleStyle = true;

  if (mode === 'fundo' || mode === 'ambos') {
    const bgMotif = pool.primaryMotif && (mode === 'fundo' || isVisibleDoodleStyle) ? pool.primaryMotif : pickFrom(pool.bgs, rng);
    bgMotifChosen = bgMotif;
    const bgPos = generateBgPosition(rng);
    const bgSize = Math.round(80 + rng() * 40);
    const bgRot = Math.round(rng() * 40 - 20);
    const bgOpacity = Number((0.18 + rng() * 0.06).toFixed(2));
    const bgStroke = 1.8;

    result.push(
      makePlacement(`${idKey}-bg`, bgMotif, {
        ...bgPos,
        sizePx: bgSize,
        rotateDeg: bgRot,
        opacity: bgOpacity,
        tone: 'primary',
        zone: 'bg',
        strokeWidth: bgStroke,
        isAlcoholWarning: isPlus18Motif(bgMotif),
      })
    );
  }

  if (mode === 'fora' || mode === 'ambos') {
    const edgeCount = 2;
    const edgePositions = generateEdgePositions(edgeCount, input.theme, rng);
    const shuffledEdges = shuffleWithRng(pool.edges, rng);

    const chosenMotifs: MotifKey[] = [];
    if (pool.forceAlcoholEdge && pool.primaryMotif) {
      chosenMotifs.push(pool.primaryMotif);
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
      const isAlc = isPlus18Motif(motif);
      const sizePx = Math.round(28 + rng() * 12);
      const rotateDeg = isAlc ? Math.round(rng() * 20 - 10) : Math.round(rng() * 50 - 25);
      const opacity = Number((0.72 + rng() * 0.14).toFixed(2));
      const strokeWidth = 2;

      result.push(
        makePlacement(`${idKey}-edge-${i}`, motif, {
          ...pos,
          sizePx,
          rotateDeg,
          opacity,
          tone: 'primary',
          zone: 'edge',
          strokeWidth,
          isAlcoholWarning: isAlc,
        })
      );
    }
  }

  void isLight;
  void tones;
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
  } else if (input.theme === 'japones') {
    motif = /\b(bebida|saque|drink|coquetel)\b/.test(text) || input.icone === 'wine'
      ? 'sakeBottle18'
      : /\b(ramen|lamen|udon|quente|brasa|robata)\b/.test(text) || input.icone === 'flame'
        ? 'ramenBowl'
        : /\b(tempura|camarao)\b/.test(text)
          ? 'tempuraShrimp'
          : /\b(onigiri|arroz)\b/.test(text)
            ? 'onigiri'
            : 'nigiri';
  } else if (input.theme === 'brasileiro') {
    motif = /\b(bebida|caipirinha|drink|chope|cerveja)\b/.test(text) || input.icone === 'wine'
      ? 'caipirinha18'
      : /\b(sobremesa|doce|brigadeiro|pudim)\b/.test(text) || input.icone === 'cake'
        ? 'brigadeiro'
        : /\b(petisco|salgado|coxinha|pastel|bolinho)\b/.test(text)
          ? 'coxinha'
          : /\b(queijo|pao)\b/.test(text)
            ? 'paoDeQueijo'
            : 'feijoadaPot';
  } else if (input.theme === 'arabe') {
    motif = /\b(bebida|cafe|cha|drink)\b/.test(text) || input.icone === 'wine'
      ? 'arabicCoffeePot'
      : /\b(doce|sobremesa|baklava)\b/.test(text) || input.icone === 'cake'
        ? 'baklava'
        : /\b(forno|esfiha|kibe|pao)\b/.test(text)
          ? 'esfiha'
          : /\b(grelha|espeto|shawarma|kafta|brasa)\b/.test(text) || input.icone === 'flame'
            ? 'shawarmaSkewer'
            : 'hummusBowl';
  } else if (input.theme === 'bar-hamburgueria') {
    motif = /\b(chope|chopp|cerveja|drink|torneira|bebida)\b/.test(text) || input.icone === 'wine'
      ? 'beerMug18'
      : /\b(porcao|porcoes|batata|frita|dividir|petisco)\b/.test(text)
        ? 'fries'
        : /\b(hot dog|cachorro)\b/.test(text)
          ? 'hotDog'
          : 'burger';
  } else {
    motif = /\b(vinho|drink|bebida|taca)\b/.test(text) || input.icone === 'wine'
      ? 'wineGlass18'
      : /\b(cafe|cha)\b/.test(text) || input.icone === 'coffee'
        ? 'coffeeCup'
        : /\b(doce|sobremesa|bolo)\b/.test(text) || input.icone === 'cake'
          ? 'cakeSlice'
          : /\b(salada|verde|leve|entrada)\b/.test(text) || input.icone === 'salad'
            ? 'saladLeaves'
            : 'plateCutlery';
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
