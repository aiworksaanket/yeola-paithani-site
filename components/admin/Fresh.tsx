"use client";

import { useRouter } from "next/navigation";
import { Fragment, type ReactNode } from "react";

/**
 * Next keeps a page's state when you leave it, so a screen opened again from a tab or a link would
 * still show the old list, filter or "Saved" note. This starts it fresh each time it is opened; the
 * phone's back button still returns to it as it was.
 */
export function Fresh({ children }: { children: ReactNode }) {
  const { bfcacheId } = useRouter();
  return <Fragment key={bfcacheId}>{children}</Fragment>;
}
