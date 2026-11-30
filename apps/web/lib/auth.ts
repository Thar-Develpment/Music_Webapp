import crypto from "crypto";

const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET ||
  process.env.SESSION_SECRET ||
  "oneroof_secure_auth_session_signing_secret_key_2026_fallback";

const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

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
export function createSignedSessionToken(payload: Omit<SessionPayload, "issuedAt" | "expiresAt">): string {
  const now = Date.now();
  const session: SessionPayload = {
    ...payload,
    issuedAt: now,
    expiresAt: now + SESSION_MAX_AGE_MS,
  };

  const serialized = Buffer.from(JSON.stringify(session)).toString("base64url");
  const signature = crypto.createHmac("sha256", SESSION_SECRET).update(serialized).digest("base64url");
  return `${serialized}.${signature}`;
}

/**
 * Verifies the cryptographic HMAC SHA-256 signature and expiration of a session token.
 * Returns the decoded session if valid, or null if tampered/expired.
 */
export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token || typeof token !== "string") return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [serialized, signature] = parts;
  const expectedSignature = crypto.createHmac("sha256", SESSION_SECRET).update(serialized).digest("base64url");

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
