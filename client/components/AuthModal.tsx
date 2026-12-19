/**
 * /client/components/AuthModal.tsx
 * Modal "Conta" no cabeçalho: exibe e-mail conectado, selo de Administrador (se aplicável),
 * botão "Redefinir senha" e botão "Sair".
 */
import { useState } from 'react';
import { CheckCircle2, KeyRound, Loader2, LogOut, ShieldCheck, X } from 'lucide-react';
import { useFirebaseAuth } from '../lib/FirebaseProvider.tsx';
import type { AuthUser } from '../types.ts';

interface AuthModalProps {
  currentUser: AuthUser | null;
  onAuthenticated: () => void;
  onClose: () => void;
}

export function AuthModal({ currentUser, onAuthenticated, onClose }: AuthModalProps) {
  const { userEmail, isAdmin, resetPassword, signOut } = useFirebaseAuth();
  const [loadingReset, setLoadingReset] = useState(false);
  const [loadingOut, setLoadingOut] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const effectiveEmail = userEmail || currentUser?.email || '';

  async function handleResetPassword() {
    if (!effectiveEmail) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoadingReset(true);
    try {
      await resetPassword(effectiveEmail);
      setSuccessMsg('Enviamos um e-mail com o link oficial para redefinir sua senha.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao enviar e-mail de redefinição.');
    } finally {
      setLoadingReset(false);
    }
  }

  async function handleSignOut() {
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoadingOut(true);
    try {
      await signOut();
      onAuthenticated();
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao sair da conta.');
    } finally {
      setLoadingOut(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-sm font-extrabold tracking-tight text-slate-900">sites.com</div>
            <h2 className="text-lg font-bold text-slate-900 mt-0.5">Conta</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorMsg && (
          <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center text-sm font-bold shrink-0">
              {(effectiveEmail || 'U').slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <div className="text-sm font-bold text-slate-900 truncate">
                  {currentUser?.nome || effectiveEmail}
                </div>
                {isAdmin && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900 text-white text-[11px] font-semibold shrink-0">
                    <ShieldCheck className="w-3 h-3" />
                    Admin
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-600 truncate">{effectiveEmail}</div>
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={loadingReset || loadingOut || !effectiveEmail}
              onClick={() => void handleResetPassword()}
              className="w-full py-2.5 px-4 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loadingReset ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
              <span>{loadingReset ? 'Enviando...' : 'Redefinir senha'}</span>
            </button>

            <button
              type="button"
              disabled={loadingReset || loadingOut}
              onClick={() => void handleSignOut()}
              className="w-full py-2.5 px-4 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-700 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loadingOut ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
              <span>{loadingOut ? 'Saindo...' : 'Sair'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
