export type Pricing = {
  input_price: number; output_price: number;
  cached_input_price: number | null; cache_write_price: number | null;
  batch_input_price: number | null; batch_output_price: number | null;
  input_price_over_threshold?: number | null; output_price_over_threshold?: number | null;
  cached_input_price_over_threshold?: number | null; cache_write_price_over_threshold?: number | null;
  input_threshold_tokens?: number | null;
};
/** Token counts are per request. Shares are 0 to 1. */
export type Workload = { requests: number; inputTokens: number; outputTokens: number; cachedShare: number; batchShare: number };
export type Cost = { list: number; optimised: number; cachingSaving: number; batchSaving: number };

/** Assumption: 90% of prefix tokens are cache reads and 10% are cache writes. */
export const CACHE_HIT_RATE = 0.9;

export function calculateCost(p: Pricing, w: Workload): Cost {
  const counts = [w.requests, w.inputTokens, w.outputTokens, w.cachedShare, w.batchShare];
  if (counts.some((n) => !Number.isFinite(n) || n < 0) || w.cachedShare > 1 || w.batchShare > 1) {
    throw new Error("Workload values are out of range.");
  }
  const long = p.input_threshold_tokens != null && w.inputTokens > Number(p.input_threshold_tokens);
  if (long && (p.input_price_over_threshold == null || p.output_price_over_threshold == null)) {
    throw new Error("Long-prompt pricing is missing.");
  }
  const input = Number(long ? p.input_price_over_threshold : p.input_price);
  const output = Number(long ? p.output_price_over_threshold : p.output_price);
  // A missing cache price means no discount: charge the normal input rate.
  const read = Number((long ? p.cached_input_price_over_threshold : p.cached_input_price) ?? input);
  const write = Number((long ? p.cache_write_price_over_threshold : p.cache_write_price) ?? input);

  const inM = (w.requests * w.inputTokens) / 1e6;
  const outM = (w.requests * w.outputTokens) / 1e6;
  const list = inM * input + outM * output;

  const blended = CACHE_HIT_RATE * read + (1 - CACHE_HIT_RATE) * write;
  // Never cache when it would cost more than not caching.
  const perRequestSaving = Math.max(0, inM * w.cachedShare * (input - blended));
  // Batched requests get batch rates only (no stacking); the rest can use caching.
  const cachingSaving = perRequestSaving * (1 - w.batchShare);

  // Long-prompt batch rates are not stored, so claim no batch saving there.
  const batchIn = long ? input : Number(p.batch_input_price ?? input);
  const batchOut = long ? output : Number(p.batch_output_price ?? output);
  const batched = w.batchShare * (inM * batchIn + outM * batchOut);
  const unbatched = w.batchShare * (list - perRequestSaving);
  const useBatch = batched < unbatched;
  const batchSaving = useBatch ? unbatched - batched : 0;

  return { list, cachingSaving, batchSaving, optimised: list - cachingSaving - batchSaving };
}
