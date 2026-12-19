/**
 * /shared/agendamentoIcons.tsx
 * Ícones autorais de linha (stroke 1.5px, 24px) e doodles sutis em baixa opacidade
 * exclusivos do módulo de Agendamentos (tesoura, navalha, espelho, pente, folha, estetoscópio, haltere).
 */
import type { AgendaIconKey, AgendaVisualModel } from './agendamentoModels.ts';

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

export function AgendaCornerDoodles({
  visualModel,
  accentHex,
  isLight,
}: {
  visualModel: AgendaVisualModel;
  accentHex: string;
  isLight: boolean;
}) {
  const iconsByModel: Record<AgendaVisualModel, [AgendaIconKey, AgendaIconKey]> = {
    barbearia: ['navalha', 'tesoura'],
    atelier: ['espelho', 'folha'],
    clinica: ['estetoscopio', 'folha'],
    pulso: ['haltere', 'folha'],
    neutro: ['espelho', 'tesoura'],
  };

  const [leftIcon, rightIcon] = iconsByModel[visualModel] || iconsByModel.neutro;
  const opacity = isLight ? 0.1 : 0.15;

  return (
    <div className="pointer-events-none select-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute -left-2 top-8 -rotate-12">
        <AgendaThemeIcon icon={leftIcon} size={64} color={accentHex} opacity={opacity} />
      </div>
      <div className="absolute right-4 bottom-6 rotate-12">
        <AgendaThemeIcon icon={rightIcon} size={72} color={accentHex} opacity={opacity} />
      </div>
    </div>
  );
}
