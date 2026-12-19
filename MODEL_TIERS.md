# Model tiers (initial)

These tiers are used by `src/lib/tiers.ts`. Update both together.

## Method
Tiers come from the Artificial Analysis Intelligence Index v5, a general benchmark.
- **Frontier:** score 50 or higher
- **Balanced:** 25 to 49
- **Economy:** below 25, or no score found

These cut-offs are my own judgment. Scores are for the highest reasoning effort reported, which uses more output tokens, so a default setting may perform worse. Scores were collected from search results on 2026-12-17, mostly from mirrors. **Confirm each on the primary page before relying on it:** https://artificialanalysis.ai/leaderboards/models

## Placements
| Model | Score | Tier | Source |
|---|---|---|---|
| Claude Fable 5.2 | 65 | Frontier | [leaderboard](https://artificialanalysis.ai/leaderboards/models) |
| GPT-6.3 Astra | 64 | Frontier | [leaderboard](https://artificialanalysis.ai/leaderboards/models) |
| Gemini 4 Neon | 62 | Frontier | [AIverso](https://aiverso.net/compare/artificial-analysis-intelligence-index-v5) |
| Gemini 4 Carbon | 60 | Frontier | [AIverso](https://aiverso.net/compare/artificial-analysis-intelligence-index-v5) |
| GPT-6.2 Sol | 57 | Frontier | [AIverso](https://aiverso.net/compare/artificial-analysis-intelligence-index-v5) |
| Claude Sonnet 5.5 | 55 | Frontier | [AIverso](https://aiverso.net/compare/artificial-analysis-intelligence-index-v5) |
| Gemini 4 Hydrogen | 54 | Frontier | [AIverso](https://aiverso.net/compare/artificial-analysis-intelligence-index-v5) |
| Claude Haiku 5.5 | 37 | Balanced | [AIverso](https://aiverso.net/compare/artificial-analysis-intelligence-index-v5) |
| DeepSeek Flash (scored as V4.1 Flash) | 32 | Balanced | [AIverso](https://aiverso.net/compare/artificial-analysis-intelligence-index-v5) |
| GPT-6 Luna | 28 | Balanced | [AIverso](https://aiverso.net/compare/artificial-analysis-intelligence-index-v5) |
| Mistral Large 4 | 26 | Balanced | [AIverso](https://aiverso.net/compare/artificial-analysis-intelligence-index-v5) |
| DeepSeek V4 Pro (scored as 0813) | 23 | Economy | [Scholar Compass](https://scholarcompass.net/en/tasks/language-modeling/benchmarks/artificial-analysis-intelligence-index) |
| GPT-OSS 120B | 4 | Economy | [Scholar Compass](https://scholarcompass.net/en/tasks/language-modeling/benchmarks/artificial-analysis-intelligence-index) |
| GPT-OSS 20B, Qwen 3.8 27B, Mistral Small 4, Ministral 3 3B | none found | Economy (unrated) | none yet |

## Minimum tier by task
| Task | Must stay frontier | Good enough | Cheapest that works |
|---|---|---|---|
| Chat | Frontier | Balanced | Economy |
| Classification or extraction | Frontier | Economy | Economy |
| Summarisation | Frontier | Balanced | Economy |
| Code generation | Frontier | Frontier | Balanced |
| RAG or Q&A | Frontier | Balanced | Economy |
| Agentic or multi-step | Frontier | Frontier | Balanced |

## Where judgment was used
- One general score stands in for all six tasks. Task-specific benchmarks (coding, agentic) should replace it.
- Unrated models need a source before they can be recommended.
- DeepSeek V4 Pro scores below DeepSeek Flash here despite costing more.