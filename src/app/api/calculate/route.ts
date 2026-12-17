import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { calculateCost, type Pricing } from "@/lib/cost-engine";

async function loadModels() {
  const [models, providers, prices] = await Promise.all([
    supabaseAdmin.from("models").select("id, name, model_identifier, provider_id").eq("is_active", true),
    supabaseAdmin.from("providers").select("id, name"),
    supabaseAdmin.from("model_pricing").select("*").is("effective_until", null),
  ]);
  const error = models.error ?? providers.error ?? prices.error;
  if (error) throw error;
  return (models.data ?? []).flatMap((m) => {
    const rows = (prices.data ?? []).filter((r) => r.model_id === m.id);
    // Time-of-day pricing: use the peak rate so estimates are not flattering.
    const price = rows.find((r) => r.pricing_variant === "standard") ?? rows.find((r) => r.pricing_variant === "peak");
    if (!price) return [];
    const provider = providers.data?.find((x) => x.id === m.provider_id)?.name ?? "Unknown";
    return [{ id: m.model_identifier as string, name: m.name as string, provider: provider as string,
      verified: price.verification_status === "verified", price: price as Pricing }];
  });
}

function fail(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

export async function GET() {
  try {
    const models = await loadModels();
    return NextResponse.json({ models: models.map(({ id, name, provider }) => ({ id, name, provider })) });
  } catch (e) {
    console.error(e);
    return fail("Could not load models. Try again shortly.", 500);
  }
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const lines = body?.lines;
  if (!Array.isArray(lines) || lines.length < 1 || lines.length > 10) return fail("Send between 1 and 10 workload lines.", 400);
  try {
    const models = await loadModels();
    const results = [];
    for (const [i, l] of lines.entries()) {
      const current = models.find((m) => m.id === l?.model);
      const w = { requests: Number(l?.requests), inputTokens: Number(l?.inputTokens), outputTokens: Number(l?.outputTokens),
        cachedShare: Number(l?.cachedPct) / 100, batchShare: Number(l?.batchPct) / 100 };
      if (!current) return fail(`Line ${i + 1}: choose a model.`, 400);
      if (Object.values(w).some((n) => !Number.isFinite(n) || n < 0 || n > 1e9)) return fail(`Line ${i + 1}: check the numbers.`, 400);
      if (w.cachedShare > 1 || w.batchShare > 1) return fail(`Line ${i + 1}: percentages must be 0 to 100.`, 400);
      const priced = models.flatMap((m) => {
        try {
          return [{ id: m.id, name: m.name, provider: m.provider, verified: m.verified, ...calculateCost(m.price, w) }];
        } catch {
          return [];
        }
      });
      const mine = priced.find((m) => m.id === current.id);
      if (!mine) return fail(`Line ${i + 1}: pricing for ${current.name} is incomplete.`, 422);
      const cheaper = priced.filter((m) => m.optimised < mine.optimised).sort((a, b) => a.optimised - b.optimised).slice(0, 3);
      results.push({ current: mine, cheaper, unpriced: models.length - priced.length });
    }
    return NextResponse.json({ results });
  } catch (e) {
    console.error(e);
    return fail("Could not calculate costs. Try again shortly.", 500);
  }
}
