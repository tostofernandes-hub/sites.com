/**
 * /client/lib/FirebaseProvider.tsx
 * Provedor de autenticação por E-mail/senha com verificação obrigatória de e-mail,
 * checagem contínua da lista allowedEmails, revogação imediata quando desativado
 * e sincronização segura do perfil do usuário em /users/{uid}.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { isAdminEmail, normalizeEmail } from '../../shared/adminConfig.ts';
import {
  auth,
  checkEmailAllowedInFirestore,
  db,
  ensureFreshVerifiedToken,
  handleFirestoreError,
  mapFirebaseAuthError,
  OperationType,
  registerWithEmail,
  reloadCurrentUser,
  resendVerificationEmail,
  sendResetPasswordEmail,
  signInWithEmail,
  signOutFirebase,
} from './firebase.ts';

export const NOT_ALLOWED_MESSAGE = 'Este e-mail ainda não foi liberado. Peça ao administrador.';

function isPublicStorefrontPath(): boolean {
  if (typeof window === 'undefined') return false;
  return /^\/(?:m|a)\/[^/]+\/?$/.test(window.location.pathname);
}

interface FirebaseContextValue {
  authReady: boolean;
  checkingAccess: boolean;
  firebaseUser: User | null;
  userEmail: string;
  isEmailVerified: boolean;
  isAuthorized: boolean;
  isAdmin: boolean;
  isAuthenticated: boolean;
  accessError: string | null;
  clearAccessError: () => void;
  signInEmail: (email: string, password: string) => Promise<User>;
  registerEmail: (email: string, password: string) => Promise<User>;
  resetPassword: (email: string) => Promise<void>;
  resendVerification: () => Promise<void>;
  refreshVerification: () => Promise<boolean>;
  signOut: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

async function syncUserProfileToFirestore(user: User): Promise<void> {
  const email = normalizeEmail(user.email);
  if (!user.uid || !email || !user.emailVerified) return;
  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const displayName = (user.displayName || email.split('@')[0] || 'Usuário').trim().slice(0, 120);
  const photoURL = (user.photoURL || '').trim().slice(0, 500);

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        displayName,
        email: email.slice(0, 200),
        ...(photoURL ? { photoURL } : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return;
    }

    const existing = snap.data() as {
      displayName?: string;
      email?: string;
      photoURL?: string;
    };
    const sameDisplay = existing.displayName === displayName;
    const sameEmail = existing.email === email;
    const samePhoto = (existing.photoURL || '') === photoURL;
    if (sameDisplay && sameEmail && samePhoto) return;

    await updateDoc(userRef, {
      displayName,
      email: email.slice(0, 200),
      ...(photoURL ? { photoURL } : {}),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [accessError, setAccessError] = useState<string | null>(null);
  const allowUnsubRef = useRef<(() => void) | null>(null);

  const cleanupAllowListener = useCallback(() => {
    if (allowUnsubRef.current) {
      allowUnsubRef.current();
      allowUnsubRef.current = null;
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      cleanupAllowListener();

      // Nas páginas públicas (/m/:slug e /a/:slug), clientes não passam pela regra de allowedEmails
      if (isPublicStorefrontPath()) {
        setFirebaseUser(user);
        setIsEmailVerified(Boolean(user?.emailVerified));
        setIsAuthorized(false);
        setIsAdmin(false);
        setCheckingAccess(false);
        setAuthReady(true);
        return;
      }

      if (!user || user.isAnonymous) {
        setFirebaseUser(null);
        setIsEmailVerified(false);
        setIsAuthorized(false);
        setIsAdmin(false);
        setCheckingAccess(false);
        setAuthReady(true);
        return;
      }

      const normEmail = normalizeEmail(user.email);
      if (!normEmail) {
        await signOutFirebase().catch(() => {});
        setFirebaseUser(null);
        setIsEmailVerified(false);
        setIsAuthorized(false);
        setIsAdmin(false);
        setAccessError(NOT_ALLOWED_MESSAGE);
        setCheckingAccess(false);
        setAuthReady(true);
        return;
      }

      setCheckingAccess(true);
      const adminFlag = isAdminEmail(normEmail);
      const { allowed } = await checkEmailAllowedInFirestore(normEmail);

      if (!allowed) {
        setAccessError(NOT_ALLOWED_MESSAGE);
        await signOutFirebase().catch(() => {});
        setFirebaseUser(null);
        setIsEmailVerified(false);
        setIsAuthorized(false);
        setIsAdmin(false);
        setCheckingAccess(false);
        setAuthReady(true);
        return;
      }

      const verified = user.emailVerified ? await ensureFreshVerifiedToken(user) : false;

      setFirebaseUser(user);
      setIsEmailVerified(verified);
      setIsAuthorized(true);
      setIsAdmin(adminFlag);
      setCheckingAccess(false);
      setAuthReady(true);

      if (verified) {
        void syncUserProfileToFirestore(user).catch(() => {
          // handleFirestoreError já registra os detalhes estruturados
        });
      }

      // Escuta em documento único para revogar acesso imediatamente caso o Admin desative ou remova o e-mail
      if (!adminFlag) {
        allowUnsubRef.current = onSnapshot(
          doc(db, 'allowedEmails', normEmail),
          (snap) => {
            const stillActive = snap.exists() && snap.data()?.active === true;
            if (!stillActive) {
              setAccessError(NOT_ALLOWED_MESSAGE);
              void signOutFirebase().catch(() => {});
            }
          },
          () => {
            // Ignora erro transitório se usuário acabou de sair
          }
        );
      }
    });

    return () => {
      cleanupAllowListener();
      unsubscribe();
    };
  }, [cleanupAllowListener]);

  const clearAccessError = useCallback(() => {
    setAccessError(null);
  }, []);

  const signInEmail = useCallback(async (email: string, password: string): Promise<User> => {
    setAccessError(null);
    const normEmail = normalizeEmail(email);
    try {
      const user = await signInWithEmail(normEmail, password);
      const { allowed } = await checkEmailAllowedInFirestore(normEmail);
      if (!allowed) {
        setAccessError(NOT_ALLOWED_MESSAGE);
        await signOutFirebase().catch(() => {});
        throw new Error(NOT_ALLOWED_MESSAGE);
      }
      return user;
    } catch (error) {
      if (error instanceof Error && error.message === NOT_ALLOWED_MESSAGE) {
        throw error;
      }
      throw new Error(mapFirebaseAuthError(error));
    }
  }, []);

  const registerEmail = useCallback(async (email: string, password: string): Promise<User> => {
    setAccessError(null);
    const normEmail = normalizeEmail(email);
    if (password.length < 8) {
      throw new Error('A senha deve ter pelo menos 8 caracteres.');
    }
    try {
      const user = await registerWithEmail(normEmail, password);
      const { allowed } = await checkEmailAllowedInFirestore(normEmail);
      if (!allowed) {
        setAccessError(NOT_ALLOWED_MESSAGE);
        await signOutFirebase().catch(() => {});
        throw new Error(NOT_ALLOWED_MESSAGE);
      }
      await resendVerificationEmail(user);
      return user;
    } catch (error) {
      if (error instanceof Error && error.message === NOT_ALLOWED_MESSAGE) {
        throw error;
      }
      throw new Error(mapFirebaseAuthError(error));
    }
  }, []);

  const resetPassword = useCallback(async (email: string): Promise<void> => {
    try {
      await sendResetPasswordEmail(email);
    } catch (error) {
      throw new Error(mapFirebaseAuthError(error));
    }
  }, []);

  const resendVerification = useCallback(async (): Promise<void> => {
    const current = auth.currentUser;
    if (!current) {
      throw new Error('Nenhuma sessão ativa encontrada. Entre novamente com seu e-mail e senha.');
    }
    try {
      await resendVerificationEmail(current);
    } catch (error) {
      throw new Error(mapFirebaseAuthError(error));
    }
  }, []);

  const refreshVerification = useCallback(async (): Promise<boolean> => {
    const current = auth.currentUser;
    if (!current) return false;
    const updated = await reloadCurrentUser(current);
    const verified = updated.emailVerified ? await ensureFreshVerifiedToken(updated) : false;
    setFirebaseUser(updated);
    setIsEmailVerified(verified);
    if (verified) {
      void syncUserProfileToFirestore(updated).catch(() => {
        // handleFirestoreError já registra os detalhes estruturados
      });
    }
    return verified;
  }, []);

  const signOut = useCallback(async (): Promise<void> => {
    cleanupAllowListener();
    await signOutFirebase();
  }, [cleanupAllowListener]);

  const userEmail = normalizeEmail(firebaseUser?.email);
  const isAuthenticated = Boolean(firebaseUser && isEmailVerified && isAuthorized);

  return (
    <FirebaseContext.Provider
      value={{
        authReady,
        checkingAccess,
        firebaseUser,
        userEmail,
        isEmailVerified,
        isAuthorized,
        isAdmin,
        isAuthenticated,
        accessError,
        clearAccessError,
        signInEmail,
        registerEmail,
        resetPassword,
        resendVerification,
        refreshVerification,
        signOut,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebaseAuth(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebaseAuth must be used inside FirebaseProvider');
  }
  return ctx;
}
