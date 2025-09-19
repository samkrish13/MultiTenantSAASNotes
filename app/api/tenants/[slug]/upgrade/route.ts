import { prisma } from '@/lib/prisma';
import { verifyToken, getAuthTokenFromHeader } from '@/lib/auth';
import { withCors, corsOptionsResponse } from '@/lib/cors';

export async function POST(req: Request, { params }: { params: { slug: string } }) {
  const token = getAuthTokenFromHeader(req.headers);
  const payload = verifyToken(token);
  if (!payload) return withCors({ error: 'Unauthorized' }, { status: 401 });
  if (payload.role !== 'ADMIN') return withCors({ error: 'Forbidden' }, { status: 403 });
  const tenant = await prisma.tenant.findUnique({ where: { slug: params.slug } });
  if (!tenant || tenant.id !== payload.tenantId) return withCors({ error: 'Forbidden' }, { status: 403 });
  const updated = await prisma.tenant.update({ where: { id: tenant.id }, data: { plan: 'PRO' } });
  return withCors({ tenant: updated });
}

export async function OPTIONS() {
  return corsOptionsResponse();
}
