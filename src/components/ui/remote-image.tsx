"use client";

import Image from "next/image";
import { useState } from "react";

interface Props {
  src?: string | null;
  alt: string;
  /** Rendered width and height in pixels. */
  size: number;
  className?: string;
  /** Shown when there is no image or it fails to load. */
  fallback?: React.ReactNode;
}

/**
 * An image from a URL a user typed. It skips the Next.js optimizer, which throws
 * for hosts missing from next.config.ts, and falls back when the link is broken.
 */
export default function RemoteImage({ src, alt, size, className, fallback = null }: Props) {
  // Keep the URL that failed, not a boolean, so a new URL gets a fresh try.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || src === failedSrc) return fallback;

  return (
    <Image
      src={src}
      alt={alt}
      width={size}
      height={size}
      unoptimized
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={className}
    />
  );
}
