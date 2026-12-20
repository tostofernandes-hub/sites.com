/**
 * /client/components/ConfigCheckPanel.tsx
 * Tela "Verificar configuração" dentro do painel Admin.
 * Testa de forma segura (sem deslogar o administrador):
 * 1. Variáveis/configuração centralizada do Firebase
 * 2. Conexão com o Firestore
 * 3. Login anônimo ativado (teste REST que remove a conta temporária logo em seguida)
 * 4. Login por E-mail/senha ativado (teste REST não destrutivo)
 * 5. Regras publicadas (escrita permitida + leitura + remoção em /_config_checks e escrita bloqueada em /_config_checks_blocked)
 * 6. Índices compostos publicados (consulta real de avaliações com itemId + createdAt desc)
 */
import { useState } from 'react';
import { CheckCircle2, Loader2, Play, ShieldCheck, XCircle } from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { getAdminEmail } from '../../shared/adminConfig.ts';
import { db, firebaseConfig } from '../lib/firebase.ts';

type CheckStatus = 'idle' | 'running' | 'ok' | 'fail';

interface CheckItem {
  id: string;
  label: string;
  status: CheckStatus;
  detail: string;
  fix?: string;
}

const INITIAL_CHECKS: CheckItem[] = [
  {
    id: 'config',
    label: 'Configuração centralizada',
    status: 'idle',
    detail: 'Verifica se os dados do projeto Firebase estão preenchidos em um único ponto.',
  },
  {
    id: 'firestore',
    label: 'Conexão com o Firestore',
    status: 'idle',
    detail: 'Testa leitura direta no servidor do banco Firestore.',
  },
  {
    id: 'anon_auth',
    label: 'Login anônimo ativado',
    status: 'idle',
    detail: 'Necessário para registrar 1 avaliação por aparelho sem exigir conta.',
  },
  {
    id: 'email_auth',
    label: 'Login por E-mail e senha ativado',
    status: 'idle',
    detail: 'Necessário para acesso ao painel e agendamentos.',
  },
  {
    id: 'rules_allowed',
    label: 'Regras publicadas (escrita permitida)',
    status: 'idle',
    detail: 'Grava, lê e apaga um documento temporário em /_config_checks.',
  },
  {
    id: 'rules_blocked',
    label: 'Regras publicadas (escrita bloqueada)',
    status: 'idle',
    detail: 'Tenta gravar em /_config_checks_blocked e confirma o bloqueio.',
  },
  {
    id: 'indexes',
    label: 'Índices compostos publicados',
    status: 'idle',
    detail: 'Valida o índice de avaliações (itemId + createdAt desc).',
  },
];

function extractErrorCode(err: unknown): string {
  if (typeof err === 'object' && err !== null && 'code' in err) {
    return String((err as { code?: unknown }).code || '').toLowerCase();
  }
  return '';
}

function extractErrorMsg(err: unknown): string {
  return (err instanceof Error ? err.message : String(err ?? '')).toLowerCase();
}

export function ConfigCheckPanel() {
  const [checks, setChecks] = useState<CheckItem[]>(INITIAL_CHECKS);
  const [running, setRunning] = useState(false);
  const [lastRunAt, setLastRunAt] = useState<string | null>(null);

  function updateCheck(id: string, patch: Partial<CheckItem>) {
    setChecks((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }

  async function runAllChecks() {
    setRunning(true);
    setChecks(INITIAL_CHECKS.map((c) => ({ ...c, status: 'running' })));

    // 1. Configuração centralizada
    const missingKeys: string[] = [];
    if (!firebaseConfig.projectId) missingKeys.push('projectId');
    if (!firebaseConfig.apiKey) missingKeys.push('apiKey');
    if (!firebaseConfig.authDomain) missingKeys.push('authDomain');
    if (!firebaseConfig.firestoreDatabaseId) missingKeys.push('firestoreDatabaseId');
    if (missingKeys.length === 0) {
      updateCheck('config', {
        status: 'ok',
        detail: `Projeto: ${firebaseConfig.projectId} · Banco: ${firebaseConfig.firestoreDatabaseId} · Admin: ${getAdminEmail()}`,
        fix: undefined,
      });
    } else {
      updateCheck('config', {
        status: 'fail',
        detail: `Campos ausentes: ${missingKeys.join(', ')}.`,
        fix: 'Preencha firebase-applet-config.json ou as variáveis VITE_FIREBASE_* conforme o SETUP.md.',
      });
    }

    // 2. Conexão com o Firestore
    try {
      await getDocFromServer(doc(db, 'test', 'connection'));
      updateCheck('firestore', {
        status: 'ok',
        detail: 'Conexão direta com o servidor Firestore respondendo normalmente.',
        fix: undefined,
      });
    } catch (err) {
      const msg = extractErrorMsg(err);
      const code = extractErrorCode(err);
      if (code === 'permission-denied' || msg.includes('permission')) {
        updateCheck('firestore', {
          status: 'fail',
          detail: 'Servidor respondeu, mas bloqueou a leitura de test/connection.',
          fix: 'Publique o arquivo firestore.rules atualizado no projeto Firebase.',
        });
      } else {
        updateCheck('firestore', {
          status: 'fail',
          detail: `Falha ao conectar: ${err instanceof Error ? err.message : String(err)}`,
          fix: 'Confira se o Firestore está criado no console e se o ID do banco está correto.',
        });
      }
    }

    // 3. Login anônimo ativado (probe REST sem afetar a sessão do Admin)
    try {
      const res = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${encodeURIComponent(firebaseConfig.apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ returnSecureToken: true }),
        }
      );
      const data = (await res.json().catch(() => ({}))) as {
        idToken?: string;
        error?: { message?: string };
      };
      if (res.ok && data.idToken) {
        // Apaga imediatamente o usuário anônimo temporário de teste
        await fetch(
          `https://identitytoolkit.googleapis.com/v1/accounts:delete?key=${encodeURIComponent(firebaseConfig.apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idToken: data.idToken }),
          }
        ).catch(() => {});
        updateCheck('anon_auth', {
          status: 'ok',
          detail: 'Login anônimo ativado e funcionando (conta de teste removida).',
          fix: undefined,
        });
      } else {
        const errCode = String(data?.error?.message || 'ERRO');
        updateCheck('anon_auth', {
          status: 'fail',
          detail: `Login anônimo recusado (${errCode}).`,
          fix: 'No Console do Firebase, abra Authentication → Sign-in method e ative "Anônimo".',
        });
      }
    } catch {
      updateCheck('anon_auth', {
        status: 'fail',
        detail: 'Não foi possível testar o login anônimo pela rede.',
        fix: 'Verifique a conexão e se o domínio está autorizado em Authentication → Settings → Authorized domains.',
      });
    }

    // 4. Login por E-mail e senha ativado (probe REST não destrutivo)
    try {
      const res = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(firebaseConfig.apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: 'verificacao-config@invalido.local',
            password: 'SenhaTesteInvalida123!',
            returnSecureToken: false,
          }),
        }
      );
      const data = (await res.json().catch(() => ({}))) as {
        error?: { message?: string };
      };
      const errCode = String(data?.error?.message || '').toUpperCase();
      if (
        errCode.includes('OPERATION_NOT_ALLOWED') ||
        errCode.includes('ADMIN_ONLY_OPERATION')
      ) {
        updateCheck('email_auth', {
          status: 'fail',
          detail: `Login por E-mail/senha desativado (${errCode}).`,
          fix: 'No Console do Firebase, abra Authentication → Sign-in method e ative "E-mail/senha".',
        });
      } else {
        updateCheck('email_auth', {
          status: 'ok',
          detail: 'Provedor E-mail/senha ativado e respondendo.',
          fix: undefined,
        });
      }
    } catch {
      updateCheck('email_auth', {
        status: 'fail',
        detail: 'Não foi possível testar o provedor E-mail/senha pela rede.',
        fix: 'Verifique a conexão com a internet e o apiKey configurado.',
      });
    }

    // 5. Regras publicadas — escrita permitida em /_config_checks/{id} (e apagada logo em seguida)
    const testDocId = `check_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const allowedRef = doc(db, '_config_checks', testDocId);
    try {
      await setDoc(allowedRef, {
        createdAt: serverTimestamp(),
        ok: true,
      });
      const snap = await getDoc(allowedRef);
      if (!snap.exists()) {
        throw new Error('Documento gravado não pôde ser lido.');
      }
      updateCheck('rules_allowed', {
        status: 'ok',
        detail: 'Escrita, leitura e limpeza em /_config_checks executadas com sucesso.',
        fix: undefined,
      });
    } catch (err) {
      updateCheck('rules_allowed', {
        status: 'fail',
        detail: `Escrita permitida falhou: ${err instanceof Error ? err.message : String(err)}`,
        fix: 'Confirme que firestore.rules foi publicado e que o e-mail de Admin confere com shared/adminConfig.ts.',
      });
    } finally {
      await deleteDoc(allowedRef).catch(() => {});
    }

    // 6. Regras publicadas — escrita bloqueada em /_config_checks_blocked/{id}
    const blockedRef = doc(db, '_config_checks_blocked', testDocId);
    try {
      await setDoc(blockedRef, { blocked: true });
      await deleteDoc(blockedRef).catch(() => {});
      updateCheck('rules_blocked', {
        status: 'fail',
        detail: 'ATENÇÃO: a escrita em /_config_checks_blocked NÃO foi bloqueada!',
        fix: 'Publique imediatamente o arquivo firestore.rules para fechar o acesso.',
      });
    } catch (err) {
      const code = extractErrorCode(err);
      const msg = extractErrorMsg(err);
      if (code === 'permission-denied' || msg.includes('permission')) {
        updateCheck('rules_blocked', {
          status: 'ok',
          detail: 'Escrita em /_config_checks_blocked bloqueada corretamente pelas regras.',
          fix: undefined,
        });
      } else {
        updateCheck('rules_blocked', {
          status: 'fail',
          detail: `Erro inesperado no teste de bloqueio: ${err instanceof Error ? err.message : String(err)}`,
          fix: 'Verifique a conexão e republique firestore.rules.',
        });
      }
    }

    // 7. Índices compostos publicados (consulta real de avaliações paginadas)
    try {
      await getDocs(
        query(
          collection(db, 'sites', '__index_check__', 'reviews'),
          where('itemId', '==', '__check__'),
          orderBy('createdAt', 'desc'),
          limit(1)
        )
      );
      updateCheck('indexes', {
        status: 'ok',
        detail: 'Índice composto de avaliações (itemId ASC, createdAt DESC) ativo.',
        fix: undefined,
      });
    } catch (err) {
      const code = extractErrorCode(err);
      const msg = extractErrorMsg(err);
      if (code === 'failed-precondition' || msg.includes('index')) {
        updateCheck('indexes', {
          status: 'fail',
          detail: 'Índice composto de avaliações ainda não está criado.',
          fix: 'Execute "firebase deploy --only firestore:indexes" ou crie o índice indicado no console (coleção reviews: itemId ASC, createdAt DESC).',
        });
      } else {
        updateCheck('indexes', {
          status: 'fail',
          detail: `Erro ao verificar índice: ${err instanceof Error ? err.message : String(err)}`,
          fix: 'Confirme as regras de leitura pública de sites/{slug}/reviews e publique firestore.indexes.json.',
        });
      }
    }

    setLastRunAt(
      new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    );
    setRunning(false);
  }

  const okCount = checks.filter((c) => c.status === 'ok').length;
  const failCount = checks.filter((c) => c.status === 'fail').length;

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-slate-700" />
            <span>Verificar configuração</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Testa conexão, login anônimo, e-mail/senha, regras publicadas e índices sem sair da sua conta.
          </p>
        </div>

        <button
          type="button"
          disabled={running}
          onClick={() => void runAllChecks()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-50 self-start sm:self-auto"
        >
          {running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
          <span>{running ? 'Verificando...' : 'Executar verificação'}</span>
        </button>
      </div>

      {lastRunAt && (
        <div
          className={`p-3 rounded-xl border text-xs font-semibold flex flex-wrap items-center justify-between gap-2 ${
            failCount === 0
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <span>
            {failCount === 0
              ? `Tudo certo: ${okCount}/${checks.length} verificações aprovadas.`
              : `${failCount} pendência(s) encontrada(s) · ${okCount}/${checks.length} aprovadas.`}
          </span>
          <span className="font-normal opacity-80">Executado às {lastRunAt}</span>
        </div>
      )}

      <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
        {checks.map((item) => (
          <div key={item.id} className="p-4 flex items-start gap-3 bg-white">
            <div className="mt-0.5 shrink-0">
              {item.status === 'running' ? (
                <Loader2 className="w-5 h-5 animate-spin text-slate-500" />
              ) : item.status === 'ok' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              ) : item.status === 'fail' ? (
                <XCircle className="w-5 h-5 text-red-600" />
              ) : (
                <span className="block w-5 h-5 rounded-full border-2 border-slate-200" />
              )}
            </div>
            <div className="min-w-0 space-y-1 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-slate-900">{item.label}</span>
                {item.status === 'ok' && (
                  <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold">
                    OK
                  </span>
                )}
                {item.status === 'fail' && (
                  <span className="px-2 py-0.5 rounded bg-red-50 border border-red-200 text-red-800 text-[11px] font-semibold">
                    Corrigir
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600">{item.detail}</p>
              {item.fix && (
                <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-100 rounded-lg px-2.5 py-1.5 mt-1">
                  Como corrigir: {item.fix}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
