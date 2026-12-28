import React, { Suspense } from "react";
import { connection } from "next/server";
import HeroSection from "@/components/site/HeroSection";
import AboutTeaser from "@/components/site/AboutTeaser";
import VinylShowcaseSection from "@/components/site/VinylShowcaseSection";
import ArtistsGrid from "@/components/site/ArtistsGrid";
import UpcomingProjects from "@/components/site/UpcomingProjects";
import TestimonialSlider from "@/components/site/TestimonialSlider";
import SocialFollowBanner from "@/components/site/SocialFollowBanner";
import {
  getPageContent,
  getArtists,
  getManagers,
  getUpcomingProjects,
  getTestimonials,
  getSettings,
  getMusicItems,
  getMovies,
} from "@/lib/supabase/service";
import { HomePageContent, Track } from "@music-label/shared";
import { extractYouTubeId, fetchYouTubePageDetails } from "@/lib/youtube";

export const metadata = {
  title: "One Roof Entertainment – Tamil Movies, Music & Distribution",
  description:
    "Tamil movies, devotional and independent songs, music distribution and YouTube copyright help, all from one team.",
};

async function HomeDataFetcher() {
  await connection();
  const [homeContent, artists, managers, upcomingProjects, testimonials, settings, musicItems, movies] =
    await Promise.all([
      getPageContent<HomePageContent>("home"),
      getArtists(),
      getManagers(),
      getUpcomingProjects(),
      getTestimonials(),
      getSettings(),
      getMusicItems(),
      getMovies(),
    ]);

  const sortedMovies = [...movies].sort(
    (a, b) => Number(b.featured) - Number(a.featured) || (a.order ?? 0) - (b.order ?? 0)
  );
  const placeholderDescRe = /^Official(?: video)? (?:release|presentation)(?: from .+)?\.?$/i;
  const enrichedTopMovies = await Promise.all(
    sortedMovies.slice(0, 4).map(async (movie) => {
      const needsDuration = !movie.duration?.trim() || movie.duration === "1h 45m";
      const needsDescription =
        !movie.description?.trim() || placeholderDescRe.test(movie.description.trim());
      if (!needsDuration && !needsDescription) return movie;
      const videoId = extractYouTubeId(movie.youtubeUrl);
      if (!videoId) return movie;
      const details = await fetchYouTubePageDetails(videoId);
      return {
        ...movie,
        duration: needsDuration && details.duration ? details.duration : movie.duration,
        year: movie.year || details.year || "",
        description:
          needsDescription && details.description ? details.description : movie.description,
      };
    })
  );
  const orderedMovies = [...enrichedTopMovies, ...sortedMovies.slice(4)];

  const badgeColors = [
    "bg-[#E11D48]",
    "bg-[#1E3A8A]",
    "bg-[#6B21A8]",
    "bg-[#EA580C]",
  ];

  // Prioritize featured tracks, show only uploaded/cataloged music items
  const orderedMusic = [...musicItems].sort(
    (a, b) => Number(b.featured) - Number(a.featured) || (a.order ?? 0) - (b.order ?? 0)
  );

  const showcaseTracks: Track[] = orderedMusic.map((item, idx) => ({
    id: item.id,
    number: String(idx + 1).padStart(2, "0"),
    title: item.title,
    artist: item.artist,
    album: item.year ? `${item.genre || "Single"} • ${item.year}` : item.genre || "",
    duration: item.duration || "",
    audioUrl: item.audioUrl || "",
    coverUrl: item.thumbnailUrl || "/logo-icon.png",
    badge: item.genre || "",
    badgeColor: badgeColors[idx % badgeColors.length],
    description: item.description || "",
    order: item.order ?? idx,
  }));

  return (
    <div className="flex flex-col w-full bg-[var(--background)] text-[var(--foreground)] transition-colors duration-300">
      {/* 1. Hero Section */}
      <HeroSection content={homeContent.hero} youtubeUrl={settings.socialLinks.youtube} />

      {/* 2. Fresh From One Roof (real uploaded music only) */}
      <VinylShowcaseSection tracks={showcaseTracks} />

      {/* 3. Featured Movies Showcase (replaces artist teaser) */}
      <AboutTeaser movies={orderedMovies} />

      {/* 5. Artists Section */}
      <ArtistsGrid artists={artists} managers={managers} />

      {/* 6. Upcoming Projects Gallery */}
      <UpcomingProjects projects={upcomingProjects} />

      {/* 7. Testimonials Slider */}
      <TestimonialSlider testimonials={testimonials} />

      {/* 8. Social Media Follow Banner */}
      <SocialFollowBanner socialLinks={settings.socialLinks} />
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--background)] animate-pulse" />}>
      <HomeDataFetcher />
    </Suspense>
  );
}

