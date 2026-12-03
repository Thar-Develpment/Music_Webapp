# One Roof Entertainment — Web Application

Official website and admin CMS for **One Roof Entertainment** (Tamil movies, independent/devotional music, distribution, and YouTube copyright services).

## Monorepo Structure

```
├── apps/
│   └── web/                  # Next.js 16 App Router (Public site, Admin CMS, API Route Handlers)
├── packages/
│   └── shared/               # Shared Zod validation schemas & TypeScript contracts
├── supabase/                 # PostgreSQL schema & seed SQL scripts
└── docs/audit/               # Architectural, security, flow, and performance audit reports
```

## Quick Start

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `apps/web/.env.local` (or root `.env`) and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (optional in local dev — falls back to `apps/web/lib/mock-data.ts` automatically)
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET` (required in production)

3. **Run development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) for the public site and `/admin` for the CMS.

## Scripts

- `npm run dev` — Start Next.js development server (`apps/web`)
- `npm run test` — Run Node test suite (`apps/web/test-safety-net.mjs`)
- `npm run test:e2e` — Run live HTTP integration tests against a production build (`apps/web/test-http-e2e.mjs`)
- `npm run lint` — Run ESLint on `apps/web`
- `npm run build` — Production build (`apps/web`)
- `npm run verify` — Run lint, TypeScript type-check, tests, and production build

## Architecture Notes

- **Single Runtime**: Public pages use React Server Components querying `apps/web/lib/supabase/service.ts` directly (with tag-based `unstable_cache` / `revalidateTag` when Supabase is configured). Client mutations go through Next.js Route Handlers under `/api/public/*` and `/api/admin/*`.
- **Authentication**: Admin sessions use HMAC-SHA256 signed HTTP-only cookies (`apps/web/lib/auth.ts`), verified both in `apps/web/proxy.ts` and inside every `/api/admin/*` route handler via `requireAdminSession()`.
- **Validation & Rate Limiting**: All payloads validate against `@music-label/shared` Zod schemas. Public enquiry submissions and admin login attempts are protected by sliding-window IP rate limiting (`apps/web/lib/rate-limit.ts`).
