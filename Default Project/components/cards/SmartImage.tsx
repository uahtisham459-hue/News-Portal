"use client";

import { useState } from "react";
import type { Category } from "@/lib/feeds";

interface SmartImageProps {
  src: string | null;
  alt: string;
  category: Category;
  label: string;
  className?: string;
  eager?: boolean;
}

function monogram(label: string): string {
  const cleaned = label
    .replace(/\b(the|news|sport|sports|business|economy)\b/gi, " ")
    .trim();
  const words = (cleaned || label).split(/\s+/).filter(Boolean);
  if (words.length === 0) return "PW";
  if (words.length === 1) {
    const word = words[0];
    return (word.length <= 4 ? word : word.slice(0, 2)).toUpperCase();
  }
  return words
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

/**
 * Displays a feed image over a branded gradient fallback. If the image is
 * missing or fails to load, the fallback stays visible — no broken icons.
 */
export default function SmartImage({
  src,
  alt,
  category,
  label,
  className = "",
  eager = false,
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src) && !failed;

  return (
    <div className={`thumb ${className}`} data-cat={category}>
      <div
        className="thumb__fallback"
        role={!showImage && alt ? "img" : undefined}
        aria-label={!showImage && alt ? alt : undefined}
        aria-hidden={alt ? undefined : true}
      >
        <span className="thumb__monogram">{monogram(label)}</span>
        <span className="thumb__label">{label}</span>
      </div>
      {showImage ? (
        <img
          src={src as string}
          alt={alt}
          className="thumb__img"
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : null}
    </div>
  );
}
