"use client";

import { FormEvent, useEffect, useState } from "react";
import { MAX_INTAKE_CHARS, QUALITY, TASKS } from "@/lib/constants";
import { CalculateSchema } from "@/lib/workload";
import type { CatalogModel, LineInput } from "@/lib/optimizer";
import Dashboard from "./Dashboard";

type Line = { model: string; task: string; quality: string; requests: string; inputTokens: string; outputTokens: string; cachedPct: string; batchPct: string; inferred?: string[] };

const KEY = "meterline-lines";
const blank: Line = { model: "", task: "Chat", quality: "Good enough is fine", requests: "40000", inputTokens: "1500", outputTokens: "300", cachedPct: "50", batchPct: "0" };
const NUMBERS = [
  ["requests", "Requests per month"],
  ["inputTokens", "Input tokens per request"],
  ["outputTokens", "Output tokens per request"],
  ["cachedPct", "Repeated prefix (% of input)"],
  ["batchPct", "Can wait 24 hours (% of requests)"],
] as const;

export default function Home() {
  const [models, setModels] = useState<CatalogModel[]>([]);
  const [lines, setLines] = useState<Line[]>([blank]);
  const [analysed, setAnalysed] = useState<LineInput[] | null>(null);
  const [error, setError] = useState("");
  const [restored, setRestored] = useState(false);
  const [text, setText] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [aiNote, setAiNote] = useState("");
  const [reviewing, setReviewing] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (Array.isArray(saved) && saved.length) setLines(saved.map((l) => ({ ...blank, ...l })));
    } catch {}
    setRestored(true);
    fetch("/api/calculate")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.message);
        setModels(d.models);
      })
      .catch(() => setError("Could not load models. Reload the page to try again."));
  }, []);

  useEffect(() => {
    if (!restored) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {}
  }, [lines, restored]);

  function change(next: Line[]) {
    setLines(next);
    setAnalysed(null);
  }
  const edit = (i: number, patch: Partial<Line>) =>
    change(lines.map((l, j) => (j === i ? { ...l, ...patch, inferred: (l.inferred ?? []).filter((f) => !(f in patch)) } : l)));

  async function describe(e: FormEvent) {
    e.preventDefault();
    setAiBusy(true);
    setAiNote("");
    try {
      const r = await fetch("/api/intake", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
      const d = await r.json();
      if (d.ok) {
        change(d.lines);
        setReviewing(true);
      } else setAiNote(d.message ?? "Please fill in the form below.");
    } catch {
      setAiNote("We could not reach the AI service, so please fill in the form below.");
    } finally {
      setAiBusy(false);
    }
  }
  const tag = (line: Line, f: string) => (line.inferred?.includes(f) ? <span className="tag">estimated by AI</span> : null);

  function submit(e: FormEvent) {
    e.preventDefault();
    const parsed = CalculateSchema.safeParse({ lines });
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      setError(`${typeof issue.path[1] === "number" ? `Workload ${issue.path[1] + 1}: ` : ""}${issue.message}`);
      return;
    }
    setError("");
    setAnalysed(parsed.data.lines.map((l) => ({ model: l.model, task: l.task, quality: l.quality,
      workload: { requests: l.requests, inputTokens: l.inputTokens, outputTokens: l.outputTokens, cachedShare: l.cachedPct / 100, batchShare: l.batchPct / 100 } })));
  }

  return (
    <>
      <header className="top">
        <strong>Meterline</strong>
      </header>
      <main>
        <h1>What is your LLM bill, and how much of it can you avoid?</h1>
        <p className="lede">Add each job your product sends to a model. No sign-up needed.</p>
        <form className="intake" onSubmit={describe}>
          <label>
            Or describe your workload in your own words
            <textarea rows={3} required minLength={10} maxLength={MAX_INTAKE_CHARS} value={text} onChange={(e) => setText(e.target.value)}
              placeholder="We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets." />
          </label>
          <button disabled={aiBusy}>{aiBusy ? "Reading" : "Fill in the form"}</button>
          {aiNote && <p role="status" className="error">{aiNote}</p>}
        </form>
        {reviewing && <p role="status" className="review">Review the values below before calculating. Fields marked “estimated by AI” are guesses, so please correct them.</p>}
        <div>
          <form onSubmit={submit}>
            {lines.map((line, i) => (
              <fieldset key={i}>
                <legend>Workload {i + 1}</legend>
                <label className="wide">
                  Current model {tag(line, "model")}
                  <select required value={line.model} onChange={(e) => edit(i, { model: e.target.value })}>
                    <option value="">{models.length ? "Choose a model" : "Loading models"}</option>
                    {models.map((m) => <option key={m.id} value={m.id}>{m.provider}: {m.name}</option>)}
                  </select>
                </label>
                <label>
                  Task {tag(line, "task")}
                  <select value={line.task} onChange={(e) => edit(i, { task: e.target.value })}>
                    {TASKS.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </label>
                <label>
                  Quality needed {tag(line, "quality")}
                  <select value={line.quality} onChange={(e) => edit(i, { quality: e.target.value })}>
                    {QUALITY.map((q) => <option key={q}>{q}</option>)}
                  </select>
                </label>
                {NUMBERS.map(([field, label]) => (
                  <label key={field}>
                    {label} {tag(line, field)}
                    <input type="number" inputMode="numeric" required min="0" max={field.endsWith("Pct") ? 100 : 1e9}
                      value={line[field]} onChange={(e) => edit(i, { [field]: e.target.value })} />
                  </label>
                ))}
                {lines.length > 1 && (
                  <button type="button" className="link" onClick={() => change(lines.filter((_, j) => j !== i))}>Remove workload {i + 1}</button>
                )}
              </fieldset>
            ))}
            <div className="actions">
              <button>Calculate costs</button>
              <button type="button" className="secondary" disabled={lines.length >= 10} onClick={() => change([...lines, blank])}>Add workload</button>
              <button type="button" className="link" onClick={() => change([blank])}>Clear form</button>
            </div>
            {error && <p role="alert" className="error">{error}</p>}
          </form>

        </div>
        {analysed && <Dashboard lines={analysed} catalog={models} />}
      </main>
    </>
  );
}
