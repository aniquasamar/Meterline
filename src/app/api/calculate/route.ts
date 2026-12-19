import { NextResponse } from "next/server";
import { loadModels } from "@/lib/models";
import { MODEL_TIER } from "@/lib/tiers";

const KEYS = ["input_price", "output_price", "cached_input_price", "cache_write_price", "batch_input_price", "batch_output_price",
  "input_price_over_threshold", "output_price_over_threshold", "cached_input_price_over_threshold", "cache_write_price_over_threshold", "input_threshold_tokens"];

/** Public price list. The optimizer is pure TypeScript and runs in the browser so plan changes recalculate instantly. */
export async function GET() {
  try {
    const models = await loadModels();
    const catalog = models.map((m) => ({ id: m.id, name: m.name, provider: m.provider, verified: m.verified, tier: MODEL_TIER[m.id],
      price: Object.fromEntries(KEYS.map((k) => [k, (m.price as unknown as Record<string, unknown>)[k] == null ? null : Number((m.price as unknown as Record<string, unknown>)[k])])) }));
    return NextResponse.json({ models: catalog });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ message: "Could not load models. Try again shortly." }, { status: 500 });
  }
}
