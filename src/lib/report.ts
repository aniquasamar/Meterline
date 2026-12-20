import type { Contributions, LineInput, PlanId, Toggles, optimizeAll } from "./optimizer";

/** The public part of a report. It never contains contact details. */
export type Snapshot = {
  version: 1; plan: PlanId; toggles: Toggles;
  totals: { baseline: number; optimised: number; monthlySaving: number; annualSaving: number };
  contributions: Contributions;
  lines: { task: string; quality: string; requests: number; inputTokens: number; outputTokens: number; cachedPct: number; batchPct: number;
    current: string; provider: string; baseline: number; optimised: number; recommended: string; routedTo: string | null; routeShare: number;
    reason: string; contributions: Contributions }[];
};

export function toSnapshot(plan: PlanId, toggles: Toggles, inputs: LineInput[], r: ReturnType<typeof optimizeAll>): Snapshot {
  const lines = r.results.flatMap((l, i) => {
    if (!l.ok) return [];
    const w = inputs[i].workload;
    return [{ task: inputs[i].task, quality: inputs[i].quality, requests: w.requests, inputTokens: w.inputTokens, outputTokens: w.outputTokens,
      cachedPct: w.cachedShare * 100, batchPct: w.batchShare * 100, current: l.current.name, provider: l.current.provider, baseline: l.baseline,
      optimised: l.optimised, recommended: l.chosen.name, routedTo: l.routedTo?.name ?? null, routeShare: l.routeShare, reason: l.reason, contributions: l.contributions }];
  });
  return { version: 1, plan, toggles, totals: { baseline: r.baseline, optimised: r.optimised, monthlySaving: r.monthlySaving, annualSaving: r.annualSaving },
    contributions: r.contributions, lines };
}

/** Quote a cell, and stop spreadsheets from running text that starts like a formula. */
export function csvCell(v: string | number) {
  let s = typeof v === "number" ? String(Math.round(v * 100) / 100) : v;
  if (typeof v === "string" && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const LABELS: [keyof Contributions, string][] = [["downgrade", "Model downgrade"], ["caching", "Prompt caching"], ["batch", "Batch pricing"], ["routing", "Routing"], ["committed", "Committed capacity"]];

export function toCsv(s: Snapshot) {
  const head = ["Workload", "Task", "Quality requirement", "Current model", "Requests per month", "Input tokens", "Output tokens", "Current monthly cost", "Optimised monthly cost",
    "Monthly saving", "Recommended model", "Routed to", "Applied optimizations", ...LABELS.map(([, l]) => `${l} saving`)];
  const rows = s.lines.map((l, i) => [i + 1, l.task, l.quality, l.current, l.requests, l.inputTokens, l.outputTokens, l.baseline, l.optimised, l.baseline - l.optimised,
    l.recommended, l.routedTo ? `${l.routedTo} (${Math.round(l.routeShare * 100)}%)` : "", LABELS.filter(([k]) => l.contributions[k] > 0.005).map(([, n]) => n).join("; "),
    ...LABELS.map(([k]) => l.contributions[k])]);
  rows.push(["Total", "", "", "", "", "", "", s.totals.baseline, s.totals.optimised, s.totals.monthlySaving, "", "", "", ...LABELS.map(([k]) => s.contributions[k])]);
  return "\uFEFF" + [head, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
}
