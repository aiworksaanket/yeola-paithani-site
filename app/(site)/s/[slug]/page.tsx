import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AccordionList } from "@/components/Accordion";
import { Gallery } from "@/components/Gallery";
import { FoldIcon, HangerIcon, LoomIcon, NoPerfumeIcon, RefoldIcon, ReverseIcon, VideoCallIcon, VideoIcon } from "@/components/Icons";
import { StatusLabel } from "@/components/Labels";
import { Placeholder } from "@/components/Placeholder";
import { RowArrows } from "@/components/RowArrows";
import { SareeActions } from "@/components/SareeActions";
import { SareeRow } from "@/components/SareeGrid";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { en } from "@/content/en";
import { getShop } from "@/lib/shop";
import { getSaree, getSarees } from "@/lib/catalog";
import { sortForDisplay } from "@/lib/filters";
import { displayPrice } from "@/lib/format";
import { toCard } from "@/lib/types";

const t = en.saree;
const CARE_ICONS = [HangerIcon, FoldIcon, RefoldIcon, NoPerfumeIcon];

// A saree added from /admin has no page built ahead; this lets its page render on first visit.
export const instant = false;

export async function generateStaticParams() {
  const sarees = await getSarees();
  // Next needs at least one address, even for a shop with no sarees yet; "none" shows the not-found page.
  return sarees.length ? sarees.map((s) => ({ slug: s.slug })) : [{ slug: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/s/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const saree = await getSaree(slug);
  if (!saree) return { title: t.notFound };
  return {
    title: `${saree.name} (${saree.code})`,
    description: saree.description || `${saree.name}. ${saree.type === "Pure" ? en.labels.pureLong : en.labels.semiLong}.`,
    // No photo yet: the shop's own share picture (app/layout.tsx) stays.
    ...(saree.photos[0] ? { openGraph: { type: "website", locale: "en_IN", images: [{ url: saree.photos[0] }] } } : {}),
  };
}

async function SareeDetail({ params }: Pick<PageProps<"/s/[slug]">, "params">) {
  const shop = await getShop();
  const { slug } = await params;
  const saree = await getSaree(slug);
  if (!saree) notFound();
  const all = await getSarees();

  const details: [string, string][] = [
    [t.details.fabric, saree.fabric],
    [t.details.zari, saree.zari],
    [t.details.motif, saree.motif],
    [t.details.border, saree.border],
    [t.details.length, saree.length],
    [t.details.blousePiece, saree.blousePiece],
  ].filter(([, v]) => v) as [string, string][];

  // Assurance chips come from the data: Silk Mark only when the saree carries it.
  const chips = [
    saree.type === "Pure" ? { label: t.chips.handwoven, Icon: LoomIcon } : { label: t.chips.powerLoom, Icon: LoomIcon },
    { label: t.chips.videoCall, Icon: VideoCallIcon },
    { label: t.chips.reverse, Icon: ReverseIcon },
    ...(saree.silkMark ? [{ label: t.chips.silkMark, Icon: LoomIcon }] : []),
  ];

  // Same colour or motif first, then the rest; never the saree itself.
  const others = sortForDisplay(all.filter((s) => s.slug !== saree.slug));
  const word = (v: string) => v.toLowerCase().split(/[\s(),]+/)[0];
  const same = (a: string, b: string) => a !== "" && a === b; // two blanks have nothing in common
  const close = (s: (typeof all)[number]) => same(s.colour, saree.colour) || same(word(s.motif), word(saree.motif));
  const alsoLike = [...others.filter(close), ...others.filter((s) => !close(s))].slice(0, 8).map(toCard);

  return (
    <>
      <article className="md:page-x md:grid md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-start md:gap-10 lg:gap-16">
        <div>
          <Gallery saree={saree} />
        </div>

        <div className="page-x pt-5 md:px-0 md:pt-0">
          <h1 className="text-[28px] leading-[1.12] md:text-[36px]">{saree.name}</h1>
          <p className="mt-2 text-[0.8125rem] tracking-[0.04em] text-muted">
            <span translate="no">{saree.code}</span> · {saree.type === "Pure" ? en.labels.pureLong : en.labels.semiLong}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <p className="font-serif text-[22px] font-medium lining-nums tabular-nums text-heading md:text-[24px]">{displayPrice(saree.price, shop.showPrices)}</p>
            <StatusLabel status={saree.status} />
          </div>
          {saree.status === "Reserved" && <p className="mt-2 text-ink">{t.reservedNote}</p>}
          {saree.status === "Sold" && <p className="mt-2 text-ink">{t.soldNote}</p>}

          <SareeActions saree={saree} showPrices={shop.showPrices} />

          <ul aria-label={t.chipsLabel} className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
            {chips.map(({ label, Icon }) => (
              <li key={label} className="chip">
                <span className="grid size-7 place-items-center rounded-full bg-peacock text-sand">
                  <Icon size={15} />
                </span>
                {label}
              </li>
            ))}
          </ul>

          <ul className="mt-4 flex flex-col items-start">
            <li>
              <Link href="/story#how-to-tell" className="link inline-flex min-h-11 items-center">
                {t.howToTell}
              </Link>
            </li>
            <li>
              <WhatsAppLink intent={{ type: "video_call" }} className="link inline-flex min-h-11 items-center gap-2">
                <VideoIcon size={18} />
                {t.videoCall}
              </WhatsAppLink>
            </li>
          </ul>

          {saree.description && <p className="measure mt-6">{saree.description}</p>}

          <h2 className="sr-only">{t.detailsTitle}</h2>
          <dl className="mt-5 grid gap-1 text-[0.875rem] leading-relaxed">
            {details.map(([label, value]) => (
              <div key={label}>
                <dt className="inline font-medium text-heading">{label}:</dt> <dd className="inline">{value}</dd>
              </div>
            ))}
          </dl>
          {saree.silkMark && <p className="mt-4">{t.silkMark}</p>}

          <div className="mt-8">
            <AccordionList items={t.folds} />
          </div>

        </div>
      </article>

      {/* Care tips: four line icons with a short line each, across the page between hairlines. */}
      <section aria-labelledby="care-title" className="section-y border-y border-line px-4 py-10 md:py-12">
        <h2 id="care-title" className="section-title reveal text-center font-[family-name:var(--font-serif-italic)] italic">
          {t.careTitle}
        </h2>
        <ul className="reveal mx-auto mt-7 grid max-w-5xl grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
          {t.care.map((line, i) => {
            const Icon = CARE_ICONS[i];
            return (
              <li key={line} className="flex flex-col items-center gap-3 text-center">
                <Icon size={52} strokeWidth={1} className="text-zari" />
                <span className="font-serif text-[16px] leading-snug text-heading">{line}</span>
              </li>
            );
          })}
        </ul>
      </section>

      {alsoLike.length > 0 && (
        <section aria-labelledby="also-title" className="section-y">
          <h2 id="also-title" className="section-title reveal page-x text-center font-[family-name:var(--font-serif-italic)] italic">
            {t.alsoLike}
          </h2>
          <div className="relative mt-7">
            <SareeRow id="also-row" sarees={alsoLike} showPrices={shop.showPrices} label={t.alsoLike} />
            <RowArrows target="also-row" />
          </div>
        </section>
      )}

    </>
  );
}

function SareeFallback() {
  return (
    <div className="md:page-x md:grid md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-10 lg:gap-16" aria-busy="true">
      <Placeholder label="" />
      <div className="page-x pt-5 md:px-0">
        <div className="h-9 w-3/4 rounded-[6px] bg-sand/50" />
        <div className="mt-4 h-5 w-1/2 rounded-[6px] bg-sand/50" />
        <div className="min-h-svh" />
      </div>
    </div>
  );
}

export default function SareePage(props: PageProps<"/s/[slug]">) {
  return (
    <div className="md:pt-6">
      <Suspense fallback={<SareeFallback />}>
        <SareeDetail params={props.params} />
      </Suspense>
    </div>
  );
}
