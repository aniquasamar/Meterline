# Meterline: LLM Cost Optimizer

A free web app for engineers and founders who pay for LLM APIs. Describe each workload and see the monthly bill, what caching and batch pricing would save, and which models cost less.

> **Status: work in progress (Day 2 of 6).**

## Working now
- Several workload lines, saved across page reloads
- Monthly cost at list price for each line
- Caching and batch savings on the current model
- Up to three lower-priced models per line (price only, quality not yet compared)

## Not built yet
Plain-English intake, quality-based recommendations, routing, committed discount, savings chart, email capture and report email, rate limiting, shareable reports.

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
[Architecture](ARCHITECTURE.md) · [Pricing sources](PRICING_SOURCES.md) · [Model tiers](MODEL_TIERS.md) · [Tests](TESTS.md) · [Build log](BUILD_LOG.md)