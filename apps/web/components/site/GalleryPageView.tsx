"use client";

import React from "react";
import Link from "next/link";
import { GalleryCategory, GalleryItem } from "@music-label/shared";
import GalleryView from "@/components/site/GalleryView";
import { MotionReveal } from "@/components/animations/MotionReveal";
import { ArrowRight } from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";

interface GalleryPageViewProps {
  categories: GalleryCategory[];
  items: GalleryItem[];
}

export default function GalleryPageView({ categories, items }: GalleryPageViewProps) {
  const { isDark } = useTheme();

  return (
    <div
      className={`flex flex-col w-full pb-14 sm:pb-24 transition-colors duration-300 ${
        isDark ? "bg-[#08080A] text-[#F4F4F6]" : "bg-[#FAFAFC] text-[#09090B]"
      }`}
    >
      {/* Minimal Editorial Header */}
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
                  <span>One Roof Gallery</span>
                </div>

                <h1
                  className={`font-heading font-extrabold text-4xl sm:text-5xl lg:text-6xl uppercase tracking-tight leading-[1.06] ${
                    isDark ? "text-white" : "text-[#09090B]"
                  }`}
                >
                  Behind the Scenes
                </h1>

                <p
                  className={`mt-4 text-sm sm:text-base font-light leading-relaxed max-w-xl ${
                    isDark ? "text-zinc-300" : "text-[#09090B]"
                  }`}
                >
                  Moments from our film shoots, studio sessions, launches and
                  artwork. Tap any photo to view it full screen.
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
                  {items.length}
                </span>{" "}
                {items.length === 1 ? "Photo" : "Photos"}
              </div>
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* Clean Gallery Grid & Lightbox */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 w-full pt-2">
        <GalleryView categories={categories} items={items} />
      </section>

      {/* Minimal Press CTA Strip */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 w-full mt-12 sm:mt-20">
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
              Photos for Press &amp; Partners
            </h3>
            <p
              className={`mt-2 text-sm sm:text-base font-light leading-relaxed ${
                isDark ? "text-zinc-300" : "text-[#09090B]"
              }`}
            >
              Need high-resolution photos, posters or logos for an article or
              promotion? Write to us and we&apos;ll send them over, usually
              within a day.
            </p>
          </div>

          <Link
            href="/contact"
            className="group shrink-0 inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#e11d48] hover:bg-[#be123c] text-white font-bold text-xs sm:text-sm tracking-wider uppercase shadow-lg shadow-[#e11d48]/20 transition-all duration-300 hover:scale-[1.02]"
          >
            <span>Request Photos</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
