/**
 * /client/components/TopoBackground.tsx
 * Fundo topográfico fixo obrigatório (1000x2000, 6 curvas longas com 1 ondulação completa,
 * 5 faixas de degradê 0 -> 0.14 -> 0 entre as linhas, máscara radial e rotação -10°).
 */
import { useId } from 'react';
import { TOPO_BAND_PATHS, TOPO_LINE_PATHS } from '../../shared/topo.ts';

interface TopoBackgroundProps {
  accent: string;
  bg?: string;
  isLight?: boolean;
}

export function TopoBackground({ accent, bg, isLight = false }: TopoBackgroundProps) {
  const rawId = useId().replace(/:/g, '');
  const glowId = `topoGlow-${rawId}`;
  const fadeId = `topoFade-${rawId}`;
  const maskId = `topoMask-${rawId}`;
  const bandPeakOpacity = isLight ? '0.10' : '0.14';
  const lineOpacity = isLight ? '0.14' : '0.25';

  return (
    <svg
      viewBox="0 0 1000 2000"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      data-bg={bg}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        pointerEvents: 'none',
      }}
    >
      <defs>
        <linearGradient id={glowId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={accent} stopOpacity="0" />
          <stop offset="50%" stopColor={accent} stopOpacity={bandPeakOpacity} />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </linearGradient>
        <radialGradient id={fadeId} cx="50%" cy="50%" r="70%">
          <stop offset="55%" stopColor="#fff" stopOpacity="1" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id={maskId}>
          <rect width="1000" height="2000" fill={`url(#${fadeId})`} />
        </mask>
      </defs>
      <g mask={`url(#${maskId})`} transform="rotate(-10 500 1000)">
        {TOPO_BAND_PATHS.map((d, i) => (
          <path key={`g${i}`} d={d} fill={`url(#${glowId})`} />
        ))}
        {TOPO_LINE_PATHS.map((d, i) => (
          <path
            key={`l${i}`}
            d={d}
            stroke={accent}
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
            opacity={lineOpacity}
          />
        ))}
      </g>
    </svg>
  );
}
