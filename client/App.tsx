/**
 * /client/App.tsx
 * Orquestrador principal do sites.com SaaS:
 * - Rota pública /m/:slug aberta sem necessidade de login e sem painéis administrativos.
 * - Painel principal exige login por E-mail/senha verificado e autorizado (allowedEmails / Admin).
 * - Preserva todos os 5 módulos isolados por tipo de negócio e exibe a aba Admin apenas ao Administrador.
 */
import { useCallback, useEffect, useState } from 'react';
import type { AgendaDoc } from '../shared/agendamentoModels.ts';
import { AdminPanel } from './components/AdminPanel.tsx';
import { AgendaDashboard } from './components/AgendaDashboard.tsx';
import { AgendaOwnerPanel } from './components/AgendaOwnerPanel.tsx';
import { AgendaWizard } from './components/AgendaWizard.tsx';
import { AuthModal } from './components/AuthModal.tsx';
import { Dashboard } from './components/Dashboard.tsx';
import { ImportWizard } from './components/ImportWizard.tsx';
import { LoginScreen } from './components/LoginScreen.tsx';
import { MenuEditor } from './components/MenuEditor.tsx';
import { MenuPreviewRenderer } from './components/MenuPreviewRenderer.tsx';
import { Navbar, type AppView, type WorkspaceSection } from './components/Navbar.tsx';
import { PublicAgendaPage } from './components/PublicAgendaPage.tsx';
import { PublicMenuPage } from './components/PublicMenuPage.tsx';
import { SelfHostGuidePage } from './components/SelfHostGuidePage.tsx';
import { useFirebaseAuth } from './lib/FirebaseProvider.tsx';
import { listOwnerAgendas } from './lib/firestoreAgendas.ts';
import { getFullMenuFromFirestore, listMenusFromFirestore } from './lib/firestoreMenus.ts';
import { pickRandomAgendaExample, pickRandomMenuExample } from '../shared/exampleSites.ts';
import type { AuthUser, EntityId, FullMenu, MenuSummary, StoreType } from './types.ts';

function extractPublicSlug(pathname: string): string | null {
  const match = pathname.match(/^\/m\/([^/]+)\/?$/);
  if (!match?.[1]) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

function extractPublicAgendaSlug(pathname: string): string | null {
  const match = pathname.match(/^\/a\/([^/]+)\/?$/);
  if (!match?.[1]) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

export default function App() {
  const [publicSlug, setPublicSlug] = useState<string | null>(() =>
    typeof window !== 'undefined' ? extractPublicSlug(window.location.pathname) : null
  );
  const [publicAgendaSlug, setPublicAgendaSlug] = useState<string | null>(() =>
    typeof window !== 'undefined' ? extractPublicAgendaSlug(window.location.pathname) : null
  );

  useEffect(() => {
    const onPopState = () => {
      setPublicSlug(extractPublicSlug(window.location.pathname));
      setPublicAgendaSlug(extractPublicAgendaSlug(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  if (publicSlug) {
    return <PublicMenuPage slug={publicSlug} />;
  }

  if (publicAgendaSlug) {
    return <PublicAgendaPage slug={publicAgendaSlug} />;
  }

  return <AdminApp />;
}

function AdminApp() {
  const { authReady, checkingAccess, firebaseUser, userEmail, isAuthenticated, isAdmin } = useFirebaseAuth();
  const [view, setView] = useState<AppView>('dashboard');
  const [activeSection, setActiveSection] = useState<WorkspaceSection>('food');
  const [menus, setMenus] = useState<MenuSummary[]>([]);
  const [loadingMenus, setLoadingMenus] = useState(true);
  const [activeMenu, setActiveMenu] = useState<FullMenu | null>(null);

  const [agendas, setAgendas] = useState<AgendaDoc[]>([]);
  const [loadingAgendas, setLoadingAgendas] = useState(false);
  const [activeAgenda, setActiveAgenda] = useState<AgendaDoc | null>(null);

  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [currentExampleMenu, setCurrentExampleMenu] = useState<FullMenu>(() =>
    pickRandomMenuExample('food')
  );
  const [currentExampleAgenda, setCurrentExampleAgenda] = useState<AgendaDoc>(() =>
    pickRandomAgendaExample()
  );
  const [examplePreviewMenu, setExamplePreviewMenu] = useState<FullMenu | null>(null);
  const [examplePreviewAgenda, setExamplePreviewAgenda] = useState<AgendaDoc | null>(null);

  const isAgendamentosSection = activeSection === 'agendamentos';
  const activeStoreType: StoreType = isAgendamentosSection ? 'food' : activeSection;

  const user: AuthUser | null =
    isAuthenticated && firebaseUser
      ? {
          id: firebaseUser.uid,
          nome: firebaseUser.displayName || userEmail.split('@')[0] || 'Usuário',
          email: userEmail || firebaseUser.email || '',
          photoURL: firebaseUser.photoURL || undefined,
        }
      : null;

  const loadWorkspace = useCallback(
    async (section: WorkspaceSection) => {
      if (!authReady || !isAuthenticated || !firebaseUser) {
        setMenus([]);
        setAgendas([]);
        setLoadingMenus(false);
        setLoadingAgendas(false);
        return;
      }

      if (section === 'agendamentos') {
        setLoadingAgendas(true);
        try {
          const ownerAgendas = await listOwnerAgendas(firebaseUser.uid);
          setAgendas(ownerAgendas);
        } catch {
          setAgendas([]);
        } finally {
          setLoadingAgendas(false);
        }
        return;
      }

      setLoadingMenus(true);
      try {
        const firestoreMenus = await listMenusFromFirestore(firebaseUser.uid, section);
        setMenus(firestoreMenus);
      } catch {
        setMenus([]);
      } finally {
        setLoadingMenus(false);
      }
    },
    [authReady, isAuthenticated, firebaseUser]
  );

  useEffect(() => {
    if (isAuthenticated) {
      void loadWorkspace(activeSection);
    } else {
      setMenus([]);
      setAgendas([]);
      setActiveMenu(null);
      setActiveAgenda(null);
      setView('dashboard');
    }
  }, [isAuthenticated, activeSection, loadWorkspace]);

  // Se deixar de ser admin, sai da aba admin imediatamente
  useEffect(() => {
    if (view === 'admin' && !isAdmin) {
      setView('dashboard');
    }
  }, [view, isAdmin]);

  function handleSelectStoreTab(nextSection: WorkspaceSection) {
    setActiveSection(nextSection);
    setActiveMenu(null);
    setActiveAgenda(null);
    setExamplePreviewMenu(null);
    setExamplePreviewAgenda(null);
    if (nextSection === 'agendamentos') {
      setCurrentExampleAgenda(pickRandomAgendaExample());
    } else {
      setCurrentExampleMenu(pickRandomMenuExample(nextSection));
    }
    setView('dashboard');
  }

  async function handleOpenMenuPreview(menuId: EntityId) {
    if (!isAuthenticated || !firebaseUser || typeof menuId !== 'string') return;
    const menu = await getFullMenuFromFirestore(firebaseUser.uid, menuId);
    if (menu) {
      setActiveMenu(menu);
      setView('preview');
    }
  }

  async function handleOpenMenuEditor(menuId: EntityId) {
    if (!isAuthenticated || !firebaseUser || typeof menuId !== 'string') return;
    const menu = await getFullMenuFromFirestore(firebaseUser.uid, menuId);
    if (menu) {
      setActiveMenu(menu);
      setView('editor');
    }
  }

  if (!authReady || checkingAccess) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center space-y-3">
        <div className="text-2xl font-extrabold tracking-tight text-slate-900">sites.com</div>
        <p className="text-sm text-slate-600">Verificando acesso...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  if (examplePreviewMenu) {
    return (
      <MenuPreviewRenderer
        menu={examplePreviewMenu}
        exampleMode
        onExitExample={() => setExamplePreviewMenu(null)}
      />
    );
  }

  if (examplePreviewAgenda) {
    return (
      <PublicAgendaPage
        slug={examplePreviewAgenda.slug}
        exampleAgenda={examplePreviewAgenda}
        onExitExample={() => setExamplePreviewAgenda(null)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Navbar
        activeStoreType={activeSection}
        onSelectStoreTab={handleSelectStoreTab}
        onNavigate={(next) => setView(next)}
        onOpenAuth={() => setAuthModalOpen(true)}
        user={user}
        isAdmin={isAdmin}
        isAdminView={view === 'admin'}
        onOpenAdmin={() => {
          if (isAdmin) {
            setActiveMenu(null);
            setActiveAgenda(null);
            setView('admin');
          }
        }}
      />

      <main className="flex-1">
        {view === 'admin' && isAdmin && <AdminPanel />}

        {view !== 'admin' && isAgendamentosSection && (
          <>
            {view === 'dashboard' && (
              <AgendaDashboard
                agendas={agendas}
                loading={loadingAgendas}
                exampleAgenda={currentExampleAgenda}
                onViewExample={(ag) => setExamplePreviewAgenda(ag)}
                onDrawAnotherExample={() =>
                  setCurrentExampleAgenda((prev) => pickRandomAgendaExample(prev.id))
                }
                onCreateNew={() => setView('wizard')}
                onOpenManage={(ag) => {
                  setActiveAgenda(ag);
                  setView('editor');
                }}
                onRefresh={() => void loadWorkspace('agendamentos')}
              />
            )}

            {view === 'wizard' && (
              <AgendaWizard
                onCancel={() => setView('dashboard')}
                onAgendaCreated={(created) => {
                  setActiveAgenda(created);
                  void loadWorkspace('agendamentos');
                  setView('editor');
                }}
              />
            )}

            {(view === 'editor' || view === 'preview') && activeAgenda && (
              <AgendaOwnerPanel
                agenda={activeAgenda}
                onAgendaUpdated={(updated) => {
                  setActiveAgenda(updated);
                  void loadWorkspace('agendamentos');
                }}
                onBack={() => setView('dashboard')}
              />
            )}
          </>
        )}

        {view !== 'admin' && !isAgendamentosSection && (
          <>
            {view === 'dashboard' && (
              <Dashboard
                storeType={activeStoreType}
                menus={menus}
                loading={loadingMenus}
                exampleMenu={currentExampleMenu}
                onViewExample={(menu) => setExamplePreviewMenu(menu)}
                onDrawAnotherExample={() =>
                  setCurrentExampleMenu((prev) =>
                    pickRandomMenuExample(activeStoreType, String(prev.id))
                  )
                }
                onCreateNew={() => setView('wizard')}
                onEdit={handleOpenMenuEditor}
                onPreview={handleOpenMenuPreview}
                onRefresh={() => void loadWorkspace(activeSection)}
              />
            )}

            {view === 'wizard' && (
              <ImportWizard
                storeType={activeStoreType}
                onCancel={() => setView('dashboard')}
                onMenuCreated={(created) => {
                  setActiveMenu(created);
                  void loadWorkspace(activeSection);
                  setView('preview');
                }}
              />
            )}

            {view === 'preview' && activeMenu && (
              <MenuPreviewRenderer
                menu={activeMenu}
                onMenuUpdated={(updated) => {
                  setActiveMenu(updated);
                  void loadWorkspace(activeSection);
                }}
                onBackToDashboard={() => setView('dashboard')}
                onEditMenu={() => setView('editor')}
                onOpenSelfHost={() => setView('self-host')}
              />
            )}

            {view === 'editor' && activeMenu && (
              <MenuEditor
                menu={activeMenu}
                onMenuUpdated={(updated) => {
                  setActiveMenu(updated);
                  void loadWorkspace(activeSection);
                }}
                onOpenPreview={() => setView('preview')}
                onOpenSelfHost={() => setView('self-host')}
                onBack={() => setView('dashboard')}
              />
            )}

            {view === 'self-host' && activeMenu && (
              <SelfHostGuidePage
                menu={activeMenu}
                onBack={() => setView('editor')}
              />
            )}
          </>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 px-4 sm:px-6 text-center text-xs text-slate-500">
        <span className="font-extrabold text-slate-900 tracking-tight">sites.com</span>
        <span className="mx-2" aria-hidden="true">·</span>
        <span>Cardápios e Lojas Digitais</span>
      </footer>

      {authModalOpen && (
        <AuthModal
          currentUser={user}
          onAuthenticated={() => {
            setActiveMenu(null);
            setActiveAgenda(null);
            setView('dashboard');
            void loadWorkspace(activeSection);
          }}
          onClose={() => setAuthModalOpen(false)}
        />
      )}
    </div>
  );
}
