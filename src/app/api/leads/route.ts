import { NextRequest, NextResponse } from "next/server";
import { sendReportEmail } from "@/lib/email";
import { LeadSchema } from "@/lib/lead";
import { clientIp, dbRateLimit } from "@/lib/limits";
import { supabaseAdmin } from "@/lib/supabase";

const respond = (message: string, status: number, extra = {}) => NextResponse.json({ message, ...extra }, { status });

export async function POST(request: NextRequest) {
  if (Number(request.headers.get("content-length") ?? 0) > 5_000) return respond("Request too large.", 413);
  const body = LeadSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return respond(body.error.issues[0]?.message ?? "Check the form.", 400);
  const limit = await dbRateLimit(clientIp(request.headers), "lead", 5, 3600);
  if (limit === "limited") return respond("Too many submissions. Try again later.", 429);
  if (limit === "error") return respond("The service is not set up correctly. Check the server log.", 503);
  try {
    const { data: report, error } = await supabaseAdmin.from("reports").select("id, monthly_saving").eq("public_id", body.data.publicId).maybeSingle();
    if (error) throw error;
    if (!report) return respond("Report not found.", 404);
    const d = body.data;
    const { error: insertError } = await supabaseAdmin.from("leads").insert({ report_id: report.id, email: d.email, company: d.company || null,
      role: d.role || null, spend_band: d.spend ?? null, wants_call: d.wantsCall ?? false, wants_alerts: d.wantsAlerts ?? false });
    // 23505 = this email already saved for this report, which is fine.
    if (insertError && insertError.code !== "23505") throw insertError;
    const url = `${process.env.APP_URL ?? new URL(request.url).origin}/r/${d.publicId}`;
    const emailed = await sendReportEmail(d.email, url, Number(report.monthly_saving));
    return NextResponse.json({ saved: true, emailed, url, message: emailed ? "Saved. We emailed you the report link." : "Saved. We could not send the email, but your report link still works." });
  } catch (e) {
    console.error(e);
    return respond("Could not save your details. Try again shortly.", 500);
  }
}
