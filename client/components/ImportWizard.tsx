/**
 * /client/components/ImportWizard.tsx
 * Wizard de Criação em 3 etapas reutilizado por Cardápios e pelos 4 tipos de Loja (Roupas, Joias, Pet Shop, Cosméticos):
 * 1) Importação (.txt/.csv ou texto) -> Analisar com IA (Gemini) -> Prévia Editável
 * 2) Escolha do Modo de Imagens + 4ª opção "Avaliações"
 * 3) Identidade & Escolha entre os 5 Modelos Visuais -> Publicar
 */
import { useEffect, useState } from 'react';
import { FileText, Plus, Sparkles, Trash2, Upload } from 'lucide-react';
import { api } from '../lib/api.ts';
import { useFirebaseAuth } from '../lib/FirebaseProvider.tsx';
import { createMenuInFirestore } from '../lib/firestoreMenus.ts';
import { getAdaptiveScale } from '../lib/adaptiveScale.ts';
import { ImageModeSelector } from './ImageModeSelector.tsx';
import { StorePaymentSettingsCard } from './StorePaymentSettingsCard.tsx';
import {
  DEFAULT_STORE_RECEBIMENTO,
  getRecebimentoPublishMissing,
  type StoreRecebimento,
} from '../../shared/storeOrders.ts';
import {
  THEME_CATALOG,
  type FullMenu,
  type ImageMode,
  type MenuCategory,
  type StoreType,
  type ThemeModel,
} from '../types.ts';
import { getStoreConfig, resolveStoreVisualModel } from '../../shared/storeTypes.ts';

interface ImportWizardProps {
  storeType: StoreType;
  onMenuCreated: (menu: FullMenu) => void;
  onCancel: () => void;
}

export function ImportWizard({ storeType, onMenuCreated, onCancel }: ImportWizardProps) {
  const { firebaseUser, isAuthenticated } = useFirebaseAuth();
  const storeConfig = getStoreConfig(storeType);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [importTab, setImportTab] = useState<'paste' | 'file'>('paste');
  const [rawText, setRawText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parsingAi, setParsingAi] = useState(false);
  const [savingMenu, setSavingMenu] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [nomeRestaurante, setNomeRestaurante] = useState('');
  const [subtitulo, setSubtitulo] = useState('');
  const [descricaoExperiencia, setDescricaoExperiencia] = useState('');
  const [endereco, setEndereco] = useState('');
  const [horario, setHorario] = useState('');
  const initialStoreModel = resolveStoreVisualModel(storeType);
  const [themeModel, setThemeModel] = useState<ThemeModel>(
    initialStoreModel ? initialStoreModel.baseTheme : storeConfig.defaultTheme
  );
  const [visualModelId, setVisualModelId] = useState<string>(initialStoreModel ? initialStoreModel.id : '');
  const [corDestaque, setCorDestaque] = useState(
    initialStoreModel ? initialStoreModel.accent : storeConfig.colors.accent
  );
  const [imageMode, setImageMode] = useState<ImageMode>('pick');
  const [reviewsEnabled, setReviewsEnabled] = useState<boolean>(true);
  const [recebimento, setRecebimento] = useState<StoreRecebimento>(DEFAULT_STORE_RECEBIMENTO);
  const [categories, setCategories] = useState<MenuCategory[]>([]);

  // Ao trocar de módulo (aba), reinicia defaults coerentes com o tipo selecionado
  useEffect(() => {
    const cfg = getStoreConfig(storeType);
    const model = resolveStoreVisualModel(storeType);
    setThemeModel(model ? model.baseTheme : cfg.defaultTheme);
    setVisualModelId(model ? model.id : '');
    setCorDestaque(model ? model.accent : cfg.colors.accent);
    setRawText('');
    setSelectedFile(null);
    setCategories([]);
    setNomeRestaurante('');
    setSubtitulo('');
    setRecebimento(DEFAULT_STORE_RECEBIMENTO);
    setStep(1);
    setErrorMsg(null);
  }, [storeType]);

  async function handleAnalyzeWithAI() {
    setErrorMsg(null);
    if (importTab === 'paste' && !rawText.trim()) {
      setErrorMsg(`Cole a lista de ${storeConfig.texts.itemPlural} e preços antes de analisar com a IA.`);
      return;
    }
    if (importTab === 'file' && !selectedFile) {
      setErrorMsg('Selecione um arquivo .txt ou .csv antes de analisar.');
      return;
    }

    setParsingAi(true);
    try {
      const parsed = await api.parseMenuText({
        text: importTab === 'paste' ? rawText : undefined,
        file: importTab === 'file' ? selectedFile : undefined,
        themeModel,
        storeType,
      });
      setCategories(parsed.categorias);
      if (!nomeRestaurante.trim() && parsed.nome_restaurante_sugerido) {
        setNomeRestaurante(parsed.nome_restaurante_sugerido);
      }
      if (!subtitulo.trim() && parsed.subtitulo_sugerido) {
        setSubtitulo(parsed.subtitulo_sugerido);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Falha ao estruturar dados com a IA.');
    } finally {
      setParsingAi(false);
    }
  }

  function updateCategoryField(catIdx: number, field: keyof MenuCategory, value: string) {
    setCategories((prev) =>
      prev.map((cat, idx) => (idx === catIdx ? { ...cat, [field]: value } : cat))
    );
  }

  function updateItemField(
    catIdx: number,
    itemIdx: number,
    field: 'nome' | 'descricao' | 'preco' | 'mais_pedido' | 'especialidade',
    value: string | number | boolean
  ) {
    setCategories((prev) =>
      prev.map((cat, cIdx) =>
        cIdx !== catIdx
          ? cat
          : {
              ...cat,
              itens: cat.itens.map((it, iIdx) => (iIdx !== itemIdx ? it : { ...it, [field]: value })),
            }
      )
    );
  }

  function addItemToCategory(catIdx: number) {
    setCategories((prev) =>
      prev.map((cat, cIdx) =>
        cIdx !== catIdx
          ? cat
          : {
              ...cat,
              itens: [
                ...cat.itens,
                {
                  nome: storeConfig.texts.newItemDefaultName,
                  descricao: '',
                  preco: 0,
                  imagem_url: '',
                  imagem_fonte: 'none',
                  mais_pedido: false,
                  especialidade: false,
                },
              ],
            }
      )
    );
  }

  function addSuggestedCategory(categoryName: string) {
    const exists = categories.some((c) => c.nome.toLowerCase() === categoryName.toLowerCase());
    if (exists) return;
    setCategories((prev) => [
      ...prev,
      {
        nome: categoryName,
        nome_traduzido: '',
        icone: storeConfig.isStore ? storeConfig.categoryIconKey : 'utensils',
        descricao: '',
        itens: [
          {
            nome: storeConfig.texts.newItemDefaultName,
            descricao: '',
            preco: 0,
            imagem_url: '',
            imagem_fonte: 'none',
            mais_pedido: false,
            especialidade: false,
          },
        ],
      },
    ]);
  }

  function removeItem(catIdx: number, itemIdx: number) {
    setCategories((prev) =>
      prev.map((cat, cIdx) =>
        cIdx !== catIdx
          ? cat
          : { ...cat, itens: cat.itens.filter((_, iIdx) => iIdx !== itemIdx) }
      )
    );
  }

  const recebimentoMissing = storeConfig.isStore ? getRecebimentoPublishMissing(recebimento) : [];

  async function handlePublish(publishImmediately: boolean) {
    setErrorMsg(null);
    if (!nomeRestaurante.trim()) {
      setErrorMsg(storeConfig.isStore ? 'Informe o nome da loja.' : 'Informe o nome do restaurante.');
      return;
    }
    if (categories.length === 0) {
      setErrorMsg(`Analise ou adicione ao menos uma categoria com ${storeConfig.texts.itemPlural}.`);
      return;
    }
    if (publishImmediately && storeConfig.isStore && recebimentoMissing.length > 0) {
      setErrorMsg(`Falta: ${recebimentoMissing.join(', ')}`);
      return;
    }

    setSavingMenu(true);
    try {
      const activeStoreModel = storeConfig.isStore
        ? resolveStoreVisualModel(storeType, visualModelId)
        : null;
      const createPayload = {
        store_type: storeType,
        nome_restaurante: nomeRestaurante.trim(),
        subtitulo: subtitulo.trim(),
        descricao_experiencia: descricaoExperiencia.trim(),
        endereco: endereco.trim(),
        horario_funcionamento: horario.trim(),
        modelo_tema: activeStoreModel ? activeStoreModel.baseTheme : themeModel,
        visual_model: activeStoreModel ? activeStoreModel.id : '',
        cor_destaque: activeStoreModel ? activeStoreModel.accent : corDestaque,
        modo_imagem: imageMode,
        reviewsEnabled,
        ...(storeConfig.isStore ? { recebimento } : {}),
        publicado: publishImmediately,
        categorias: categories,
      };
      const created =
        isAuthenticated && firebaseUser
          ? await createMenuInFirestore(firebaseUser.uid, createPayload)
          : (await api.createMenu(createPayload)).menu;
      onMenuCreated(created);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao criar catálogo.');
    } finally {
      setSavingMenu(false);
    }
  }

  return (
    <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Cabeçalho e Progresso do Wizard */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-0.5">
            {storeConfig.tabName}
          </div>
          <h1 className="text-2xl font-bold text-slate-900">{storeConfig.texts.wizardTitle}</h1>
          <p className="text-sm text-slate-600 mt-0.5">{storeConfig.texts.wizardSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span
            className={`px-3 py-1.5 rounded-lg ${
              step === 1 ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            1. Importar & Prévia
          </span>
          <span className="text-slate-300">/</span>
          <span
            className={`px-3 py-1.5 rounded-lg ${
              step === 2 ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            2. Imagens & Avaliações
          </span>
          <span className="text-slate-300">/</span>
          <span
            className={`px-3 py-1.5 rounded-lg ${
              step === 3 ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            {storeConfig.isStore ? '3. Modelo' : '3. Modelo & Publicar'}
          </span>
          {storeConfig.isStore && (
            <>
              <span className="text-slate-300">/</span>
              <span
                className={`px-3 py-1.5 rounded-lg ${
                  step === 4 ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                4. Receber pedidos
              </span>
            </>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {/* ETAPA 1: IMPORTAÇÃO + PRÉVIA EDITÁVEL */}
      {step === 1 && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="inline-flex rounded-lg bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setImportTab('paste')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold cursor-pointer ${
                    importTab === 'paste' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Colar texto</span>
                </button>
                <button
                  type="button"
                  onClick={() => setImportTab('file')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold cursor-pointer ${
                    importTab === 'file' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Enviar arquivo (.txt, .csv)</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {storeConfig.isStore ? (
                  storeConfig.visualModels.length > 1 ? (
                    <label className="text-xs font-medium text-slate-600 flex items-center gap-2">
                      <span>Modelo visual:</span>
                      <select
                        value={visualModelId}
                        onChange={(e) => {
                          const m = resolveStoreVisualModel(storeType, e.target.value);
                          if (m) {
                            setVisualModelId(m.id);
                            setThemeModel(m.baseTheme);
                            setCorDestaque(m.accent);
                          }
                        }}
                        className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-900 bg-white"
                      >
                        {storeConfig.visualModels.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : (
                    <span className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: corDestaque }}
                      />
                      <span>{resolveStoreVisualModel(storeType, visualModelId)?.name}</span>
                    </span>
                  )
                ) : (
                  <label className="text-xs font-medium text-slate-600 flex items-center gap-2">
                    <span>Modelo base:</span>
                    <select
                      value={themeModel}
                      onChange={(e) => setThemeModel(e.target.value as ThemeModel)}
                      className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-900 bg-white"
                    >
                      {Object.values(THEME_CATALOG).map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                {importTab === 'paste' && (
                  <button
                    type="button"
                    onClick={() => setRawText(storeConfig.texts.samplePasteText)}
                    className="text-xs font-semibold text-slate-700 underline hover:text-slate-900 cursor-pointer"
                  >
                    Carregar texto de exemplo
                  </button>
                )}
              </div>
            </div>

            {importTab === 'paste' ? (
              <textarea
                rows={8}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder={storeConfig.texts.pastePlaceholder}
                className="w-full border border-slate-200 rounded-xl p-4 text-sm text-slate-800 font-mono leading-relaxed focus:outline-none focus:border-slate-900"
              />
            ) : (
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-xl p-8 bg-slate-50 hover:border-slate-400 cursor-pointer transition-colors">
                <Upload className="w-7 h-7 text-slate-500 mb-2" />
                <span className="text-sm font-semibold text-slate-800">
                  {selectedFile ? selectedFile.name : 'Clique para selecionar arquivo .txt ou .csv'}
                </span>
                <span className="text-xs text-slate-500 mt-1">
                  O Gemini extrairá categorias, descrições e preços dos {storeConfig.texts.itemPlural} automaticamente.
                </span>
                <input
                  type="file"
                  accept=".txt,.csv,text/plain,text/csv"
                  className="hidden"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                />
              </label>
            )}

            {/* Categorias sugeridas para o segmento */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs text-slate-500 font-medium">Categorias sugeridas:</span>
              {storeConfig.suggestedCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => addSuggestedCategory(cat)}
                  className="px-2.5 py-1 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-medium text-slate-700 cursor-pointer"
                >
                  + {cat}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                A IA organiza apenas categorias, nomes, descrições e preços (nunca inventa avaliações). Fotos serão escolhidas na próxima etapa.
              </span>
              <button
                type="button"
                disabled={parsingAi}
                onClick={handleAnalyzeWithAI}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4" />
                <span>{parsingAi ? 'Analisando com Gemini...' : 'Analisar com IA'}</span>
              </button>
            </div>
          </div>

          {/* PRÉVIA EDITÁVEL */}
          {categories.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Prévia Editável ({categories.length} categorias ·{' '}
                    {categories.reduce((acc, c) => acc + c.itens.length, 0)} {storeConfig.texts.itemPlural})
                  </h2>
                  <p className="text-xs text-slate-500">
                    {storeConfig.isStore
                      ? 'Ajuste nomes, descrições e preços antes de escolher as fotos.'
                      : 'Ajuste nomes, subtítulos, descrições e preços antes de escolher as fotos.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  Avançar para Modo de Imagens
                </button>
              </div>

              <div className="space-y-5">
                {categories.map((cat, catIdx) => {
                  const scale = getAdaptiveScale(cat.itens.length);
                  return (
                    <div key={catIdx} className="border border-slate-200 rounded-xl p-4 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className={`grid grid-cols-1 ${storeConfig.isStore ? '' : 'sm:grid-cols-2'} gap-2.5 flex-1`}>
                          <input
                            type="text"
                            value={cat.nome}
                            onChange={(e) => updateCategoryField(catIdx, 'nome', e.target.value)}
                            placeholder="Nome da categoria"
                            className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-bold text-slate-900"
                          />
                          {!storeConfig.isStore && (
                            <input
                              type="text"
                              value={cat.nome_traduzido}
                              onChange={(e) =>
                                updateCategoryField(catIdx, 'nome_traduzido', e.target.value)
                              }
                              placeholder="Subtítulo / tag editorial (opcional)"
                              className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm text-slate-700"
                            />
                          )}
                        </div>
                        <span className="text-xs font-mono tabular-nums text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md shrink-0">
                          {cat.itens.length} {storeConfig.texts.itemPlural} · {scale.label}
                        </span>
                      </div>

                      <div className="divide-y divide-slate-100">
                        {cat.itens.map((item, itemIdx) => (
                          <div
                            key={itemIdx}
                            className="py-3 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-start"
                          >
                            <div className="md:col-span-4">
                              <input
                                type="text"
                                value={item.nome}
                                onChange={(e) =>
                                  updateItemField(catIdx, itemIdx, 'nome', e.target.value)
                                }
                                className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-slate-900"
                              />
                            </div>
                            <div className="md:col-span-5">
                              <input
                                type="text"
                                value={item.descricao}
                                onChange={(e) =>
                                  updateItemField(catIdx, itemIdx, 'descricao', e.target.value)
                                }
                                placeholder={`Descrição do ${storeConfig.texts.itemSingular}...`}
                                className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700"
                              />
                            </div>
                            <div className="md:col-span-2">
                              <input
                                type="number"
                                step="0.5"
                                min="0"
                                value={item.preco}
                                onChange={(e) =>
                                  updateItemField(catIdx, itemIdx, 'preco', Number(e.target.value))
                                }
                                className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-mono tabular-nums text-slate-900"
                              />
                            </div>
                            <div className="md:col-span-1 flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => removeItem(catIdx, itemIdx)}
                                className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                                title={`Remover ${storeConfig.texts.itemSingular}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                            <div className="md:col-span-12 flex items-center gap-4 text-xs text-slate-600">
                              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={Boolean(item.mais_pedido)}
                                  onChange={(e) =>
                                    updateItemField(
                                      catIdx,
                                      itemIdx,
                                      'mais_pedido',
                                      e.target.checked
                                    )
                                  }
                                />
                                <span>{storeConfig.texts.popularBadgeLabel}</span>
                              </label>
                              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={Boolean(item.especialidade)}
                                  onChange={(e) =>
                                    updateItemField(
                                      catIdx,
                                      itemIdx,
                                      'especialidade',
                                      e.target.checked
                                    )
                                  }
                                />
                                <span>{storeConfig.texts.specialtyBadgeLabel}</span>
                              </label>
                            </div>
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => addItemToCategory(catIdx)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{storeConfig.texts.addItemButton}</span>
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={onCancel}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-semibold text-slate-600 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer"
                >
                  Escolher Modo de Imagens →
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ETAPA 2: MODO DE IMAGENS E AVALIAÇÕES */}
      {step === 2 && (
        <ImageModeSelector
          storeType={storeType}
          imageMode={imageMode}
          onChangeMode={setImageMode}
          reviewsEnabled={reviewsEnabled}
          onChangeReviewsEnabled={setReviewsEnabled}
          accentColor={
            storeConfig.isStore
              ? corDestaque
              : themeModel === 'neutro'
                ? corDestaque
                : THEME_CATALOG[themeModel].accent
          }
          categories={categories}
          onUpdateCategories={setCategories}
          onBack={() => setStep(1)}
          onNext={() => setStep(3)}
        />
      )}

      {/* ETAPA 3: IDENTIDADE & OS 5 MODELOS VISUAIS */}
      {step === 3 && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">
              {storeConfig.isStore ? 'Dados da Capa da Loja' : 'Dados da Capa do Cardápio'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {storeConfig.texts.nameLabel}
                </label>
                <input
                  type="text"
                  value={nomeRestaurante}
                  onChange={(e) => setNomeRestaurante(e.target.value)}
                  placeholder={storeConfig.texts.namePlaceholder}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subtítulo</label>
                <input
                  type="text"
                  value={subtitulo}
                  onChange={(e) => setSubtitulo(e.target.value)}
                  placeholder={storeConfig.texts.subtitlePlaceholder}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {storeConfig.texts.experienceLabel}
                </label>
                <textarea
                  rows={2}
                  value={descricaoExperiencia}
                  onChange={(e) => setDescricaoExperiencia(e.target.value)}
                  placeholder={storeConfig.texts.experiencePlaceholder}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Endereço / Região</label>
                <input
                  type="text"
                  value={endereco}
                  onChange={(e) => setEndereco(e.target.value)}
                  placeholder="Rua Harmonia, 412 · São Paulo"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Horário de atendimento
                </label>
                <input
                  type="text"
                  value={horario}
                  onChange={(e) => setHorario(e.target.value)}
                  placeholder="Segunda a Sábado · 10h às 20h"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* MODELO VISUAL (Exclusivo por Loja ou 5 Modelos de Cardápio) */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {storeConfig.isStore
                    ? storeConfig.visualModels.length === 1
                      ? `Modelo Visual Exclusivo — ${storeConfig.tabName}`
                      : `Escolha um dos ${storeConfig.visualModels.length} Modelos Visuais`
                    : 'Escolha um dos 5 Modelos Visuais'}
                </h2>
                <p className="text-xs text-slate-500">
                  Todos aplicam sua cor de destaque, ondas topográficas, doodles, padrão de fundo e Escala Adaptativa.
                </p>
              </div>
              {!storeConfig.isStore && themeModel === 'neutro' && (
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <span>Cor de destaque (Neutro):</span>
                  <input
                    type="color"
                    value={corDestaque}
                    onChange={(e) => setCorDestaque(e.target.value)}
                    className="w-8 h-8 rounded border border-slate-200 cursor-pointer"
                  />
                </label>
              )}
            </div>

            {storeConfig.isStore ? (
              <div
                className={`grid grid-cols-1 gap-3 ${
                  storeConfig.visualModels.length >= 3
                    ? 'sm:grid-cols-3'
                    : storeConfig.visualModels.length === 2
                      ? 'sm:grid-cols-2'
                      : 'sm:grid-cols-1 max-w-md'
                }`}
              >
                {storeConfig.visualModels.map((m) => {
                  const selected = visualModelId === m.id || storeConfig.visualModels.length === 1;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setVisualModelId(m.id);
                        setThemeModel(m.baseTheme);
                        setCorDestaque(m.accent);
                      }}
                      className={`text-left rounded-xl p-4 border-2 transition-all cursor-pointer ${
                        selected ? 'border-slate-900 ring-2 ring-slate-900/15' : 'border-slate-200'
                      }`}
                      style={{
                        backgroundColor: m.bg,
                        color: m.text,
                        backgroundImage: m.backgroundPattern,
                        backgroundRepeat: 'repeat',
                      }}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span
                          className="w-5 h-5 rounded-full border border-white/25"
                          style={{ backgroundColor: m.accent, boxShadow: `0 0 12px ${m.accent}88` }}
                        />
                        <span
                          className="w-12 h-3.5 rounded border border-white/10"
                          style={{ backgroundColor: m.card }}
                        />
                      </div>
                      <div className="text-base font-bold leading-snug" style={{ fontFamily: m.fontDisplay }}>
                        {m.name}
                      </div>
                      <div className="text-xs mt-1 leading-snug" style={{ color: m.muted, fontFamily: m.fontBody }}>
                        {m.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {Object.values(THEME_CATALOG).map((t) => {
                  const selected = themeModel === t.id;
                  const previewAccent = t.id === 'neutro' ? corDestaque : t.accent;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setThemeModel(t.id)}
                      className={`text-left rounded-xl p-3.5 border-2 transition-all cursor-pointer ${
                        selected ? 'border-slate-900 ring-2 ring-slate-900/10' : 'border-slate-200'
                      }`}
                      style={{ backgroundColor: t.bg, color: t.text }}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span
                          className="w-5 h-5 rounded-full border border-white/20"
                          style={{ backgroundColor: previewAccent }}
                        />
                        <span className="w-10 h-3 rounded" style={{ backgroundColor: t.card }} />
                      </div>
                      <div className="text-sm font-bold leading-snug" style={{ fontFamily: t.fontDisplay }}>
                        {t.name}
                      </div>
                      <div className="text-[11px] mt-1 leading-snug" style={{ color: t.muted }}>
                        {t.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-700 cursor-pointer"
            >
              Voltar ao Modo de Imagens
            </button>

            {storeConfig.isStore ? (
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setStep(4);
                }}
                className="px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer"
              >
                Avançar para Receber pedidos →
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={savingMenu}
                  onClick={() => handlePublish(false)}
                  className="px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-800 cursor-pointer disabled:opacity-50"
                >
                  Salvar Rascunho
                </button>
                <button
                  type="button"
                  disabled={savingMenu}
                  onClick={() => handlePublish(true)}
                  className="px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
                >
                  {savingMenu ? 'Publicando...' : storeConfig.texts.publishButtonLabel}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ETAPA 4 (EXCLUSIVA DAS 4 LOJAS): RECEBER PEDIDOS */}
      {storeConfig.isStore && step === 4 && (
        <div className="space-y-6">
          <StorePaymentSettingsCard
            value={recebimento}
            onChange={setRecebimento}
            title="Receber pedidos"
            subtitle="Escolha se a loja será só vitrine ou configure WhatsApp, Pix e cartão."
          />

          {recebimentoMissing.length > 0 && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900">
              Falta: {recebimentoMissing.join(', ')}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-700 cursor-pointer"
            >
              Voltar ao Modelo
            </button>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={savingMenu}
                onClick={() => handlePublish(false)}
                className="px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-800 cursor-pointer disabled:opacity-50"
              >
                Configurar depois
              </button>
              <button
                type="button"
                disabled={savingMenu || recebimentoMissing.length > 0}
                onClick={() => handlePublish(true)}
                className="px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {savingMenu ? 'Publicando...' : storeConfig.texts.publishButtonLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
