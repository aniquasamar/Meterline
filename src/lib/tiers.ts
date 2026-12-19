import type { QUALITY, TASKS } from "./constants";

export type Tier = "Frontier" | "Balanced" | "Economy";
export const RANK: Record<Tier, number> = { Frontier: 3, Balanced: 2, Economy: 1 };

/** From MODEL_TIERS.md. Models missing here are unrated and are never recommended. */
export const MODEL_TIER: Record<string, Tier> = {
  "claude-fable-5-2": "Frontier", "gpt-6.3-astra": "Frontier", "gemini-4-neon": "Frontier", "gemini-4-carbon": "Frontier",
  "gpt-6.2-sol": "Frontier", "claude-sonnet-5-5": "Frontier", "gemini-4-hydrogen": "Frontier",
  "claude-haiku-5-5": "Balanced", "deepseek-flash": "Balanced", "gpt-6-luna": "Balanced", "mistral-large-4-0": "Balanced",
  "deepseek-v4-pro": "Economy", "openai/gpt-oss-120b": "Economy",
};

type Task = (typeof TASKS)[number];
type Quality = (typeof QUALITY)[number];
const F: Tier = "Frontier", B: Tier = "Balanced", E: Tier = "Economy";
/** Minimum tier per task and quality requirement, from MODEL_TIERS.md. */
export const MIN_TIER: Record<Task, Record<Quality, Tier>> = {
  "Chat": { "Must stay frontier": F, "Good enough is fine": B, "Cheapest that works": E },
  "Classification or extraction": { "Must stay frontier": F, "Good enough is fine": E, "Cheapest that works": E },
  "Summarisation": { "Must stay frontier": F, "Good enough is fine": B, "Cheapest that works": E },
  "Code generation": { "Must stay frontier": F, "Good enough is fine": F, "Cheapest that works": B },
  "RAG or Q&A": { "Must stay frontier": F, "Good enough is fine": B, "Cheapest that works": E },
  "Agentic or multi-step": { "Must stay frontier": F, "Good enough is fine": F, "Cheapest that works": B },
};
