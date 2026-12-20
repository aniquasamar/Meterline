# Meterline: LLM Cost Optimizer

A free web app for engineers and founders who pay for LLM APIs. Describe each workload and see the monthly bill, what caching and batch pricing would save, and which models cost less.

> **Status: work in progress (Day 5 of 6).**

## Working now
- Several workload lines, saved across page reloads
- Plain-English intake: AI fills the form, marks its guesses, and you review before calculating. If the AI fails or is off, the manual form still works
- Three plans (Conservative, Balanced, Maximum savings) with switches for each optimization
- Current and optimised monthly spend, annual savings and a savings-by-lever chart
- Save and share: a public report link with a share image, CSV download, and email capture with a report email
- Per-workload breakdown with up to three eligible alternatives and their trade-offs

## Not built yet
Deployment, Lighthouse checks, and the remaining documents.

## Quick start
Needs Node.js 22 and a Supabase project with `providers`, `models` and `model_pricing` tables filled in.

```bash
npm install
# create .env.local with the two variables below
npm run dev        # http://localhost:3000
```

| Variable | Purpose |
|---|---|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SECRET_KEY` | Server-only secret key. Never prefix it with `NEXT_PUBLIC_` |
| `GEMINI_API_KEY` | Optional. Google AI Studio key. Without it, AI intake is off |
| `LLM_MODEL` | Optional. Defaults to `gemini-4-hydrogen` |
| `RESEND_API_KEY` | Optional. Sends the report email. Without it, leads are saved but no email goes out |
| `RESEND_FROM` | Optional. Sender address. Defaults to Resend's test sender, which can only email your own account until you verify a domain |
| `APP_URL` | Your public URL, used in links and share images |
| `RATE_LIMIT_SALT` | Optional. Any random string, used when hashing IPs |
| `LLM_BASE_URL` | Optional. Defaults to Google's OpenAI-compatible endpoint |
| `DAILY_LLM_CALL_CAP` | Optional. Defaults to 2000 intake calls per day |

Also run `llm_usage.sql` and `day5.sql` once in the Supabase SQL editor.

Checks: `npm run lint`, `npm run typecheck`, `npm test`.

## Deploy
Import the repository into Vercel, add the two variables, then deploy.

**Live URL:** _to be added_

## Screenshots and demo
_To be added: at least 3 screenshots and the demo video link._

## Decisions
1. **Cost math is deterministic code, not an LLM.** Results are repeatable and testable, at the price of having to model each pricing rule by hand.
2. **Batch and caching are not stacked on the same requests.** This can understate savings where a provider allows both, but never counts a saving twice.
3. **A missing cache price means no discount.** The alternative, hiding the model, silently removed options.
4. **Time-of-day pricing uses the peak rate.** Estimates may be higher than the real bill, but are not flattering.
5. **Prices live in the database with a source and verification status.** Updates need no deploy, but the data has to be checked separately from the code.

## Documentation
[Architecture](ARCHITECTURE.md) · [Prompts](PROMPTS.md) · [Pricing sources](PRICING_SOURCES.md) · [Model tiers](MODEL_TIERS.md) · [Tests](TESTS.md) · [Build log](BUILD_LOG.md)