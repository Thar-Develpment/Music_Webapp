import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Lightweight HMAC verification for edge/proxy runtime
async function verifyTokenEdge(token: string | undefined): Promise<boolean> {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [serialized, signature] = parts;
  const secret =
    process.env.ADMIN_SESSION_SECRET ||
    process.env.SESSION_SECRET ||
    "oneroof_secure_auth_session_signing_secret_key_2026_fallback";

  try {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const expectedSigBuffer = await crypto.subtle.sign("HMAC", key, encoder.encode(serialized));
    const expectedSigBase64 = Buffer.from(expectedSigBuffer).toString("base64url");

    if (signature !== expectedSigBase64) return false;

    const raw = Buffer.from(serialized, "base64url").toString("utf-8");
    const session = JSON.parse(raw);
    if (!session || typeof session !== "object") return false;
    if (session.expiresAt && Date.now() > session.expiresAt) return false;

    return true;
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get("admin_session");
  const isAuthenticated = await verifyTokenEdge(sessionCookie?.value);

  // 1. Allow login endpoints without authentication
  if (pathname === "/admin/login" || pathname === "/api/admin/auth/login") {
    if (isAuthenticated && pathname === "/admin/login") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return NextResponse.next();
  }

  // 2. Protect Admin API endpoints (/api/admin/*)
  if (pathname.startsWith("/api/admin")) {
    if (!isAuthenticated) {
      return NextResponse.json(
        { success: false, error: "Unauthorized access — Valid admin session required" },
        { status: 401 }
      );
    }
    return NextResponse.next();
  }

  // 3. Protect Admin UI routes (/admin/* and /admin)
  if (pathname.startsWith("/admin")) {
    if (!isAuthenticated) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
