"use client";

import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import ShareBox from "./ShareBox";
import { optimizeAll, PLANS, type CatalogModel, type LineInput, type PlanId, type Toggles } from "@/lib/optimizer";

const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: Math.abs(n) < 100 ? 2 : 0 });
const LEVERS: [keyof Toggles, string][] = [["downgrade", "Model downgrade"], ["caching", "Prompt caching"], ["batch", "Batch pricing"], ["routing", "Routing"], ["committed", "Committed capacity (assumed 20%)"]];

export default function Dashboard({ lines, catalog }: { lines: LineInput[]; catalog: CatalogModel[] }) {
  const [plan, setPlan] = useState<PlanId>("balanced");
  const [toggles, setToggles] = useState<Toggles>(PLANS.balanced.toggles);
  const r = useMemo(() => optimizeAll(lines, catalog, plan, toggles), [lines, catalog, plan, toggles]);
  const planDefault = useMemo(() => optimizeAll(lines, catalog, plan, PLANS[plan].toggles), [lines, catalog, plan]);
  const customised = LEVERS.some(([k]) => toggles[k] !== PLANS[plan].toggles[k]);
  const chart = LEVERS.map(([k, label]) => ({ lever: label.split(" (")[0], saving: Math.round(r.contributions[k] * 100) / 100 }));

  return (
    <section className="dash" aria-label="Results">
      <fieldset className="plans">
        <legend>Optimization plan</legend>
        {(Object.keys(PLANS) as PlanId[]).map((id) => (
          <label key={id} className="plan">
            <input type="radio" name="plan" checked={plan === id} onChange={() => { setPlan(id); setToggles(PLANS[id].toggles); }} />
            <strong>{PLANS[id].label}</strong>
            <span>{PLANS[id].summary}</span>
          </label>
        ))}
      </fieldset>
      <fieldset className="toggles">
        <legend>Optimizations (switch off to see their effect)</legend>
        {LEVERS.map(([k, label]) => (
          <label key={k}><input type="checkbox" checked={toggles[k]} onChange={(e) => setToggles({ ...toggles, [k]: e.target.checked })} /> {label}</label>
        ))}
      </fieldset>

      <div className="heads" aria-live="polite">
        <div><span>Current monthly spend</span><b>{money(r.baseline)}</b></div>
        <div><span>Optimised monthly spend</span><b>{money(r.optimised)}</b></div>
        <div><span>Annual savings</span><b>{money(r.annualSaving)}</b></div>
      </div>
      <p>
        You would save <strong>{money(r.monthlySaving)}</strong> a month.
        {customised && ` Your customised settings compare with ${money(planDefault.monthlySaving)} a month for the plain ${PLANS[plan].label} plan.`}
      </p>
      {r.monthlySaving > 1000 && (
        <p className="callout">This is a large saving. Meterline sells committed API capacity and runs a routing gateway, so it can help you capture more of it.</p>
      )}
      {r.monthlySaving < 50 && (
        <p className="callout">We found little to save here, so your setup is already efficient for these settings. We would rather say that than invent savings.</p>
      )}

      <h2>Where the savings come from</h2>
      <div role="img" aria-label={`Savings by optimization: ${chart.map((c) => `${c.lever} ${money(c.saving)}`).join(", ")}`} style={{ height: 240 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chart} margin={{ left: 8, right: 8 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="lever" tick={{ fontSize: 12 }} />
            <YAxis tickFormatter={(v) => money(Number(v))} width={70} tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v) => money(Number(v))} />
            <Bar dataKey="saving" fill="#0d6353" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <ShareBox lines={lines} plan={plan} toggles={toggles} monthlySaving={r.monthlySaving} />

      <h2>Workloads</h2>
      {r.results.map((l, i) =>
        !l.ok ? (
          <article key={i} className="wl"><h3>Workload {i + 1}: {l.model}</h3><p className="error">{l.error} It is left out of the totals.</p></article>
        ) : (
          <article key={i} className="wl">
            <h3>Workload {i + 1}: {l.current.name}</h3>
            <p>{money(l.baseline)} a month now → {money(l.optimised)} ({money(l.baseline - l.optimised)} saved). {l.reason}</p>
            {!l.current.tier && <p className="note">Your current model has no quality tier yet, so quality is not compared.</p>}
            {l.alternatives.length > 0 && (
              <div className="scroll">
                <table>
                  <caption>Cheapest eligible alternatives (cost includes caching and batch)</caption>
                  <thead><tr><th scope="col">Model</th><th scope="col">Tier</th><th scope="col">Monthly</th><th scope="col">Versus now</th><th scope="col">Trade-off</th></tr></thead>
                  <tbody>
                    {l.alternatives.map((a) => (
                      <tr key={a.id}><th scope="row">{a.name} <small>({a.provider})</small></th><td>{a.tier}</td><td>{money(a.monthly)}</td>
                        <td>{a.difference <= 0 ? `${money(-a.difference)} less` : `${money(a.difference)} more`}</td><td>{a.tradeoff}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </article>
        ),
      )}
      <p className="note">
        Savings are applied in order (downgrade, caching, batch, routing, committed capacity), each on the spend left by the one before. Quality tiers come from one
        general benchmark and are a starting point, not a guarantee. Estimates assume 90% of the repeated prefix is read from cache, and a flat 20% committed-capacity discount.
      </p>
    </section>
  );
}
