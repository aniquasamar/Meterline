import { z } from "zod";
import { FIELDS, QUALITY, TASKS } from "./constants";

const count = z.number().min(0).max(1e9);
const pct = z.number().min(0).max(100);
const shared = { task: z.enum(TASKS), quality: z.enum(QUALITY) };

/** Lines sent by the form. Numbers arrive as strings, so they are coerced. */
export const LineSchema = z.object({
  model: z.string().min(1, "Choose a model"),
  ...shared,
  requests: z.coerce.number().pipe(count),
  inputTokens: z.coerce.number().pipe(count),
  outputTokens: z.coerce.number().pipe(count),
  cachedPct: z.coerce.number().pipe(pct),
  batchPct: z.coerce.number().pipe(pct),
});
export const CalculateSchema = z.object({ lines: z.array(LineSchema).min(1).max(10) });

/** What the LLM must return. Numbers must already be numbers. */
export const ExtractionSchema = z.object({
  lines: z.array(z.object({
    model: z.string().nullable(), ...shared,
    requests: count, inputTokens: count, outputTokens: count, cachedPct: pct, batchPct: pct,
    inferred: z.array(z.enum(FIELDS)),
  })).min(1).max(10),
});
