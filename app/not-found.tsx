import { NotFoundBody } from "@/components/NotFoundBody";
import { SiteChrome } from "@/components/SiteChrome";

/** Addresses that match no page at all: outside the public layout, so it brings the header itself. */
export default function NotFound() {
  return (
    <SiteChrome>
      <NotFoundBody />
    </SiteChrome>
  );
}
