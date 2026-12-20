/**
 * /client/components/Navbar.tsx
 * Barra superior limpa com marca "sites.com", acesso "Conta" ao lado do logo,
 * botão de ação à direita, as 5 abas principais e aba exclusiva "Admin" (visível apenas para o administrador).
 */
import type { AuthUser, StoreType } from '../types.ts';
import { getStoreConfig, STORE_TAB_LIST } from '../../shared/storeTypes.ts';

export type AppView = 'dashboard' | 'wizard' | 'preview' | 'editor' | 'admin' | 'self-host';
export type WorkspaceSection = StoreType | 'agendamentos';

interface NavbarProps {
  activeStoreType: WorkspaceSection;
  onSelectStoreTab: (storeType: WorkspaceSection) => void;
  onNavigate: (view: AppView) => void;
  onOpenAuth: () => void;
  user: AuthUser | null;
  isAdmin?: boolean;
  isAdminView?: boolean;
  onOpenAdmin?: () => void;
}

export function Navbar({
  activeStoreType,
  onSelectStoreTab,
  onNavigate,
  onOpenAuth,
  user,
  isAdmin = false,
  isAdminView = false,
  onOpenAdmin,
}: NavbarProps) {
  const isAgendamentos = activeStoreType === 'agendamentos';
  const activeNewButtonLabel = isAgendamentos
    ? 'Nova Agenda'
    : getStoreConfig(activeStoreType).texts.newButton;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-[1400px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4 flex-nowrap">
        {/* Zona 1: Marca "sites.com" + "Conta" (16px de espaço) */}
        <div className="flex items-center gap-3 min-[360px]:gap-4 shrink-0">
          <button
            type="button"
            onClick={() => {
              onSelectStoreTab('food');
              onNavigate('dashboard');
            }}
            className="text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer hover:text-slate-700 transition-colors"
          >
            sites.com
          </button>

          <button
            type="button"
            onClick={onOpenAuth}
            aria-label={`Conta (${user?.email || user?.nome || ''})`}
            title={user?.email || 'Conta'}
            className="text-[16px] font-medium text-slate-600 hover:text-slate-900 bg-transparent border-0 p-0 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            Conta
          </button>
        </div>

        {/* Zona 2: 5 Abas de Negócio + Agendamentos + Admin exclusivo (Desktop) */}
        <nav className="hidden lg:flex items-center gap-5 text-[14px] overflow-x-auto no-scrollbar">
          {STORE_TAB_LIST.map((tab) => {
            const isTabActive = !isAdminView && activeStoreType === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectStoreTab(tab.id)}
                style={{
                  borderBottomColor: isTabActive ? tab.colors.accent : 'transparent',
                }}
                className={`whitespace-nowrap shrink-0 cursor-pointer py-1.5 border-b-2 transition-colors ${
                  isTabActive
                    ? 'text-slate-900 font-semibold'
                    : 'text-slate-600 font-medium hover:text-slate-900'
                }`}
              >
                {tab.tabName}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onSelectStoreTab('agendamentos')}
            style={{
              borderBottomColor: !isAdminView && isAgendamentos ? '#2f7f79' : 'transparent',
            }}
            className={`whitespace-nowrap shrink-0 cursor-pointer py-1.5 border-b-2 transition-colors ${
              !isAdminView && isAgendamentos
                ? 'text-slate-900 font-semibold'
                : 'text-slate-600 font-medium hover:text-slate-900'
            }`}
          >
            Agendamentos
          </button>

          {isAdmin && onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              style={{
                borderBottomColor: isAdminView ? '#0f172a' : 'transparent',
              }}
              className={`whitespace-nowrap shrink-0 cursor-pointer py-1.5 border-b-2 transition-colors ${
                isAdminView
                  ? 'text-slate-900 font-bold'
                  : 'text-slate-600 font-medium hover:text-slate-900'
              }`}
            >
              Admin
            </button>
          )}
        </nav>

        {/* Zona 3: Ação Principal (sempre visível na mesma linha) */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('wizard')}
            className="px-3 sm:px-4 py-2 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {activeNewButtonLabel}
          </button>
        </div>
      </div>

      {/* Navegação mobile / tablet com rolagem horizontal sem barra visível */}
      <nav
        aria-label="Módulos"
        className="lg:hidden border-t border-slate-100 px-3 sm:px-6 flex items-center gap-5 overflow-x-auto no-scrollbar text-sm"
      >
        {STORE_TAB_LIST.map((tab) => {
          const isTabActive = !isAdminView && activeStoreType === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectStoreTab(tab.id)}
              style={{
                borderBottomColor: isTabActive ? tab.colors.accent : 'transparent',
              }}
              className={`whitespace-nowrap shrink-0 py-2.5 border-b-2 cursor-pointer transition-colors ${
                isTabActive
                  ? 'text-slate-900 font-semibold'
                  : 'text-slate-600 font-medium hover:text-slate-900'
              }`}
            >
              {tab.tabName}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onSelectStoreTab('agendamentos')}
          style={{
            borderBottomColor: !isAdminView && isAgendamentos ? '#2f7f79' : 'transparent',
          }}
          className={`whitespace-nowrap shrink-0 py-2.5 border-b-2 cursor-pointer transition-colors ${
            !isAdminView && isAgendamentos
              ? 'text-slate-900 font-semibold'
              : 'text-slate-600 font-medium hover:text-slate-900'
          }`}
        >
          Agendamentos
        </button>

        {isAdmin && onOpenAdmin && (
          <button
            type="button"
            onClick={onOpenAdmin}
            style={{
              borderBottomColor: isAdminView ? '#0f172a' : 'transparent',
            }}
            className={`whitespace-nowrap shrink-0 py-2.5 border-b-2 cursor-pointer transition-colors ${
              isAdminView
                ? 'text-slate-900 font-bold'
                : 'text-slate-600 font-medium hover:text-slate-900'
            }`}
          >
            Admin
          </button>
        )}
      </nav>
    </header>
  );
}
