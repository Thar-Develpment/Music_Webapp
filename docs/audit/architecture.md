# Architecture Audit & Target State (`docs/audit/architecture.md`)

**Date**: 2026-11-30  
**Repository**: `music-label-monorepo` (One Roof Entertainment)  

---

## 1. Current Architecture Overview

The codebase is organized as an npm workspace monorepo:

```
├── apps/
│   ├── api/     (Node.js + Express 4 + Helmet + CORS + tsx) -> Port 3001
│   └── web/     (Next.js 16.4.4 + React 19 + Tailwind v4 + Motion) -> Port 3000
├── packages/
│   └── shared/  (Shared Zod schemas and TypeScript interfaces)
└── supabase/    (SQL schema definitions and seed scripts)
```

### Reality Check: The Dual-Backend Paradox
1. **The Ghost Backend (`apps/api`)**:
   - `apps/api` was built as a 3-tier REST service with Express, Multer, Helmet, and in-memory caches.
   - However, **not a single line of code in `apps/web` calls `apps/api`**.
   - `apps/web` independently implements its own comprehensive API inside Next.js Route Handlers (`apps/web/app/api/...`), completely duplicating every single endpoint from `apps/api`.
   - Running `apps/api` consumes system RAM, CPU, and maintenance overhead without providing any runtime functionality to the application.

2. **The Dual Data Access Layer**:
   - Both `apps/api/src/services` and `apps/web/lib/supabase/service.ts` implement identical Supabase queries (`getMovies`, `upsertMovie`, `getMusicItems`, `getSettings`, `createEnquiry`, etc.).
   - Maintaining two separate copies of business and database logic introduces divergence bugs whenever a schema changes.

3. **In-Memory Cache vs Serverless/Multi-Worker Mismatch**:
   - `apps/api` uses a local in-memory JavaScript `Map` cache with 60-second TTL. If deployed across multiple serverless instances or PM2 clusters, the cache is non-shared and inconsistent.
   - In `apps/web`, Next.js 16 leverages Turbopack with `cacheComponents: true` and `partialPrefetching: true`, along with React Server Components (RSC) that query Supabase or mock data directly on the server without needing an intermediate HTTP roundtrip.

---

## 2. What is Broken, Over-Engineered, or Misaligned

### 2.1 Over-Engineering: Standalone Express App in Monorepo
- **Severity**: High (Architectural bloat)
- **Finding**: Having both `apps/web/app/api` and `apps/api` doubles dependency maintenance, CI/CD pipelines, Dockerfiles, and environment configurations.
- **Simplification**: Retire `apps/api` or designate single source of truth. Since `apps/web` is a modern Next.js 16 App Router application hosting all UI, server actions, and route handlers, the simplest architecture is to unify the backend inside Next.js or keep `apps/api` only if an external mobile app/microservice ecosystem is explicitly planned.

### 2.2 Broken Architecture: Route Handler vs Middleware Auth Boundary
- **Severity**: Critical (Security flaw)
- **Finding**: [apps/web/middleware.ts](file:///k:/Music_App\Music_Webapp/apps/web/middleware.ts) intercepts requests to `/api/admin/*` and checks if the cookie starts with `velvet_auth_session_`. However:
  - If a route handler is invoked in background contexts, internal redirects, or edge execution where middleware is bypassed, the route handlers themselves (`apps/web/app/api/admin/**/*.ts`) **have zero authentication checks**. They directly execute database operations (`upsertMovie`, `deleteMovie`, `createEnquiry`).
  - Next.js documentation explicitly cautions: *Middleware is not a defense-in-depth replacement for server-side authorization in Route Handlers*.

### 2.3 Broken Feature Stubs (Redirect Loops & Dead Ends)
- **Severity**: Medium
- **Finding**: Five admin pages (`gallery`, `home-extras`, `media`, `pages`, `settings`) were abandoned with `redirect("/admin/enquiries")`. Meanwhile, their corresponding API routes and database tables linger in the project.
- **Simplification**: Either build clean minimal interfaces for these pages or archive their dead routes cleanly to prevent developer confusion.

### 2.4 Outdated Brand Identity Artifacts
- **Severity**: Low
- **Finding**: The codebase has shifted brand identity from "Velvet Noir Recordings" to "One Roof Entertainment" (per commit `e5e9324` and `One Roof Entertainment – Website Content.ini`). However, multiple configuration messages, auth tokens, logs, and server headers still reference "VELVET NOIR".

---

## 3. Simplest Target Architecture

```
                               ┌────────────────────────────────────────────────┐
                               │                Client Browser                  │
                               └──────────────────────┬─────────────────────────┘
                                                      │
                                                      │ HTTPS
                                                      ▼
┌───────────────────────────────────────────────────────────────────────────────────────────────┐
│                                       apps/web (Next.js 16)                                   │
│                                                                                               │
│  ┌──────────────────────────────┐                         ┌────────────────────────────────┐  │
│  │   Public App Router Pages    │                         │       Admin CMS Portal         │  │
│  │  - / (Home)                  │                         │  - /admin (Dashboard)          │  │
│  │  - /movies                   │                         │  - /admin/movies               │  │
│  │  - /music                    │                         │  - /admin/music                │  │
│  │  - /gallery                  │                         │  - /admin/enquiries            │  │
│  │  - /about                    │                         │  - /admin/login                │  │
│  │  - /contact                  │                         └───────────────┬────────────────┘  │
│  └──────────────┬───────────────┘                                         │                   │
│                 │                                                         ▼                   │
│                 │ (Direct Server Execution)               ┌────────────────────────────────┐  │
│                 │                                         │    Protected Route Handlers    │  │
│                 │                                         │  /api/admin/* (HMAC signed)    │  │
│                 ▼                                         └───────────────┬────────────────┘  │
│  ┌────────────────────────────────────────────────────────────────────────▼────────────────┐  │
│  │                           Unified Data Layer (apps/web/lib/supabase/)                   │  │
│  │   - service.ts: Clean typed queries (Zod validated)                                    │  │
│  │   - auth.ts: Cryptographically signed JWT/HMAC session verification                     │  │
│  │   - mock-data.ts: Clean fallback when cloud database is not connected                  │  │
│  └────────────────────────────────────────┬────────────────────────────────────────────────┘  │
└───────────────────────────────────────────┼───────────────────────────────────────────────────┘
                                            │
                                            ▼
                        ┌───────────────────────────────────────┐
                        │        Supabase PostgreSQL &          │
                        │             Cloud Storage             │
                        └───────────────────────────────────────┘
```

### Architectural Benefits:
1. **Single Runtime**: Only 1 Node.js process to build, run, test, and deploy (Port 3000).
2. **Instant Performance**: Public pages fetch directly from PostgreSQL using RSC with zero intermediate HTTP network overhead or JSON serialization latency.
3. **No Redundancy**: Eliminates 1,200+ lines of duplicate Express boilerplate, routes, controllers, and services in `apps/api`.
4. **Defense in Depth**: Every admin API route and Server Action independently validates the cryptographically signed session cookie.
