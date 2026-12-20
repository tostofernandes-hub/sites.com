/**
 * /client/lib/firebase.ts
 * Inicialização do Firebase SDK (Auth por E-mail/senha + Firestore + Storage opcional),
 * leitura prioritária de VITE_FIREBASE_* com fallback para firebase-applet-config.json,
 * upload de imagens com limite estrito de 10 MB no original (com compressão no navegador) e tratamento estruturado de erros.
 */
import { initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInAnonymously,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc, getDocFromServer, getFirestore } from 'firebase/firestore';
import { getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage';
import defaultConfig from '../../firebase-applet-config.json';
import { isAdminEmail, normalizeEmail } from '../../shared/adminConfig.ts';
import { api } from './api.ts';
import { compressPhotoTwoVersions, dataUrlToFile, MAX_ORIGINAL_FILE_BYTES } from './imageCompression.ts';

export const MAX_IMAGE_UPLOAD_BYTES = MAX_ORIGINAL_FILE_BYTES; // 10 MB
const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};

export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY?.trim() || defaultConfig.apiKey,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || defaultConfig.authDomain,
  projectId: env.VITE_FIREBASE_PROJECT_ID?.trim() || defaultConfig.projectId,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || defaultConfig.storageBucket,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || defaultConfig.messagingSenderId,
  appId: env.VITE_FIREBASE_APP_ID?.trim() || defaultConfig.appId,
  firestoreDatabaseId: env.VITE_FIREBASE_DATABASE_ID?.trim() || defaultConfig.firestoreDatabaseId,
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
auth.languageCode = 'pt';

let storageInstance: ReturnType<typeof getStorage> | null = null;
try {
  if (firebaseConfig.storageBucket) {
    storageInstance = getStorage(app);
  }
} catch {
  storageInstance = null;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function parseReadableFirestoreError(
  error: unknown,
  fallback = 'Não foi possível concluir a operação.'
): string {
  const raw = error instanceof Error ? error.message : String(error ?? '');
  if (!raw) return fallback;

  let parsedInfo: Partial<FirestoreErrorInfo> | null = null;
  if (raw.trim().startsWith('{')) {
    try {
      parsedInfo = JSON.parse(raw) as Partial<FirestoreErrorInfo>;
    } catch {
      parsedInfo = null;
    }
  }

  const innerMessage = (parsedInfo?.error || raw).toLowerCase();
  const op = parsedInfo?.operationType;
  const path = (parsedInfo?.path || '').toLowerCase();

  const isPermissionDenied =
    innerMessage.includes('missing or insufficient permissions') ||
    innerMessage.includes('permission-denied') ||
    innerMessage.includes('permission_denied');

  if (isPermissionDenied) {
    if (path.startsWith('allowedemails')) {
      if (op === OperationType.LIST) {
        return 'Sem permissão para listar e-mails. Verifique as regras.';
      }
      return 'Sem permissão para gerenciar e-mails liberados. Verifique as regras.';
    }
    if (path.startsWith('menus') || path.startsWith('published_sites') || path.startsWith('sites')) {
      if (op === OperationType.LIST) {
        return 'Sem permissão para listar os sites criados. Verifique as regras.';
      }
      return 'Sem permissão para alterar este site. Verifique as regras.';
    }
    if (path.startsWith('agendas')) {
      if (op === OperationType.LIST) {
        return 'Sem permissão para listar as agendas. Verifique as regras.';
      }
      return 'Sem permissão para alterar esta agenda. Verifique as regras.';
    }
    return 'Sem permissão para acessar estes dados. Verifique as regras e se seu e-mail está verificado.';
  }

  if (innerMessage.includes('quota exceeded')) {
    return 'Limite diário de uso do banco atingido. Tente novamente após a renovação da cota.';
  }

  if (innerMessage.includes('client is offline') || innerMessage.includes('unavailable')) {
    return 'Sem conexão com o banco de dados. Verifique sua internet e tente novamente.';
  }

  if (parsedInfo?.error) {
    return parsedInfo.error;
  }

  return raw;
}

export function mapFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  const message = error instanceof Error ? error.message : String(error || '');

  switch (code) {
    case 'auth/email-already-in-use':
      return 'Este e-mail já possui conta. Entre com sua senha ou use "Esqueci minha senha".';
    case 'auth/weak-password':
      return 'A senha deve ter pelo menos 8 caracteres.';
    case 'auth/invalid-email':
      return 'Informe um endereço de e-mail válido.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-mail ou senha incorretos.';
    case 'auth/user-disabled':
      return 'Esta conta foi desativada pelo administrador.';
    case 'auth/too-many-requests':
      return 'Muitas tentativas seguidas. Aguarde alguns minutos e tente novamente.';
    case 'auth/operation-not-allowed':
      return 'O provedor E-mail/senha ainda não está ativado no Firebase Authentication.';
    case 'auth/network-request-failed':
      return 'Sem conexão com a internet. Verifique sua rede e tente novamente.';
    default:
      return message || 'Não foi possível concluir a autenticação.';
  }
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const normalized = normalizeEmail(email);
  const credential = await signInWithEmailAndPassword(auth, normalized, password);
  if (credential.user.emailVerified) {
    await ensureFreshVerifiedToken(credential.user);
  }
  return credential.user;
}

export async function registerWithEmail(email: string, password: string): Promise<User> {
  const normalized = normalizeEmail(email);
  const credential = await createUserWithEmailAndPassword(auth, normalized, password);
  return credential.user;
}

export async function sendResetPasswordEmail(email: string): Promise<void> {
  const normalized = normalizeEmail(email);
  if (!normalized) {
    throw new Error('Informe um endereço de e-mail válido.');
  }
  await sendPasswordResetEmail(auth, normalized);
}

export async function resendVerificationEmail(user: User): Promise<void> {
  await sendEmailVerification(user);
}

export async function ensureFreshVerifiedToken(user: User): Promise<boolean> {
  if (!user.emailVerified) return false;
  try {
    const tokenResult = await user.getIdTokenResult();
    if (tokenResult.claims?.email_verified === true) {
      return true;
    }
    const refreshed = await user.getIdTokenResult(true);
    return refreshed.claims?.email_verified === true || Boolean(user.emailVerified);
  } catch {
    try {
      await user.getIdToken(true);
    } catch {
      // ignora erro transitório de rede ao renovar token
    }
    return Boolean(user.emailVerified);
  }
}

export async function reloadCurrentUser(user: User): Promise<User> {
  await reload(user);
  const current = auth.currentUser || user;
  if (current.emailVerified) {
    await ensureFreshVerifiedToken(current);
  }
  return current;
}

export async function checkEmailAllowedInFirestore(
  email: string
): Promise<{ allowed: boolean; isAdmin: boolean }> {
  const normalized = normalizeEmail(email);
  if (!normalized) return { allowed: false, isAdmin: false };
  if (isAdminEmail(normalized)) {
    return { allowed: true, isAdmin: true };
  }
  try {
    const snap = await getDoc(doc(db, 'allowedEmails', normalized));
    const allowed = snap.exists() && snap.data()?.active === true;
    return { allowed, isAdmin: false };
  } catch {
    return { allowed: false, isAdmin: false };
  }
}

export async function signOutFirebase(): Promise<void> {
  await firebaseSignOut(auth);
}

/**
 * Login anônimo do Firebase chamado EXCLUSIVAMENTE sob demanda (ex.: ao tocar em "Enviar avaliação").
 * Nunca chamar no carregamento da página.
 */
export async function ensureAnonymousAuth(): Promise<User> {
  if (auth.currentUser) {
    return auth.currentUser;
  }
  try {
    const credential = await signInAnonymously(auth);
    return credential.user;
  } catch (error) {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code || '')
        : '';
    if (code === 'auth/operation-not-allowed' || code === 'auth/admin-restricted-operation') {
      throw new Error(
        'Login anônimo não está ativado no Firebase Authentication. Ative o provedor Anônimo no console do Firebase.'
      );
    }
    throw new Error(mapFirebaseAuthError(error));
  }
}

/**
 * Faz upload de imagem validando estritamente formato (JPG/PNG/WebP) e tamanho máximo de 10 MB no original.
 * Comprime no navegador via canvas (WebP com fallback JPEG) antes do envio.
 */
export async function uploadImageWithLimit(
  file: File,
  ownerUid?: string
): Promise<{ url: string; source: 'upload' }> {
  if (!ALLOWED_IMAGE_MIME.has(file.type.toLowerCase())) {
    throw new Error('Formato inválido. Envie apenas JPG, PNG ou WebP.');
  }
  if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
    throw new Error('A imagem original deve ter no máximo 10 MB.');
  }

  let fileToUpload: File = file;
  try {
    const compressed = await compressPhotoTwoVersions(file);
    fileToUpload = dataUrlToFile(compressed.largeDataUrl, `img-${Date.now()}`);
  } catch {
    fileToUpload = file;
  }

  if (storageInstance && ownerUid) {
    try {
      const safeExt =
        fileToUpload.type === 'image/png'
          ? 'png'
          : fileToUpload.type === 'image/webp'
            ? 'webp'
            : 'jpg';
      const storageRef = ref(
        storageInstance,
        `menus/${ownerUid}/img-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`
      );
      await uploadBytes(storageRef, fileToUpload, { contentType: fileToUpload.type });
      const url = await getDownloadURL(storageRef);
      if (url.length <= 500) {
        return { url, source: 'upload' };
      }
    } catch {
      // Fallback para o endpoint local /api/images/upload se Storage não estiver habilitado no projeto
    }
  }

  return api.uploadImage(fileToUpload);
}
