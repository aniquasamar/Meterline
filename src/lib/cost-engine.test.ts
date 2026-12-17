import { describe, expect, it } from "vitest";
import { calculateCost, type Pricing } from "./cost-engine";

const p: Pricing = { input_price: 2, output_price: 10, cached_input_price: 0.2, cache_write_price: 2.5,
  batch_input_price: 1, batch_output_price: 5 };
const w = { requests: 1000, inputTokens: 1000, outputTokens: 100, cachedShare: 0, batchShare: 0 };

describe("calculateCost", () => {
  it("computes monthly list cost from per-request tokens", () => {
    expect(calculateCost(p, w).list).toBeCloseTo(3);
  });
  it("charges the input rate when no cache price exists", () => {
    const r = calculateCost({ ...p, cached_input_price: null, cache_write_price: null }, { ...w, cachedShare: 0.5 });
    expect(r.optimised).toBeCloseTo(r.list);
  });
  it("applies the long-prompt threshold per request, not per month", () => {
    const long = { ...p, input_threshold_tokens: 5000, input_price_over_threshold: 4, output_price_over_threshold: 15 };
    expect(calculateCost(long, w).list).toBeCloseTo(3);
    expect(calculateCost(long, { ...w, inputTokens: 6000 }).list).toBeCloseTo(25.5);
  });
  it("applies batch rates to the batch share", () => {
    expect(calculateCost(p, { ...w, batchShare: 1 }).optimised).toBeCloseTo(1.5);
  });
  it("does not double-count caching and batch", () => {
    const r = calculateCost(p, { ...w, cachedShare: 1, batchShare: 1 });
    expect(r.cachingSaving).toBe(0);
    expect(r.list - r.batchSaving - r.cachingSaving).toBeCloseTo(r.optimised);
  });
  it("rejects shares above 100%", () => {
    expect(() => calculateCost(p, { ...w, cachedShare: 1.2 })).toThrow();
  });
});
