# Performance & Optimization Audit (`docs/audit/performance.md`)

**Date**: 2026-11-30  
**Repository**: `music-label-monorepo` (One Roof Entertainment)  

---

## 1. Measured Baseline Metrics

| Metric | Measured Baseline | Target | Evaluation |
| :--- | :--- | :--- | :--- |
| **Monorepo Build Time (`web`)** | ~6.9s (clean Turbopack), 1.5s incremental page gen | < 4.0s clean | Fast Turbopack build, but redundant audio assets slow Git and artifact bundling. |
| **Static Assets in `/public`** | ~42.3 MB | < 8.0 MB | **Over-sized**: 10 audio files share identical hashes (40.3 MB redundant audio). |
| **Initial Route Payload** | RSC streaming with zero client bundle overhead for DB | Maintain < 80 KB first load JS | Architecture leverages RSC effectively. |
| **Admin Route Handlers** | 29 Next.js Route Handlers + 1 Express service | 12 consolidated Next.js route handlers | Redundant route dispatchers & duplicate Express process. |
| **Database Queries (RSC)** | Single `Promise.all` batching 6 tables | Preserve batching + add Edge Cache | High concurrency batching already implemented in `HomeDataFetcher`. |

---

## 2. Bottlenecks & Optimization Findings

### 2.1 Over-Sized Public Asset Footprint (Audio Duplication)
- **File**: `apps/web/public/audio/`
- **Finding**:
  5 `.wav` files and 5 `.mp3` files all contain the exact same audio stream (4,033,306 bytes each), totaling 40.3 MB in the repository.
- **Impact**: Bloats repository clones, Docker images, and deployment bundle transfers.
- **Fix**: Remove unreferenced `.wav` files and replace multiple copies of identical tracks with 1 canonical demo track until production recordings are added.

### 2.2 Uncompressed Fallback Images & Remote Image Host Optimization
- **File**: `apps/web/next.config.ts`
- **Finding**:
  `next.config.ts` currently lacks `images.remotePatterns` configuration.
  Images from external sources (e.g. YouTube thumbnails `i.ytimg.com`, Supabase storage buckets) are not served through Next.js Image Optimization (`next/image`), or are rendered via raw `<img>` tags in several components (e.g. `MoviesClient.tsx`, `AboutTeaser.tsx`).
- **Impact**: High Cumulative Layout Shift (CLS) and extra client bandwidth consumption.
- **Fix**: Configure `next.config.ts` with `remotePatterns` for `i.ytimg.com` and Supabase storage, and standardize on `<Image>` with explicit width/height and responsive `sizes`.

### 2.3 Uncached Supabase Calls on Static / Read-Heavy Pages
- **File**: `apps/web/lib/supabase/service.ts`
- **Finding**:
  Functions like `getSettings()`, `getMovies()`, and `getMusicItems()` query Supabase directly on every request if static generation is revalidated.
- **Fix**: Utilize Next.js `unstable_cache` / `fetch` cache tags (`revalidateTag("movies")`) so database calls only occur when an admin updates content.

### 2.4 Duplicate Zod Dependencies across Monorepo
- **Finding**:
  Monorepo has both `zod@3.23.8` (in `shared` and `api`) and `zod@4.6.7` (in `web`).
- **Impact**: Bundles two distinct versions of Zod into node_modules, increasing installation time and risk of schema type mismatches.
- **Fix**: Align monorepo on a single version of `zod`.
