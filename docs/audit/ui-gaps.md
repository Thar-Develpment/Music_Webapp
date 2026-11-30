# UI Gaps, Dead Ends & State Management Audit (`docs/audit/ui-gaps.md`)

**Date**: 2026-11-30  
**Repository**: `music-label-monorepo` (One Roof Entertainment)  

---

## 1. Dead Ends & Broken Navigation

### UI-01: Five Admin Sub-Pages are Silent Redirects
- **Location**:
  - `/admin/gallery` -> [apps/web/app/admin/gallery/page.tsx](file:///k:/Music_App/Music_Webapp/apps/web/app/admin/gallery/page.tsx)
  - `/admin/home-extras` -> [apps/web/app/admin/home-extras/page.tsx](file:///k:/Music_App/Music_Webapp/apps/web/app/admin/home-extras/page.tsx)
  - `/admin/media` -> [apps/web/app/admin/media/page.tsx](file:///k:/Music_App/Music_Webapp/apps/web/app/admin/media/page.tsx)
  - `/admin/pages` -> [apps/web/app/admin/pages/page.tsx](file:///k:/Music_App/Music_Webapp/apps/web/app/admin/pages/page.tsx)
  - `/admin/settings` -> [apps/web/app/admin/settings/page.tsx](file:///k:/Music_App/Music_Webapp/apps/web/app/admin/settings/page.tsx)
- **Problem**:
  If a user manually enters these URLs or an external bookmark accesses them, they are bounced to `/admin/enquiries` without explanation. The admin sidebar in `AdminLayout.tsx` removed their navigation links, but the route folders and their corresponding `/api/admin/*` endpoints were left behind.
- **Fix**: Remove the stub redirect pages and either delete or properly scope the unmaintained admin backend routes.

### UI-02: Search Modal Trigger Removed
- **Location**: [apps/web/components/layout/Navbar.tsx](file:///k:/Music_App/Music_Webapp/apps/web/components/layout/Navbar.tsx)
- **Problem**:
  The search modal was disconnected from the navigation header, leaving visitors with no global search feature.
- **Fix**: If global search across Movies and Music is required, restore a minimal search icon in the Navbar; otherwise cleanly purge `GlobalSearchModal.tsx`.

---

## 2. Missing States: Loading, Empty, Error & Success

### UI-03: Admin Movie & Music Creation - Inconsistent Feedback
- **Location**: [apps/web/app/admin/movies/page.tsx](file:///k:/Music_App/Music_Webapp/apps/web/app/admin/movies/page.tsx#L290-L315) & [apps/web/app/admin/music/page.tsx](file:///k:/Music_App/Music_Webapp/apps/web/app/admin/music/page.tsx)
- **Problem**:
  - Delete actions rely on raw browser `confirm("Are you sure...?")`.
  - On network failure during deletion, error feedback is rendered via raw browser `alert(data.error)`.
  - Lack of accessible inline toast / notification state breaks luxury branding aesthetics.
- **Fix**: Implement non-blocking inline toast or modal confirm dialog matching the dark luxury theme.

### UI-04: Public Contact Form Submission
- **Location**: [apps/web/components/site/ContactForm.tsx](file:///k:/Music_App/Music_Webapp/apps/web/components/site/ContactForm.tsx#L70-L85)
- **State Check**:
  - Loading: Implemented (`isSubmitting` spinner).
  - Success: Implemented (`isSuccess` green card).
  - Error: Inline error banner present.
  - **Gap**: When successfully submitted, form inputs remain populated underneath or reset without an option to send a second enquiry cleanly.

### UI-05: Empty States in Catalog Pages
- **Location**: [apps/web/components/site/MoviesClient.tsx](file:///k:/Music_App/Music_Webapp/apps/web/components/site/MoviesClient.tsx) & [apps/web/components/site/MusicClient.tsx](file:///k:/Music_App/Music_Webapp/apps/web/components/site/MusicClient.tsx)
- **Problem**:
  When a filter returns 0 items (e.g. typing a non-existent search query), the catalog shows a bare "No movies found" text with no clear button to reset filters.
- **Fix**: Provide a dedicated "Clear Filters" button in the empty state view.

---

## 3. Responsive & Accessibility Gaps

### UI-06: Audio Player Controls on Mobile Screens
- **Location**: [apps/web/components/site/MusicClient.tsx](file:///k:/Music_App/Music_Webapp/apps/web/components/site/MusicClient.tsx)
- **Problem**:
  The audio control bar and progress slider truncate title text on narrow viewports (< 375px width).
- **Fix**: Ensure track titles use flex truncation (`truncate min-w-0`) and slider controls wrap properly on mobile viewports.
