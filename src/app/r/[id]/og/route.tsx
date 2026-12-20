import { ImageResponse } from "next/og";
import { getSnapshot } from "@/lib/reports-db";

const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const s = await getSnapshot((await ctx.params).id);
  const big = s ? `${money(s.totals.annualSaving)} a year` : "Meterline";
  const sub = s ? `${money(s.totals.baseline)} → ${money(s.totals.optimised)} a month in LLM spend` : "LLM Cost Optimizer";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#0d6353", color: "#fff" }}>
        <div style={{ fontSize: 36 }}>Meterline LLM Cost Optimizer</div>
        <div style={{ fontSize: 120, fontWeight: 700, marginTop: 24 }}>{s ? `Save ${big}` : big}</div>
        <div style={{ fontSize: 44, marginTop: 16 }}>{sub}</div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
