# Pricing sources

All prices are USD per 1M tokens. Values match `pricing_corrected.csv`; update this file whenever the database changes.

**Confirmed** means checked against the provider's own page. **To confirm** means not yet checked that way; do that before launch and update the date.

## Anthropic
- Claude Fable 5.2: input $8 / output $40 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16 (to confirm)
  - Prompt caching: write $10 / read $0.2 / 1h write $16 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16 (to confirm)
  - Batch: input $4 / output $20 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16 (to confirm)
- Claude Haiku 5.5: input $0.1 / output $0.5 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16 (to confirm)
  - Prompt caching: write $0.125 / read $0.01 / 1h write $0.2 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16 (to confirm)
  - Batch: input $0.05 / output $0.25 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16 (to confirm)
  - Above 100,000 input tokens per request: input $0.5 / output $2.5 / cache read $0.05 / cache write $0.625 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16 (to confirm)
- Claude Sonnet 5.5: input $2 / output $10 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16 (to confirm)
  - Prompt caching: write $2.5 / read $0.1 / 1h write $4 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16 (to confirm)
  - Batch: input $1 / output $5 — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16 (to confirm)

## DeepSeek
- DeepSeek Flash (off-peak): input $0.15 / output $0.6 — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16 (to confirm)
  - Prompt caching: read $0.003 — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16 (to confirm)
- DeepSeek Flash (peak): input $0.3 / output $1.2 — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16 (to confirm)
  - Prompt caching: read $0.006 — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16 (to confirm)
- DeepSeek V4 Pro (off-peak): input $0.66 / output $1.98 — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16 (to confirm)
  - Prompt caching: read $0.022 — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16 (to confirm)
- DeepSeek V4 Pro (peak): input $1.32 / output $3.96 — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16 (to confirm)
  - Prompt caching: read $0.044 — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-16 (to confirm)

## Google
- Gemini 4 Carbon: input $4 / output $20 — https://aistudio.google.com/docs/pricing — checked 2026-12-17 (confirmed)
  - Prompt caching: read $0.2 — https://aistudio.google.com/docs/pricing — checked 2026-12-17 (confirmed)
  - Batch: input $2 / output $10 — https://aistudio.google.com/docs/pricing — checked 2026-12-17 (confirmed)
- Gemini 4 Hydrogen: input $1.5 / output $7.5 — https://aistudio.google.com/docs/pricing — checked 2026-12-17 (confirmed)
  - Prompt caching: read $0.075 — https://aistudio.google.com/docs/pricing — checked 2026-12-17 (confirmed)
  - Batch: input $0.75 / output $3.75 — https://aistudio.google.com/docs/pricing — checked 2026-12-17 (confirmed)
- Gemini 4 Neon: input $3 / output $15 — https://aistudio.google.com/docs/pricing — checked 2026-12-17 (confirmed)
  - Prompt caching: read $0.15 — https://aistudio.google.com/docs/pricing — checked 2026-12-17 (confirmed)
  - Batch: input $1.5 / output $7.5 — https://aistudio.google.com/docs/pricing — checked 2026-12-17 (confirmed)

## Groq
- GPT-OSS 120B: input $0.15 / output $0.6 — https://console.groq.com/docs/models — checked 2026-12-16 (to confirm)
- GPT-OSS 20B: input $0.075 / output $0.3 — https://console.groq.com/docs/models — checked 2026-12-16 (to confirm)
- Qwen 3.8 27B: input $0.8 / output $4 — https://console.groq.com/docs/model/qwen/qwen3.8-27b — checked 2026-12-16 (to confirm)

## Mistral
- Ministral 3 (3B): input $0.1 / output $0.1 — https://docs.mistral.ai/inference/pricing — checked 2026-12-17 (confirmed)
- Mistral Large 4: input $0.7 / output $2.1 — https://docs.mistral.ai/inference/pricing — checked 2026-12-17 (confirmed)
  - Prompt caching: read $0.07 — https://docs.mistral.ai/inference/pricing — checked 2026-12-17 (confirmed)
- Mistral Small 4: input $0.15 / output $0.6 — https://docs.mistral.ai/inference/pricing — checked 2026-12-17 (confirmed)

## OpenAI
- GPT-6 Luna: input $0.1 / output $0.5 — https://developers.openai.com/api/docs/pricing — checked 2026-12-16 (to confirm)
  - Prompt caching: write $0.125 / read $0.01 / 12h write $0.25 — https://developers.openai.com/api/docs/pricing — checked 2026-12-16 (to confirm)
  - Batch: input $0.05 / output $0.25 — https://developers.openai.com/api/docs/pricing — checked 2026-12-16 (to confirm)
  - Above 272,000 input tokens per request: input $0.2 / output $0.75 / cache read $0.02 / cache write $0.25 — https://developers.openai.com/api/docs/pricing — checked 2026-12-16 (to confirm)
- GPT-6.2 Sol: input $2 / output $10 — https://developers.openai.com/api/docs/pricing — checked 2026-12-17 (confirmed)
  - Prompt caching: write $2.5 / read $0.1 / 12h write $5 — https://developers.openai.com/api/docs/pricing — checked 2026-12-17 (confirmed)
  - Batch: input $1 / output $5 — https://developers.openai.com/api/docs/pricing — checked 2026-12-17 (confirmed)
  - Above 272,000 input tokens per request: input $4 / output $15 / cache read $0.2 / cache write $5 — https://developers.openai.com/api/docs/pricing — checked 2026-12-17 (confirmed)
- GPT-6.3 Astra: input $8 / output $40 — https://developers.openai.com/api/docs/pricing — checked 2026-12-17 (confirmed)
  - Prompt caching: write $10 / read $0.4 / 12h write $20 — https://developers.openai.com/api/docs/pricing — checked 2026-12-17 (confirmed)
  - Batch: input $4 / output $20 — https://developers.openai.com/api/docs/pricing — checked 2026-12-17 (confirmed)
  - Above 272,000 input tokens per request: input $16 / output $60 / cache read $0.8 / cache write $20 — https://developers.openai.com/api/docs/pricing — checked 2026-12-17 (confirmed)

## Notes
- Claude Fable 5.2 cache read needs particular checking.
- GPT-6 Luna long-prompt rates came from a third-party source.
- No batch price is stored for Mistral, Groq or DeepSeek.
- Gemini 4 cache-write pricing changes on 2027-01-12: https://opentools.ai/news/gemini-4-cache-write-pricing-january-12-opt-out-cache-control-guide
- DeepSeek has two models here, not flagship, mid and small.