"use client";

import { useCaptureRef } from "@/lib/client";

/** Keeps ?ref= from an ad link in sessionStorage for the rest of the visit. Renders nothing. */
export function RefCapture() {
  useCaptureRef();
  return null;
}
