import type { Metadata } from "next";
import Link from "next/link";
import { AccordionList } from "@/components/Accordion";
import { OpenLinkedAnswer } from "@/components/OpenLinkedAnswer";
import { Photo } from "@/components/Photo";
import { en } from "@/content/en";
import images from "@/content/images.json";
import { imageIfPresent } from "@/lib/catalog";

const t = en.story;

export const metadata: Metadata = { title: t.title };

/** A rounded photo with a thin cream frame 8 px inside its edge. */
function Framed({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative">
      {children}
      <div className="pointer-events-none absolute inset-2 rounded-[10px] border border-cream/80" aria-hidden="true" />
    </div>
  );
}

export default async function StoryPage() {
  const [shop, loomStill, loom, ...steps] = await Promise.all([
    imageIfPresent(images.shop),
    imageIfPresent(images.loomStill),
    imageIfPresent(images.loom),
    ...images.steps.map((src) => imageIfPresent(src)),
  ]);
  // Care, Delivery and Exchanges, so the footer's Help links land on them.
  const policies = en.saree.folds
    .filter((f) => ["Care", "Delivery", "How payment works", "Exchanges"].includes(f.title))
    .map((f) => ({ ...f, id: f.title === "How payment works" ? "payment" : f.title.toLowerCase() }));

  return (
    <div className="pt-8 md:pt-12">
      <OpenLinkedAnswer />
      <header className="page-x text-center">
        <p className="eyebrow text-zari-text">{t.eyebrow}</p>
        <h1 className="mt-1 text-[34px] md:text-[56px]">{t.title}</h1>
        <p className="mx-auto mt-4 max-w-xl text-ink">{t.intro}</p>
      </header>

      <section aria-labelledby="shop-title" className="reveal section-y page-x grid gap-8 md:grid-cols-2 md:items-center md:gap-16">
        <Framed>
          <Photo src={shop} alt={en.photo.shopAlt} rounded="tile" sizes="(min-width: 48rem) 45vw, calc(100vw - 2rem)" fallbackLabel={t.ownerPhoto} />
        </Framed>
        <div className="max-w-md">
          <h2 id="shop-title" className="section-title">
            {t.ownerTitle}
          </h2>
          <p className="mt-4">{t.ownerText}</p>
        </div>
      </section>

      <section aria-labelledby="steps-title" className="section-y">
        <div className="page-x text-center">
          <p className="eyebrow text-zari-text">{t.stepsEyebrow}</p>
          <h2 id="steps-title" className="section-title mt-1">
            {t.stepsTitle}
          </h2>
        </div>
        <ol className="page-x mt-10 grid gap-12 md:gap-16">
          {t.steps.map((step, i) => (
            <li key={step.title} className="reveal grid items-center gap-5 md:grid-cols-2 md:gap-16">
              <div className={`mx-auto w-full max-w-md md:max-w-none ${i % 2 ? "md:order-2" : ""}`}>
                <Photo src={steps[i]} alt={en.photo.stepAlt(step.title)} rounded="tile" sizes="(min-width: 48rem) 45vw, calc(100vw - 2rem)" />
              </div>
              <div className="max-w-md md:justify-self-center">
                <p className="font-serif text-[15px] font-medium tracking-[0.08em] text-zari-text">
                  <span className="sr-only">Step </span>
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-1 text-[26px] md:text-[32px]">{step.title}</h3>
                <p className="mt-2">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="page-x mt-14">
          <div className="mx-auto max-w-2xl">
            {/* The loom still, or the home page's loom photo until it exists. */}
            <Framed>
              <Photo src={loomStill ?? loom} alt={en.photo.loomAlt} rounded="tile" sizes="(min-width: 48rem) 42rem, calc(100vw - 2rem)" fallbackLabel={t.loomVideo} />
            </Framed>
          </div>
        </div>
      </section>

      <section id="how-to-tell" aria-labelledby="guide-title" className="section-y page-x">
        <div className="reveal mx-auto max-w-3xl">
          <div className="text-center">
            <p className="eyebrow text-zari-text">{t.guideEyebrow}</p>
            <h2 id="guide-title" className="section-title mt-1">
              {t.guideTitle}
            </h2>
          </div>
          <div className="mt-8">
            <AccordionList items={t.guide.map((g) => ({ title: g.title, body: g.text }))} />
          </div>
        </div>
      </section>

      <section aria-labelledby="policies-title" className="section-y page-x">
        <div className="reveal mx-auto max-w-3xl">
          <h2 id="policies-title" className="section-title text-center">
            {t.policiesTitle}
          </h2>
          <div className="mt-8">
            <AccordionList items={policies} />
          </div>
        </div>
      </section>

      <section aria-labelledby="cta-title" className="section-y bg-peacock py-14 text-center text-on-dark md:py-20">
        <div className="page-x reveal">
          <h2 id="cta-title" className="section-title text-on-dark">
            {t.ctaTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-md text-on-dark/85">{t.ctaText}</p>
          <Link href="/collection" className="btn btn-pill btn-pill-light mt-7 hover:text-peacock">
            {t.cta}
          </Link>
        </div>
      </section>
    </div>
  );
}
