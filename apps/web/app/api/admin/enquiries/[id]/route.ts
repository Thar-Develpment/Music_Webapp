import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { deleteEnquiry, markEnquiryRead, markEnquiryUnread } from "@/lib/supabase/service";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await params;
    const body = await request.json();

    if (body.markRead) {
      await markEnquiryRead(id);
    } else if (body.markUnread) {
      await markEnquiryUnread(id);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to update enquiry" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await params;
    await deleteEnquiry(id);
    return NextResponse.json({ success: true, message: "Enquiry deleted" });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to delete enquiry" }, { status: 500 });
  }
}
