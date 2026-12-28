"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Clapperboard, Film, Play } from "lucide-react";
import { MovieItem } from "@music-label/shared";
import { getYouTubeThumbnail } from "@/lib/youtube";
import { MotionReveal } from "@/components/animations/MotionReveal";
import { GlassTiltCard } from "@/components/animations/GlassTiltCard";
import { useTheme } from "@/components/theme/ThemeProvider";
import { SmartImage } from "@/components/ui/SmartImage";

interface AboutTeaserProps {
  movies?: MovieItem[];
}

function formatDirectorName(director: string): string {
  return director.replace(/^Dir\.\s*/i, "").trim();
}

export default function AboutTeaser({ movies = [] }: AboutTeaserProps) {
  const { isDark } = useTheme();
  const [activeIndex, setActiveIndex] = useState(0);

  if (movies.length === 0) {
    return null;
  }

  const featuredSlice = movies.slice(0, 3);
  const safeIndex = activeIndex < featuredSlice.length ? activeIndex : 0;
  const activeMovie = featuredSlice[safeIndex];
  const moviePoster =
    activeMovie.thumbnailUrl || getYouTubeThumbnail(activeMovie.youtubeUrl);

  return (
    <section
      id="about-teaser"
      className={`py-12 sm:py-20 relative overflow-hidden transition-colors duration-300 border-t scroll-mt-20 ${
        isDark
          ? "bg-gradient-to-b from-[#08080A] via-[#0D0D12] to-[#08080A] border-white/[0.08]"
          : "bg-gradient-to-b from-[#FAFAFC] via-[#F4F4F8] to-[#FAFAFC] border-black/[0.06]"
      }`}
    >
      {/* Background subtle multi-hue ambient warmth */}
      <div className="absolute top-1/2 left-0 w-[550px] h-[550px] bg-gradient-to-r from-[#2563EB]/5 via-[#E11D48]/10 to-[#EA580C]/5 blur-[160px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-20 items-center">
          {/* =========================================================
              LEFT: 3D TILTED WIDESCREEN MOVIE CARD (no cropped art)
             ========================================================= */}
          <div className="lg:col-span-5 relative">
            <MotionReveal direction="left" duration={0.8}>
              <GlassTiltCard
                className={`border shadow-2xl group rounded-3xl overflow-hidden font-readable ${
                  isDark
                    ? "bg-[#121217] border-white/10 shadow-black/50"
                    : "bg-white border-black/[0.08] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.18)]"
                }`}
              >
                {/* Uncropped 16:9 Movie Poster Stage */}
                <Link
                  href={`/movies?id=${encodeURIComponent(activeMovie.id)}`}
                  aria-label={`Watch ${activeMovie.title}`}
                  className="relative block aspect-[16/9] w-full overflow-hidden bg-black"
                >
                  <SmartImage
                    src={moviePoster}
                    fallbackSrc={getYouTubeThumbnail(activeMovie.youtubeUrl, "hq")}
                    alt={activeMovie.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-black/25"
                  />

                  {/* Crisp Top Pills */}
                  <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 z-10">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md text-white text-[10px] font-bold tracking-[0.16em] uppercase border border-white/15">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#e11d48] animate-pulse" />
                      Now Streaming
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-white text-[11px] font-semibold border border-white/15">
                      {movies.length} {movies.length === 1 ? "Movie" : "Movies"}
                    </span>
                  </div>

                  {/* Hover Play Button */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="w-14 h-14 rounded-full bg-white/95 text-[#09090B] group-hover:bg-[#e11d48] group-hover:text-white flex items-center justify-center shadow-2xl transition-all duration-300 group-hover:scale-105 opacity-90 group-hover:opacity-100">
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </span>
                  </div>

                  {/* Bottom-Right Duration Pill */}
                  {activeMovie.duration && (
                    <span className="absolute bottom-3 right-3 px-2.5 py-0.5 rounded-full bg-black/75 backdrop-blur-md text-white text-[11px] font-semibold border border-white/15">
                      {activeMovie.duration}
                    </span>
                  )}
                </Link>

                {/* Clean Info Footer Below Poster (never covers artwork) */}
                <Link
                  href={`/movies?id=${encodeURIComponent(activeMovie.id)}`}
                  className="block p-5 sm:p-6 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div
                        className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold uppercase tracking-wider ${
                          isDark ? "text-zinc-400" : "text-zinc-800"
                        }`}
                      >
                        <span className="text-[#e11d48]">
                          {activeMovie.featured ? "Featured" : "Latest"}
                        </span>
                        {activeMovie.year && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{activeMovie.year}</span>
                          </>
                        )}
                        {activeMovie.director && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="truncate normal-case font-medium">
                              {formatDirectorName(activeMovie.director)}
                            </span>
                          </>
                        )}
                      </div>

                      <h3
                        className={`mt-1.5 text-base sm:text-lg font-bold leading-snug line-clamp-2 transition-colors group-hover:text-[#e11d48] ${
                          isDark ? "text-white" : "text-[#09090B]"
                        }`}
                      >
                        {activeMovie.title}
                      </h3>
                    </div>

                    <span className="shrink-0 w-10 h-10 rounded-full bg-[#e11d48] text-white flex items-center justify-center shadow-md shadow-[#e11d48]/25 group-hover:scale-105 transition-transform mt-0.5">
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>

                {/* Signature One Roof Spectrum Bottom Accent */}
                <div
                  aria-hidden="true"
                  className="h-1 w-full"
                  style={{
                    background:
                      "linear-gradient(90deg, #1E3A8A 0%, #6B21A8 35%, #E11D48 70%, #EA580C 100%)",
                  }}
                />
              </GlassTiltCard>
            </MotionReveal>
          </div>

          {/* =========================================================
              RIGHT: CINEMA HEADING, NARRATIVE & INTERACTIVE MOVIE SWITCHER
             ========================================================= */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <MotionReveal direction="right" duration={0.8}>
              <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full glass-frosted border border-[#e11d48]/40 shadow-sm mb-6 self-start">
                <Clapperboard className="w-3.5 h-3.5 text-[#e11d48]" />
                <span className="text-xs font-bold tracking-[0.25em] text-[#e11d48] uppercase">
                  ONE ROOF CINEMA
                </span>
              </div>

              <h2
                className={`font-heading font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight uppercase leading-[1.08] transition-colors ${
                  isDark ? "text-white" : "text-[#09090B]"
                }`}
              >
                TAMIL MOVIES &amp; COMEDY, ALL IN ONE PLACE
              </h2>

              <p
                className={`mt-7 text-base sm:text-lg leading-relaxed line-clamp-3 font-readable transition-colors ${
                  isDark ? "text-zinc-300" : "text-[#09090B]"
                }`}
              >
                {activeMovie.description ||
                  "Watch full-length Tamil movies, family comedies and heartfelt short films straight from our channel — free to stream anytime."}
              </p>

              {/* Animated Movie Switcher */}
              <div
                className={`mt-8 p-4 rounded-2xl glass-panel border ${
                  isDark ? "border-white/10" : "border-black/10"
                }`}
              >
                <div
                  className={`text-[11px] font-bold tracking-widest uppercase mb-3 flex items-center justify-between ${
                    isDark ? "text-zinc-400" : "text-zinc-800"
                  }`}
                >
                  <span>NOW STREAMING</span>
                  <span className="text-[#e11d48]">
                    TAP TO PREVIEW EACH FILM
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {featuredSlice.map((movie, idx) => {
                    const isSelected = safeIndex === idx;
                    return (
                      <button
                        key={movie.id}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        className={`p-3 rounded-xl text-left transition-all duration-300 cursor-pointer font-readable ${
                          isSelected
                            ? isDark
                              ? "bg-red-950/40 border border-[#e11d48] shadow-md shadow-[#e11d48]/20"
                              : "bg-red-50 border border-[#e11d48] shadow-md shadow-[#e11d48]/15"
                            : isDark
                            ? "bg-white/[0.04] border border-white/10 hover:border-white/25"
                            : "bg-white border border-black/10 hover:border-black/25"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5 mb-1">
                          <span
                            className={`text-xs font-bold truncate ${
                              isSelected
                                ? "text-[#e11d48]"
                                : isDark
                                ? "text-white"
                                : "text-zinc-900"
                            }`}
                          >
                            {movie.title}
                          </span>
                          {isSelected && (
                            <span className="w-1.5 h-1.5 rounded-full bg-[#e11d48] animate-ping shrink-0" />
                          )}
                        </div>
                        <span className="text-[11px] text-zinc-800 block truncate">
                          {formatDirectorName(movie.director)}
                        </span>
                        <span className="text-[11px] text-[#e11d48] font-mono font-bold block mt-1">
                          {[movie.duration, movie.year]
                            .filter(Boolean)
                            .join(" • ") || "Watch Now"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Feature Badges */}
              {/* <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                  className={`p-4 rounded-xl glass-panel border flex items-center space-x-3 group hover:border-[#e11d48]/60 transition-colors ${
                    isDark ? "border-white/10" : "border-black/10"
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-[#e11d48] font-bold text-xs group-hover:scale-110 transition-transform ${
                      isDark ? "bg-red-950/40" : "bg-red-100"
                    }`}
                  >
                    01
                  </span>
                  <div>
                    <span
                      className={`text-xs font-bold uppercase tracking-wider block ${
                        isDark ? "text-white" : "text-zinc-900"
                      }`}
                    >
                      FREE ON YOUTUBE
                    </span>
                    <span
                      className={`text-[11px] font-light ${
                        isDark ? "text-zinc-400" : "text-zinc-800"
                      }`}
                    >
                      Full-length Tamil movies &amp; comedy
                    </span>
                  </div>
                </div>

                <div
                  className={`p-4 rounded-xl glass-panel border flex items-center space-x-3 group hover:border-[#e11d48]/60 transition-colors ${
                    isDark ? "border-white/10" : "border-black/10"
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-[#e11d48] font-bold text-xs group-hover:scale-110 transition-transform ${
                      isDark ? "bg-red-950/40" : "bg-red-100"
                    }`}
                  >
                    02
                  </span>
                  <div>
                    <span
                      className={`text-xs font-bold uppercase tracking-wider block ${
                        isDark ? "text-white" : "text-zinc-900"
                      }`}
                    >
                      ORIGINALS &amp; SHORTS
                    </span>
                    <span
                      className={`text-[11px] font-light ${
                        isDark ? "text-zinc-400" : "text-zinc-800"
                      }`}
                    >
                      Made for Tamil audiences worldwide
                    </span>
                  </div>
                </div>
              </div> */}

              {/* Action Buttons */}
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Link
                  href="/movies"
                  id="about-teaser-button"
                  className="group inline-flex items-center space-x-3 px-8 py-4 rounded-full bg-[#e11d48] hover:bg-[#be123c] text-white font-extrabold text-xs sm:text-sm tracking-wider uppercase shadow-xl shadow-[#e11d48]/20 hover:scale-105 transition-all duration-300"
                >
                  <Film className="w-4 h-4" />
                  <span>Explore All Movies</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                </Link>

                <Link
                  href={`/movies?id=${encodeURIComponent(activeMovie.id)}`}
                  className={`inline-flex items-center space-x-2 px-6 py-4 rounded-full border font-bold text-xs sm:text-sm tracking-wider uppercase transition-all duration-300 ${
                    isDark
                      ? "border-white/15 text-zinc-200 hover:border-[#e11d48] hover:text-[#e11d48]"
                      : "border-black/15 text-zinc-800 hover:border-[#e11d48] hover:text-[#e11d48]"
                  }`}
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Watch Selected</span>
                </Link>
              </div>
            </MotionReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
