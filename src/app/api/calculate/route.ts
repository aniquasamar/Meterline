import { NextRequest, NextResponse } from "next/server";
import { calculateCost } from "@/lib/cost-engine";
import { loadModels } from "@/lib/models";
import { CalculateSchema } from "@/lib/workload";

const fail = (message: string, status: number) => NextResponse.json({ message }, { status });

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
  const body = CalculateSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    const issue = body.error.issues[0];
    const line = typeof issue.path[1] === "number" ? `Line ${issue.path[1] + 1}: ` : "";
    return fail(`${line}${issue.message}`, 400);
  }
  try {
    const models = await loadModels();
    const results = [];
    for (const [i, l] of body.data.lines.entries()) {
      const current = models.find((m) => m.id === l.model);
      if (!current) return fail(`Line ${i + 1}: choose a model.`, 400);
      const w = { requests: l.requests, inputTokens: l.inputTokens, outputTokens: l.outputTokens, cachedShare: l.cachedPct / 100, batchShare: l.batchPct / 100 };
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
