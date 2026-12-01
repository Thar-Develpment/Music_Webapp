import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const DEV_FALLBACK_SECRET = "oneroof_dev_only_session_signing_key_not_for_production";

function getEdgeSessionSecret(): string | null {
  const configured = process.env.ADMIN_SESSION_SECRET || process.env.SESSION_SECRET;
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (process.env.NODE_ENV === "production") {
    return null;
  }
  return configured || DEV_FALLBACK_SECRET;
}

// Lightweight HMAC verification for edge/proxy runtime using Web Crypto API
async function verifyTokenEdge(token: string | undefined): Promise<boolean> {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const secret = getEdgeSessionSecret();
  if (!secret) return false;

  const [serialized, signature] = parts;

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
    const bytes = new Uint8Array(expectedSigBuffer);
    let binary = "";
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    const expectedSigBase64 = btoa(binary)
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

    if (signature !== expectedSigBase64) return false;

    const base64 = serialized.replace(/-/g, "+").replace(/_/g, "/");
    const raw = atob(base64);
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
