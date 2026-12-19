import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { MAX_INTAKE_CHARS } from "@/lib/constants";
import { extractWorkload, MANUAL_MESSAGE } from "@/lib/extract";
import { claimDailyCall, rateLimit } from "@/lib/limits";
import { loadModels } from "@/lib/models";

const Body = z.object({ text: z.string().trim().min(10, "Write a little more.").max(MAX_INTAKE_CHARS, `Keep it under ${MAX_INTAKE_CHARS} characters.`) });
const manual = (message = MANUAL_MESSAGE) => NextResponse.json({ ok: false, message });

export async function POST(request: NextRequest) {
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) return NextResponse.json({ ok: false, message: body.error.issues[0].message }, { status: 400 });
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (!rateLimit(ip)) return NextResponse.json({ ok: false, message: "Too many descriptions from your network. Please use the form below." }, { status: 429 });
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return manual("AI intake is switched off, so please use the form below.");
  if (!(await claimDailyCall(Number(process.env.DAILY_LLM_CALL_CAP ?? 2000)))) {
    return manual("AI intake has reached its daily limit, so please use the form below.");
  }
  try {
    const models = await loadModels();
    return NextResponse.json(await extractWorkload(body.data.text, models.map((m) => m.id), { apiKey, model: process.env.LLM_MODEL ?? "gemini-4-hydrogen", baseUrl: process.env.LLM_BASE_URL }));
  } catch (e) {
    console.error(e);
    return manual();
  }
}
