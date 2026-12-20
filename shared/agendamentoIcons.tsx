/**
 * /shared/agendamentoIcons.tsx
 * Ícones autorais de linha (stroke 1.5px, 24px) e doodles sutis em baixa opacidade
 * exclusivos do módulo de Agendamentos (tesoura, navalha, espelho, pente, folha, estetoscópio, haltere).
 */
import type { AgendaIconKey, AgendaVisualModel } from './agendamentoModels.ts';
import {
  getDoodleMode,
  hashSeed,
  mulberry32,
  type DoodleMode,
  type DoodleTone,
  type DoodleZone,
  type SvgPrimitive,
} from './doodles.ts';

interface IconProps {
  icon: AgendaIconKey;
  size?: number;
  className?: string;
  color?: string;
  opacity?: number;
}

export function AgendaThemeIcon({
  icon,
  size = 24,
  className = '',
  color = 'currentColor',
  opacity = 1,
}: IconProps) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: color,
    strokeWidth: 1.5,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
    style: opacity !== 1 ? { opacity } : undefined,
    'aria-hidden': true as const,
  };

  switch (icon) {
    case 'tesoura':
      return (
        <svg {...common}>
          <circle cx="6" cy="6" r="3" />
          <circle cx="6" cy="18" r="3" />
          <line x1="20" y1="4" x2="8.12" y2="15.88" />
          <line x1="14.47" y1="14.48" x2="20" y2="20" />
          <line x1="8.12" y1="8.12" x2="12" y2="12" />
        </svg>
      );
    case 'navalha':
      return (
        <svg {...common}>
          <path d="M5 17L17.5 4.5C18.6 3.4 20.4 4.2 19.6 5.8L10 17" />
          <path d="M4.5 18.5C5.2 17.2 7 16.8 8.5 17.8L19 20" />
          <circle cx="6.5" cy="19" r="1.4" />
        </svg>
      );
    case 'espelho':
      return (
        <svg {...common}>
          <ellipse cx="12" cy="9.5" rx="6" ry="7" />
          <path d="M9.5 6.5L11.5 4.5" />
          <path d="M9.5 10.5L13.5 6.5" />
          <path d="M12 16.5V22" />
          <path d="M10 20.5H14" />
        </svg>
      );
    case 'pente':
      return (
        <svg {...common}>
          <rect x="3" y="8" width="18" height="4" rx="1.5" />
          <line x1="6" y1="12" x2="6" y2="18" />
          <line x1="9" y1="12" x2="9" y2="18" />
          <line x1="12" y1="12" x2="12" y2="18" />
          <line x1="15" y1="12" x2="15" y2="18" />
          <line x1="18" y1="12" x2="18" y2="18" />
        </svg>
      );
    case 'folha':
      return (
        <svg {...common}>
          <path d="M19 4C11 4 5 9.5 5 17.5C5 18.6 5.4 19.5 6 20C14 20 19.5 14 19.5 6C19.5 5 19.3 4.4 19 4Z" />
          <path d="M4.5 20.5C8.5 16.5 12.5 12.5 16.5 8.5" />
        </svg>
      );
    case 'estetoscopio':
      return (
        <svg {...common}>
          <path d="M4 4V10A4 4 0 0 0 12 10V4" />
          <path d="M3 4H5" />
          <path d="M11 4H13" />
          <path d="M8 14V16A5 5 0 0 0 18 16V12" />
          <circle cx="19" cy="10" r="2" />
        </svg>
      );
    case 'haltere':
      return (
        <svg {...common}>
          <line x1="6" y1="12" x2="18" y2="12" />
          <rect x="4" y="7.5" width="2.5" height="9" rx="1" />
          <rect x="17.5" y="7.5" width="2.5" height="9" rx="1" />
          <line x1="2" y1="9.5" x2="2" y2="14.5" />
          <line x1="22" y1="9.5" x2="22" y2="14.5" />
        </svg>
      );
  }
}

interface AgendaMotifDef {
  viewBox: string;
  primitives: SvgPrimitive[];
}

export type AgendaDoodleMotifKey =
  // Barbearia Clássica
  | 'scissors'
  | 'razor'
  | 'barberPole'
  | 'mustache'
  | 'comb'
  // Atelier
  | 'hairDryer'
  | 'hairScissors'
  | 'handMirror'
  | 'hairBrush'
  | 'nailPolishBottle'
  // Clínica Clara
  | 'stethoscope'
  | 'tooth'
  | 'pulseHeart'
  | 'drop'
  | 'leaf'
  // Estúdio Pulso
  | 'dumbbell'
  | 'kettlebell'
  | 'runningShoe'
  | 'waterBottle'
  // Neutro
  | 'calendar'
  | 'clock'
  | 'checkMark'
  | 'hourglass'
  | 'bell';

const AGENDA_DOODLE_MOTIFS: Record<AgendaDoodleMotifKey, AgendaMotifDef> = {
  // --- BARBEARIA CLÁSSICA ---
  scissors: {
    viewBox: '0 0 48 48',
    primitives: [
      { tag: 'circle', cx: 13, cy: 13, r: 5.5 },
      { tag: 'circle', cx: 13, cy: 35, r: 5.5 },
      { tag: 'line', x1: 17.2, y1: 16.8, x2: 39, y2: 37 },
      { tag: 'line', x1: 17.2, y1: 31.2, x2: 39, y2: 11 },
      { tag: 'circle', cx: 26, cy: 24, r: 1.5 },
    ],
  },
  razor: {
    viewBox: '0 0 48 48',
    primitives: [
      { tag: 'path', d: 'M10 34L35 9C37 7 40.5 8.5 39 11.5L19 34' },
      { tag: 'path', d: 'M8 36C9.5 33.5 13 33 16 34.5L39 40' },
      { tag: 'line', x1: 20, y1: 24, x2: 24, y2: 28 },
      { tag: 'circle', cx: 12.5, cy: 37, r: 2.3 },
    ],
  },
  barberPole: {
    viewBox: '0 0 48 48',
    primitives: [
      { tag: 'circle', cx: 24, cy: 7.5, r: 3 },
      { tag: 'path', d: 'M16 11H32V14H16V11Z' },
      { tag: 'path', d: 'M18 14H30V34H18V14Z' },
      { tag: 'path', d: 'M16 34H32V37H16V34Z' },
      { tag: 'circle', cx: 24, cy: 40.5, r: 3 },
      { tag: 'line', x1: 18, y1: 20, x2: 30, y2: 15 },
      { tag: 'line', x1: 18, y1: 27, x2: 30, y2: 22 },
      { tag: 'line', x1: 18, y1: 33.5, x2: 30, y2: 28.5 },
    ],
  },
  mustache: {
    viewBox: '0 0 48 48',
    primitives: [
      { tag: 'path', d: 'M24 23C21 17 14 16 11 21C9.5 23.5 8 25.5 5.5 25C7.5 31 15 32.5 21 28C22.5 26.8 23.5 25.2 24 23Z' },
      { tag: 'path', d: 'M24 23C27 17 34 16 37 21C38.5 23.5 40 25.5 42.5 25C40.5 31 33 32.5 27 28C25.5 26.8 24.5 25.2 24 23Z' },
    ],
  },
  comb: {
    viewBox: '0 0 48 48',
    primitives: [
      { tag: 'path', d: 'M9 32L31 10C32.5 8.5 35 8.5 36.5 10L38 11.5C39.5 13 39.5 15.5 38 17L16 39C14.5 40.5 12 40.5 10.5 39L9 37.5C7.5 36 7.5 33.5 9 32Z' },
      { tag: 'line', x1: 14, y1: 27, x2: 19, y2: 32 },
      { tag: 'line', x1: 18.5, y1: 22.5, x2: 23.5, y2: 27.5 },
      { tag: 'line', x1: 23, y1: 18, x2: 28, y2: 23 },
      { tag: 'line', x1: 27.5, y1: 13.5, x2: 32.5, y2: 18.5 },
    ],
  },

  // --- ATELIER ---
  hairDryer: {
    viewBox: '0 0 48 48',
    primitives: [
      { tag: 'path', d: 'M9 20C9 14.5 14 10 21 10H31C35 10 38 12.8 38 16.5C38 20.2 35 23 31 23H21C14 23 9 22 9 20Z' },
      { tag: 'path', d: 'M38 13L43 11V22L38 20' },
      { tag: 'path', d: 'M18 23L15 39H21L23 23' },
      { tag: 'circle', cx: 29, cy: 16.5, r: 2.5 },
      { tag: 'path', d: 'M7 15H4' },
      { tag: 'path', d: 'M6 20H3.5' },
    ],
  },
  hairScissors: {
    viewBox: '0 0 48 48',
    primitives: [
      { tag: 'circle', cx: 14, cy: 12, r: 4.8 },
      { tag: 'circle', cx: 14, cy: 33, r: 4.8 },
      { tag: 'path', d: 'M11 37.5L8 40.5' },
      { tag: 'line', x1: 17.8, y1: 15.2, x2: 40, y2: 34 },
      { tag: 'line', x1: 17.8, y1: 29.8, x2: 40, y2: 11 },
      { tag: 'circle', cx: 26.5, cy: 22.5, r: 1.4 },
    ],
  },
  handMirror: {
    viewBox: '0 0 48 48',
    primitives: [
      { tag: 'circle', cx: 24, cy: 18, r: 11.5 },
      { tag: 'circle', cx: 24, cy: 18, r: 8.5 },
      { tag: 'path', d: 'M21.5 29.5H26.5L25.5 42.5H22.5L21.5 29.5Z' },
      { tag: 'line', x1: 19.5, y1: 14.5, x2: 24.5, y2: 19.5 },
      { tag: 'line', x1: 23, y1: 12.5, x2: 26.5, y2: 16 },
    ],
  },
  hairBrush: {
    viewBox: '0 0 48 48',
    primitives: [
      { tag: 'path', d: 'M24 7C30 7 34 11.5 34 18.5C34 25.5 30 29 24 29C18 29 14 25.5 14 18.5C14 11.5 18 7 24 7Z' },
      { tag: 'path', d: 'M21.5 29H26.5L25.5 42H22.5L21.5 29Z' },
      { tag: 'circle', cx: 20, cy: 14, r: 1 },
      { tag: 'circle', cx: 24, cy: 13, r: 1 },
      { tag: 'circle', cx: 28, cy: 14, r: 1 },
      { tag: 'circle', cx: 19.5, cy: 19, r: 1 },
      { tag: 'circle', cx: 24, cy: 18.5, r: 1 },
      { tag: 'circle', cx: 28.5, cy: 19, r: 1 },
      { tag: 'circle', cx: 21.5, cy: 23.5, r: 1 },
      { tag: 'circle', cx: 26.5, cy: 23.5, r: 1 },
    ],
  },
  nailPolishBottle: {
    viewBox: '0 0 48 48',
    primitives: [
      { tag: 'path', d: 'M19 6H29L27.5 19H20.5L19 6Z' },
      { tag: 'path', d: 'M13.5 23C13.5 20.8 15.3 19 17.5 19H30.5C32.7 19 34.5 20.8 34.5 23V39C34.5 41.2 32.7 43 30.5 43H17.5C15.3 43 13.5 41.2 13.5 39V23Z' },
      { tag: 'path', d: 'M17 30C20.5 28 27.5 32 31 30' },
    ],
  },

  // --- CLÍNICA CLARA ---
  stethoscope: {
    viewBox: '0 0 48 48',
    primitives: [
      { tag: 'path', d: 'M10 9V20A8 8 0 0 0 26 20V9' },
      { tag: 'line', x1: 7.5, y1: 9, x2: 12.5, y2: 9 },
      { tag: 'line', x1: 23.5, y1: 9, x2: 28.5, y2: 9 },
      { tag: 'path', d: 'M18 28V31A10 10 0 0 0 38 31V24' },
      { tag: 'circle', cx: 38, cy: 20, r: 4 },
    ],
  },
  tooth: {
    viewBox: '0 0 48 48',
    primitives: [
      { tag: 'path', d: 'M16.5 9C12 9 9.5 12.5 9.5 17C9.5 22.5 12 25.5 13 31C14 36.5 15 41 18.2 41C20.8 41 21.5 35.5 24 35.5C26.5 35.5 27.2 41 29.8 41C33 41 34 36.5 35 31C36 25.5 38.5 22.5 38.5 17C38.5 12.5 36 9 31.5 9C28.5 9 26.5 10.8 24 10.8C21.5 10.8 19.5 9 16.5 9Z' },
      { tag: 'path', d: 'M15 16C16.5 13.5 19.5 13 21.5 14.5' },
    ],
  },
  pulseHeart: {
    viewBox: '0 0 48 48',
    primitives: [
      { tag: 'path', d: 'M24 40.5C24 40.5 8 30.5 8 18.5C8 12.8 12.5 9 17.5 9C20.8 9 23 11 24 13C25 11 27.2 9 30.5 9C35.5 9 40 12.8 40 18.5C40 30.5 24 40.5 24 40.5Z' },
      { tag: 'path', d: 'M11 23.5H17.5L20.5 17L24.5 29L27.5 21.5L29.8 23.5H37' },
    ],
  },
  drop: {
    viewBox: '0 0 48 48',
    primitives: [
      { tag: 'path', d: 'M24 7C24 7 37 21.5 37 30.5C37 37.5 31.2 42.5 24 42.5C16.8 42.5 11 37.5 11 30.5C11 21.5 24 7 24 7Z' },
      { tag: 'path', d: 'M17.5 30.5C17.5 34 20 36.8 23.5 37.5' },
    ],
  },
  leaf: {
    viewBox: '0 0 48 48',
    primitives: [
      { tag: 'path', d: 'M38 10C22 10 11 20 11 35C11 37 11.5 38.5 12.5 39.5C27.5 39.5 39 28.5 39 12.5C39 11.2 38.6 10.4 38 10Z' },
      { tag: 'path', d: 'M10 40L32 18' },
      { tag: 'path', d: 'M21 29H29' },
    ],
  },

  // --- ESTÚDIO PULSO ---
  dumbbell: {
    viewBox: '0 0 48 48',
    primitives: [
      { tag: 'line', x1: 14, y1: 24, x2: 34, y2: 24 },
      { tag: 'path', d: 'M9 15H14V33H9C7.9 33 7 32.1 7 31V17C7 15.9 7.9 15 9 15Z' },
      { tag: 'path', d: 'M34 15H39C40.1 15 41 15.9 41 17V31C41 32.1 40.1 33 39 33H34V15Z' },
      { tag: 'line', x1: 4.5, y1: 19, x2: 4.5, y2: 29 },
      { tag: 'line', x1: 43.5, y1: 19, x2: 43.5, y2: 29 },
    ],
  },
  kettlebell: {
    viewBox: '0 0 48 48',
    primitives: [
      { tag: 'path', d: 'M16.5 19V14C16.5 9.8 19.8 7 24 7C28.2 7 31.5 9.8 31.5 14V19' },
      { tag: 'path', d: 'M20 18V14.5C20 12 21.8 10.5 24 10.5C26.2 10.5 28 12 28 14.5V18' },
      { tag: 'path', d: 'M15 20C10.5 22.8 8.5 27.5 10 33C11.2 37.8 15.5 41 24 41C32.5 41 36.8 37.8 38 33C39.5 27.5 37.5 22.8 33 20C30.2 18.2 17.8 18.2 15 20Z' },
      { tag: 'line', x1: 16, y1: 41, x2: 32, y2: 41 },
    ],
  },
  runningShoe: {
    viewBox: '0 0 48 48',
    primitives: [
      { tag: 'path', d: 'M7 31C7 27 8.5 19 10.5 14L17 17.5C20 19.5 23.5 17 25.5 15L32.5 23C36 25.5 42 26.5 42 31.5C42 34 40 35.5 37 35.5H11C8.8 35.5 7 33.5 7 31Z' },
      { tag: 'line', x1: 7, y1: 31.5, x2: 42, y2: 31.5 },
      { tag: 'line', x1: 24, y1: 20, x2: 27.5, y2: 18 },
      { tag: 'line', x1: 27, y1: 23.5, x2: 30.5, y2: 21.5 },
      { tag: 'path', d: 'M13 27C16.5 26 20 27.5 23.5 29.5' },
    ],
  },
  waterBottle: {
    viewBox: '0 0 48 48',
    primitives: [
      { tag: 'path', d: 'M20 6H28V11H20V6Z' },
      { tag: 'path', d: 'M18 11H30L32.5 17V39C32.5 41.2 30.7 43 28.5 43H19.5C17.3 43 15.5 41.2 15.5 39V17L18 11Z' },
      { tag: 'line', x1: 15.5, y1: 23, x2: 32.5, y2: 23 },
      { tag: 'line', x1: 15.5, y1: 34, x2: 32.5, y2: 34 },
      { tag: 'path', d: 'M21 28.5H27' },
    ],
  },

  // --- NEUTRO ---
  calendar: {
    viewBox: '0 0 48 48',
    primitives: [
      { tag: 'path', d: 'M9 13C9 11.3 10.3 10 12 10H36C37.7 10 39 11.3 39 13V38C39 39.7 37.7 41 36 41H12C10.3 41 9 39.7 9 38V13Z' },
      { tag: 'line', x1: 9, y1: 19, x2: 39, y2: 19 },
      { tag: 'line', x1: 17, y1: 6.5, x2: 17, y2: 13 },
      { tag: 'line', x1: 31, y1: 6.5, x2: 31, y2: 13 },
      { tag: 'circle', cx: 18, cy: 26, r: 1.5 },
      { tag: 'circle', cx: 24, cy: 26, r: 1.5 },
      { tag: 'circle', cx: 30, cy: 26, r: 1.5 },
      { tag: 'circle', cx: 18, cy: 33, r: 1.5 },
      { tag: 'circle', cx: 24, cy: 33, r: 1.5 },
    ],
  },
  clock: {
    viewBox: '0 0 48 48',
    primitives: [
      { tag: 'circle', cx: 24, cy: 24, r: 16.5 },
      { tag: 'line', x1: 24, y1: 13.5, x2: 24, y2: 24 },
      { tag: 'line', x1: 24, y1: 24, x2: 32, y2: 28 },
      { tag: 'circle', cx: 24, cy: 24, r: 1.5 },
    ],
  },
  checkMark: {
    viewBox: '0 0 48 48',
    primitives: [
      { tag: 'circle', cx: 24, cy: 24, r: 16 },
      { tag: 'path', d: 'M15.5 24.5L21.5 30.5L33.5 18' },
    ],
  },
  hourglass: {
    viewBox: '0 0 48 48',
    primitives: [
      { tag: 'line', x1: 12, y1: 8, x2: 36, y2: 8 },
      { tag: 'line', x1: 12, y1: 40, x2: 36, y2: 40 },
      { tag: 'path', d: 'M15 8C15 16 20 21 24 24C28 21 33 16 33 8' },
      { tag: 'path', d: 'M15 40C15 32 20 27 24 24C28 27 33 32 33 40' },
      { tag: 'line', x1: 19, y1: 15, x2: 29, y2: 15 },
      { tag: 'path', d: 'M19 37C21 33 27 33 29 37' },
    ],
  },
  bell: {
    viewBox: '0 0 48 48',
    primitives: [
      { tag: 'path', d: 'M24 8C17.5 8 13.5 13 13.5 20V29L9.5 34H38.5L34.5 29V20C34.5 13 30.5 8 24 8Z' },
      { tag: 'path', d: 'M20 34C20 37 21.8 39 24 39C26.2 39 28 37 28 34' },
      { tag: 'line', x1: 24, y1: 5.5, x2: 24, y2: 8 },
    ],
  },
};

export const AGENDA_MODEL_DOODLES: Record<AgendaVisualModel, AgendaDoodleMotifKey[]> = {
  barbearia: ['scissors', 'razor', 'barberPole', 'mustache', 'comb'],
  atelier: ['hairDryer', 'hairScissors', 'handMirror', 'hairBrush', 'nailPolishBottle'],
  clinica: ['stethoscope', 'tooth', 'pulseHeart', 'drop', 'leaf'],
  pulso: ['dumbbell', 'kettlebell', 'runningShoe', 'pulseHeart', 'waterBottle'],
  neutro: ['calendar', 'clock', 'checkMark', 'hourglass', 'bell'],
};

export interface AgendaDoodlePlacement {
  id: string;
  motif: AgendaDoodleMotifKey;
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
}

function normalizeAgendaText(raw: string): string {
  return (raw || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function pickAgendaPrimaryMotif(
  model: AgendaVisualModel,
  text: string,
  rng: () => number
): AgendaDoodleMotifKey {
  const pool = AGENDA_MODEL_DOODLES[model] || AGENDA_MODEL_DOODLES.neutro;
  const norm = normalizeAgendaText(text);

  if (model === 'barbearia') {
    if (/\b(navalha|barba|barbear|degrad|fade|acabamento|pezinho)\b/.test(norm)) return 'razor';
    if (/\b(bigode|cavanhaque)\b/.test(norm)) return 'mustache';
    if (/\b(pente|alisamento|selagem|hidratacao|escova)\b/.test(norm)) return 'comb';
    if (/\b(tesoura|corte|social|maquina)\b/.test(norm)) return 'scissors';
    if (/\b(combo|vip|premium|poste|barbearia|confirm)\b/.test(norm)) return 'barberPole';
  } else if (model === 'atelier') {
    if (/\b(secador|escova progressiva|chapinha|modela|finaliza)\b/.test(norm)) return 'hairDryer';
    if (/\b(unha|unhas|esmalte|manicure|pedicure|gel)\b/.test(norm)) return 'nailPolishBottle';
    if (/\b(corte|tesoura|franja|mechas|coloracao)\b/.test(norm)) return 'hairScissors';
    if (/\b(maquiagem|make|sobrancelha|design|espelho|cilios)\b/.test(norm)) return 'handMirror';
    if (/\b(escova|hidratacao|nutricao|cronograma|tratamento)\b/.test(norm)) return 'hairBrush';
  } else if (model === 'clinica') {
    if (/\b(dente|odonto|clareamento|limpeza dental|profilaxia|canal|ortodon)\b/.test(norm)) return 'tooth';
    if (/\b(coracao|cardio|pulso|checkup|pressao|ecg|consulta)\b/.test(norm)) return 'pulseHeart';
    if (/\b(gota|soro|exame|sangue|pele|facial|hidratacao|estetica)\b/.test(norm)) return 'drop';
    if (/\b(folha|natural|nutri|integrativa|holistic|wellness|massagem|fisio)\b/.test(norm)) return 'leaf';
    if (/\b(medico|clinica|retorno|avaliacao|estetoscopio)\b/.test(norm)) return 'stethoscope';
  } else if (model === 'pulso') {
    if (/\b(kettlebell|funcional|cross|hiit|forca)\b/.test(norm)) return 'kettlebell';
    if (/\b(corrida|cardio|esteira|tenis|mobilidade|alongamento|pista)\b/.test(norm)) return 'runningShoe';
    if (/\b(pulso|coracao|aerobio|avaliacao|fisica|bioimpedancia)\b/.test(norm)) return 'pulseHeart';
    if (/\b(agua|hidratacao|recuperacao|garrafa|nutri|consulta)\b/.test(norm)) return 'waterBottle';
    if (/\b(treino|musculacao|personal|haltere|peso|superior|inferior)\b/.test(norm)) return 'dumbbell';
  } else {
    if (/\b(confirm|sucesso|pronto|aprovado)\b/.test(norm)) return 'checkMark';
    if (/\b(hora|horario|relogio|rapido|express)\b/.test(norm)) return 'clock';
    if (/\b(duracao|espera|tempo|sessao|ampulheta)\b/.test(norm)) return 'hourglass';
    if (/\b(aviso|lembrete|sino|notificacao)\b/.test(norm)) return 'bell';
    if (/\b(dia|data|agenda|calendario|reserva)\b/.test(norm)) return 'calendar';
  }

  return pool[Math.floor(rng() * pool.length) % pool.length];
}

/**
 * Gera desenhos determinísticos para cards de serviço, equipe e tela de confirmação.
 * Segue as mesmas regras: modo (fundo ~28%, fora ~28%, ambos ~30%, nenhum ~14%),
 * 1 desenho grande (80-120px) no fundo e 2 pequenos (28-40px) vazando da borda.
 */
export function getAgendaItemDoodles(input: {
  idKey: string;
  visualModel: AgendaVisualModel;
  text?: string;
  visibilityMode?: DoodleMode;
}): AgendaDoodlePlacement[] {
  const mode = input.visibilityMode ?? getDoodleMode(`ag:${input.idKey}`);
  if (mode === 'nenhum') return [];

  const pool = AGENDA_MODEL_DOODLES[input.visualModel] || AGENDA_MODEL_DOODLES.neutro;
  const rng = mulberry32(hashSeed(`ag-doodles:${input.idKey}:${input.visualModel}`));
  rng();
  rng();

  const primary = pickAgendaPrimaryMotif(input.visualModel, input.text || '', rng);
  const others = pool.filter((m) => m !== primary);
  const shuffledOthers = [...others];
  for (let i = shuffledOthers.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [shuffledOthers[i], shuffledOthers[j]] = [shuffledOthers[j], shuffledOthers[i]];
  }

  const results: AgendaDoodlePlacement[] = [];

  if (mode === 'fundo' || mode === 'ambos') {
    const def = AGENDA_DOODLE_MOTIFS[primary];
    const sizePx = Math.round(80 + rng() * 40);
    const opacity = Number((0.18 + rng() * 0.06).toFixed(2));
    const rotateDeg = Math.round(rng() * 36 - 18);
    const bgSlots = [
      { top: '-10px', right: '14px' },
      { bottom: '-12px', right: '16px' },
      { top: '6px', right: '26%' },
      { bottom: '-8px', left: '34%' },
    ];
    const pos = bgSlots[Math.floor(rng() * bgSlots.length)];
    results.push({
      id: `${input.idKey}-bg`,
      motif: primary,
      viewBox: def.viewBox,
      primitives: def.primitives,
      sizePx,
      ...pos,
      rotateDeg,
      opacity,
      strokeWidth: 1.8,
      tone: 'primary',
      zone: 'bg',
    });
  }

  if (mode === 'fora' || mode === 'ambos') {
    const edgeSlots = [
      { top: '-11px', right: '-10px' },
      { bottom: '-11px', left: '-10px' },
      { top: '-10px', left: '-9px' },
      { bottom: '-11px', right: '-9px' },
      { top: '-11px', right: '20%' },
      { bottom: '-11px', left: '24%' },
    ];
    const shuffledSlots = [...edgeSlots];
    for (let i = shuffledSlots.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      [shuffledSlots[i], shuffledSlots[j]] = [shuffledSlots[j], shuffledSlots[i]];
    }

    const chosenEdgeMotifs: AgendaDoodleMotifKey[] = [
      shuffledOthers[0] || primary,
      shuffledOthers[1] || primary,
    ];

    for (let i = 0; i < 2; i += 1) {
      const motif = chosenEdgeMotifs[i];
      const def = AGENDA_DOODLE_MOTIFS[motif];
      const sizePx = Math.round(28 + rng() * 12);
      const opacity = Number((0.72 + rng() * 0.14).toFixed(2));
      const rotateDeg = Math.round(rng() * 44 - 22);
      results.push({
        id: `${input.idKey}-edge-${i}`,
        motif,
        viewBox: def.viewBox,
        primitives: def.primitives,
        sizePx,
        ...shuffledSlots[i],
        rotateDeg,
        opacity,
        strokeWidth: 2,
        tone: 'primary',
        zone: 'edge',
      });
    }
  }

  return results;
}

function renderAgendaSvg(d: AgendaDoodlePlacement, color: string) {
  return (
    <svg
      key={d.id}
      viewBox={d.viewBox}
      fill="none"
      stroke={color}
      strokeWidth={d.strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="pointer-events-none select-none absolute"
      style={{
        width: `${d.sizePx}px`,
        height: `${d.sizePx}px`,
        top: d.top,
        right: d.right,
        bottom: d.bottom,
        left: d.left,
        opacity: d.opacity,
        transform: d.rotateDeg !== 0 ? `rotate(${d.rotateDeg}deg)` : undefined,
      }}
    >
      {d.primitives.map((p, idx) => {
        if (p.tag === 'path') return <path key={idx} d={p.d} />;
        if (p.tag === 'circle') return <circle key={idx} cx={p.cx} cy={p.cy} r={p.r} />;
        return <line key={idx} x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2} />;
      })}
    </svg>
  );
}

export function AgendaCardDoodles({
  idKey,
  visualModel,
  text = '',
  accentHex,
  visibilityMode,
}: {
  idKey: string;
  visualModel: AgendaVisualModel;
  text?: string;
  accentHex: string;
  visibilityMode?: DoodleMode;
}) {
  const doodles = getAgendaItemDoodles({ idKey, visualModel, text, visibilityMode });
  if (!doodles.length) return null;

  const bgDoodles = doodles.filter((d) => d.zone === 'bg');
  const edgeDoodles = doodles.filter((d) => d.zone === 'edge');

  return (
    <>
      {bgDoodles.length > 0 && (
        <div
          className="pointer-events-none select-none absolute inset-0 overflow-hidden rounded-[inherit] z-0"
          aria-hidden="true"
        >
          {bgDoodles.map((d) => renderAgendaSvg(d, accentHex))}
        </div>
      )}
      {edgeDoodles.length > 0 && (
        <div
          className="pointer-events-none select-none absolute inset-0 overflow-visible z-[1]"
          aria-hidden="true"
        >
          {edgeDoodles.map((d) => renderAgendaSvg(d, accentHex))}
        </div>
      )}
    </>
  );
}

export function AgendaCornerDoodles({
  visualModel,
  accentHex,
  isLight,
}: {
  visualModel: AgendaVisualModel;
  accentHex: string;
  isLight: boolean;
}) {
  const pool = AGENDA_MODEL_DOODLES[visualModel] || AGENDA_MODEL_DOODLES.neutro;
  const leftDef = AGENDA_DOODLE_MOTIFS[pool[0]];
  const rightDef = AGENDA_DOODLE_MOTIFS[pool[2] || pool[1]];
  const opacity = isLight ? 0.16 : 0.2;

  return (
    <div className="pointer-events-none select-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <svg
        viewBox={leftDef.viewBox}
        fill="none"
        stroke={accentHex}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="absolute -left-2 top-8 -rotate-12"
        style={{ width: 88, height: 88, opacity }}
      >
        {leftDef.primitives.map((p, idx) => {
          if (p.tag === 'path') return <path key={idx} d={p.d} />;
          if (p.tag === 'circle') return <circle key={idx} cx={p.cx} cy={p.cy} r={p.r} />;
          return <line key={idx} x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2} />;
        })}
      </svg>
      <svg
        viewBox={rightDef.viewBox}
        fill="none"
        stroke={accentHex}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="absolute right-4 bottom-6 rotate-12"
        style={{ width: 96, height: 96, opacity }}
      >
        {rightDef.primitives.map((p, idx) => {
          if (p.tag === 'path') return <path key={idx} d={p.d} />;
          if (p.tag === 'circle') return <circle key={idx} cx={p.cx} cy={p.cy} r={p.r} />;
          return <line key={idx} x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2} />;
        })}
      </svg>
    </div>
  );
}
