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
  if (error) { console.error("llm_usage read failed:", error); return false; }
  const calls = data?.calls ?? 0;
  if (calls >= cap) return false;
  const { error: writeError } = await supabaseAdmin.from("llm_usage").upsert({ day, calls: calls + 1 });
  return !writeError;
}

import { createHash } from "crypto";

export const clientIp = (h: Headers) => h.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";

/** Per-IP limit stored in Supabase, so it holds across serverless instances. Only a hash of the IP is stored. Returns "error" if the database cannot be used. */
export async function dbRateLimit(ip: string, bucket: string, max: number, windowSec: number): Promise<"ok" | "limited" | "error"> {
  const key = createHash("sha256").update(`${bucket}:${ip}:${process.env.RATE_LIMIT_SALT ?? ""}`).digest("hex");
  const since = new Date(Date.now() - windowSec * 1000).toISOString();
  const { count, error } = await supabaseAdmin.from("rate_hits").select("*", { count: "exact", head: true }).eq("key", key).gte("at", since);
  if (error) { console.error("rate_hits read failed:", error); return "error"; }
  if ((count ?? 0) >= max) return "limited";
  const { error: writeError } = await supabaseAdmin.from("rate_hits").insert({ key });
  if (writeError) { console.error("rate_hits insert failed:", writeError); return "error"; }
  return "ok";
}
