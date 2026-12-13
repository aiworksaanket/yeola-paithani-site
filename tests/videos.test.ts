import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import videoOrder from "@/content/videos.json";
import sample from "@/data/sarees.sample.json";
import { toCard, type Saree } from "@/lib/types";
import { pickVideoSarees, videoFiles } from "@/lib/videos";

const cards = (sample as Saree[]).map(toCard);
const all = () => true;

describe("drape videos", () => {
  it("names the three files from the code", () => {
    expect(videoFiles("YP-014")).toEqual({
      poster: "/videos/yp-014-poster.webp",
      row: "/videos/yp-014-row.mp4",
      full: "/videos/yp-014.mp4",
    });
  });

  it("keeps the listed order", () => {
    const codes = pickVideoSarees(videoOrder.order, cards, all).map((s) => s.code);
    expect(codes).toEqual(["YP-014", "YP-022", "YP-007", "YP-071", "YP-063", "YP-031", "YP-045", "YP-018"]);
  });

  it("skips Sold sarees, unknown codes and repeats", () => {
    const sold = cards.map((s) => (s.code === "YP-022" ? { ...s, status: "Sold" as const } : s));
    const codes = pickVideoSarees(["YP-014", "YP-022", "YP-999", "yp-014", "YP-007"], sold, all).map((s) => s.code);
    expect(codes).toEqual(["YP-014", "YP-007"]);
  });

  it("drops a card when any of its files is missing", () => {
    const missing = new Set(["/videos/yp-007-row.mp4", "/videos/yp-071-poster.webp", "/videos/yp-063.mp4"]);
    const codes = pickVideoSarees(videoOrder.order, cards, (p) => !missing.has(p)).map((s) => s.code);
    expect(codes).not.toContain("YP-007");
    expect(codes).not.toContain("YP-071");
    expect(codes).not.toContain("YP-063");
    expect(codes).toHaveLength(5);
  });

  it("every listed saree has its files in public/videos within the size limits", () => {
    const limits = { poster: 40_000, row: 450_000, full: 1_500_000 };
    for (const code of videoOrder.order) {
      const files = videoFiles(code);
      for (const [kind, p] of Object.entries(files) as [keyof typeof limits, string][]) {
        const file = path.join(process.cwd(), "public", p);
        expect(fs.existsSync(file), `${p} exists`).toBe(true);
        expect(fs.statSync(file).size, `${p} size`).toBeLessThanOrEqual(limits[kind]);
      }
    }
  });
});
