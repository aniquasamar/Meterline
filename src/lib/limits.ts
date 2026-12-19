import { supabaseAdmin } from "@/lib/supabase";

const hits = new Map<string, number[]>();

/** Best-effort per-IP limit. Memory is per server instance, so the daily cap is the real guarantee. */
export function rateLimit(ip: string, max = 10, windowMs = 3_600_000) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) return false;
  hits.set(ip, [...recent, now]);
  return true;
}

/** Global daily cap on LLM calls, stored in Supabase. Fails closed on any error. */
export async function claimDailyCall(cap: number) {
  const day = new Date().toISOString().slice(0, 10);
  const { data, error } = await supabaseAdmin.from("llm_usage").select("calls").eq("day", day).maybeSingle();
  if (error) return false;
  const calls = data?.calls ?? 0;
  if (calls >= cap) return false;
  const { error: writeError } = await supabaseAdmin.from("llm_usage").upsert({ day, calls: calls + 1 });
  return !writeError;
}
