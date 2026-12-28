import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminSession } from "@/lib/auth";
import { upsertMovie, deleteMovie } from "@/lib/supabase/service";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { MovieItemSchema } from "@music-label/shared";
import { fetchYouTubeMetadata, extractYouTubeId, getYouTubeThumbnail } from "@/lib/youtube";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await params;
    const body = await request.json();
    const movieData = { ...body, id };

    const videoId = extractYouTubeId(movieData.youtubeUrl);

    // Apply YouTube fallback if title, thumbnail, description, duration, or year are empty/placeholder
    const needsDurationFallback = !movieData.duration?.trim() || movieData.duration === "1h 45m";
    const needsDescriptionFallback =
      !movieData.description?.trim() ||
      /^Official(?: video)? (?:release|presentation)(?: from .+)?\.?$/i.test(
        movieData.description.trim()
      );
    if (
      videoId &&
      (!movieData.title?.trim() ||
        !movieData.thumbnailUrl?.trim() ||
        needsDescriptionFallback ||
        needsDurationFallback ||
        !movieData.year?.trim())
    ) {
      const meta = await fetchYouTubeMetadata(videoId);
      if (!movieData.title?.trim()) {
        movieData.title = meta.title || `YouTube Video (${videoId})`;
      }
      if (!movieData.thumbnailUrl?.trim()) {
        movieData.thumbnailUrl = meta.thumbnailUrl || getYouTubeThumbnail(videoId);
      }
      if (needsDescriptionFallback && meta.description) {
        movieData.description = meta.description;
      }
      if ((!movieData.director || movieData.director === "One Roof Studios") && meta.author) {
        movieData.director = meta.author.trim();
      }
      if (needsDurationFallback && meta.duration) {
        movieData.duration = meta.duration;
      }
      if (!movieData.year?.trim() && meta.year) {
        movieData.year = meta.year;
      }
    }

    if (!movieData.thumbnailUrl?.trim() && videoId) {
      movieData.thumbnailUrl = getYouTubeThumbnail(videoId);
    }

    const validated = MovieItemSchema.safeParse(movieData);

    if (!validated.success) {
      return NextResponse.json(
        { success: false, error: "Validation failed", details: validated.error.flatten() },
        { status: 400 }
      );
    }

    const saved = await upsertMovie(validated.data);

    try {
      revalidatePath("/movies");
      revalidatePath("/admin/movies");
      revalidatePath("/");
      revalidatePath("/api/public/movies");
    } catch (e) {
      // quiet
    }

    return NextResponse.json({ success: true, data: saved, isSupabaseConfigured });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to update movie";
    console.error("PUT /api/admin/movies/[id] error:", error);
    return NextResponse.json(
      { success: false, error: msg },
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
    await deleteMovie(id);

    try {
      revalidatePath("/movies");
      revalidatePath("/admin/movies");
      revalidatePath("/");
      revalidatePath("/api/public/movies");
    } catch (e) {
      // quiet
    }

    return NextResponse.json({
      success: true,
      message: "Movie deleted successfully",
      isSupabaseConfigured,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to delete movie";
    console.error("DELETE /api/admin/movies/[id] error:", error);
    return NextResponse.json(
      { success: false, error: msg },
      { status: 500 }
    );
  }
}
