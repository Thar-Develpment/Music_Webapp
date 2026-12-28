import React, { Suspense } from "react";
import { connection } from "next/server";
import MoviesClient from "@/components/site/MoviesClient";
import { getMovies } from "@/lib/supabase/service";
import { extractYouTubeId, fetchYouTubePageDetails } from "@/lib/youtube";

export const metadata = {
  title: "Watch Tamil Movies & Comedy – One Roof Entertainment",
  description:
    "New Tamil movies, comedy and dubbed films from One Roof Entertainment, free to watch on our YouTube channel.",
};

function MoviesPageSkeleton() {
  return (
    <div className="min-h-screen pt-32 pb-24 px-6 lg:px-12 max-w-7xl mx-auto space-y-12 animate-pulse">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[var(--subtle-border)]">
        <div className="space-y-4 max-w-xl w-full">
          <div className="w-36 h-3 bg-zinc-300/60 rounded-full" />
          <div className="w-96 max-w-full h-12 bg-zinc-300/60 rounded-xl" />
          <div className="w-80 max-w-full h-4 bg-zinc-300/40 rounded-md" />
        </div>
        <div className="w-32 h-4 bg-zinc-300/40 rounded-md" />
      </div>

      <div className="h-[380px] rounded-3xl bg-zinc-300/40 border border-[var(--subtle-border)]" />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 pt-4">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="space-y-3">
            <div className="aspect-[16/9] rounded-2xl bg-zinc-300/40" />
            <div className="w-24 h-3 bg-zinc-300/40 rounded" />
            <div className="w-48 h-5 bg-zinc-300/50 rounded" />
            <div className="w-full h-4 bg-zinc-300/30 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

const PLACEHOLDER_DESCRIPTION_RE =
  /^Official(?: video)? (?:release|presentation)(?: from .+)?\.?$/i;

async function MoviesDataFetcher() {
  await connection();
  const rawMovies = await getMovies();
  const movies = await Promise.all(
    rawMovies.map(async (movie) => {
      const needsDuration = !movie.duration?.trim() || movie.duration === "1h 45m";
      const needsDescription =
        !movie.description?.trim() ||
        PLACEHOLDER_DESCRIPTION_RE.test(movie.description.trim());
      if (!needsDuration && !needsDescription) return movie;
      const videoId = extractYouTubeId(movie.youtubeUrl);
      if (!videoId) return movie;
      const details = await fetchYouTubePageDetails(videoId);
      return {
        ...movie,
        duration: needsDuration && details.duration ? details.duration : movie.duration,
        year: movie.year || details.year || "",
        description:
          needsDescription && details.description
            ? details.description
            : movie.description,
      };
    })
  );
  return <MoviesClient movies={movies} />;
}

export default function MoviesPage() {
  return (
    <Suspense fallback={<MoviesPageSkeleton />}>
      <MoviesDataFetcher />
    </Suspense>
  );
}
