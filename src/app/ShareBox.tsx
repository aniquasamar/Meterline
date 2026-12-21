"use client";

import { FormEvent, useState } from "react";
import { SPEND_BANDS } from "@/lib/lead";
import type { LineInput, PlanId, Toggles } from "@/lib/optimizer";

export default function ShareBox({ lines, plan, toggles, monthlySaving }: { lines: LineInput[]; plan: PlanId; toggles: Toggles; monthlySaving: number }) {
  const [id, setId] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [fallbackUrl, setFallbackUrl] = useState("");
  const [f, setF] = useState({ email: "", company: "", role: "", spend: "", wantsCall: false, wantsAlerts: false, website: "" });
  const low = monthlySaving < 50;
  const high = monthlySaving > 1000;

  async function ensureReport() {
    if (id) return id;
    const r = await fetch("/api/reports", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan, toggles, lines: lines.map((l) => ({ model: l.model, task: l.task, quality: l.quality, requests: l.workload.requests,
        inputTokens: l.workload.inputTokens, outputTokens: l.workload.outputTokens, cachedPct: l.workload.cachedShare * 100, batchPct: l.workload.batchShare * 100 })) }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.message);
    setId(d.publicId);
    return d.publicId as string;
  }
  async function run(fn: (id: string) => Promise<void>) {
    setBusy(true);
    setNote("");
    try {
      await fn(await ensureReport());
    } catch (e) {
      setNote(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }
  // The link and CSV change whenever the plan changes, so the saved report is dropped when settings change.
  const key = JSON.stringify([plan, toggles, lines]);
  const [seen, setSeen] = useState(key);
  if (seen !== key) { setSeen(key); setId(""); setDone(false); setNote(""); setFallbackUrl(""); }

  const copy = () => run(async (pid) => { await navigator.clipboard.writeText(`${location.origin}/r/${pid}`); setNote("Link copied. Anyone with it sees models, volumes and savings, never your email."); });
  const csv = () => run(async (pid) => { window.open(`/api/reports/${pid}/csv`, "_self"); });
  const save = (e: FormEvent) => { e.preventDefault(); void run(async (pid) => {
    const r = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ publicId: pid, email: f.email,
      company: f.company || undefined, role: f.role || undefined, spend: f.spend || undefined, wantsCall: f.wantsCall, wantsAlerts: f.wantsAlerts, website: f.website }) });
    const d = await r.json();
    if (!r.ok) throw new Error(d.message);
    setDone(true);
    setNote(d.message);
    setFallbackUrl(d.emailed ? "" : d.url);
  }); };

  return (
    <section className="share" aria-label="Save and share">
      <h2>{low ? "Get told when prices drop for your stack" : "Save and share this report"}</h2>
      <div className="actions">
        <button type="button" className="secondary" disabled={busy} onClick={copy}>Copy share link</button>
        <button type="button" className="secondary" disabled={busy} onClick={csv}>Download CSV</button>
      </div>
      {!done && (
        <form onSubmit={save} className="leadform">
          <label>Email<input type="email" required maxLength={254} autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
          <label>Company (optional)<input maxLength={100} autoComplete="organization" value={f.company} onChange={(e) => setF({ ...f, company: e.target.value })} /></label>
          <label>Role (optional)<input maxLength={100} value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })} /></label>
          <label>Monthly LLM spend (optional)
            <select value={f.spend} onChange={(e) => setF({ ...f, spend: e.target.value })}><option value="">Prefer not to say</option>{SPEND_BANDS.map((b) => <option key={b}>{b}</option>)}</select>
          </label>
          <div className="hp" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} /></label></div>
          {high && <label className="check"><input type="checkbox" checked={f.wantsCall} onChange={(e) => setF({ ...f, wantsCall: e.target.checked })} /> I would like a call with Meterline about capturing these savings</label>}
          {low && <label className="check"><input type="checkbox" checked={f.wantsAlerts} onChange={(e) => setF({ ...f, wantsAlerts: e.target.checked })} /> Email me when prices drop for my stack</label>}
          <button disabled={busy}>{busy ? "Saving" : "Email me this report"}</button>
          <p className="note">We store your email with this report so we can send the link. Your email and company never appear on the public page.</p>
        </form>
      )}
      {note && <p role="status">{note}</p>}
      {fallbackUrl && <p>Open your report here: <a href={fallbackUrl}>{fallbackUrl}</a></p>}
    </section>
  );
}
