/** Sends the report link with Resend. Returns false instead of throwing. */
export async function sendReportEmail(to: string, url: string, monthlySaving: number) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("RESEND_API_KEY is not set, so no email was sent.");
    return false;
  }
  const saving = monthlySaving.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(10000),
      body: JSON.stringify({ from: process.env.RESEND_FROM ?? "Meterline <onboarding@resend.dev>", to, subject: "Your LLM cost report",
        text: `Your Meterline report estimates savings of about ${saving} a month.\n\nView and share it: ${url}\n\nEstimates use published list prices and stated assumptions.` }),
    });
    if (!res.ok) console.error("Resend rejected the email:", res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.error("Resend request failed:", e);
    return false;
  }
}
