/**
 * /client/components/PublishModal.tsx
 * Janela de publicação com um clique:
 * - Link público completo (/m/:slug)
 * - Botão "Copiar link"
 * - Botão "Compartilhar" (Web Share API com fallback)
 * - QR Code do link (com download PNG)
 * - Botão "Abrir"
 * - Ações "Atualizar publicação" e "Despublicar" quando já publicado
 */
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  EyeOff,
  Loader2,
  RefreshCw,
  Share2,
  X,
} from 'lucide-react';
import type { FullMenu, MenuSummary } from '../types.ts';

interface PublishModalProps {
  menu: MenuSummary | FullMenu;
  isOpen: boolean;
  routePrefix?: '/m' | '/a';
  isPublishing?: boolean;
  isUnpublishing?: boolean;
  error?: string | null;
  onClose: () => void;
  onRepublish?: () => void;
  onUnpublish?: () => void;
}

export function PublishModal({
  menu,
  isOpen,
  routePrefix = '/m',
  isPublishing = false,
  isUnpublishing = false,
  error = null,
  onClose,
  onRepublish,
  onUnpublish,
}: PublishModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [shareNote, setShareNote] = useState<string | null>(null);

  const publicUrl =
    typeof window !== 'undefined' && menu.slug
      ? `${window.location.origin}${routePrefix}/${menu.slug}`
      : `${routePrefix}/${menu.slug}`;

  useEffect(() => {
    if (!isOpen || !menu.slug || !menu.publicado) {
      setQrDataUrl('');
      return;
    }
    let cancelled = false;
    void QRCode.toDataURL(publicUrl, { width: 320, margin: 2 })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, menu.slug, menu.publicado, publicUrl]);

  useEffect(() => {
    if (!isOpen) return;
    setCopied(false);
    setShareNote(null);
  }, [isOpen, publicUrl]);

  if (!isOpen) return null;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setShareNote(null);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setShareNote('Não foi possível copiar automaticamente.');
    }
  }

  async function handleShare() {
    setShareNote(null);
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: menu.nome_restaurante,
          text: `Confira ${menu.nome_restaurante} no sites.com`,
          url: publicUrl,
        });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
      }
    }
    await handleCopy();
    setShareNote('Link copiado para compartilhar!');
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="publish-modal-title"
        className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 id="publish-modal-title" className="text-lg font-bold text-slate-900 truncate">
              {isPublishing
                ? 'Publicando...'
                : menu.publicado
                  ? 'Site publicado!'
                  : 'Publicação'}
            </h3>
            <p className="text-xs text-slate-500 truncate mt-0.5">{menu.nome_restaurante}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {isPublishing ? (
          <div className="py-10 flex flex-col items-center justify-center gap-3 text-center">
            <Loader2 className="w-8 h-8 text-slate-900 animate-spin" />
            <p className="text-sm font-semibold text-slate-800">
              Salvando dados e gerando link público...
            </p>
            <p className="text-xs text-slate-500">Isso leva apenas alguns instantes.</p>
          </div>
        ) : menu.publicado ? (
          <>
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-700">Link público</div>
              <div className="text-xs font-mono text-slate-800 break-all bg-slate-50 p-3 rounded-xl border border-slate-200 select-all">
                {publicUrl}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copiado!' : 'Copiar link'}</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Compartilhar</span>
              </button>

              <a
                href={`${routePrefix}/${menu.slug}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white"
              >
                <span>Abrir</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {shareNote && (
              <p className="text-xs font-medium text-emerald-700 text-center">{shareNote}</p>
            )}

            {qrDataUrl && (
              <div className="flex flex-col items-center gap-2.5 pt-2 border-t border-slate-100">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <img
                    src={qrDataUrl}
                    alt={`QR Code de ${menu.nome_restaurante}`}
                    className="w-44 h-44"
                  />
                </div>
                <a
                  href={qrDataUrl}
                  download={`${menu.slug}-qrcode.png`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 underline"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Baixar QR Code (PNG)</span>
                </a>
              </div>
            )}

            {(onRepublish || onUnpublish) && (
              <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                {onRepublish && (
                  <button
                    type="button"
                    disabled={isPublishing || isUnpublishing}
                    onClick={onRepublish}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Atualizar publicação</span>
                  </button>
                )}
                {onUnpublish && (
                  <button
                    type="button"
                    disabled={isPublishing || isUnpublishing}
                    onClick={onUnpublish}
                    className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-red-200 bg-white hover:bg-red-50 text-xs font-semibold text-red-700 cursor-pointer disabled:opacity-50"
                  >
                    {isUnpublishing ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5" />
                    )}
                    <span>{isUnpublishing ? 'Despublicando...' : 'Despublicar'}</span>
                  </button>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="py-4 text-center space-y-3">
            <p className="text-sm text-slate-600">Este site está em modo rascunho.</p>
            {onRepublish && (
              <button
                type="button"
                onClick={onRepublish}
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
              >
                Publicar agora
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
