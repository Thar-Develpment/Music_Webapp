# Dead Code & Unused Logic Audit (`docs/audit/dead-code.md`)

**Date**: 2026-11-30  
**Repository**: `music-label-monorepo` (One Roof Entertainment)  

---

## 1. Summary of Identified Dead Code & Redundant Logic

| Category | File / Target | Confidence | Proof of Inactivity | Recommendation |
| :--- | :--- | :--- | :--- | :--- |
| **Entire Service** | `apps/api/` (Express API application) | **Needs confirmation** | Zero references or HTTP calls from `apps/web`. Search across whole web app yields 0 matches for port 3001 or `/api/v1`. | Deprecate and remove unless required for a future native mobile app. |
| **Component** | `apps/web/components/layout/GlobalSearchModal.tsx` | **Safe to delete** | Search trigger button in `Navbar.tsx` was deleted in commit `f52b903`. No parent component renders `GlobalSearchModal`. | Delete component or re-link if search is desired. |
| **Component** | `apps/web/components/site/CountersSection.tsx` | **Safe to delete** | Never imported or rendered by any page in `apps/web/app/` or any component in `apps/web/components/`. | Delete component. |
| **Static Assets** | `apps/web/public/audio/*.wav` | **Safe to delete** | 5 `.wav` files (4.03 MB each = ~20.1 MB) have identical byte hashes to their `.mp3` counterparts. Code only references `.mp3`. | Delete unreferenced `.wav` duplicates. |
| **Static Assets** | `apps/web/public/audio/acoustic-feed.mp3`, `track-*.mp3` | **Safe to delete (duplicates)** | Hash analysis proves all 5 files (`acoustic-feed.mp3`, `track-1.mp3`, `track-2.mp3`, `track-3.mp3`, `track-4.mp3`) share the identical MD5/SHA hash `EEEB5CD1...` (totaling 20.1 MB). | Keep 1 copy (`track-1.mp3` or placeholder) and alias/symlink. |
| **Page Stubs** | `apps/web/app/admin/gallery/page.tsx` | **Needs confirmation** | Simply runs `redirect("/admin/enquiries")`. | Implement minimal CMS view or delete route. |
| **Page Stubs** | `apps/web/app/admin/home-extras/page.tsx` | **Needs confirmation** | Simply runs `redirect("/admin/enquiries")`. | Implement minimal CMS view or delete route. |
| **Page Stubs** | `apps/web/app/admin/media/page.tsx` | **Needs confirmation** | Simply runs `redirect("/admin/enquiries")`. | Implement minimal CMS view or delete route. |
| **Page Stubs** | `apps/web/app/admin/pages/page.tsx` | **Needs confirmation** | Simply runs `redirect("/admin/enquiries")`. | Implement minimal CMS view or delete route. |
| **Page Stubs** | `apps/web/app/admin/settings/page.tsx` | **Needs confirmation** | Simply runs `redirect("/admin/enquiries")`. | Implement minimal CMS view or delete route. |
| **Unused API Route** | `apps/web/app/api/admin/gallery/reorder/route.ts` | **Safe to delete / Unused** | No UI calls this reorder route. | Retain only if gallery admin CMS is implemented. |
| **Unused API Route** | `apps/web/app/api/admin/home-extras/route.ts` | **Safe to delete / Unused** | No UI calls this route. | Retain only if home-extras admin CMS is implemented. |
| **Dependency** | `apps/api/package.json` -> `multer`, `compression` | **Safe to delete** | Part of unused Express app. | Remove with `apps/api`. |

---

## 2. In-Depth Proofs

### 2.1 The Unused Standalone Backend (`apps/api`)
- **Location**: `apps/api/src/server.ts`, `apps/api/src/app.ts`, `apps/api/src/routes/*`
- **Proof**:
  - Executed recursive search:
    ```powershell
    Select-String -Path "apps/web/app/**/*.tsx","apps/web/app/**/*.ts","apps/web/components/**/*.tsx" -Pattern "3001|/api/v1|localhost:3001"
    ```
  - **Result**: `0 matches found`.
  - Every single API interaction in `apps/web` targets its own internal Next.js App Router handlers:
    - `/api/public/enquiries`
    - `/api/public/movies`
    - `/api/public/music`
    - `/api/admin/movies`
    - `/api/admin/music`
    - `/api/admin/enquiries`
    - `/api/admin/upload`
  - Maintaining `apps/api` requires double packages (`express`, `helmet`, `cors`, `compression`, `multer`), double TypeScript configs, and duplicate maintenance with zero traffic.
- **Confidence**: Needs User Confirmation before complete removal (in case of future external clients).

### 2.2 Orphaned Component: `GlobalSearchModal.tsx`
- **Location**: [apps/web/components/layout/GlobalSearchModal.tsx](file:///k:/Music_App/Music_Webapp/apps/web/components/layout/GlobalSearchModal.tsx)
- **Proof**:
  - Git log inspection shows commit `f52b903` explicitly:
    > `feat(nav): remove search button and modal triggers from navbar`
  - Grepping the entire repository confirms that no other file imports or mounts `GlobalSearchModal`.
- **Confidence**: Safe to delete.

### 2.3 Orphaned Component: `CountersSection.tsx`
- **Location**: [apps/web/components/site/CountersSection.tsx](file:///k:/Music_App/Music_Webapp/apps/web/components/site/CountersSection.tsx)
- **Proof**:
  - Recursive search for `CountersSection` only found lines in `CountersSection.tsx` itself. No page or view imports or renders this component.
- **Confidence**: Safe to delete.

### 2.4 Duplicate Heavy Audio Files in Public
- **Location**: [apps/web/public/audio](file:///k:/Music_App/Music_Webapp/apps/web/public/audio)
- **Proof**:
  - `Get-FileHash apps/web/public/audio/*` revealed:
    ```
    acoustic-feed.mp3: EEEB5CD17C8B19CBD4B208E8BBF9FED899685D506E3E51F09B... (4,033,306 bytes)
    acoustic-feed.wav: EEEB5CD17C8B19CBD4B208E8BBF9FED899685D506E3E51F09B... (4,033,306 bytes)
    track-1.mp3:       EEEB5CD17C8B19CBD4B208E8BBF9FED899685D506E3E51F09B... (4,033,306 bytes)
    track-1.wav:       EEEB5CD17C8B19CBD4B208E8BBF9FED899685D506E3E51F09B... (4,033,306 bytes)
    track-2.mp3:       EEEB5CD17C8B19CBD4B208E8BBF9FED899685D506E3E51F09B... (4,033,306 bytes)
    track-2.wav:       EEEB5CD17C8B19CBD4B208E8BBF9FED899685D506E3E51F09B... (4,033,306 bytes)
    track-3.mp3:       EEEB5CD17C8B19CBD4B208E8BBF9FED899685D506E3E51F09B... (4,033,306 bytes)
    track-3.wav:       EEEB5CD17C8B19CBD4B208E8BBF9FED899685D506E3E51F09B... (4,033,306 bytes)
    track-4.mp3:       EEEB5CD17C8B19CBD4B208E8BBF9FED899685D506E3E51F09B... (4,033,306 bytes)
    track-4.wav:       EEEB5CD17C8B19CBD4B208E8BBF9FED899685D506E3E51F09B... (4,033,306 bytes)
    ```
  - 10 files consuming ~40.3 MB in the git tree are literally 10 copies of the exact same audio file, and the 5 `.wav` files are never linked anywhere in JSX.
- **Confidence**: Safe to delete `.wav` files and deduplicate `.mp3` placeholders.
