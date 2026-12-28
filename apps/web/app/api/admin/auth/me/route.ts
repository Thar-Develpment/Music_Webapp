import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";

export async function GET() {
  const { session, errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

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
