/**
 * /shared/storeOrders.ts
 * Utilitários compartilhados exclusivamente para pedidos e pagamentos das 4 lojas
 * (Roupas, Joias, Pet Shop, Cosméticos):
 * - Tipos StorePaymentConfig, StoreOrder, StoreOrderItem, StoreOrderStatus
 * - Geração de Pix BR Code estático (padrão EMV Banco Central) + CRC16-CCITT
 * - Máscara de telefone/WhatsApp e mensagens prontas para wa.me
 * - Código curto do pedido (ex.: PED-4F7K)
 */

export type PixKeyType = 'cpf_cnpj' | 'email' | 'telefone' | 'aleatoria';

export type StoreOrderStatus =
  | 'aguardando_pagamento'
  | 'pago'
  | 'entregue'
  | 'cancelado';

export interface StorePaymentConfig {
  whatsappEnabled: boolean;
  whatsappNumber: string;
  pixEnabled: boolean;
  pixKeyType: PixKeyType;
  pixKey: string;
  pixReceiverName: string;
  pixCity: string;
}

export interface StoreOrderItem {
  id: string;
  nome: string;
  qtd: number;
  preco: number;
  tamanho?: string;
  cor?: string;
  embalagemPresente?: boolean;
  embalagemPresentePreco?: number;
}

export interface StoreOrderCustomer {
  nome: string;
  whatsapp: string;
  endereco: string;
}

export interface StoreOrder {
  id: string;
  code: string;
  itens: StoreOrderItem[];
  total: number;
  cliente: StoreOrderCustomer;
  status: StoreOrderStatus;
  customerUid: string;
  createdAtIso: string;
  updatedAtIso: string;
}

export const PIX_KEY_TYPE_OPTIONS: Array<{ value: PixKeyType; label: string; placeholder: string }> = [
  { value: 'aleatoria', label: 'Chave aleatória', placeholder: '00000000-0000-0000-0000-000000000000' },
  { value: 'email', label: 'E-mail', placeholder: 'pagamentos@sualoja.com.br' },
  { value: 'telefone', label: 'Telefone', placeholder: '(11) 99999-9999' },
  { value: 'cpf_cnpj', label: 'CPF / CNPJ', placeholder: '000.000.000-00' },
];

export const STORE_ORDER_STATUS_META: Record<
  StoreOrderStatus,
  { label: string; badgeClass: string; dotColor: string }
> = {
  aguardando_pagamento: {
    label: 'Aguardando pagamento',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotColor: '#d97706',
  },
  pago: {
    label: 'Pago',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dotColor: '#059669',
  },
  entregue: {
    label: 'Entregue',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    dotColor: '#0284c7',
  },
  cancelado: {
    label: 'Cancelado',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    dotColor: '#dc2626',
  },
};

export const STORE_ORDER_STATUS_LIST: StoreOrderStatus[] = [
  'aguardando_pagamento',
  'pago',
  'entregue',
  'cancelado',
];

export const DEFAULT_STORE_PAYMENT_CONFIG: StorePaymentConfig = {
  whatsappEnabled: false,
  whatsappNumber: '',
  pixEnabled: false,
  pixKeyType: 'aleatoria',
  pixKey: '',
  pixReceiverName: '',
  pixCity: '',
};

/**
 * Remove acentos, converte para maiúsculas e mantém caracteres seguros para EMV Pix.
 */
export function normalizeEmvText(raw: string, maxLen: number): string {
  return String(raw ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9 .\-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

/**
 * Máscara brasileira de telefone / WhatsApp: (11) 99999-9999 ou (11) 9999-9999.
 */
export function formatStorePhoneMask(raw: string): string {
  const digits = String(raw ?? '').replace(/\D/g, '').slice(0, 11);
  if (!digits) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function extractDigits(raw: string): string {
  return String(raw ?? '').replace(/\D/g, '');
}

export function buildStoreWhatsAppLink(phone: string, message?: string): string {
  const rawDigits = extractDigits(phone);
  if (!rawDigits) return '';
  const fullDigits = rawDigits.startsWith('55') && rawDigits.length >= 12 ? rawDigits : `55${rawDigits}`;
  const query = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${fullDigits}${query}`;
}

export function sanitizeStorePaymentConfig(raw: unknown): StorePaymentConfig | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const keyTypeRaw = String(obj.pixKeyType ?? 'aleatoria');
  const pixKeyType: PixKeyType =
    keyTypeRaw === 'cpf_cnpj' || keyTypeRaw === 'email' || keyTypeRaw === 'telefone' || keyTypeRaw === 'aleatoria'
      ? keyTypeRaw
      : 'aleatoria';

  return {
    whatsappEnabled: obj.whatsappEnabled === true,
    whatsappNumber: String(obj.whatsappNumber ?? '').trim().slice(0, 40),
    pixEnabled: obj.pixEnabled === true,
    pixKeyType,
    pixKey: String(obj.pixKey ?? '').trim().slice(0, 120),
    pixReceiverName: normalizeEmvText(String(obj.pixReceiverName ?? ''), 25),
    pixCity: normalizeEmvText(String(obj.pixCity ?? ''), 15),
  };
}

export type StoreCardMode = null | 'link_depois' | 'link_fixo' | 'maquininha';

export interface StoreRecebimento {
  vitrine: boolean;
  whatsapp: string;
  pix: {
    chave: string;
    nome: string;
    cidade: string;
  };
  cartao: {
    modo: StoreCardMode;
    link: string;
  };
}

export const DEFAULT_STORE_RECEBIMENTO: StoreRecebimento = {
  vitrine: false,
  whatsapp: '',
  pix: {
    chave: '',
    nome: '',
    cidade: '',
  },
  cartao: {
    modo: null,
    link: '',
  },
};

export const STORE_CARD_MODE_OPTIONS: Array<{
  modo: StoreCardMode;
  title: string;
  description: string;
}> = [
  {
    modo: null,
    title: 'Não aceito cartão',
    description: 'Receba somente por Pix e WhatsApp.',
  },
  {
    modo: 'link_depois',
    title: 'Envio o link depois',
    description: 'Você manda o link de pagamento pelo WhatsApp após o pedido.',
  },
  {
    modo: 'link_fixo',
    title: 'Tenho um link de pagamento',
    description: 'Mostra um botão direto para o seu link externo (apenas https).',
  },
  {
    modo: 'maquininha',
    title: 'Maquininha na entrega ou retirada',
    description: 'O cliente escolhe pagar com cartão ao receber ou retirar.',
  },
];

export function isValidHttpsUrl(raw: string): boolean {
  const trimmed = String(raw ?? '').trim();
  if (!trimmed.toLowerCase().startsWith('https://')) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

export function sanitizeStoreRecebimento(raw: unknown): StoreRecebimento | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const rawPix = (obj.pix && typeof obj.pix === 'object' ? obj.pix : {}) as Record<string, unknown>;
  const rawCartao = (obj.cartao && typeof obj.cartao === 'object' ? obj.cartao : {}) as Record<string, unknown>;

  const rawModo = rawCartao.modo;
  const modo: StoreCardMode =
    rawModo === 'link_depois' || rawModo === 'link_fixo' || rawModo === 'maquininha'
      ? rawModo
      : null;

  const rawLink = String(rawCartao.link ?? '').trim().slice(0, 300);

  return {
    vitrine: obj.vitrine === true,
    whatsapp: String(obj.whatsapp ?? '').trim().slice(0, 40),
    pix: {
      chave: String(rawPix.chave ?? '').trim().slice(0, 120),
      nome: normalizeEmvText(String(rawPix.nome ?? ''), 25),
      cidade: normalizeEmvText(String(rawPix.cidade ?? ''), 15),
    },
    cartao: {
      modo,
      link: rawLink,
    },
  };
}

/**
 * Converte dados legados (paymentConfig) para o novo modelo `recebimento`,
 * garantindo compatibilidade com lojas salvas antes desta alteração.
 */
export function resolveStoreRecebimento(
  recebimento?: StoreRecebimento | null,
  legacyPaymentConfig?: StorePaymentConfig | null
): StoreRecebimento {
  if (recebimento) {
    return sanitizeStoreRecebimento(recebimento) || DEFAULT_STORE_RECEBIMENTO;
  }
  if (legacyPaymentConfig) {
    return {
      vitrine: false,
      whatsapp: legacyPaymentConfig.whatsappEnabled ? legacyPaymentConfig.whatsappNumber || '' : '',
      pix: {
        chave: legacyPaymentConfig.pixEnabled ? legacyPaymentConfig.pixKey || '' : '',
        nome: normalizeEmvText(legacyPaymentConfig.pixReceiverName || '', 25),
        cidade: normalizeEmvText(legacyPaymentConfig.pixCity || '', 15),
      },
      cartao: {
        modo: null,
        link: '',
      },
    };
  }
  return {
    vitrine: false,
    whatsapp: '',
    pix: { chave: '', nome: '', cidade: '' },
    cartao: { modo: null, link: '' },
  };
}

export function inferPixKeyType(rawKey: string): PixKeyType {
  const trimmed = String(rawKey ?? '').trim();
  if (!trimmed) return 'aleatoria';
  if (trimmed.includes('@')) return 'email';
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmed)) {
    return 'aleatoria';
  }
  const digits = trimmed.replace(/\D/g, '');
  if (trimmed.startsWith('+') || (digits.length >= 10 && digits.length <= 13 && !/[.\-\/]/.test(trimmed))) {
    return 'telefone';
  }
  if (digits.length === 11 || digits.length === 14) return 'cpf_cnpj';
  return 'aleatoria';
}

export function getRecebimentoPublishMissing(rec: StoreRecebimento): string[] {
  if (rec.vitrine) return [];
  const missing: string[] = [];
  if (extractDigits(rec.whatsapp).length < 10) {
    missing.push('WhatsApp');
  }
  if (rec.cartao.modo === 'link_fixo' && !isValidHttpsUrl(rec.cartao.link)) {
    missing.push('link de pagamento (https)');
  }
  return missing;
}

export function hasStorePixKey(rec: StoreRecebimento): boolean {
  return String(rec.pix.chave || '').trim().length >= 3;
}

export function hasStoreWhatsApp(rec: StoreRecebimento): boolean {
  return extractDigits(rec.whatsapp || '').length >= 10;
}

export function pickRandomExampleRecebimento(): StoreRecebimento {
  const isVitrine = Math.random() < 0.25;
  const withPix = Math.random() < 0.6;
  const cardModes: StoreCardMode[] = [null, 'link_depois', 'link_fixo', 'maquininha'];
  const modo = cardModes[Math.floor(Math.random() * cardModes.length)];

  return {
    vitrine: isVitrine,
    whatsapp: '(11) 99999-0000',
    pix: withPix
      ? {
          chave: '00000000-0000-4000-8000-000000000000',
          nome: 'LOJA EXEMPLO',
          cidade: 'SAO PAULO',
        }
      : {
          chave: '',
          nome: '',
          cidade: '',
        },
    cartao: {
      modo,
      link: modo === 'link_fixo' ? 'https://exemplo.pagamento.local/checkout' : '',
    },
  };
}

export function getActiveStorePaymentMethods(
  config?: StorePaymentConfig | null,
  recebimento?: StoreRecebimento | null
): {
  hasWhatsApp: boolean;
  hasPix: boolean;
  hasAny: boolean;
} {
  if (recebimento) {
    if (recebimento.vitrine) return { hasWhatsApp: false, hasPix: false, hasAny: false };
    const hasWhatsApp = hasStoreWhatsApp(recebimento);
    const hasPix = hasStorePixKey(recebimento);
    return { hasWhatsApp, hasPix, hasAny: hasWhatsApp || hasPix };
  }
  const hasWhatsApp = Boolean(
    config?.whatsappEnabled && extractDigits(config?.whatsappNumber || '').length >= 10
  );
  const hasPix = Boolean(
    config?.pixEnabled &&
      String(config?.pixKey || '').trim().length >= 3 &&
      normalizeEmvText(config?.pixReceiverName || '', 25).length >= 1 &&
      normalizeEmvText(config?.pixCity || '', 15).length >= 1
  );
  return {
    hasWhatsApp,
    hasPix,
    hasAny: hasWhatsApp || hasPix,
  };
}

export function normalizePixKeyForEmv(keyType: PixKeyType, rawKey: string): string {
  const trimmed = String(rawKey ?? '').trim();
  if (!trimmed) return '';
  if (keyType === 'cpf_cnpj') {
    return trimmed.replace(/\D/g, '').slice(0, 14);
  }
  if (keyType === 'email') {
    return trimmed.toLowerCase().slice(0, 77);
  }
  if (keyType === 'telefone') {
    const digits = trimmed.replace(/\D/g, '');
    if (!digits) return '';
    if (trimmed.startsWith('+')) return `+${digits}`;
    if (digits.startsWith('55') && digits.length >= 12) return `+${digits}`;
    return `+55${digits}`;
  }
  return trimmed.slice(0, 77);
}

function emvField(id: string, value: string): string {
  const len = String(value.length).padStart(2, '0');
  return `${id}${len}${value}`;
}

/**
 * CRC16-CCITT (polinômio 0x1021, valor inicial 0xFFFF) exigido pelo padrão Pix EMV.
 */
export function computePixCrc16(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i += 1) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j += 1) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * Gera código Pix BR Code estático (padrão EMV / Banco Central do Brasil).
 */
export function buildPixBrCode(params: {
  keyType: PixKeyType;
  key: string;
  receiverName: string;
  city: string;
  amount: number;
  txid?: string;
}): string {
  const pixKey = normalizePixKeyForEmv(params.keyType, params.key);
  const merchantName = normalizeEmvText(params.receiverName, 25) || 'LOJA';
  const merchantCity = normalizeEmvText(params.city, 15) || 'SAO PAULO';
  const safeTxid =
    String(params.txid ?? '')
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 25) || '***';
  const safeAmount = Number.isFinite(params.amount) && params.amount > 0 ? params.amount.toFixed(2) : '';

  const merchantAccountInfo =
    emvField('00', 'br.gov.bcb.pix') +
    emvField('01', pixKey);

  const additionalData = emvField('05', safeTxid);

  let payload =
    emvField('00', '01') +
    emvField('01', '11') +
    emvField('26', merchantAccountInfo) +
    emvField('52', '0000') +
    emvField('53', '986');

  if (safeAmount) {
    payload += emvField('54', safeAmount);
  }

  payload +=
    emvField('58', 'BR') +
    emvField('59', merchantName) +
    emvField('60', merchantCity) +
    emvField('62', additionalData) +
    '6304';

  return payload + computePixCrc16(payload);
}

/**
 * Gera código curto e legível do pedido no formato PED-XXXX (ex.: PED-4F7K).
 */
export function generateShortOrderCode(): string {
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `PED-${suffix}`;
}

function formatMoneyBr(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

/**
 * Mensagem pronta para o botão "Conversar no WhatsApp" com todos os detalhes do pedido.
 */
export function buildOrderWhatsAppMessage(order: StoreOrder, storeName: string): string {
  const lines: string[] = [
    `Olá, ${storeName}! Fiz o pedido *${order.code}*:`,
    '',
  ];
  for (const item of order.itens) {
    const extras = [
      item.tamanho ? `Tam: ${item.tamanho}` : '',
      item.cor ? `Cor: ${item.cor}` : '',
      item.embalagemPresente ? 'Embalagem p/ presente' : '',
    ]
      .filter(Boolean)
      .join(', ');
    lines.push(
      `• ${item.qtd}x ${item.nome}${extras ? ` (${extras})` : ''} — ${formatMoneyBr(
        (item.preco + (item.embalagemPresente ? item.embalagemPresentePreco || 0 : 0)) * item.qtd
      )}`
    );
  }
  lines.push('');
  lines.push(`*Total:* ${formatMoneyBr(order.total)}`);
  lines.push(`*Nome:* ${order.cliente.nome}`);
  if (order.cliente.endereco) {
    lines.push(`*Endereço/Obs:* ${order.cliente.endereco}`);
  }
  return lines.join('\n');
}

/**
 * Mensagem pronta para o botão "Enviar comprovante no WhatsApp".
 */
export function buildReceiptWhatsAppMessage(order: StoreOrder, storeName: string): string {
  return `Olá, ${storeName}! Segue o comprovante do Pix referente ao pedido *${order.code}* no valor de *${formatMoneyBr(
    order.total
  )}*.`;
}
