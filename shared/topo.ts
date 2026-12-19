/**
 * /shared/topo.ts
 * Gerador compartilhado do fundo topográfico obrigatório:
 * viewBox 1000x2000, exatamente 6 linhas com 1 ondulação larga (comprimento 1400, amplitude 350),
 * espaçamento vertical de 320, 5 faixas intermediárias de degradê (0 -> 0.14 -> 0),
 * inclinação rotate(-10 500 1000) e máscara radial suave nas bordas.
 */

export const TOPO_BAND_PATHS: string[] = [0, 1, 2, 3, 4].map((i) => {
  const y1 = 400 + i * 320;
  const y2 = 400 + (i + 1) * 320;
  return (
    `M -200 ${y1} C 150 ${y1 - 350}, 550 ${y1 - 350}, 600 ${y1} S 1050 ${y1 + 350}, 1200 ${y1} ` +
    `L 1200 ${y2} C 1050 ${y2 + 350}, 750 ${y2 + 350}, 600 ${y2} S 150 ${y2 - 350}, -200 ${y2} Z`
  );
});

export const TOPO_LINE_PATHS: string[] = [0, 1, 2, 3, 4, 5].map((i) => {
  const y = 400 + i * 320;
  return `M -200 ${y} C 150 ${y - 350}, 550 ${y - 350}, 600 ${y} S 1050 ${y + 350}, 1200 ${y}`;
});

function escapeAttr(val: string): string {
  return val.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function renderTopoBackgroundHtml(accent: string, _bgOrLight?: string | boolean): string {
  const safeAccent = escapeAttr(accent || '#d4af37');
  const isLight = _bgOrLight === true;
  const lineOpacity = isLight ? '0.14' : '0.25';
  const bandOpacity = isLight ? '0.10' : '0.14';

  const bands = TOPO_BAND_PATHS.map((d) => `<path d="${d}" fill="url(#topoGlow)"/>`).join('');
  const lines = TOPO_LINE_PATHS.map(
    (d) => `<path d="${d}" stroke="${safeAccent}" stroke-width="1.5" fill="none" stroke-linecap="round" opacity="${lineOpacity}"/>`
  ).join('');

  return (
    `<svg class="mf-topo-bg" viewBox="0 0 1000 2000" preserveAspectRatio="xMidYMid slice" aria-hidden="true" ` +
    `style="position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;">` +
    `<defs>` +
    `<linearGradient id="topoGlow" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0%" stop-color="${safeAccent}" stop-opacity="0"/>` +
    `<stop offset="50%" stop-color="${safeAccent}" stop-opacity="${bandOpacity}"/>` +
    `<stop offset="100%" stop-color="${safeAccent}" stop-opacity="0"/>` +
    `</linearGradient>` +
    `<radialGradient id="topoFade" cx="50%" cy="50%" r="70%">` +
    `<stop offset="55%" stop-color="#fff" stop-opacity="1"/>` +
    `<stop offset="100%" stop-color="#fff" stop-opacity="0"/>` +
    `</radialGradient>` +
    `<mask id="topoMask"><rect width="1000" height="2000" fill="url(#topoFade)"/></mask>` +
    `</defs>` +
    `<g mask="url(#topoMask)" transform="rotate(-10 500 1000)">${bands}${lines}</g>` +
    `</svg>`
  );
}
