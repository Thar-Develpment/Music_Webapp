"use client";

import React, { useState } from "react";
import Image, { ImageProps } from "next/image";

const OPTIMIZED_HOSTNAMES = new Set([
  "i.ytimg.com",
  "img.youtube.com",
  "images.unsplash.com",
]);

function canOptimizeSrc(src: string): boolean {
  if (!src) return false;
  if (src.startsWith("/")) return true;
  try {
    const parsed = new URL(src);
    if (parsed.protocol !== "https:") return false;
    return (
      OPTIMIZED_HOSTNAMES.has(parsed.hostname) ||
      parsed.hostname.endsWith(".supabase.co")
    );
  } catch {
    return false;
  }
}

export interface SmartImageProps extends Omit<ImageProps, "src" | "onError"> {
  src: string;
  fallbackSrc?: string;
}

/**
 * Wrapper around `next/image` that optimizes local and configured remote hosts,
 * safely falls back to `unoptimized` for arbitrary third-party URLs, and supports `fallbackSrc`.
 */
export function SmartImage({
  src,
  fallbackSrc,
  alt,
  unoptimized,
  ...rest
}: SmartImageProps) {
  const [overrideSrc, setOverrideSrc] = useState<string | null>(null);
  const [prevPropSrc, setPrevPropSrc] = useState(src);

  if (src !== prevPropSrc) {
    setPrevPropSrc(src);
    setOverrideSrc(null);
  }

  const activeSrc = overrideSrc ?? (src || fallbackSrc || "/logo-icon.png");
  const shouldBypassOptimizer = unoptimized ?? !canOptimizeSrc(activeSrc);

  return (
    <Image
      {...rest}
      src={activeSrc}
      alt={alt}
      unoptimized={shouldBypassOptimizer}
      onError={() => {
        if (fallbackSrc && activeSrc !== fallbackSrc) {
          setOverrideSrc(fallbackSrc);
        }
      }}
    />
  );
}
