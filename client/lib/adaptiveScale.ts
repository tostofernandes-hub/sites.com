/**
 * /client/lib/adaptiveScale.ts
 * Implementação no cliente da Regra de Escala Adaptativa obrigatória:
 * - 1 a 10 itens na categoria: Cards Grandes (imagem 96x96px, fonte do nome 20px)
 * - 11 a 30 itens na categoria: Cards Médios (imagem 72x72px, fonte do nome 18px)
 * - Mais de 30 itens na categoria: Cards Compactos (imagem 56x56px, fonte do nome 16px, descrição truncada)
 */

export interface AdaptiveScaleInfo {
  tier: 'large' | 'medium' | 'compact';
  label: string;
  ruleSummary: string;
  imageSizePx: number;
  titleFontPx: number;
  truncateDescription: boolean;
}

export function getAdaptiveScale(itemCount: number): AdaptiveScaleInfo {
  if (itemCount <= 10) {
    return {
      tier: 'large',
      label: 'Escala Grande',
      ruleSummary: '1 a 10 itens · Imagem 96×96px · Título 20px',
      imageSizePx: 96,
      titleFontPx: 20,
      truncateDescription: false,
    };
  }
  if (itemCount <= 30) {
    return {
      tier: 'medium',
      label: 'Escala Média',
      ruleSummary: '11 a 30 itens · Imagem 72×72px · Título 18px',
      imageSizePx: 72,
      titleFontPx: 18,
      truncateDescription: false,
    };
  }
  return {
    tier: 'compact',
    label: 'Escala Compacta',
    ruleSummary: '> 30 itens · Imagem 56×56px · Título 16px · Descrição truncada',
    imageSizePx: 56,
    titleFontPx: 16,
    truncateDescription: true,
  };
}

export function formatDescriptionForScale(description: string, truncate: boolean): string {
  const clean = (description || '').trim();
  if (!truncate || clean.length <= 72) return clean;
  return `${clean.slice(0, 69).trimEnd()}...`;
}

export function formatBRL(value: number): string {
  return `R$ ${Number(value || 0).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
