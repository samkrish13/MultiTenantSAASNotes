import jwt, { Secret } from 'jsonwebtoken';

export type JwtPayload = {
  sub: number;
  tenantId: number;
  tenantSlug: string;
  role: 'ADMIN' | 'MEMBER';
  exp: number;
};

const JWT_SECRET: Secret = process.env.JWT_SECRET || 'dev-secret-change-me';

export function signToken(payload: Omit<JwtPayload, 'exp'>, expiresIn: string | number = '24h') {
  // jsonwebtoken types are a bit loose; cast options to any to satisfy TS
  return jwt.sign(payload as any, JWT_SECRET, { expiresIn } as any) as unknown as string;
}

export function verifyToken(token?: string | null): JwtPayload | null {
  if (!token) return null;
  try {
    return jwt.verify(token, JWT_SECRET) as unknown as JwtPayload;
  } catch {
    return null;
  }
}

export function getAuthTokenFromHeader(headers: Headers) {
  const auth = headers.get('authorization') || headers.get('Authorization');
  if (!auth) return null;
  const [type, token] = auth.split(' ');
  if (type?.toLowerCase() !== 'bearer') return null;
  return token || null;
}
