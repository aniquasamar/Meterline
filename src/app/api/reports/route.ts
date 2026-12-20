import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { dbRateLimit, clientIp } from "@/lib/limits";
import { loadModels } from "@/lib/models";
import { optimizeAll, type CatalogModel, type LineInput } from "@/lib/optimizer";
import { toSnapshot } from "@/lib/report";
import { newPublicId } from "@/lib/reports-db";
import { supabaseAdmin } from "@/lib/supabase";
import { MODEL_TIER } from "@/lib/tiers";
import { CalculateSchema } from "@/lib/workload";

const Body = z.object({
  lines: CalculateSchema.shape.lines, plan: z.enum(["conservative", "balanced", "maximum"]),
  toggles: z.object({ downgrade: z.boolean(), caching: z.boolean(), batch: z.boolean(), routing: z.boolean(), committed: z.boolean() }),
});
const fail = (message: string, status: number) => NextResponse.json({ message }, { status });

export async function POST(request: NextRequest) {
  if (Number(request.headers.get("content-length") ?? 0) > 20_000) return fail("Request too large.", 413);
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail("Check the workload values.", 400);
  const limit = await dbRateLimit(clientIp(request.headers), "report", 20, 3600);
  if (limit === "limited") return fail("Too many reports from your network. Try again later.", 429);
  if (limit === "error") return fail("The service is not set up correctly. Check the server log.", 503);
  try {
    const catalog: CatalogModel[] = (await loadModels()).map((m) => ({ ...m, tier: MODEL_TIER[m.id] }));
    const inputs: LineInput[] = body.data.lines.map((l) => ({ model: l.model, task: l.task, quality: l.quality,
      workload: { requests: l.requests, inputTokens: l.inputTokens, outputTokens: l.outputTokens, cachedShare: l.cachedPct / 100, batchShare: l.batchPct / 100 } }));
    // Results are recomputed here, so a client cannot save made-up numbers.
    const result = optimizeAll(inputs, catalog, body.data.plan, body.data.toggles);
    if (!result.results.some((r) => r.ok)) return fail("None of these models could be priced.", 422);
    const publicId = newPublicId();
    const { error } = await supabaseAdmin.from("reports").insert({ public_id: publicId, snapshot: toSnapshot(body.data.plan, body.data.toggles, inputs, result),
      baseline: result.baseline, optimised: result.optimised, monthly_saving: result.monthlySaving, annual_saving: result.annualSaving });
    if (error) throw error;
    return NextResponse.json({ publicId });
  } catch (e) {
    console.error(e);
    return fail("Could not save the report. Try again shortly.", 500);
  }
}
