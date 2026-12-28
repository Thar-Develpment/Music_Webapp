import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminSession } from "@/lib/auth";
import { upsertGalleryItem, deleteGalleryItem } from "@/lib/supabase/service";
import { GalleryItemSchema, GalleryItem } from "@music-label/shared";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await params;
    const body = (await request.json()) as Partial<GalleryItem> & {
      imageUrl?: string;
      alt?: string;
      source?: "upload" | "url";
    };

    const mediaUrl = (body.media?.url ?? body.imageUrl ?? "").trim();
    const title = (body.title ?? "").trim();
    const alt = (body.media?.alt ?? body.alt ?? title).trim();
    const source: "upload" | "url" =
      body.media?.source ??
      body.source ??
      (mediaUrl.startsWith("/") ? "upload" : "url");

    const candidate: GalleryItem = {
      id,
      categoryId: (body.categoryId ?? "").trim(),
      title,
      order: typeof body.order === "number" ? body.order : 0,
      media: {
        id: body.media?.id || `med-${id}`,
        kind: "image",
        source,
        url: mediaUrl,
        title,
        alt,
      },
    };

    const validated = GalleryItemSchema.safeParse(candidate);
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

    const saved = await upsertGalleryItem(validated.data);

    try {
      revalidatePath("/gallery");
      revalidatePath("/admin/gallery");
      revalidatePath("/api/public/gallery");
    } catch {
      // quiet outside request context
    }

    return NextResponse.json({ success: true, data: saved });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to update gallery photo" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await params;
    await deleteGalleryItem(id);

    try {
      revalidatePath("/gallery");
      revalidatePath("/admin/gallery");
      revalidatePath("/api/public/gallery");
    } catch {
      // quiet outside request context
    }

    return NextResponse.json({
      success: true,
      message: "Gallery photo deleted",
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to delete gallery photo" },
      { status: 500 }
    );
  }
}
