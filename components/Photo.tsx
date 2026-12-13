"use client";

import Image from "next/image";
import { useState } from "react";
import { Placeholder } from "@/components/Placeholder";

const RADIUS = { none: "", sm: "rounded-[8px]", card: "rounded-[var(--radius-card)]", tile: "rounded-[var(--radius-tile)]" };

/**
 * A photo with its box reserved (4:5 unless told otherwise), so nothing jumps while it loads.
 * If the file is missing or fails to load, the placeholder shows instead of a broken image.
 */
export function Photo({
  src,
  alt,
  sizes,
  eager = false,
  className = "",
  imgClassName = "",
  fallbackLabel,
  quality = 60,
  ratio = "aspect-[4/5]",
  rounded = "card",
  altSrc,
}: {
  src?: string;
  alt: string;
  sizes: string;
  /** Only the page's main photo loads eagerly. */
  eager?: boolean;
  className?: string;
  imgClassName?: string;
  /** Words in the placeholder when there is no photo. Defaults to "Sample photo". */
  fallbackLabel?: string;
  /** AVIF/WebP quality; must be listed in images.qualities in next.config.ts. */
  quality?: 50 | 60;
  /** Tailwind aspect class for the reserved box, or "" when the parent sizes it. */
  ratio?: string;
  rounded?: keyof typeof RADIUS;
  /** A second photo that fades in on hover (desktop cards). */
  altSrc?: string;
}) {
  const [failed, setFailed] = useState(false);
  const radius = RADIUS[rounded];
  // The placeholder keeps full contrast: a dimmed "Sample photo" label would fail WCAG AA.
  if (!src || failed) return <Placeholder label={fallbackLabel} ratio={ratio} className={`${radius} ${className}`} />;
  return (
    <div className={`relative w-full overflow-hidden bg-sand/50 ${ratio || "h-full"} ${radius} ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        quality={quality}
        loading={eager ? "eager" : "lazy"}
        preload={eager}
        fetchPriority={eager ? "high" : "auto"}
        className={`object-cover ${imgClassName}`}
        data-fade={eager ? undefined : ""}
        onLoad={eager ? undefined : (e) => (e.currentTarget.dataset.loaded = "")}
        onError={() => setFailed(true)}
      />
      {altSrc && (
        <Image
          src={altSrc}
          alt=""
          fill
          sizes={sizes}
          quality={quality}
          loading="lazy"
          className="card-alt hidden object-cover [@media(hover:hover)_and_(pointer:fine)]:block"
        />
      )}
    </div>
  );
}
