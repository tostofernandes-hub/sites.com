/**
 * /client/components/SelfHostGuidePage.tsx
 * Guia "Publicar por conta própria" para cardápios e lojas.
 * Visual do app, textos mínimos em 16px, cards numerados com ícones de 48px
 * (sem capturas de tela de plataformas externas).
 */
import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  CloudUpload,
  Download,
  ExternalLink,
  FolderArchive,
  Globe,
  HelpCircle,
  Loader2,
  RefreshCw,
  Smartphone,
} from 'lucide-react';
import { getLargePhotoCached, getSiteThumbnailsCached } from '../lib/firestorePhotos.ts';
import { getFsPhotoItemId, isFsPhotoRef, sanitizePhotoDocId } from '../../shared/imageUrls.ts';
import type { FullMenu } from '../types.ts';

interface SelfHostGuidePageProps {
  menu: FullMenu;
  onBack: () => void;
}

export function SelfHostGuidePage({ menu, onBack }: SelfHostGuidePageProps) {
  const [hostTab, setHostTab] = useState<'netlify' | 'cloudflare'>('netlify');
  const [downloading, setDownloading] = useState(false);
  const [downloadDone, setDownloadDone] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleDownloadZip() {
    setDownloading(true);
    setDownloadDone(false);
    setErrorMsg(null);

    try {
      const fsItemIds: string[] = [];
      for (const cat of menu.categorias || []) {
        for (const item of cat.itens || []) {
          if (isFsPhotoRef(item.imagem_url)) {
            const refId = getFsPhotoItemId(item.imagem_url);
            if (refId) fsItemIds.push(refId);
          }
        }
      }

      let thumbMap: Record<string, string> = {};
      const largeMap: Record<string, string> = {};

      if (fsItemIds.length > 0 && menu.slug) {
        thumbMap = await getSiteThumbnailsCached(menu.slug);
        const uniqueIds = Array.from(new Set(fsItemIds));
        await Promise.all(
          uniqueIds.map(async (rawId) => {
            const safeId = sanitizePhotoDocId(rawId);
            const dataUrl = await getLargePhotoCached(menu.slug, rawId);
            if (dataUrl && safeId) {
              largeMap[safeId] = dataUrl;
            }
          })
        );
      }

      const res = await fetch('/api/export/self-host-zip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ menu, thumbMap, largeMap }),
      });

      if (!res.ok) {
        let serverError = 'Não foi possível gerar o arquivo ZIP agora.';
        try {
          const errBody = (await res.json()) as { error?: string };
          if (errBody?.error) serverError = errBody.error;
        } catch {
          // usa mensagem padrão
        }
        throw new Error(serverError);
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const safeSlug =
        String(menu.slug || 'site')
          .toLowerCase()
          .replace(/[^a-z0-9-]/g, '-') || 'site';
      a.href = url;
      a.download = `${safeSlug}-site-estatico.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setDownloadDone(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao baixar o arquivo ZIP.');
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-6 py-8 space-y-6 text-base leading-relaxed text-slate-800">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 h-[44px] rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-base font-semibold text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Voltar</span>
        </button>
      </div>

      <header className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Publicar por conta própria
        </h1>
        <p className="text-base text-slate-600">
          Baixe uma cópia completa de <strong className="text-slate-900">{menu.nome_restaurante}</strong> com o mesmo visual do site publicado e coloque no ar grátis.
        </p>
      </header>

      {/* Aviso fixo no topo */}
      <div
        role="note"
        className="flex items-start gap-4 p-5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950"
      >
        <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <p className="text-base font-semibold leading-relaxed pt-1">
          O site fica como está hoje. Para mudar algo, baixe de novo e envie de novo. Avaliações e carrinho não funcionam nesta versão.
        </p>
      </div>

      {/* Passo 1 */}
      <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs space-y-5">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
            <FolderArchive className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <div className="text-base font-bold text-slate-500">Passo 1</div>
            <h2 className="text-2xl font-bold text-slate-900">Baixe e descompacte seu site</h2>
          </div>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            disabled={downloading}
            onClick={() => void handleDownloadZip()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 h-[52px] min-h-[52px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-base font-bold cursor-pointer disabled:opacity-60 transition-colors"
          >
            {downloading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Download className="w-5 h-5" />
            )}
            <span>{downloading ? 'Preparando ZIP...' : 'Baixar meu site (ZIP)'}</span>
          </button>

          {downloadDone && (
            <div className="flex items-center gap-2 text-base font-semibold text-emerald-700">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>Download concluído! O arquivo inclui também o guia LEIA-ME.txt.</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-base font-medium text-red-800">
              {errorMsg}
            </div>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-4 pt-1">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <h3 className="text-base font-bold text-slate-900">Como descompactar no celular</h3>
            <p className="text-base text-slate-700">
              <strong>Android:</strong> abra o app Arquivos (Files), toque no arquivo ZIP e escolha &ldquo;Extrair&rdquo;.
            </p>
            <p className="text-base text-slate-700">
              <strong>iPhone:</strong> abra o app Arquivos e toque no ZIP. Uma pasta pronta será criada ao lado.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <h3 className="text-base font-bold text-slate-900">Como descompactar no computador</h3>
            <p className="text-base text-slate-700">
              <strong>Windows:</strong> clique com o botão direito no ZIP e escolha &ldquo;Extrair tudo...&rdquo;.
            </p>
            <p className="text-base text-slate-700">
              <strong>Mac:</strong> dê dois cliques no arquivo ZIP para criar a pasta descompactada.
            </p>
          </div>
        </div>
      </section>

      {/* Passo 2 */}
      <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs space-y-5">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
            <CloudUpload className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <div className="text-base font-bold text-slate-500">Passo 2</div>
            <h2 className="text-2xl font-bold text-slate-900">Escolha onde publicar grátis</h2>
          </div>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Plataformas gratuitas">
          <button
            type="button"
            role="tab"
            aria-selected={hostTab === 'netlify'}
            onClick={() => setHostTab('netlify')}
            className={`px-5 h-[48px] rounded-xl text-base font-bold cursor-pointer transition-colors ${
              hostTab === 'netlify'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
            }`}
          >
            Netlify Drop
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={hostTab === 'cloudflare'}
            onClick={() => setHostTab('cloudflare')}
            className={`px-5 h-[48px] rounded-xl text-base font-bold cursor-pointer transition-colors ${
              hostTab === 'cloudflare'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
            }`}
          >
            Cloudflare Pages
          </button>
        </div>

        {hostTab === 'netlify' ? (
          <div role="tabpanel" className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <ol className="list-decimal list-inside space-y-3 text-base text-slate-800">
              <li>
                Abra o endereço{' '}
                <a
                  href="https://app.netlify.com/drop"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-slate-900 underline"
                >
                  <span>app.netlify.com/drop</span>
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>
                .
              </li>
              <li>Arraste a pasta descompactada (a que tem o arquivo index.html) para a área de envio.</li>
              <li>Crie uma conta gratuita no Netlify para não perder o site depois.</li>
              <li>Copie o link gerado para divulgar aos seus clientes.</li>
            </ol>
          </div>
        ) : (
          <div role="tabpanel" className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <ol className="list-decimal list-inside space-y-3 text-base text-slate-800">
              <li>Crie uma conta gratuita na Cloudflare.</li>
              <li>No painel, abra a área <strong>Workers &amp; Pages</strong>.</li>
              <li>Crie um projeto escolhendo a opção <strong>Direct Upload</strong>.</li>
              <li>Envie a pasta descompactada e publique o projeto.</li>
              <li>Copie o endereço terminado em <strong>.pages.dev</strong>.</li>
            </ol>
          </div>
        )}
      </section>

      {/* Passo 3 */}
      <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs space-y-3">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
            <Smartphone className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <div className="text-base font-bold text-slate-500">Passo 3</div>
            <h2 className="text-2xl font-bold text-slate-900">Teste tudo no celular</h2>
          </div>
        </div>
        <p className="text-base text-slate-700">
          Abra o link publicado no seu celular e confira se as fotos carregaram bem, se os preços estão certos e se os botões de WhatsApp (quando houver) funcionam corretamente.
        </p>
      </section>

      {/* Passo 4 */}
      <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
            <RefreshCw className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <div className="text-base font-bold text-slate-500">Passo 4</div>
            <h2 className="text-2xl font-bold text-slate-900">Atualizar depois e domínio próprio</h2>
          </div>
        </div>
        <div className="space-y-3 text-base text-slate-700">
          <p>
            <strong>Para atualizar mais tarde:</strong> faça as mudanças aqui no editor, baixe um novo ZIP e envie a nova pasta no mesmo projeto do Netlify ou da Cloudflare Pages.
          </p>
          <p className="flex items-start gap-2.5">
            <Globe className="w-5 h-5 text-slate-700 shrink-0 mt-1" />
            <span>
              <strong>Domínio próprio (opcional, pago):</strong> se quiser um endereço como <em>seunegocio.com.br</em>, você pode comprar um domínio e conectá-lo nas configurações da plataforma.
            </span>
          </p>
        </div>
      </section>

      {/* FAQ curta */}
      <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-900 flex items-center justify-center shrink-0">
            <HelpCircle className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Perguntas rápidas</h2>
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <h3 className="text-base font-bold text-slate-900">Custa alguma coisa?</h3>
            <p className="text-base text-slate-700">
              Não. Tanto o Netlify Drop quanto o Cloudflare Pages têm plano gratuito para manter esse tipo de site no ar.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <h3 className="text-base font-bold text-slate-900">Posso apagar depois?</h3>
            <p className="text-base text-slate-700">
              Sim. Basta entrar no painel da plataforma onde você enviou a pasta e excluir o projeto quando quiser.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <h3 className="text-base font-bold text-slate-900">Preciso manter o sites.com?</h3>
            <p className="text-base text-slate-700">
              Não para manter a versão baixada no ar. Você só precisa voltar ao sites.com se quiser editar e baixar novas versões.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
