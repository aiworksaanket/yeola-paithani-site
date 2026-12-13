"use client";

import { usePathname } from "next/navigation";
import { ViewTransition } from "react";

/**
 * Going to another page: the old page fades away and the new one rises in (see globals.css).
 * Keyed by the address, so only a real page change animates. Content streaming in on the first
 * load, and filters or search changing the query, stay still and are never held back.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <ViewTransition key={pathname} enter="page-in" exit="page-out" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
