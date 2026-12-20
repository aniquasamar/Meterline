import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getSnapshot } from "@/lib/reports-db";

const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: Math.abs(n) < 100 ? 2 : 0 });
const LEVERS = [["downgrade", "Model downgrade"], ["caching", "Prompt caching"], ["batch", "Batch pricing"], ["routing", "Routing"], ["committed", "Committed capacity"]] as const;
type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const s = await getSnapshot(id);
  if (!s) return { title: "Report not found" };
  const title = `Save ${money(s.totals.annualSaving)} a year on LLM costs`;
  const description = `${money(s.totals.baseline)} → ${money(s.totals.optimised)} a month. Estimated with Meterline's free LLM Cost Optimizer.`;
  const images = [`/r/${id}/og`];
  return { title, description, openGraph: { title, description, type: "website", images }, twitter: { card: "summary_large_image", title, description, images } };
}

export default function Report({ params }: Props) {
  return (
    <Suspense fallback={<main className="dash"><p>Loading report</p></main>}>
      <ReportBody params={params} />
    </Suspense>
  );
}

async function ReportBody({ params }: Props) {
  const { id } = await params;
  const s = await getSnapshot(id);
  if (!s) notFound();
  return (
    <>
      <header className="top"><strong>Meterline</strong></header>
      <main className="dash">
        <h1>Save {money(s.totals.annualSaving)} a year on LLM costs</h1>
        <div className="heads">
          <div><span>Current monthly spend</span><b>{money(s.totals.baseline)}</b></div>
          <div><span>Optimised monthly spend</span><b>{money(s.totals.optimised)}</b></div>
          <div><span>Annual savings</span><b>{money(s.totals.annualSaving)}</b></div>
        </div>
        <h2>Where the savings come from</h2>
        <table><caption>Estimated monthly savings by optimization</caption><tbody>
          {LEVERS.map(([k, label]) => <tr key={k}><th scope="row">{label}</th><td>{money(s.contributions[k])}</td></tr>)}
        </tbody></table>
        <h2>Workloads</h2>
        {s.lines.map((l, i) => (
          <article key={i} className="wl">
            <h3>Workload {i + 1}: {l.current}</h3>
            <p>{l.task}. {l.requests.toLocaleString("en-US")} requests a month, {l.inputTokens.toLocaleString("en-US")} input and {l.outputTokens.toLocaleString("en-US")} output tokens each.</p>
            <p>{money(l.baseline)} a month now → {money(l.optimised)}. {l.reason}</p>
          </article>
        ))}
        <p className="note">Estimates use published list prices and stated assumptions, and this page never shows contact details.</p>
        <p><Link href="/">Run your own free estimate</Link></p>
      </main>
    </>
  );
}
