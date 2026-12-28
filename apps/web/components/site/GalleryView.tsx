"use client";

import React, { useState, useMemo } from "react";
import Lightbox from "yet-another-react-lightbox";
import { GalleryCategory, GalleryItem } from "@music-label/shared";
import { Maximize2, ImageOff } from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";
import { SmartImage } from "@/components/ui/SmartImage";

interface GalleryViewProps {
  categories: GalleryCategory[];
  items: GalleryItem[];
}

export default function GalleryView({ categories, items }: GalleryViewProps) {
  const { isDark } = useTheme();
  const [activeCategoryId, setActiveCategoryId] = useState<string>("all");
  const [lightboxIndex, setLightboxIndex] = useState<number>(-1);

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const cat of categories) {
      map.set(cat.id, cat.name);
    }
    return map;
  }, [categories]);

  // Match category by id (fixing previous slug vs id mismatch)
  const filteredItems = useMemo(() => {
    if (activeCategoryId === "all" || activeCategoryId === "cat-all") {
      return items;
    }
    return items.filter((item) => item.categoryId === activeCategoryId);
  }, [items, activeCategoryId]);

  const slides = useMemo(
    () =>
      filteredItems.map((item) => ({
        src: item.media.url,
        alt: item.media.alt || item.title,
        title: item.title,
      })),
    [filteredItems]
  );

  return (
    <div className="w-full">
      {/* Minimal Category Filter Bar */}
      {categories.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 mb-6 sm:mb-10">
          {categories.map((cat) => {
            const isAll = cat.slug === "all" || cat.id === "cat-all";
            const isSelected = isAll
              ? activeCategoryId === "all" || activeCategoryId === "cat-all"
              : activeCategoryId === cat.id;

            return (
              <button
                key={cat.id}
                type="button"
                id={`gallery-filter-${cat.slug}`}
                onClick={() => {
                  setActiveCategoryId(isAll ? "all" : cat.id);
                  setLightboxIndex(-1);
                }}
                className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#e11d48] text-white shadow-sm shadow-[#e11d48]/25"
                    : isDark
                    ? "border border-white/10 text-zinc-300 hover:text-white hover:border-white/25"
                    : "border border-black/10 bg-white text-zinc-900 hover:text-[#09090B] hover:border-black/25"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      )}

      {/* Clean Responsive Photo Grid */}
      {filteredItems.length === 0 ? (
        <div className="py-24 text-center flex flex-col items-center justify-center">
          <ImageOff
            className={`w-10 h-10 mb-3 stroke-[1.5] ${
              isDark ? "text-zinc-500" : "text-zinc-400"
            }`}
          />
          <p
            className={`font-semibold text-base mb-1 ${
              isDark ? "text-white" : "text-[#09090B]"
            }`}
          >
            No photos in this category yet
          </p>
          <button
            type="button"
            onClick={() => setActiveCategoryId("all")}
            className="mt-4 px-5 py-2.5 rounded-full bg-[#e11d48] hover:bg-[#be123c] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            Show All Photos
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-6 sm:gap-y-9">
          {filteredItems.map((item, index) => {
            const categoryLabel = categoryMap.get(item.categoryId);
            return (
              <figure
                key={item.id}
                onClick={() => setLightboxIndex(index)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setLightboxIndex(index);
                  }
                }}
                role="button"
                tabIndex={0}
                className="group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e11d48] rounded-2xl"
              >
                <div
                  className={`relative aspect-[4/3] w-full rounded-2xl overflow-hidden border bg-black ${
                    isDark ? "border-white/10" : "border-black/[0.08]"
                  }`}
                >
                  <SmartImage
                    src={item.media.url}
                    alt={item.media.alt || item.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors duration-300"
                  />
                  <span className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/60 backdrop-blur-md text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <Maximize2 className="w-4 h-4" />
                  </span>
                </div>

                <figcaption className="pt-3 font-readable">
                  {categoryLabel && (
                    <span
                      className={`block text-[11px] font-bold uppercase tracking-[0.18em] ${
                        isDark ? "text-zinc-400" : "text-zinc-800"
                      }`}
                    >
                      {categoryLabel}
                    </span>
                  )}
                  <h3
                    className={`mt-1 text-[15px] font-semibold leading-snug line-clamp-2 transition-colors group-hover:text-[#e11d48] ${
                      isDark ? "text-white" : "text-[#09090B]"
                    }`}
                  >
                    {item.title}
                  </h3>
                </figcaption>
              </figure>
            );
          })}
        </div>
      )}

      {/* Full-Screen Lightbox */}
      <Lightbox
        open={lightboxIndex >= 0}
        index={lightboxIndex}
        close={() => setLightboxIndex(-1)}
        slides={slides}
      />
    </div>
  );
}
