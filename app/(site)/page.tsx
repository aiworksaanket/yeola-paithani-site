import Link from "next/link";
import { MotifMark } from "@/components/Icons";
import { LookOfTheWeek } from "@/components/LookOfTheWeek";
import { Photo } from "@/components/Photo";
import { RowArrows } from "@/components/RowArrows";
import { SareeCard } from "@/components/SareeCard";
import { SareeRow } from "@/components/SareeGrid";
import { Slides } from "@/components/Slides";
import { TabbedRow } from "@/components/TabbedRow";
import { VideoShelf } from "@/components/VideoShelf";
import { SectionHeading } from "@/components/TrustGrid";
import { en } from "@/content/en";
import images from "@/content/images.json";
import { getShop } from "@/lib/shop";
import { getSarees, getVideoSarees, imageIfPresent } from "@/lib/catalog";
import { filterHref, hasOccasion, sortForDisplay } from "@/lib/filters";
import { toCard, type Saree } from "@/lib/types";

const t = en.home;

/** Motifs shown as tiles, in this order, when a saree with that motif and a pallu photo exists. */
const MOTIF_TILES = [
  { name: "Mor", match: "Mor (peacock)" },
  { name: "Kamal", match: "Kamal (lotus)" },
  { name: "Asawalli", match: "Asawalli (flowering vine)" },
  { name: "Hans", match: "Hans (swan)" },
];

function photoOf(sarees: Saree[], test: (s: Saree) => boolean, view = 0) {
  return sarees.find((s) => test(s) && s.photos.length > view)?.photos[view];
}

export default async function HomePage() {
  const shop = await getShop();
  const [sarees, videos, hero, loom, weave, ...brides] = await Promise.all([
    getSarees(),
    getVideoSarees(),
    imageIfPresent(images.hero),
    imageIfPresent(images.loom),
    imageIfPresent(images.steps[3]),
    ...images.brides.map((src) => imageIfPresent(src)),
  ]);
  const cards = sortForDisplay(sarees).map(toCard);
  const available = cards.filter((s) => s.status !== "Sold");
  const fresh = [...available.filter((s) => s.isNew), ...available.filter((s) => !s.isNew)].slice(0, 8);
  const bridal = available.filter((s) => hasOccasion(s, "bridal")).slice(0, 4);
  const pure = cards.filter((s) => s.type === "Pure");
  const semi = cards.filter((s) => s.type === "Semi");

  const slides = [
    // A full-length saree photo, like slide 2, so the whole figure fits the tall phone frame.
    { ...t.slides[0], src: photoOf(sarees, (s) => s.status !== "Sold" && s.code !== "YP-022" && !fresh.slice(0, 3).some((f) => f.slug === s.slug)) ?? hero },
    { ...t.slides[1], src: photoOf(sarees, (s) => s.code === "YP-022") ?? photoOf(sarees, (s) => hasOccasion(s, "bridal")) },
    { ...t.slides[2], src: weave },
  ];
  const weaves = [
    { href: "/collection?type=Pure", label: t.weaves.pure, src: photoOf(sarees, (s) => s.type === "Pure" && s.status !== "Sold" && !hasOccasion(s, "bridal")) },
    { href: "/collection?type=Semi", label: t.weaves.semi, src: photoOf(sarees, (s) => s.type === "Semi" && s.status !== "Sold") },
    { href: "/edit/bridal", label: t.weaves.bridal, src: photoOf(sarees, (s) => s.code === "YP-052") ?? photoOf(sarees, (s) => hasOccasion(s, "bridal")) },
    { href: "/edit/festive", label: t.weaves.festive, src: photoOf(sarees, (s) => s.code === "YP-018") ?? photoOf(sarees, (s) => hasOccasion(s, "festive")) },
  ];
  const motifs = MOTIF_TILES.map((m) => ({ ...m, src: photoOf(sarees, (s) => s.motif === m.match, 1) })).filter((m) =>
    sarees.some((s) => s.motif === m.match),
  );
  // Look of the week: the wine lotus saree, as worn (the third sample bride photo, so it is not
  // repeated in the brides row below).
  const lookSaree = cards.find((s) => s.code === "YP-007");
  const lookPhoto = brides[2];
  const brideRow = lookSaree && lookPhoto ? brides.slice(0, 2) : brides;

  return (
    <>
      <h1 className="sr-only">{shop.shopName}</h1>

      {/* 1. Hero slider, full width. The dots sit on the photo. No autoplay; only the first photo loads eagerly. */}
      <section aria-label={t.sliderLabel}>
        <Slides label={t.sliderLabel} arrows dotsInside>
          {slides.map((s, i) => (
            <div key={s.href} className="relative aspect-[4/5] overflow-hidden md:grid md:aspect-[12/5] md:grid-cols-2">
              {/* Phones: the photo fills the slide. Desktop: the photo on the left, the words on peacock on the right. */}
              <div className="absolute inset-0 md:relative md:inset-auto">
                <Photo
                  src={s.src}
                  alt=""
                  ratio=""
                  rounded="none"
                  sizes="(min-width: 48rem) 50vw, 100vw"
                  eager={i === 0}
                  quality={50}
                  imgClassName="md:object-[50%_18%]"
                />
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-[linear-gradient(to_top,rgb(26_42_34/0.7),rgb(26_42_34/0.3)_45%,transparent)] md:hidden" aria-hidden="true" />
              <div className="absolute inset-x-0 bottom-0 px-5 pb-12 text-center md:static md:flex md:flex-col md:items-center md:justify-center md:bg-peacock md:px-12 md:pb-0">
                <MotifMark size={22} className="mx-auto mb-5 hidden text-zari md:block" />
                <h2 className="text-[34px] text-on-dark md:text-[56px]">{s.title}</h2>
                <p className="mx-auto mt-2 max-w-md text-on-dark/90 md:text-[1.0625rem]">{s.text}</p>
                <Link href={s.href} className="btn btn-pill btn-pill-light btn-compact mt-5">
                  {s.cta}
                </Link>
              </div>
            </div>
          ))}
        </Slides>
      </section>

      {/* 2. New arrivals. Close under the hero on phones, so the first cards show on landing. */}
      {fresh.length > 0 && (
        <section aria-labelledby="new-title" className="mt-7 md:mt-14">
          <SectionHeading id="new-title" eyebrow={t.newEyebrow} title={t.newTitle} />
          <div className="relative mt-5 md:mt-8">
            <SareeRow id="new-row" sarees={fresh} showPrices={shop.showPrices} label={t.newTitle} />
            <RowArrows target="new-row" />
          </div>
          <div className="mt-6 flex justify-center md:mt-8">
            <Link href="/collection" className="btn btn-primary btn-compact">
              {t.viewAll}
            </Link>
          </div>
        </section>
      )}

      {/* 3. Marquee: sentence-case phrases between small woven marks. CSS only, pauses on hover and
          touch, static under reduced motion. */}
      <section aria-label={t.marquee.join(", ")} className="marquee section-y overflow-hidden bg-peacock">
        <div className="marquee-track flex w-max">
          {[0, 1, 2, 3].map((copy) => (
            <ul key={copy} aria-hidden={copy > 0 ? "true" : undefined} className="flex min-h-16 shrink-0 items-center md:min-h-[88px]">
              {t.marquee.map((phrase) => (
                <li key={phrase} className="flex items-center gap-8 pr-8 text-[0.875rem] whitespace-nowrap text-on-dark md:text-[0.9375rem]">
                  {phrase}
                  <MotifMark size={18} className="text-zari" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </section>

      {/* 3b. See it drape: tall muted clips that play only near and on screen. Nothing loads with the page. */}
      {videos.length > 0 && (
        <section aria-labelledby="videos-title" className="section-y">
          <SectionHeading id="videos-title" eyebrow={en.videos.eyebrow} title={en.videos.title} />
          <div className="mt-4">
            <VideoShelf videos={videos} showPrices={shop.showPrices} layout="row" viewAllHref="/watch" />
          </div>
        </section>
      )}

      {/* 4. Find your Paithani: four tall tiles with a small dark label. */}
      <section aria-labelledby="weave-title" className="section-y">
        <div className="reveal page-x text-center">
          <h2 id="weave-title" className="section-title font-[family-name:var(--font-serif-italic)] italic">
            {t.weaveTitle}
          </h2>
        </div>
        <ul className="row-scroll reveal mt-6 gap-3 px-4 md:mt-8 md:grid md:grid-cols-4 md:gap-6 md:overflow-visible md:px-10 xl:px-[max(2.5rem,calc((100vw-1320px)/2))]">
          {weaves.map((w) => (
            <li key={w.href} className="w-[47%] max-w-[260px] md:w-auto md:max-w-none">
              <Link href={w.href} className="tile relative block overflow-hidden rounded-[var(--radius-card)]">
                <Photo src={w.src} alt="" ratio="aspect-[3/4]" rounded="card" sizes="(min-width: 80rem) 300px, (min-width: 48rem) 23vw, 47vw" />
                <span className="absolute inset-x-0 bottom-4 flex justify-center px-2">
                  <span className="inline-flex min-h-8 items-center rounded-[10px] bg-peacock/90 px-4 text-center text-[0.6875rem] font-medium uppercase tracking-[0.13em] text-on-dark">
                    {w.label}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 5. Bridal edit: an eyebrow, a heading and a grid of four, then the dark button. */}
      {bridal.length > 0 && (
        <section aria-labelledby="bridal-title" className="section-y">
          <SectionHeading id="bridal-title" eyebrow={t.bridalEyebrow} title={t.bridalTitle} />
          <ul className="reveal page-x mt-6 grid grid-cols-2 gap-x-3 gap-y-8 md:mt-8 md:grid-cols-4 md:gap-x-6">
            {bridal.map((s) => (
              <li key={s.slug}>
                <SareeCard saree={s} showPrices={shop.showPrices} sizes="(min-width: 80rem) 300px, (min-width: 48rem) 22vw, 46vw" />
              </li>
            ))}
          </ul>
          <div className="mt-7 flex justify-center md:mt-9">
            <Link href="/edit/bridal" className="btn btn-primary btn-compact">
              {t.bridalCta}
            </Link>
          </div>
        </section>
      )}

      {/* 6. Read the pallu: close-ups edge to edge with thin gaps; a wide-and-narrow mosaic on desktop. */}
      {motifs.length > 0 && (
        <section aria-labelledby="motifs-title" className="section-y">
          <div className="reveal page-x text-center">
            <h2 id="motifs-title" className="section-title font-[family-name:var(--font-serif-italic)] italic">
              {t.motifsTitle}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-muted">{t.motifsText}</p>
          </div>
          <ul className="reveal mt-6 grid gap-1.5 px-1.5 md:mt-8 md:grid-cols-6 md:gap-2 md:px-2">
            {motifs.map((m, i) => (
              <li key={m.name} className={["md:col-span-4", "md:col-span-2", "md:col-span-3", "md:col-span-3"][i % 4]}>
                <Link
                  href={filterHref("motif", m.match)}
                  className="tile relative block aspect-[3/2] overflow-hidden md:aspect-auto md:h-[clamp(220px,24vw,340px)]"
                >
                  <Photo src={m.src} alt="" ratio="" rounded="none" sizes={i % 4 === 0 ? "(min-width: 48rem) 66vw, 100vw" : "(min-width: 48rem) 50vw, 100vw"} />
                  <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgb(26_42_34/0.5),transparent_50%)]" aria-hidden="true" />
                  <span className="absolute bottom-4 left-5 font-serif text-[24px] text-on-dark underline decoration-1 underline-offset-[6px] md:bottom-6 md:left-7 md:text-[28px]">
                    {m.name}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 7. Shop statement, on a peacock band, with an outline button. */}
      <section aria-labelledby="statement-title" className="section-y bg-peacock px-5 py-12 text-center text-on-dark md:py-20">
        <div className="reveal mx-auto max-w-2xl">
          <h2 id="statement-title" className="text-[22px] leading-snug text-on-dark md:text-[30px]">
            {t.statementTitle}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[0.875rem] leading-relaxed text-on-dark/85 md:text-[0.9375rem]">{t.statement}</p>
          <Link href="/story" className="btn btn-pill btn-pill-light btn-compact mt-7">
            {t.statementLink}
          </Link>
        </div>
      </section>

      {/* 8. Loom story, on peacock, straight after the statement band. */}
      <section aria-labelledby="loom-title" className="bg-peacock pb-12 text-on-dark md:pb-20">
        <div className="page-x grid gap-10 border-t border-on-dark/15 pt-12 md:grid-cols-2 md:items-center md:gap-16 md:pt-20">
          <div className="reveal relative mx-auto w-full max-w-sm md:max-w-md">
            <Photo src={loom} alt={en.photo.loomAlt} rounded="card" sizes="(min-width: 48rem) 448px, calc(100vw - 2rem)" fallbackLabel={en.story.loomVideo} />
            <div className="pointer-events-none absolute inset-2 rounded-[8px] border border-cream/80" aria-hidden="true" />
          </div>
          <div className="reveal text-center">
            <p className="eyebrow text-on-dark/85">{t.loomEyebrow}</p>
            <h2 id="loom-title" className="section-title mt-1 text-on-dark">
              {t.loomTitleNew}
            </h2>
            <Slides label={t.loomSlidesLabel} light className="mx-auto mt-5 max-w-md">
              {t.loomSlides.map((s) => (
                <div key={s.title} className="px-1">
                  <h3 className="text-[20px] text-on-dark">{s.title}</h3>
                  <p className="mt-2 text-[0.875rem] leading-relaxed text-on-dark/85 md:text-[0.9375rem]">{s.text}</p>
                </div>
              ))}
            </Slides>
          </div>
        </div>
      </section>

      {/* 9. Tabbed row: Pure and Semi. */}
      {cards.length > 0 && (
        <section aria-label={t.tabsTitle} className="section-y">
          <TabbedRow pure={pure} semi={semi} showPrices={shop.showPrices} />
        </section>
      )}

      {/* 10. Look of the week, with a full-width button to the saree under the photo on phones. */}
      {lookSaree && (
        <section aria-labelledby="look-title" className="section-y">
          <div className="reveal page-x text-center">
            <h2 id="look-title" className="section-title font-[family-name:var(--font-serif-italic)] italic">
              {t.lookTitle}
            </h2>
            <p className="mt-2 text-muted md:hidden">{t.lookText}</p>
          </div>
          <div className="reveal page-x mt-6 md:mt-8">
            <LookOfTheWeek src={lookPhoto} alt={t.lookAlt} hotspots={[{ saree: lookSaree, x: 74, y: 52 }]} showPrices={shop.showPrices} />
            <Link href={`/s/${lookSaree.slug}`} className="btn btn-primary btn-compact mt-4 w-full md:hidden">
              {t.lookCta}
            </Link>
          </div>
        </section>
      )}

      {/* 11. Brides: tall photo tiles only. No names, quotes, ratings or captions. */}
      <section aria-labelledby="brides-title" className="section-y">
        <SectionHeading id="brides-title" eyebrow={t.bridesEyebrow} title={t.bridesTitle} className="[&_h2]:font-[family-name:var(--font-serif-italic)] [&_h2]:italic" />
        <ul className="row-scroll reveal mt-6 gap-3 px-4 md:mx-auto md:mt-8 md:grid md:max-w-[56rem] md:grid-cols-2 md:gap-6 md:overflow-visible md:px-10">
          {brideRow.map((src, i) => (
            <li key={images.brides[i]} className="w-[66%] max-w-[300px] md:w-auto md:max-w-none">
              <figure>
                <Photo src={src} alt={en.photo.brideAlt} rounded="card" sizes="(min-width: 48rem) 30vw, 66vw" />
              </figure>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex justify-center md:mt-8">
          <Link href="/edit/bridal" className="btn btn-primary btn-compact">
            {t.bridalCta}
          </Link>
        </div>
        {shop.googleReviewsUrl && (
          <div className="mt-4 flex justify-center">
            <a href={shop.googleReviewsUrl} className="link inline-flex min-h-11 items-center" target="_blank" rel="noopener noreferrer">
              {t.reviewsLink}
            </a>
          </div>
        )}
      </section>
    </>
  );
}
