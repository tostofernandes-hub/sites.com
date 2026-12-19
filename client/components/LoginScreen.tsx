/**
 * /client/components/LoginScreen.tsx
 * Tela de acesso exclusiva para o painel de criação (sites.com) via E-mail e Senha,
 * com criação de conta, confirmação obrigatória de e-mail e redefinição de senha.
 */
import { useState, type FormEvent } from 'react';
import { CheckCircle2, Eye, EyeOff, KeyRound, Loader2, LogOut, Mail, ShieldAlert } from 'lucide-react';
import { useFirebaseAuth } from '../lib/FirebaseProvider.tsx';

type AuthMode = 'login' | 'register' | 'reset';

export function LoginScreen() {
  const {
    firebaseUser,
    userEmail,
    isEmailVerified,
    isAuthorized,
    accessError,
    clearAccessError,
    signInEmail,
    registerEmail,
    resetPassword,
    resendVerification,
    refreshVerification,
    signOut,
  } = useFirebaseAuth();

  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [verificationNotice, setVerificationNotice] = useState<string | null>(null);

  const isPendingVerification = Boolean(firebaseUser && !isEmailVerified && isAuthorized);

  function switchMode(next: AuthMode) {
    setMode(next);
    setErrorMsg(null);
    setInfoMsg(null);
    setVerificationNotice(null);
    clearAccessError();
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setVerificationNotice(null);
    clearAccessError();

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMsg('Informe um endereço de e-mail válido.');
      return;
    }

    if (mode === 'reset') {
      setLoading(true);
      try {
        await resetPassword(trimmedEmail);
        setInfoMsg('Enviamos um e-mail com o link para redefinir sua senha.');
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Não foi possível enviar o e-mail.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (mode === 'register') {
      if (password.length < 8) {
        setErrorMsg('A senha deve ter no mínimo 8 caracteres.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('As senhas digitadas não conferem.');
        return;
      }
      setLoading(true);
      try {
        await registerEmail(trimmedEmail, password);
        setVerificationNotice(
          'Enviamos um link para confirmar seu e-mail. Depois de confirmar, volte e entre.'
        );
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Não foi possível criar a conta.');
      } finally {
        setLoading(false);
      }
      return;
    }

    // mode === 'login'
    if (!password) {
      setErrorMsg('Informe sua senha para entrar.');
      return;
    }
    setLoading(true);
    try {
      await signInEmail(trimmedEmail, password);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Não foi possível entrar.');
    } finally {
      setLoading(false);
    }
  }

  async function handleResendVerification() {
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      await resendVerification();
      setInfoMsg('E-mail de confirmação reenviado. Verifique sua caixa de entrada e spam.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Não foi possível reenviar o e-mail.');
    } finally {
      setLoading(false);
    }
  }

  async function handleRefreshVerification() {
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      const verified = await refreshVerification();
      if (!verified) {
        setErrorMsg('Seu e-mail ainda consta como não confirmado. Abra o link enviado e tente novamente.');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erro ao verificar confirmação.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSignOut() {
    setErrorMsg(null);
    setInfoMsg(null);
    setVerificationNotice(null);
    setLoading(true);
    try {
      await signOut();
    } finally {
      setLoading(false);
    }
  }

  const displayedError = errorMsg || accessError;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between px-4 py-10">
      <div className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
          <div className="space-y-1">
            <div className="text-2xl font-extrabold tracking-tight text-slate-900">sites.com</div>
            <p className="text-sm text-slate-600">
              Painel de criação de cardápios e lojas digitais
            </p>
          </div>

          {displayedError && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-700 flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{displayedError}</span>
            </div>
          )}

          {infoMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-800 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{infoMsg}</span>
            </div>
          )}

          {isPendingVerification ? (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                <div className="flex items-center gap-2 text-sm font-bold text-amber-900">
                  <Mail className="w-4 h-4 shrink-0" />
                  <span>Confirme seu e-mail para continuar</span>
                </div>
                <p className="text-xs sm:text-sm text-amber-800 leading-relaxed">
                  {verificationNotice ||
                    'Enviamos um link para confirmar seu e-mail. Depois de confirmar, volte e entre.'}
                </p>
                {userEmail && (
                  <div className="text-xs font-mono text-amber-900 pt-1 break-all">
                    {userEmail}
                  </div>
                )}
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void handleRefreshVerification()}
                  className="w-full py-2.5 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  <span>Já confirmei meu e-mail</span>
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void handleResendVerification()}
                  className="w-full py-2.5 px-4 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Mail className="w-4 h-4" />
                  <span>Reenviar e-mail de confirmação</span>
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void handleSignOut()}
                  className="w-full py-2 px-4 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sair e usar outro e-mail</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              <div className="flex border-b border-slate-200 gap-4 text-sm">
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className={`pb-2.5 border-b-2 font-semibold cursor-pointer transition-colors ${
                    mode === 'login'
                      ? 'border-slate-900 text-slate-900'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Entrar
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className={`pb-2.5 border-b-2 font-semibold cursor-pointer transition-colors ${
                    mode === 'register'
                      ? 'border-slate-900 text-slate-900'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Criar conta
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('reset')}
                  className={`pb-2.5 border-b-2 font-semibold cursor-pointer transition-colors ${
                    mode === 'reset'
                      ? 'border-slate-900 text-slate-900'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Esqueci minha senha
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="login-email">
                  E-mail
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="w-full border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>

              {mode !== 'reset' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="login-password">
                    Senha {mode === 'register' ? '(mínimo 8 caracteres)' : ''}
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                      required
                      minLength={mode === 'register' ? 8 : undefined}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={mode === 'register' ? 'Mínimo 8 caracteres' : 'Sua senha'}
                      className="w-full border border-slate-200 rounded-lg pl-3.5 pr-10 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="login-confirm-password">
                    Confirmar senha
                  </label>
                  <div className="relative">
                    <input
                      id="login-confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      minLength={8}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repita sua senha"
                      className="w-full border border-slate-200 rounded-lg pl-3.5 pr-10 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((v) => !v)}
                      aria-label={showConfirmPassword ? 'Ocultar confirmação de senha' : 'Mostrar confirmação de senha'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>
                  {mode === 'login'
                    ? 'Entrar'
                    : mode === 'register'
                      ? 'Criar conta'
                      : 'Enviar link de redefinição'}
                </span>
              </button>

              {mode === 'login' && (
                <div className="flex items-center justify-between text-xs pt-1">
                  <button
                    type="button"
                    onClick={() => switchMode('register')}
                    className="font-semibold text-slate-700 hover:text-slate-900 underline cursor-pointer"
                  >
                    Criar conta
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('reset')}
                    className="font-medium text-slate-600 hover:text-slate-900 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Esqueci minha senha</span>
                  </button>
                </div>
              )}

              {mode !== 'login' && (
                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="text-xs font-semibold text-slate-700 hover:text-slate-900 underline cursor-pointer"
                  >
                    Voltar para Entrar
                  </button>
                </div>
              )}
            </form>
          )}
        </div>
      </div>

      <footer className="text-center text-xs text-slate-500 pt-6">
        <span className="font-extrabold text-slate-900 tracking-tight">sites.com</span>
        <span className="mx-2" aria-hidden="true">·</span>
        <span>Acesso exclusivo para usuários autorizados</span>
      </footer>
    </div>
  );
}
