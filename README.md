# Multitenant Notes (Next.js + Prisma)

A minimal multi-tenant Notes app with JWT auth, role-based access, subscription gating, and CRUD APIs. Designed for Vercel deployment with a tiny frontend.

## Multi-Tenancy Approach
- Strategy: Shared schema with tenantId on user and note records.
- Enforcement: Every API reads tenant context from the JWT and scopes Prisma queries by tenantId. No cross-tenant access.

## Data Model
- Tenant: id, name, slug, plan (FREE|PRO)
- User: id, email, name?, passwordHash, role (ADMIN|MEMBER), tenantId
- Note: id, title, content, tenantId, authorId, createdAt, updatedAt

## Auth
- JWT (HS256) with claims: sub, tenantId, tenantSlug, role, exp (24h)
- Login: POST /api/auth/login

## API
- GET /api/health -> { "status": "ok" }
- POST /api/auth/login -> returns { token, user, tenant }
- Notes CRUD (tenant-isolated):
  - POST /api/notes (FREE: limit 3 notes/tenant; PRO: unlimited)
  - GET /api/notes
  - GET /api/notes/[id]
  - PUT /api/notes/[id]
  - DELETE /api/notes/[id]
- Admin-only Tenant actions:
  - POST /api/tenants/[slug]/upgrade -> set plan to PRO immediately
  - POST /api/tenants/[slug]/invite -> create user in tenant (defaults MEMBER)

CORS: enabled for demo with Access-Control-Allow-Origin: * and OPTIONS handlers.

## Test Accounts (password: password)
- admin@acme.test (ADMIN, tenant: Acme)
- user@acme.test (MEMBER, tenant: Acme)
- admin@globex.test (ADMIN, tenant: Globex)
- user@globex.test (MEMBER, tenant: Globex)

## Local Setup
1. Copy .env.example to .env and set JWT_SECRET.
2. Install deps and generate Prisma client.
3. Push schema and seed.
4. Run the dev server.

### Commands (npm)
- Install deps: npm install
- Generate client: npx prisma generate
- DB push + seed: npm run db:reset
- Dev: npm run dev

## Deploy on Vercel
- Set env vars: DATABASE_URL, JWT_SECRET
- Build Command: npm run build
- Output: Next.js default
- Prisma: Ensure DATABASE_URL points to a persistent database (e.g., Postgres). Prisma generate runs in build.

## Frontend
- Minimal pages:
  - /login: Login form storing JWT in localStorage.
  - /notes: List/create/delete notes, shows Upgrade button on FREE limit.

## Health Check
GET /api/health -> { "status": "ok" }

## Notes
- This repo uses SQLite for local development; production should use Postgres/MySQL.