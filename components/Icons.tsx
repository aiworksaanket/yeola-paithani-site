/** Line icons drawn for this site: one thin stroke (1.5 px, 1.25 for the larger zari icons), 24 px grid, currentColor. */
import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Svg({ size = 24, children, strokeWidth = 1.5, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

export function HeartIcon({ filled, ...p }: IconProps & { filled?: boolean }) {
  return (
    <Svg {...p}>
      <path
        d="M12 20.25s-7.5-4.6-7.5-10.1A4.15 4.15 0 0 1 8.65 6c1.4 0 2.6.7 3.35 1.85C12.75 6.7 13.95 6 15.35 6a4.15 4.15 0 0 1 4.15 4.15c0 5.5-7.5 10.1-7.5 10.1Z"
        fill={filled ? "currentColor" : "none"}
      />
    </Svg>
  );
}

export function HomeIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M4 10.5 12 4l8 6.5V20h-5.25v-5.5h-5.5V20H4z" />
    </Svg>
  );
}

/** A folded saree: the collection. */
export function CollectionIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <rect x="4.5" y="4" width="15" height="16" />
      <path d="M4.5 8h15M4.5 16h15" />
    </Svg>
  );
}

export function SearchIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <circle cx="10.75" cy="10.75" r="6" />
      <path d="m15.25 15.25 4.5 4.5" />
    </Svg>
  );
}

export function ChatIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M4.5 19.5 5.6 16A7.5 7.5 0 1 1 8 18.4z" />
    </Svg>
  );
}

export function VideoIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <rect x="3.5" y="6.5" width="12" height="11" />
      <path d="m15.5 10.5 5-3v9l-5-3" />
    </Svg>
  );
}

export function PhoneIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M6.5 4h3l1.5 4-2 1.25a10 10 0 0 0 5.75 5.75L16 13l4 1.5v3A2.5 2.5 0 0 1 17.5 20 13.5 13.5 0 0 1 4 6.5 2.5 2.5 0 0 1 6.5 4Z" />
    </Svg>
  );
}

export function ArrowLeftIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M19 12H5m6-6-6 6 6 6" />
    </Svg>
  );
}

export function ArrowRightIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M5 12h14m-6-6 6 6-6 6" />
    </Svg>
  );
}

export function PlusIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M12 5v14M5 12h14" />
    </Svg>
  );
}

export function CloseIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="m6 6 12 12M18 6 6 18" />
    </Svg>
  );
}

export function OneColIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <rect x="6.5" y="4" width="11" height="16" />
    </Svg>
  );
}

export function TwoColIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <rect x="4" y="5" width="7" height="14" />
      <rect x="13" y="5" width="7" height="14" />
    </Svg>
  );
}

export function PlayIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M8 5.5v13l10.5-6.5z" />
    </Svg>
  );
}

export function PauseIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M9 6v12M15 6v12" />
    </Svg>
  );
}

export function ChevronUpIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="m6 15 6-6 6 6" />
    </Svg>
  );
}

export function ChevronDownIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="m6 9 6 6 6-6" />
    </Svg>
  );
}

export function ChevronIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="m6 9 6 6 6-6" />
    </Svg>
  );
}

export function ChevronLeftIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="m15 6-6 6 6 6" />
    </Svg>
  );
}

export function ChevronRightIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="m9 6 6 6-6 6" />
    </Svg>
  );
}

export function MenuIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M4 7h16M4 12h16M4 17h10" />
    </Svg>
  );
}

export function SlidersIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M4 7h9m4 0h3M4 17h3m4 0h9" />
      <circle cx="15" cy="7" r="2" />
      <circle cx="9" cy="17" r="2" />
    </Svg>
  );
}

export function CheckIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </Svg>
  );
}

export function MinusIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M5 12h14" />
    </Svg>
  );
}

export function ZoomIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <circle cx="10.75" cy="10.75" r="6" />
      <path d="m15.25 15.25 4.5 4.5M10.75 8.25v5M8.25 10.75h5" />
    </Svg>
  );
}

/** A speech bubble with a handset: stands for WhatsApp without using its logo or colour. */
export function WhatsAppIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <path d="M4.25 19.75 5.4 16.1A8 8 0 1 1 8.1 18.6z" />
      <path d="M9.4 8.6c.3-.3.8-.3 1 .1l.6 1.2c.1.3 0 .6-.2.8l-.4.4a5 5 0 0 0 2.6 2.6l.4-.4c.2-.2.5-.3.8-.2l1.2.6c.4.2.4.7.1 1-.6.7-1.5 1-2.4.7a7.2 7.2 0 0 1-4.4-4.4c-.3-.9 0-1.8.7-2.4Z" />
    </Svg>
  );
}

export function InstagramIcon(p: IconProps) {
  return (
    <Svg {...p}>
      <rect x="4" y="4" width="16" height="16" rx="4.5" />
      <circle cx="12" cy="12" r="3.75" />
      <circle cx="17" cy="7" r="0.6" fill="currentColor" stroke="none" />
    </Svg>
  );
}

/* Trust and care icons, drawn for the zari line style. */

/** A shuttle passing through warp threads: handwoven. */
export function LoomIcon(p: IconProps) {
  return (
    <Svg strokeWidth={1.25} {...p}>
      <path d="M6 3.5v17M10 3.5v17M14 3.5v17M18 3.5v17" />
      <path d="M3 12c2-2.2 4-2.2 6 0s4 2.2 6 0 4-2.2 6 0" />
    </Svg>
  );
}

/** Two arrows turning the cloth over: the reverse-of-motif check. */
export function ReverseIcon(p: IconProps) {
  return (
    <Svg strokeWidth={1.25} {...p}>
      <rect x="7" y="7" width="10" height="10" rx="1" />
      <path d="M4 10a8 8 0 0 1 12.5-5.2M16.5 2.75v2.25h-2.25M20 14a8 8 0 0 1-12.5 5.2M7.5 21.25V19h2.25" />
    </Svg>
  );
}

export function TruckIcon(p: IconProps) {
  return (
    <Svg strokeWidth={1.25} {...p}>
      <path d="M3 6.5h11v9.5H3zM14 9.5h3.75L21 13v3h-7" />
      <circle cx="7" cy="17.5" r="1.75" />
      <circle cx="17.5" cy="17.5" r="1.75" />
    </Svg>
  );
}

export function VideoCallIcon(p: IconProps) {
  return (
    <Svg strokeWidth={1.25} {...p}>
      <rect x="3" y="6.5" width="12.5" height="11" rx="1.5" />
      <path d="m15.5 10.5 5.5-3v9l-5.5-3" />
      <circle cx="9.25" cy="10.5" r="1.75" />
      <path d="M6.25 15.25c.6-1.4 1.7-2 3-2s2.4.6 3 2" />
    </Svg>
  );
}

/** A hanger: dry clean only. */
export function HangerIcon(p: IconProps) {
  return (
    <Svg strokeWidth={1.25} {...p}>
      <path d="M12 8.5V8a2 2 0 1 0-2-2M12 8.5 3.5 15.5a1 1 0 0 0 .65 1.75h15.7a1 1 0 0 0 .65-1.75Z" />
    </Svg>
  );
}

/** A folded cloth in a wrap: store in muslin. */
export function FoldIcon(p: IconProps) {
  return (
    <Svg strokeWidth={1.25} {...p}>
      <path d="M4 8.5h16v9H4zM4 12h16M8 8.5c0-2 1.8-3.5 4-3.5s4 1.5 4 3.5" />
    </Svg>
  );
}

/** Turning arrows: refold every few months. */
export function RefoldIcon(p: IconProps) {
  return (
    <Svg strokeWidth={1.25} {...p}>
      <path d="M19.5 12a7.5 7.5 0 0 1-13 5.1M4.5 12a7.5 7.5 0 0 1 13-5.1" />
      <path d="M17.5 3.75v3.25h-3.25M6.5 20.25V17h3.25" />
    </Svg>
  );
}

/** A perfume bottle, crossed out. */
export function NoPerfumeIcon(p: IconProps) {
  return (
    <Svg strokeWidth={1.25} {...p}>
      <rect x="7" y="9" width="10" height="11" rx="2" />
      <path d="M10 9V6.5h4V9M12 6.5V4.5h3" />
      <path d="m4 4 16 16" />
    </Svg>
  );
}

/** The small zari diamond used before the wordmark and between marquee phrases. */
export function Diamond({ size = 6, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 10 10" aria-hidden="true" focusable="false" className={className}>
      <path d="M5 0 10 5 5 10 0 5z" fill="currentColor" />
    </svg>
  );
}

/** A small four-petal flower inside a diamond, drawn for the marquee: our own woven mark. */
export function MotifMark({ size = 18, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true" focusable="false" className={className}>
      <path d="M10 1.2 18.8 10 10 18.8 1.2 10Z" fill="none" stroke="currentColor" strokeWidth="1.1" />
      <path
        d="M10 5.2c1.5 1.3 1.5 2.9 0 4.3-1.5-1.4-1.5-3 0-4.3Zm0 9.6c1.5-1.3 1.5-2.9 0-4.3-1.5 1.4-1.5 3 0 4.3ZM5.2 10c1.3-1.5 2.9-1.5 4.3 0-1.4 1.5-3 1.5-4.3 0Zm9.6 0c-1.3-1.5-2.9-1.5-4.3 0 1.4 1.5 3 1.5 4.3 0Z"
        fill="currentColor"
      />
    </svg>
  );
}
