export const TASKS = ["Chat", "Classification or extraction", "Summarisation", "Code generation", "RAG or Q&A", "Agentic or multi-step"] as const;
export const QUALITY = ["Must stay frontier", "Good enough is fine", "Cheapest that works"] as const;
export const FIELDS = ["model", "task", "quality", "requests", "inputTokens", "outputTokens", "cachedPct", "batchPct"] as const;
export const MAX_INTAKE_CHARS = 1500;
