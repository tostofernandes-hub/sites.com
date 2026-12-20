/**
 * /client/components/StorePaymentSettingsCard.tsx
 * Tela única reutilizada no passo "Receber pedidos" do assistente de criação
 * e na seção "Como você recebe" do editor das 4 lojas
 * (Roupas, Joias, Pet Shop, Cosméticos).
 * - Interruptor "Só vitrine (sem carrinho nem pedidos)" (oculta os 3 blocos quando ligado)
 * - WhatsApp (sempre ativo, obrigatório, máscara brasileira)
 * - Pix (sempre ativo, campos opcionais, aviso quando sem chave, teste local R$ 1,00)
 * - Cartão (escolha única em 4 cartões; link fixo exige https://)
 */
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertTriangle,
  Check,
  Copy,
  CreditCard,
  Eye,
  MessageCircle,
  QrCode,
  X,
} from 'lucide-react';
import {
  buildPixBrCode,
  formatStorePhoneMask,
  hasStorePixKey,
  hasStoreWhatsApp,
  inferPixKeyType,
  isValidHttpsUrl,
  normalizeEmvText,
  STORE_CARD_MODE_OPTIONS,
  type StoreCardMode,
  type StoreRecebimento,
} from '../../shared/storeOrders.ts';

interface StorePaymentSettingsCardProps {
  value: StoreRecebimento;
  onChange: (next: StoreRecebimento) => void;
  title?: string;
  subtitle?: string;
}

export function StorePaymentSettingsCard({
  value,
  onChange,
  title = 'Como você recebe',
  subtitle = 'Configure se a loja será só vitrine ou como o cliente fará o pagamento e o contato.',
}: StorePaymentSettingsCardProps) {
  const [testOpen, setTestOpen] = useState(false);
  const [testQrUrl, setTestQrUrl] = useState<string | null>(null);
  const [testCode, setTestCode] = useState('');
  const [testError, setTestError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const hasWhatsApp = hasStoreWhatsApp(value);
  const hasPix = hasStorePixKey(value);
  const linkTrimmed = value.cartao.link.trim();
  const isInvalidFixedLink =
    value.cartao.modo === 'link_fixo' && linkTrimmed.length > 0 && !isValidHttpsUrl(linkTrimmed);

  useEffect(() => {
    if (!testOpen) return;
    let cancelled = false;
    setTestError(null);
    setCopied(false);

    if (!hasPix) {
      setTestQrUrl(null);
      setTestCode('');
      setTestError('Preencha a chave Pix para gerar o QR Code de teste.');
      return;
    }

    const code = buildPixBrCode({
      keyType: inferPixKeyType(value.pix.chave),
      key: value.pix.chave,
      receiverName: value.pix.nome || 'LOJA',
      city: value.pix.cidade || 'SAO PAULO',
      amount: 1.0,
      txid: 'TESTEPIX',
    });
    setTestCode(code);

    void QRCode.toDataURL(code, { width: 240, margin: 1 })
      .then((url) => {
        if (!cancelled) setTestQrUrl(url);
      })
      .catch(() => {
        if (!cancelled) setTestError('Não foi possível gerar o QR Code de teste.');
      });

    return () => {
      cancelled = true;
    };
  }, [testOpen, hasPix, value.pix.chave, value.pix.nome, value.pix.cidade]);

  async function handleCopyTestCode() {
    if (!testCode) return;
    try {
      await navigator.clipboard.writeText(testCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  function handleSelectCardMode(modo: StoreCardMode) {
    onChange({
      ...value,
      cartao: {
        modo,
        link: modo === 'link_fixo' ? value.cartao.link : '',
      },
    });
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
      <div>
        <h3 className="text-base font-bold text-slate-900">{title}</h3>
        <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
      </div>

      {/* Interruptor principal: Só vitrine */}
      <div
        className={`border rounded-xl p-4 flex items-center justify-between gap-4 transition-colors ${
          value.vitrine ? 'border-slate-900 bg-slate-50' : 'border-slate-200 bg-white'
        }`}
      >
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-900 flex items-center justify-center shrink-0">
            <Eye className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-slate-900">
              Só vitrine (sem carrinho nem pedidos)
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {value.vitrine
                ? 'Modo vitrine ativo: seus produtos aparecem com foto, descrição e preço, sem carrinho nem pedidos.'
                : 'Desligado: clientes podem adicionar produtos ao carrinho e enviar pedidos.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={value.vitrine}
          aria-label="Só vitrine (sem carrinho nem pedidos)"
          onClick={() => onChange({ ...value, vitrine: !value.vitrine })}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
            value.vitrine ? 'bg-slate-900' : 'bg-slate-300'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              value.vitrine ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {!value.vitrine && (
        <div className="space-y-4">
          {/* a) WHATSAPP (sempre ativo, obrigatório) */}
          <div className="border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">WhatsApp</div>
                  <div className="text-[11px] text-slate-500">
                    Sempre ativo e obrigatório para receber pedidos e tirar dúvidas.
                  </div>
                </div>
              </div>
              {!hasWhatsApp && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-[11px] font-semibold text-amber-800">
                  Obrigatório
                </span>
              )}
            </div>

            <div>
              <label
                htmlFor="store-rec-whatsapp"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Número do WhatsApp (com DDD)
              </label>
              <input
                id="store-rec-whatsapp"
                type="tel"
                value={value.whatsapp}
                onChange={(e) =>
                  onChange({ ...value, whatsapp: formatStorePhoneMask(e.target.value) })
                }
                placeholder="(11) 99999-9999"
                className="w-full max-w-xs border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-slate-900"
              />
            </div>
          </div>

          {/* b) PIX (sempre ativo, campos opcionais) */}
          <div className="border border-slate-200 rounded-xl p-4 space-y-3.5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-900 flex items-center justify-center shrink-0">
                <QrCode className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">Pix</div>
                <div className="text-[11px] text-slate-500">
                  Opcional. Quando preenchido, gera QR Code e copia e cola automático com o valor do pedido.
                </div>
              </div>
            </div>

            {!hasPix ? (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs font-medium text-amber-900">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                <span>Sem chave Pix, o cliente só poderá pedir pelo WhatsApp</span>
              </div>
            ) : (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                <span>A chave aparece para quem for pagar. Prefira chave aleatória ou e-mail.</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="md:col-span-3">
                <label
                  htmlFor="store-rec-pix-chave"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Chave Pix (opcional)
                </label>
                <input
                  id="store-rec-pix-chave"
                  type="text"
                  maxLength={120}
                  value={value.pix.chave}
                  onChange={(e) =>
                    onChange({
                      ...value,
                      pix: { ...value.pix, chave: e.target.value.slice(0, 120) },
                    })
                  }
                  placeholder="Chave aleatória, e-mail, telefone ou CPF/CNPJ"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="store-rec-pix-nome"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Nome do recebedor (até 25, sem acento)
                </label>
                <input
                  id="store-rec-pix-nome"
                  type="text"
                  maxLength={25}
                  value={value.pix.nome}
                  onChange={(e) =>
                    onChange({
                      ...value,
                      pix: { ...value.pix, nome: normalizeEmvText(e.target.value, 25) },
                    })
                  }
                  placeholder="EX: MARIA SILVA"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm uppercase font-mono text-slate-900 focus:outline-none focus:border-slate-900"
                />
                <span className="text-[11px] text-slate-400">{value.pix.nome.length}/25</span>
              </div>

              <div>
                <label
                  htmlFor="store-rec-pix-cidade"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Cidade (até 15, sem acento)
                </label>
                <input
                  id="store-rec-pix-cidade"
                  type="text"
                  maxLength={15}
                  value={value.pix.cidade}
                  onChange={(e) =>
                    onChange({
                      ...value,
                      pix: { ...value.pix, cidade: normalizeEmvText(e.target.value, 15) },
                    })
                  }
                  placeholder="EX: SAO PAULO"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm uppercase font-mono text-slate-900 focus:outline-none focus:border-slate-900"
                />
                <span className="text-[11px] text-slate-400">{value.pix.cidade.length}/15</span>
              </div>
            </div>

            {hasPix && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setTestOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 min-h-[40px] rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-xs font-bold cursor-pointer"
                >
                  <QrCode className="w-4 h-4" />
                  <span>Testar Pix (R$ 1,00)</span>
                </button>
              </div>
            )}
          </div>

          {/* c) CARTÃO (4 cartões selecionáveis) */}
          <div className="border border-slate-200 rounded-xl p-4 space-y-3.5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-900 flex items-center justify-center shrink-0">
                <CreditCard className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900">Cartão</div>
                <div className="text-[11px] text-slate-500">
                  Escolha como você aceita pagamentos no cartão.
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Opção de pagamento com cartão">
              {STORE_CARD_MODE_OPTIONS.map((opt) => {
                const selected = value.cartao.modo === opt.modo;
                return (
                  <button
                    key={opt.modo ?? 'none'}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => handleSelectCardMode(opt.modo)}
                    className={`text-left rounded-xl p-3.5 border-2 transition-all cursor-pointer flex items-start gap-3 ${
                      selected
                        ? 'border-slate-900 bg-slate-50 ring-2 ring-slate-900/10'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        selected ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300 bg-white'
                      }`}
                    >
                      {selected && <Check className="w-3 h-3" strokeWidth={3} />}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 leading-snug">{opt.title}</div>
                      <p className="text-xs text-slate-600 mt-0.5 leading-snug">{opt.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {value.cartao.modo === 'link_fixo' && (
              <div className="pt-1">
                <label
                  htmlFor="store-rec-card-link"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Link de pagamento (somente https://)
                </label>
                <input
                  id="store-rec-card-link"
                  type="url"
                  maxLength={300}
                  value={value.cartao.link}
                  onChange={(e) =>
                    onChange({
                      ...value,
                      cartao: {
                        ...value.cartao,
                        link: e.target.value.slice(0, 300),
                      },
                    })
                  }
                  placeholder="https://link.mercadopago.com.br/..."
                  className={`w-full border rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-none ${
                    isInvalidFixedLink
                      ? 'border-red-400 focus:border-red-600'
                      : 'border-slate-200 focus:border-slate-900'
                  }`}
                />
                {isInvalidFixedLink && (
                  <p className="text-[11px] font-semibold text-red-600 mt-1">
                    Informe um link válido começando com https://
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal local: Testar Pix R$ 1,00 */}
      {testOpen && (
        <div
          className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setTestOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Conferência do lojista
                </div>
                <h4 className="text-base font-bold text-slate-900">Teste de Pix — R$ 1,00</h4>
              </div>
              <button
                type="button"
                onClick={() => setTestOpen(false)}
                aria-label="Fechar teste Pix"
                className="p-2 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {testError ? (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                {testError}
              </div>
            ) : (
              <>
                <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  {testQrUrl && (
                    <img
                      src={testQrUrl}
                      alt="QR Code Pix de teste R$ 1,00"
                      className="w-[240px] h-[240px] rounded-lg bg-white p-2 border border-slate-200"
                    />
                  )}
                  <div className="text-xs font-semibold text-slate-700">
                    Recebedor: <span className="font-mono">{value.pix.nome || 'LOJA'}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 text-center">
                    Escaneie no app do seu banco para conferir o nome e a chave (não precisa pagar).
                  </div>
                </div>

                <div className="space-y-2">
                  <textarea
                    readOnly
                    rows={3}
                    value={testCode}
                    className="w-full text-[11px] font-mono bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-slate-700 break-all"
                  />
                  <button
                    type="button"
                    onClick={() => void handleCopyTestCode()}
                    className="w-full h-[48px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? 'Código copiado' : 'Copiar código'}</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
