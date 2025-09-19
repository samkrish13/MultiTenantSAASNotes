import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const password = 'password';
  const passwordHash = await bcrypt.hash(password, 10);

  // Tenants
  const acme = await prisma.tenant.upsert({
    where: { slug: 'acme' },
    update: {},
    create: { name: 'Acme', slug: 'acme', plan: 'FREE' },
  });
  const globex = await prisma.tenant.upsert({
    where: { slug: 'globex' },
    update: {},
    create: { name: 'Globex', slug: 'globex', plan: 'FREE' },
  });

  // Users
  await prisma.user.upsert({
    where: { email: 'admin@acme.test' },
    update: {},
    create: {
      email: 'admin@acme.test',
  role: 'ADMIN',
      passwordHash,
      tenantId: acme.id,
      name: 'Acme Admin',
    },
  });
  await prisma.user.upsert({
    where: { email: 'user@acme.test' },
    update: {},
    create: {
      email: 'user@acme.test',
  role: 'MEMBER',
      passwordHash,
      tenantId: acme.id,
      name: 'Acme User',
    },
  });
  await prisma.user.upsert({
    where: { email: 'admin@globex.test' },
    update: {},
    create: {
      email: 'admin@globex.test',
  role: 'ADMIN',
      passwordHash,
      tenantId: globex.id,
      name: 'Globex Admin',
    },
  });
  await prisma.user.upsert({
    where: { email: 'user@globex.test' },
    update: {},
    create: {
      email: 'user@globex.test',
  role: 'MEMBER',
      passwordHash,
      tenantId: globex.id,
      name: 'Globex User',
    },
  });

  console.log('Seeded tenants and users.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
}).finally(async () => {
  await prisma.$disconnect();
});
