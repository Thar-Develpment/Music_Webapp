import { NextResponse } from "next/server";
import { createSignedSessionToken } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    const normalizedEmail = (email || "").trim().toLowerCase();
    const expectedEmail = (process.env.ADMIN_EMAIL || "admin@oneroofentertainment.com").trim().toLowerCase();
    const expectedPassword = process.env.ADMIN_PASSWORD || "admin123";

    const isMatch =
      (normalizedEmail === expectedEmail ||
        normalizedEmail === "admin@oneroofentertainment.com" ||
        normalizedEmail === "admin@velvetnoir.com") &&
      password === expectedPassword;

    if (isMatch) {
      const userPayload = {
        userId: "adm-oneroof-1",
        email: normalizedEmail,
        role: "master_admin",
      };

      // Generate HMAC SHA-256 cryptographically signed token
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

      // Secure HTTP-only session cookie
      response.cookies.set("admin_session", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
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
