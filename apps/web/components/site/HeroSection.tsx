"use client";

import React, { useEffect, useState } from "react";
import { Play, ArrowRight, ArrowDown, Disc3, Headphones } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { HomePageContent } from "@music-label/shared";
import { useTheme } from "@/components/theme/ThemeProvider";

interface HeroSectionProps {
  content: HomePageContent["hero"];
  youtubeUrl?: string;
}

export default function HeroSection({ content, youtubeUrl }: HeroSectionProps) {
  const { isDark } = useTheme();
  const shouldReduceMotion = useReducedMotion();
  const [showScrollIndicator, setShowScrollIndicator] = useState(true);

  useEffect(() => {
    const onScroll = () => {
      setShowScrollIndicator(window.scrollY < 120);
    };
    const rafId = window.requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const handleScrollDown = () => {
    const target =
      document.getElementById("music-showcase") ??
      document.getElementById("about-teaser");
    const behavior: ScrollBehavior = shouldReduceMotion ? "auto" : "smooth";
    if (target) {
      target.scrollIntoView({ behavior, block: "start" });
    } else {
      window.scrollTo({ top: window.innerHeight, behavior });
    }
  };

  return (
    <section className={`relative min-h-[90svh] sm:min-h-[100vh] flex items-center justify-center overflow-hidden pt-24 pb-16 sm:pt-32 sm:pb-24 transition-colors duration-300 ${
      isDark ? "bg-[#08080A]" : "bg-[#FAFAFC]"
    }`}>
      {/* Background Hero Atmosphere */}
      <div className="absolute inset-0 z-0">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105 transition-transform duration-1000 ease-out"
          style={{
            backgroundImage: `url('/images/hero-tamil-stage.jpg')`,
            filter: isDark ? "brightness(0.6) contrast(1.15)" : "brightness(0.95) contrast(1.06)",
            opacity: isDark ? 0.4 : 0.34,
          }}
        />
        {/* Soft Atmosphere Gradients with One Roof Spectrum Hue */}
        <div className={`absolute inset-0 transition-colors duration-300 ${
          isDark
            ? "bg-gradient-to-t from-[#08080A] via-[#08080A]/70 to-[#08080A]/90"
            : "bg-gradient-to-t from-[#FAFAFC] via-[#FAFAFC]/55 to-[#FAFAFC]/85"
        }`} />
        <div className={`absolute inset-0 ${
          isDark
            ? "bg-[radial-gradient(circle_at_50%_35%,rgba(225,29,72,0.16)_0%,transparent_65%)]"
            : "bg-[radial-gradient(circle_at_50%_35%,rgba(225,29,72,0.08)_0%,transparent_65%)]"
        }`} />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_15%,rgba(37,99,235,0.08)_0%,rgba(124,58,237,0.07)_25%,rgba(234,88,12,0.06)_55%,transparent_75%)] pointer-events-none" />
      </div>

      {/* Floating Decorative Glass Capsules */}
      <div className="hidden lg:block absolute left-12 top-1/3 z-10">
        <div className="p-4 rounded-2xl glass-panel-roof !border-[#224690]/40 flex items-center space-x-3.5 shadow-xl">
          <div className={`w-10 h-10 rounded-xl border border-[#224690]/40 flex items-center justify-center text-[#224690] ${
            isDark ? "bg-[#224690]/20" : "bg-[#224690]/10"
          }`}>
            <Headphones className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <span className="text-[13px] font-bold tracking-widest text-[#224690] uppercase block">
              TAMIL ENTERTAINMENT
            </span>
            <span className={`text-xs font-bold ${isDark ? "text-white" : "text-zinc-900"}`}>
              Movies, Music, YouTube
            </span>
          </div>
        </div>
      </div>

      <div className="hidden lg:block absolute right-12 top-2/5 z-10">
        <div className="p-4 rounded-2xl glass-panel-roof flex items-center space-x-3.5 shadow-xl">
          <div className={`w-10 h-10 rounded-full border border-[#ea580c]/40 flex items-center justify-center text-[#ea580c] ${
            isDark ? "bg-amber-950/60" : "bg-amber-100/90"
          }`}>
            <Disc3 className="w-5 h-5 animate-[spin_6s_linear_infinite]" />
          </div>
          <div>
            <span className="text-[13px] font-bold tracking-widest text-[#ea580c] uppercase block">
              ONE ROOF PRODUCTIONS
            </span>
            <span className={`text-xs font-bold ${isDark ? "text-white" : "text-zinc-900"}`}>
              Independent Music Label
            </span>
          </div>
        </div>
      </div>

      {/* Content Container */}
      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center flex flex-col items-center">
        {/* Animated Soundwave Tagline Pill with One Roof Spectrum Bars */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex items-center space-x-3 px-5 py-2 rounded-full glass-frosted border border-[#e11d48]/35 shadow-md mb-8 group cursor-default"
        >
          <div className="flex items-end space-x-1 h-3.5">
            <span className="w-1 rounded-full bg-[#2563EB] roof-bar-1" />
            <span className="w-1 rounded-full bg-[#7C3AED] roof-bar-2" />
            <span className="w-1 rounded-full bg-[#E11D48] roof-bar-3" />
            <span className="w-1 rounded-full bg-[#EA580C] roof-bar-4" />
            <span className="w-1 rounded-full bg-[#FACC15] roof-bar-5" />
          </div>

          <span className="text-xs font-bold tracking-[0.25em] text-[#e11d48] uppercase">
            {content.subheadline || "SONIC IMMERSION & ELEVATED ARTISTRY"}
          </span>
        </motion.div>

        {/* Primary Headline in Crisp Deep Black or White */}
        <motion.h1
          initial={{ opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className={`font-heading font-extrabold text-4xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tight leading-[1.04] uppercase max-w-4xl drop-shadow-sm transition-colors ${
            isDark ? "text-white" : "text-[#09090B]"
          }`}
        >
          {content.headline}
        </motion.h1>

        {/* Intro Narrative */}
        <motion.p
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className={`mt-7 text-base sm:text-lg md:text-xl max-w-2xl font-light leading-relaxed transition-colors ${
            isDark ? "text-zinc-600" : "text-black"
          }`}
        >
          {content.introText}
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10 flex flex-col sm:flex-row items-center gap-5 w-full sm:w-auto"
        >
          <a
            href="#artists-section"
            className="w-full sm:w-auto group relative inline-flex items-center justify-center space-x-3 px-8 py-4 rounded-full bg-gradient-to-r from-[#e11d48] via-[#ea580c] to-[#f59e0b] hover:from-[#be123c] hover:via-[#c2410c] hover:to-[#d97706] text-white font-extrabold text-xs sm:text-sm tracking-wider uppercase shadow-xl shadow-[#e11d48]/25 hover:shadow-[#ea580c]/30 hover:scale-105 transition-all duration-300 cursor-pointer"
            id="hero-cta-primary"
          >
            <span>{content.ctaPrimaryText || "Explore Roster"}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </a>

          {youtubeUrl && (
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`w-full sm:w-auto group inline-flex items-center justify-center space-x-3 px-8 py-4 rounded-full glass-frosted border hover:border-[#e11d48] font-bold text-xs sm:text-sm tracking-wider uppercase transition-all duration-300 cursor-pointer shadow-sm ${
                isDark
                  ? "border-white/10 text-zinc-200 hover:text-[#e11d48] hover:bg-white/[0.04]"
                  : "border-black/10 text-zinc-800 hover:text-[#e11d48] hover:bg-rose-50/50"
              }`}
              id="hero-cta-youtube"
            >
              <div className="w-5 h-5 rounded-full bg-rose-100 text-[#e11d48] flex items-center justify-center">
                <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
              </div>
              <span>{content.ctaSecondaryText || "Watch on YouTube"}</span>
            </a>
          )}
        </motion.div>
      </div>

      {/* Bottom-Right Popping Scroll Down Indicator */}
      <motion.div
        initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.8 }}
        animate={{
          opacity: showScrollIndicator ? 1 : 0,
          scale: showScrollIndicator ? 1 : 0.85,
        }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-40 flex flex-col items-center gap-2 ${
          showScrollIndicator ? "pointer-events-auto" : "pointer-events-none"
        }`}
        aria-hidden={!showScrollIndicator}
      >
        <span
          className={`hidden sm:inline-block px-2.5 py-1 rounded-full text-[10px] font-bold tracking-[0.22em] uppercase glass-frosted border shadow-sm select-none ${
            isDark
              ? "border-white/10 text-zinc-200"
              : "border-black/10 text-zinc-700"
          }`}
        >
          Scroll
        </span>
        <motion.button
          type="button"
          id="hero-scroll-indicator"
          onClick={handleScrollDown}
          tabIndex={showScrollIndicator ? 0 : -1}
          aria-label="Scroll down to explore"
          animate={
            shouldReduceMotion || !showScrollIndicator
              ? undefined
              : { y: [0, 8, 0], scale: [1, 1.08, 1] }
          }
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          whileHover={shouldReduceMotion ? undefined : { scale: 1.12 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
          className="relative group w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-[#e11d48] via-[#ea580c] to-[#f59e0b] text-white border border-white/40 shadow-xl shadow-[#e11d48]/35 flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e11d48] focus-visible:ring-offset-2"
        >
          {!shouldReduceMotion && showScrollIndicator && (
            <motion.span
              aria-hidden="true"
              className="absolute inset-0 rounded-full border-2 border-[#e11d48] pointer-events-none"
              animate={{ scale: [1, 1.55], opacity: [0.65, 0] }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeOut",
              }}
            />
          )}
          <ArrowDown className="relative z-10 w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5] group-hover:translate-y-0.5 transition-transform" />
        </motion.button>
      </motion.div>
    </section>
  );
}
