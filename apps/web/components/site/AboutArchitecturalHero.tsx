"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowDown } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { MotionReveal } from "@/components/animations/MotionReveal";
import { useTheme } from "@/components/theme/ThemeProvider";

interface AboutArchitecturalHeroProps {
  imageUrl?: string;
}

const keyFacts = [
  { label: "Based In", value: "Tamil Nadu, India" },
  { label: "Focus", value: "Movies · Music · Copyright" },
  { label: "Audience", value: "Tamil Listeners Worldwide" },
  { label: "Founded", value: "2025" },
];

export default function AboutArchitecturalHero({
  imageUrl = "/images/studio-chennai.jpg",
}: AboutArchitecturalHeroProps) {
  const { isDark } = useTheme();
  const shouldReduceMotion = useReducedMotion();

  const handleScrollToStory = () => {
    const target = document.getElementById("our-story");
    if (target) {
      target.scrollIntoView({
        behavior: shouldReduceMotion ? "auto" : "smooth",
        block: "start",
      });
    }
  };

  return (
    <section
      className={`relative w-full pt-24 pb-10 sm:pt-36 sm:pb-20 px-6 lg:px-12 overflow-hidden transition-colors duration-300 ${
        isDark ? "bg-[#08080A]" : "bg-[#FAFAFC]"
      }`}
    >
      {/* Subtle One Roof Spectrum Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[900px] h-[420px] rounded-full blur-[140px] opacity-[0.14]"
        style={{
          background:
            "linear-gradient(90deg, #1E3A8A 0%, #6B21A8 35%, #E11D48 70%, #EA580C 100%)",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Main Editorial Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center">
          {/* Left: Clean Editorial Intro */}
          <div className="lg:col-span-7">
            <MotionReveal direction="up" duration={0.6}>
              <div
                className={`inline-flex items-center space-x-3 mb-6 text-xs font-bold tracking-[0.22em] uppercase ${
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
                <span>About One Roof Entertainment</span>
              </div>

              <h1
                className={`font-heading font-extrabold text-4xl sm:text-5xl lg:text-6xl uppercase tracking-tight leading-[1.06] ${
                  isDark ? "text-white" : "text-[#09090B]"
                }`}
              >
                Everything a Tamil Artist Needs, Under One Roof
              </h1>

              <p
                className={`mt-6 text-base sm:text-lg font-light leading-relaxed max-w-xl ${
                  isDark ? "text-zinc-300" : "text-[#09090B]"
                }`}
              >
                We release Tamil movies and comedy on our own YouTube channel,
                and help singers, composers and filmmakers distribute, protect
                and grow their work with one dedicated team.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Link
                  href="/contact"
                  className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#e11d48] hover:bg-[#be123c] text-white font-bold text-xs sm:text-sm tracking-wider uppercase shadow-lg shadow-[#e11d48]/20 transition-all duration-300 hover:scale-[1.02]"
                >
                  <span>Work With Us</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </Link>

                <button
                  type="button"
                  onClick={handleScrollToStory}
                  className={`group inline-flex items-center gap-2 px-6 py-3.5 rounded-full border font-bold text-xs sm:text-sm tracking-wider uppercase transition-all duration-300 cursor-pointer ${
                    isDark
                      ? "border-white/15 text-zinc-200 hover:border-white/35 hover:bg-white/[0.04]"
                      : "border-black/15 text-zinc-800 hover:border-black/35 hover:bg-black/[0.03]"
                  }`}
                >
                  <span>Our Story</span>
                  <ArrowDown className="w-4 h-4 transition-transform group-hover:translate-y-0.5" />
                </button>
              </div>
            </MotionReveal>
          </div>

          {/* Right: Single Refined Studio Visual */}
          <div className="lg:col-span-5">
            <MotionReveal direction="left" duration={0.7} delay={0.1}>
              <div
                className={`relative aspect-[4/3] lg:aspect-[4/5] rounded-3xl overflow-hidden border shadow-2xl ${
                  isDark
                    ? "border-white/10 bg-[#121217] shadow-black/50"
                    : "border-black/[0.08] bg-white shadow-black/10"
                }`}
              >
                <img
                  src={imageUrl}
                  alt="One Roof Entertainment recording studio"
                  className="w-full h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"
                />
                <div className="absolute bottom-0 inset-x-0 p-6 sm:p-7 flex items-end justify-between gap-4">
                  <div>
                    <span className="block text-[10px] font-bold tracking-[0.25em] uppercase text-white/75">
                      One Team · Start to Finish
                    </span>
                    <span className="mt-1 block text-sm sm:text-base font-bold tracking-wider uppercase text-white">
                      Release · Protect · Promote
                    </span>
                  </div>
                  <span
                    aria-hidden="true"
                    className="h-10 w-1 rounded-full shrink-0"
                    style={{
                      background:
                        "linear-gradient(180deg, #1E3A8A 0%, #6B21A8 35%, #E11D48 70%, #EA580C 100%)",
                    }}
                  />
                </div>
              </div>
            </MotionReveal>
          </div>
        </div>

        {/* Minimal Key Facts Strip */}
        <MotionReveal direction="up" delay={0.2} duration={0.6}>
          <div
            className={`mt-10 sm:mt-16 pt-8 border-t grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 ${
              isDark ? "border-white/10" : "border-black/[0.08]"
            }`}
          >
            {keyFacts.map((item) => (
              <div key={item.label}>
                <span
                  className={`block text-[11px] font-bold tracking-[0.2em] uppercase ${
                    isDark ? "text-zinc-400" : "text-zinc-800"
                  }`}
                >
                  {item.label}
                </span>
                <span
                  className={`mt-1.5 block text-sm sm:text-base font-semibold ${
                    isDark ? "text-white" : "text-[#09090B]"
                  }`}
                >
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}
