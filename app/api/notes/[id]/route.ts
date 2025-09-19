import { prisma } from '@/lib/prisma';
import { verifyToken, getAuthTokenFromHeader } from '@/lib/auth';
import { withCors, corsOptionsResponse } from '@/lib/cors';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const token = getAuthTokenFromHeader(req.headers);
  const payload = verifyToken(token);
  if (!payload) return withCors({ error: 'Unauthorized' }, { status: 401 });
  const id = Number(params.id);
  const note = await prisma.note.findFirst({ where: { id, tenantId: payload.tenantId } });
  if (!note) return withCors({ error: 'Not found' }, { status: 404 });
  return withCors({ note });
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const token = getAuthTokenFromHeader(req.headers);
  const payload = verifyToken(token);
  if (!payload) return withCors({ error: 'Unauthorized' }, { status: 401 });
  const id = Number(params.id);
  const { title, content } = await req.json();
  const existing = await prisma.note.findFirst({ where: { id, tenantId: payload.tenantId } });
  if (!existing) return withCors({ error: 'Not found' }, { status: 404 });
  const note = await prisma.note.update({ where: { id }, data: { title, content } });
  return withCors({ note });
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const token = getAuthTokenFromHeader(req.headers);
  const payload = verifyToken(token);
  if (!payload) return withCors({ error: 'Unauthorized' }, { status: 401 });
  const id = Number(params.id);
  const existing = await prisma.note.findFirst({ where: { id, tenantId: payload.tenantId } });
  if (!existing) return withCors({ error: 'Not found' }, { status: 404 });
  await prisma.note.delete({ where: { id } });
  return withCors({ success: true });
}

export async function OPTIONS() {
  return corsOptionsResponse();
}
