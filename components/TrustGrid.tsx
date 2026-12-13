import { LoomIcon, ReverseIcon, TruckIcon, VideoCallIcon } from "@/components/Icons";
import { en } from "@/content/en";

const ICONS = [LoomIcon, VideoCallIcon, ReverseIcon, TruckIcon];

/** Four reasons to buy here, each a thin zari icon over a serif caption and one muted line. */
export function TrustGrid({ small = false, headingId }: { small?: boolean; headingId?: string }) {
  return (
    <ul aria-labelledby={headingId} className={`reveal grid grid-cols-2 gap-x-4 md:grid-cols-4 md:gap-x-8 ${small ? "gap-y-6" : "gap-y-10"}`}>
      {en.home.trust.map((item, i) => {
        const Icon = ICONS[i];
        return (
          <li key={item.title} className="flex flex-col items-center text-center">
            <Icon size={small ? 36 : 48} className="text-zari" />
            <p className={`mt-3 font-serif font-medium leading-tight text-heading ${small ? "text-[17px]" : "text-[19px] md:text-[21px]"}`}>{item.title}</p>
            <p className="mt-1 text-[0.875rem] leading-snug text-muted">{item.text}</p>
          </li>
        );
      })}
    </ul>
  );
}

/** Italic eyebrow and a serif section heading, centred. */
export function SectionHeading({
  id,
  eyebrow,
  title,
  className = "",
  light = false,
  eyebrowClass,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  className?: string;
  light?: boolean;
  eyebrowClass?: string;
}) {
  return (
    <div className={`reveal page-x text-center ${className}`}>
      {eyebrow && <p className={`eyebrow ${eyebrowClass ?? (light ? "text-on-dark/85" : "text-heading")}`}>{eyebrow}</p>}
      <h2 id={id} className={`section-title ${eyebrow ? "mt-1" : ""} ${light ? "text-on-dark" : ""}`}>
        {title}
      </h2>
    </div>
  );
}
