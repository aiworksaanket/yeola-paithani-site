"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { setSareeHidden } from "@/app/admin/actions";
import { admin } from "@/content/admin";

/** Hiding is the panel's "remove": undoable, and nothing is deleted. */
export function HideButton({ code, hidden }: { code: string; hidden: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      className="btn w-full border border-line text-muted"
      onClick={() =>
        start(async () => {
          await setSareeHidden(code, !hidden);
          router.refresh();
        })
      }
    >
      {hidden ? admin.form.unhide : admin.form.hide}
    </button>
  );
}
