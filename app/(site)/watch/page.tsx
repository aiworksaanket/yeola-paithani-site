import type { Metadata } from "next";
import Link from "next/link";
import { VideoShelf } from "@/components/VideoShelf";
import { en } from "@/content/en";
import { getShop } from "@/lib/shop";
import { getVideoSarees } from "@/lib/catalog";

const t = en.videos;

export const metadata: Metadata = { title: t.pageTitle };

async function Videos() {
  const shop = await getShop();
  const videos = await getVideoSarees();
  if (!videos.length) {
    return (
      <div className="page-x text-center">
        <p className="mx-auto max-w-md text-muted">{t.none}</p>
      </div>
    );
  }
  return (
    <>
      <p className="-mt-2 mb-4 text-center text-[0.875rem] text-muted md:-mt-4 md:mb-6">{t.count(videos.length)}</p>
      <VideoShelf videos={videos} showPrices={shop.showPrices} layout="grid" />
    </>
  );
}

/** Every drape video, as a grid of tall cards. Tap one to watch it full screen. */
export default async function WatchPage() {
  return (
    <div className="pt-8 md:pt-12">
      <header className="page-x mb-6 text-center md:mb-8">
        <p className="eyebrow text-zari-text">{t.eyebrow}</p>
        <h1 className="mt-1 text-[34px] md:text-[48px]">{t.pageTitle}</h1>
        <div className="mx-auto mt-4 h-px w-16 bg-zari" aria-hidden="true" />
        <p className="mx-auto mt-4 max-w-xl text-ink">{t.pageIntro}</p>
      </header>
      <Videos />
      <div className="page-x mt-12 text-center">
        <Link href="/collection" className="btn btn-primary btn-compact">
          {en.edits.seeAll}
        </Link>
      </div>
    </div>
  );
}
