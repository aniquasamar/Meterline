import { describe, expect, it } from "vitest";
import { extractWorkload, MANUAL_MESSAGE, parseExtraction } from "./extract";
import { CalculateSchema } from "./workload";

const ids = new Set(["gpt-6.2-sol"]);
const line = { model: "gpt-6.2-sol", task: "Chat", quality: "Good enough is fine", requests: 40000, inputTokens: 2000,
  outputTokens: 300, cachedPct: 60, batchPct: 0, inferred: ["inputTokens", "cachedPct"] };
const reply = (body: unknown) => async () => new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(body) } }] }));
const opts = { apiKey: "k", model: "m" };

describe("LLM output validation", () => {
  it("accepts a valid extraction and keeps the inferred markers", () => {
    const r = parseExtraction(JSON.stringify({ lines: [line] }), ids);
    expect(r.ok && r.lines[0].inferred).toEqual(["inputTokens", "cachedPct"]);
  });
  it("rejects out-of-range or malformed output", () => {
    expect(parseExtraction(JSON.stringify({ lines: [{ ...line, cachedPct: 150 }] }), ids).ok).toBe(false);
    expect(parseExtraction("not json", ids).ok).toBe(false);
  });
  it("blanks a model id that is not in the database", () => {
    const r = parseExtraction(JSON.stringify({ lines: [{ ...line, model: "gpt-9" }] }), ids);
    expect(r.ok && r.lines[0].model).toBe("");
  });
});

describe("AI intake fallback", () => {
  it("falls back to the manual form on an HTTP error", async () => {
    const r = await extractWorkload("x", [], { ...opts, fetchImpl: async () => new Response("no", { status: 500 }) });
    expect(r).toEqual({ ok: false, message: MANUAL_MESSAGE });
  });
  it("falls back when the request fails or times out", async () => {
    const r = await extractWorkload("x", [], { ...opts, fetchImpl: async () => { throw new Error("timeout"); } });
    expect(r.ok).toBe(false);
  });
  it("returns lines when the model answers correctly", async () => {
    const r = await extractWorkload("x", [...ids], { ...opts, fetchImpl: reply({ lines: [line] }) as typeof fetch });
    expect(r.ok).toBe(true);
  });
});

describe("provider settings", () => {
  it("sends the request to the configured base URL with a bearer key", async () => {
    let seen: { url: string; auth: string | null } = { url: "", auth: null };
    const fetchImpl = (async (url: string, init: RequestInit) => {
      seen = { url, auth: new Headers(init.headers).get("Authorization") };
      return new Response("{}", { status: 500 });
    }) as unknown as typeof fetch;
    await extractWorkload("x", [], { ...opts, baseUrl: "https://example.test/v1/", fetchImpl });
    expect(seen).toEqual({ url: "https://example.test/v1/chat/completions", auth: "Bearer k" });
  });
});

describe("workload input validation", () => {
  const form = { model: "m", task: "Chat", quality: "Must stay frontier", requests: "10", inputTokens: "5", outputTokens: "5", cachedPct: "0", batchPct: "0" };
  it("accepts form strings and rejects negative values", () => {
    expect(CalculateSchema.safeParse({ lines: [form] }).success).toBe(true);
    expect(CalculateSchema.safeParse({ lines: [{ ...form, requests: "-1" }] }).success).toBe(false);
  });
});
