import { en } from "@/content/en";

/**
 * Stand-in for a photo that doesn't exist yet: a sand block, a thin zari hairline inset,
 * and small ink text. Never a stock photo.
 */
export function Placeholder({
  label = en.photo.placeholder,
  className = "",
  ratio = "aspect-[4/5]",
}: {
  label?: string;
  className?: string;
  /** Tailwind aspect class, or "" when the parent already reserves the box. */
  ratio?: string;
}) {
  return (
    <div role="img" aria-label={label} className={`@container relative w-full overflow-hidden bg-sand/60 ${ratio || "h-full"} ${className}`}>
      <div className="absolute inset-3 rounded-[inherit] border border-zari/60 sm:inset-4" aria-hidden="true" />
      <span
        className="absolute inset-x-6 bottom-6 hidden text-center text-[0.8125rem] leading-snug tracking-[0.06em] text-ink @[9rem]:block"
        aria-hidden="true"
      >
        {label}
      </span>
    </div>
  );
}
