import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifySessionToken } from "@/lib/auth";

export async function GET() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get("admin_session");
  const session = verifySessionToken(sessionCookie?.value);

  if (!session) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({
    success: true,
    data: {
      id: session.userId,
      email: session.email,
      role: session.role,
      name: "One Roof Administrator",
    },
  });
}

export async function POST() {
  // Sign Out / Revoke session
  const response = NextResponse.json({ success: true, message: "Logged out successfully" });
  response.cookies.delete("admin_session");
  return response;
}
