import { describe, expect, it } from "vitest";
import sample from "@/data/sarees.sample.json";
import { csvToRecords, parseCsv } from "@/lib/csv";
import { nextCode, shopFromRow, tidyOccasions, type ShopRow } from "@/lib/db";
import { applyFilters, chosen, facets, filterHref, hasOccasion, occasionSlug, optionsFor, parseFilters, priceBand, searchSarees, toggleValue } from "@/lib/filters";
import { refFromSearch, sanitizeRef } from "@/lib/ref";
import { defaultShop, isPhoneNumber, phoneNumber } from "@/lib/shopDetails";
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
    expect(priceBand(4999)).toBe("0-5");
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
  it("search also finds a code without its dash, the weave and the occasion", () => {
    expect(searchSarees(sarees, "yp014").map((s) => s.code)).toEqual(["YP-014"]);
    const plain = { ...sarees[0], name: "Rani pink", type: "Semi" as const, occasions: ["Gift"] };
    expect(searchSarees([plain], "semi paithani")).toHaveLength(1);
    expect(searchSarees([plain], "gift")).toHaveLength(1);
  });
  it("a value with a comma is one value", () => {
    const list = [{ ...sarees[0], colour: "Green, gold" }, { ...sarees[1], colour: "100% red" }];
    const open = (href: string) => parseFilters(new URL(href, "https://x.test").searchParams);
    expect(applyFilters(list, open(filterHref("colour", "Green, gold")))).toHaveLength(1);
    expect(applyFilters(list, open(filterHref("colour", "100% red")))).toHaveLength(1);
    const both = toggleValue(toggleValue({}, "colour", "Green, gold"), "colour", "100% red");
    expect(chosen(both, "colour")).toEqual(["Green, gold", "100% red"]);
    expect(toggleValue(both, "colour", "Green, gold").colour).toBe("100%25 red");
  });
  it("a detail left empty is not offered as a choice", () => {
    const list = [{ ...sarees[0], colour: "", motif: "" }, sarees[1]];
    expect(optionsFor(list, {}, "colour")).toEqual([sarees[1].colour]);
    expect(facets(list)).toEqual({ colours: [sarees[1].colour], motifs: [sarees[1].motif] });
  });
});

describe("what an owner types", () => {
  it("occasions: case, spaces and other scripts", () => {
    expect(tidyOccasions(["Bridal", "bridal ", "", "haldi"])).toEqual(["Bridal", "Haldi"]);
    expect(occasionSlug("Haldi / Mehendi")).toBe("haldi-mehendi");
    expect(occasionSlug("Wedding guest")).toBe("wedding-guest");
    expect(occasionSlug("लग्न")).toBe("लग्न");
    expect(hasOccasion({ occasions: ["bridal"] }, "bridal")).toBe(true);
  });
  it("phone numbers get the country code", () => {
    for (const typed of ["98765 43210", "098765 43210", "+91 98765 43210", "919876543210", "+91 098765 43210", "0091 98765-43210"])
      expect(phoneNumber(typed)).toBe("919876543210");
    expect(isPhoneNumber(phoneNumber("98765 4321"))).toBe(false);
    expect(isPhoneNumber("91XXXXXXXXXX")).toBe(false);
    expect(phoneNumber("")).toBe("");
  });
  it("shop details from the database", () => {
    const row = { name: "A", whatsapp_number: "9876543210", phone: "", hours_table: [] as [string, string][] } as ShopRow;
    expect(shopFromRow(row, defaultShop())).toMatchObject({ whatsappNumber: "919876543210", hoursTable: [] });
    expect(shopFromRow({ ...row, whatsapp_number: "91XXXXXXXXXX" }, defaultShop()).whatsappNumber).toBe(defaultShop().whatsappNumber);
  });
  it("the next code", () => {
    expect(nextCode(["YP-071", "yp-072", "AB-900"])).toBe("YP-073");
    expect(nextCode([])).toBe("YP-001");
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
