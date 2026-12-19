import { calculateCost, type Pricing, type Workload } from "./cost-engine";
import { MIN_TIER, RANK, type Tier } from "./tiers";
import type { QUALITY, TASKS } from "./constants";

export type CatalogModel = { id: string; name: string; provider: string; verified: boolean; price: Pricing; tier?: Tier };
export type LineInput = { model: string; task: (typeof TASKS)[number]; quality: (typeof QUALITY)[number]; workload: Workload };
export type Toggles = { downgrade: boolean; caching: boolean; batch: boolean; routing: boolean; committed: boolean };
export type PlanId = "conservative" | "balanced" | "maximum";

/** Assumed flat discount for Meterline committed capacity. */
export const COMMITTED_DISCOUNT = 0.2;

export const PLANS: Record<PlanId, { label: string; summary: string; toggles: Toggles; routeShare: number }> = {
  conservative: { label: "Conservative", summary: "Keeps your quality tier. Caching, batch and committed capacity, no routing.", routeShare: 0.2,
    toggles: { downgrade: true, caching: true, batch: true, routing: false, committed: true } },
  balanced: { label: "Balanced", summary: "Switches to cheaper Frontier or Balanced models and routes 30% of requests to a cheaper one.", routeShare: 0.3,
    toggles: { downgrade: true, caching: true, batch: true, routing: true, committed: true } },
  maximum: { label: "Maximum savings", summary: "Allows Economy models where your quality setting permits and routes 50% of requests.", routeShare: 0.5,
    toggles: { downgrade: true, caching: true, batch: true, routing: true, committed: true } },
};

export type Contributions = { downgrade: number; caching: number; batch: number; routing: number; committed: number };
export type Alternative = { id: string; name: string; provider: string; tier?: Tier; monthly: number; difference: number; tradeoff: string };
export type LineResult =
  | { ok: false; model: string; error: string }
  | { ok: true; baseline: number; optimised: number; current: CatalogModel; chosen: CatalogModel; routedTo?: CatalogModel; routeShare: number;
      contributions: Contributions; alternatives: Alternative[]; reason: string };

const tierOf = (m: CatalogModel) => (m.tier ? RANK[m.tier] : 0);
const withToggles = (w: Workload, t: Toggles): Workload => ({ ...w, cachedShare: t.caching ? w.cachedShare : 0, batchShare: t.batch ? w.batchShare : 0 });
function cost(m: CatalogModel, w: Workload) {
  try {
    return calculateCost(m.price, w);
  } catch {
    return null;
  }
}

function tradeoff(alt: CatalogModel, current: CatalogModel) {
  const note = alt.verified ? "" : " Price not yet verified.";
  if (!current.tier) return `Your current model has no quality tier, so we cannot compare quality.${note}`;
  if (tierOf(alt) < tierOf(current)) return `Lower quality tier than your current model. Test on your own prompts first.${note}`;
  if (tierOf(alt) === tierOf(current)) return `Same quality tier. Check output format and latency.${note}`;
  return `Higher quality tier than your current model.${note}`;
}

export function optimizeLine(line: LineInput, catalog: CatalogModel[], plan: PlanId, t: Toggles): LineResult {
  const current = catalog.find((m) => m.id === line.model);
  if (!current) return { ok: false, model: line.model, error: "Model not found." };
  const base = cost(current, line.workload);
  if (!base) return { ok: false, model: current.name, error: "Pricing for this model is incomplete." };

  const minRank = RANK[MIN_TIER[line.task][line.quality]];
  const floor = plan === "conservative" ? Math.max(minRank, tierOf(current)) : plan === "balanced" ? Math.max(minRank, RANK.Balanced) : minRank;
  const w = withToggles(line.workload, t);
  const pool = catalog.filter((m) => m.id !== current.id && m.tier && tierOf(m) >= floor && cost(m, w));

  // 1 downgrade: pick the model with the lowest cost after caching and batch, so levers favour the same model.
  let chosen = current;
  if (t.downgrade) for (const m of pool) if (cost(m, w)!.optimised < cost(chosen, w)!.optimised) chosen = m;
  const c = cost(chosen, w)!;
  const downgrade = base.list - c.list;
  // 2 caching and 3 batch are measured on the chosen model only (see cost-engine for the split of traffic).
  const afterLevers = c.optimised;

  // 4 routing: a share of requests moves to a cheaper model; only that share leaves the chosen model's spend.
  const share = PLANS[plan].routeShare;
  let routing = 0;
  let routedTo: CatalogModel | undefined;
  if (t.routing && line.quality !== "Must stay frontier") {
    const routeFloor = plan === "maximum" ? minRank : Math.max(minRank, RANK.Balanced);
    for (const m of catalog) {
      if (m.id === chosen.id || !m.tier || tierOf(m) < routeFloor) continue;
      const r = cost(m, { ...w, requests: w.requests * share });
      if (r && share * afterLevers - r.optimised > routing) {
        routing = share * afterLevers - r.optimised;
        routedTo = m;
      }
    }
  }
  const afterRouting = afterLevers - routing;
  // 5 committed capacity: flat discount on whatever spend remains.
  const committed = t.committed ? afterRouting * COMMITTED_DISCOUNT : 0;
  const optimised = afterRouting - committed;

  const alternatives = pool
    .map((m) => ({ m, c: cost(m, w)! }))
    .sort((a, b) => a.c.optimised - b.c.optimised)
    .slice(0, 3)
    .map(({ m, c: mc }) => ({ id: m.id, name: m.name, provider: m.provider, tier: m.tier, monthly: mc.optimised,
      difference: mc.optimised - base.list, tradeoff: tradeoff(m, current) }));

  const parts = [
    chosen.id !== current.id && `switch to ${chosen.name}${chosen.tier ? ` (${chosen.tier} tier)` : ""}`,
    c.cachingSaving > 0 && "cache the repeated prefix",
    c.batchSaving > 0 && "send waiting traffic through batch",
    routedTo && `route ${Math.round(share * 100)}% of requests to ${routedTo.name}`,
    committed > 0 && "use committed capacity",
  ].filter(Boolean);
  const reason = parts.length ? `${parts.map(String).join(", ").replace(/^./, (s) => s.toUpperCase())}.` : "Your current setup is already efficient for these settings.";

  return { ok: true, baseline: base.list, optimised, current, chosen, routedTo, routeShare: share,
    contributions: { downgrade, caching: c.cachingSaving, batch: c.batchSaving, routing, committed }, alternatives, reason };
}

export function optimizeAll(lines: LineInput[], catalog: CatalogModel[], plan: PlanId, t: Toggles) {
  const results = lines.map((l) => optimizeLine(l, catalog, plan, t));
  const ok = results.flatMap((r) => (r.ok ? [r] : []));
  const sum = (f: (r: (typeof ok)[number]) => number) => ok.reduce((s, r) => s + f(r), 0);
  const contributions: Contributions = { downgrade: sum((r) => r.contributions.downgrade), caching: sum((r) => r.contributions.caching),
    batch: sum((r) => r.contributions.batch), routing: sum((r) => r.contributions.routing), committed: sum((r) => r.contributions.committed) };
  const baseline = sum((r) => r.baseline);
  const optimised = sum((r) => r.optimised);
  return { results, baseline, optimised, monthlySaving: baseline - optimised, annualSaving: (baseline - optimised) * 12, contributions };
}
