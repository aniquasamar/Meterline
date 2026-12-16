
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import {
  calculateModelCost,
  type Pricing,
  type Workload,
  type CostResult,
} from "@/lib/cost-engine";

type Estimate = {
  provider: string;
  model: string;
  modelIdentifier: string;
  error?: string;
} & Partial<CostResult>;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const workload: Workload = {
      inputTokens: Number(body.inputTokens),
      cachedInputTokens: Number(body.cachedInputTokens ?? 0),
      outputTokens: Number(body.outputTokens),
      cacheWriteTokens: Number(body.cacheWriteTokens ?? 0),
      cacheWriteDuration: body.cacheWriteDuration ?? "5m",
      useBatch: body.useBatch ?? false,
      pricingVariant: body.pricingVariant ?? "standard",
    };

    const { data: models, error: modelError } =
      await supabaseAdmin
        .from("models")
        .select("id, name, model_identifier, provider_id")
        .eq("is_active", true);

    if (modelError) throw modelError;

    const { data: providers, error: providerError } =
      await supabaseAdmin
        .from("providers")
        .select("id, name");

    if (providerError) throw providerError;

    const { data: prices, error: priceError } =
      await supabaseAdmin
        .from("model_pricing")
        .select("*")
        .is("effective_until", null)
        .eq("pricing_variant", workload.pricingVariant);

    if (priceError) throw priceError;

    const results: Estimate[] = [];

    for (const model of models ?? []) {
      const pricing = prices?.find(
        (p) => p.model_id === model.id
      );

      if (!pricing) continue;

      const provider = providers?.find(
        (p) => p.id === model.provider_id
      );

      if (!provider) continue;

      try {
        const result = calculateModelCost(
          pricing as Pricing,
          workload
        );

        results.push({
          provider: provider.name,
          model: model.name,
          modelIdentifier: model.model_identifier,
          ...result,
        });
      } catch (error) {
        results.push({
          provider: provider.name,
          model: model.name,
          modelIdentifier: model.model_identifier,
          error:
            error instanceof Error
              ? error.message
              : "Calculation failed",
        });
      }
    }

    const validResults = results.filter(
      (r): r is Estimate & CostResult =>
        r.error === undefined && r.totalCost !== undefined
    );

    const recommendations = validResults
      .filter(
        (r) =>
          r.optimizationEligible === true &&
          r.verificationStatus === "verified"
      )
      .sort((a, b) => a.totalCost - b.totalCost);

    return NextResponse.json({
      success: true,
      workload,
      estimates: validResults.sort(
        (a, b) => a.totalCost - b.totalCost
      ),
      recommendations,
      message:
        recommendations.length === 0
          ? "No verified models are currently approved for recommendations."
          : "Cost comparison completed.",
    });
  } catch (error) {
    console.error("Cost calculation error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to calculate costs.",
      },
      { status: 400 }
    );
  }
}
