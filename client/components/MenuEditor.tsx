/**
 * /client/components/MenuEditor.tsx
 * Editor pós-publicação: permite editar dados do restaurante, alternar entre os 5 modelos,
 * adicionar pratos e trocar/enviar/remover fotos de qualquer item a qualquer momento
 * (inclusive em cardápios originalmente criados no modo "Sem imagens").
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Check,
  Eye,
  EyeOff,
  FileArchive,
  Globe,
  ImageOff,
  Images,
  Loader2,
  Package,
  Palette,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  Star,
  Trash2,
  Upload,
  Utensils,
  X,
} from 'lucide-react';
import { api } from '../lib/api.ts';
import { useFirebaseAuth } from '../lib/FirebaseProvider.tsx';
import {
  addCategoryInFirestore,
  addItemInFirestore,
  deleteItemInFirestore,
  publishMenuInFirestore,
  unpublishMenuInFirestore,
  updateItemInFirestore,
  updateMenuInFirestore,
} from '../lib/firestoreMenus.ts';
import {
  loadSitePhotosUsageForEditor,
  saveSingleItemPhotoToFirestore,
} from '../lib/firestorePhotos.ts';
import {
  compressPhotoTwoVersions,
  formatMbPtBr,
  MAX_ORIGINAL_FILE_BYTES,
  MAX_SITE_PHOTOS_BYTES,
  QUOTA_EXCEEDED_MESSAGE,
  type CompressedTwoVersions,
} from '../lib/imageCompression.ts';
import {
  formatStockPhotoUrl,
  getFsPhotoItemId,
  isFsPhotoRef,
  isLegacyOwnPhoto,
  makeFsPhotoRef,
  sanitizePhotoDocId,
} from '../../shared/imageUrls.ts';
import { formatBRL } from '../lib/adaptiveScale.ts';
import {
  THEME_CATALOG,
  type EntityId,
  type FullMenu,
  type MenuItem,
  type SiteThemeOverrides,
  type StockPhotoOption,
  type ThemeModel,
} from '../types.ts';
import {
  getRecebimentoPublishMissing,
  resolveStoreRecebimento,
  type StoreRecebimento,
} from '../../shared/storeOrders.ts';
import { getDefaultThemeColors, getStoreConfig, resolveStoreVisualModel } from '../../shared/storeTypes.ts';
import { PublishModal } from './PublishModal.tsx';
import { SiteReviewsModerationTab } from './SiteReviewsModerationTab.tsx';
import { SiteStatsTab } from './SiteStatsTab.tsx';
import { StoreOrdersTab } from './StoreOrdersTab.tsx';
import { StorePaymentSettingsCard } from './StorePaymentSettingsCard.tsx';
import { ThemeCustomizerDrawer } from './ThemeCustomizerDrawer.tsx';

interface MenuEditorProps {
  menu: FullMenu;
  onMenuUpdated: (updated: FullMenu) => void;
  onOpenPreview: () => void;
  onOpenSelfHost?: () => void;
  onBack: () => void;
}

export function MenuEditor({ menu, onMenuUpdated, onOpenPreview, onOpenSelfHost, onBack }: MenuEditorProps) {
  const { firebaseUser, isAuthenticated } = useFirebaseAuth();
  const isFirestoreMenu = isAuthenticated && Boolean(firebaseUser) && typeof menu.id === 'string';
  const storeType = menu.store_type || 'food';
  const storeConfig = getStoreConfig(storeType);
  const PlaceholderIcon = storeConfig.isStore ? ShoppingBag : Utensils;

  const [nomeRestaurante, setNomeRestaurante] = useState(menu.nome_restaurante);
  const [subtitulo, setSubtitulo] = useState(menu.subtitulo);
  const [descricaoExperiencia, setDescricaoExperiencia] = useState(menu.descricao_experiencia);
  const [endereco, setEndereco] = useState(menu.endereco);
  const [horario, setHorario] = useState(menu.horario_funcionamento);
  const initialStoreModel = storeConfig.isStore
    ? resolveStoreVisualModel(storeType, menu.visual_model)
    : null;
  const [modeloTema, setModeloTema] = useState<ThemeModel>(
    initialStoreModel ? initialStoreModel.baseTheme : menu.modelo_tema
  );
  const [visualModelId, setVisualModelId] = useState<string>(initialStoreModel ? initialStoreModel.id : '');
  const [corDestaque, setCorDestaque] = useState(
    initialStoreModel ? initialStoreModel.accent : menu.cor_destaque || '#2563eb'
  );
  const [reviewsEnabled, setReviewsEnabled] = useState(menu.reviewsEnabled !== false);
  const [giftWrapPriceInput, setGiftWrapPriceInput] = useState(
    typeof menu.giftWrapPrice === 'number' ? String(menu.giftWrapPrice) : ''
  );
  const [recebimento, setRecebimento] = useState<StoreRecebimento>(() =>
    resolveStoreRecebimento(menu.recebimento, menu.paymentConfig)
  );
  const recebimentoMissing = storeConfig.isStore ? getRecebimentoPublishMissing(recebimento) : [];
  const [publicado, setPublicado] = useState(Boolean(menu.publicado));
  const [customTheme, setCustomTheme] = useState<SiteThemeOverrides | undefined>(menu.theme);
  const [themeDrawerOpen, setThemeDrawerOpen] = useState(false);
  const [savingTheme, setSavingTheme] = useState(false);
  const [editorTab, setEditorTab] = useState<'editor' | 'pedidos' | 'estatisticas' | 'avaliacoes'>('editor');

  const itemNamesById = useMemo(() => {
    const map: Record<string, string> = {};
    menu.categorias.forEach((cat, catIdx) => {
      cat.itens.forEach((item, itemIdx) => {
        const rawId = String(item.id ?? `${menu.slug}-${catIdx}-${itemIdx}`);
        const safeId = rawId.trim().replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80);
        if (safeId) map[safeId] = item.nome;
      });
    });
    return map;
  }, [menu.categorias, menu.slug]);

  const currentDefaultColors = getDefaultThemeColors(
    storeType,
    modeloTema,
    visualModelId || undefined,
    corDestaque
  );

  const [savingMeta, setSavingMeta] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatTranslated, setNewCatTranslated] = useState('');
  const [addingItemCatId, setAddingItemCatId] = useState<EntityId | null>(null);
  const [newItemName, setNewItemName] = useState('');
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('35');

  // Modal de troca de foto pós-publicação
  const [photoModalItem, setPhotoModalItem] = useState<MenuItem | null>(null);
  const [photoModalCategory, setPhotoModalCategory] = useState<string>('');
  const [photoQuery, setPhotoQuery] = useState('');
  const [photoResults, setPhotoResults] = useState<StockPhotoOption[]>([]);
  const [searchingPhotos, setSearchingPhotos] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [unpublishing, setUnpublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);

  // Estado de fotos próprias em duas versões (miniatura 160px + grande 360px)
  const [stagedPhotos, setStagedPhotos] = useState<Record<string, CompressedTwoVersions>>({});
  const [migratedItemIds, setMigratedItemIds] = useState<string[]>([]);
  const [existingThumbMap, setExistingThumbMap] = useState<Record<string, string>>({});
  const [existingThumbBytes, setExistingThumbBytes] = useState<Record<string, number>>({});
  const [existingLargeBytes, setExistingLargeBytes] = useState<Record<string, number>>({});
  const [migrationProgress, setMigrationProgress] = useState<{ done: number; total: number } | null>(null);
  const [migrationReadyToSave, setMigrationReadyToSave] = useState(false);
  const migrationStartedRef = useRef<string | null>(null);

  // Carrega uso atual das fotos próprias publicadas para exibir barra de cota de 3 MB
  useEffect(() => {
    if (!isFirestoreMenu || !menu.slug) return;
    let cancelled = false;
    void loadSitePhotosUsageForEditor(menu.slug).then((snapshot) => {
      if (cancelled) return;
      setExistingThumbMap(snapshot.thumbMap);
      setExistingThumbBytes(snapshot.thumbBytesByItem);
      setExistingLargeBytes(snapshot.largeBytesByItem);
    });
    return () => {
      cancelled = true;
    };
  }, [isFirestoreMenu, menu.slug, menu.publicado]);

  // Migração automática de fotos antigas ao abrir o editor (recomprime e salva no próximo "Atualizar publicação")
  useEffect(() => {
    if (!isFirestoreMenu) return;
    const menuKey = String(menu.id);
    if (migrationStartedRef.current === menuKey) return;

    const legacyItems = menu.categorias
      .flatMap((c) => c.itens || [])
      .filter((it) => Boolean(it.id) && isLegacyOwnPhoto(it.imagem_fonte, it.imagem_url));

    if (legacyItems.length === 0) return;
    migrationStartedRef.current = menuKey;

    let cancelled = false;
    const total = legacyItems.length;
    setMigrationProgress({ done: 0, total });

    void (async () => {
      const nextStaged: Record<string, CompressedTwoVersions> = {};
      const nextMigrated: string[] = [];
      let done = 0;

      for (const item of legacyItems) {
        if (cancelled) break;
        const itemId = String(item.id);
        try {
          const compressed = await compressPhotoTwoVersions(item.imagem_url);
          nextStaged[itemId] = compressed;
          nextMigrated.push(itemId);
        } catch {
          // ignora foto antiga inacessível para não bloquear o editor
        }
        done += 1;
        if (!cancelled) {
          setMigrationProgress({ done, total });
        }
      }

      if (!cancelled) {
        if (nextMigrated.length > 0) {
          setStagedPhotos((prev) => ({ ...prev, ...nextStaged }));
          setMigratedItemIds((prev) => Array.from(new Set([...prev, ...nextMigrated])));
          setMigrationReadyToSave(true);
        }
        setMigrationProgress(null);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isFirestoreMenu, menu.id, menu.categorias]);

  const totalPhotoBytes = useMemo(() => {
    const activeIds = new Set<string>();
    for (const cat of menu.categorias) {
      for (const item of cat.itens || []) {
        const iid = String(item.id || '');
        if (!iid) continue;
        if (stagedPhotos[iid] || isFsPhotoRef(item.imagem_url)) {
          activeIds.add(iid);
        }
      }
    }
    let total = 0;
    for (const rawId of activeIds) {
      const staged = stagedPhotos[rawId];
      if (staged) {
        total += staged.totalBytes;
      } else {
        const safeId = sanitizePhotoDocId(rawId);
        total += (existingThumbBytes[safeId] || 0) + (existingLargeBytes[safeId] || 0);
      }
    }
    return total;
  }, [menu.categorias, stagedPhotos, existingThumbBytes, existingLargeBytes]);

  const photoQuotaPercent = Math.min(100, Math.round((totalPhotoBytes / MAX_SITE_PHOTOS_BYTES) * 100));

  function getEditorItemThumbSrc(item: MenuItem): string {
    const rawId = item.id ? String(item.id) : '';
    const safeId = rawId ? sanitizePhotoDocId(rawId) : '';
    if (rawId && stagedPhotos[rawId]) {
      return stagedPhotos[rawId].thumbDataUrl;
    }
    if (isFsPhotoRef(item.imagem_url)) {
      const refId = sanitizePhotoDocId(getFsPhotoItemId(item.imagem_url) || safeId);
      return existingThumbMap[refId] || '';
    }
    return formatStockPhotoUrl(item.imagem_url, 360);
  }

  async function handleOneClickPublish() {
    if (storeConfig.isStore && recebimentoMissing.length > 0) {
      const msg = `Falta: ${recebimentoMissing.join(', ')}`;
      setPublishError(msg);
      setStatusMsg(msg);
      return;
    }
    setPublishing(true);
    setPublishError(null);
    setPublishModalOpen(true);
    try {
      const updated =
        isFirestoreMenu && firebaseUser
          ? await publishMenuInFirestore(firebaseUser.uid, String(menu.id), {
              stagedPhotos,
              migratedItemIds,
            })
          : (await api.updateMenu(Number(menu.id), { publicado: true })).menu;
      if (isFirestoreMenu && updated.slug) {
        const snapshot = await loadSitePhotosUsageForEditor(updated.slug);
        setExistingThumbMap(snapshot.thumbMap);
        setExistingThumbBytes(snapshot.thumbBytesByItem);
        setExistingLargeBytes(snapshot.largeBytesByItem);
        setStagedPhotos({});
        setMigratedItemIds([]);
        setMigrationReadyToSave(false);
      }
      setPublicado(Boolean(updated.publicado));
      onMenuUpdated(updated);
    } catch (err) {
      setPublishError(err instanceof Error ? err.message : 'Erro ao publicar.');
    } finally {
      setPublishing(false);
    }
  }

  async function handleUnpublish() {
    setUnpublishing(true);
    setPublishError(null);
    try {
      const updated =
        isFirestoreMenu && firebaseUser
          ? await unpublishMenuInFirestore(firebaseUser.uid, String(menu.id))
          : (await api.updateMenu(Number(menu.id), { publicado: false })).menu;
      setPublicado(false);
      onMenuUpdated(updated);
      setPublishModalOpen(false);
      setStatusMsg('Publicação removida. O link público não está mais ativo.');
    } catch (err) {
      setPublishError(err instanceof Error ? err.message : 'Erro ao despublicar.');
    } finally {
      setUnpublishing(false);
    }
  }

  async function handleSaveMeta() {
    setSavingMeta(true);
    setStatusMsg(null);
    try {
      const activeStoreModel = storeConfig.isStore
        ? resolveStoreVisualModel(storeType, visualModelId)
        : null;
      const baseAccent = activeStoreModel ? activeStoreModel.accent : corDestaque;
      const parsedGiftWrap =
        storeType === 'joias' && giftWrapPriceInput.trim() !== ''
          ? Math.max(0, Math.min(10000, Number(giftWrapPriceInput.replace(',', '.'))))
          : null;
      const metaPayload = {
        nome_restaurante: nomeRestaurante,
        subtitulo,
        descricao_experiencia: descricaoExperiencia,
        endereco,
        horario_funcionamento: horario,
        modelo_tema: activeStoreModel ? activeStoreModel.baseTheme : modeloTema,
        visual_model: activeStoreModel ? activeStoreModel.id : '',
        cor_destaque: customTheme?.accent || baseAccent,
        theme: customTheme ?? null,
        reviewsEnabled,
        ...(storeType === 'joias'
          ? { giftWrapPrice: parsedGiftWrap !== null && Number.isFinite(parsedGiftWrap) ? parsedGiftWrap : null }
          : {}),
        ...(storeConfig.isStore ? { recebimento } : {}),
        publicado: storeConfig.isStore && recebimentoMissing.length > 0 ? false : publicado,
      };
      const updated = isFirestoreMenu && firebaseUser
        ? await updateMenuInFirestore(firebaseUser.uid, String(menu.id), metaPayload)
        : (await api.updateMenu(Number(menu.id), metaPayload)).menu;
      onMenuUpdated(updated);
      if (storeConfig.isStore && recebimentoMissing.length > 0) {
        setPublicado(false);
        setStatusMsg(`Configurações salvas como rascunho. Falta: ${recebimentoMissing.join(', ')}`);
      } else {
        setStatusMsg(
          storeConfig.isStore
            ? 'Configurações da loja salvas e publicadas.'
            : 'Configurações do cardápio salvas e publicadas.'
        );
      }
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Erro ao salvar.');
    } finally {
      setSavingMeta(false);
    }
  }

  async function handleSaveCustomTheme(nextOverrides: SiteThemeOverrides | undefined) {
    setSavingTheme(true);
    setStatusMsg(null);
    try {
      const activeStoreModel = storeConfig.isStore
        ? resolveStoreVisualModel(storeType, visualModelId)
        : null;
      const defaultAcc = activeStoreModel ? activeStoreModel.accent : currentDefaultColors.accent;
      const payload = {
        modelo_tema: activeStoreModel ? activeStoreModel.baseTheme : modeloTema,
        visual_model: activeStoreModel ? activeStoreModel.id : '',
        cor_destaque: nextOverrides?.accent || defaultAcc,
        theme: nextOverrides ?? null,
      };
      const updated =
        isFirestoreMenu && firebaseUser
          ? await updateMenuInFirestore(firebaseUser.uid, String(menu.id), payload)
          : (await api.updateMenu(Number(menu.id), payload)).menu;
      setCustomTheme(updated.theme);
      setCorDestaque(updated.cor_destaque);
      onMenuUpdated(updated);
      setStatusMsg(
        nextOverrides
          ? 'Cores personalizadas do site salvas.'
          : 'Cores restauradas para o padrão do modelo.'
      );
    } finally {
      setSavingTheme(false);
    }
  }

  async function handleAddCategory() {
    if (!newCatName.trim()) return;
    const catPayload = {
      nome: newCatName.trim(),
      nome_traduzido: storeConfig.isStore ? '' : newCatTranslated.trim(),
    };
    const updated = isFirestoreMenu && firebaseUser
      ? await addCategoryInFirestore(firebaseUser.uid, String(menu.id), catPayload)
      : (await api.addCategory(Number(menu.id), catPayload)).menu;
    setNewCatName('');
    setNewCatTranslated('');
    onMenuUpdated(updated);
  }

  async function handleAddItem(catId: EntityId) {
    if (!newItemName.trim()) return;
    const itemPayload = {
      nome: newItemName.trim(),
      descricao: newItemDesc.trim(),
      preco: Number(newItemPrice) || 0,
    };
    const updated = isFirestoreMenu && firebaseUser
      ? await addItemInFirestore(firebaseUser.uid, String(menu.id), String(catId), itemPayload)
      : (await api.addItem(Number(catId), itemPayload)).menu;
    setAddingItemCatId(null);
    setNewItemName('');
    setNewItemDesc('');
    setNewItemPrice('35');
    onMenuUpdated(updated);
  }

  async function handleDeleteItem(itemId: EntityId) {
    const rawId = String(itemId);
    const safeId = sanitizePhotoDocId(rawId);
    const updated = isFirestoreMenu && firebaseUser
      ? await deleteItemInFirestore(firebaseUser.uid, String(menu.id), rawId)
      : (await api.deleteItem(Number(itemId))).menu;
    setStagedPhotos((prev) => {
      if (!(rawId in prev)) return prev;
      const copy = { ...prev };
      delete copy[rawId];
      return copy;
    });
    setExistingThumbMap((prev) => {
      if (!(safeId in prev)) return prev;
      const copy = { ...prev };
      delete copy[safeId];
      return copy;
    });
    setExistingThumbBytes((prev) => {
      if (!(safeId in prev)) return prev;
      const copy = { ...prev };
      delete copy[safeId];
      return copy;
    });
    setExistingLargeBytes((prev) => {
      if (!(safeId in prev)) return prev;
      const copy = { ...prev };
      delete copy[safeId];
      return copy;
    });
    onMenuUpdated(updated);
  }

  function getUsedUrlsExcept(itemId?: EntityId): string[] {
    return menu.categorias
      .flatMap((c) => c.itens)
      .filter((it) => it.id !== itemId && Boolean(it.imagem_url))
      .map((it) => it.imagem_url as string);
  }

  async function handleOpenPhotoPicker(item: MenuItem, categoryName: string) {
    setPhotoModalItem(item);
    setPhotoModalCategory(categoryName);
    setPhotoQuery(item.nome);
    setPhotoError(null);
    setSearchingPhotos(true);
    try {
      const { photos } = await api.searchImages(item.nome, 8, {
        category: categoryName,
        exclude: getUsedUrlsExcept(item.id),
        storeType,
      });
      setPhotoResults(photos);
    } finally {
      setSearchingPhotos(false);
    }
  }

  async function handleSearchPhotos() {
    if (!photoQuery.trim()) return;
    setSearchingPhotos(true);
    try {
      const { photos } = await api.searchImages(photoQuery.trim(), 8, {
        category: photoModalCategory,
        exclude: getUsedUrlsExcept(photoModalItem?.id),
        storeType,
      });
      setPhotoResults(photos);
    } finally {
      setSearchingPhotos(false);
    }
  }

  async function handleAssignStockPhoto(url: string) {
    if (!photoModalItem?.id) return;
    const rawId = String(photoModalItem.id);
    const safeId = sanitizePhotoDocId(rawId);
    const updated = isFirestoreMenu && firebaseUser
      ? await updateItemInFirestore(firebaseUser.uid, String(menu.id), rawId, {
          imagem_url: url,
          imagem_fonte: 'stock',
        })
      : (
          await api.updateItem(Number(photoModalItem.id), {
            imagem_url: url,
            imagem_fonte: 'stock',
          })
        ).menu;
    setStagedPhotos((prev) => {
      if (!(rawId in prev)) return prev;
      const copy = { ...prev };
      delete copy[rawId];
      return copy;
    });
    setMigratedItemIds((prev) => prev.filter((id) => id !== rawId));
    setExistingThumbMap((prev) => {
      const copy = { ...prev };
      delete copy[safeId];
      return copy;
    });
    setExistingThumbBytes((prev) => {
      const copy = { ...prev };
      delete copy[safeId];
      return copy;
    });
    setExistingLargeBytes((prev) => {
      const copy = { ...prev };
      delete copy[safeId];
      return copy;
    });
    onMenuUpdated(updated);
    setPhotoModalItem(null);
  }

  async function handleRemovePhoto(itemId: EntityId) {
    const rawId = String(itemId);
    const safeId = sanitizePhotoDocId(rawId);
    const updated = isFirestoreMenu && firebaseUser
      ? await updateItemInFirestore(firebaseUser.uid, String(menu.id), rawId, {
          imagem_url: '',
          imagem_fonte: 'none',
        })
      : (
          await api.updateItem(Number(itemId), {
            imagem_url: '',
            imagem_fonte: 'none',
          })
        ).menu;
    setStagedPhotos((prev) => {
      if (!(rawId in prev)) return prev;
      const copy = { ...prev };
      delete copy[rawId];
      return copy;
    });
    setMigratedItemIds((prev) => prev.filter((id) => id !== rawId));
    setExistingThumbMap((prev) => {
      const copy = { ...prev };
      delete copy[safeId];
      return copy;
    });
    setExistingThumbBytes((prev) => {
      const copy = { ...prev };
      delete copy[safeId];
      return copy;
    });
    setExistingLargeBytes((prev) => {
      const copy = { ...prev };
      delete copy[safeId];
      return copy;
    });
    onMenuUpdated(updated);
    setPhotoModalItem(null);
  }

  async function handleUploadItemPhoto(itemId: EntityId, file: File) {
    setPhotoError(null);
    if (file.size > MAX_ORIGINAL_FILE_BYTES) {
      setPhotoError('A imagem original deve ter no máximo 10 MB.');
      return;
    }
    setUploadingPhoto(true);
    try {
      let updated: FullMenu;
      if (isFirestoreMenu && firebaseUser) {
        const rawId = String(itemId);
        const safeId = sanitizePhotoDocId(rawId);
        const compressed = await compressPhotoTwoVersions(file);
        const previousBytes = stagedPhotos[rawId]
          ? stagedPhotos[rawId].totalBytes
          : (existingThumbBytes[safeId] || 0) + (existingLargeBytes[safeId] || 0);
        const projectedBytes = totalPhotoBytes - previousBytes + compressed.totalBytes;

        if (projectedBytes > MAX_SITE_PHOTOS_BYTES) {
          setPhotoError(QUOTA_EXCEEDED_MESSAGE);
          return;
        }

        const refUrl = makeFsPhotoRef(rawId);
        if (menu.publicado && menu.slug) {
          await saveSingleItemPhotoToFirestore({
            ownerUid: firebaseUser.uid,
            slug: menu.slug,
            itemId: rawId,
            compressed,
          });
          setExistingThumbMap((prev) => ({ ...prev, [safeId]: compressed.thumbDataUrl }));
          setExistingThumbBytes((prev) => ({ ...prev, [safeId]: compressed.thumbBytes }));
          setExistingLargeBytes((prev) => ({ ...prev, [safeId]: compressed.largeBytes }));
          setStagedPhotos((prev) => {
            if (!(rawId in prev)) return prev;
            const copy = { ...prev };
            delete copy[rawId];
            return copy;
          });
        } else {
          setStagedPhotos((prev) => ({ ...prev, [rawId]: compressed }));
          setMigratedItemIds((prev) => Array.from(new Set([...prev, rawId])));
        }

        updated = await updateItemInFirestore(firebaseUser.uid, String(menu.id), rawId, {
          imagem_url: refUrl,
          imagem_fonte: 'upload',
        });
      } else {
        updated = (await api.uploadItemImage(Number(itemId), file)).menu;
      }
      onMenuUpdated(updated);
      setPhotoModalItem(null);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Erro ao enviar foto.');
    } finally {
      setUploadingPhoto(false);
    }
  }

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {storeConfig.texts.editHeaderLabel} · {menu.nome_restaurante}
          </h1>
          <p className="text-xs font-mono tabular-nums text-slate-500 mt-1">
            {menu.stats.itens_com_imagem} com imagem · {menu.stats.itens_sem_imagem} sem imagem · Link: /m/{menu.slug}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
          >
            Voltar ao Painel
          </button>
          <button
            type="button"
            onClick={() => setThemeDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold cursor-pointer"
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Cores do site</span>
          </button>
          <button
            type="button"
            onClick={onOpenPreview}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-slate-800 text-xs font-semibold cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Prévia Interativa</span>
          </button>
          <button
            type="button"
            disabled={publishing || unpublishing || (storeConfig.isStore && recebimentoMissing.length > 0)}
            onClick={() => void handleOneClickPublish()}
            title={
              storeConfig.isStore && recebimentoMissing.length > 0
                ? `Falta: ${recebimentoMissing.join(', ')}`
                : undefined
            }
            className="inline-flex items-center gap-1.5 h-[36px] px-3.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {publishing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : menu.publicado ? (
              <RefreshCw className="w-3.5 h-3.5" />
            ) : (
              <Globe className="w-3.5 h-3.5" />
            )}
            <span>
              {publishing
                ? 'Publicando...'
                : menu.publicado
                  ? 'Atualizar publicação'
                  : 'Publicar'}
            </span>
          </button>
          {onOpenSelfHost && (
            <button
              type="button"
              onClick={onOpenSelfHost}
              className="inline-flex items-center gap-1.5 h-[36px] px-3.5 rounded-lg border-[1.5px] border-slate-900 bg-white hover:bg-slate-50 text-slate-900 text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <FileArchive className="w-3.5 h-3.5" />
              <span>Publicar em outro lugar</span>
            </button>
          )}
          {Boolean(menu.publicado) && (
            <button
              type="button"
              disabled={publishing || unpublishing}
              onClick={() => void handleUnpublish()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-700 text-xs font-semibold cursor-pointer disabled:opacity-50"
            >
              {unpublishing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <EyeOff className="w-3.5 h-3.5" />
              )}
              <span>Despublicar</span>
            </button>
          )}
        </div>
      </div>

      {/* Sub-abas: Editor / Estatísticas */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setEditorTab('editor')}
          className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
            editorTab === 'editor'
              ? 'bg-slate-900 text-white'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          Editor
        </button>
        {storeConfig.isStore && (
          <button
            type="button"
            onClick={() => setEditorTab('pedidos')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              editorTab === 'pedidos'
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Pedidos</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => setEditorTab('estatisticas')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
            editorTab === 'estatisticas'
              ? 'bg-slate-900 text-white'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Estatísticas</span>
        </button>
        <button
          type="button"
          onClick={() => setEditorTab('avaliacoes')}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
            editorTab === 'avaliacoes'
              ? 'bg-slate-900 text-white'
              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Star className="w-3.5 h-3.5" />
          <span>Avaliações</span>
        </button>
      </div>

      {editorTab === 'pedidos' && storeConfig.isStore ? (
        <StoreOrdersTab slug={menu.slug} storeName={menu.nome_restaurante} />
      ) : editorTab === 'estatisticas' ? (
        <SiteStatsTab
          slug={menu.slug}
          mode="menu"
          isPublished={Boolean(menu.publicado)}
          isStore={storeConfig.isStore}
          itemNamesById={itemNamesById}
          accentColor={customTheme?.accent || currentDefaultColors.accent}
        />
      ) : editorTab === 'avaliacoes' ? (
        <SiteReviewsModerationTab slug={menu.slug} itemNamesById={itemNamesById} />
      ) : (
        <>
      {storeConfig.isStore && recebimentoMissing.length > 0 && (
        <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900">
          Falta: {recebimentoMissing.join(', ')}
        </div>
      )}

      {statusMsg && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800">
          {statusMsg}
        </div>
      )}

      {migrationProgress && (
        <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900 flex items-center gap-2">
          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
          <span>
            Otimizando fotos... {migrationProgress.done} de {migrationProgress.total}
          </span>
        </div>
      )}

      {!migrationProgress && migrationReadyToSave && (
        <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs font-medium text-amber-900 flex flex-wrap items-center justify-between gap-2">
          <span>
            Fotos antigas otimizadas em duas versões. Clique em &ldquo;Atualizar publicação&rdquo; para salvar no banco.
          </span>
          <button
            type="button"
            disabled={publishing || unpublishing}
            onClick={() => void handleOneClickPublish()}
            className="px-3 py-1.5 rounded-lg bg-amber-900 hover:bg-amber-800 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            Atualizar publicação
          </button>
        </div>
      )}

      {isFirestoreMenu && (
        <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-800 tabular-nums">
              Fotos: {formatMbPtBr(totalPhotoBytes)} de 3 MB
            </span>
            {totalPhotoBytes >= MAX_SITE_PHOTOS_BYTES ? (
              <span className="font-semibold text-red-700">{QUOTA_EXCEEDED_MESSAGE}</span>
            ) : (
              <span className="text-slate-500">Versões otimizadas (miniatura 160px + modal 360px)</span>
            )}
          </div>
          <div className="w-full h-[6px] rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-[6px] rounded-full transition-all ${
                photoQuotaPercent >= 95
                  ? 'bg-red-600'
                  : photoQuotaPercent >= 80
                    ? 'bg-amber-500'
                    : 'bg-emerald-600'
              }`}
              style={{ width: `${photoQuotaPercent}%` }}
            />
          </div>
        </div>
      )}

      {/* Dados da Capa e Modelo Temático */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {storeConfig.isStore ? 'Nome da Loja' : 'Restaurante'}
            </label>
            <input
              type="text"
              value={nomeRestaurante}
              onChange={(e) => setNomeRestaurante(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Subtítulo</label>
            <input
              type="text"
              value={subtitulo}
              onChange={(e) => setSubtitulo(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Modelo Visual</label>
            {storeConfig.isStore ? (
              <select
                value={visualModelId}
                onChange={(e) => {
                  const m = resolveStoreVisualModel(storeType, e.target.value);
                  if (m) {
                    setVisualModelId(m.id);
                    setModeloTema(m.baseTheme);
                    setCorDestaque(m.accent);
                  }
                }}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white"
              >
                {storeConfig.visualModels.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            ) : (
              <select
                value={modeloTema}
                onChange={(e) => setModeloTema(e.target.value as ThemeModel)}
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white"
              >
                {Object.values(THEME_CATALOG).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            )}
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {storeConfig.texts.experienceLabel}
            </label>
            <input
              type="text"
              value={descricaoExperiencia}
              onChange={(e) => setDescricaoExperiencia(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div className="flex items-end gap-3">
            {!storeConfig.isStore && modeloTema === 'neutro' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Destaque</label>
                <input
                  type="color"
                  value={corDestaque}
                  onChange={(e) => setCorDestaque(e.target.value)}
                  className="w-10 h-9 rounded border border-slate-200 cursor-pointer"
                />
              </div>
            )}
            <div className="flex flex-wrap items-center gap-4 pb-2">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={reviewsEnabled}
                  onChange={(e) => setReviewsEnabled(e.target.checked)}
                />
                <span>Com avaliações</span>
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={publicado}
                  onChange={(e) => setPublicado(e.target.checked)}
                />
                <span>{storeConfig.texts.publishedStatusLabel}</span>
              </label>
            </div>
          </div>
          {storeType === 'joias' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Embalagem para presente (R$, opcional)
              </label>
              <input
                type="number"
                min={0}
                max={10000}
                step="0.01"
                value={giftWrapPriceInput}
                onChange={(e) => setGiftWrapPriceInput(e.target.value)}
                placeholder="Deixe vazio para não exibir"
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Endereço</label>
            <input
              type="text"
              value={endereco}
              onChange={(e) => setEndereco(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Horário</label>
            <input
              type="text"
              value={horario}
              onChange={(e) => setHorario(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div className="flex flex-wrap items-end justify-end gap-2">
            <button
              type="button"
              onClick={() => setThemeDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <Palette className="w-4 h-4" />
              <span>Cores do site</span>
            </button>
            <button
              type="button"
              disabled={savingMeta}
              onClick={handleSaveMeta}
              className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              {savingMeta ? 'Salvando...' : 'Salvar Alterações'}
            </button>
          </div>
        </div>
      </div>

      {storeConfig.isStore && (
        <div className="space-y-3">
          <StorePaymentSettingsCard value={recebimento} onChange={setRecebimento} />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold text-amber-800">
              {recebimentoMissing.length > 0 ? `Falta: ${recebimentoMissing.join(', ')}` : ''}
            </div>
            <button
              type="button"
              disabled={savingMeta}
              onClick={handleSaveMeta}
              className="px-4 min-h-[40px] rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              {savingMeta ? 'Salvando...' : 'Salvar configurações de recebimento'}
            </button>
          </div>
        </div>
      )}

      {/* Categorias & Itens (com troca de imagem pós-publicação) */}
      <div className="space-y-4">
        {menu.categorias.map((cat) => {
          return (
            <div key={cat.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {cat.nome}{' '}
                    {!storeConfig.isStore && cat.nome_traduzido && (
                      <span className="text-sm font-normal text-slate-500">· {cat.nome_traduzido}</span>
                    )}
                  </h2>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-600">
                  {cat.itens.length} {storeConfig.texts.itemPlural}
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {cat.itens.map((item) => (
                  <div
                    key={item.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-14 h-14 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0 text-slate-400">
                        {(() => {
                          const thumbSrc = getEditorItemThumbSrc(item);
                          return thumbSrc ? (
                            <img
                              src={thumbSrc}
                              alt={item.nome}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <PlaceholderIcon className="w-5 h-5" />
                          );
                        })()}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-slate-900 truncate">{item.nome}</div>
                        <div className="text-xs text-slate-500 line-clamp-1">{item.descricao}</div>
                        <div className="text-xs font-mono tabular-nums text-slate-700 mt-0.5">
                          {formatBRL(item.preco)} ·{' '}
                          {item.imagem_url
                            ? item.imagem_fonte === 'upload'
                              ? 'Foto própria'
                              : 'Foto do banco'
                            : 'Sem foto (card textual)'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleOpenPhotoPicker(item, cat.nome)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
                      >
                        <Images className="w-3.5 h-3.5" />
                        <span>{item.imagem_url ? 'Trocar foto' : 'Adicionar foto'}</span>
                      </button>
                      {item.id && (
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.id!)}
                          className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                          title={storeConfig.isStore ? 'Excluir produto' : 'Excluir prato'}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {addingItemCatId === cat.id ? (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <input
                    type="text"
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    placeholder={`Nome do ${storeConfig.texts.itemSingular}`}
                    className="sm:col-span-4 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs bg-white"
                  />
                  <input
                    type="text"
                    value={newItemDesc}
                    onChange={(e) => setNewItemDesc(e.target.value)}
                    placeholder="Descrição"
                    className="sm:col-span-4 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs bg-white"
                  />
                  <input
                    type="number"
                    value={newItemPrice}
                    onChange={(e) => setNewItemPrice(e.target.value)}
                    placeholder="Preço"
                    className="sm:col-span-2 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs bg-white"
                  />
                  <div className="sm:col-span-2 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => cat.id && handleAddItem(cat.id)}
                      className="flex-1 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                    >
                      Salvar
                    </button>
                    <button
                      type="button"
                      onClick={() => setAddingItemCatId(null)}
                      className="px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs cursor-pointer"
                    >
                      ×
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setAddingItemCatId(cat.id || null)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Adicionar {storeConfig.texts.itemSingular} em {cat.nome}</span>
                </button>
              )}
            </div>
          );
        })}

        {/* Adicionar nova categoria */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <input
            type="text"
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            placeholder={
              storeConfig.isStore
                ? `Nova categoria (ex: ${storeConfig.suggestedCategories[0] || 'Novidades'})`
                : 'Nova categoria (ex: Sobremesas)'
            }
            className="flex-1 border border-slate-200 rounded-lg px-3 py-2 text-sm"
          />
          {!storeConfig.isStore && (
            <input
              type="text"
              value={newCatTranslated}
              onChange={(e) => setNewCatTranslated(e.target.value)}
              placeholder="Tradução / subtítulo (opcional)"
              className="flex-1 border border-slate-200 rounded-lg px-3 py-2 text-sm"
            />
          )}
          <button
            type="button"
            onClick={handleAddCategory}
            className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            + Nova Categoria
          </button>
        </div>
      </div>
        </>
      )}

      {/* Modal de Alteração de Imagem Pós-Publicação */}
      {photoModalItem && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setPhotoModalItem(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Foto de {photoModalItem.nome}
                </h3>
                <p className="text-xs text-slate-500">
                  Escolha do banco de imagens, envie foto própria ou remova a foto.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPhotoModalItem(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex-1 flex border border-slate-200 rounded-lg overflow-hidden">
                <input
                  type="text"
                  value={photoQuery}
                  onChange={(e) => setPhotoQuery(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs outline-none"
                  placeholder="Buscar termo..."
                />
                <button
                  type="button"
                  onClick={handleSearchPhotos}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>

              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingPhoto ? 'Enviando...' : 'Enviar foto própria'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file && photoModalItem.id) {
                      void handleUploadItemPhoto(photoModalItem.id, file);
                    }
                  }}
                />
              </label>

              {photoModalItem.imagem_url && photoModalItem.id && (
                <button
                  type="button"
                  onClick={() => handleRemovePhoto(photoModalItem.id!)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <ImageOff className="w-3.5 h-3.5" />
                  <span>Deixar sem foto</span>
                </button>
              )}
            </div>

            {photoError && (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                {photoError}
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-h-[380px] overflow-y-auto pr-1">
              {searchingPhotos ? (
                <div className="col-span-2 sm:col-span-4 py-8 text-center text-xs text-slate-500">
                  Buscando opções compatíveis no banco de imagens...
                </div>
              ) : photoResults.length === 0 ? (
                <div className="col-span-2 sm:col-span-4 py-6 px-4 rounded-xl bg-[#141417] text-slate-300 text-xs flex items-center gap-3">
                  <span className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center text-amber-400 shrink-0">
                    <PlaceholderIcon className="w-4 h-4" />
                  </span>
                  <span>
                    Nenhuma foto compatível encontrada para este termo. Tente buscar em inglês ou envie uma foto própria.
                  </span>
                </div>
              ) : (
                photoResults.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleAssignStockPhoto(opt.url)}
                    className="text-left rounded-xl overflow-hidden border border-slate-200 hover:border-slate-900 cursor-pointer"
                  >
                    <div className="aspect-square relative bg-slate-100">
                      <img
                        src={opt.thumbUrl}
                        alt={opt.alt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      {photoModalItem.imagem_url === opt.url && (
                        <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                    <div className="p-2 text-[11px] text-slate-600 truncate">{opt.author}</div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <PublishModal
        menu={menu}
        isOpen={publishModalOpen}
        isPublishing={publishing}
        isUnpublishing={unpublishing}
        error={publishError}
        onClose={() => setPublishModalOpen(false)}
        onRepublish={() => void handleOneClickPublish()}
        onUnpublish={() => void handleUnpublish()}
      />

      <ThemeCustomizerDrawer
        isOpen={themeDrawerOpen}
        storeType={storeType}
        themeModel={modeloTema}
        siteName={nomeRestaurante}
        defaultColors={currentDefaultColors}
        initialOverrides={customTheme}
        saving={savingTheme}
        onSave={handleSaveCustomTheme}
        onClose={() => setThemeDrawerOpen(false)}
      />
    </div>
  );
}
