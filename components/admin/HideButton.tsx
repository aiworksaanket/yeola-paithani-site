"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { setSareeHidden } from "@/app/admin/actions";
import { admin } from "@/content/admin";
import { attempt } from "@/lib/attempt";

/** Hiding is the panel's "remove": undoable, and nothing is deleted. */
export function HideButton({ code, hidden }: { code: string; hidden: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [failed, setFailed] = useState(false);
  return (
    <div>
      {failed && <p role="alert" className="mb-2 text-[14px] text-wine">{admin.form.errors.save}</p>}
      <button
        type="button"
        disabled={pending}
        className="btn w-full border border-line text-muted"
        onClick={() =>
          start(async () => {
            const r = await attempt(() => setSareeHidden(code, !hidden));
            setFailed(!r?.ok);
            if (r?.ok) router.refresh();
          })
        }
      >
        {hidden ? admin.form.unhide : admin.form.hide}
      </button>
    </div>
  );
}
