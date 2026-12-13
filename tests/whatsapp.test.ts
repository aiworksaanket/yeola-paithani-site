import { describe, expect, it } from "vitest";
import sample from "@/data/sarees.sample.json";
import type { Saree } from "@/lib/types";
import {
  detailsLine,
  normalizeNumber,
  palluNote,
  sareeLine,
  shortlistMessage,
  similarMessage,
  singleMessage,
  videoCallMessage,
  waLink,
} from "@/lib/whatsapp";

const sarees = sample as Saree[];
const bySlug = (slug: string) => sarees.find((s) => s.slug === slug)!;
const SITE = "https://yeola-paithani.vercel.app";
const on = { siteUrl: SITE, showPrices: true };

describe("shortlist message (part 5 example, line by line)", () => {
  it("matches the spec layout exactly", () => {
    const msg = shortlistMessage(
      [bySlug("yp-014"), bySlug("yp-031")],
      { name: "Priya", city: "Pune", event: "wedding on 12 Feb" },
      { ...on, ref: "wedding-ad" },
    );
    expect(msg.split("\n")).toEqual([
      "Namaskar! I'd like details on these sarees:",
      "1. YP-014 Rani pink Pure Paithani, peacock pallu, ₹18,500",
      `   ${SITE}/s/yp-014`,
      "2. YP-031 Peacock green Semi Paithani, ₹7,200",
      `   ${SITE}/s/yp-031`,
      "Name: Priya  City: Pune  Event: wedding on 12 Feb",
      "Ref: wedding-ad",
    ]);
  });

  it("leaves out empty details, the whole details line, and the ref line", () => {
    const some = shortlistMessage([bySlug("yp-014")], { name: " ", city: "Nashik" }, on);
    expect(some.split("\n")).toEqual([
      "Namaskar! I'd like details on these sarees:",
      "1. YP-014 Rani pink Pure Paithani, peacock pallu, ₹18,500",
      `   ${SITE}/s/yp-014`,
      "City: Nashik",
    ]);
    const none = shortlistMessage([bySlug("yp-014")], {}, { ...on, ref: null });
    expect(none.split("\n")).toHaveLength(3);
    expect(none).not.toMatch(/Name:|City:|Event:|Ref:/);
  });

  it("leaves out prices when showPrices is false", () => {
    const msg = shortlistMessage([bySlug("yp-014"), bySlug("yp-031")], {}, { siteUrl: SITE, showPrices: false });
    expect(msg).not.toMatch(/₹/);
    expect(msg.split("\n")[1]).toBe("1. YP-014 Rani pink Pure Paithani, peacock pallu");
  });

  it("is built from the sarees given, in the order given", () => {
    const msg = shortlistMessage([bySlug("yp-063"), bySlug("yp-007"), bySlug("yp-045")], {}, on);
    expect(msg).toContain("1. YP-063 Sky blue Pure Paithani with swan pallu, ₹14,800");
    expect(msg).toContain("2. YP-007 Wine Pure Paithani with lotus pallu, ₹22,000");
    expect(msg).toContain("3. YP-045 Ivory Semi Paithani with parrot pallu, ₹5,800");
  });

  it("does not double the slash when the site url ends with one", () => {
    const msg = shortlistMessage([bySlug("yp-014")], {}, { ...on, siteUrl: `${SITE}/` });
    expect(msg).toContain(`   ${SITE}/s/yp-014`);
  });
});

describe("single, similar and video call messages", () => {
  it("single saree", () => {
    expect(singleMessage(bySlug("yp-014"), { ...on, ref: "wedding-ad" })).toBe(
      [
        "Namaskar! I'd like details on this saree:",
        "YP-014 Rani pink Pure Paithani, peacock pallu, ₹18,500",
        `${SITE}/s/yp-014`,
        "Ref: wedding-ad",
      ].join("\n"),
    );
  });

  it("sold saree asks for something similar", () => {
    expect(similarMessage(bySlug("yp-027"), on)).toBe(
      [
        "Namaskar! I liked this saree. Do you have something similar?",
        "YP-027 Black Semi Paithani with Popat-Maina pallu, ₹6,500",
        `${SITE}/s/yp-027`,
      ].join("\n"),
    );
  });

  it("video call, with and without ref", () => {
    expect(videoCallMessage({ ref: "festive-reel" })).toBe(
      "Namaskar! I'd like a video call to see sarees.\nRef: festive-reel",
    );
    expect(videoCallMessage({})).toBe("Namaskar! I'd like a video call to see sarees.");
  });
});

describe("saree line pallu note", () => {
  it("uses the English name in brackets", () => {
    expect(palluNote(bySlug("yp-014"))).toBe("peacock pallu");
  });
  it("is left out when the name already says it, or there is no English name", () => {
    expect(palluNote(bySlug("yp-071"))).toBeNull(); // "...with peacock pallu"
    expect(palluNote(bySlug("yp-022"))).toBeNull(); // "Bangadi Mor"
  });
  it("formats lakhs the Indian way", () => {
    expect(sareeLine({ ...bySlug("yp-014"), price: 150000 }, true)).toMatch(/₹1,50,000$/);
  });
});

describe("wa.me link", () => {
  it("uses digits only and encodes spaces and line breaks", () => {
    const link = waLink("+91 (98) 765-43210", "Namaskar! a b\nc");
    expect(link).toBe("https://wa.me/919876543210?text=Namaskar!%20a%20b%0Ac");
    expect(waLink("91XXXXXXXXXX", "x")).toBe("https://wa.me/91XXXXXXXXXX?text=x");
  });
  it("drops leading zeros", () => {
    expect(normalizeNumber("0091 98765 43210")).toBe("919876543210");
  });
  it("encodes the rupee sign and apostrophe safely", () => {
    const link = waLink("919876543210", "I'd like ₹18,500");
    expect(decodeURIComponent(link.split("text=")[1])).toBe("I'd like ₹18,500");
    expect(link).not.toMatch(/ /);
  });
});

describe("details line", () => {
  it("joins with two spaces in a fixed order", () => {
    expect(detailsLine({ event: "puja", name: "Asha" })).toBe("Name: Asha  Event: puja");
    expect(detailsLine({})).toBeNull();
  });
});
