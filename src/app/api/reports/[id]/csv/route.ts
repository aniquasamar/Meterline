import { toCsv } from "@/lib/report";
import { getSnapshot } from "@/lib/reports-db";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const snapshot = await getSnapshot(id);
  if (!snapshot) return new Response("Not found", { status: 404 });
  return new Response(toCsv(snapshot), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="meterline-report-${id}.csv"` } });
}
