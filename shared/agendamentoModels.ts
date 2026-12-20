/**
 * /shared/agendamentoModels.ts
 * Definições de domínio, 5 modelos visuais, paletas para "Cores do site",
 * utilitários de fuso America/Sao_Paulo, cálculo de horários livres e links WhatsApp.
 */
import type { SiteThemeOverrides } from '../client/types.ts';
import type { ThemeColorSet, ThemePreset } from './themeColors.ts';

export type AgendaBusinessType = 'barbearia' | 'salao' | 'estetica' | 'clinica' | 'personal';
export type AgendaVisualModel = 'barbearia' | 'atelier' | 'clinica' | 'pulso' | 'neutro';
export type AgendaIconKey =
  | 'tesoura'
  | 'navalha'
  | 'espelho'
  | 'pente'
  | 'folha'
  | 'estetoscopio'
  | 'haltere';

export type BookingStatus =
  | 'confirmado'
  | 'cancelado_cliente'
  | 'cancelado_estabelecimento'
  | 'concluido';

export interface AgendaService {
  id: string;
  nome: string;
  duracaoMin: number; // 5..480 (múltiplo de 5)
  bufferMin?: number; // 0 | 5 | 10 | 15 (intervalo depois do serviço)
  ativo?: boolean; // padrão true quando omitido
  preco: number;
  descricao: string;
}

export interface TimePauseRange {
  start: string; // HH:MM
  end: string; // HH:MM
}

export interface WeekdaySchedule {
  enabled: boolean;
  open: string; // HH:MM
  close: string; // HH:MM
  pausas?: TimePauseRange[]; // até 2 pausas por dia
}

export type WeeklyScheduleMap = Record<'0' | '1' | '2' | '3' | '4' | '5' | '6', WeekdaySchedule>;

export interface LunchBreakConfig {
  enabled: boolean;
  start: string; // HH:MM
  end: string; // HH:MM
}

export interface AgendaProfessional {
  id: string;
  nome: string;
  fotoUrl?: string;
  especialidade?: string;
  usaHorarioCasa?: boolean; // padrão true
  horarioSemana?: WeeklyScheduleMap;
}

export type SpecialDateType = 'fechado' | 'horario_reduzido' | 'folga_profissional';

export interface AgendaSpecialDate {
  id: string;
  dateStr: string; // YYYY-MM-DD
  tipo: SpecialDateType;
  open?: string; // HH:MM (quando horario_reduzido)
  close?: string; // HH:MM (quando horario_reduzido)
  pausas?: TimePauseRange[]; // até 2 pausas (quando horario_reduzido)
  profissionalId?: string; // quando folga_profissional
  motivo?: string;
}

export interface AgendaDoc {
  id: string; // same as slug
  slug: string;
  ownerId: string;
  ownerEmail: string;
  businessType: AgendaBusinessType;
  visualModel: AgendaVisualModel;
  nome: string;
  whatsapp: string;
  endereco: string;
  instagram: string;
  sobre?: string;
  heroImage: string;
  theme?: SiteThemeOverrides;
  servicos: AgendaService[];
  profissionais: AgendaProfessional[];
  horarioSemana: WeeklyScheduleMap;
  almoco: LunchBreakConfig;
  slotMinutos: 15 | 30 | 60;
  antecedenciaMin: number;
  diasAFrente: number;
  cancelamentoPrazoMin: number;
  diasBloqueados: string[]; // YYYY-MM-DD
  datasEspeciais?: AgendaSpecialDate[];
  reviewsEnabled: boolean;
  publicado: boolean;
  lastOwnerSeenAtIso?: string;
  createdAtIso: string;
  updatedAtIso: string;
}

export interface AgendaDayDoc {
  dateStr: string; // YYYY-MM-DD
  slots: Record<string, string>; // "HH:MM|profId|duracaoMin" -> customerUid or "BLOCKED_OWNER" or "MANUAL_<id>"
  blockedAllDay?: boolean;
}

export interface AgendaBooking {
  id: string;
  agendaSlug: string;
  customerUid: string;
  nome: string;
  whatsapp: string;
  email: string;
  servicos: Array<{
    id: string;
    nome: string;
    duracaoMin: number;
    bufferMin?: number;
    preco: number;
  }>;
  profissionalId: string;
  profissionalNome: string;
  dataStr: string; // YYYY-MM-DD
  horaInicio: string; // HH:MM
  slotKey: string;
  slotKeys?: string[];
  dataHoraMs: number;
  duracaoMin: number;
  total: number;
  status: BookingStatus;
  motivoCancelamento?: string;
  foraDoNovoHorario?: boolean;
  anonymized?: boolean;
  reviewed?: boolean;
  isManual?: boolean;
  createdAtIso: string;
  updatedAtIso: string;
}

export interface CustomerProfile {
  uid: string;
  nome: string;
  whatsapp: string;
  email: string;
  lgpdConsent: boolean;
  lgpdAcceptedAtIso: string;
  createdAtIso: string;
  updatedAtIso: string;
}

export interface AgendaReview {
  id: string;
  agendaSlug: string;
  bookingId: string;
  customerUid: string;
  customerName: string;
  stars: number;
  comment: string;
  createdAtIso: string;
}

export interface AgendaRatingSummary {
  soma: number;
  contagem: number;
  hasSummaryDoc: boolean;
}

/**
 * Formata o nome do avaliador como "Primeiro nome + inicial do sobrenome" (ex.: "João S.").
 */
export function formatReviewerShortName(fullName: string | null | undefined): string {
  const parts = String(fullName ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'Cliente';
  const first = parts[0];
  if (parts.length === 1) return first;
  const lastInitial = parts[parts.length - 1][0]?.toUpperCase() || '';
  return lastInitial ? `${first} ${lastInitial}.` : first;
}

export function formatAgendaRatingLabel(
  summary: { soma: number; contagem: number } | null | undefined
): { hasRatings: boolean; average: number; averageFormatted: string; count: number; label: string } {
  const contagem = Math.max(0, Math.round(Number(summary?.contagem) || 0));
  const soma = Math.max(0, Math.round(Number(summary?.soma) || 0));
  if (contagem === 0) {
    return {
      hasRatings: false,
      average: 0,
      averageFormatted: '',
      count: 0,
      label: 'Sem avaliações',
    };
  }
  const average = Number((soma / contagem).toFixed(1));
  const averageFormatted = average.toFixed(1).replace('.', ',');
  return {
    hasRatings: true,
    average,
    averageFormatted,
    count: contagem,
    label: `${averageFormatted} (${contagem} ${contagem === 1 ? 'avaliação' : 'avaliações'})`,
  };
}

export interface BusinessTypeConfig {
  id: AgendaBusinessType;
  label: string;
  description: string;
  suggestedModel: AgendaVisualModel;
  defaultHeroImage: string;
  iconKey: AgendaIconKey;
  sampleServiceHint: string;
}

export interface AgendaVisualModelConfig {
  id: AgendaVisualModel;
  name: string;
  tagline: string;
  colors: ThemeColorSet;
  secondary: string;
  headingFont: string;
  bodyFont: string;
  isLight: boolean;
  iconKeys: AgendaIconKey[];
}

export const BUSINESS_TYPE_LIST: BusinessTypeConfig[] = [
  {
    id: 'barbearia',
    label: 'Barbearia',
    description: 'Cortes clássicos, navalha, barba e combos.',
    suggestedModel: 'barbearia',
    defaultHeroImage: '/src/assets/images/booking_barbershop_classic_1797548610677.jpg',
    iconKey: 'navalha',
    sampleServiceHint: 'Corte Masculino - 45 min - R$ 65\nBarba na Navalha - 30 min - R$ 45',
  },
  {
    id: 'salao',
    label: 'Salão de beleza',
    description: 'Cabelo, coloração, escova e tratamentos.',
    suggestedModel: 'atelier',
    defaultHeroImage: '/src/assets/images/booking_salon_atelier_1797548611027.jpg',
    iconKey: 'tesoura',
    sampleServiceHint: 'Corte & Escova - 60 min - R$ 140\nHidratação Profunda - 45 min - R$ 110',
  },
  {
    id: 'estetica',
    label: 'Estética e unhas',
    description: 'Manicure, design de sobrancelhas, pele e spa.',
    suggestedModel: 'atelier',
    defaultHeroImage: '/src/assets/images/booking_nail_aesthetics_1797548610483.jpg',
    iconKey: 'espelho',
    sampleServiceHint: 'Alongamento em Gel - 90 min - R$ 160\nLimpeza de Pele - 60 min - R$ 150',
  },
  {
    id: 'clinica',
    label: 'Consultório e clínica',
    description: 'Consultas, fisioterapia, odontologia e nutrição.',
    suggestedModel: 'clinica',
    defaultHeroImage: '/src/assets/images/booking_clinic_light_1797548612129.jpg',
    iconKey: 'estetoscopio',
    sampleServiceHint: 'Consulta Inicial - 60 min - R$ 280\nRetorno e Acompanhamento - 30 min - R$ 150',
  },
  {
    id: 'personal',
    label: 'Estúdio e personal',
    description: 'Treino personalizado, pilates, funcional e avaliação.',
    suggestedModel: 'pulso',
    defaultHeroImage: '/src/assets/images/booking_fitness_pulso_1797548611408.jpg',
    iconKey: 'haltere',
    sampleServiceHint: 'Sessão Personal - 60 min - R$ 140\nAvaliação Física - 45 min - R$ 120',
  },
];

export const AGENDA_VISUAL_MODELS: Record<AgendaVisualModel, AgendaVisualModelConfig> = {
  barbearia: {
    id: 'barbearia',
    name: 'Barbearia Clássica',
    tagline: 'Tíquetes picotados, latão envelhecido e selos de ofício',
    colors: {
      bg: '#14110f',
      card: '#1e1a16',
      text: '#f5efe6',
      accent: '#c8963e',
    },
    secondary: '#a3262a',
    headingFont: "'Oswald', sans-serif",
    bodyFont: "'Source Sans 3', sans-serif",
    isLight: false,
    iconKeys: ['navalha', 'tesoura', 'pente'],
  },
  atelier: {
    id: 'atelier',
    name: 'Atelier',
    tagline: 'Editorial assimétrico em argila, fios finos e numerais amplos',
    colors: {
      bg: '#f4ede6',
      card: '#fbf7f2',
      text: '#231815',
      accent: '#8c4a3a',
    },
    secondary: '#6b4f45',
    headingFont: "'Fraunces', serif",
    bodyFont: "'DM Sans', sans-serif",
    isLight: true,
    iconKeys: ['espelho', 'tesoura', 'folha'],
  },
  clinica: {
    id: 'clinica',
    name: 'Clínica Clara',
    tagline: 'Cantos retos limpos, textura de papel e leitura serena',
    colors: {
      bg: '#eef3f2',
      card: '#ffffff',
      text: '#142423',
      accent: '#2f7f79',
    },
    secondary: '#456865',
    headingFont: "'Manrope', sans-serif",
    bodyFont: "'Inter', sans-serif",
    isLight: true,
    iconKeys: ['estetoscopio', 'folha', 'espelho'],
  },
  pulso: {
    id: 'pulso',
    name: 'Estúdio Pulso',
    tagline: 'Cortes diagonais de alto contraste e ritmo atlético',
    colors: {
      bg: '#0d0d0d',
      card: '#181818',
      text: '#f5f5f5',
      accent: '#c6ff3d',
    },
    secondary: '#262626',
    headingFont: "'Barlow Condensed', sans-serif",
    bodyFont: "'Inter', sans-serif",
    isLight: false,
    iconKeys: ['haltere', 'folha'],
  },
  neutro: {
    id: 'neutro',
    name: 'Neutro',
    tagline: 'Atendimento atemporal com tipografia clássica e botões em pílula',
    colors: {
      bg: '#f6f6f4',
      card: '#ffffff',
      text: '#18181b',
      accent: '#2b4fd8',
    },
    secondary: '#52525b',
    headingFont: "'Cormorant Garamond', serif",
    bodyFont: "'Inter', sans-serif",
    isLight: true,
    iconKeys: ['espelho', 'tesoura', 'folha'],
  },
};

export const AGENDA_VISUAL_MODEL_LIST: AgendaVisualModelConfig[] = [
  AGENDA_VISUAL_MODELS.barbearia,
  AGENDA_VISUAL_MODELS.atelier,
  AGENDA_VISUAL_MODELS.clinica,
  AGENDA_VISUAL_MODELS.pulso,
  AGENDA_VISUAL_MODELS.neutro,
];

export const THEME_PRESETS_BY_AGENDA_MODEL: Record<AgendaVisualModel, ThemePreset[]> = {
  barbearia: [
    {
      id: 'ag-barb-classic',
      name: 'Latão & Ébano',
      colors: { bg: '#14110f', card: '#1e1a16', text: '#f5efe6', accent: '#c8963e' },
    },
    {
      id: 'ag-barb-burgundy',
      name: 'Couro & Bordô',
      colors: { bg: '#161010', card: '#221818', text: '#f7f1ec', accent: '#d95d4c' },
    },
    {
      id: 'ag-barb-cedro',
      name: 'Cedro & Cobre',
      colors: { bg: '#1a1512', card: '#261f1a', text: '#f4ede4', accent: '#e08b4f' },
    },
    {
      id: 'ag-barb-marinho',
      name: 'Naval & Marfim',
      colors: { bg: '#f4efe6', card: '#fffcf7', text: '#1d1a16', accent: '#9b3328' },
    },
  ],
  atelier: [
    {
      id: 'ag-at-argila',
      name: 'Areia & Argila',
      colors: { bg: '#f4ede6', card: '#fbf7f2', text: '#231815', accent: '#8c4a3a' },
    },
    {
      id: 'ag-at-oliva',
      name: 'Linho & Oliva',
      colors: { bg: '#f2f0e8', card: '#fcfbf7', text: '#1e241b', accent: '#4d6b43' },
    },
    {
      id: 'ag-at-ameixa',
      name: 'Seda & Ameixa',
      colors: { bg: '#f7eff2', card: '#fffbfc', text: '#2b1820', accent: '#8f3f5c' },
    },
    {
      id: 'ag-at-noite',
      name: 'Atelier Noturno',
      colors: { bg: '#181412', card: '#241e1b', text: '#f5ede7', accent: '#d89a84' },
    },
  ],
  clinica: [
    {
      id: 'ag-clin-teal',
      name: 'Água & Sálvia',
      colors: { bg: '#eef3f2', card: '#ffffff', text: '#142423', accent: '#2f7f79' },
    },
    {
      id: 'ag-clin-ardosia',
      name: 'Ardósia Serena',
      colors: { bg: '#eef2f6', card: '#ffffff', text: '#131d29', accent: '#286496' },
    },
    {
      id: 'ag-clin-botanica',
      name: 'Consultório Musgo',
      colors: { bg: '#f1f4ef', card: '#ffffff', text: '#182419', accent: '#3d7349' },
    },
    {
      id: 'ag-clin-gelo',
      name: 'Branco Clínico',
      colors: { bg: '#f8fafc', card: '#ffffff', text: '#0f172a', accent: '#0f766e' },
    },
  ],
  pulso: [
    {
      id: 'ag-pulso-lima',
      name: 'Carbono & Lima',
      colors: { bg: '#0d0d0d', card: '#181818', text: '#f5f5f5', accent: '#c6ff3d' },
    },
    {
      id: 'ag-pulso-laranja',
      name: 'Asfalto & Laranja',
      colors: { bg: '#101012', card: '#1b1b20', text: '#f5f5f7', accent: '#ff5e2b' },
    },
    {
      id: 'ag-pulso-ciano',
      name: 'Aço & Ciano',
      colors: { bg: '#0b1014', card: '#151d24', text: '#f2f7fa', accent: '#22d3ee' },
    },
    {
      id: 'ag-pulso-claro',
      name: 'Concreto Claro',
      colors: { bg: '#efefef', card: '#ffffff', text: '#111111', accent: '#d9381e' },
    },
  ],
  neutro: [
    {
      id: 'ag-neu-azul',
      name: 'Marfim & Cobalto',
      colors: { bg: '#f6f6f4', card: '#ffffff', text: '#18181b', accent: '#2b4fd8' },
    },
    {
      id: 'ag-neu-grafite',
      name: 'Papel & Grafite',
      colors: { bg: '#f5f5f4', card: '#ffffff', text: '#171717', accent: '#27272a' },
    },
    {
      id: 'ag-neu-bronze',
      name: 'Creme & Bronze',
      colors: { bg: '#f7f3ec', card: '#ffffff', text: '#211c16', accent: '#9b642c' },
    },
    {
      id: 'ag-neu-escuro',
      name: 'Noite Minimal',
      colors: { bg: '#141416', card: '#1e1e22', text: '#f4f4f5', accent: '#818cf8' },
    },
  ],
};

export const WEEKDAY_NAMES_PT: Array<{ key: keyof WeeklyScheduleMap; short: string; full: string }> = [
  { key: '1', short: 'Seg', full: 'Segunda-feira' },
  { key: '2', short: 'Ter', full: 'Terça-feira' },
  { key: '3', short: 'Qua', full: 'Quarta-feira' },
  { key: '4', short: 'Qui', full: 'Quinta-feira' },
  { key: '5', short: 'Sex', full: 'Sexta-feira' },
  { key: '6', short: 'Sáb', full: 'Sábado' },
  { key: '0', short: 'Dom', full: 'Domingo' },
];

export function createDefaultWeeklySchedule(): WeeklyScheduleMap {
  return {
    '0': { enabled: false, open: '09:00', close: '14:00' },
    '1': { enabled: true, open: '09:00', close: '19:00' },
    '2': { enabled: true, open: '09:00', close: '19:00' },
    '3': { enabled: true, open: '09:00', close: '19:00' },
    '4': { enabled: true, open: '09:00', close: '19:00' },
    '5': { enabled: true, open: '09:00', close: '20:00' },
    '6': { enabled: true, open: '09:00', close: '18:00' },
  };
}

export function getBusinessTypeConfig(type: string | undefined): BusinessTypeConfig {
  return BUSINESS_TYPE_LIST.find((b) => b.id === type) || BUSINESS_TYPE_LIST[0];
}

export function getAgendaVisualModel(model: string | undefined): AgendaVisualModelConfig {
  if (model && model in AGENDA_VISUAL_MODELS) {
    return AGENDA_VISUAL_MODELS[model as AgendaVisualModel];
  }
  return AGENDA_VISUAL_MODELS.barbearia;
}

export function buildDefaultHeroForBusiness(businessType: AgendaBusinessType): string {
  return getBusinessTypeConfig(businessType).defaultHeroImage;
}

export function sanitizeSlugPart(input: string): string {
  const base = input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return base || 'agenda';
}

export function formatPhoneBrMask(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function normalizeWhatsappDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  return digits.startsWith('55') && digits.length >= 12 ? digits : `55${digits}`;
}

export function buildWhatsAppLink(phone: string, message?: string): string {
  const fullDigits = normalizeWhatsappDigits(phone);
  if (!fullDigits) return '#';
  const query = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${fullDigits}${query}`;
}

export function buildGoogleMapsLink(address: string): string {
  const q = encodeURIComponent(address.trim());
  return q ? `https://www.google.com/maps/search/?api=1&query=${q}` : '#';
}

export function buildInstagramLink(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const handle = trimmed.replace(/^@+/, '').replace(/\/+$/, '').trim();
  return handle ? `https://instagram.com/${encodeURIComponent(handle)}` : '';
}

export function formatCurrencyBrl(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number.isFinite(value) ? value : 0);
}

/**
 * Converte "HH:MM" em minutos desde 00:00.
 */
export function parseTimeToMinutes(hhmm: string): number {
  const m = /^(\d{1,2}):(\d{2})$/.exec((hhmm || '').trim());
  if (!m) return -1;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59) return -1;
  return h * 60 + min;
}

export function minutesToHHMM(totalMin: number): string {
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatHourShortPt(hhmm: string): string {
  const parts = hhmm.split(':');
  const h = Number(parts[0]);
  const m = Number(parts[1] || 0);
  if (!Number.isFinite(h)) return hhmm;
  return m === 0 ? `${h}h` : `${h}h${String(m).padStart(2, '0')}`;
}

/**
 * Retorna data/hora atual em America/Sao_Paulo independentemente do fuso do navegador.
 */
export function getSaoPauloNowParts(referenceDate: Date = new Date()): {
  dateStr: string; // YYYY-MM-DD
  weekday: number; // 0 (Dom) .. 6 (Sáb)
  hour: number;
  minute: number;
  minutesOfDay: number;
  epochMs: number;
} {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const parts = formatter.formatToParts(referenceDate);
  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = p.value;
  }
  const year = Number(map.year);
  const month = Number(map.month);
  const day = Number(map.day);
  const hour = Number(map.hour) % 24;
  const minute = Number(map.minute);
  const dateStr = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  // America/Sao_Paulo tem offset fixo UTC-03:00 sem horário de verão desde 2019
  const utcDay = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  return {
    dateStr,
    weekday: utcDay.getUTCDay(),
    hour,
    minute,
    minutesOfDay: hour * 60 + minute,
    epochMs: saoPauloDateTimeToEpochMs(dateStr, minutesToHHMM(hour * 60 + minute)),
  };
}

/**
 * Converte AAAA-MM-DD + HH:MM no horário de Brasília (UTC-03:00) para timestamp em ms.
 */
export function saoPauloDateTimeToEpochMs(dateStr: string, hhmm: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  const min = parseTimeToMinutes(hhmm);
  if (!m || min < 0) return 0;
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  const h = Math.floor(min / 60);
  const mi = min % 60;
  // Brasília (America/Sao_Paulo) é UTC-3 => hora UTC = hora local + 3
  return Date.UTC(y, mo, d, h + 3, mi, 0, 0);
}

export function getWeekdayFromDateStr(dateStr: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!m) return 0;
  const utc = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0));
  return utc.getUTCDay();
}

export function addDaysToDateStr(dateStr: string, days: number): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!m) return dateStr;
  const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + days, 12, 0, 0));
  const y = dt.getUTCFullYear();
  const mo = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${mo}-${d}`;
}

export function formatDateBrShort(dateStr: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!m) return dateStr;
  return `${m[3]}/${m[2]}/${m[1]}`;
}

export function cloneWeeklySchedule(source: WeeklyScheduleMap, fallbackAlmoco?: LunchBreakConfig): WeeklyScheduleMap {
  const keys: Array<keyof WeeklyScheduleMap> = ['0', '1', '2', '3', '4', '5', '6'];
  const out = {} as WeeklyScheduleMap;
  for (const k of keys) {
    const src = source[k] || { enabled: false, open: '09:00', close: '18:00' };
    const pausas = getEffectiveDayPauses(src, fallbackAlmoco).map((p) => ({ ...p }));
    out[k] = {
      enabled: Boolean(src.enabled),
      open: src.open || '09:00',
      close: src.close || '18:00',
      pausas,
    };
  }
  return out;
}

export function normalizeServiceDurationMin(raw: number): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return 30;
  const clamped = Math.max(5, Math.min(480, n));
  return Math.max(5, Math.min(480, Math.round(clamped / 5) * 5));
}

export function normalizeServiceBufferMin(raw: number | undefined): 0 | 5 | 10 | 15 {
  if (raw === 5 || raw === 10 || raw === 15) return raw;
  const n = Number(raw);
  if (n === 5 || n === 10 || n === 15) return n;
  return 0;
}

export function getServiceTotalBlockedMin(srv: Pick<AgendaService, 'duracaoMin' | 'bufferMin'>): number {
  return normalizeServiceDurationMin(srv.duracaoMin) + normalizeServiceBufferMin(srv.bufferMin);
}

let cachedTimeOptions5Min: string[] | null = null;
export function getTimeOptionsEvery5Min(): string[] {
  if (!cachedTimeOptions5Min) {
    const list: string[] = [];
    for (let m = 0; m < 24 * 60; m += 5) {
      list.push(minutesToHHMM(m));
    }
    cachedTimeOptions5Min = list;
  }
  return cachedTimeOptions5Min;
}

export function getEffectiveDayPauses(
  schedule?: WeekdaySchedule | null,
  legacyAlmoco?: LunchBreakConfig | null
): TimePauseRange[] {
  if (schedule && Array.isArray(schedule.pausas)) {
    return schedule.pausas
      .slice(0, 2)
      .filter((p) => p && typeof p.start === 'string' && typeof p.end === 'string');
  }
  if (legacyAlmoco?.enabled && legacyAlmoco.start && legacyAlmoco.end) {
    return [{ start: legacyAlmoco.start, end: legacyAlmoco.end }];
  }
  return [];
}

export function getAgendaLiveStatus(
  agenda: Pick<AgendaDoc, 'horarioSemana' | 'almoco' | 'diasBloqueados' | 'datasEspeciais'>,
  now: Date = new Date()
): { isOpen: boolean; label: string } {
  const sp = getSaoPauloNowParts(now);
  const eff = resolveEffectiveScheduleForProfOnDate(agenda, sp.dateStr, 'HOUSE');
  if (!eff.isOpen) {
    return { isOpen: false, label: eff.reason ? `Fechado (${eff.reason})` : 'Fechado hoje' };
  }
  if (sp.minutesOfDay < eff.openMin || sp.minutesOfDay >= eff.closeMin) {
    return { isOpen: false, label: 'Fechado agora' };
  }
  for (const pause of eff.pausas) {
    const lStart = parseTimeToMinutes(pause.start);
    const lEnd = parseTimeToMinutes(pause.end);
    if (lStart >= 0 && lEnd > lStart && sp.minutesOfDay >= lStart && sp.minutesOfDay < lEnd) {
      return { isOpen: false, label: `Intervalo até ${formatHourShortPt(pause.end)}` };
    }
  }
  return { isOpen: true, label: `Aberto até ${formatHourShortPt(eff.close)}` };
}

export interface EffectiveScheduleResult {
  isOpen: boolean;
  open: string;
  close: string;
  openMin: number;
  closeMin: number;
  pausas: TimePauseRange[];
  reason?: string;
}

/**
 * Resolve o horário efetivo para um profissional (ou 'HOUSE') em uma data específica,
 * aplicando nesta ordem: dia bloqueado, exceções (fechado / folga_profissional / horario_reduzido)
 * e escala semanal do profissional (ou da casa se herdar).
 */
export function resolveEffectiveScheduleForProfOnDate(
  agenda: Pick<AgendaDoc, 'horarioSemana' | 'almoco' | 'diasBloqueados' | 'datasEspeciais'> & {
    profissionais?: AgendaProfessional[];
  },
  dateStr: string,
  profId: string,
  dayDoc?: AgendaDayDoc | null
): EffectiveScheduleResult {
  if (dayDoc?.blockedAllDay || (agenda.diasBloqueados || []).includes(dateStr)) {
    return {
      isOpen: false,
      open: '09:00',
      close: '09:00',
      openMin: -1,
      closeMin: -1,
      pausas: [],
      reason: 'Dia bloqueado',
    };
  }

  const exceptions = (agenda.datasEspeciais || []).filter((ex) => ex.dateStr === dateStr);
  const closedEx = exceptions.find((ex) => ex.tipo === 'fechado');
  if (closedEx) {
    return {
      isOpen: false,
      open: '09:00',
      close: '09:00',
      openMin: -1,
      closeMin: -1,
      pausas: [],
      reason: closedEx.motivo || 'Fechado nesta data',
    };
  }

  if (profId !== 'HOUSE' && profId !== 'ALL') {
    const profOffEx = exceptions.find(
      (ex) => ex.tipo === 'folga_profissional' && ex.profissionalId === profId
    );
    if (profOffEx) {
      return {
        isOpen: false,
        open: '09:00',
        close: '09:00',
        openMin: -1,
        closeMin: -1,
        pausas: [],
        reason: profOffEx.motivo || 'Folga do profissional',
      };
    }
  }

  const reducedEx = exceptions.find((ex) => ex.tipo === 'horario_reduzido');
  const weekday = getWeekdayFromDateStr(dateStr);
  const wdKey = String(weekday) as keyof WeeklyScheduleMap;

  const prof =
    profId !== 'HOUSE' && profId !== 'ALL'
      ? (agenda.profissionais || []).find((p) => p.id === profId)
      : undefined;

  const profUsesCustom = Boolean(prof && prof.usaHorarioCasa === false && prof.horarioSemana);
  const baseSchedule = profUsesCustom
    ? prof!.horarioSemana![wdKey]
    : agenda.horarioSemana[wdKey];

  if (reducedEx) {
    // Se o profissional não atende neste dia da semana na escala própria, respeita a folga dele
    if (profUsesCustom && (!baseSchedule || !baseSchedule.enabled)) {
      return {
        isOpen: false,
        open: '09:00',
        close: '09:00',
        openMin: -1,
        closeMin: -1,
        pausas: [],
        reason: 'Fora do expediente do profissional',
      };
    }
    const open = reducedEx.open || baseSchedule?.open || '09:00';
    const close = reducedEx.close || baseSchedule?.close || '18:00';
    const openMin = parseTimeToMinutes(open);
    const closeMin = parseTimeToMinutes(close);
    if (openMin < 0 || closeMin <= openMin) {
      return { isOpen: false, open, close, openMin: -1, closeMin: -1, pausas: [] };
    }
    const pausas = Array.isArray(reducedEx.pausas) ? reducedEx.pausas.slice(0, 2) : [];
    return {
      isOpen: true,
      open,
      close,
      openMin,
      closeMin,
      pausas,
      reason: reducedEx.motivo,
    };
  }

  if (!baseSchedule || !baseSchedule.enabled) {
    return {
      isOpen: false,
      open: baseSchedule?.open || '09:00',
      close: baseSchedule?.close || '18:00',
      openMin: -1,
      closeMin: -1,
      pausas: [],
      reason: profUsesCustom ? 'Folga na escala do profissional' : 'Fechado neste dia da semana',
    };
  }

  const openMin = parseTimeToMinutes(baseSchedule.open);
  const closeMin = parseTimeToMinutes(baseSchedule.close);
  if (openMin < 0 || closeMin <= openMin) {
    return {
      isOpen: false,
      open: baseSchedule.open,
      close: baseSchedule.close,
      openMin: -1,
      closeMin: -1,
      pausas: [],
    };
  }

  return {
    isOpen: true,
    open: baseSchedule.open,
    close: baseSchedule.close,
    openMin,
    closeMin,
    pausas: getEffectiveDayPauses(baseSchedule, agenda.almoco),
  };
}

export interface ParsedSlotEntry {
  key: string;
  hora: string;
  startMin: number;
  endMin: number;
  profId: string; // 'ALL' when global day block
  value: string;
}

export function parseSlotKey(key: string, value: string, fallbackDuration = 30): ParsedSlotEntry | null {
  const parts = key.split('|');
  if (parts.length < 2) return null;
  const hora = parts[0];
  const profId = parts[1];
  const dur = parts[2] ? Number(parts[2]) : fallbackDuration;
  const startMin = parseTimeToMinutes(hora);
  if (startMin < 0 || !profId) return null;
  const durationMin = Number.isFinite(dur) && dur > 0 ? dur : fallbackDuration;
  return {
    key,
    hora,
    startMin,
    endMin: startMin + durationMin,
    profId,
    value,
  };
}

export function makeSlotKey(hora: string, profId: string, durationMin: number): string {
  return `${hora}|${profId}|${Math.max(5, Math.round(durationMin))}`;
}

/**
 * Gera a chave principal do agendamento e TODAS as células cobertas no grid de slotMinutos
 * (ex.: reserva de 60 min às 14:00 com grade de 30 min marca 14:00 e 14:30).
 */
export function buildCoveredSlotKeys(
  horaInicio: string,
  profId: string,
  blockedDurationMin: number,
  slotStep: number
): { primaryKey: string; allKeys: string[] } {
  const step = slotStep === 15 || slotStep === 60 ? slotStep : 30;
  const dur = Math.max(5, Math.round(blockedDurationMin || step));
  const primaryKey = makeSlotKey(horaInicio, profId, dur);
  const keys = new Set<string>([primaryKey]);

  const startMin = parseTimeToMinutes(horaInicio);
  if (startMin >= 0) {
    for (let t = startMin + step; t < startMin + dur; t += step) {
      keys.add(makeSlotKey(minutesToHHMM(t), profId, step));
    }
  }
  return { primaryKey, allKeys: Array.from(keys) };
}

export function collectBookingSlotKeys(
  booking: Pick<AgendaBooking, 'slotKey' | 'slotKeys' | 'horaInicio' | 'profissionalId' | 'duracaoMin'>,
  slotStep = 30
): string[] {
  const keys = new Set<string>();
  if (booking.slotKey) keys.add(booking.slotKey);
  if (Array.isArray(booking.slotKeys)) {
    for (const k of booking.slotKeys) {
      if (k) keys.add(k);
    }
  }
  const derived = buildCoveredSlotKeys(
    booking.horaInicio,
    booking.profissionalId,
    booking.duracaoMin,
    slotStep
  );
  for (const k of derived.allKeys) keys.add(k);
  return Array.from(keys);
}

export interface AvailableSlotOption {
  hora: string;
  assignedProfId: string;
  assignedProfName: string;
}

/**
 * Verifica se um intervalo [startMin, startMin + durationMin) conflita com expediente, pausas ou reservas/bloqueios.
 */
export function isIntervalFreeForProfessional(params: {
  startMin: number;
  durationMin: number;
  profId: string;
  parsedSlots: ParsedSlotEntry[];
  almoco?: LunchBreakConfig;
  pausas?: TimePauseRange[];
  openMin?: number;
  closeMin: number;
}): boolean {
  const { startMin, durationMin, profId, parsedSlots, almoco, pausas, openMin = 0, closeMin } = params;
  const endMin = startMin + durationMin;
  if (startMin < openMin || endMin > closeMin) return false;

  const pauseList = pausas
    ? pausas
    : almoco?.enabled
      ? [{ start: almoco.start, end: almoco.end }]
      : [];

  for (const pause of pauseList) {
    const lStart = parseTimeToMinutes(pause.start);
    const lEnd = parseTimeToMinutes(pause.end);
    if (lStart >= 0 && lEnd > lStart && startMin < lEnd && endMin > lStart) {
      return false;
    }
  }

  for (const entry of parsedSlots) {
    if (entry.profId !== profId && entry.profId !== 'ALL') continue;
    if (startMin < entry.endMin && endMin > entry.startMin) {
      return false;
    }
  }
  return true;
}

/**
 * Retorna se um dia (AAAA-MM-DD) está aberto para novos agendamentos dentro da janela diasAFrente.
 */
export function isDateSelectableForAgenda(
  agenda: Pick<AgendaDoc, 'horarioSemana' | 'almoco' | 'diasAFrente' | 'diasBloqueados' | 'datasEspeciais' | 'profissionais'>,
  dateStr: string,
  dayDoc?: AgendaDayDoc | null,
  now: Date = new Date(),
  selectedProfId: string = 'any'
): boolean {
  const sp = getSaoPauloNowParts(now);
  if (dateStr < sp.dateStr) return false;
  const maxDate = addDaysToDateStr(sp.dateStr, Math.max(1, agenda.diasAFrente || 30));
  if (dateStr > maxDate) return false;
  if ((agenda.diasBloqueados || []).includes(dateStr)) return false;
  if (dayDoc?.blockedAllDay) return false;

  const profs =
    agenda.profissionais && agenda.profissionais.length > 0
      ? agenda.profissionais
      : [{ id: 'padrao', nome: 'Atendimento' }];
  const candidates =
    selectedProfId && selectedProfId !== 'any'
      ? profs.filter((p) => p.id === selectedProfId)
      : profs;

  return candidates.some(
    (prof) => resolveEffectiveScheduleForProfOnDate(agenda, dateStr, prof.id, dayDoc).isOpen
  );
}

/**
 * Calcula todos os horários de início disponíveis para um dia e duração total (duração + preparo).
 */
export function computeAvailableSlotsForDay(params: {
  agenda: AgendaDoc;
  dateStr: string;
  dayDoc?: AgendaDayDoc | null;
  durationMin: number;
  selectedProfId: string; // 'any' ou id específico
  ignoreAntecedencia?: boolean;
  now?: Date;
}): AvailableSlotOption[] {
  const {
    agenda,
    dateStr,
    dayDoc,
    durationMin,
    selectedProfId,
    ignoreAntecedencia = false,
    now = new Date(),
  } = params;

  if (!isDateSelectableForAgenda(agenda, dateStr, dayDoc, now, selectedProfId)) return [];

  const step = agenda.slotMinutos || 30;
  const dur = Math.max(5, durationMin || step);

  const spNow = getSaoPauloNowParts(now);
  const minAllowedEpochMs =
    spNow.epochMs + (ignoreAntecedencia ? 0 : Math.max(0, agenda.antecedenciaMin) * 60000);

  const parsedSlots: ParsedSlotEntry[] = [];
  if (dayDoc?.slots) {
    for (const [key, val] of Object.entries(dayDoc.slots)) {
      const parsed = parseSlotKey(key, val, step);
      if (parsed) parsedSlots.push(parsed);
    }
  }

  const profs =
    agenda.profissionais.length > 0
      ? agenda.profissionais
      : [{ id: 'padrao', nome: 'Atendimento' }];

  const candidates =
    selectedProfId && selectedProfId !== 'any'
      ? profs.filter((p) => p.id === selectedProfId)
      : profs;

  if (candidates.length === 0) return [];

  const candidateStartMinutes = new Set<number>();
  const resolvedByProf = new Map<string, EffectiveScheduleResult>();

  for (const prof of candidates) {
    const eff = resolveEffectiveScheduleForProfOnDate(agenda, dateStr, prof.id, dayDoc);
    resolvedByProf.set(prof.id, eff);
    if (!eff.isOpen) continue;
    for (let t = eff.openMin; t + dur <= eff.closeMin; t += step) {
      candidateStartMinutes.add(t);
    }
  }

  const sortedMinutes = Array.from(candidateStartMinutes).sort((a, b) => a - b);
  const available: AvailableSlotOption[] = [];

  for (const t of sortedMinutes) {
    const hora = minutesToHHMM(t);
    const slotEpochMs = saoPauloDateTimeToEpochMs(dateStr, hora);
    if (slotEpochMs < minAllowedEpochMs) continue;

    const freeProf = candidates.find((prof) => {
      const eff = resolvedByProf.get(prof.id);
      if (!eff || !eff.isOpen) return false;
      return isIntervalFreeForProfessional({
        startMin: t,
        durationMin: dur,
        profId: prof.id,
        parsedSlots,
        pausas: eff.pausas,
        openMin: eff.openMin,
        closeMin: eff.closeMin,
      });
    });

    if (freeProf) {
      available.push({
        hora,
        assignedProfId: freeProf.id,
        assignedProfName: freeProf.nome,
      });
    }
  }

  return available;
}

/**
 * Valida regras de horário, pausas e durações antes de salvar alterações.
 */
export function validateAgendaScheduleConfig(agenda: AgendaDoc): string[] {
  const errors: string[] = [];

  if (!agenda.nome.trim()) {
    errors.push('O nome do estabelecimento não pode ficar vazio.');
  }

  if (agenda.servicos.length === 0) {
    errors.push('Mantenha pelo menos 1 serviço cadastrado.');
  }

  for (const srv of agenda.servicos) {
    if (!srv.nome.trim()) {
      errors.push('Todo serviço precisa ter um nome.');
    }
    if (!Number.isFinite(srv.duracaoMin) || srv.duracaoMin <= 0 || srv.duracaoMin > 480) {
      errors.push(`A duração do serviço "${srv.nome || 'Sem nome'}" deve ser maior que 0 (entre 5 e 480 min).`);
    }
  }

  const validateWeekly = (weekly: WeeklyScheduleMap, ownerLabel: string) => {
    for (const wd of WEEKDAY_NAMES_PT) {
      const d = weekly[wd.key];
      if (!d || !d.enabled) continue;
      const openMin = parseTimeToMinutes(d.open);
      const closeMin = parseTimeToMinutes(d.close);
      if (openMin < 0 || closeMin < 0 || closeMin <= openMin) {
        errors.push(`${ownerLabel} (${wd.full}): a hora de fechar deve ser maior que a hora de abrir.`);
        continue;
      }
      const pausas = getEffectiveDayPauses(d, undefined);
      const parsedPauses: Array<{ s: number; e: number }> = [];
      pausas.forEach((p, idx) => {
        const ps = parseTimeToMinutes(p.start);
        const pe = parseTimeToMinutes(p.end);
        if (ps < 0 || pe < 0 || pe <= ps) {
          errors.push(`${ownerLabel} (${wd.full}): na pausa ${idx + 1}, o fim deve ser maior que o início.`);
        } else if (ps < openMin || pe > closeMin) {
          errors.push(`${ownerLabel} (${wd.full}): a pausa ${idx + 1} (${p.start}–${p.end}) precisa estar dentro do expediente (${d.open}–${d.close}).`);
        } else {
          parsedPauses.push({ s: ps, e: pe });
        }
      });
      if (parsedPauses.length === 2) {
        const [a, b] = parsedPauses;
        if (a.s < b.e && a.e > b.s) {
          errors.push(`${ownerLabel} (${wd.full}): as duas pausas não podem se sobrepor.`);
        }
      }
    }
  };

  validateWeekly(agenda.horarioSemana, 'Horário da casa');

  for (const prof of agenda.profissionais) {
    if (prof.usaHorarioCasa === false && prof.horarioSemana) {
      validateWeekly(prof.horarioSemana, `Profissional ${prof.nome}`);
    }
  }

  for (const ex of agenda.datasEspeciais || []) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(ex.dateStr)) {
      errors.push('Uma data especial está com formato inválido.');
      continue;
    }
    if (ex.tipo === 'horario_reduzido') {
      const o = parseTimeToMinutes(ex.open || '');
      const c = parseTimeToMinutes(ex.close || '');
      if (o < 0 || c < 0 || c <= o) {
        errors.push(`Exceção em ${formatDateBrShort(ex.dateStr)}: hora de fechar deve ser maior que a de abrir.`);
      } else {
        (ex.pausas || []).forEach((p, idx) => {
          const ps = parseTimeToMinutes(p.start);
          const pe = parseTimeToMinutes(p.end);
          if (ps < 0 || pe < 0 || pe <= ps || ps < o || pe > c) {
            errors.push(`Exceção em ${formatDateBrShort(ex.dateStr)}: pausa ${idx + 1} fora do expediente reduzido.`);
          }
        });
      }
    }
  }

  return errors;
}

export interface AffectedBookingConflict {
  booking: AgendaBooking;
  reason: string;
}

export function checkBookingAgainstSchedule(
  booking: AgendaBooking,
  candidateAgenda: AgendaDoc
): string | null {
  const eff = resolveEffectiveScheduleForProfOnDate(
    candidateAgenda,
    booking.dataStr,
    booking.profissionalId
  );
  if (!eff.isOpen) {
    return eff.reason || 'Dia ou profissional fechado no novo horário';
  }
  const startMin = parseTimeToMinutes(booking.horaInicio);
  const endMin = startMin + (booking.duracaoMin || 30);
  if (startMin < eff.openMin || endMin > eff.closeMin) {
    return `Horário (${booking.horaInicio}) fora do novo expediente (${eff.open} às ${eff.close})`;
  }
  for (const pause of eff.pausas) {
    const ps = parseTimeToMinutes(pause.start);
    const pe = parseTimeToMinutes(pause.end);
    if (ps >= 0 && pe > ps && startMin < pe && endMin > ps) {
      return `Coincide com pausa (${pause.start} às ${pause.end})`;
    }
  }
  return null;
}

/**
 * Identifica todas as reservas futuras confirmadas afetadas por mudanças de horário ou exceções.
 */
export function findBookingsAffectedByScheduleChange(
  candidateAgenda: AgendaDoc,
  bookings: AgendaBooking[],
  now: Date = new Date()
): AffectedBookingConflict[] {
  const spNow = getSaoPauloNowParts(now);
  const conflicts: AffectedBookingConflict[] = [];

  for (const b of bookings) {
    if (b.status !== 'confirmado') continue;
    if (b.dataStr < spNow.dateStr || b.dataHoraMs < spNow.epochMs) continue;
    const reason = checkBookingAgainstSchedule(b, candidateAgenda);
    if (reason) {
      conflicts.push({ booking: b, reason });
    }
  }
  return conflicts.sort((a, b) => a.booking.dataHoraMs - b.booking.dataHoraMs);
}

const WEEKDAY_PREVIEW_NAME: Record<number, string> = {
  0: 'Domingo',
  1: 'Segunda',
  2: 'Terça',
  3: 'Quarta',
  4: 'Quinta',
  5: 'Sexta',
  6: 'Sábado',
};

export function getNextDateForWeekday(weekday: number, now: Date = new Date()): string {
  const sp = getSaoPauloNowParts(now);
  for (let i = 0; i < 7; i += 1) {
    const candidate = addDaysToDateStr(sp.dateStr, i);
    if (getWeekdayFromDateStr(candidate) === weekday) return candidate;
  }
  return sp.dateStr;
}

/**
 * Gera a prévia em texto humano do dia, ex.:
 * "Quarta, 24: abre 9h, pausa 12h às 13h, fecha 19h = 9 horas de atendimento"
 */
export function formatDaySchedulePreview(
  weekday: number,
  schedule: WeekdaySchedule,
  legacyAlmoco?: LunchBreakConfig,
  dateStrOverride?: string
): string {
  const dateStr = dateStrOverride || getNextDateForWeekday(weekday);
  const dayNum = Number(dateStr.slice(8, 10));
  const dayLabel = `${WEEKDAY_PREVIEW_NAME[weekday] || 'Dia'}, ${dayNum}`;

  if (!schedule.enabled) {
    return `${dayLabel}: fechado`;
  }

  const openMin = parseTimeToMinutes(schedule.open);
  const closeMin = parseTimeToMinutes(schedule.close);
  if (openMin < 0 || closeMin <= openMin) {
    return `${dayLabel}: defina abertura e fechamento válidos`;
  }

  const pausas = getEffectiveDayPauses(schedule, legacyAlmoco);
  let totalPauseMin = 0;
  const pauseTexts: string[] = [];

  for (const p of pausas) {
    const ps = parseTimeToMinutes(p.start);
    const pe = parseTimeToMinutes(p.end);
    if (ps >= openMin && pe > ps && pe <= closeMin) {
      totalPauseMin += pe - ps;
      pauseTexts.push(`pausa ${formatHourShortPt(p.start)} às ${formatHourShortPt(p.end)}`);
    }
  }

  const netMin = Math.max(0, closeMin - openMin - totalPauseMin);
  const netHours = Math.floor(netMin / 60);
  const netRem = netMin % 60;
  const durationLabel =
    netRem === 0
      ? `${netHours} ${netHours === 1 ? 'hora' : 'horas'} de atendimento`
      : `${netHours}h${String(netRem).padStart(2, '0')} de atendimento`;

  const middle = pauseTexts.length > 0 ? `, ${pauseTexts.join(', ')}` : '';
  return `${dayLabel}: abre ${formatHourShortPt(schedule.open)}${middle}, fecha ${formatHourShortPt(schedule.close)} = ${durationLabel}`;
}

/**
 * Verifica se o cliente ainda está dentro do prazo permitido para cancelar ou remarcar.
 */
export function canCustomerCancelBooking(
  bookingDataHoraMs: number,
  cancelamentoPrazoMin: number,
  nowMs: number = Date.now()
): boolean {
  const deadlineMs = bookingDataHoraMs - Math.max(0, cancelamentoPrazoMin) * 60000;
  return nowMs < deadlineMs;
}
