/**
 * /client/components/Dashboard.tsx
 * Painel separado por módulo (Meus Cardápios, Loja de Roupas, Joias, Pet Shop, Cosméticos):
 * - Lista isolada do tipo selecionado
 * - Botão "Novo Cardápio" ou "Nova Loja"
 * - Indicador visual de cobertura de imagens por item/produto
 * - Ações: Editar, Ver, Duplicar, Excluir, Baixar PDF, Exportar ZIP e Gerar QR Code
 */
import { useState } from 'react';
import {
  Copy,
  Edit3,
  Eye,
  EyeOff,
  FileArchive,
  FileDown,
  Globe,
  Loader2,
  Plus,
  QrCode,
  RefreshCw,
  Shuffle,
  Trash2,
} from 'lucide-react';
import { api, getSessionToken } from '../lib/api.ts';
import { useFirebaseAuth } from '../lib/FirebaseProvider.tsx';
import {
  deleteMenuInFirestore,
  duplicateMenuInFirestore,
  getFullMenuFromFirestore,
  publishMenuInFirestore,
  unpublishMenuInFirestore,
} from '../lib/firestoreMenus.ts';
import { THEME_CATALOG, type EntityId, type FullMenu, type MenuSummary, type StoreType } from '../types.ts';
import { getRecebimentoPublishMissing, resolveStoreRecebimento } from '../../shared/storeOrders.ts';
import { getStoreConfig, resolveStoreVisualModel } from '../../shared/storeTypes.ts';
import { getMenuExampleLabel, getMenuExamplePool } from '../../shared/exampleSites.ts';
import { PublishModal } from './PublishModal.tsx';

interface DashboardProps {
  storeType: StoreType;
  menus: MenuSummary[];
  loading: boolean;
  exampleMenu: FullMenu;
  onViewExample: (menu: FullMenu) => void;
  onDrawAnotherExample: () => void;
  onCreateNew: () => void;
  onEdit: (menuId: EntityId) => void;
  onPreview: (menuId: EntityId) => void;
  onRefresh: () => void;
}

export function Dashboard({
  storeType,
  menus,
  loading,
  exampleMenu,
  onViewExample,
  onDrawAnotherExample,
  onCreateNew,
  onEdit,
  onPreview,
  onRefresh,
}: DashboardProps) {
  const { firebaseUser, isAuthenticated } = useFirebaseAuth();
  const storeConfig = getStoreConfig(storeType);
  const exampleLabel = getMenuExampleLabel(exampleMenu);
  const examplePoolCount = getMenuExamplePool(storeType).length;
  const exampleStoreVisual = storeConfig.isStore
    ? resolveStoreVisualModel(exampleMenu.store_type, exampleMenu.visual_model)
    : null;
  const exampleAccent =
    exampleStoreVisual?.accent ||
    THEME_CATALOG[exampleMenu.modelo_tema]?.accent ||
    exampleMenu.cor_destaque ||
    '#0f172a';
  const [busyId, setBusyId] = useState<EntityId | null>(null);
  const [publishingId, setPublishingId] = useState<EntityId | null>(null);
  const [unpublishingId, setUnpublishingId] = useState<EntityId | null>(null);
  const [publishModalMenu, setPublishModalMenu] = useState<MenuSummary | null>(null);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleDuplicate(menuId: EntityId) {
    setBusyId(menuId);
    setErrorMsg(null);
    try {
      if (isAuthenticated && firebaseUser && typeof menuId === 'string') {
        await duplicateMenuInFirestore(firebaseUser.uid, menuId);
      } else {
        await api.duplicateMenu(Number(menuId));
      }
      onRefresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao duplicar registro.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(menu: MenuSummary) {
    setBusyId(menu.id);
    setErrorMsg(null);
    try {
      if (isAuthenticated && firebaseUser && typeof menu.id === 'string') {
        await deleteMenuInFirestore(firebaseUser.uid, menu.id, menu.slug);
      } else {
        await api.deleteMenu(Number(menu.id));
      }
      onRefresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao excluir registro.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleOneClickPublish(menu: MenuSummary) {
    const cfg = getStoreConfig(menu.store_type || 'food');
    if (cfg.isStore) {
      const missing = getRecebimentoPublishMissing(
        resolveStoreRecebimento(menu.recebimento, menu.paymentConfig)
      );
      if (missing.length > 0) {
        const msg = `Falta: ${missing.join(', ')}`;
        setPublishError(msg);
        setErrorMsg(msg);
        return;
      }
    }
    setPublishingId(menu.id);
    setErrorMsg(null);
    setPublishError(null);
    setPublishModalMenu(menu);
    try {
      const updated =
        isAuthenticated && firebaseUser && typeof menu.id === 'string'
          ? await publishMenuInFirestore(firebaseUser.uid, menu.id)
          : (await api.updateMenu(Number(menu.id), { publicado: true })).menu;
      setPublishModalMenu(updated);
      onRefresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao publicar.';
      setPublishError(msg);
      setErrorMsg(msg);
    } finally {
      setPublishingId(null);
    }
  }

  async function handleUnpublish(menu: MenuSummary) {
    setUnpublishingId(menu.id);
    setErrorMsg(null);
    setPublishError(null);
    try {
      if (isAuthenticated && firebaseUser && typeof menu.id === 'string') {
        await unpublishMenuInFirestore(firebaseUser.uid, menu.id);
      } else {
        await api.updateMenu(Number(menu.id), { publicado: false });
      }
      if (publishModalMenu?.id === menu.id) {
        setPublishModalMenu(null);
      }
      onRefresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao despublicar.';
      setPublishError(msg);
      setErrorMsg(msg);
    } finally {
      setUnpublishingId(null);
    }
  }

  function handleOpenQr(menu: MenuSummary) {
    setPublishError(null);
    if (!menu.publicado) {
      void handleOneClickPublish(menu);
      return;
    }
    setPublishModalMenu(menu);
  }

  async function handleDownloadPdf(menu: MenuSummary) {
    setBusyId(menu.id);
    setErrorMsg(null);
    try {
      let res: Response;
      if (isAuthenticated && firebaseUser && typeof menu.id === 'string') {
        const full = await getFullMenuFromFirestore(firebaseUser.uid, menu.id);
        if (!full) throw new Error('Registro não encontrado.');
        res = await fetch('/api/export/pdf', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ menu: full }),
        });
      } else {
        const token = getSessionToken();
        res = await fetch(`/api/menus/${menu.id}/pdf`, {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });
      }
      if (!res.ok) throw new Error('Falha ao gerar PDF.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const suffix = storeConfig.isStore ? 'catalogo' : 'cardapio';
      a.download = `${menu.slug}-${suffix}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao baixar PDF.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleExportZip(menu: MenuSummary) {
    setBusyId(menu.id);
    setErrorMsg(null);
    try {
      let res: Response;
      if (isAuthenticated && firebaseUser && typeof menu.id === 'string') {
        const full = await getFullMenuFromFirestore(firebaseUser.uid, menu.id);
        if (!full) throw new Error('Registro não encontrado.');
        res = await fetch('/api/export/zip', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ menu: full }),
        });
      } else {
        const token = getSessionToken();
        res = await fetch(`/api/menus/${menu.id}/export-zip`, {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });
      }
      if (!res.ok) throw new Error('Falha ao exportar pacote ZIP.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${menu.slug}-codigo.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao exportar ZIP.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Cabeçalho do Painel */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            {storeConfig.texts.panelTitle}
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            {storeConfig.texts.panelSubtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{storeConfig.texts.newButton}</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {errorMsg}
        </div>
      )}

      {/* Cartão fixo "Site de exemplo" (não salvo no Firestore) */}
      <article className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: exampleAccent }}
            />
            <span className="font-semibold text-slate-700">Site de exemplo</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{exampleLabel}</span>
          </div>
          <h2 className="text-base font-bold text-slate-900 truncate">
            {exampleMenu.nome_restaurante}
          </h2>
          <p className="text-xs text-slate-600 truncate">
            {exampleMenu.stats.total_itens} {storeConfig.texts.itemPlural} fictícios · demonstração sem login e sem salvar dados
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onViewExample(exampleMenu)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Ver exemplo</span>
          </button>

          <button
            type="button"
            disabled={examplePoolCount <= 1}
            onClick={onDrawAnotherExample}
            title={
              examplePoolCount <= 1
                ? 'Este tipo possui 1 modelo visual disponível no momento.'
                : 'Sortear outro modelo de exemplo'
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Sortear outro</span>
          </button>
        </div>
      </article>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((idx) => (
            <div key={idx} className="h-52 rounded-xl bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : menus.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <h2 className="text-lg font-bold text-slate-900">{storeConfig.texts.emptyTitle}</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            {storeConfig.texts.emptyDesc}
          </p>
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{storeConfig.texts.createFirstButton}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {menus.map((menu) => {
            const storeVisual = storeConfig.isStore
              ? resolveStoreVisualModel(menu.store_type, menu.visual_model)
              : null;
            const theme = THEME_CATALOG[menu.modelo_tema] || THEME_CATALOG.japones;
            const badgeAccent =
              menu.theme?.accent ||
              (storeVisual
                ? storeVisual.accent
                : menu.modelo_tema === 'neutro'
                  ? menu.cor_destaque
                  : theme.accent);
            const badgeName = storeVisual ? storeVisual.name : theme.name;
            const total = menu.stats.total_itens;
            const withImg = menu.stats.itens_com_imagem;
            const withoutImg = menu.stats.itens_sem_imagem;
            const imgPct = total > 0 ? Math.round((withImg / total) * 100) : 0;
            const isPublishingThis = publishingId === menu.id;
            const isUnpublishingThis = unpublishingId === menu.id;
            const isBusy = busyId === menu.id || isPublishingThis || isUnpublishingThis;

            return (
              <article
                key={menu.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  {/* Topo do Card */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{
                            backgroundColor: badgeAccent,
                          }}
                        />
                        <span className="truncate">{badgeName}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-mono tabular-nums font-semibold ${
                            menu.publicado ? 'text-emerald-700' : 'text-slate-500'
                          }`}
                        >
                          {menu.publicado ? 'Publicado' : 'Rascunho'}
                        </span>
                      </div>
                      <h2 className="text-lg font-bold text-slate-900 truncate">
                        {menu.nome_restaurante}
                      </h2>
                      {menu.subtitulo && (
                        <p className="text-xs text-slate-600 truncate mt-0.5">{menu.subtitulo}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleOneClickPublish(menu)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer whitespace-nowrap disabled:opacity-50 ${
                          menu.publicado
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-slate-900 text-white border-slate-900 hover:bg-slate-800'
                        }`}
                      >
                        {isPublishingThis ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : menu.publicado ? (
                          <RefreshCw className="w-3.5 h-3.5" />
                        ) : (
                          <Globe className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {isPublishingThis
                            ? 'Publicando...'
                            : menu.publicado
                              ? 'Atualizar publicação'
                              : 'Publicar'}
                        </span>
                      </button>

                      {Boolean(menu.publicado) && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleUnpublish(menu)}
                          title="Despublicar site"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:bg-red-50 hover:text-red-700 hover:border-red-200 cursor-pointer whitespace-nowrap disabled:opacity-50"
                        >
                          {isUnpublishingThis ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5" />
                          )}
                          <span>Despublicar</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Indicador visual: quantos itens/produtos têm imagem */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-700">
                      <span>
                        {withImg} com imagem · {withoutImg} sem imagem ({total} {storeConfig.texts.itemPlural})
                      </span>
                      <span>{imgPct}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden flex">
                      <div
                        className="h-full bg-slate-900 transition-all"
                        style={{ width: `${imgPct}%` }}
                      />
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Modo:{' '}
                      {menu.modo_imagem === 'all'
                        ? 'Todas as imagens'
                        : menu.modo_imagem === 'none'
                          ? 'Sem imagens (layout limpo)'
                          : 'Escolha item por item'}
                      {' · '}
                      {menu.publicado ? (
                        <a
                          href={`/m/${menu.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-slate-700 underline hover:text-slate-900 font-mono"
                        >
                          /m/{menu.slug}
                        </a>
                      ) : (
                        <span className="text-slate-400">Não publicado</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Botões de Ação */}
                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onEdit(menu.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Editar</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onPreview(menu.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Ver</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDuplicate(menu.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Duplicar</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDownloadPdf(menu)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleExportZip(menu)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <FileArchive className="w-3.5 h-3.5" />
                    <span>Exportar ZIP</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleOpenQr(menu)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>QR Code</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDelete(menu)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-700 text-xs font-semibold cursor-pointer whitespace-nowrap ml-auto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Excluir</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal de Publicação com 1 clique & QR Code */}
      {publishModalMenu && (
        <PublishModal
          menu={publishModalMenu}
          isOpen={Boolean(publishModalMenu)}
          isPublishing={publishingId === publishModalMenu.id}
          isUnpublishing={unpublishingId === publishModalMenu.id}
          error={publishError}
          onClose={() => setPublishModalMenu(null)}
          onRepublish={() => void handleOneClickPublish(publishModalMenu)}
          onUnpublish={() => void handleUnpublish(publishModalMenu)}
        />
      )}
    </div>
  );
}
