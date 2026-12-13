import { en } from "@/content/en";

/** One calm line on a thin peacock bar. No offers, no timers, not sticky. */
export function AnnouncementBar() {
  return (
    <p className="flex min-h-8 items-center justify-center bg-peacock px-3 py-1 text-center text-[0.75rem] font-medium uppercase leading-snug tracking-[0.08em] text-on-dark min-[400px]:tracking-[0.12em]">
      <span className="min-[400px]:hidden">{en.announcementShort}</span>
      <span className="hidden min-[400px]:inline">{en.announcement}</span>
    </p>
  );
}
