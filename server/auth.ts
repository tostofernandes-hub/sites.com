/**
 * /server/auth.ts
 * Autenticação segura de usuários (restaurantes) usando scrypt para senhas
 * e tokens Bearer assinados com HMAC-SHA256.
 * Inclui usuário demonstração para acesso imediato aos cardápios iniciais.
 */
import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';
import { db, type UserRow } from './db.ts';

// Chave de assinatura em memória caso SESSION_SECRET não esteja definida no ambiente
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 dias

export interface AuthUser {
  id: number;
  nome: string;
  email: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

export function signToken(user: AuthUser): string {
  const payload = Buffer.from(
    JSON.stringify({
      uid: user.id,
      nome: user.nome,
      email: user.email,
      exp: Date.now() + TOKEN_TTL_MS,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyToken(token: string): AuthUser | null {
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const payload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      uid: number;
      nome: string;
      email: string;
      exp: number;
    };
    if (!data.uid || Date.now() > data.exp) return null;
    return { id: data.uid, nome: data.nome, email: data.email };
  } catch {
    return null;
  }
}

/**
 * Garante a existência da conta de demonstração padrão do estúdio MenuForge
 */
export function ensureDemoUser(): UserRow {
  const demoEmail = 'chef@imaiizakaya.com.br';
  const existing = db.prepare('SELECT * FROM usuarios WHERE email = ?').get(demoEmail) as UserRow | undefined;
  if (existing) return existing;

  const hash = hashPassword('menuforge-demo');
  const res = db
    .prepare('INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)')
    .run('Chef Kenji Imai', demoEmail, hash);
  return db.prepare('SELECT * FROM usuarios WHERE id = ?').get(Number(res.lastInsertRowid)) as UserRow;
}

/**
 * Middleware: verifica Bearer token ou atribui a sessão de demonstração
 * quando o visitante ainda está explorando o workspace inicial.
 */
export function resolveUserMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const user = verifyToken(token);
    if (!user) {
      res.status(401).json({ error: 'Sessão expirada ou inválida. Faça login novamente.' });
      return;
    }
    const dbUser = db.prepare('SELECT id, nome, email FROM usuarios WHERE id = ?').get(user.id) as AuthUser | undefined;
    if (!dbUser) {
      res.status(401).json({ error: 'Usuário não encontrado.' });
      return;
    }
    req.user = dbUser;
    next();
    return;
  }

  // Fallback para workspace de demonstração inicial (Imai Izakaya)
  const demo = ensureDemoUser();
  req.user = { id: demo.id, nome: demo.nome, email: demo.email };
  next();
}
