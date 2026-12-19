import { describe, expect, it } from "vitest";
import { optimizeAll, optimizeLine, PLANS, type CatalogModel, type LineInput, type Toggles } from "./optimizer";

const price = (input: number, output: number, extra = {}) => ({ input_price: input, output_price: output, cached_input_price: input / 10,
  cache_write_price: input * 1.25, batch_input_price: input / 2, batch_output_price: output / 2, ...extra });
const m = (id: string, tier: CatalogModel["tier"], i: number, o: number): CatalogModel => ({ id, name: id, provider: "P", verified: true, tier, price: price(i, o) });
const catalog = [m("big", "Frontier", 10, 40), m("mid", "Frontier", 3, 12), m("small", "Balanced", 0.5, 2), m("tiny", "Economy", 0.1, 0.4), m("unrated", undefined, 0.01, 0.01)];
const line = (o: Partial<LineInput> = {}): LineInput => ({ model: "big", task: "Chat", quality: "Good enough is fine",
  workload: { requests: 100000, inputTokens: 2000, outputTokens: 300, cachedShare: 0.5, batchShare: 0.2 }, ...o });
const on: Toggles = PLANS.maximum.toggles;
const off: Toggles = { downgrade: false, caching: false, batch: false, routing: false, committed: false };
const ok = <T,>(r: T) => r as Extract<T, { ok: true }>;

describe("optimizer", () => {
  it("baseline equals list cost with every lever off", () => {
    const r = ok(optimizeLine(line(), catalog, "maximum", off));
    expect(r.optimised).toBeCloseTo(r.baseline);
    expect(r.baseline).toBeCloseTo((100000 * (2000 * 10 + 300 * 40)) / 1e6);
  });
  it("downgrade saving is baseline minus the chosen model's list cost", () => {
    const r = ok(optimizeLine(line(), catalog, "balanced", { ...off, downgrade: true }));
    expect(r.chosen.id).toBe("small");
    expect(r.contributions.downgrade).toBeGreaterThan(0);
    expect(r.optimised).toBeCloseTo(r.baseline - r.contributions.downgrade);
  });
  it("caching saves money on the chosen model", () => {
    const r = ok(optimizeLine(line({ workload: { ...line().workload, batchShare: 0 } }), catalog, "conservative", { ...off, caching: true }));
    expect(r.contributions.caching).toBeGreaterThan(0);
    expect(r.contributions.batch).toBe(0);
  });
  it("batch saves money on the share that can wait", () => {
    const r = ok(optimizeLine(line({ workload: { ...line().workload, cachedShare: 0, batchShare: 1 } }), catalog, "conservative", { ...off, batch: true }));
    expect(r.optimised).toBeCloseTo(r.baseline / 2);
  });
  it("does not double-count: lever savings add up to baseline minus optimised", () => {
    for (const plan of ["conservative", "balanced", "maximum"] as const) {
      const r = ok(optimizeLine(line(), catalog, plan, PLANS[plan].toggles));
      const c = r.contributions;
      expect(c.downgrade + c.caching + c.batch + c.routing + c.committed).toBeCloseTo(r.baseline - r.optimised);
      expect(r.optimised).toBeGreaterThan(0);
    }
  });
  it("committed capacity is 20% of the spend that remains", () => {
    const r = ok(optimizeLine(line(), catalog, "conservative", { ...off, committed: true }));
    expect(r.optimised).toBeCloseTo(r.baseline * 0.8);
  });
  it("never moves a must-stay-frontier workload below Frontier", () => {
    const r = ok(optimizeLine(line({ quality: "Must stay frontier" }), catalog, "maximum", on));
    expect(r.chosen.tier).toBe("Frontier");
    expect(r.routedTo).toBeUndefined();
  });
  it("never recommends an unrated model and keeps conservative plans free of routing", () => {
    const r = ok(optimizeLine(line({ quality: "Cheapest that works", task: "Classification or extraction" }), catalog, "maximum", on));
    expect([r.chosen.id, r.routedTo?.id, ...r.alternatives.map((a) => a.id)]).not.toContain("unrated");
    expect(ok(optimizeLine(line(), catalog, "conservative", PLANS.conservative.toggles)).contributions.routing).toBe(0);
  });
  it("totals add up across lines and report lines with incomplete pricing", () => {
    const t = optimizeAll([line(), line({ model: "missing" })], catalog, "balanced", PLANS.balanced.toggles);
    expect(t.results[1].ok).toBe(false);
    expect(t.monthlySaving).toBeCloseTo(t.baseline - t.optimised);
  });
});
