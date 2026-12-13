import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminTabs } from "@/components/admin/AdminTabs";
import { Wordmark } from "@/components/Wordmark";
import { admin } from "@/content/admin";

export const metadata: Metadata = {
  title: admin.title,
  robots: { index: false, follow: false },
};

/** The owner's panel: phone first, its own plain top bar and a bottom tab bar, no shop chrome. */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="admin flex min-h-dvh flex-col bg-cream">
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-cream/95 px-4 backdrop-blur">
        <Wordmark className="text-[19px]" />
        <span className="text-[12px] uppercase tracking-[0.12em] text-muted">{admin.title}</span>
      </header>
      <main id="main" className="mx-auto w-full max-w-2xl flex-1 px-4 pb-28 pt-5">
        <Suspense fallback={<p className="py-10 text-center text-muted">…</p>}>{children}</Suspense>
      </main>
      <Suspense fallback={null}>
        <AdminTabs />
      </Suspense>
    </div>
  );
}
