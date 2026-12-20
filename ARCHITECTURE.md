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
1. The page loads the price list and restores the saved form.
2. The visitor submits 1 to 10 workload lines.
3. The browser validates them with Zod and runs the optimizer on the price list.
4. The dashboard shows the three plans, lever toggles, a savings chart and per-workload alternatives.

Planned: a plain-English description goes to an LLM, its JSON output is validated against a schema, and the visitor reviews it before step 2.

## Stack
- **Next.js, React, TypeScript:** page and server routes in one deployable project.
- **Supabase:** hosted Postgres with a SQL editor, also usable for lead capture.
- **Vitest:** fast tests for the pure engine.

## Calculation sequence
Per workload line, in `src/lib/optimizer.ts`. Token counts are per request; costs are per month. Each step works on the spend left by the step before, so savings add up to exactly baseline minus optimised.

1. **Baseline:** current model at list price (`cost-engine.ts`).
2. **Downgrade:** among eligible models, pick the one with the lowest cost after caching and batch. Saving = baseline minus that model's list cost. Eligible means: it has a quality tier, the tier meets the task and quality requirement (`MODEL_TIERS.md`), the plan's floor, and its pricing is complete.
3. **Caching:** on the chosen model only, for the repeated prefix of non-batch traffic.
4. **Batch:** on the share that can wait, only where batch rates beat cached rates. A request gets one of the two discounts, never both.
5. **Routing:** a share of requests moves to a cheaper eligible model; only that share leaves the chosen model's spend. Not applied to "Must stay frontier" workloads.
6. **Committed capacity:** a flat 20% off the spend that remains. This is an assumption for the simulation, not a provider price.

The order matters because downgrade changes which prices caching and batch use, and routing and the committed discount should only apply to spend that is still left.

## Plans
| Plan | Quality floor for alternatives | Routing share | Notes |
|---|---|---|---|
| Conservative | At least the current model's tier | 20%, off by default | Limited downgrades |
| Balanced | At least Balanced, and the task minimum | 30% to a Balanced or better model | |
| Maximum savings | The task minimum (Economy allowed where the quality setting permits) | 50% | Trade-offs are explained on the page |

Users can switch each of the five levers off. The page compares a customised plan with the plain plan. The optimizer is pure TypeScript and runs in the browser on the public price list from `/api/calculate`, so changes recalculate instantly. It will run on the server too when reports are saved.

## Optimization assumptions
| Assumption | Effect if wrong |
|---|---|
| 90% of prefix tokens are cache reads, 10% writes | Low-traffic jobs would save less |
| Minimum cacheable prompt size, cache lifetime and storage fees are ignored | Savings may be overstated |
| A missing cache-write price equals the input rate | Depends on the provider |
| A missing cache-read or batch price means no discount | Savings may be understated |
| No batch saving is claimed for long prompts | Savings may be understated |
| DeepSeek is priced at peak rates | Off-peak traffic costs less |
| Every batch request finishes within 24 hours | Depends on the provider |
| Quality tiers come from one general benchmark | A cheaper model may fail your task. Test before switching |
| Routing shares (30% and 50%) are assumed, not measured | Your share of easy requests may differ |
| Routing assumes the cheaper model handles its share at the same token counts | Token counts may differ between models |
| The 20% committed discount applies to all remaining spend | It is Meterline's assumed offer |
| Models without a tier (GPT-OSS 20B, Qwen, Mistral Small 4, Ministral 3B) are never recommended | Fewer options shown |

## LLM cost and latency (planned, no LLM call yet)
Limit input length, set a request timeout, rate limit per IP, and stop calls at a daily cap under $5. When the cap is hit or the call fails, show the manual form with a message.

## Reports, leads and sharing
1. After results, the browser sends the inputs, plan and switches to `POST /api/reports`. The server **recomputes** the numbers, stores a public snapshot and returns a 10-character random id.
2. `/r/<id>` renders that snapshot. `/r/<id>/og` draws the 1200x630 share image, and `/api/reports/<id>/csv` returns the spreadsheet.
3. A visitor who enters an email calls `POST /api/leads`, which stores the lead against the report and emails the link through Resend.

## Security and privacy decisions
| Decision | Why |
|---|---|
| Public pages read only the `reports.snapshot` column. Leads are in a separate table and never joined | Email and company cannot leak through a public route |
| The snapshot holds model names, volumes and savings, not prices or contact details (tested) | Keeps public pages free of private data |
| Report ids are random and unguessable | Reports are public by link only |
| Tables have row-level security on and no policies | Only the server's secret key can read or write them |
| Rate limits are stored in Supabase as hashed IPs (reports 20 an hour, leads 5 an hour) | Holds across serverless instances without storing raw IPs |
| Limits on request size (20 KB reports, 5 KB leads), field lengths and a hidden honeypot field | Cheap protection against bots |
| One lead per email per report (database unique constraint) | Stops duplicate submissions |
| The AI intake keeps a daily call cap in the database (see above) | Cost stays under $5 a day |
| CSV cells starting with `=`, `+`, `-` or `@` are prefixed with `'` | Stops spreadsheet formula injection |
| All secrets are server-only environment variables | Nothing sensitive reaches the browser |

When a limit is hit, the visitor gets a short message and nothing is saved. If the database cannot be read, limits fail closed.

## At 10,000 reports a day
Cache the price list in the server instead of querying it on every request, store reports and serve public ones from a CDN, rate limit with a shared store, and queue email sending.