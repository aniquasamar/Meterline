import { supabaseAdmin } from "@/lib/supabase";
import type { Pricing } from "@/lib/cost-engine";

export async function loadModels() {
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
