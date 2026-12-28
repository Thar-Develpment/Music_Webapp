"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { MusicItem } from "@music-label/shared";
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Volume2,
  VolumeX,
  Music,
  ExternalLink,
  ArrowRight,
} from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";
import { SmartImage } from "@/components/ui/SmartImage";
import { MotionReveal } from "@/components/animations/MotionReveal";

interface MusicClientProps {
  tracks: MusicItem[];
}

function formatTime(secs: number): string {
  if (!Number.isFinite(secs) || secs < 0) return "0:00";
  const mins = Math.floor(secs / 60);
  const remainder = Math.floor(secs % 60);
  return `${mins}:${remainder < 10 ? "0" : ""}${remainder}`;
}

export default function MusicClient({ tracks }: MusicClientProps) {
  const { isDark } = useTheme();
  const searchParams = useSearchParams();

  const genres = useMemo(
    () => [
      "All",
      ...Array.from(new Set(tracks.map((t) => t.genre).filter(Boolean))),
    ],
    [tracks]
  );

  const initialTrack = useMemo(
    () => tracks.find((t) => t.featured) ?? tracks[0] ?? null,
    [tracks]
  );

  const [activeGenre, setActiveGenre] = useState<string>("All");
  const [selectedId, setSelectedId] = useState<string | null>(
    initialTrack?.id ?? null
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [audioError, setAudioError] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const shouldAutoplayRef = useRef(false);

  const filteredTracks = useMemo(
    () =>
      activeGenre === "All"
        ? tracks
        : tracks.filter((t) => t.genre === activeGenre),
    [tracks, activeGenre]
  );

  const activeTrack = useMemo(
    () =>
      tracks.find((t) => t.id === selectedId) ??
      filteredTracks[0] ??
      initialTrack,
    [tracks, selectedId, filteredTracks, initialTrack]
  );

  // Support deep linking via ?id=track-id
  useEffect(() => {
    const id = searchParams.get("id");
    if (!id) return;
    const match = tracks.find((t) => t.id === id);
    if (!match) return;
    const rafId = window.requestAnimationFrame(() => {
      shouldAutoplayRef.current = false;
      setSelectedId(match.id);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [searchParams, tracks]);

  // Keep audio element synced cleanly on track change (single load path)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !activeTrack) return;

    const nextSrc = activeTrack.audioUrl || "/audio/track-1.mp3";
    const resolvedSrc = new URL(nextSrc, window.location.origin).href;

    if (audio.src !== resolvedSrc) {
      audio.src = nextSrc;
      audio.load();
    }

    if (shouldAutoplayRef.current) {
      shouldAutoplayRef.current = false;
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          setAudioError(false);
        })
        .catch(() => {
          setIsPlaying(false);
        });
    }
  }, [activeTrack]);

  // Keep volume & mute synced
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = isMuted ? 0 : volume;
  }, [volume, isMuted]);

  const handleSelectTrack = (track: MusicItem) => {
    const audio = audioRef.current;
    setAudioError(false);

    if (activeTrack?.id === track.id && audio) {
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
      } else {
        audio
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      }
      return;
    }

    setCurrentTime(0);
    shouldAutoplayRef.current = true;
    setSelectedId(track.id);
  };

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio || !activeTrack) return;
    setAudioError(false);

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const stepTrack = (direction: 1 | -1) => {
    const list = filteredTracks.length > 0 ? filteredTracks : tracks;
    if (list.length === 0) return;
    const currentIndex = activeTrack
      ? list.findIndex((t) => t.id === activeTrack.id)
      : -1;
    const nextIndex =
      currentIndex === -1
        ? 0
        : (currentIndex + direction + list.length) % list.length;
    setCurrentTime(0);
    shouldAutoplayRef.current = true;
    setSelectedId(list[nextIndex].id);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    setIsMuted(val === 0);
  };

  const progressPercent =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const platformLinks = activeTrack
    ? [
        { label: "Spotify", url: activeTrack.spotifyUrl },
        { label: "YouTube Music", url: activeTrack.youtubeUrl },
      ].filter((item): item is { label: string; url: string } => Boolean(item.url))
    : [];

  return (
    <div
      className={`w-full pb-24 lg:pb-20 transition-colors duration-300 ${
        isDark ? "bg-[#08080A] text-[#F4F4F6]" : "bg-[#FAFAFC] text-[#09090B]"
      }`}
    >
      {/* Hidden Audio Element */}
      <audio
        ref={audioRef}
        preload="metadata"
        onTimeUpdate={() => {
          if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime);
            setDuration(audioRef.current.duration || 0);
          }
        }}
        onLoadedMetadata={() => {
          if (audioRef.current) {
            setDuration(audioRef.current.duration || 0);
          }
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => stepTrack(1)}
        onError={() => {
          setIsPlaying(false);
          setAudioError(true);
        }}
      />

      {/* 1. Minimal Editorial Header */}
      <section className="relative pt-24 pb-8 sm:pt-36 sm:pb-12 px-6 lg:px-12 overflow-hidden">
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
                  <span>One Roof Music</span>
                </div>

                <h1
                  className={`font-heading font-extrabold text-4xl sm:text-5xl lg:text-6xl uppercase tracking-tight leading-[1.06] ${
                    isDark ? "text-white" : "text-[#09090B]"
                  }`}
                >
                  Our Songs
                </h1>

                <p
                  className={`mt-4 text-sm sm:text-base font-light leading-relaxed max-w-xl ${
                    isDark ? "text-zinc-300" : "text-[#09090B]"
                  }`}
                >
                  Devotional, melody, folk and independent Tamil tracks. Listen
                  right here or open any song on your favourite streaming app.
                </p>
              </div>

              <div
                className={`text-xs sm:text-sm font-medium shrink-0 ${
                  isDark ? "text-zinc-400" : "text-zinc-800"
                }`}
              >
                <span
                  className={
                    isDark
                      ? "text-white font-bold"
                      : "text-[#09090B] font-bold"
                  }
                >
                  {tracks.length}
                </span>{" "}
                {tracks.length === 1 ? "Track" : "Tracks"} · {genres.length - 1}{" "}
                Genres
              </div>
            </div>

            {/* Minimal Genre Filter Bar */}
            {genres.length > 1 && (
              <div className="mt-6 flex flex-wrap items-center gap-2">
                {genres.map((genre) => {
                  const active = activeGenre === genre;
                  return (
                    <button
                      key={genre}
                      type="button"
                      onClick={() => setActiveGenre(genre)}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                        active
                          ? "bg-[#e11d48] text-white shadow-sm shadow-[#e11d48]/25"
                          : isDark
                          ? "border border-white/10 text-zinc-300 hover:text-white hover:border-white/25"
                          : "border border-black/15 bg-white text-zinc-900 hover:text-[#09090B] hover:border-black/30"
                      }`}
                    >
                      {genre}
                    </button>
                  );
                })}
              </div>
            )}
          </MotionReveal>
        </div>
      </section>

      {/* 2. Listening Stage: Sticky Now Playing (Left) + Clean Tracklist (Right) */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 pt-4">
        {tracks.length === 0 ? (
          <div className="py-24 text-center flex flex-col items-center justify-center">
            <Music
              className={`w-10 h-10 mb-3 stroke-[1.5] ${
                isDark ? "text-zinc-500" : "text-zinc-400"
              }`}
            />
            <p
              className={`font-semibold text-base mb-1 ${
                isDark ? "text-white" : "text-[#09090B]"
              }`}
            >
              No songs published yet
            </p>
            <p
              className={`text-sm max-w-sm ${
                isDark ? "text-zinc-400" : "text-zinc-800"
              }`}
            >
              New devotional and independent Tamil releases will appear here
              soon.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* LEFT: Sticky Now Playing Card */}
            {activeTrack && (
              <div className="lg:col-span-5 lg:sticky lg:top-28">
                <div
                  className={`rounded-3xl border overflow-hidden transition-colors ${
                    isDark
                      ? "bg-[#111116] border-white/10"
                      : "bg-white border-black/[0.08] shadow-[0_20px_60px_-25px_rgba(0,0,0,0.12)]"
                  }`}
                >
                  {/* Cover Artwork */}
                  <div className="relative aspect-[4/3] w-full bg-black overflow-hidden">
                    <SmartImage
                      src={activeTrack.thumbnailUrl}
                      alt={activeTrack.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      priority
                      className="object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent"
                    />
                    <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md text-white text-[11px] font-bold uppercase tracking-wider">
                      {activeTrack.genre}
                    </span>
                    {isPlaying && (
                      <div className="absolute bottom-4 left-4 flex items-center gap-2 px-3 py-1 rounded-full bg-[#e11d48] text-white text-[11px] font-bold uppercase tracking-wider">
                        <span className="flex items-end gap-0.5 h-3">
                          <span className="w-0.5 rounded-full bg-white wave-bar-1" />
                          <span className="w-0.5 rounded-full bg-white wave-bar-2" />
                          <span className="w-0.5 rounded-full bg-white wave-bar-3" />
                        </span>
                        <span>Now Playing</span>
                      </div>
                    )}
                  </div>

                  {/* Player Info & Controls */}
                  <div className="p-6 sm:p-7 space-y-6">
                    <div>
                      <h2
                        className={`font-heading font-extrabold text-2xl sm:text-3xl uppercase tracking-tight leading-tight ${
                          isDark ? "text-white" : "text-[#09090B]"
                        }`}
                      >
                        {activeTrack.title}
                      </h2>
                      <p
                        className={`mt-1.5 text-sm font-medium ${
                          isDark ? "text-zinc-300" : "text-[#09090B]"
                        }`}
                      >
                        {activeTrack.artist} · {activeTrack.year}
                      </p>
                      {activeTrack.description && (
                        <p
                          className={`mt-3 text-sm font-light leading-relaxed ${
                            isDark ? "text-zinc-400" : "text-[#09090B]"
                          }`}
                        >
                          {activeTrack.description}
                        </p>
                      )}
                    </div>

                    {/* Seek Bar */}
                    <div className="space-y-2">
                      <div className="relative flex items-center">
                        <input
                          type="range"
                          min={0}
                          max={duration || 1}
                          step={0.1}
                          value={Math.min(currentTime, duration || 1)}
                          onChange={handleSeek}
                          aria-label="Seek track position"
                          className={`w-full h-1.5 rounded-full appearance-none cursor-pointer accent-[#e11d48] ${
                            isDark ? "bg-white/15" : "bg-black/10"
                          }`}
                          style={{
                            background: `linear-gradient(to right, #e11d48 ${progressPercent}%, ${
                              isDark
                                ? "rgba(255,255,255,0.15)"
                                : "rgba(0,0,0,0.1)"
                            } ${progressPercent}%)`,
                          }}
                        />
                      </div>
                      <div
                        className={`flex items-center justify-between text-xs font-mono ${
                          isDark ? "text-zinc-400" : "text-zinc-800"
                        }`}
                      >
                        <span>{formatTime(currentTime)}</span>
                        <span>
                          {duration > 0
                            ? formatTime(duration)
                            : activeTrack.duration}
                        </span>
                      </div>
                      {audioError && (
                        <p className="text-xs text-[#e11d48]">
                          Audio preview unavailable. Listen via the links below.
                        </p>
                      )}
                    </div>

                    {/* Transport Controls */}
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => stepTrack(-1)}
                          aria-label="Previous track"
                          className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                            isDark
                              ? "border-white/15 text-zinc-200 hover:text-white hover:border-white/35"
                              : "border-black/12 text-zinc-700 hover:text-[#09090B] hover:border-black/30"
                          }`}
                        >
                          <SkipBack className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={togglePlay}
                          aria-label={isPlaying ? "Pause" : "Play"}
                          className="w-12 h-12 rounded-full bg-[#e11d48] hover:bg-[#be123c] text-white flex items-center justify-center shadow-lg shadow-[#e11d48]/25 transition-transform hover:scale-105 cursor-pointer"
                        >
                          {isPlaying ? (
                            <Pause className="w-5 h-5 fill-current" />
                          ) : (
                            <Play className="w-5 h-5 fill-current ml-0.5" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => stepTrack(1)}
                          aria-label="Next track"
                          className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                            isDark
                              ? "border-white/15 text-zinc-200 hover:text-white hover:border-white/35"
                              : "border-black/12 text-zinc-700 hover:text-[#09090B] hover:border-black/30"
                          }`}
                        >
                          <SkipForward className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Volume */}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setIsMuted((prev) => !prev)}
                          aria-label={isMuted ? "Unmute" : "Mute"}
                          className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                            isDark
                              ? "text-zinc-300 hover:text-white"
                              : "text-zinc-900 hover:text-[#09090B]"
                          }`}
                        >
                          {isMuted || volume === 0 ? (
                            <VolumeX className="w-4 h-4" />
                          ) : (
                            <Volume2 className="w-4 h-4" />
                          )}
                        </button>
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={isMuted ? 0 : volume}
                          onChange={handleVolumeChange}
                          aria-label="Volume"
                          className={`w-20 h-1.5 rounded-full appearance-none cursor-pointer accent-[#e11d48] ${
                            isDark ? "bg-white/15" : "bg-black/10"
                          }`}
                        />
                      </div>
                    </div>

                    {/* Streaming Links */}
                    {platformLinks.length > 0 && (
                      <div
                        className={`pt-5 border-t ${
                          isDark ? "border-white/10" : "border-black/[0.08]"
                        }`}
                      >
                        <span
                          className={`block text-[11px] font-bold uppercase tracking-[0.2em] mb-3 ${
                            isDark ? "text-zinc-400" : "text-zinc-800"
                          }`}
                        >
                          Listen On
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {platformLinks.map((link) => (
                            <a
                              key={link.label}
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-semibold transition-colors ${
                                isDark
                                  ? "border-white/15 bg-white/[0.03] text-zinc-200 hover:border-[#e11d48] hover:text-[#e11d48]"
                                  : "border-black/12 bg-black/[0.02] text-zinc-800 hover:border-[#e11d48] hover:text-[#e11d48]"
                              }`}
                            >
                              <span>{link.label}</span>
                              <ExternalLink className="w-3 h-3 opacity-70" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* RIGHT: Clean Tracklist */}
            <div className="lg:col-span-7">
              <div
                className={`flex items-center justify-between pb-4 mb-2 border-b ${
                  isDark ? "border-white/10" : "border-black/[0.08]"
                }`}
              >
                <h2
                  className={`font-heading font-extrabold text-xl sm:text-2xl uppercase tracking-tight ${
                    isDark ? "text-white" : "text-[#09090B]"
                  }`}
                >
                  Tracklist
                </h2>
                <span
                  className={`text-xs font-medium ${
                    isDark ? "text-zinc-400" : "text-zinc-800"
                  }`}
                >
                  Showing {filteredTracks.length} of {tracks.length}
                </span>
              </div>

              {filteredTracks.length === 0 ? (
                <div className="py-16 text-center">
                  <p
                    className={`text-sm mb-4 ${
                      isDark ? "text-zinc-400" : "text-zinc-800"
                    }`}
                  >
                    No tracks found under &ldquo;{activeGenre}&rdquo;.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveGenre("All")}
                    className="px-5 py-2.5 rounded-full bg-[#e11d48] hover:bg-[#be123c] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Show All Songs
                  </button>
                </div>
              ) : (
                <div
                  className={`divide-y ${
                    isDark ? "divide-white/[0.08]" : "divide-black/[0.06]"
                  }`}
                >
                  {filteredTracks.map((track, idx) => {
                    const isSelected = activeTrack?.id === track.id;
                    const isTrackPlaying = isSelected && isPlaying;

                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => handleSelectTrack(track)}
                        className={`w-full text-left py-4 px-3 sm:px-4 -mx-3 sm:-mx-4 rounded-2xl flex items-center gap-4 transition-colors cursor-pointer group ${
                          isSelected
                            ? isDark
                              ? "bg-[#e11d48]/10"
                              : "bg-rose-50/80"
                            : isDark
                            ? "hover:bg-white/[0.04]"
                            : "hover:bg-black/[0.025]"
                        }`}
                      >
                        {/* Track Number / Play State */}
                        <div className="w-8 flex items-center justify-center shrink-0">
                          {isTrackPlaying ? (
                            <span className="flex items-end gap-0.5 h-3.5">
                              <span className="w-0.5 rounded-full bg-[#e11d48] wave-bar-1" />
                              <span className="w-0.5 rounded-full bg-[#e11d48] wave-bar-2" />
                              <span className="w-0.5 rounded-full bg-[#e11d48] wave-bar-3" />
                            </span>
                          ) : isSelected ? (
                            <Play className="w-4 h-4 fill-[#e11d48] text-[#e11d48]" />
                          ) : (
                            <>
                              <span
                                className={`text-xs font-mono font-semibold group-hover:hidden ${
                                  isDark ? "text-zinc-500" : "text-zinc-800"
                                }`}
                              >
                                {String(idx + 1).padStart(2, "0")}
                              </span>
                              <Play className="w-4 h-4 fill-current text-[#e11d48] hidden group-hover:block" />
                            </>
                          )}
                        </div>

                        {/* Thumbnail */}
                        <div
                          className={`relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border bg-black ${
                            isDark ? "border-white/10" : "border-black/[0.08]"
                          }`}
                        >
                          <SmartImage
                            src={track.thumbnailUrl}
                            alt={track.title}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>

                        {/* Title & Artist */}
                        <div className="flex-1 min-w-0">
                          <span
                            className={`block font-semibold text-sm sm:text-base truncate transition-colors ${
                              isSelected
                                ? "text-[#e11d48]"
                                : isDark
                                ? "text-white group-hover:text-[#e11d48]"
                                : "text-[#09090B] group-hover:text-[#e11d48]"
                            }`}
                          >
                            {track.title}
                          </span>
                          <span
                            className={`block text-xs sm:text-sm truncate mt-0.5 ${
                              isDark ? "text-zinc-400" : "text-zinc-800"
                            }`}
                          >
                            {track.artist}
                            <span className="sm:hidden"> · {track.genre}</span>
                          </span>
                        </div>

                        {/* Genre Pill (Desktop) */}
                        <span
                          className={`hidden sm:inline-block shrink-0 px-3 py-1 rounded-full text-xs font-medium border ${
                            isDark
                              ? "border-white/10 text-zinc-300"
                              : "border-black/15 text-zinc-900"
                          }`}
                        >
                          {track.genre}
                        </span>

                        {/* Duration */}
                        <span
                          className={`shrink-0 w-11 text-right text-xs font-mono ${
                            isDark ? "text-zinc-400" : "text-zinc-800"
                          }`}
                        >
                          {track.duration}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* 3. Minimal Artist Submission Strip */}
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
              Have a Song Ready?
            </h3>
            <p
              className={`mt-2 text-sm sm:text-base font-light leading-relaxed ${
                isDark ? "text-zinc-300" : "text-[#09090B]"
              }`}
            >
              We put it on every major music app, protect it from re-uploads
              and give it a proper launch on our channel. Devotional singers and
              new artists are welcome.
            </p>
          </div>
          <Link
            href="/contact"
            className="group shrink-0 inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#e11d48] hover:bg-[#be123c] text-white font-bold text-xs sm:text-sm tracking-wider uppercase shadow-lg shadow-[#e11d48]/20 transition-all duration-300 hover:scale-[1.02]"
          >
            <span>Release Your Song With Us</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </section>

      {/* Compact Mobile Mini-Player (below lg) */}
      {activeTrack && (
        <div
          className={`lg:hidden fixed bottom-0 inset-x-0 z-40 px-4 py-3 border-t backdrop-blur-xl ${
            isDark
              ? "bg-[#0E0E13]/95 border-white/10 text-white"
              : "bg-white/95 border-black/10 text-[#09090B]"
          }`}
        >
          <div className="max-w-xl mx-auto flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-black">
              <SmartImage
                src={activeTrack.thumbnailUrl}
                alt={activeTrack.title}
                fill
                sizes="40px"
                className="object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold truncate">{activeTrack.title}</p>
              <p
                className={`text-[11px] truncate ${
                  isDark ? "text-zinc-400" : "text-zinc-800"
                }`}
              >
                {activeTrack.artist}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? "Pause" : "Play"}
                className="w-9 h-9 rounded-full bg-[#e11d48] text-white flex items-center justify-center cursor-pointer"
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4 fill-current" />
                ) : (
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => stepTrack(1)}
                aria-label="Next track"
                className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer ${
                  isDark ? "text-zinc-300" : "text-zinc-700"
                }`}
              >
                <SkipForward className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
