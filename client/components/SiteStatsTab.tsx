/**
 * /client/components/SiteStatsTab.tsx
 * Aba reutilizável "Estatísticas" dentro do editor de cada site (cardápios, lojas e agendamentos).
 * - Cartões no topo (altura 88px): Visitas hoje, 7 dias, 30 dias e Agendamentos / Cliques no carrinho.
 * - Gráfico de barras SVG simples dos últimos 30 dias (altura 200px, sem bibliotecas externas).
 * - Lista "Mais vistos" com os 10 itens mais abertos no período.
 * - Seletor de período (7 dias / 30 dias) com cache de 5 min e estado vazio "Ainda sem visitas".
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart3, Eye, MessageCircle, RefreshCw, ShoppingBag, CalendarCheck } from 'lucide-react';
import { ensureReadableText, getReadableOnColor, hexToRgba, isLightColor } from '../../shared/themeColors.ts';
import { parseReadableFirestoreError } from '../lib/firebase.ts';
import { getSiteStatsForPeriod, type SiteStatsSummary } from '../lib/siteAnalytics.ts';

interface SiteStatsTabProps {
  slug: string;
  mode: 'menu' | 'agenda';
  /** Define se o site já foi publicado (evita erro de permissão em rascunhos sem documento público) */
  isPublished?: boolean;
  /** Mapa de itemId -> nome legível para exibir no ranking "Mais vistos" */
  itemNamesById?: Record<string, string>;
  /** Cores opcionais do tema do site */
  accentColor?: string;
  bgColor?: string;
  cardColor?: string;
  textColor?: string;
  /** Se verdadeiro, trata o site como loja com carrinho (senão cardápio) */
  isStore?: boolean;
}

function formatDayShort(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}`;
}

export function SiteStatsTab({
  slug,
  mode,
  isPublished = true,
  itemNamesById = {},
  accentColor = '#0f172a',
  bgColor = '#f8fafc',
  cardColor = '#ffffff',
  textColor = '#0f172a',
  isStore = false,
}: SiteStatsTabProps) {
  const [period, setPeriod] = useState<7 | 30>(30);
  const [stats, setStats] = useState<SiteStatsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [hoveredDay, setHoveredDay] = useState<{ dateStr: string; visitas: number } | null>(null);

  const isLightBg = isLightColor(bgColor);
  const isLightCard = isLightColor(cardColor);
  const safeText = ensureReadableText(textColor, cardColor, 4.5, bgColor);
  const safeMuted = hexToRgba(safeText, 0.65);
  const safeAccentText = ensureReadableText(accentColor, cardColor, 4.5);
  const onAccent = getReadableOnColor(accentColor);
  const borderColor = isLightCard ? hexToRgba(safeText, 0.12) : hexToRgba('#ffffff', 0.14);
  const barInactiveColor = isLightCard ? hexToRgba(safeText, 0.18) : hexToRgba('#ffffff', 0.22);

  const loadStats = useCallback(
    async (selectedPeriod: 7 | 30, forceRefresh = false) => {
      if (!slug || !isPublished) {
        setStats(null);
        setErrorMsg(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      setErrorMsg(null);
      try {
        const result = await getSiteStatsForPeriod(slug, selectedPeriod, forceRefresh);
        setStats(result);
      } catch (err) {
        setErrorMsg(
          parseReadableFirestoreError(
            err,
            'Não foi possível carregar as estatísticas agora. Tente novamente.'
          )
        );
      } finally {
        setLoading(false);
      }
    },
    [slug, isPublished]
  );

  useEffect(() => {
    void loadStats(period, false);
  }, [period, loadStats]);

  const maxBarValue = useMemo(() => {
    if (!stats) return 1;
    let max = 0;
    for (const d of stats.dailySeries) {
      if (d.visitas > max) max = d.visitas;
    }
    return Math.max(1, max);
  }, [stats]);

  const actionCard = useMemo(() => {
    if (!stats) return null;
    if (mode === 'agenda') {
      return {
        label: 'Agendamentos',
        value: stats.totalAgendamentos,
        sub: stats.totalAgendar > 0 ? `${stats.totalAgendar} cliques em Agendar` : undefined,
        Icon: CalendarCheck,
      };
    }
    if (isStore || stats.totalCarrinho > 0) {
      return {
        label: 'Cliques no carrinho',
        value: stats.totalCarrinho,
        sub: stats.totalWhatsapp > 0 ? `${stats.totalWhatsapp} cliques no WhatsApp` : undefined,
        Icon: ShoppingBag,
      };
    }
    if (stats.totalWhatsapp > 0) {
      return {
        label: 'Cliques no WhatsApp',
        value: stats.totalWhatsapp,
        sub: undefined,
        Icon: MessageCircle,
      };
    }
    return {
      label: 'Cliques no carrinho',
      value: stats.totalCarrinho,
      sub: undefined,
      Icon: ShoppingBag,
    };
  }, [stats, mode, isStore]);

  const chartDays = stats?.dailySeries || [];
  const chartWidth = 600;
  const chartHeight = 160;
  const slotWidth = chartDays.length > 0 ? chartWidth / chartDays.length : chartWidth;
  const barWidth = Math.max(4, Math.min(24, slotWidth * 0.68));

  return (
    <div className="space-y-5">
      {/* Cabeçalho com seletor de período */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2" style={{ color: ensureReadableText(textColor, bgColor, 4.5) }}>
            <BarChart3 className="w-5 h-5" style={{ color: accentColor }} />
            <span>Estatísticas do site</span>
          </h2>
          <p className="text-xs mt-0.5" style={{ color: hexToRgba(ensureReadableText(textColor, bgColor, 4.5), 0.68) }}>
            Visitas e interações anônimas agrupadas por dia (horário de Brasília).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex rounded-xl p-1"
            style={{
              backgroundColor: cardColor,
              border: `1px solid ${borderColor}`,
            }}
          >
            {([7, 30] as const).map((days) => {
              const active = period === days;
              return (
                <button
                  key={days}
                  type="button"
                  onClick={() => setPeriod(days)}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors"
                  style={{
                    backgroundColor: active ? accentColor : 'transparent',
                    color: active ? onAccent : safeText,
                  }}
                >
                  {days} dias
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={loading || !isPublished}
            onClick={() => void loadStats(period, true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-50"
            style={{
              backgroundColor: cardColor,
              color: safeText,
              border: `1px solid ${borderColor}`,
            }}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Atualizar</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {!isPublished ? (
        <div
          className="rounded-2xl p-10 text-center space-y-2"
          style={{
            backgroundColor: cardColor,
            border: `1px solid ${borderColor}`,
          }}
        >
          <p className="text-base font-bold" style={{ color: safeText }}>
            Ainda sem visitas
          </p>
          <p className="text-xs" style={{ color: safeMuted }}>
            Publique este site para começar a registrar visitas e interações automaticamente.
          </p>
        </div>
      ) : loading && !stats ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-[88px] rounded-xl animate-pulse"
                style={{
                  backgroundColor: isLightBg ? '#e2e8f0' : 'rgba(255,255,255,0.08)',
                }}
              />
            ))}
          </div>
          <div
            className="h-[200px] rounded-2xl animate-pulse"
            style={{
              backgroundColor: isLightBg ? '#e2e8f0' : 'rgba(255,255,255,0.08)',
            }}
          />
        </div>
      ) : !stats || !stats.hasAnyData ? (
        <div
          className="rounded-2xl p-10 text-center space-y-2"
          style={{
            backgroundColor: cardColor,
            border: `1px solid ${borderColor}`,
          }}
        >
          <BarChart3 className="w-8 h-8 mx-auto opacity-50" style={{ color: safeText }} />
          <p className="text-base font-bold" style={{ color: safeText }}>
            Ainda sem visitas
          </p>
          <p className="text-xs max-w-md mx-auto" style={{ color: safeMuted }}>
            Assim que clientes acessarem seu link público, os acessos dos últimos {period} dias aparecerão aqui.
          </p>
        </div>
      ) : (
        <>
          {/* Cartões no topo (altura 88px) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div
              className="h-[88px] rounded-xl px-4 py-3 flex flex-col justify-between"
              style={{ backgroundColor: cardColor, border: `1px solid ${borderColor}` }}
            >
              <span className="text-xs font-medium truncate" style={{ color: safeMuted }}>
                Visitas hoje
              </span>
              <span className="text-2xl font-bold tabular-nums leading-none" style={{ color: safeAccentText }}>
                {stats.visitasHoje}
              </span>
            </div>

            <div
              className="h-[88px] rounded-xl px-4 py-3 flex flex-col justify-between"
              style={{ backgroundColor: cardColor, border: `1px solid ${borderColor}` }}
            >
              <span className="text-xs font-medium truncate" style={{ color: safeMuted }}>
                Últimos 7 dias
              </span>
              <span className="text-2xl font-bold tabular-nums leading-none" style={{ color: safeText }}>
                {stats.visitas7d}
              </span>
            </div>

            <div
              className="h-[88px] rounded-xl px-4 py-3 flex flex-col justify-between"
              style={{ backgroundColor: cardColor, border: `1px solid ${borderColor}` }}
            >
              <span className="text-xs font-medium truncate" style={{ color: safeMuted }}>
                Últimos 30 dias
              </span>
              <span className="text-2xl font-bold tabular-nums leading-none" style={{ color: safeText }}>
                {stats.visitas30d !== null ? stats.visitas30d : '—'}
              </span>
              {stats.visitas30d === null && (
                <button
                  type="button"
                  onClick={() => setPeriod(30)}
                  className="text-[11px] font-semibold underline text-left cursor-pointer leading-none"
                  style={{ color: safeAccentText }}
                >
                  Ver 30 dias
                </button>
              )}
            </div>

            {actionCard && (
              <div
                className="h-[88px] rounded-xl px-4 py-3 flex flex-col justify-between"
                style={{ backgroundColor: cardColor, border: `1px solid ${borderColor}` }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium truncate" style={{ color: safeMuted }}>
                    {actionCard.label}
                  </span>
                  <actionCard.Icon className="w-3.5 h-3.5 shrink-0" style={{ color: safeMuted }} />
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-2xl font-bold tabular-nums leading-none" style={{ color: safeText }}>
                    {actionCard.value}
                  </span>
                  {actionCard.sub && (
                    <span className="text-[11px] truncate" style={{ color: safeMuted }}>
                      {actionCard.sub}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Gráfico de barras SVG simples (altura 200px) */}
          <div
            className="rounded-2xl p-4 sm:p-5 h-[200px] flex flex-col justify-between"
            style={{ backgroundColor: cardColor, border: `1px solid ${borderColor}` }}
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold" style={{ color: safeText }}>
                Visitas por dia ({period === 30 ? 'últimos 30 dias' : 'últimos 7 dias'})
              </span>
              <span className="font-medium tabular-nums" style={{ color: safeMuted }}>
                {hoveredDay
                  ? `${formatDayShort(hoveredDay.dateStr)}: ${hoveredDay.visitas} ${hoveredDay.visitas === 1 ? 'visita' : 'visitas'}`
                  : `Hoje em destaque · pico: ${maxBarValue}`}
              </span>
            </div>

            <div className="w-full h-[132px]">
              <svg
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                preserveAspectRatio="none"
                className="w-full h-full overflow-visible"
                role="img"
                aria-label={`Gráfico de barras de visitas dos últimos ${period} dias`}
              >
                {chartDays.map((day, idx) => {
                  const isToday = day.dateStr === stats.todayDateStr;
                  const ratio = day.visitas / maxBarValue;
                  const rawH = day.visitas > 0 ? Math.max(8, ratio * (chartHeight - 24)) : 3;
                  const x = idx * slotWidth + (slotWidth - barWidth) / 2;
                  const y = chartHeight - 18 - rawH;
                  return (
                    <g
                      key={day.dateStr}
                      onMouseEnter={() => setHoveredDay({ dateStr: day.dateStr, visitas: day.visitas })}
                      onMouseLeave={() => setHoveredDay(null)}
                    >
                      <title>
                        {`${formatDayShort(day.dateStr)}: ${day.visitas} ${day.visitas === 1 ? 'visita' : 'visitas'}`}
                      </title>
                      <rect
                        x={x}
                        y={0}
                        width={barWidth}
                        height={chartHeight - 18}
                        fill="transparent"
                      />
                      <rect
                        x={x}
                        y={y}
                        width={barWidth}
                        height={rawH}
                        rx={Math.min(4, barWidth / 2)}
                        fill={isToday ? accentColor : barInactiveColor}
                      />
                    </g>
                  );
                })}
                {/* Rótulos de início, meio e hoje */}
                {chartDays.length > 0 && (
                  <>
                    <text
                      x={0}
                      y={chartHeight - 2}
                      fontSize="11"
                      fill={safeMuted}
                      textAnchor="start"
                    >
                      {formatDayShort(chartDays[0].dateStr)}
                    </text>
                    {chartDays.length >= 10 && (
                      <text
                        x={chartWidth / 2}
                        y={chartHeight - 2}
                        fontSize="11"
                        fill={safeMuted}
                        textAnchor="middle"
                      >
                        {formatDayShort(chartDays[Math.floor(chartDays.length / 2)].dateStr)}
                      </text>
                    )}
                    <text
                      x={chartWidth}
                      y={chartHeight - 2}
                      fontSize="11"
                      fontWeight="700"
                      fill={safeAccentText}
                      textAnchor="end"
                    >
                      Hoje ({formatDayShort(stats.todayDateStr)})
                    </text>
                  </>
                )}
              </svg>
            </div>
          </div>

          {/* Lista "Mais vistos" (top 10) */}
          {mode === 'menu' && (
            <div
              className="rounded-2xl p-5 space-y-3"
              style={{ backgroundColor: cardColor, border: `1px solid ${borderColor}` }}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold flex items-center gap-2" style={{ color: safeText }}>
                  <Eye className="w-4 h-4" style={{ color: accentColor }} />
                  <span>Mais vistos</span>
                </h3>
                <span className="text-xs tabular-nums" style={{ color: safeMuted }}>
                  {stats.totalItemViews} aberturas no período
                </span>
              </div>

              {stats.topItems.length === 0 ? (
                <p className="text-xs py-2" style={{ color: safeMuted }}>
                  Nenhum item foi aberto no modal neste período ainda.
                </p>
              ) : (
                <div className="divide-y" style={{ borderColor }}>
                  {stats.topItems.map((entry, idx) => {
                    const label = itemNamesById[entry.itemId] || entry.itemId;
                    return (
                      <div
                        key={entry.itemId}
                        className="py-2.5 flex items-center justify-between gap-3 text-sm"
                        style={{ borderColor }}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className="w-6 h-6 rounded-md text-xs font-bold tabular-nums flex items-center justify-center shrink-0"
                            style={{
                              backgroundColor: idx === 0 ? accentColor : hexToRgba(safeText, 0.08),
                              color: idx === 0 ? onAccent : safeText,
                            }}
                          >
                            {idx + 1}
                          </span>
                          <span className="truncate font-medium" style={{ color: safeText }}>
                            {label}
                          </span>
                        </div>
                        <span className="text-xs font-bold tabular-nums shrink-0" style={{ color: safeMuted }}>
                          {entry.views} {entry.views === 1 ? 'visualização' : 'visualizações'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Resumo adicional de cliques no WhatsApp para agendas */}
          {mode === 'agenda' && stats.totalWhatsapp > 0 && (
            <div
              className="rounded-xl px-4 py-3 flex items-center justify-between gap-2 text-sm"
              style={{ backgroundColor: cardColor, border: `1px solid ${borderColor}` }}
            >
              <span className="inline-flex items-center gap-2 font-medium" style={{ color: safeText }}>
                <MessageCircle className="w-4 h-4" style={{ color: accentColor }} />
                <span>Cliques no botão do WhatsApp</span>
              </span>
              <span className="font-bold tabular-nums" style={{ color: safeText }}>
                {stats.totalWhatsapp}
              </span>
            </div>
          )}
        </>
      )}

      {/* Aviso discreto */}
      <p className="text-[11px] leading-relaxed" style={{ color: hexToRgba(ensureReadableText(textColor, bgColor, 4.5), 0.58) }}>
        Contagem aproximada: não conta quem bloqueia rastreadores nem robôs.
      </p>
    </div>
  );
}
