"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { admin } from "@/content/admin";

const TABS = [
  { href: "/admin", label: admin.tabs.home, icon: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" },
  { href: "/admin/sarees", label: admin.tabs.sarees, icon: "M4 5h16M4 12h16M4 19h16" },
  { href: "/admin/sarees/new", label: admin.tabs.add, icon: "M12 5v14M5 12h14", primary: true },
  { href: "/admin/more", label: admin.tabs.more, icon: "M5 12h.01M12 12h.01M19 12h.01" },
];

/** Four tabs at the bottom, within thumb reach. Hidden on the sign-in page. */
export function AdminTabs() {
  const path = usePathname();
  if (path.startsWith("/admin/login")) return null;
  const active = (href: string) =>
    href === "/admin" ? path === "/admin" : href === "/admin/sarees" ? path.startsWith("/admin/sarees") && path !== "/admin/sarees/new" : path.startsWith(href);
  return (
    <nav aria-label={admin.title} className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper pb-[var(--safe-bottom)]">
      <ul className="mx-auto grid max-w-2xl grid-cols-4">
        {TABS.map((t) => (
          <li key={t.href}>
            <Link prefetch={false}
              href={t.href}
              aria-current={active(t.href) ? "page" : undefined}
              className={`flex min-h-16 flex-col items-center justify-center gap-1 text-[12px] ${active(t.href) ? "text-peacock" : "text-muted"}`}
            >
              <span className={`grid size-8 place-items-center rounded-[10px] ${t.primary ? "bg-peacock text-on-dark" : ""}`}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={t.primary ? 2.2 : 1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={t.icon} />
                </svg>
              </span>
              <span className={active(t.href) ? "font-medium" : ""}>{t.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
