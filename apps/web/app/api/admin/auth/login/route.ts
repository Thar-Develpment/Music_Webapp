import crypto from "crypto";
import { NextResponse } from "next/server";
import { createSignedSessionToken } from "@/lib/auth";
import { getClientIp, isRateLimited } from "@/lib/rate-limit";

const LOGIN_MAX_ATTEMPTS = 10;
const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (isRateLimited("admin-login", ip, LOGIN_MAX_ATTEMPTS, LOGIN_WINDOW_MS)) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many login attempts. Please wait 15 minutes before trying again.",
        },
        { status: 429 }
      );
    }

    const { email, password } = await request.json();
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const providedPassword = typeof password === "string" ? password : "";

    const isProd = process.env.NODE_ENV === "production";
    const expectedEmail = (process.env.ADMIN_EMAIL || "admin@oneroofentertainment.com")
      .trim()
      .toLowerCase();
    const expectedPassword = process.env.ADMIN_PASSWORD || (isProd ? "" : "admin123");

    if (isProd && (!expectedPassword || expectedPassword === "admin123")) {
      return NextResponse.json(
        {
          success: false,
          error: "Server configuration error: strong ADMIN_PASSWORD must be configured in production.",
        },
        { status: 500 }
      );
    }

    const isMatch =
      normalizedEmail.length > 0 &&
      providedPassword.length > 0 &&
      timingSafeStringEqual(normalizedEmail, expectedEmail) &&
      timingSafeStringEqual(providedPassword, expectedPassword);

    if (isMatch) {
      const userPayload = {
        userId: "adm-oneroof-1",
        email: normalizedEmail,
        role: "master_admin",
      };

      const token = createSignedSessionToken(userPayload);

      const response = NextResponse.json({
        success: true,
        data: {
          id: userPayload.userId,
          email: userPayload.email,
          role: userPayload.role,
          name: "One Roof Administrator",
        },
      });

      response.cookies.set("admin_session", token, {
        httpOnly: true,
        secure: isProd,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7, // 7 days
      });

      return response;
    }

    return NextResponse.json(
      { success: false, error: "Invalid administrator credentials" },
      { status: 401 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Authentication service error" },
      { status: 500 }
    );
  }
}
