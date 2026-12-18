import type { Metadata } from "next";
import { ChatIcon, PhoneIcon, VideoIcon } from "@/components/Icons";
import { Placeholder } from "@/components/Placeholder";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { en } from "@/content/en";
import { getShop } from "@/lib/shop";
import { callNumber } from "@/lib/shopDetails";

const t = en.visit;

export const metadata: Metadata = { title: t.title };

export default async function VisitPage() {
  const shop = await getShop();
  return (
    <div className="page-x pt-8 md:pt-12">
      <header className="text-center">
        <p className="eyebrow text-zari-text">{t.eyebrow}</p>
        <h1 className="mt-1 text-[34px] md:text-[56px]">{t.title}</h1>
        <p className="mx-auto mt-4 max-w-xl text-ink">{t.intro}</p>
      </header>

      <div className="section-y grid gap-10 md:grid-cols-2 md:items-start md:gap-16">
        <div className="reveal">
          {/* With a Google Maps link in Shop details, the block opens it. */}
          {shop.mapUrl ? (
            <a href={shop.mapUrl} className="tile block" target="_blank" rel="noopener noreferrer">
              <Placeholder label={t.map} ratio="aspect-[4/3]" className="rounded-[var(--radius-tile)]" />
            </a>
          ) : (
            <Placeholder label={t.mapPlaceholder} ratio="aspect-[4/3]" className="rounded-[var(--radius-tile)]" />
          )}
        </div>

        <div className="reveal">
          <h2 className="font-sans text-[0.75rem] font-medium uppercase tracking-[0.12em] text-muted">{t.addressTitle}</h2>
          <p className="mt-2 font-serif text-[24px] font-medium leading-snug text-heading md:text-[28px]">{shop.address}</p>
          {shop.mapUrl && (
            <a href={shop.mapUrl} className="link mt-1 inline-flex min-h-11 items-center" target="_blank" rel="noopener noreferrer">
              {t.map}
            </a>
          )}

          {(shop.hoursTable.length > 0 || shop.hours) && (
            <h2 className="mt-8 font-sans text-[0.75rem] font-medium uppercase tracking-[0.12em] text-muted">{t.hoursTitle}</h2>
          )}
          {shop.hoursTable.length > 0 ? (
            <table className="mt-2 w-full max-w-sm border-t border-line text-left">
              <tbody>
                {shop.hoursTable.map(([day, time], i) => (
                  <tr key={i} className="border-b border-line">
                    <th scope="row" className="py-3 pr-4 font-medium">
                      {day}
                    </th>
                    <td className="py-3 lining-nums tabular-nums">{time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            shop.hours && <p className="mt-2">{shop.hours}</p>
          )}

          <div className="mt-8 grid gap-3 sm:max-w-sm">
            <WhatsAppLink intent={{ type: "chat" }} className="btn btn-primary w-full">
              <ChatIcon size={19} />
              {t.whatsapp}
            </WhatsAppLink>
            <a href={`tel:+${callNumber(shop)}`} className="btn btn-pill min-h-12 w-full">
              <PhoneIcon size={19} />
              {t.call}
            </a>
            <WhatsAppLink intent={{ type: "video_call" }} className="btn btn-pill min-h-12 w-full">
              <VideoIcon size={19} />
              {t.videoCall}
            </WhatsAppLink>
          </div>
        </div>
      </div>
    </div>
  );
}
