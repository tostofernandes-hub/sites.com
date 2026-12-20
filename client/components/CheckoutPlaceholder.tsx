/**
 * /client/components/CheckoutPlaceholder.tsx
 * Fluxo completo de Checkout das 4 lojas (Roupas, Joias, Pet Shop, Cosméticos):
 * - Etapa 1: Formulário "Finalizar compra" (nome, WhatsApp com máscara, endereço/observações)
 *   + login anônimo SOMENTE ao confirmar e gravação em /sites/{slug}/pedidos/{id}
 * - Etapa 2: Tela do pedido registrado com status "Pedido registrado. Aguardando confirmação da loja."
 *   Botões na ordem EXATA:
 *   1) "Pagar com Pix" (somente se houver chave Pix preenchida)
 *   2) "Pagar com cartão" (somente se cartao.modo != null: link_depois, link_fixo https, maquininha)
 *   3) "Conversar no WhatsApp" (sempre visível)
 * - No site de exemplo: fluxo 100% simulado em memória, Pix marcado "Exemplo", nada é gravado.
 */
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertTriangle,
  Check,
  Copy,
  CreditCard,
  ExternalLink,
  Loader2,
  X,
} from 'lucide-react';
import {
  buildOrderWhatsAppMessage,
  buildPixBrCode,
  buildReceiptWhatsAppMessage,
  buildStoreWhatsAppLink,
  generateShortOrderCode,
  hasStorePixKey,
  hasStoreWhatsApp,
  inferPixKeyType,
  isValidHttpsUrl,
  resolveStoreRecebimento,
  type StoreOrder,
  type StoreOrderItem,
  type StorePaymentConfig,
  type StoreRecebimento,
} from '../../shared/storeOrders.ts';
import { formatBRL } from '../lib/adaptiveScale.ts';
import { createStoreOrderInFirestore } from '../lib/firestoreOrders.ts';
import type { MenuItem } from '../types.ts';

export interface CartLineItem {
  key: string;
  item: MenuItem;
  qty: number;
  tamanho?: string;
  cor?: string;
  embalagemPresente?: boolean;
  embalagemPresentePreco?: number;
}

export interface CheckoutCustomer {
  nome: string;
  whatsapp: string;
  enderecoObservacoes: string;
}

export function handleCheckout(
  _cart: CartLineItem[],
  _total: number,
  _customer: CheckoutCustomer
): void {
  // Mantido por compatibilidade de assinatura com exportação estática.
}

function PixDiamondIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M14 3.5 24.5 14 14 24.5 3.5 14 14 3.5Z" />
      <path d="M9.5 11.5h2.2l2.3 2.3 2.3-2.3h2.2" />
      <path d="M9.5 16.5h2.2l2.3-2.3 2.3 2.3h2.2" />
    </svg>
  );
}

function WhatsAppBubbleIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M14 4.2a9.8 9.8 0 0 0-8.4 14.8L4.2 24l5.2-1.4A9.8 9.8 0 1 0 14 4.2Z" />
      <path d="M10.8 10.6c.4-.5.9-.5 1.3 0l.9 1.3c.2.4.2.8-.1 1.1l-.6.6a6.4 6.4 0 0 0 2.7 2.7l.6-.6c.3-.3.7-.3 1.1-.1l1.3.9c.5.4.5.9 0 1.3-.8.8-2 1.1-3.1.7a10.4 10.4 0 0 1-5-5c-.4-1.1-.1-2.3.7-3.1Z" />
    </svg>
  );
}

function formatMaskLocal(raw: string): string {
  const digits = String(raw ?? '').replace(/\D/g, '').slice(0, 11);
  if (!digits) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

interface CheckoutPlaceholderProps {
  cart: CartLineItem[];
  total: number;
  onConfirm: (cart: CartLineItem[], total: number, customer: CheckoutCustomer) => void;
  onOrderSuccess?: () => void;
  onClose?: () => void;
  storeSlug?: string;
  storeName?: string;
  recebimento?: StoreRecebimento;
  paymentConfig?: StorePaymentConfig;
  isExampleMode?: boolean;
  accentColor?: string;
  accentText?: string;
  surfaceBg?: string;
  subSurfaceBg?: string;
  textColor?: string;
  mutedColor?: string;
  borderColor?: string;
  fontDisplay?: string;
  fontBody?: string;
}

export function CheckoutPlaceholder({
  cart,
  total,
  onConfirm,
  onOrderSuccess,
  onClose,
  storeSlug = '',
  storeName = 'Loja',
  recebimento,
  paymentConfig,
  isExampleMode = false,
  accentColor = '#d4af37',
  accentText = '#0f0f11',
  surfaceBg = '#141418',
  subSurfaceBg = 'rgba(255,255,255,0.04)',
  textColor = '#f5f5f4',
  mutedColor = '#a8a29e',
  borderColor = 'rgba(255,255,255,0.12)',
  fontDisplay = "'Playfair Display', Georgia, serif",
  fontBody = "'Inter', system-ui, sans-serif",
}: CheckoutPlaceholderProps) {
  const baseRecebimento = resolveStoreRecebimento(recebimento, paymentConfig);
  const effectiveRecebimento: StoreRecebimento = isExampleMode
    ? {
        ...baseRecebimento,
        vitrine: false,
        whatsapp: hasStoreWhatsApp(baseRecebimento) ? baseRecebimento.whatsapp : '(11) 99999-0000',
      }
    : baseRecebimento;

  const isVitrineBlocked = !isExampleMode && effectiveRecebimento.vitrine;
  const hasPix = hasStorePixKey(effectiveRecebimento);
  const hasWhatsApp = hasStoreWhatsApp(effectiveRecebimento);
  const cardMode = effectiveRecebimento.cartao.modo;
  const validCardLink =
    cardMode === 'link_fixo' && isValidHttpsUrl(effectiveRecebimento.cartao.link)
      ? effectiveRecebimento.cartao.link.trim()
      : '';
  const canShowCard =
    cardMode === 'link_depois' ||
    cardMode === 'maquininha' ||
    (cardMode === 'link_fixo' && Boolean(validCardLink));
  const missingSetup = !isExampleMode && !hasWhatsApp;

  const [nome, setNome] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [enderecoObservacoes, setEnderecoObservacoes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [createdOrder, setCreatedOrder] = useState<StoreOrder | null>(null);
  const [pixExpanded, setPixExpanded] = useState(false);
  const [cardExpanded, setCardExpanded] = useState(false);
  const [pixBrCode, setPixBrCode] = useState('');
  const [pixQrUrl, setPixQrUrl] = useState<string | null>(null);
  const [pixCopied, setPixCopied] = useState(false);

  useEffect(() => {
    if (!createdOrder || !pixExpanded || !hasPix) return;
    let cancelled = false;

    const code = buildPixBrCode({
      keyType: inferPixKeyType(effectiveRecebimento.pix.chave),
      key: effectiveRecebimento.pix.chave,
      receiverName: effectiveRecebimento.pix.nome || 'LOJA',
      city: effectiveRecebimento.pix.cidade || 'SAO PAULO',
      amount: createdOrder.total,
      txid: createdOrder.code.replace(/-/g, ''),
    });
    setPixBrCode(code);

    void QRCode.toDataURL(code, { width: 240, margin: 1 })
      .then((url) => {
        if (!cancelled) setPixQrUrl(url);
      })
      .catch(() => {
        if (!cancelled) setPixQrUrl(null);
      });

    return () => {
      cancelled = true;
    };
  }, [
    createdOrder,
    pixExpanded,
    hasPix,
    effectiveRecebimento.pix.chave,
    effectiveRecebimento.pix.nome,
    effectiveRecebimento.pix.cidade,
  ]);

  if (isVitrineBlocked) {
    return null;
  }

  async function handleSubmitOrder() {
    setSubmitError(null);

    if (effectiveRecebimento.vitrine && !isExampleMode) {
      setSubmitError('Esta loja está em modo vitrine e não recebe pedidos.');
      return;
    }

    if (missingSetup) {
      setSubmitError('Esta loja ainda não configurou como receber pedidos.');
      return;
    }

    const safeNome = nome.trim();
    const safeWhats = whatsapp.trim();
    const safeEndereco = enderecoObservacoes.trim();

    if (!safeNome) {
      setSubmitError('Informe seu nome para continuar.');
      return;
    }
    if (safeWhats.replace(/\D/g, '').length < 10) {
      setSubmitError('Informe um número de WhatsApp válido com DDD.');
      return;
    }

    const orderItems: StoreOrderItem[] = cart.slice(0, 40).map((entry, idx) => ({
      id: String(entry.item.id ?? `item_${idx}`).slice(0, 128),
      nome: String(entry.item.nome || 'Produto').slice(0, 300),
      qtd: Math.max(1, Math.min(999, Math.round(entry.qty))),
      preco: Math.max(0, Number(entry.item.preco) || 0),
      ...(entry.tamanho ? { tamanho: entry.tamanho.slice(0, 40) } : {}),
      ...(entry.cor ? { cor: entry.cor.slice(0, 60) } : {}),
      ...(entry.embalagemPresente
        ? {
            embalagemPresente: true,
            embalagemPresentePreco: Number(entry.embalagemPresentePreco) || 0,
          }
        : {}),
    }));

    const customerPayload = {
      nome: safeNome.slice(0, 300),
      whatsapp: safeWhats.slice(0, 300),
      endereco: safeEndereco.slice(0, 300),
    };

    if (isExampleMode) {
      const code = generateShortOrderCode();
      const nowIso = new Date().toISOString();
      const fakeOrder: StoreOrder = {
        id: `example_${Date.now().toString(36)}`,
        code,
        itens: orderItems,
        total,
        cliente: customerPayload,
        status: 'aguardando_pagamento',
        customerUid: 'example-guest',
        createdAtIso: nowIso,
        updatedAtIso: nowIso,
      };
      setCreatedOrder(fakeOrder);
      onConfirm(cart, total, {
        nome: safeNome,
        whatsapp: safeWhats,
        enderecoObservacoes: safeEndereco,
      });
      onOrderSuccess?.();
      return;
    }

    setSubmitting(true);
    try {
      const savedOrder = await createStoreOrderInFirestore({
        slug: storeSlug,
        itens: orderItems,
        total,
        cliente: customerPayload,
      });
      setCreatedOrder(savedOrder);
      onConfirm(cart, total, {
        nome: safeNome,
        whatsapp: safeWhats,
        enderecoObservacoes: safeEndereco,
      });
      // Limpa o carrinho SOMENTE depois de o pedido ser gravado com sucesso.
      onOrderSuccess?.();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Não foi possível registrar seu pedido. Tente novamente.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopyPix() {
    if (!pixBrCode) return;
    try {
      await navigator.clipboard.writeText(pixBrCode);
      setPixCopied(true);
      setTimeout(() => setPixCopied(false), 2500);
    } catch {
      setPixCopied(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-modal-title"
        className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl p-5 sm:p-6 space-y-5 shadow-2xl"
        style={{
          backgroundColor: surfaceBg,
          color: textColor,
          border: `1px solid ${borderColor}`,
          fontFamily: fontBody,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between pb-3.5"
          style={{ borderBottom: `1px solid ${borderColor}` }}
        >
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: accentColor }}>
              {createdOrder ? 'Pedido registrado' : 'Resumo do Pedido'}
            </div>
            <h3 id="checkout-modal-title" className="text-xl font-bold" style={{ fontFamily: fontDisplay }}>
              {createdOrder ? createdOrder.code : 'Finalizar compra'}
            </h3>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar checkout"
              className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer"
              style={{ backgroundColor: subSurfaceBg, border: `1px solid ${borderColor}` }}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {createdOrder ? (
          <div className="space-y-4">
            <div
              className="rounded-xl p-4 space-y-1.5"
              style={{ backgroundColor: subSurfaceBg, border: `1px solid ${borderColor}` }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-sm font-bold" style={{ color: accentColor }}>
                  {createdOrder.code}
                </span>
                <span className="font-mono tabular-nums text-lg font-bold">
                  {formatBRL(createdOrder.total)}
                </span>
              </div>
              <p className="text-sm font-semibold">
                Pedido registrado. Aguardando confirmação da loja.
              </p>
              {isExampleMode && (
                <p className="text-xs font-medium" style={{ color: mutedColor }}>
                  Exemplo — nada foi gravado e os dados de pagamento são apenas demonstração.
                </p>
              )}
            </div>

            {/* Botões na ordem EXATA: 1. Pix, 2. Cartão, 3. WhatsApp */}
            <div className="space-y-3">
              {/* 1. PIX */}
              {hasPix && (
                <button
                  type="button"
                  onClick={() => setPixExpanded((prev) => !prev)}
                  className="w-full h-[56px] rounded-xl text-[18px] font-bold inline-flex items-center justify-center gap-3 cursor-pointer transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: accentColor,
                    color: accentText,
                  }}
                >
                  <PixDiamondIcon className="w-7 h-7 shrink-0" />
                  <span>Pagar com Pix</span>
                </button>
              )}

              {hasPix && pixExpanded && (
                <div
                  className="rounded-xl p-4 space-y-3.5"
                  style={{ backgroundColor: subSurfaceBg, border: `1px solid ${borderColor}` }}
                >
                  <div className="flex flex-col items-center gap-2 text-center">
                    {isExampleMode && (
                      <span
                        className="px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider"
                        style={{
                          backgroundColor: `${accentColor}26`,
                          color: accentColor,
                          border: `1px solid ${accentColor}66`,
                        }}
                      >
                        Exemplo
                      </span>
                    )}
                    {pixQrUrl ? (
                      <img
                        src={pixQrUrl}
                        alt={isExampleMode ? 'QR Code Pix de exemplo' : 'QR Code Pix para pagamento'}
                        className="w-[240px] h-[240px] rounded-xl bg-white p-2 border border-slate-200"
                      />
                    ) : (
                      <div className="w-[240px] h-[240px] rounded-xl bg-white/10 flex items-center justify-center">
                        <Loader2 className="w-6 h-6 animate-spin" />
                      </div>
                    )}
                    <div className="space-y-0.5">
                      <div className="font-mono tabular-nums text-lg font-bold" style={{ color: accentColor }}>
                        {formatBRL(createdOrder.total)}
                      </div>
                      <div className="text-xs font-semibold">
                        Recebedor:{' '}
                        <span className="font-mono">{effectiveRecebimento.pix.nome || 'LOJA'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <textarea
                      readOnly
                      rows={3}
                      value={pixBrCode}
                      aria-label="Código Pix copia e cola"
                      className="w-full rounded-lg p-2.5 text-[11px] font-mono break-all"
                      style={{
                        backgroundColor: surfaceBg,
                        color: textColor,
                        border: `1px solid ${borderColor}`,
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => void handleCopyPix()}
                      className="w-full h-[48px] rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                      style={{
                        backgroundColor: accentColor,
                        color: accentText,
                      }}
                    >
                      {pixCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span>{pixCopied ? 'Código copiado' : 'Copiar código'}</span>
                    </button>
                  </div>

                  <div
                    className="pt-3 space-y-2 text-center"
                    style={{ borderTop: `1px solid ${borderColor}` }}
                  >
                    <p className="text-xs font-medium" style={{ color: mutedColor }}>
                      Depois de pagar, envie o comprovante
                    </p>
                    <a
                      href={buildStoreWhatsAppLink(
                        effectiveRecebimento.whatsapp,
                        buildReceiptWhatsAppMessage(createdOrder, storeName)
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => {
                        if (isExampleMode || !hasWhatsApp) e.preventDefault();
                      }}
                      className="w-full h-[48px] rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2"
                      style={{
                        border: `2px solid ${accentColor}`,
                        color: accentColor,
                      }}
                    >
                      <WhatsAppBubbleIcon className="w-5 h-5 shrink-0" />
                      <span>Enviar comprovante no WhatsApp</span>
                    </a>
                  </div>
                </div>
              )}

              {/* 2. CARTÃO */}
              {canShowCard && cardMode === 'link_fixo' && validCardLink && (
                <a
                  href={validCardLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    if (isExampleMode) e.preventDefault();
                  }}
                  className="w-full h-[56px] rounded-xl text-[18px] font-bold inline-flex items-center justify-center gap-3 cursor-pointer transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: hasPix ? subSurfaceBg : accentColor,
                    color: hasPix ? textColor : accentText,
                    border: hasPix ? `2px solid ${borderColor}` : 'none',
                  }}
                >
                  <CreditCard className="w-7 h-7 shrink-0" />
                  <span>Pagar com cartão</span>
                  <ExternalLink className="w-4 h-4 shrink-0 opacity-75" />
                </a>
              )}

              {canShowCard && (cardMode === 'link_depois' || cardMode === 'maquininha') && (
                <>
                  <button
                    type="button"
                    onClick={() => setCardExpanded((prev) => !prev)}
                    className="w-full h-[56px] rounded-xl text-[18px] font-bold inline-flex items-center justify-center gap-3 cursor-pointer transition-opacity hover:opacity-90"
                    style={{
                      backgroundColor: hasPix ? subSurfaceBg : accentColor,
                      color: hasPix ? textColor : accentText,
                      border: hasPix ? `2px solid ${borderColor}` : 'none',
                    }}
                  >
                    <CreditCard className="w-7 h-7 shrink-0" />
                    <span>Pagar com cartão</span>
                  </button>

                  {cardExpanded && (
                    <div
                      className="rounded-xl p-4 space-y-3 text-center"
                      style={{ backgroundColor: subSurfaceBg, border: `1px solid ${borderColor}` }}
                    >
                      {cardMode === 'link_depois' ? (
                        <>
                          <p className="text-sm font-medium">
                            A loja enviará o link de pagamento pelo WhatsApp após confirmar o pedido.
                          </p>
                          <a
                            href={buildStoreWhatsAppLink(
                              effectiveRecebimento.whatsapp,
                              `${buildOrderWhatsAppMessage(createdOrder, storeName)}\n\n*Pagamento:* Quero pagar com cartão (aguardo o link).`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => {
                              if (isExampleMode || !hasWhatsApp) e.preventDefault();
                            }}
                            className="w-full h-[48px] rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2"
                            style={{
                              border: `2px solid ${accentColor}`,
                              color: accentColor,
                            }}
                          >
                            <WhatsAppBubbleIcon className="w-5 h-5 shrink-0" />
                            <span>Pedir link no WhatsApp</span>
                          </a>
                        </>
                      ) : (
                        <p className="text-sm font-semibold">
                          Pagamento na maquininha na entrega ou retirada.
                        </p>
                      )}
                    </div>
                  )}
                </>
              )}

              {/* 3. WHATSAPP (sempre visível) */}
              <a
                href={buildStoreWhatsAppLink(
                  effectiveRecebimento.whatsapp,
                  buildOrderWhatsAppMessage(createdOrder, storeName)
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  if (isExampleMode || !hasWhatsApp) e.preventDefault();
                }}
                className="w-full h-[56px] rounded-xl text-[18px] font-bold inline-flex items-center justify-center gap-3"
                style={{
                  border: `2px solid ${accentColor}`,
                  color: accentColor,
                  backgroundColor: 'transparent',
                }}
              >
                <WhatsAppBubbleIcon className="w-7 h-7 shrink-0" />
                <span>Conversar no WhatsApp</span>
              </a>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full h-[44px] rounded-xl text-sm font-semibold cursor-pointer"
              style={{
                backgroundColor: subSurfaceBg,
                color: textColor,
                border: `1px solid ${borderColor}`,
              }}
            >
              Voltar à loja
            </button>
          </div>
        ) : (
          <>
            {/* Resumo dos produtos */}
            <div
              className="rounded-xl p-3.5 space-y-2 max-h-44 overflow-y-auto"
              style={{ backgroundColor: subSurfaceBg, border: `1px solid ${borderColor}` }}
            >
              {cart.map((entry) => {
                const unitPrice =
                  entry.item.preco + (entry.embalagemPresente ? entry.embalagemPresentePreco || 0 : 0);
                const variantLabel = [
                  entry.tamanho ? `Tam: ${entry.tamanho}` : '',
                  entry.cor ? `Cor: ${entry.cor}` : '',
                  entry.embalagemPresente
                    ? entry.embalagemPresentePreco && entry.embalagemPresentePreco > 0
                      ? `Embalagem p/ presente (+${formatBRL(entry.embalagemPresentePreco)})`
                      : 'Embalagem p/ presente'
                    : '',
                ]
                  .filter(Boolean)
                  .join(' · ');
                return (
                  <div key={entry.key} className="flex items-start justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <div className="truncate">
                        <strong className="font-mono tabular-nums">{entry.qty}×</strong> {entry.item.nome}
                      </div>
                      {variantLabel && (
                        <div className="text-[11px] truncate" style={{ color: mutedColor }}>
                          {variantLabel}
                        </div>
                      )}
                    </div>
                    <span className="font-mono tabular-nums font-semibold shrink-0" style={{ color: accentColor }}>
                      {formatBRL(unitPrice * entry.qty)}
                    </span>
                  </div>
                );
              })}
              <div
                className="pt-2 mt-2 flex items-center justify-between text-base font-bold"
                style={{ borderTop: `1px solid ${borderColor}` }}
              >
                <span>Total</span>
                <span className="font-mono tabular-nums text-lg" style={{ color: accentColor }}>
                  {formatBRL(total)}
                </span>
              </div>
            </div>

            {missingSetup && (
              <div
                className="rounded-xl p-3.5 flex items-start gap-2.5 text-xs font-semibold"
                style={{
                  backgroundColor: 'rgba(245, 158, 11, 0.14)',
                  border: '1px solid rgba(245, 158, 11, 0.45)',
                  color: textColor,
                }}
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
                <span>Esta loja ainda não configurou como receber pedidos</span>
              </div>
            )}

            {/* Dados do cliente */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: mutedColor }}>
                  Nome
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Seu nome completo"
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                  style={{
                    backgroundColor: subSurfaceBg,
                    color: textColor,
                    border: `1px solid ${borderColor}`,
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: mutedColor }}>
                  WhatsApp
                </label>
                <input
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(formatMaskLocal(e.target.value))}
                  placeholder="(11) 99999-9999"
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                  style={{
                    backgroundColor: subSurfaceBg,
                    color: textColor,
                    border: `1px solid ${borderColor}`,
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: mutedColor }}>
                  Endereço ou observações
                </label>
                <textarea
                  rows={2}
                  maxLength={300}
                  value={enderecoObservacoes}
                  onChange={(e) => setEnderecoObservacoes(e.target.value)}
                  placeholder="Rua, número, complemento ou observações..."
                  className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
                  style={{
                    backgroundColor: subSurfaceBg,
                    color: textColor,
                    border: `1px solid ${borderColor}`,
                  }}
                />
              </div>
            </div>

            {submitError && (
              <div className="p-3 rounded-lg bg-red-500/15 border border-red-500/40 text-xs font-semibold text-red-400">
                {submitError}
              </div>
            )}

            <p className="text-[11px] leading-relaxed" style={{ color: mutedColor }}>
              Política de privacidade: seu nome, WhatsApp e endereço do pedido são usados apenas pela loja para confirmar e entregar sua compra.
            </p>

            <button
              type="button"
              disabled={submitting || missingSetup || cart.length === 0}
              onClick={() => void handleSubmitOrder()}
              className="w-full h-[52px] rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                backgroundColor: accentColor,
                color: accentText,
              }}
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{submitting ? 'Registrando pedido...' : 'Confirmar pedido'}</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
