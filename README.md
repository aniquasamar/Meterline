# Meterline: LLM Cost Optimizer

A free web app for engineers and founders who pay for LLM APIs. Describe each workload and see the monthly bill, what caching and batch pricing would save, and which models cost less.

> **Status: MVP complete and deployed.**

## Working now
- Several workload lines, saved across page reloads
- Plain-English intake: AI fills the form, marks its guesses, and you review before calculating. If the AI fails or is off, the manual form still works
- Three plans (Conservative, Balanced, Maximum savings) with switches for each optimization
- Current and optimised monthly spend, annual savings and a savings-by-lever chart
- Save and share: a public report link with a share image, CSV download, and email capture with a report email
- Per-workload breakdown with up to three eligible alternatives and their trade-offs

## Not built yet
All six MVP features are built. The bonus features (live spot-check, usage import, price-change alerts, embeddable widget) are not.

## Quick start
Needs Node.js 22 and a Supabase project with `providers`, `models` and `model_pricing` tables filled in.

```bash
npm install
npm run dev        # http://localhost:3000
```
# create .env.local with the variables below
| Variable | Purpose |
|---|---|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SECRET_KEY` | Server-only secret key. Never prefix it with `NEXT_PUBLIC_` |
| `GEMINI_API_KEY` | Optional. Google AI Studio key. Without it, AI intake is off |
| `LLM_MODEL` | Optional. Defaults to `gemini-4-hydrogen` |
| `RESEND_API_KEY` | Optional. Sends the report email. Without it, leads are saved but no email goes out |
| `RESEND_FROM` | Optional. Sender address. Defaults to Resend's test sender, which can only email the account owner until a domain is verified |
| `APP_URL` | Your public URL, used in links and share images |
| `RATE_LIMIT_SALT` | Optional. Any random string, used when hashing IPs |
| `LLM_BASE_URL` | Optional. Defaults to Google's OpenAI-compatible endpoint |
| `DAILY_LLM_CALL_CAP` | Optional. Defaults to 2000 intake calls per day |

Also run `llm_usage.sql` and `day5.sql` once in the Supabase SQL editor.

Checks: `npm run lint`, `npm run typecheck`, `npm test`.

## Deploy
Import the repository into Vercel, add the two variables, then deploy.

**Live URL:** https://meterline-orpin.vercel.app/

## Lighthouse (mobile)
Run on the deployed URL on 2026-12-21, three runs:

| Run | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| 1 | 91 | 100 | 100 | 100 |
| 2 | 93 | 100 | 100 | 100 |
| 3 | 94 | 100 | 100 | 100 |

Targets were Performance 85, Accessibility 90 and Best Practices 90.

## Screenshots

**Describe a workload in plain English or fill in the form**
![Workload form with the plain-English box](screenshots/01-workload-form.png)

**Pick a plan, switch optimizations on and off, and see the savings**
![Results dashboard with plans, switches and headline numbers](screenshots/02-results-dashboard.png)

**See where the savings come from, then save or share the report**
![Savings chart and the save and share box](screenshots/03-savings-chart-and-share.png)

## Known limits
- **Report emails only reach the project owner.** No sending domain is verified in Resend, so its test sender can only deliver to the account owner. For every other visitor the lead is still saved, and the report link is shown on the page instead. Setting `RESEND_FROM` to an address on a verified domain removes this limit.
- AI intake has not been tested against many inputs, and the model quality tiers come from one general benchmark.

## Decisions
1. **Cost math is deterministic code, not an LLM.** Results are repeatable and testable, at the price of having to model each pricing rule by hand.
2. **Batch and caching are not stacked on the same requests.** This can understate savings where a provider allows both, but never counts a saving twice.
3. **A missing cache price means no discount.** The alternative, hiding the model, silently removed options.
4. **Time-of-day pricing uses the peak rate.** Estimates may be higher than the real bill, but are not flattering.
5. **Prices live in the database with a source and verification status.** Updates need no deploy, but the data has to be checked separately from the code.

## Documentation
[Architecture](ARCHITECTURE.md) · [Prompts](PROMPTS.md) · [Pricing sources](PRICING_SOURCES.md) · [Model tiers](MODEL_TIERS.md) · [Tests](TESTS.md) · [Build log](BUILD_LOG.md) · [Retro](RETRO.md) · [GTM](GTM.md) · [Unit economics](UNIT_ECONOMICS.md) · [Landing copy](LANDING_COPY.md) · [Metrics](METRICS.md) · [Customer conversations](CUSTOMER_CONVERSATIONS.md)