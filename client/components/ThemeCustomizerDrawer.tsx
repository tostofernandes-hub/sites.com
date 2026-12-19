/**
 * /client/components/ThemeCustomizerDrawer.tsx
 * Painel "Cores do site" deslizando de baixo (altura 70% da tela, vidro):
 * - 4 seletores (Fundo, Cards, Texto, Destaque) com amostra 44x44px e código hexadecimal
 * - 4 paletas prontas exclusivas do tipo de site
 * - Alerta de contraste (< 4.5:1) com botão "Corrigir automaticamente"
 * - Botão "Voltar ao padrão do modelo"
 * - Prévia ao vivo usando variáveis CSS (--bg, --card, --text, --accent)
 */
import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Check, Palette, RotateCcw, Sparkles, X } from 'lucide-react';
import type { SiteThemeOverrides, StoreType, ThemeModel } from '../types.ts';
import {
  autoFixThemeContrast,
  buildDynamicCardPattern,
  deriveMutedColor,
  diffThemeOverrides,
  ensureReadableText,
  evaluateThemeContrast,
  getReadableOnColor,
  hexToRgba,
  isLightColor,
  normalizeHex,
  THEME_PRESETS_BY_STORE_TYPE,
  type ThemeColorSet,
  type ThemePreset,
} from '../../shared/themeColors.ts';
import { TOPO_LINE_PATHS } from '../../shared/topo.ts';

interface ThemeCustomizerDrawerProps {
  isOpen: boolean;
  storeType: StoreType;
  themeModel: ThemeModel;
  siteName?: string;
  defaultColors: ThemeColorSet;
  initialOverrides?: SiteThemeOverrides;
  customPresets?: ThemePreset[];
  previewActionLabel?: string;
  previewItemTitle?: string;
  saving?: boolean;
  onDraftChange?: (overrides: SiteThemeOverrides | undefined) => void;
  onSave: (overrides: SiteThemeOverrides | undefined) => Promise<void> | void;
  onClose: () => void;
}

type ColorFieldKey = keyof ThemeColorSet;

const FIELD_META: Array<{ key: ColorFieldKey; label: string; hint: string }> = [
  { key: 'bg', label: 'Fundo', hint: 'Fundo da página e vidro do topo' },
  { key: 'card', label: 'Cards', hint: 'Superfície dos itens e modais' },
  { key: 'text', label: 'Texto', hint: 'Títulos e textos principais' },
  { key: 'accent', label: 'Destaque', hint: 'Botões, ondas, doodles e ícones' },
];

export function ThemeCustomizerDrawer({
  isOpen,
  storeType,
  themeModel,
  siteName,
  defaultColors,
  initialOverrides,
  customPresets,
  previewActionLabel,
  previewItemTitle,
  saving = false,
  onDraftChange,
  onSave,
  onClose,
}: ThemeCustomizerDrawerProps) {
  const buildMergedColors = (overrides?: SiteThemeOverrides): ThemeColorSet => ({
    bg: normalizeHex(overrides?.bg) || normalizeHex(defaultColors.bg) || '#0f0f11',
    card: normalizeHex(overrides?.card) || normalizeHex(defaultColors.card) || '#18181d',
    text: normalizeHex(overrides?.text) || normalizeHex(defaultColors.text) || '#f5f5f4',
    accent: normalizeHex(overrides?.accent) || normalizeHex(defaultColors.accent) || '#d4af37',
  });

  const [draftColors, setDraftColors] = useState<ThemeColorSet>(() => buildMergedColors(initialOverrides));
  const [hexInputs, setHexInputs] = useState<ThemeColorSet>(() => buildMergedColors(initialOverrides));
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const merged = buildMergedColors(initialOverrides);
    setDraftColors(merged);
    setHexInputs(merged);
    setSaveError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialOverrides?.bg, initialOverrides?.card, initialOverrides?.text, initialOverrides?.accent, defaultColors.bg, defaultColors.card, defaultColors.text, defaultColors.accent]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onDraftChange?.(initialOverrides);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, initialOverrides, onClose, onDraftChange]);

  const presets = customPresets || THEME_PRESETS_BY_STORE_TYPE[storeType] || THEME_PRESETS_BY_STORE_TYPE.food;
  const contrast = useMemo(() => evaluateThemeContrast(draftColors), [draftColors]);
  const currentOverrides = useMemo(
    () => diffThemeOverrides(draftColors, defaultColors),
    [draftColors, defaultColors]
  );

  const previewIsLight = isLightColor(draftColors.bg);
  const previewCardIsLight = isLightColor(draftColors.card);
  const previewAccentText = getReadableOnColor(draftColors.accent);
  const previewSafeAccentOnCard = ensureReadableText(draftColors.accent, draftColors.card, 4.5);
  const previewMuted = deriveMutedColor(draftColors.text, draftColors.bg, draftColors.card);
  const previewPattern = useMemo(
    () => buildDynamicCardPattern(storeType, themeModel, draftColors.accent, previewIsLight),
    [storeType, themeModel, draftColors.accent, previewIsLight]
  );

  if (!isOpen) return null;

  function applyColorSet(next: ThemeColorSet) {
    setDraftColors(next);
    setHexInputs(next);
    setSaveError(null);
    onDraftChange?.(diffThemeOverrides(next, defaultColors));
  }

  function handleSwatchChange(key: ColorFieldKey, val: string) {
    const norm = normalizeHex(val);
    if (!norm) return;
    const next = { ...draftColors, [key]: norm };
    applyColorSet(next);
  }

  function handleHexInputChange(key: ColorFieldKey, rawVal: string) {
    const cleaned = rawVal.startsWith('#') ? rawVal : `#${rawVal}`;
    setHexInputs((prev) => ({ ...prev, [key]: cleaned.slice(0, 7) }));
    const norm = normalizeHex(cleaned);
    if (norm) {
      const next = { ...draftColors, [key]: norm };
      setDraftColors(next);
      setSaveError(null);
      onDraftChange?.(diffThemeOverrides(next, defaultColors));
    }
  }

  function handleHexBlur(key: ColorFieldKey) {
    setHexInputs((prev) => ({ ...prev, [key]: draftColors[key] }));
  }

  function handleResetToDefault() {
    const reset = buildMergedColors(undefined);
    setDraftColors(reset);
    setHexInputs(reset);
    setSaveError(null);
    onDraftChange?.(undefined);
  }

  function handleAutoFix() {
    const fixed = autoFixThemeContrast(draftColors);
    applyColorSet(fixed);
  }

  async function handleConfirmSave() {
    setSaveError(null);
    try {
      await onSave(currentOverrides);
      onClose();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Erro ao salvar as cores do site.');
    }
  }

  function handleCancel() {
    onDraftChange?.(initialOverrides);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/50 backdrop-blur-[2px] flex items-end justify-center transition-opacity"
      onClick={handleCancel}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Personalizar cores do site"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl rounded-t-2xl border-t border-x border-white/60 shadow-2xl flex flex-col overflow-hidden animate-[slideUp_180ms_ease-out]"
        style={{
          height: '70vh',
          maxHeight: '70vh',
          backgroundColor: 'rgba(255, 255, 255, 0.88)',
          backdropFilter: 'blur(22px)',
          WebkitBackdropFilter: 'blur(22px)',
        }}
      >
        {/* Cabeçalho fixo do painel */}
        <header className="px-4 sm:px-6 py-3.5 border-b border-slate-200/80 flex items-center justify-between gap-3 shrink-0 bg-white/60">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
              <Palette className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                Cores do site{siteName ? ` · ${siteName}` : ''}
              </h2>
              <p className="text-xs text-slate-600 truncate">
                Personalize fundo, cards, texto e destaque com prévia ao vivo.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleResetToDefault}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white/80 hover:bg-white text-xs font-semibold text-slate-700 cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Voltar ao padrão do modelo</span>
              <span className="sm:hidden">Padrão</span>
            </button>
            <button
              type="button"
              onClick={handleCancel}
              aria-label="Fechar seletor de cores"
              className="p-2 rounded-lg border border-slate-200 bg-white/80 hover:bg-white text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Corpo rolável */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-5">
          {/* Alerta de contraste mínimo 4.5:1 */}
          {!contrast.isValid ? (
            <div className="p-3.5 rounded-xl bg-amber-50/95 border border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 text-xs text-amber-950">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">
                    Contraste abaixo do mínimo 4.5:1 (atual: {contrast.minRatio.toFixed(2)}:1)
                  </div>
                  <div className="text-amber-800 mt-0.5">
                    Texto sobre fundo: {contrast.textOnBg.toFixed(2)}:1 · Texto sobre cards: {contrast.textOnCard.toFixed(2)}:1. Ajuste as cores para manter boa leitura.
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleAutoFix}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Corrigir automaticamente</span>
              </button>
            </div>
          ) : (
            <div className="px-3.5 py-2 rounded-xl bg-emerald-50/90 border border-emerald-200 flex items-center justify-between gap-2 text-xs text-emerald-900">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                Contraste aprovado ({contrast.minRatio.toFixed(2)}:1 · mínimo 4.5:1)
              </span>
              <span className="text-[11px] font-mono tabular-nums text-emerald-700">
                {currentOverrides ? `${Object.keys(currentOverrides).length} cor(es) personalizada(s)` : 'Padrão do modelo'}
              </span>
            </div>
          )}

          {/* Grid principal: Seletores + Paletas vs Prévia ao vivo */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 space-y-5">
              {/* 4 Seletores com amostras de 44x44px e código hexadecimal */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2.5">
                  Cores individuais
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {FIELD_META.map((field) => {
                    const currentHex = draftColors[field.key];
                    const inputHex = hexInputs[field.key];
                    return (
                      <div
                        key={field.key}
                        className="p-3 rounded-xl bg-white/85 border border-slate-200/90 flex items-center gap-3 shadow-xs"
                      >
                        <label
                          className="relative shrink-0 rounded-xl overflow-hidden border border-slate-300 shadow-xs cursor-pointer block"
                          style={{ width: '44px', height: '44px', backgroundColor: currentHex }}
                          title={`Escolher cor de ${field.label}`}
                        >
                          <input
                            type="color"
                            aria-label={`Seletor de cor: ${field.label}`}
                            value={currentHex}
                            onChange={(e) => handleSwatchChange(field.key, e.target.value)}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          />
                        </label>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-900">{field.label}</span>
                            <input
                              type="text"
                              aria-label={`Código hexadecimal de ${field.label}`}
                              value={inputHex}
                              maxLength={7}
                              onChange={(e) => handleHexInputChange(field.key, e.target.value)}
                              onBlur={() => handleHexBlur(field.key)}
                              className="w-[82px] px-2 py-1 rounded-md border border-slate-200 bg-slate-50 text-xs font-mono tabular-nums text-slate-900 uppercase text-center outline-none focus:border-slate-900"
                            />
                          </div>
                          <p className="text-[11px] text-slate-500 truncate mt-1">{field.hint}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 4 Paletas prontas do próprio tipo de site */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2.5">
                  Paletas prontas para este modelo
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {presets.map((preset) => {
                    const isActive =
                      normalizeHex(preset.colors.bg) === draftColors.bg &&
                      normalizeHex(preset.colors.card) === draftColors.card &&
                      normalizeHex(preset.colors.text) === draftColors.text &&
                      normalizeHex(preset.colors.accent) === draftColors.accent;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyColorSet({ ...preset.colors })}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          isActive
                            ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                            : 'bg-white/85 text-slate-800 border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        <div className="flex items-center gap-1 mb-2">
                          <span
                            className="w-4 h-4 rounded-full border border-black/15"
                            style={{ backgroundColor: preset.colors.bg }}
                          />
                          <span
                            className="w-4 h-4 rounded-full border border-black/15"
                            style={{ backgroundColor: preset.colors.card }}
                          />
                          <span
                            className="w-4 h-4 rounded-full border border-black/15"
                            style={{ backgroundColor: preset.colors.text }}
                          />
                          <span
                            className="w-4 h-4 rounded-full border border-black/15"
                            style={{ backgroundColor: preset.colors.accent }}
                          />
                        </div>
                        <div className="text-[11px] font-bold leading-tight truncate">{preset.name}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Prévia ao vivo usando variáveis CSS --bg, --card, --text, --accent */}
            <div className="lg:col-span-5 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Prévia ao vivo
              </h3>
              <div
                className="relative rounded-2xl overflow-hidden border border-slate-300/80 shadow-md"
                style={{
                  ['--bg' as string]: draftColors.bg,
                  ['--card' as string]: draftColors.card,
                  ['--text' as string]: draftColors.text,
                  ['--accent' as string]: draftColors.accent,
                  backgroundColor: 'var(--bg)',
                  color: 'var(--text)',
                }}
              >
                {/* Ondas topográficas ao vivo */}
                <svg
                  viewBox="0 0 1000 2000"
                  preserveAspectRatio="xMidYMid slice"
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                >
                  <g transform="rotate(-10 500 1000)">
                    {TOPO_LINE_PATHS.slice(0, 4).map((d, i) => (
                      <path
                        key={i}
                        d={d}
                        stroke="var(--accent)"
                        strokeWidth="3"
                        fill="none"
                        opacity={previewIsLight ? 0.16 : 0.28}
                      />
                    ))}
                  </g>
                </svg>

                {/* Sticky Header simulado */}
                <div
                  className="relative z-10 px-3.5 py-2.5 flex items-center justify-between gap-2"
                  style={{
                    backgroundColor: previewIsLight
                      ? hexToRgba(draftColors.bg, 0.7)
                      : hexToRgba(draftColors.bg, 0.78),
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    borderBottom: `1px solid ${hexToRgba(draftColors.accent, 0.28)}`,
                  }}
                >
                  <span
                    className="text-sm font-bold truncate"
                    style={{
                      color: previewIsLight ? 'var(--text)' : 'var(--accent)',
                    }}
                  >
                    {siteName || 'Meu Site'}
                  </span>
                  <span
                    className="px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: previewAccentText,
                      boxShadow: previewIsLight
                        ? `0 6px 18px ${hexToRgba(draftColors.accent, 0.18)}`
                        : `0 0 14px ${hexToRgba(draftColors.accent, 0.4)}`,
                    }}
                  >
                    {previewActionLabel || (storeType === 'food' ? 'Comanda (2)' : 'Carrinho (2)')}
                  </span>
                </div>

                {/* Conteúdo + Card ao vivo */}
                <div className="relative z-10 p-3.5 space-y-3">
                  <div className="flex items-center gap-2">
                    <span
                      className="px-2.5 py-1 rounded-full text-[11px] font-bold"
                      style={{
                        backgroundColor: 'var(--accent)',
                        color: previewAccentText,
                      }}
                    >
                      Destaques
                    </span>
                    <span
                      className="px-2.5 py-1 rounded-full text-[11px] font-semibold"
                      style={{
                        backgroundColor: previewIsLight
                          ? hexToRgba(draftColors.text, 0.06)
                          : 'rgba(255,255,255,0.06)',
                        color: previewMuted,
                      }}
                    >
                      Todos
                    </span>
                  </div>

                  {/* Card de amostra com padrão SVG + sombra suave no tema claro */}
                  <div
                    className="relative rounded-xl p-3.5 space-y-2.5 overflow-hidden"
                    style={{
                      backgroundColor: 'var(--card)',
                      backgroundImage: previewPattern,
                      backgroundRepeat: 'repeat',
                      border: `1px solid ${hexToRgba(draftColors.accent, previewCardIsLight ? 0.28 : 0.38)}`,
                      boxShadow: previewIsLight
                        ? `0 8px 24px ${hexToRgba(draftColors.accent, 0.18)}`
                        : `0 6px 20px rgba(0,0,0,0.36), 0 0 14px ${hexToRgba(draftColors.accent, 0.2)}`,
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-sm font-bold truncate" style={{ color: 'var(--text)' }}>
                          {previewItemTitle || (storeType === 'food' ? 'Combinado Especial da Casa' : 'Item em Destaque')}
                        </div>
                        <div className="text-[11px] mt-0.5 line-clamp-2" style={{ color: previewMuted }}>
                          Exemplo ao vivo de contraste, padrão de fundo, sombra e cor de destaque.
                        </div>
                      </div>
                      {/* Doodle de amostra */}
                      <svg
                        width="28"
                        height="28"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="var(--accent)"
                        strokeWidth="1.5"
                        opacity={previewIsLight ? 0.16 : 0.45}
                        className="shrink-0"
                        aria-hidden="true"
                      >
                        <path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2Z" />
                      </svg>
                    </div>

                    <div
                      className="pt-2 flex items-center justify-between gap-2"
                      style={{ borderTop: `1px solid ${hexToRgba(draftColors.accent, 0.22)}` }}
                    >
                      <span
                        className="text-sm font-bold tabular-nums"
                        style={{ color: previewSafeAccentOnCard }}
                      >
                        R$ 89,90
                      </span>
                      <span
                        className="px-3 py-1.5 rounded-lg text-[11px] font-bold"
                        style={{
                          backgroundColor: 'var(--accent)',
                          color: previewAccentText,
                          boxShadow: previewIsLight
                            ? `0 6px 18px ${hexToRgba(draftColors.accent, 0.18)}`
                            : `0 0 14px ${hexToRgba(draftColors.accent, 0.35)}`,
                        }}
                      >
                        {previewActionLabel || (storeType === 'food' ? 'Pedir / Adicionar' : 'Adicionar ao carrinho')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {saveError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
              {saveError}
            </div>
          )}
        </div>

        {/* Rodapé fixo */}
        <footer className="px-4 sm:px-6 py-3 border-t border-slate-200/80 bg-white/75 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={handleResetToDefault}
            disabled={saving}
            className="sm:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Voltar ao padrão do modelo</span>
          </button>
          <span className="hidden sm:inline text-xs text-slate-500">
            Somente as cores modificadas são salvas em <code className="font-mono">site.theme</code>.
          </span>
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={handleCancel}
              disabled={saving}
              className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => void handleConfirmSave()}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{saving ? 'Salvando...' : 'Salvar cores'}</span>
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}
