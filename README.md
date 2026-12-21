# FitOS

FitOS is a multi-tenant gym-management SaaS application. This repository is the independent application codebase; it is not coupled to Base44 at runtime.

## Stack
- Frontend: React, TypeScript, Vite
- Backend: Node.js, Express
- Database: PostgreSQL with ordered SQL migrations
- Authentication: server-side sessions, bcrypt password hashes
- Validation/security: Zod, Helmet, rate limiting

## Local development
1. Install Node.js 20+ and PostgreSQL 15+.
2. Install dependencies: `npm ci`.
3. Configure environment variables (never commit secrets): `DATABASE_URL`, `SESSION_SECRET` (long random secret), `FRONTEND_ORIGIN` (comma-separated trusted origins if separately hosted), and optional `PORT` (default 3001).
4. Run migrations: `npm run db:migrate`.
5. Build: `npm run build`.
6. Start: `npm run server`.

For frontend development, run `npm run dev` in another terminal. Configure a Vite API proxy for local integration.

## Quality checks
- `npm run build`
- `npm run lint`
- `npm run test:member-type`
- `node server/tests/phase1-smoke.mjs` (requires running server and test database)
- `node server/tests/role-matrix.mjs` (requires running server and test database)

## Member relationship vs. account permissions
Each club member has a required relationship type: `student`, `trainer`, or `both`. This is a business relationship, not an authorization role. Staff account permissions remain in `gym_users.role`. Existing member rows migrate as `student` to preserve compatibility; review legacy records after applying migrations.

## PWA and offline boundary
The app includes an installable PWA manifest and a service worker caching the public application shell and static assets. Authenticated API responses are deliberately never cached. This provides offline app-shell access, **not full offline-first club operations**. Membership changes, payments, attendance writes and live dashboard data still require a network connection. Do not treat an offline action as saved or a payment as confirmed. IndexedDB-backed private data, an idempotent write queue, sync and conflict resolution remain planned work and must be completed before advertising full offline support.

## Current scope
The current implementation focuses on an independent foundation and the required member relationship field. Other navigation areas must not be presented as complete until workflows and server APIs are implemented and tested. Dashboard figures must remain sourced from actual database aggregates; no fabricated demo metrics.


Source ZIPs are generated as GitHub Actions artifacts after the branch verification job passes.
