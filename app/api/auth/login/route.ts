import { prisma } from '@/lib/prisma';
import { withCors, corsOptionsResponse } from '@/lib/cors';
import bcrypt from 'bcryptjs';
import { signToken as issueToken } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return withCors({ error: 'Missing email or password' }, { status: 400 });
    }
    const user = await prisma.user.findUnique({ where: { email }, include: { tenant: true } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return withCors({ error: 'Invalid credentials' }, { status: 401 });
    }
  const role = (user.role === 'ADMIN' ? 'ADMIN' : 'MEMBER') as 'ADMIN' | 'MEMBER';
  const token = issueToken({ sub: user.id, tenantId: user.tenantId, tenantSlug: user.tenant.slug, role });
    const { passwordHash, ...userSafe } = user;
    return withCors({ token, user: userSafe, tenant: user.tenant });
  } catch (e) {
    return withCors({ error: 'Bad Request' }, { status: 400 });
  }
}

export async function OPTIONS() {
  return corsOptionsResponse();
}
