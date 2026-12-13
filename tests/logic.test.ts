import { describe, expect, it } from "vitest";
import sample from "@/data/sarees.sample.json";
import { csvToRecords, parseCsv } from "@/lib/csv";
import { applyFilters, optionsFor, parseFilters, priceBand, searchSarees } from "@/lib/filters";
import { refFromSearch, sanitizeRef } from "@/lib/ref";
import type { Saree } from "@/lib/types";
import { rowToSaree, rowsToSarees } from "@/lib/validate";
import fs from "node:fs";
import path from "node:path";

const sarees = sample as Saree[];

describe("ref tag", () => {
  it("allows letters, numbers and dashes up to 40 characters", () => {
    expect(sanitizeRef("wedding-ad")).toBe("wedding-ad");
    expect(sanitizeRef("a".repeat(40))).toBe("a".repeat(40));
    expect(sanitizeRef("a".repeat(41))).toBeNull();
    expect(sanitizeRef("wedding ad")).toBeNull();
    expect(sanitizeRef("<script>")).toBeNull();
    expect(sanitizeRef("")).toBeNull();
  });
  it("prefers ref, then utm_campaign", () => {
    expect(refFromSearch("?ref=wedding-ad&utm_campaign=x")).toBe("wedding-ad");
    expect(refFromSearch("?utm_campaign=diwali-2026")).toBe("diwali-2026");
    expect(refFromSearch("?q=1")).toBeNull();
  });
});

describe("filters", () => {
  it("price bands read as labelled", () => {
    expect(priceBand(5000)).toBe("5-10");
    expect(priceBand(10000)).toBe("5-10");
    expect(priceBand(10001)).toBe("10-20");
    expect(priceBand(30000)).toBe("20-30");
    expect(priceBand(30001)).toBe("30+");
    expect(priceBand(4999)).toBeNull();
  });
  it("puts Sold sarees last", () => {
    const out = applyFilters(sarees, {});
    expect(out).toHaveLength(10);
    expect(out.at(-1)!.status).toBe("Sold");
  });
  it("combines filters from the URL", () => {
    const f = parseFilters(new URLSearchParams("type=Pure&price=10-20"));
    expect(applyFilters(sarees, f).map((s) => s.code)).toEqual(["YP-014", "YP-063", "YP-071"]);
  });
  it("hides options that have no sarees", () => {
    expect(optionsFor(sarees, {}, "price")).toEqual(["5-10", "10-20", "20-30"]); // none above 30k
    expect(optionsFor(sarees, { type: "Semi" }, "price")).toEqual(["5-10"]);
    expect(optionsFor(sarees, { type: "Semi" }, "type")).toEqual(["Pure", "Semi"]);
  });
  it("search matches code, name, colour and motif", () => {
    expect(searchSarees(sarees, "yp-014").map((s) => s.code)).toEqual(["YP-014"]);
    expect(searchSarees(sarees, "peacock").length).toBeGreaterThanOrEqual(3);
    expect(searchSarees(sarees, "green pure").map((s) => s.code)).toEqual(["YP-071"]);
    expect(searchSarees(sarees, "")).toEqual([]);
  });
});

describe("sheet CSV", () => {
  it("parses quotes, doubled quotes, commas and line breaks", () => {
    const rows = parseCsv('a,b\r\n"x, y","say ""hi""\nthere"\n\n');
    expect(rows).toEqual([["a", "b"], ["x, y", 'say "hi"\nthere']]);
  });

  it("docs/sample-sheet.csv gives back exactly the sample JSON", () => {
    const text = fs.readFileSync(path.join(__dirname, "..", "docs", "sample-sheet.csv"), "utf8");
    const fromSheet = rowsToSarees(csvToRecords(text), true);
    expect(fromSheet).toEqual(sarees);
  });

  it("skips bad rows with a reason and keeps the good ones", () => {
    const good = { code: "YP-100", name: "Test", type: "pure", price: "₹12,000", status: "sold", new: "Yes", silk_mark: "" };
    expect(rowToSaree(good)).toMatchObject({ ok: true, saree: { type: "Pure", price: 12000, status: "Sold", isNew: true } });
    expect(rowToSaree({ ...good, type: "Silk" })).toMatchObject({ ok: false });
    expect(rowToSaree({ ...good, price: "12k" })).toMatchObject({ ok: false });
    expect(rowToSaree({ ...good, code: "" })).toMatchObject({ ok: false });
    expect(rowToSaree({ ...good, code: "YP 1" })).toMatchObject({ ok: false });
    const out = rowsToSarees([good, { ...good, price: "x" }, { ...good }, { ...good, code: "YP-101" }]);
    expect(out.map((s) => s.code)).toEqual(["YP-100", "YP-101"]); // bad price and duplicate skipped
  });

  it("keeps only photo paths in our image folder", () => {
    const r = rowToSaree({
      code: "YP-1", name: "n", type: "Semi", price: "5000",
      photos: "yp-1-1.jpg, /images/sarees/yp-1-2.jpg, https://evil.example/x.jpg, ../secret.jpg",
    });
    expect(r.ok && r.saree.photos).toEqual(["/images/sarees/yp-1-1.jpg", "/images/sarees/yp-1-2.jpg"]);
  });
});
