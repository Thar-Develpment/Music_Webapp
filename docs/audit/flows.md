# System User Flows Audit (`docs/audit/flows.md`)

**Date**: 2026-11-30  
**Repository**: `music-label-monorepo` (One Roof Entertainment)  
**Auditor**: Senior Software Architect & Security Specialist  

---

## 1. Executive Flow Summary

| Flow Identifier | Role | UI Entry | API Route | Business Logic / Data Layer | Status | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **FLOW-01** Public Home Page | Visitor | `apps/web/app/(site)/page.tsx` | N/A (Server Component) | `service.ts` (`getPageContent`, `getArtists`, `getManagers`, `getUpcomingProjects`, `getTestimonials`, `getSettings`) -> Supabase / Mock DB | **Working** | Fully renders with mock DB fallback or live Supabase. |
| **FLOW-02** Public Movies Directory | Visitor | `apps/web/app/(site)/movies/page.tsx` | N/A (Server Component) + `/api/public/movies` | `service.ts` (`getMovies`) -> Supabase `movies` / Mock DB | **Working** | Server-rendered streaming, category filtering, search, YouTube embed modals. |
| **FLOW-03** Public Music & Audio Player | Visitor | `apps/web/app/(site)/music/page.tsx` | N/A (Server Component) + `/api/public/music` | `service.ts` (`getMusicItems`) -> Supabase `music_items` / Mock DB | **Working** | Audio streaming player, lyrics view, deep linking (`?id=`). |
| **FLOW-04** Public Gallery (Behind the Scenes) | Visitor | `apps/web/app/(site)/gallery/page.tsx` | N/A (Server Component) + `/api/public/gallery` | `service.ts` (`getGalleryCategories`, `getGalleryItems`) -> Supabase / Mock DB | **Working** | Embla Carousel & Lightbox integration. |
| **FLOW-05** Public About Us | Visitor | `apps/web/app/(site)/about/page.tsx` | N/A (Server Component) | `service.ts` (`getPageContent`, `getSetting`, `getCounters`) -> Supabase / Mock DB | **Working** | Static / ISR-capable page with history, vision, and team details. |
| **FLOW-06** Public Contact & Enquiry Submission | Visitor | `apps/web/app/(site)/contact/page.tsx` | `POST /api/public/enquiries` | `createEnquiry()` in `service.ts` -> Supabase `enquiries` table / Mock DB | **Working** | Submits form, validates with Zod, saves to DB. Lacks rate limiting. |
| **FLOW-07** Global Search Modal | Visitor | `apps/web/components/layout/GlobalSearchModal.tsx` | `GET /api/public/movies`, `GET /api/public/music` | Client-side fetch & filter | **Unused** | Modal trigger button was removed from `Navbar.tsx` (commit `f52b903`), component orphaned in tree. |
| **FLOW-08** Admin Authentication (Login) | Admin | `apps/web/app/admin/login/page.tsx` | `POST /api/admin/auth/login` | Hardcoded credential check + sets static cookie token | **Working (Insecure)** | Cookie token is a hardcoded string `velvet_auth_session_valid_token_2026`. No cryptographic signing. |
| **FLOW-09** Admin Session Check / Logout | Admin | `apps/web/app/admin/layout.tsx` | `GET /api/admin/auth/me`, `POST /api/admin/auth/me` | Cookie read / delete | **Working** | Reads cookie prefix `velvet_auth_session_`. |
| **FLOW-10** Admin Movies Management | Admin | `apps/web/app/admin/movies/page.tsx` | `GET /api/admin/movies`, `POST /api/admin/movies`, `PUT /api/admin/movies/[id]`, `DELETE /api/admin/movies/[id]` | `service.ts` (`getMovies`, `upsertMovie`, `deleteMovie`) | **Working** | Full CRUD, YouTube metadata extraction, file uploads. |
| **FLOW-11** Admin Music Management | Admin | `apps/web/app/admin/music/page.tsx` | `GET /api/admin/music`, `POST /api/admin/music`, `PUT /api/admin/music/[id]`, `DELETE /api/admin/music/[id]` | `service.ts` (`getMusicItems`, `upsertMusicItem`, `deleteMusicItem`) | **Working** | Full CRUD, audio asset uploads, thumbnail uploads. |
| **FLOW-12** Admin Enquiries Review | Admin | `apps/web/app/admin/enquiries/page.tsx` | `GET /api/admin/enquiries`, `PATCH /api/admin/enquiries/[id]`, `DELETE /api/admin/enquiries/[id]` | `service.ts` (`getEnquiries`, `updateEnquiryStatus`, `deleteEnquiry`) | **Working** | Filter, mark read/replied, delete enquiry. |
| **FLOW-13** Admin Dashboard Overview | Admin | `apps/web/app/admin/page.tsx` | Fetches movies, music, enquiries | Aggregates count client-side | **Working** | Summary KPI cards and quick actions. |
| **FLOW-14** Admin Gallery Management | Admin | `apps/web/app/admin/gallery/page.tsx` | `apps/web/app/api/admin/gallery/*` (5 route files) | `service.ts` (gallery operations) | **Broken / Dead End** | Page merely executes `redirect("/admin/enquiries")`. Admin UI is completely missing while backend API routes exist. |
| **FLOW-15** Admin Home Extras Management | Admin | `apps/web/app/admin/home-extras/page.tsx` | `apps/web/app/api/admin/home-extras/route.ts` | `service.ts` (counters, upcoming, testimonials) | **Broken / Dead End** | Page executes `redirect("/admin/enquiries")`. UI missing. |
| **FLOW-16** Admin Media Library | Admin | `apps/web/app/admin/media/page.tsx` | `apps/web/app/api/admin/media/route.ts` | `service.ts` (`getMediaAssets`, `createMediaAsset`) | **Broken / Dead End** | Page executes `redirect("/admin/enquiries")`. UI missing. |
| **FLOW-17** Admin Pages Editor | Admin | `apps/web/app/admin/pages/page.tsx` | `apps/web/app/api/admin/pages/[slug]/route.ts` | `service.ts` (`updatePageContent`) | **Broken / Dead End** | Page executes `redirect("/admin/enquiries")`. UI missing. |
| **FLOW-18** Admin Settings Editor | Admin | `apps/web/app/admin/settings/page.tsx` | `apps/web/app/api/admin/settings/route.ts` | `service.ts` (`updateSettings`) | **Broken / Dead End** | Page executes `redirect("/admin/enquiries")`. UI missing. |
| **FLOW-19** Express Backend Service (`apps/api`) | Service | External Port 3001 (`apps/api/src/server.ts`) | `apps/api/src/routes/*` (Express routes) | `apps/api/src/services/*` | **Unused / Ghost Architecture** | 100% duplicate of Next.js Route Handlers. Zero frontend callers. |

---

## 2. In-Depth Flow Traces

### FLOW-01: Public Home Page
- **Role**: Public Visitor
- **UI**: [apps/web/app/(site)/page.tsx](file:///k:/Music_App/Music_Webapp/apps/web/app/(site)/page.tsx#L25-L68)
- **API Call**: Direct Server-Side invocation via React Server Components (RSC).
- **Business Logic**: `getSettings()`, `getPageContent("home")`, `getArtists()`, `getManagers()`, `getUpcomingProjects()`, `getTestimonials()` in [apps/web/lib/supabase/service.ts](file:///k:/Music_App/Music_Webapp/apps/web/lib/supabase/service.ts).
- **Database / Store**: Supabase tables (`settings`, `page_contents`, `artists`, `managers`, `upcoming_projects`, `testimonials`) with full fallback to `db` in [apps/web/lib/mock-data.ts](file:///k:/Music_App/Music_Webapp/apps/web/lib/mock-data.ts) if Supabase is unconfigured or unreachable.
- **Status**: **Working**.

### FLOW-02 & FLOW-03: Movies & Music Catalogs
- **Role**: Public Visitor
- **UI**:
  - Movies: [apps/web/app/(site)/movies/page.tsx](file:///k:/Music_App/Music_Webapp/apps/web/app/(site)/movies/page.tsx) -> [apps/web/components/site/MoviesClient.tsx](file:///k:/Music_App/Music_Webapp/apps/web/components/site/MoviesClient.tsx)
  - Music: [apps/web/app/(site)/music/page.tsx](file:///k:/Music_App/Music_Webapp/apps/web/app/(site)/music/page.tsx) -> [apps/web/components/site/MusicClient.tsx](file:///k:/Music_App/Music_Webapp/apps/web/components/site/MusicClient.tsx)
- **Data Layer**: Direct RSC query `getMovies()`, `getMusicItems()` in `service.ts` with instant server HTML streaming.
- **Client Features**: Category tabs, search filtering, YouTube video modal embed, HTML5 Audio playback.
- **Status**: **Working**.

### FLOW-06: Contact Enquiry Submission
- **Role**: Public Visitor
- **UI**: [apps/web/components/site/ContactForm.tsx](file:///k:/Music_App/Music_Webapp/apps/web/components/site/ContactForm.tsx#L55-L95)
- **API**: `POST /api/public/enquiries` -> [apps/web/app/api/public/enquiries/route.ts](file:///k:/Music_App/Music_Webapp/apps/web/app/api/public/enquiries/route.ts#L5-L33)
- **Validation**: `EnquirySubmissionSchema.safeParse(body)` using `@music-label/shared`.
- **Database**: `createEnquiry()` inserts into Supabase `public.enquiries`.
- **Status**: **Working** (Security risk: No IP/rate limiting or captcha).

### FLOW-08 & FLOW-09: Admin Authentication & Session
- **Role**: Administrator
- **UI**: [apps/web/app/admin/login/page.tsx](file:///k:/Music_App/Music_Webapp/apps/web/app/admin/login/page.tsx)
- **API**: `POST /api/admin/auth/login` -> [apps/web/app/api/admin/auth/login/route.ts](file:///k:/Music_App/Music_Webapp/apps/web/app/api/admin/auth/login/route.ts)
- **Mechanism**:
  - Compares credentials to `ADMIN_EMAIL` / `ADMIN_PASSWORD` (defaults to `admin123`).
  - Sets HTTP-only cookie `admin_session` with value `"velvet_auth_session_valid_token_2026"`.
  - [apps/web/middleware.ts](file:///k:/Music_App/Music_Webapp/apps/web/middleware.ts#L18-L38) validates whether `admin_session` starts with `velvet_auth_session_`.
- **Status**: **Working (Insecure)**. Anyone who knows or guesses the token string can forge the cookie.

### FLOW-10 to FLOW-12: Admin CMS CRUD (Movies, Music, Enquiries)
- **Role**: Administrator
- **UI**:
  - Movies: [apps/web/app/admin/movies/page.tsx](file:///k:/Music_App/Music_Webapp/apps/web/app/admin/movies/page.tsx)
  - Music: [apps/web/app/admin/music/page.tsx](file:///k:/Music_App/Music_Webapp/apps/web/app/admin/music/page.tsx)
  - Enquiries: [apps/web/app/admin/enquiries/page.tsx](file:///k:/Music_App/Music_Webapp/apps/web/app/admin/enquiries/page.tsx)
- **API Routes**: Next.js route handlers under `/api/admin/movies/*`, `/api/admin/music/*`, `/api/admin/enquiries/*`, and `/api/admin/upload`.
- **Status**: **Working**.

### FLOW-14 to FLOW-18: Abandoned Admin CMS Features
- **Role**: Administrator
- **UI Routes**:
  - `/admin/gallery` -> `redirect("/admin/enquiries")`
  - `/admin/home-extras` -> `redirect("/admin/enquiries")`
  - `/admin/media` -> `redirect("/admin/enquiries")`
  - `/admin/pages` -> `redirect("/admin/enquiries")`
  - `/admin/settings` -> `redirect("/admin/enquiries")`
- **Corresponding Backend Routes**:
  - `/api/admin/gallery/categories`, `/api/admin/gallery/items`, `/api/admin/gallery/reorder`
  - `/api/admin/home-extras`
  - `/api/admin/media`
  - `/api/admin/pages/[slug]`
  - `/api/admin/settings`
  - `/api/admin/team`
- **Status**: **Broken / Dead End / Half-Built**. The backend API routes exist and execute, but the admin frontend was redirected away, leaving half-built dead ends in the route hierarchy.

### FLOW-19: Express API Server (`apps/api`)
- **Role**: Microservice
- **Path**: [apps/api/src/server.ts](file:///k:/Music_App/Music_Webapp/apps/api/src/server.ts)
- **Status**: **100% Unused / Dead logic**.
- **Audit Trace**:
  - `apps/web` contains 29 internal Next.js App Router Route Handlers (`apps/web/app/api/**/route.ts`).
  - Search across all web components, client views, and server actions confirms zero requests connect to `http://localhost:3001` or `/api/v1`.
  - `apps/api` duplicates the exact same controllers, schemas, and Supabase calls already present in Next.js.
