import React, { Suspense } from "react";
import { connection } from "next/server";
import MusicClient from "@/components/site/MusicClient";
import { getMusicItems } from "@/lib/supabase/service";

export const metadata = {
  title: "Tamil Songs: Devotional & Independent – One Roof",
  description:
    "Devotional, motivational and independent Tamil songs, on Spotify, JioSaavn, YouTube Music and more.",
};

function MusicPageSkeleton() {
  return (
    <div className="min-h-screen pt-32 pb-24 px-6 lg:px-12 max-w-7xl mx-auto space-y-10 animate-pulse">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[var(--subtle-border)]">
        <div className="space-y-4 max-w-xl w-full">
          <div className="w-32 h-3 bg-zinc-300/60 rounded-full" />
          <div className="w-72 max-w-full h-12 bg-zinc-300/60 rounded-xl" />
          <div className="w-96 max-w-full h-4 bg-zinc-300/40 rounded-md" />
        </div>
        <div className="w-32 h-4 bg-zinc-300/40 rounded-md" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 h-[520px] rounded-3xl bg-zinc-300/40 border border-[var(--subtle-border)]" />
        <div className="lg:col-span-7 space-y-4">
          <div className="h-10 bg-zinc-300/40 rounded-xl" />
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-16 bg-zinc-300/30 rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

async function MusicDataFetcher() {
  await connection();
  const tracks = await getMusicItems();
  return <MusicClient tracks={tracks} />;
}

export default function MusicPage() {
  return (
    <Suspense fallback={<MusicPageSkeleton />}>
      <MusicDataFetcher />
    </Suspense>
  );
}
