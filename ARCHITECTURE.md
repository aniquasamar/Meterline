# Architecture (initial)

## System
```mermaid
flowchart LR
  U[Browser: workload form] -->|GET models, POST lines| A[Next.js route /api/calculate]
  A --> E[Cost engine: pure TypeScript]
  A -->|server-only secret key| D[(Supabase: providers, models, model_pricing)]
  U -.->|saves form| L[(localStorage)]
  U -.->|planned: plain-English text| I[Intake route] -.-> M[LLM]
```
Solid lines exist today. Dotted lines to the intake route are planned.

## Data flow
1. The page loads the model list and restores the saved form.
2. The visitor submits 1 to 10 workload lines.
3. The route validates them, loads active prices and runs the engine for every model.
4. It returns the current model's cost and up to three lower-priced models.

Planned: a plain-English description goes to an LLM, its JSON output is validated against a schema, and the visitor reviews it before step 2.

## Stack
- **Next.js, React, TypeScript:** page and server routes in one deployable project.
- **Supabase:** hosted Postgres with a SQL editor, also usable for lead capture.
- **Vitest:** fast tests for the pure engine.

## Calculation sequence
Per workload line and per model. Token counts are **per request**; costs are **per month**.

1. **Select rates.** If input tokens per request exceed the model's threshold, use long-prompt rates.
2. **List cost** = requests × (input tokens × input rate + output tokens × output rate) ÷ 1,000,000.
3. **Caching saving** on the repeated prefix, using a blended rate of 90% cache read and 10% cache write. Only the non-batch share counts. It is never negative.
4. **Batch saving** on the share that can wait. That share is priced at batch rates or at cached rates, whichever is cheaper, not both.
5. **Optimised cost** = list cost − caching saving − batch saving.

The order matters because caching and batch apply to the same tokens. Splitting the traffic first means each request gets one of the two discounts.

### Planned full lever order
1. **Downgrade:** choose the model, because every later saving depends on its prices.
2. **Caching:** on the chosen model only.
3. **Batch:** on the share that can wait.
4. **Routing:** send easy requests to a small model. Not to be added on top of a full downgrade of the same requests.
5. **Committed discount:** a flat 20% off list price, applied last to the remaining spend and labelled as an assumption.

## Optimization assumptions
| Assumption | Effect if wrong |
|---|---|
| 90% of prefix tokens are cache reads, 10% writes | Low-traffic jobs would save less |
| Minimum cacheable prompt size and cache lifetime are ignored | Short prompts may save nothing in reality |
| Cache storage fees are ignored | Savings may be overstated |
| A missing cache-write price equals the input rate | Depends on the provider |
| A missing cache-read or batch price means no discount | Savings may be understated |
| No batch saving is claimed for long prompts | Savings may be understated |
| DeepSeek is priced at peak rates | Off-peak traffic costs less |
| Every batch request finishes within 24 hours | Depends on the provider |
| Lower-priced models are compared on price only | Quality may be too low for the task |

## LLM cost and latency (planned, no LLM call yet)
Limit input length, set a request timeout, rate limit per IP, and stop calls at a daily cap under $5. When the cap is hit or the call fails, show the manual form with a message.

## At 10,000 reports a day
Cache the price list in the server instead of querying it on every request, store reports and serve public ones from a CDN, rate limit with a shared store, and queue email sending.