/**
 * /client/components/ImageModeSelector.tsx
 * Tela obrigatória do wizard: Escolha do Modo de Imagens (Opção A, B ou C) + 4ª Opção "Avaliações".
 * Funciona tanto para Cardápios de Comida quanto para os 4 tipos de Loja (Roupas, Joias, Pet Shop, Cosméticos).
 */
import { useEffect, useState } from 'react';
import {
  Check,
  ImageOff,
  Images,
  MessageSquareOff,
  RefreshCw,
  Search,
  ShoppingBag,
  SkipForward,
  Star,
  Upload,
  Utensils,
} from 'lucide-react';
import { api } from '../lib/api.ts';
import { uploadImageWithLimit } from '../lib/firebase.ts';
import {
  compressPhotoTwoVersions,
  dataUrlToFile,
  formatMbPtBr,
  MAX_ORIGINAL_FILE_BYTES,
  MAX_SITE_PHOTOS_BYTES,
  QUOTA_EXCEEDED_MESSAGE,
} from '../lib/imageCompression.ts';
import { useFirebaseAuth } from '../lib/FirebaseProvider.tsx';
import { formatBRL } from '../lib/adaptiveScale.ts';
import type { ImageMode, MenuCategory, StockPhotoOption, StoreType } from '../types.ts';
import { getStoreConfig } from '../../shared/storeTypes.ts';

interface ImageModeSelectorProps {
  storeType?: StoreType;
  imageMode: ImageMode;
  onChangeMode: (mode: ImageMode) => void;
  reviewsEnabled: boolean;
  onChangeReviewsEnabled: (enabled: boolean) => void;
  accentColor: string;
  categories: MenuCategory[];
  onUpdateCategories: (cats: MenuCategory[]) => void;
  onNext: () => void;
  onBack: () => void;
}

export function ImageModeSelector({
  storeType = 'food',
  imageMode,
  onChangeMode,
  reviewsEnabled,
  onChangeReviewsEnabled,
  accentColor,
  categories,
  onUpdateCategories,
  onNext,
  onBack,
}: ImageModeSelectorProps) {
  const storeConfig = getStoreConfig(storeType);
  const [loadingAutoAll, setLoadingAutoAll] = useState(false);
  const [optionsByItemKey, setOptionsByItemKey] = useState<Record<string, StockPhotoOption[]>>({});
  const [loadingKeys, setLoadingKeys] = useState<Record<string, boolean>>({});
  const [searchTerms, setSearchTerms] = useState<Record<string, string>>({});
  const { firebaseUser } = useFirebaseAuth();
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [uploadedBytesByKey, setUploadedBytesByKey] = useState<Record<string, number>>({});
  const totalUploadedBytes = Object.values(uploadedBytesByKey).reduce((sum, n) => sum + n, 0);
  const quotaPct = Math.min(100, Math.round((totalUploadedBytes / MAX_SITE_PHOTOS_BYTES) * 100));

  const flatItems = categories.flatMap((cat, catIdx) =>
    cat.itens.map((item, itemIdx) => ({
      key: `${catIdx}-${itemIdx}`,
      catIdx,
      itemIdx,
      categoryName: cat.nome,
      item,
    }))
  );

  const withPhotoCount = flatItems.filter((f) => Boolean(f.item.imagem_url)).length;
  const withoutPhotoCount = flatItems.length - withPhotoCount;

  useEffect(() => {
    if (imageMode !== 'pick') return;
    let cancelled = false;

    async function preloadOptions() {
      const priorTopUrls = new Set<string>(
        flatItems.map((f) => f.item.imagem_url).filter((u): u is string => Boolean(u))
      );

      for (const entry of flatItems) {
        if (optionsByItemKey[entry.key] || loadingKeys[entry.key]) continue;
        setLoadingKeys((prev) => ({ ...prev, [entry.key]: true }));
        try {
          const excludeForThisItem = Array.from(priorTopUrls).filter(
            (u) => u !== entry.item.imagem_url
          );
          const { photos } = await api.searchImages(entry.item.nome, 8, {
            category: entry.categoryName,
            exclude: excludeForThisItem,
            storeType,
          });
          if (photos[0]?.url) {
            priorTopUrls.add(photos[0].url);
          }
          if (!cancelled) {
            setOptionsByItemKey((prev) => ({ ...prev, [entry.key]: photos }));
          }
        } catch {
          // Mantém lista vazia em caso de falha pontual
        } finally {
          if (!cancelled) {
            setLoadingKeys((prev) => ({ ...prev, [entry.key]: false }));
          }
        }
      }
    }

    void preloadOptions();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageMode, categories.length, storeType]);

  async function handleSelectModeA() {
    onChangeMode('all');
    setErrorMsg(null);
    setLoadingAutoAll(true);
    try {
      const usedUrls: string[] = [];
      const updatedCats: MenuCategory[] = [];

      for (const cat of categories) {
        const updatedItems = [];
        for (const item of cat.itens) {
          if (item.imagem_url && item.imagem_fonte === 'upload') {
            usedUrls.push(item.imagem_url);
            updatedItems.push(item);
            continue;
          }
          const { photos } = await api.searchImages(item.nome, 8, {
            category: cat.nome,
            exclude: usedUrls,
            storeType,
          });
          const picked =
            storeType === 'petshop'
              ? photos.find((p) => !usedUrls.includes(p.url))
              : photos.find((p) => !usedUrls.includes(p.url)) || photos[0];
          if (picked?.url) {
            usedUrls.push(picked.url);
          }
          updatedItems.push({
            ...item,
            imagem_url: picked?.url || '',
            imagem_fonte: (picked?.url ? 'stock' : 'none') as 'stock' | 'none',
          });
        }
        updatedCats.push({ ...cat, itens: updatedItems });
      }
      onUpdateCategories(updatedCats);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao buscar imagens.');
    } finally {
      setLoadingAutoAll(false);
    }
  }

  function handleSelectModeB() {
    onChangeMode('none');
    setErrorMsg(null);
    const cleared = categories.map((cat) => ({
      ...cat,
      itens: cat.itens.map((item) => ({
        ...item,
        imagem_url: '',
        imagem_fonte: 'none' as const,
      })),
    }));
    onUpdateCategories(cleared);
  }

  function handleSelectModeC() {
    onChangeMode('pick');
    setErrorMsg(null);
  }

  function setItemImage(
    catIdx: number,
    itemIdx: number,
    url: string,
    source: 'none' | 'stock' | 'upload'
  ) {
    const next = categories.map((cat, cI) =>
      cI !== catIdx
        ? cat
        : {
            ...cat,
            itens: cat.itens.map((it, iI) =>
              iI !== itemIdx ? it : { ...it, imagem_url: url, imagem_fonte: source }
            ),
          }
    );
    onUpdateCategories(next);
  }

  async function handleResearchItem(key: string, dishName: string, categoryName: string) {
    const q = (searchTerms[key] || dishName).trim();
    const otherSelectedUrls = flatItems
      .filter((f) => f.key !== key && Boolean(f.item.imagem_url))
      .map((f) => f.item.imagem_url as string);

    setLoadingKeys((prev) => ({ ...prev, [key]: true }));
    try {
      const { photos } = await api.searchImages(q, 8, {
        category: categoryName,
        exclude: otherSelectedUrls,
        storeType,
      });
      setOptionsByItemKey((prev) => ({ ...prev, [key]: photos }));
    } finally {
      setLoadingKeys((prev) => ({ ...prev, [key]: false }));
    }
  }

  async function handleUploadOwnPhoto(catIdx: number, itemIdx: number, key: string, file: File) {
    setErrorMsg(null);
    if (file.size > MAX_ORIGINAL_FILE_BYTES) {
      setErrorMsg('A imagem original deve ter no máximo 10 MB.');
      return;
    }
    setUploadingKey(key);
    try {
      const compressed = await compressPhotoTwoVersions(file);
      const prevBytes = uploadedBytesByKey[key] || 0;
      if (totalUploadedBytes - prevBytes + compressed.totalBytes > MAX_SITE_PHOTOS_BYTES) {
        setErrorMsg(QUOTA_EXCEEDED_MESSAGE);
        return;
      }
      const compressedFile = dataUrlToFile(compressed.largeDataUrl, `img-${Date.now()}`);
      const { url } = await uploadImageWithLimit(compressedFile, firebaseUser?.uid);
      setUploadedBytesByKey((prev) => ({ ...prev, [key]: compressed.totalBytes }));
      setItemImage(catIdx, itemIdx, url, 'upload');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao enviar foto.');
    } finally {
      setUploadingKey(null);
    }
  }

  const PlaceholderIcon = storeConfig.isStore ? ShoppingBag : Utensils;
  const searchPlaceholderHint = storeConfig.isStore
    ? `Termo em inglês (ex: ${storeConfig.imageSearchKeywords[0] || 'product'})...`
    : 'Termo exato (ex: bolinho de bacalhau)...';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            {storeConfig.isStore
              ? 'Escolha o Modo de Imagens da Loja'
              : 'Escolha o Modo de Imagens do Cardápio'}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            {storeConfig.isStore
              ? 'Busque automaticamente fotos dos produtos no banco de imagens, envie fotos próprias ou publique sem imagem.'
              : 'O sites.com nunca gera imagens por IA. Busque por termos exatos no banco de imagens, envie fotos próprias ou publique no layout sem imagem.'}
          </p>
        </div>
        <div className="text-xs font-mono tabular-nums text-slate-600 bg-slate-100 px-3 py-2 rounded-lg shrink-0">
          {withPhotoCount} com foto · {withoutPhotoCount} sem foto
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          {errorMsg}
        </div>
      )}

      {totalUploadedBytes > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-800 tabular-nums">
              Fotos: {formatMbPtBr(totalUploadedBytes)} de 3 MB
            </span>
            {totalUploadedBytes >= MAX_SITE_PHOTOS_BYTES && (
              <span className="font-semibold text-red-700">{QUOTA_EXCEEDED_MESSAGE}</span>
            )}
          </div>
          <div className="w-full h-[6px] rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-[6px] rounded-full transition-all ${
                quotaPct >= 95 ? 'bg-red-600' : quotaPct >= 80 ? 'bg-amber-500' : 'bg-emerald-600'
              }`}
              style={{ width: `${quotaPct}%` }}
            />
          </div>
        </div>
      )}

      {/* 3 OPÇÕES PRINCIPAIS DE IMAGEM */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={handleSelectModeA}
          className={`text-left p-5 rounded-xl border-2 transition-all cursor-pointer ${
            imageMode === 'all'
              ? 'bg-slate-900 text-white'
              : 'border-slate-200 bg-white hover:border-slate-400 text-slate-900'
          }`}
          style={
            imageMode === 'all'
              ? { borderColor: accentColor, boxShadow: `0 0 0 2px ${accentColor}33, 0 10px 24px ${accentColor}1f` }
              : undefined
          }
        >
          <div className="flex items-center justify-between mb-3">
            <span
              className="text-xs font-bold uppercase tracking-wider"
              style={imageMode === 'all' ? { color: accentColor } : { opacity: 0.75 }}
            >
              Opção A
            </span>
            <Images className="w-5 h-5" style={imageMode === 'all' ? { color: accentColor } : undefined} />
          </div>
          <div className="text-base font-bold mb-1">Todas as imagens</div>
          <p className={`text-xs leading-relaxed ${imageMode === 'all' ? 'text-slate-300' : 'text-slate-600'}`}>
            Busca automática com palavras-chave precisas e deduplicação para atribuir fotos distintas a cada {storeConfig.texts.itemSingular}.
          </p>
          {loadingAutoAll && imageMode === 'all' && (
            <div className="mt-3 text-xs font-semibold flex items-center gap-1.5" style={{ color: accentColor }}>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Buscando fotos para {flatItems.length} {storeConfig.texts.itemPlural}...</span>
            </div>
          )}
        </button>

        <button
          type="button"
          onClick={handleSelectModeB}
          className={`text-left p-5 rounded-xl border-2 transition-all cursor-pointer ${
            imageMode === 'none'
              ? 'bg-slate-900 text-white'
              : 'border-slate-200 bg-white hover:border-slate-400 text-slate-900'
          }`}
          style={
            imageMode === 'none'
              ? { borderColor: accentColor, boxShadow: `0 0 0 2px ${accentColor}33, 0 10px 24px ${accentColor}1f` }
              : undefined
          }
        >
          <div className="flex items-center justify-between mb-3">
            <span
              className="text-xs font-bold uppercase tracking-wider"
              style={imageMode === 'none' ? { color: accentColor } : { opacity: 0.75 }}
            >
              Opção B
            </span>
            <ImageOff className="w-5 h-5" style={imageMode === 'none' ? { color: accentColor } : undefined} />
          </div>
          <div className="text-base font-bold mb-1">Sem imagens (Layout limpo)</div>
          <p className={`text-xs leading-relaxed ${imageMode === 'none' ? 'text-slate-300' : 'text-slate-600'}`}>
            Remove o espaço reservado de foto: os cards exibem Nome, Descrição e Preço em 100% da largura.
          </p>
        </button>

        <button
          type="button"
          onClick={handleSelectModeC}
          className={`text-left p-5 rounded-xl border-2 transition-all cursor-pointer ${
            imageMode === 'pick'
              ? 'bg-slate-900 text-white'
              : 'border-slate-200 bg-white hover:border-slate-400 text-slate-900'
          }`}
          style={
            imageMode === 'pick'
              ? { borderColor: accentColor, boxShadow: `0 0 0 2px ${accentColor}33, 0 10px 24px ${accentColor}1f` }
              : undefined
          }
        >
          <div className="flex items-center justify-between mb-3">
            <span
              className="text-xs font-bold uppercase tracking-wider"
              style={imageMode === 'pick' ? { color: accentColor } : { opacity: 0.75 }}
            >
              Opção C
            </span>
            <Check className="w-5 h-5" style={imageMode === 'pick' ? { color: accentColor } : undefined} />
          </div>
          <div className="text-base font-bold mb-1">
            {storeConfig.isStore ? 'Escolher produto por produto' : 'Escolher imagem por imagem'}
          </div>
          <p className={`text-xs leading-relaxed ${imageMode === 'pick' ? 'text-slate-300' : 'text-slate-600'}`}>
            Veja sugestões de fotos para cada {storeConfig.texts.itemSingular}, escolha com 1 clique, pule ou envie foto própria.
          </p>
        </button>
      </div>

      {/* 4ª OPÇÃO: AVALIAÇÕES */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Opção D · Avaliações
            </div>
            <h3 className="text-base font-bold text-slate-900 mt-0.5">
              {storeConfig.isStore
                ? 'Avaliações dos Clientes na Loja'
                : 'Avaliações dos Clientes no Cardápio'}
            </h3>
          </div>
          <span className="text-xs text-slate-500">
            Define se os clientes podem ver e enviar estrelas e comentários.
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => onChangeReviewsEnabled(true)}
            className={`text-left p-5 rounded-xl border-2 transition-all cursor-pointer ${
              reviewsEnabled
                ? 'bg-slate-900 text-white'
                : 'border-slate-200 bg-white hover:border-slate-400 text-slate-900'
            }`}
            style={
              reviewsEnabled
                ? { borderColor: accentColor, boxShadow: `0 0 0 2px ${accentColor}33, 0 10px 24px ${accentColor}1f` }
                : undefined
            }
          >
            <div className="flex items-center justify-between mb-3">
              <span
                className="text-xs font-bold uppercase tracking-wider"
                style={reviewsEnabled ? { color: accentColor } : { opacity: 0.75 }}
              >
                Padrão
              </span>
              <Star className="w-5 h-5" style={reviewsEnabled ? { color: accentColor } : undefined} />
            </div>
            <div className="text-base font-bold mb-1">Com avaliações</div>
            <p className={`text-xs leading-relaxed ${reviewsEnabled ? 'text-slate-300' : 'text-slate-600'}`}>
              Exibe estrelas e média nos cards e libera a avaliação real dos clientes no modal de detalhes.
            </p>
          </button>

          <button
            type="button"
            onClick={() => onChangeReviewsEnabled(false)}
            className={`text-left p-5 rounded-xl border-2 transition-all cursor-pointer ${
              !reviewsEnabled
                ? 'bg-slate-900 text-white'
                : 'border-slate-200 bg-white hover:border-slate-400 text-slate-900'
            }`}
            style={
              !reviewsEnabled
                ? { borderColor: accentColor, boxShadow: `0 0 0 2px ${accentColor}33, 0 10px 24px ${accentColor}1f` }
                : undefined
            }
          >
            <div className="flex items-center justify-between mb-3">
              <span
                className="text-xs font-bold uppercase tracking-wider"
                style={!reviewsEnabled ? { color: accentColor } : { opacity: 0.75 }}
              >
                Minimalista
              </span>
              <MessageSquareOff
                className="w-5 h-5"
                style={!reviewsEnabled ? { color: accentColor } : undefined}
              />
            </div>
            <div className="text-base font-bold mb-1">Sem avaliações</div>
            <p className={`text-xs leading-relaxed ${!reviewsEnabled ? 'text-slate-300' : 'text-slate-600'}`}>
              Oculta estrelas, médias, formulário e lista de comentários nos cards e no modal, ajustando o layout automaticamente.
            </p>
          </button>
        </div>
      </div>

      {/* RESUMO DA OPÇÃO A */}
      {imageMode === 'all' && !loadingAutoAll && (
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-sm font-semibold text-slate-900 mb-3">
            Prévia das imagens atribuídas automaticamente ({withPhotoCount} {storeConfig.texts.itemPlural})
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {flatItems.map((entry) => (
              <div key={entry.key} className="border border-slate-200 rounded-lg p-2 bg-slate-50">
                <div className="aspect-square rounded-md overflow-hidden bg-[#121215] flex items-center justify-center mb-1.5 text-amber-400/80">
                  {entry.item.imagem_url ? (
                    <img
                      src={entry.item.imagem_url}
                      alt={entry.item.nome}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <PlaceholderIcon className="w-5 h-5" />
                  )}
                </div>
                <div className="text-[11px] font-semibold text-slate-800 truncate">{entry.item.nome}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* RESUMO DA OPÇÃO B */}
      {imageMode === 'none' && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-sm text-slate-700">
          Modo <strong>Sem imagens</strong> ativo. Os {flatItems.length} {storeConfig.texts.itemPlural} serão renderizados em cards editoriais de largura total (sem caixa de imagem ou ícone de placeholder).
        </div>
      )}

      {/* INTERFACE DA OPÇÃO C */}
      {imageMode === 'pick' && (
        <div className="space-y-4">
          {flatItems.map((entry) => {
            const options = optionsByItemKey[entry.key] || [];
            const isLoading = Boolean(loadingKeys[entry.key]);
            const selectedUrl = entry.item.imagem_url;
            const isUploaded = entry.item.imagem_fonte === 'upload' && Boolean(selectedUrl);

            return (
              <div
                key={entry.key}
                className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-500 font-medium">{entry.categoryName}</div>
                    <div className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <span>{entry.item.nome}</span>
                      <span className="text-xs font-mono tabular-nums text-slate-600">
                        {formatBRL(entry.item.preco)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden">
                      <input
                        type="text"
                        value={searchTerms[entry.key] ?? entry.item.nome}
                        onChange={(e) =>
                          setSearchTerms((prev) => ({ ...prev, [entry.key]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            void handleResearchItem(entry.key, entry.item.nome, entry.categoryName);
                          }
                        }}
                        placeholder={searchPlaceholderHint}
                        className="px-2.5 py-1.5 text-xs text-slate-800 outline-none w-48"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          void handleResearchItem(entry.key, entry.item.nome, entry.categoryName)
                        }
                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                        title="Buscar novas opções"
                      >
                        <Search className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setItemImage(entry.catIdx, entry.itemIdx, '', 'none')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                        !selectedUrl
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <SkipForward className="w-3.5 h-3.5" />
                      <span>Pular este {storeConfig.texts.itemSingular}</span>
                    </button>

                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {uploadingKey === entry.key ? 'Enviando...' : 'Enviar foto própria'}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            void handleUploadOwnPhoto(entry.catIdx, entry.itemIdx, entry.key, file);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {isLoading && options.length === 0 ? (
                    <div className="col-span-2 sm:col-span-4 py-6 text-xs text-slate-500">
                      Buscando sugestões compatíveis no banco de imagens...
                    </div>
                  ) : options.length === 0 ? (
                    <div className="col-span-2 sm:col-span-4 py-5 px-4 rounded-xl bg-[#141417] text-slate-300 text-xs flex items-center gap-3">
                      <span className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center text-amber-400 shrink-0">
                        <PlaceholderIcon className="w-4 h-4" />
                      </span>
                      <span>
                        Nenhuma foto compatível encontrada. Será exibido o ícone elegante em fundo escuro ou envie uma foto própria.
                      </span>
                    </div>
                  ) : (
                    options.map((opt) => {
                      const isSelected = selectedUrl === opt.url;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setItemImage(entry.catIdx, entry.itemIdx, opt.url, 'stock')
                          }
                          className={`group text-left rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                            isSelected
                              ? 'border-slate-900 ring-2 ring-slate-900/15'
                              : 'border-slate-200 hover:border-slate-400'
                          }`}
                        >
                          <div className="relative aspect-square bg-slate-100">
                            <img
                              src={opt.thumbUrl}
                              alt={opt.alt}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                            {isSelected && (
                              <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center">
                                <Check className="w-3.5 h-3.5" />
                              </span>
                            )}
                          </div>
                          <div className="p-2 text-[11px] text-slate-600 truncate">
                            {opt.author}
                          </div>
                        </button>
                      );
                    })
                  )}

                  {isUploaded && (
                    <div className="rounded-xl overflow-hidden border-2 border-slate-900">
                      <div className="relative aspect-square bg-slate-100">
                        <img
                          src={selectedUrl}
                          alt={entry.item.nome}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      </div>
                      <div className="p-2 text-[11px] font-semibold text-slate-900 truncate">
                        Foto própria enviada
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Rodapé de navegação do wizard */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
        >
          Voltar à Prévia ({storeConfig.texts.itemPlural})
        </button>
        <button
          type="button"
          disabled={loadingAutoAll}
          onClick={onNext}
          className="px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
        >
          Continuar para Modelo Visual
        </button>
      </div>
    </div>
  );
}
