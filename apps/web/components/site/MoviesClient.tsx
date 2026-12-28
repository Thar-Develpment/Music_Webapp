"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { MovieItem } from "@music-label/shared";
import { getYouTubeEmbedUrl, getYouTubeThumbnail } from "@/lib/youtube";
import {
  Play,
  X,
  Film,
  ExternalLink,
  ArrowRight,
} from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";
import { SmartImage } from "@/components/ui/SmartImage";
import { MotionReveal } from "@/components/animations/MotionReveal";

interface MoviesClientProps {
  movies: MovieItem[];
}

type FilterMode = "all" | "featured";

function formatDirectorName(director: string): string {
  return director.replace(/^Dir\.\s*/i, "").trim();
}

export default function MoviesClient({ movies }: MoviesClientProps) {
  const { isDark } = useTheme();
  const shouldReduceMotion = useReducedMotion();
  const searchParams = useSearchParams();

  const [selectedMovie, setSelectedMovie] = useState<MovieItem | null>(null);
  const [isPlayingTrailer, setIsPlayingTrailer] = useState<boolean>(false);
  const [filter, setFilter] = useState<FilterMode>("all");

  const featuredMovie = useMemo(
    () => movies.find((m) => m.featured) ?? movies[0] ?? null,
    [movies]
  );

  const hasFeatured = useMemo(() => movies.some((m) => m.featured), [movies]);

  const catalogueMovies = useMemo(() => {
    const base =
      filter === "featured" ? movies.filter((m) => m.featured) : movies;
    return base;
  }, [movies, filter]);

  const handleClosePanel = () => {
    setSelectedMovie(null);
    setIsPlayingTrailer(false);
  };

  const handleOpenPanel = (movie: MovieItem, autoplay = false) => {
    setSelectedMovie(movie);
    setIsPlayingTrailer(autoplay);
  };

  // Support direct deep link via ?id=movie-id
  useEffect(() => {
    const id = searchParams.get("id");
    if (!id) return;
    const match = movies.find((m) => m.id === id);
    if (!match) return;
    const rafId = window.requestAnimationFrame(() => {
      setSelectedMovie(match);
      setIsPlayingTrailer(false);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [searchParams, movies]);

  // Close modal on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedMovie(null);
        setIsPlayingTrailer(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Lock background scroll when modal is open (including html element for Lenis)
  useEffect(() => {
    if (selectedMovie) {
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    };
  }, [selectedMovie]);

  const embedBaseUrl = selectedMovie
    ? getYouTubeEmbedUrl(selectedMovie.youtubeUrl)
    : "";
  const embedSrc = embedBaseUrl
    ? `${embedBaseUrl}?autoplay=1&rel=0`
    : "";

  return (
    <div
      className={`w-full pb-14 sm:pb-24 transition-colors duration-300 ${
        isDark ? "bg-[#08080A] text-[#F4F4F6]" : "bg-[#FAFAFC] text-[#09090B]"
      }`}
    >
      {/* 1. Minimal Editorial Header */}
      <section className="relative pt-24 pb-8 sm:pt-36 sm:pb-14 px-6 lg:px-12 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[900px] h-[360px] rounded-full blur-[140px] opacity-[0.12]"
          style={{
            background:
              "linear-gradient(90deg, #1E3A8A 0%, #6B21A8 35%, #E11D48 70%, #EA580C 100%)",
          }}
        />

        <div className="max-w-7xl mx-auto relative z-10">
          <MotionReveal direction="up" duration={0.6}>
            <div
              className={`flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b ${
                isDark ? "border-white/10" : "border-black/[0.08]"
              }`}
            >
              <div className="max-w-2xl">
                <div
                  className={`inline-flex items-center space-x-3 mb-5 text-xs font-bold tracking-[0.22em] uppercase ${
                    isDark ? "text-zinc-300" : "text-[#09090B]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="w-8 h-[2px] rounded-full"
                    style={{
                      background:
                        "linear-gradient(90deg, #1E3A8A 0%, #6B21A8 35%, #E11D48 70%, #EA580C 100%)",
                    }}
                  />
                  <span>One Roof Cinema</span>
                </div>

                <h1
                  className={`font-heading font-extrabold text-4xl sm:text-5xl lg:text-6xl uppercase tracking-tight leading-[1.06] ${
                    isDark ? "text-white" : "text-[#09090B]"
                  }`}
                >
                  Tamil Movies &amp; Comedy
                </h1>

                <p
                  className={`mt-4 text-sm sm:text-base font-light leading-relaxed max-w-xl ${
                    isDark ? "text-zinc-300" : "text-[#09090B]"
                  }`}
                >
                  Full-length Tamil films, comedies and short films, free to
                  stream on our official YouTube channel.
                </p>
              </div>

              <div
                className={`text-xs sm:text-sm font-medium shrink-0 ${
                  isDark ? "text-zinc-400" : "text-zinc-800"
                }`}
              >
                <span className={isDark ? "text-white font-bold" : "text-[#09090B] font-bold"}>
                  {movies.length}
                </span>{" "}
                {movies.length === 1 ? "Film" : "Films"} · Free on YouTube
              </div>
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* 2. Featured Film Spotlight */}
      {featuredMovie && (
        <section className="max-w-7xl mx-auto px-6 lg:px-12 pb-10 sm:pb-16">
          <MotionReveal direction="up" duration={0.65} delay={0.05}>
            <div
              className={`grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden border transition-all duration-300 ${
                isDark
                  ? "bg-[#111116] border-white/10"
                  : "bg-white border-black/[0.08] shadow-[0_20px_60px_-25px_rgba(0,0,0,0.12)]"
              }`}
            >
              {/* Widescreen Still */}
              <button
                type="button"
                onClick={() => handleOpenPanel(featuredMovie, true)}
                aria-label={`Play ${featuredMovie.title}`}
                className="lg:col-span-7 relative aspect-[16/9] lg:aspect-auto lg:min-h-[380px] overflow-hidden bg-black group cursor-pointer text-left"
              >
                <SmartImage
                  src={
                    featuredMovie.thumbnailUrl ||
                    getYouTubeThumbnail(featuredMovie.youtubeUrl)
                  }
                  fallbackSrc={getYouTubeThumbnail(
                    featuredMovie.youtubeUrl,
                    "hq"
                  )}
                  alt={featuredMovie.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  priority
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent"
                />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <span className="w-16 h-16 rounded-full bg-white/95 text-[#09090B] flex items-center justify-center shadow-2xl transition-transform duration-300 group-hover:scale-105">
                    <Play className="w-6 h-6 fill-current ml-0.5" />
                  </span>
                </div>
                {featuredMovie.duration && (
                  <span className="absolute bottom-4 left-4 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md text-white text-xs font-medium tracking-wide">
                    {featuredMovie.duration}
                  </span>
                )}
              </button>

              {/* Editorial Spotlight Copy */}
              <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between gap-8 font-readable">
                <div>
                  <span className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.22em] uppercase text-[#e11d48]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#e11d48]" />
                    Featured Release
                  </span>

                  <h2
                    className={`mt-4 text-2xl sm:text-3xl font-bold tracking-tight leading-snug line-clamp-3 ${
                      isDark ? "text-white" : "text-[#09090B]"
                    }`}
                  >
                    {featuredMovie.title}
                  </h2>

                  <div
                    className={`mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-medium ${
                      isDark ? "text-zinc-400" : "text-zinc-800"
                    }`}
                  >
                    <span>{featuredMovie.year}</span>
                    {featuredMovie.duration && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{featuredMovie.duration}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>{formatDirectorName(featuredMovie.director)}</span>
                  </div>

                  <p
                    className={`mt-5 text-sm sm:text-[15px] leading-relaxed line-clamp-4 ${
                      isDark ? "text-zinc-300" : "text-[#09090B]"
                    }`}
                  >
                    {featuredMovie.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleOpenPanel(featuredMovie, true)}
                    className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#e11d48] hover:bg-[#be123c] text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-[#e11d48]/20 transition-all duration-300 hover:scale-[1.02] cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Watch Film</span>
                  </button>

                  <a
                    href={featuredMovie.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-2 px-5 py-3 rounded-full border text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                      isDark
                        ? "border-white/15 text-zinc-200 hover:border-white/35 hover:bg-white/[0.04]"
                        : "border-black/15 text-zinc-800 hover:border-black/35 hover:bg-black/[0.03]"
                    }`}
                  >
                    <span>YouTube</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </MotionReveal>
        </section>
      )}

      {/* 3. Film Catalogue */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12">
        <div
          className={`flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 sm:mb-10 border-b ${
            isDark ? "border-white/10" : "border-black/[0.08]"
          }`}
        >
          <h2
            className={`font-heading font-extrabold text-xl sm:text-2xl uppercase tracking-tight ${
              isDark ? "text-white" : "text-[#09090B]"
            }`}
          >
            Catalogue
          </h2>

          {hasFeatured && (
            <div className="flex items-center gap-2">
              {(["all", "featured"] as const).map((mode) => {
                const active = filter === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setFilter(mode)}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      active
                        ? "bg-[#e11d48] text-white"
                        : isDark
                        ? "text-zinc-400 hover:text-white border border-white/10 hover:border-white/25"
                        : "text-zinc-900 hover:text-[#09090B] border border-black/15 hover:border-black/30"
                    }`}
                  >
                    {mode === "all" ? `All (${movies.length})` : "Featured"}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {catalogueMovies.length === 0 ? (
          <div className="py-20 text-center flex flex-col items-center justify-center">
            <Film
              className={`w-10 h-10 mb-3 stroke-[1.5] ${
                isDark ? "text-zinc-500" : "text-zinc-400"
              }`}
            />
            <p
              className={`font-semibold text-base mb-1 ${
                isDark ? "text-white" : "text-[#09090B]"
              }`}
            >
              No films available yet
            </p>
            <p
              className={`text-sm max-w-sm ${
                isDark ? "text-zinc-400" : "text-zinc-800"
              }`}
            >
              New Tamil releases and short films will appear here once
              published.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-8 sm:gap-y-12">
            {catalogueMovies.map((movie) => (
              <article
                key={movie.id}
                onClick={() => handleOpenPanel(movie, false)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleOpenPanel(movie, false);
                  }
                }}
                role="button"
                tabIndex={0}
                className="group flex flex-col cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e11d48] rounded-2xl"
              >
                {/* Clean Widescreen Frame */}
                <div
                  className={`relative aspect-[16/9] w-full rounded-2xl overflow-hidden border bg-black ${
                    isDark ? "border-white/10" : "border-black/[0.08]"
                  }`}
                >
                  <SmartImage
                    src={
                      movie.thumbnailUrl ||
                      getYouTubeThumbnail(movie.youtubeUrl)
                    }
                    fallbackSrc={getYouTubeThumbnail(movie.youtubeUrl, "hq")}
                    alt={movie.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-80 group-hover:opacity-100 transition-opacity duration-300"
                  />

                  {/* Hover Play Indicator */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <span className="w-12 h-12 rounded-full bg-white/95 text-[#09090B] flex items-center justify-center shadow-xl transition-transform duration-300 group-hover:scale-105">
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    </span>
                  </div>

                  {/* Minimal Duration Pill */}
                  {movie.duration && (
                    <span className="absolute bottom-3 right-3 px-2.5 py-0.5 rounded-full bg-black/70 backdrop-blur-md text-white text-xs font-medium">
                      {movie.duration}
                    </span>
                  )}

                  {movie.featured && (
                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#e11d48] text-white text-[11px] font-bold uppercase tracking-wider">
                      Featured
                    </span>
                  )}
                </div>

                {/* Editorial Caption Below Frame */}
                <div className="pt-4 font-readable">
                  <div
                    className={`flex items-center gap-2 text-xs font-medium tracking-wide ${
                      isDark ? "text-zinc-400" : "text-zinc-800"
                    }`}
                  >
                    <span>{movie.year}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">
                      {formatDirectorName(movie.director)}
                    </span>
                  </div>

                  <h3
                    className={`mt-1.5 text-[17px] font-bold tracking-tight leading-snug transition-colors group-hover:text-[#e11d48] line-clamp-2 ${
                      isDark ? "text-white" : "text-[#09090B]"
                    }`}
                  >
                    {movie.title}
                  </h3>

                  <p
                    className={`mt-2 text-[13.5px] leading-relaxed line-clamp-3 ${
                      isDark ? "text-zinc-300" : "text-[#09090B]"
                    }`}
                  >
                    {movie.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* 4. Minimal Filmmaker Submission Strip */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 mt-12 sm:mt-20">
        <div
          className={`p-6 sm:p-12 rounded-3xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-6 ${
            isDark
              ? "bg-[#111116] border-white/10"
              : "bg-white border-black/[0.08] shadow-sm"
          }`}
        >
          <div className="max-w-2xl">
            <h3
              className={`font-heading font-extrabold text-2xl sm:text-3xl uppercase tracking-tight ${
                isDark ? "text-white" : "text-[#09090B]"
              }`}
            >
              Made a Tamil Film?
            </h3>
            <p
              className={`mt-2 text-sm sm:text-base font-light leading-relaxed ${
                isDark ? "text-zinc-300" : "text-[#09090B]"
              }`}
            >
              We release finished features, short films and documentaries on
              our channel, cut the trailer, design the poster and protect it
              from illegal uploads.
            </p>
          </div>

          <Link
            href="/contact"
            className="group shrink-0 inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#e11d48] hover:bg-[#be123c] text-white font-bold text-xs sm:text-sm tracking-wider uppercase shadow-lg shadow-[#e11d48]/20 transition-all duration-300 hover:scale-[1.02]"
          >
            <span>Send Us Your Film</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </section>

      {/* 5. Screening Room Modal */}
      <AnimatePresence>
        {selectedMovie && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
            onClick={handleClosePanel}
            data-lenis-prevent
            className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-black/80 backdrop-blur-md overflow-hidden overscroll-contain"
          >
            <motion.div
              initial={
                shouldReduceMotion
                  ? { opacity: 1 }
                  : { opacity: 0, scale: 0.96, y: 12 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.96, y: 12 }
              }
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              data-lenis-prevent
              role="dialog"
              aria-modal="true"
              aria-label={selectedMovie.title}
              className={`relative w-full max-w-5xl overflow-hidden rounded-3xl border shadow-2xl grid grid-cols-1 lg:grid-cols-12 ${
                isDark
                  ? "bg-[#0E0E13] border-white/15 text-white"
                  : "bg-white border-black/10 text-[#09090B]"
              }`}
            >
              {/* Floating Close Button */}
              <button
                type="button"
                onClick={handleClosePanel}
                aria-label="Close movie details"
                className={`absolute top-4 right-4 z-20 w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center transition-colors cursor-pointer ${
                  isDark
                    ? "bg-white/10 hover:bg-[#e11d48] text-white"
                    : "bg-black/60 lg:bg-black/[0.06] hover:bg-[#e11d48] text-white lg:text-[#09090B] lg:hover:text-white"
                }`}
              >
                <X className="w-4 h-4" />
              </button>

              {/* Left: 16:9 Screening Frame */}
              <div className="lg:col-span-7 relative aspect-video lg:aspect-auto lg:min-h-[380px] w-full bg-black overflow-hidden">
                {isPlayingTrailer && embedSrc ? (
                  <iframe
                    src={embedSrc}
                    title={selectedMovie.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <div className="relative w-full h-full group">
                    <SmartImage
                      src={
                        selectedMovie.thumbnailUrl ||
                        getYouTubeThumbnail(selectedMovie.youtubeUrl)
                      }
                      fallbackSrc={getYouTubeThumbnail(
                        selectedMovie.youtubeUrl,
                        "hq"
                      )}
                      alt={selectedMovie.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 600px"
                      className="object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <button
                        type="button"
                        onClick={() => setIsPlayingTrailer(true)}
                        className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-white text-[#09090B] hover:bg-[#e11d48] hover:text-white font-bold text-xs uppercase tracking-wider shadow-2xl transition-all duration-300 cursor-pointer hover:scale-105"
                      >
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                        <span>Play Now</span>
                      </button>
                    </div>
                    {selectedMovie.duration && (
                      <span className="absolute bottom-4 left-4 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md text-white text-xs font-medium">
                        {selectedMovie.duration}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Right: Compact Editorial Info Panel (no scroll) */}
              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6 font-readable">
                <div className="lg:pr-8">
                  <div className="flex items-center gap-2.5 mb-3">
                    {selectedMovie.featured && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#e11d48] text-white text-[11px] font-bold uppercase tracking-wider">
                        Featured
                      </span>
                    )}
                    <span
                      className={`text-[11px] font-bold uppercase tracking-[0.2em] ${
                        isDark ? "text-zinc-400" : "text-zinc-800"
                      }`}
                    >
                      One Roof Cinema
                    </span>
                  </div>

                  <h2
                    className={`text-xl sm:text-2xl font-bold tracking-tight leading-snug line-clamp-3 ${
                      isDark ? "text-white" : "text-[#09090B]"
                    }`}
                  >
                    {selectedMovie.title}
                  </h2>

                  <div
                    className={`mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm font-medium ${
                      isDark ? "text-zinc-400" : "text-zinc-800"
                    }`}
                  >
                    {selectedMovie.year && <span>{selectedMovie.year}</span>}
                    {selectedMovie.duration && (
                      <>
                        {selectedMovie.year && <span aria-hidden="true">·</span>}
                        <span>{selectedMovie.duration}</span>
                      </>
                    )}
                    {selectedMovie.director && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">
                          {formatDirectorName(selectedMovie.director)}
                        </span>
                      </>
                    )}
                  </div>

                  <p
                    className={`mt-4 text-sm leading-relaxed line-clamp-6 ${
                      isDark ? "text-zinc-300" : "text-[#09090B]"
                    }`}
                  >
                    {selectedMovie.description}
                  </p>
                </div>

                <div
                  className={`pt-5 border-t flex flex-wrap items-center gap-2.5 ${
                    isDark ? "border-white/10" : "border-black/[0.08]"
                  }`}
                >
                  <a
                    href={selectedMovie.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[#e11d48] hover:bg-[#be123c] text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-[#e11d48]/20 transition-all whitespace-nowrap"
                  >
                    <span>Watch on YouTube</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  {isPlayingTrailer && (
                    <button
                      type="button"
                      onClick={() => setIsPlayingTrailer(false)}
                      className={`px-4 py-3 rounded-full border text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap ${
                        isDark
                          ? "border-white/15 text-zinc-300 hover:text-white hover:border-white/35"
                          : "border-black/15 text-zinc-700 hover:text-[#09090B] hover:border-black/35"
                      }`}
                    >
                      Poster
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
