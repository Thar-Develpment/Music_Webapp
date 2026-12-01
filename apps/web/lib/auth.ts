import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const DEV_FALLBACK_SECRET = "oneroof_dev_only_session_signing_key_not_for_production";
const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function getSessionSecret(): string | null {
  const configured = process.env.ADMIN_SESSION_SECRET || process.env.SESSION_SECRET;
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (process.env.NODE_ENV === "production") {
    return null;
  }
  return configured || DEV_FALLBACK_SECRET;
}

export interface SessionPayload {
  userId: string;
  email: string;
  role: string;
  issuedAt: number;
  expiresAt: number;
}

/**
 * Creates a cryptographically signed HMAC SHA-256 session token.
 */
export function createSignedSessionToken(
  payload: Omit<SessionPayload, "issuedAt" | "expiresAt">
): string {
  const secret = getSessionSecret();
  if (!secret) {
    throw new Error("ADMIN_SESSION_SECRET is required in production.");
  }

  const now = Date.now();
  const session: SessionPayload = {
    ...payload,
    issuedAt: now,
    expiresAt: now + SESSION_MAX_AGE_MS,
  };

  const serialized = Buffer.from(JSON.stringify(session)).toString("base64url");
  const signature = crypto.createHmac("sha256", secret).update(serialized).digest("base64url");
  return `${serialized}.${signature}`;
}

/**
 * Verifies the cryptographic HMAC SHA-256 signature and expiration of a session token.
 * Returns the decoded session if valid, or null if tampered/expired.
 */
export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token || typeof token !== "string") return null;

  const secret = getSessionSecret();
  if (!secret) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [serialized, signature] = parts;
  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(serialized)
    .digest("base64url");

  // Constant-time comparison to prevent timing attacks
  const sigBuffer = Buffer.from(signature);
  const expectedSigBuffer = Buffer.from(expectedSignature);

  if (sigBuffer.length !== expectedSigBuffer.length) return null;
  if (!crypto.timingSafeEqual(sigBuffer, expectedSigBuffer)) return null;

  try {
    const raw = Buffer.from(serialized, "base64url").toString("utf-8");
    const session: SessionPayload = JSON.parse(raw);

    if (!session || typeof session !== "object") return null;
    if (session.expiresAt && Date.now() > session.expiresAt) return null;

    return session;
  } catch {
    return null;
  }
}

/**
 * Route Handler defense-in-depth authorization guard.
 * Returns the verified session or a 401 NextResponse.
 */
export async function requireAdminSession(): Promise<
  { session: SessionPayload; errorResponse?: never } | { session?: never; errorResponse: NextResponse }
> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("admin_session");
  const session = verifySessionToken(sessionCookie?.value);

  if (!session) {
    return {
      errorResponse: NextResponse.json(
        { success: false, error: "Unauthorized — Admin session required" },
        { status: 401 }
      ),
    };
  }

  return { session };
}
