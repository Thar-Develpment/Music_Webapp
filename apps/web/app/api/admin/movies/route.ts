import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminSession } from "@/lib/auth";
import { getMovies, upsertMovie } from "@/lib/supabase/service";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { MovieItemInputSchema, MovieItem } from "@music-label/shared";
import { fetchYouTubeMetadata, extractYouTubeId, getYouTubeThumbnail } from "@/lib/youtube";

export async function GET() {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  try {
    const movies = await getMovies();
    return NextResponse.json({
      success: true,
      data: movies,
      isSupabaseConfigured,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to fetch movies";
    return NextResponse.json(
      { success: false, error: msg },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const validated = MovieItemInputSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { success: false, error: "Validation failed", details: validated.error.flatten() },
        { status: 400 }
      );
    }

    const movieData = { ...validated.data };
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

    // Safety fallback
    if (!movieData.thumbnailUrl?.trim() && videoId) {
      movieData.thumbnailUrl = getYouTubeThumbnail(videoId);
    }
    if (!movieData.title?.trim()) {
      movieData.title = videoId ? `YouTube Video (${videoId})` : "Untitled Release";
    }
    if (!movieData.description?.trim()) {
      movieData.description = "Official video presentation.";
    }

    const newMovie: MovieItem = {
      ...movieData,
      id: `mov-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
    };

    const saved = await upsertMovie(newMovie);

    // Instantly invalidate caches so production reflects changes immediately
    try {
      revalidatePath("/movies");
      revalidatePath("/admin/movies");
      revalidatePath("/");
      revalidatePath("/api/public/movies");
    } catch (e) {
      // quiet in non-request contexts
    }

    return NextResponse.json(
      { success: true, data: saved, isSupabaseConfigured },
      { status: 201 }
    );
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to create movie";
    console.error("POST /api/admin/movies error:", error);
    return NextResponse.json(
      { success: false, error: msg },
      { status: 500 }
    );
  }
}
