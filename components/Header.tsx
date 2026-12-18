"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { HeartIcon, MenuIcon, SearchIcon } from "@/components/Icons";
import { Wordmark } from "@/components/Wordmark";
import { en } from "@/content/en";
import { useShortlist } from "@/lib/shortlist";
import type { CardSaree } from "@/lib/types";

// The menu and the search panel load their code the first time they are opened.
const MenuDrawer = dynamic(() => import("@/components/MenuDrawer").then((m) => m.MenuDrawer), { ssr: false });
const SearchPanel = dynamic(() => import("@/components/SearchPanel").then((m) => m.SearchPanel), { ssr: false });

export type NavData = { cards: CardSaree[]; colours: string[]; motifs: string[]; showPrices: boolean };

export const NAV_LINKS = [
  { href: "/collection", label: en.nav.collection },
  { href: "/collection?type=Pure", label: en.nav.pure },
  { href: "/collection?type=Semi", label: en.nav.semi },
  { href: "/edit/bridal", label: en.nav.bridal },
  { href: "/edit/festive", label: en.nav.festive },
  { href: "/watch", label: en.nav.videos },
  { href: "/story", label: en.nav.story },
  { href: "/visit", label: en.nav.visit },
];

function ShortlistLink({ cards }: { cards: CardSaree[] }) {
  const list = useShortlist();
  // Sarees the shop has since removed don't count, so the number matches the shortlist page.
  const n = list?.filter((slug) => cards.some((c) => c.slug === slug)).length ?? 0;
  return (
    <Link href="/shortlist" aria-label={en.nav.shortlistCount(n)} className="relative grid size-11 place-items-center text-ink">
      <HeartIcon size={22} />
      {n > 0 && (
        <span
          aria-hidden="true"
          className="absolute right-0.5 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-peacock px-1 text-[0.75rem] font-medium leading-none text-on-dark lining-nums tabular-nums"
        >
          {n}
        </span>
      )}
    </Link>
  );
}

/**
 * Sticky cream header. Phones and tablets: menu, centred wordmark, search and shortlist.
 * Desktop: wordmark, a centred serif nav, search and shortlist. Settles from 72 to 60 px on scroll.
 */
export function Header({ data }: { data: NavData }) {
  const pathname = usePathname();
  const [menu, setMenu] = useState<"closed" | "open" | "never">("never");
  const [search, setSearch] = useState<"closed" | "open" | "never">("never");

  useEffect(() => {
    const root = document.documentElement;
    const update = () => {
      if (window.scrollY > 40) root.dataset.scrolled = "";
      else delete root.dataset.scrolled;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  // Close panels when the page changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    if (menu === "open") setMenu("closed");
    if (search === "open") setSearch("closed");
  }

  const iconBtn = "grid size-11 place-items-center text-ink";
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-cream">
      <div className="site-header-bar page-x grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-1 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-6">
        <div className="flex items-center lg:hidden">
          <button type="button" aria-label={en.nav.openMenu} aria-haspopup="dialog" aria-expanded={menu === "open"} onClick={() => setMenu("open")} className={`-ml-2.5 ${iconBtn}`}>
            <MenuIcon size={22} />
          </button>
        </div>
        <Link href="/" className="flex min-h-11 items-center justify-center justify-self-center lg:justify-self-start">
          <Wordmark className="text-[19px] min-[375px]:text-[22px] md:text-[26px]" />
        </Link>
        <nav aria-label={en.nav.mainLabel} className="hidden lg:block lg:justify-self-center">
          <ul className="flex items-center gap-1 xl:gap-3">
            {NAV_LINKS.map((l) => {
              const [path, query] = l.href.split("?");
              const current = pathname === path && !query;
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={current ? "page" : undefined}
                    className="inline-flex min-h-11 items-center px-2 font-serif text-[15px] text-heading decoration-zari underline-offset-[6px] hover:underline aria-[current=page]:underline xl:px-2.5"
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="-mr-2.5 flex items-center justify-self-end">
          <button type="button" aria-label={en.nav.openSearch} aria-haspopup="dialog" aria-expanded={search === "open"} onClick={() => setSearch("open")} className={iconBtn}>
            <SearchIcon size={22} />
          </button>
          <ShortlistLink cards={data.cards} />
        </div>
      </div>
      {menu !== "never" && <MenuDrawer open={menu === "open"} onClose={() => setMenu("closed")} data={data} />}
      {search !== "never" && <SearchPanel open={search === "open"} onClose={() => setSearch("closed")} data={data} />}
    </header>
  );
}
