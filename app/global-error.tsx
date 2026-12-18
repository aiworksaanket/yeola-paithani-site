"use client";

import "./globals.css";
import { ErrorBody } from "@/components/ErrorBody";

/** The last resort, when even the root layout failed: it replaces the whole document. */
export default function GlobalError(props: { error: unknown; retry: () => void }) {
  return (
    <html lang="en-IN">
      <body>
        <main>
          <ErrorBody {...props} />
        </main>
      </body>
    </html>
  );
}
