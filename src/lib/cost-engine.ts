
export type Pricing = {
  input_price: number;
  output_price: number;
  cached_input_price: number | null;
  cache_write_price: number | null;
  cache_write_1h_price: number | null;
  cache_write_12h_price: number | null;
  batch_input_price: number | null;
  batch_output_price: number | null;

  input_price_over_threshold: number | null;
  output_price_over_threshold: number | null;
  cached_input_price_over_threshold: number | null;
  cache_write_price_over_threshold: number | null;
  cache_write_1h_price_over_threshold: number | null;
  input_threshold_tokens: number | null;

  pricing_variant: string;
  price_unit: string;
  verification_status: string;
  optimization_eligible: boolean;
};

export type Workload = {
  inputTokens: number;
  cachedInputTokens: number;
  outputTokens: number;
  cacheWriteTokens: number;
  cacheWriteDuration: "5m" | "1h" | "12h";
  useBatch: boolean;
  pricingVariant: string;
};

export type CostResult = {
  totalCost: number;
  inputCost: number;
  cachedInputCost: number;
  outputCost: number;
  cacheWriteCost: number;
  batchUsed: boolean;
  thresholdApplied: boolean;
  pricingVariant: string;
  verificationStatus: string;
  optimizationEligible: boolean;
  warnings: string[];
};

const TOKENS_PER_MILLION = 1_000_000;

function toNumber(value: number | null): number {
  return value === null ? 0 : Number(value);
}


export function calculateModelCost(
  pricing: Pricing,
  workload: Workload
): CostResult {
  const {
    inputTokens,
    cachedInputTokens,
    outputTokens,
    cacheWriteTokens,
  } = workload;

  const values = [
    inputTokens,
    cachedInputTokens,
    outputTokens,
    cacheWriteTokens,
  ];

  if (values.some(
    (v) => !Number.isFinite(v) || v < 0
  )) {
    throw new Error(
      "Token counts must be non-negative numbers."
    );
  }

  if (
    cachedInputTokens + cacheWriteTokens >
    inputTokens
  ) {
    throw new Error(
      "Cached input and cache-write tokens cannot exceed total input tokens."
    );
  }

  if (
    !["5m", "1h", "12h"].includes(
      workload.cacheWriteDuration
    )
  ) {
    throw new Error("Invalid cache-write duration.");
  }

  if (pricing.price_unit !== "per_1m_tokens") {
    throw new Error("Unsupported pricing unit.");
  }

  if (
    workload.pricingVariant !==
    pricing.pricing_variant
  ) {
    throw new Error(
      "Pricing variant does not match the selected rate."
    );
  }

  const thresholdApplied =
    pricing.input_threshold_tokens !== null &&
    pricing.input_threshold_tokens !== undefined &&
    inputTokens >
      Number(pricing.input_threshold_tokens);

  const warnings: string[] = [];

  if (pricing.verification_status !== "verified") {
    warnings.push(
      "Pricing data has not been fully verified."
    );
  }

  if (!pricing.optimization_eligible) {
    warnings.push(
      "This model is not approved for recommendations."
    );
  }

  if (thresholdApplied) {
    if (
      pricing.input_price_over_threshold === null ||
      pricing.output_price_over_threshold === null
    ) {
      throw new Error(
        "Long-prompt pricing is incomplete."
      );
    }
  }

  const regularInputTokens =
    inputTokens -
    cachedInputTokens -
    cacheWriteTokens;

  const inputRate = Number(
    thresholdApplied
      ? pricing.input_price_over_threshold
      : pricing.input_price
  );

  const outputRate = Number(
    thresholdApplied
      ? pricing.output_price_over_threshold
      : pricing.output_price
  );

  const cachedRate = thresholdApplied
    ? pricing.cached_input_price_over_threshold
    : pricing.cached_input_price;

  if (
    cachedInputTokens > 0 &&
    cachedRate === null
  ) {
    throw new Error(
      "Cached-input pricing is unavailable."
    );
  }

  let cacheWriteRate: number | null;

  if (thresholdApplied) {
    if (workload.cacheWriteDuration === "12h") {
      throw new Error(
        "12-hour cache-write pricing is not configured for long prompts."
      );
    }

    cacheWriteRate =
      workload.cacheWriteDuration === "1h"
        ? pricing.cache_write_1h_price_over_threshold
        : pricing.cache_write_price_over_threshold;
  } else {
    cacheWriteRate =
      workload.cacheWriteDuration === "1h"
        ? pricing.cache_write_1h_price
        : workload.cacheWriteDuration === "12h"
          ? pricing.cache_write_12h_price
          : pricing.cache_write_price;
  }

  if (
    cacheWriteTokens > 0 &&
    cacheWriteRate === null
  ) {
    throw new Error(
      "Cache-write pricing is unavailable for the selected duration."
    );
  }

  if (
    workload.useBatch &&
    (
      cachedInputTokens > 0 ||
      cacheWriteTokens > 0 ||
      thresholdApplied
    )
  ) {
    throw new Error(
      "Batch pricing cannot currently be combined with cached input, cache writes, or long-prompt pricing."
    );
  }

  let effectiveInputRate = inputRate;
  let effectiveOutputRate = outputRate;

  if (workload.useBatch) {
    if (
      pricing.batch_input_price === null ||
      pricing.batch_output_price === null
    ) {
      throw new Error(
        "Batch pricing is unavailable for this model."
      );
    }

    effectiveInputRate = Number(
      pricing.batch_input_price
    );

    effectiveOutputRate = Number(
      pricing.batch_output_price
    );

    warnings.push(
      "Batch pricing is applied to regular input and output tokens."
    );
  }

  const inputCost =
    (regularInputTokens / 1_000_000) *
    effectiveInputRate;

  const cachedInputCost =
    (cachedInputTokens / 1_000_000) *
    Number(cachedRate ?? 0);

  const outputCost =
    (outputTokens / 1_000_000) *
    effectiveOutputRate;

  const cacheWriteCost =
    (cacheWriteTokens / 1_000_000) *
    Number(cacheWriteRate ?? 0);

  const totalCost =
    inputCost +
    cachedInputCost +
    outputCost +
    cacheWriteCost;

  return {
    totalCost: Number(totalCost.toFixed(8)),
    inputCost: Number(inputCost.toFixed(8)),
    cachedInputCost: Number(
      cachedInputCost.toFixed(8)
    ),
    outputCost: Number(outputCost.toFixed(8)),
    cacheWriteCost: Number(
      cacheWriteCost.toFixed(8)
    ),
    batchUsed: workload.useBatch,
    thresholdApplied,
    pricingVariant: pricing.pricing_variant,
    verificationStatus:
      pricing.verification_status,
    optimizationEligible:
      pricing.optimization_eligible,
    warnings,
  };
}
