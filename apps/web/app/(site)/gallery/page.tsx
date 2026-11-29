import React, { Suspense } from "react";
import GalleryPageView from "@/components/site/GalleryPageView";
import { getGalleryCategories, getGalleryItems } from "@/lib/supabase/service";

export const metadata = {
  title: "Behind the Scenes – One Roof Entertainment",
  description:
    "Photos from our shoots, recording sessions, launches and poster designs.",
};

async function GalleryDataFetcher() {
  const [categories, items] = await Promise.all([
    getGalleryCategories(),
    getGalleryItems(),
  ]);

  return <GalleryPageView categories={categories} items={items} />;
}

export default function GalleryPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--background)] animate-pulse" />}>
      <GalleryDataFetcher />
    </Suspense>
  );
}

