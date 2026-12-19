/**
 * /shared/adminConfig.ts
 * Configuração centralizada do e-mail de administrador e normalização de e-mails.
 * O valor padrão corresponde ao proprietário configurado nas Regras do Firestore.
 */
export const DEFAULT_ADMIN_EMAIL = 'lorenzotfernandes@gmail.com';

export function normalizeEmail(email: string | null | undefined): string {
  return String(email ?? '').trim().toLowerCase();
}

export function getAdminEmail(): string {
  try {
    const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
    const override = normalizeEmail(env?.VITE_ADMIN_EMAIL);
    if (override) return override;
  } catch {
    // Em ambiente Node/SSR usa o padrão
  }
  return DEFAULT_ADMIN_EMAIL;
}

export function isAdminEmail(email: string | null | undefined): boolean {
  const norm = normalizeEmail(email);
  return Boolean(norm) && norm === getAdminEmail();
}
