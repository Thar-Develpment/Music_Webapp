import { NextResponse } from "next/server";
import { EnquirySubmissionSchema } from "@music-label/shared";
import { createEnquiry } from "@/lib/supabase/service";
import { getClientIp, isRateLimited } from "@/lib/rate-limit";

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_ENQUIRIES_PER_WINDOW = 5;

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);

    if (isRateLimited("public-enquiries", ip, MAX_ENQUIRIES_PER_WINDOW, RATE_LIMIT_WINDOW_MS)) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Too many enquiries submitted from your network. Please wait a few minutes before trying again.",
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const validated = EnquirySubmissionSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed",
          details: validated.error.flatten(),
        },
        { status: 400 }
      );
    }

    const newEnquiry = await createEnquiry(validated.data);

    return NextResponse.json({
      success: true,
      message: "Enquiry submitted successfully",
      data: newEnquiry,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
