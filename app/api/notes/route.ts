import { prisma } from '@/lib/prisma';
import { verifyToken, getAuthTokenFromHeader } from '@/lib/auth';
import { withCors, corsOptionsResponse } from '@/lib/cors';

export async function GET(req: Request) {
  const token = getAuthTokenFromHeader(req.headers);
  const payload = verifyToken(token);
  if (!payload) return withCors({ error: 'Unauthorized' }, { status: 401 });
  const notes = await prisma.note.findMany({ where: { tenantId: payload.tenantId }, orderBy: { id: 'desc' } });
  const tenant = await prisma.tenant.findUnique({ where: { id: payload.tenantId } });
  return withCors({ notes, plan: tenant?.plan || 'FREE' });
}

export async function POST(req: Request) {
  const token = getAuthTokenFromHeader(req.headers);
  const payload = verifyToken(token);
  if (!payload) return withCors({ error: 'Unauthorized' }, { status: 401 });
  const tenant = await prisma.tenant.findUnique({ where: { id: payload.tenantId } });
  if (!tenant) return withCors({ error: 'Unauthorized' }, { status: 401 });
  if (tenant.plan === 'FREE') {
    const count = await prisma.note.count({ where: { tenantId: payload.tenantId } });
    if (count >= 3) return withCors({ error: 'Free plan note limit reached' }, { status: 403 });
  }
  const { title, content } = await req.json();
  if (!title) return withCors({ error: 'Title required' }, { status: 400 });
  const note = await prisma.note.create({ data: { title, content: content || '', tenantId: payload.tenantId, authorId: payload.sub } });
  return withCors({ note });
}

export async function OPTIONS() {
  return corsOptionsResponse();
}
