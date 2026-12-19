/**
 * /client/components/CheckoutPlaceholder.tsx
 * Estrutura inicial de Checkout (sem integração de gateway, chaves ou links de pagamento).
 */
import { useState } from 'react';
import { CreditCard, Lock, X } from 'lucide-react';
import { formatBRL } from '../lib/adaptiveScale.ts';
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
  // TODO: integrar pagamento aqui
}

interface CheckoutPlaceholderProps {
  cart: CartLineItem[];
  total: number;
  onConfirm: (cart: CartLineItem[], total: number, customer: CheckoutCustomer) => void;
  onClose?: () => void;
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
  onClose,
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
  const [nome, setNome] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [enderecoObservacoes, setEnderecoObservacoes] = useState('');

  const customer: CheckoutCustomer = {
    nome,
    whatsapp,
    enderecoObservacoes,
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-placeholder-title"
        className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl p-5 sm:p-6 space-y-5 shadow-2xl"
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
              Resumo do Pedido
            </div>
            <h3 id="checkout-placeholder-title" className="text-xl font-bold" style={{ fontFamily: fontDisplay }}>
              Finalizar compra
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

        {/* Resumo dos produtos */}
        <div
          className="rounded-xl p-3.5 space-y-2 max-h-48 overflow-y-auto"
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

        {/* Dados do cliente */}
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: mutedColor }}>
              Nome
            </label>
            <input
              type="text"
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
              onChange={(e) => setWhatsapp(e.target.value)}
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
              Endereço / Observações
            </label>
            <textarea
              rows={2}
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

        {/* Seção reservada: Forma de pagamento -> Em breve */}
        <section
          aria-label="Forma de pagamento"
          className="rounded-xl p-4 space-y-1.5"
          style={{
            backgroundColor: subSurfaceBg,
            border: `1px dashed ${accentColor}66`,
          }}
        >
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider" style={{ color: accentColor }}>
            <CreditCard className="w-4 h-4" />
            <span>Forma de pagamento</span>
          </div>
          <div className="text-sm font-semibold" style={{ color: mutedColor }}>
            Em breve
          </div>
        </section>

        <button
          type="button"
          disabled
          aria-label="Confirmar pedido"
          onClick={() => onConfirm(cart, total, customer)}
          className="w-full h-[52px] rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 opacity-60 cursor-not-allowed"
          style={{
            backgroundColor: accentColor,
            color: accentText,
          }}
        >
          <Lock className="w-4 h-4" />
          <span>Pagamento em breve</span>
        </button>
      </div>
    </div>
  );
}
