# Build log

## Day 1 — 2026-12-16
**Hours worked:** 45 Minutes
**Shipped today:** Set up the Next.js + TypeScript project with Tailwind CSS and App Router. Created the GitHub repository and pushed the initial project. Created the Supabase project and started structuring the database for providers, models, pricing, workloads, analyses and leads.
**Learned:** How Next.js App Router structures a full-stack application, how Supabase fits into the architecture, and why pricing data needs to retain its source and verification status.
**Stuck on:** Initial database setup and deciding how to structure model pricing so different providers' pricing rules can be handled consistently.
**Tomorrow:** Populate the model and pricing catalogue, implement the backend cost calculation engine, and connect it to the database.

## Day 2 — 2026-12-17
**Hours worked:** 90 Minutes
**Shipped today:** With AI help: pricing corrections, per-request cost engine, multiple workload lines, redesigned form, 6 engine tests, initial documentation.
**Learned:** Priority-tier prices had been entered as standard prices for Gemini 4 Carbon. Long-prompt thresholds apply per request, not to monthly totals. A missing cache price was silently removing models from results.
**Stuck on:** Some prices are still to be confirmed. Quality tiers are not yet connected to recommendations.
**Tomorrow:** Connect model tiers to recommendations and start plain-English intake.

## Day 3 — 2026-12-18
**Hours worked:** TODO
**Shipped today:** With AI help: plain-English intake (server-side LLM call (Gemini 4 Hydrogen, free tier)), Zod validation of form and LLM output, "estimated by AI" markers and a review step, manual fallback, per-IP and daily call limits, 7 new tests, PROMPTS.md.
**Learned:** An LLM's answer cannot be trusted as-is: I check it against a schema in code and fall back to the manual form on any failure. Serverless servers do not share memory, so a per-IP limit held in memory is only best-effort and the real cost guard has to be a daily counter in the database. Different AI providers accept slightly different request settings, so the provider, model and endpoint are now settings, not hard-coded.
**Stuck on:** The intake has not been run against the live API yet. Downgrade, routing, committed discount and the three plans from Day 2 are still not built.
**Tomorrow:** Results dashboard and recommendations from the model tiers.

## Day 4 — 2026-12-19
**Hours worked:** TODO
**Shipped today:** With AI help: the Day 2 optimization engine that was still open (downgrade, routing, committed discount, three plans, eligibility checks), 9 optimizer tests, and the Day 4 dashboard: headline numbers, plan picker, lever toggles that recalculate instantly, Recharts savings chart, per-workload alternatives with trade-offs, savings-based messages.
**Learned:** Savings must be calculated in a fixed order, each on the spend that is left, or the same tokens get discounted twice. A test that checks that lever savings add up to baseline minus optimised catches this. Quality tiers decide what may be recommended, so unrated models are never shown. When a result looked too cheap (Haiku 5.5 priced the same as GPT-6 Luna) I checked the price again instead of assuming it was a bug.
**Stuck on:** Quality tiers rely on one general benchmark.
**Tomorrow:** Lead capture, report email, shareable report page and share image.

