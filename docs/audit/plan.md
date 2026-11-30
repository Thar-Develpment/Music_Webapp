# Refactoring Execution Plan (`docs/audit/plan.md`)

**Date**: 2026-11-30  
**Repository**: `music-label-monorepo` (One Roof Entertainment)  

---

## 1. Safety & Verification Strategy

All tasks in Phase 2 are ordered to protect critical business flows (Public browsing, Catalog views, Contact submissions, and Admin CMS).
Every refactoring step will be followed by running:
1. `npm run lint --workspace=apps/web`
2. `npx tsc --noEmit --project apps/web/tsconfig.json`
3. `npm run build --workspace=apps/web`
4. Automated verification tests checking API routes and rendering contracts.

---

## 2. Ordered Refactoring Tasks

### Task 1: Establish Automated Safety Net Tests
- **Objective**: Add smoke and contract integration tests for all working flows (Public Home, Movies, Music, Gallery, About, Contact submission, Admin auth, and Admin movies/music CRUD).
- **Risk**: Very Low.
- **Affected Flows**: FLOW-01 through FLOW-13.
- **Verification**: Run test runner to lock in baseline behavior before touching application logic.

### Task 2: Critical Security Fixes
- **Objective**:
  1. Fix **SEC-01**: Replace static forgeable `admin_session` cookie with cryptographically signed HMAC token (`verifyAdminToken`).
  2. Fix **SEC-02**: Restrict file uploads in `/api/admin/upload` to strict image/audio MIME types, limit to 10MB, and deny executable extensions.
  3. Fix **SEC-03**: Add route-level authorization guards to all admin API routes (`verifyAdminSession`), establishing defense-in-depth beyond middleware.
  4. Fix **SEC-06**: Prevent default `"admin123"` fallback in production.
- **Risk**: Medium. Requires synchronized auth token generation and validation.
- **Affected Flows**: Admin login, Admin CRUD, File uploads.
- **Verification**: Test valid login, test forged token rejection (must return 401), test unauthorized file upload (must return 401), test invalid file extension rejection.

### Task 3: Dead Code & Redundant Logic Removal
- **Objective**:
  1. Remove redundant `.wav` files and deduplicate `.mp3` files in `apps/web/public/audio/` (~25 MB reduction).
  2. Remove unused component `CountersSection.tsx`.
  3. Resolve `GlobalSearchModal.tsx` (re-link to Navbar or cleanly remove).
  4. Remove dead admin redirect stubs (`/admin/gallery`, `/admin/home-extras`, `/admin/media`, `/admin/pages`, `/admin/settings`) and their unused `/api/admin/*` stubs.
  5. Retire the unused `apps/api` standalone Express service upon user approval.
- **Risk**: Low.
- **Affected Flows**: Developer build pipeline, admin navigation.
- **Verification**: `npm run verify` and verify public pages still load without missing assets.

### Task 4: Architectural Simplification & Unified Data Layer
- **Objective**:
  1. Consolidate Next.js App Router as the single authoritative backend.
  2. Synchronize Zod versions across the monorepo to avoid dual dependency bundling.
  3. Clean up legacy "Velvet Noir" naming references to consistent "One Roof Entertainment".
- **Risk**: Low.
- **Affected Flows**: All public and admin flows.
- **Verification**: Full monorepo type-check and build.

### Task 5: Performance Optimization
- **Objective**:
  1. Configure `remotePatterns` in `next.config.ts` for YouTube and Supabase images.
  2. Ensure responsive image sizing and audio streaming optimization.
  3. Add Next.js tag-based cache revalidation for Supabase queries.
- **Risk**: Low.
- **Affected Flows**: Movies, Music, Home.
- **Verification**: Measure build time and asset transfer size before and after.

### Task 6: UI Polish & Missing States
- **Objective**:
  1. Replace raw `alert()` and `confirm()` calls in Admin Movies & Music with accessible modal/toast notifications.
  2. Add "Clear filters" button to Movies and Music empty states.
  3. Fix mobile audio player layout on narrow screens (< 375px).
- **Risk**: Low.
- **Affected Flows**: Admin UX, Catalog search UX.
- **Verification**: Manual UI checks across desktop and mobile viewport simulations.
