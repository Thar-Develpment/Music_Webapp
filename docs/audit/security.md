# Security & Threat Model Audit (`docs/audit/security.md`)

**Date**: 2026-11-30  
**Repository**: `music-label-monorepo` (One Roof Entertainment)  

---

## 1. Vulnerability Findings Matrix

| Finding ID | Title | Severity | Impact | Location | Verification Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **SEC-01** | Static Forged Admin Session Cookie | **Critical** | Authentication Bypass | `apps/web/app/api/admin/auth/login/route.ts:29`, `middleware.ts:20` | **Verified** |
| **SEC-02** | Unauthenticated File Upload & Executable File Risk | **Critical** | Remote Code Execution / Abuse / Uncontrolled Storage | `apps/web/app/api/admin/upload/route.ts:6-125` | **Verified** |
| **SEC-03** | Missing Route-Level Authorization on Admin API | **High** | Privilege Escalation / Unauthenticated DB Modification | `apps/web/app/api/admin/**/*.ts` | **Verified** |
| **SEC-04** | Known Security Vulnerability in Next.js 16.4.4 | **High** | Security Advisories in Turbopack / Next.js Core | `apps/web/package.json:18` | **Verified** (Flagged during `next build`) |
| **SEC-05** | No Rate Limiting on Contact & Auth Endpoints | **Medium** | DoS, Email Spam, Brute Force | `apps/web/app/api/public/enquiries/route.ts`, `apps/web/app/api/admin/auth/login/route.ts` | **Verified** |
| **SEC-06** | Hardcoded Default Credentials & Fallbacks | **Medium** | Unauthorized Access on Default Deployments | `apps/web/app/api/admin/auth/login/route.ts:8-15` | **Verified** |
| **SEC-07** | Open CORS Fallback in Express Server | **Medium** | Origin Spoofing / Data Exfiltration | `apps/api/src/app.ts:37` | **Verified** |
| **SEC-08** | Incomplete Security Headers on Next.js App | **Low** | Clickjacking / MIME-sniffing | `apps/web/next.config.ts` | **Verified** |

---

## 2. In-Depth Vulnerability Details

### SEC-01: Static Forged Admin Session Cookie
- **Severity**: **Critical**
- **File & Line**: [apps/web/app/api/admin/auth/login/route.ts:29](file:///k:/Music_App/Music_Webapp/apps/web/app/api/admin/auth/login/route.ts#L29) & [apps/web/middleware.ts:11,20,32](file:///k:/Music_App/Music_Webapp/apps/web/middleware.ts#L11-L32)
- **Vulnerability**:
  Upon successful login, the server writes:
  ```ts
  response.cookies.set("admin_session", "velvet_auth_session_valid_token_2026", { ... });
  ```
  The middleware validates:
  ```ts
  if (!session || !session.value.startsWith("velvet_auth_session_")) { ... }
  ```
- **Exploitation**:
  Any client can simply inject a cookie into their browser:
  ```
  Cookie: admin_session=velvet_auth_session_anything
  ```
  Because the value is completely un-hashed, unsigned, and lacks any HMAC or cryptographic signature, anyone can gain administrative access without ever providing credentials.
- **Proposed Fix**:
  Implement signed JWT or encrypted session token using Node's standard `crypto.createHmac("sha256", process.env.SESSION_SECRET)` or iron-session / jose with timestamp expiration (e.g. 24h) and user ID signature.

---

### SEC-02: Unauthenticated File Upload & Executable File Risk
- **Severity**: **Critical**
- **File & Line**: [apps/web/app/api/admin/upload/route.ts:6-125](file:///k:/Music_App/Music_Webapp/apps/web/app/api/admin/upload/route.ts#L6-L125)
- **Vulnerability**:
  1. The route handler lacks any internal authentication check. If middleware is bypassed or misconfigured, it is open to the public internet.
  2. While the code cleans filename characters (`replace(/[^a-zA-Z0-9.-]/g, "_")`), it does **not restrict file extension or MIME type**.
  3. An attacker can upload `.html`, `.svg` (with embedded JavaScript), or dangerous binaries.
  4. In local fallback mode, it writes directly into the web server's public web root:
     ```ts
     const uploadDir = path.join(process.cwd(), "public", "uploads");
     await writeFile(filePath, buffer);
     ```
- **Proposed Fix**:
  - Enforce authentication in the route handler.
  - Strictly enforce an allow-list of extensions: `.jpg`, `.jpeg`, `.png`, `.webp`, `.mp3`.
  - Validate MIME types against file headers (magic bytes) using file-type detection.
  - Limit file sizes strictly to 10MB.
  - Disallow `.svg` and executable extensions in user uploads.

---

### SEC-03: Missing Server-Side Authorization in Route Handlers
- **Severity**: **High**
- **File & Line**:
  - `apps/web/app/api/admin/movies/route.ts`
  - `apps/web/app/api/admin/movies/[id]/route.ts`
  - `apps/web/app/api/admin/music/route.ts`
  - `apps/web/app/api/admin/music/[id]/route.ts`
  - `apps/web/app/api/admin/enquiries/route.ts`
  - `apps/web/app/api/admin/enquiries/[id]/route.ts`
- **Vulnerability**:
  All administrative CRUD route handlers rely solely on `apps/web/middleware.ts`.
  If an attacker accesses the endpoint in an environment where Next.js middleware is bypassed (e.g. rewrite rules, CDN configurations, or direct internal service requests), any unauthenticated user can `DELETE /api/admin/movies/m-1` or `POST /api/admin/movies`.
- **Proposed Fix**:
  Create a lightweight reusable auth helper `verifyAdminSession(request)` and call it at the top of every administrative route handler and mutation.

---

### SEC-04: Next.js 16.4.4 Security Advisory
- **Severity**: **High**
- **Detail**:
  The Next.js build emits a high-priority warning:
  > `Error [SecurityFatalError]: Your version of Next.js is affected by a known security vulnerability.`
- **Proposed Fix**:
  Upgrade `next` to the latest patched version once Phase 1 analysis is completed and approved.

---

### SEC-05: Missing Rate Limiting on Contact Form
- **Severity**: **Medium**
- **File & Line**: [apps/web/app/api/public/enquiries/route.ts:5](file:///k:/Music_App/Music_Webapp/apps/web/app/api/public/enquiries/route.ts#L5)
- **Vulnerability**:
  Anyone can flood `POST /api/public/enquiries` with automated scripts, filling the database with spam and exhausting database quotas.
- **Proposed Fix**:
  Add an IP-based in-memory or Redis-based rate limiter (e.g. 5 enquiries per IP per 10 minutes) and a honeypot field.

---

### SEC-06: Hardcoded Default Credentials
- **Severity**: **Medium**
- **File & Line**: [apps/web/app/api/admin/auth/login/route.ts:9-15](file:///k:/Music_App/Music_Webapp/apps/web/app/api/admin/auth/login/route.ts#L9-L15)
- **Vulnerability**:
  ```ts
  const expectedPassword = process.env.ADMIN_PASSWORD || "admin123";
  const isMatch = (normalizedEmail === expectedEmail || normalizedEmail === "admin@velvetnoir.com") && password === expectedPassword;
  ```
  In production, if `ADMIN_PASSWORD` is omitted, the portal defaults to `"admin123"` and accepts legacy "velvetnoir.com" emails.
- **Proposed Fix**:
  Throw an error or block startup/login in production if `ADMIN_PASSWORD` is not set or set to "admin123". Remove legacy email aliases.
