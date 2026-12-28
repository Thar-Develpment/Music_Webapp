import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminSession } from "@/lib/auth";
import { getMusicItems, upsertMusicItem } from "@/lib/supabase/service";
import { MusicItemInputSchema, MusicItem } from "@music-label/shared";

export async function GET() {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  try {
    const musicItems = await getMusicItems();
    return NextResponse.json({ success: true, data: musicItems });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to fetch music items" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const validated = MusicItemInputSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { success: false, error: "Validation failed", details: validated.error.flatten() },
        { status: 400 }
      );
    }

    const newMusic: MusicItem = {
      ...validated.data,
      id: `mus-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
    };

    const saved = await upsertMusicItem(newMusic);
    try {
      revalidatePath("/music");
      revalidatePath("/admin/music");
      revalidatePath("/");
      revalidatePath("/api/public/music");
    } catch {
      // quiet
    }
    return NextResponse.json({ success: true, data: saved }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to create music item" }, { status: 500 });
  }
}
