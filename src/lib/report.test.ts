import { describe, expect, it } from "vitest";
import { LeadSchema } from "./lead";
import { optimizeAll, PLANS, type CatalogModel, type LineInput } from "./optimizer";
import { csvCell, toCsv, toSnapshot } from "./report";

const p = { input_price: 10, output_price: 40, cached_input_price: 1, cache_write_price: 12, batch_input_price: 5, batch_output_price: 20 };
const catalog: CatalogModel[] = [{ id: "a", name: "=Big", provider: "P", verified: true, tier: "Frontier", price: p },
  { id: "b", name: "Small, cheap", provider: "P", verified: true, tier: "Balanced", price: { ...p, input_price: 1, output_price: 4 } }];
const lines: LineInput[] = [{ model: "a", task: "Chat", quality: "Good enough is fine", workload: { requests: 1000, inputTokens: 1000, outputTokens: 100, cachedShare: 0.5, batchShare: 0 } }];
const result = optimizeAll(lines, catalog, "balanced", PLANS.balanced.toggles);
const snap = toSnapshot("balanced", PLANS.balanced.toggles, lines, result);

describe("report snapshot", () => {
  it("keeps names and savings but no prices or contact fields", () => {
    const text = JSON.stringify(snap);
    expect(text).not.toMatch(/email|company|input_price|cache_write/i);
    expect(snap.totals.monthlySaving).toBeCloseTo(snap.totals.baseline - snap.totals.optimised);
  });
});
describe("CSV export", () => {
  it("quotes commas and neutralises formula-like cells", () => {
    expect(csvCell("a,b")).toBe('"a,b"');
    expect(csvCell("=SUM(A1)")).toBe("'=SUM(A1)");
    expect(csvCell(12.345)).toBe("12.35");
  });
  it("has a header, a row per workload and a total row", () => {
    const rows = toCsv(snap).trim().split("\r\n");
    expect(rows).toHaveLength(3);
    expect(rows[2]).toContain("Total");
  });
});
describe("lead validation", () => {
  const ok = { publicId: "abcdefghij", email: " Person@Example.com " };
  it("accepts a valid lead and lowercases the email", () => {
    const r = LeadSchema.safeParse(ok);
    expect(r.success && r.data.email).toBe("person@example.com");
  });
  it("rejects bad emails, odd report ids and a filled honeypot", () => {
    expect(LeadSchema.safeParse({ ...ok, email: "nope" }).success).toBe(false);
    expect(LeadSchema.safeParse({ ...ok, publicId: "../x" }).success).toBe(false);
    expect(LeadSchema.safeParse({ ...ok, website: "spam" }).success).toBe(false);
  });
});
