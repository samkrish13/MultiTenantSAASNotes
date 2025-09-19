import { prisma } from '@/lib/prisma';
import { verifyToken, getAuthTokenFromHeader } from '@/lib/auth';
import { withCors, corsOptionsResponse } from '@/lib/cors';
import bcrypt from 'bcryptjs';

export async function POST(req: Request, { params }: { params: { slug: string } }) {
  const token = getAuthTokenFromHeader(req.headers);
  const payload = verifyToken(token);
  if (!payload) return withCors({ error: 'Unauthorized' }, { status: 401 });
  if (payload.role !== 'ADMIN') return withCors({ error: 'Forbidden' }, { status: 403 });
  const tenant = await prisma.tenant.findUnique({ where: { slug: params.slug } });
  if (!tenant || tenant.id !== payload.tenantId) return withCors({ error: 'Forbidden' }, { status: 403 });
  const { email, role, password } = await req.json();
  if (!email) return withCors({ error: 'Email required' }, { status: 400 });
  const passwordHash = await bcrypt.hash(password || 'password', 10);
  const user = await prisma.user.create({ data: { email, role: role === 'ADMIN' ? 'ADMIN' : 'MEMBER', passwordHash, tenantId: tenant.id } });
  return withCors({ user });
}

export async function OPTIONS() {
  return corsOptionsResponse();
}
