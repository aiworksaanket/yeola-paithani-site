import Image from "next/image";
import Link from "next/link";
import { InstagramIcon, LoomIcon, ReverseIcon, TruckIcon, VideoCallIcon, WhatsAppIcon } from "@/components/Icons";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { Wordmark } from "@/components/Wordmark";
import { en } from "@/content/en";
import { getShop } from "@/lib/shop";
import { callNumber } from "@/lib/shopDetails";

const SHOP = [
  { href: "/collection", label: en.nav.collection },
  { href: "/collection?type=Pure", label: en.nav.pure },
  { href: "/collection?type=Semi", label: en.nav.semi },
  { href: "/edit/bridal", label: en.nav.bridal },
  { href: "/edit/festive", label: en.nav.festive },
  { href: "/watch", label: en.nav.videos },
];
const HELP = [
  { href: "/story#how-to-tell", label: en.saree.howToTell },
  { href: "/story#care", label: en.footer.care },
  { href: "/story#delivery", label: en.footer.delivery },
  { href: "/story#exchanges", label: en.footer.exchanges },
  { href: "/visit", label: en.nav.visitUs },
];
const TRUST_ICONS = [LoomIcon, VideoCallIcon, ReverseIcon, TruckIcon];

const linkClass = "inline-flex min-h-11 items-center text-[0.875rem] text-on-dark/70 transition-colors hover:text-on-dark md:min-h-8";
const headClass = "font-serif text-[17px] text-on-dark";

/**
 * The end of every page, in three bands: four reasons to buy here on cream, the peacock footer
 * (wordmark, a short note about the shop, Shop and Help links, visit details), and a row of women
 * in Paithani sarees drawn for this site (public/art, made by scripts/make-footer-art.mjs).
 */
export async function Footer() {
  const shop = await getShop();
  const tel = callNumber(shop);
  return (
    <div data-site-end className="mt-14 md:mt-20">
      <section aria-labelledby="trust-title" className="border-t border-line bg-paper px-4 py-10 md:py-12">
        <h2 id="trust-title" className="sr-only">
          {en.home.trustTitle}
        </h2>
        <ul className="mx-auto grid max-w-5xl grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
          {en.home.trust.map((item, i) => {
            const Icon = TRUST_ICONS[i];
            return (
              <li key={item.title} className="flex flex-col items-center text-center">
                <Icon size={52} strokeWidth={1} className="text-zari" />
                <p className="mt-3 font-serif text-[16px] leading-snug text-heading md:text-[17px]">{item.title}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <footer className="bg-peacock text-on-dark">
        <div className="page-x pb-8 pt-10 md:pb-10 md:pt-14">
          <div className="grid gap-x-6 gap-y-9 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-x-12">
            <div>
              <Wordmark light className="text-[24px] md:text-[26px]" />
            </div>
            <div>
              <p className="max-w-md text-[0.875rem] leading-relaxed text-on-dark/70">{en.footer.about}</p>
              <p className="mt-5 text-[0.875rem] leading-relaxed text-on-dark/90">{shop.address}</p>
              <p className="text-[0.875rem] leading-relaxed text-on-dark/70">{shop.hours}</p>
              <ul className="mt-2 flex flex-wrap gap-x-6">
                <li>
                  <WhatsAppLink intent={{ type: "chat" }} className={`${linkClass} gap-2 text-on-dark/90`}>
                    <WhatsAppIcon size={17} />
                    {en.footer.whatsapp}
                  </WhatsAppLink>
                </li>
                <li>
                  <a href={`tel:+${tel}`} className={`${linkClass} text-on-dark/90`}>
                    {en.footer.call}
                  </a>
                </li>
              </ul>
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-9 md:col-span-2 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-x-12">
              <nav aria-labelledby="footer-shop">
                <h2 id="footer-shop" className={headClass}>
                  {en.footer.shopTitle}
                </h2>
                <ul className="mt-2">
                  {SHOP.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className={linkClass}>
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <nav aria-labelledby="footer-help">
                <h2 id="footer-help" className={headClass}>
                  {en.footer.helpTitle}
                </h2>
                <ul className="mt-2">
                  {HELP.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className={linkClass}>
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>
          <div className="mt-8 flex items-center justify-between gap-4 text-[0.8125rem] text-on-dark/60 md:mt-10">
            <p>{en.footer.copyright(shop.shopName)}</p>
            {shop.instagramUrl && (
              <a href={shop.instagramUrl} aria-label={en.footer.instagram} className="grid size-11 place-items-center text-on-dark" rel="noopener noreferrer" target="_blank">
                <InstagramIcon size={20} />
              </a>
            )}
          </div>
        </div>
        {/* Decorative: women in Paithani sarees, cut at the waist. Cropped to the middle on phones. */}
        <div className="relative h-[230px] overflow-hidden md:h-[250px]" aria-hidden="true">
          <Image src="/art/footer-women.svg" alt="" fill unoptimized loading="lazy" sizes="100vw" className="object-cover object-bottom" />
        </div>
      </footer>
    </div>
  );
}
