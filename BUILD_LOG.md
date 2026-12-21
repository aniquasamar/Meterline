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
**Hours worked:** 30 Minutes
**Shipped today:** With AI help: plain-English intake (server-side LLM call (Gemini 4 Hydrogen, free tier)), Zod validation of form and LLM output, "estimated by AI" markers and a review step, manual fallback, per-IP and daily call limits, 7 new tests, PROMPTS.md.
**Learned:** An LLM's answer cannot be trusted as-is: I check it against a schema in code and fall back to the manual form on any failure. Serverless servers do not share memory, so a per-IP limit held in memory is only best-effort and the real cost guard has to be a daily counter in the database. Different AI providers accept slightly different request settings, so the provider, model and endpoint are now settings, not hard-coded.
**Stuck on:** The intake has not been run against the live API yet. Downgrade, routing, committed discount and the three plans from Day 2 are still not built.
**Tomorrow:** Results dashboard and recommendations from the model tiers.

## Day 4 — 2026-12-19
**Hours worked:** 30 Minutes
**Shipped today:** With AI help: the Day 2 optimization engine that was still open (downgrade, routing, committed discount, three plans, eligibility checks), 9 optimizer tests, and the Day 4 dashboard: headline numbers, plan picker, lever toggles that recalculate instantly, Recharts savings chart, per-workload alternatives with trade-offs, savings-based messages.
**Learned:** Savings must be calculated in a fixed order, each on the spend that is left, or the same tokens get discounted twice. A test that checks that lever savings add up to baseline minus optimised catches this. Quality tiers decide what may be recommended, so unrated models are never shown. When a result looked too cheap (Haiku 5.5 priced the same as GPT-6 Luna) I checked the price again instead of assuming it was a bug.
**Stuck on:** Quality tiers rely on one general benchmark.
**Tomorrow:** Lead capture, report email, shareable report page and share image.

## Day 5 — 2026-12-20
**Hours worked:** 45 Minutes
**Shipped today:** With AI help: saved reports with random public links, a public report page, a generated share image with Open Graph and Twitter tags, lead capture with Resend email, database-backed rate limits, size limits and a honeypot, CSV export, 5 more tests, security notes.
**Learned:** A safety check that fails closed must also report why it failed. My rate limiter turned every database error into "too many reports", which hid the real problem. A HEAD request returns errors with no message, so the real error only showed after I switched to a normal read. Tables made in the Supabase SQL editor may need explicit grants for the server key before the API can use them. `create table if not exists` silently does nothing when an older table with the same name exists, so my new `leads` table was never created.
**Stuck on:** Copy link and the lead email failed during testing. The causes were missing grants on the new tables, then an old Day 1 `leads` table with different columns and a link from `analyses` that blocked dropping it. I fixed it by dropping the old table with CASCADE, which removed only that link. Next's cache setting also needed the report page wrapped in a loading boundary.
**Tomorrow:** Deploy, run Lighthouse, write the remaining documents.


## Day 6 — 2026-12-21
**Hours worked:** 2 Hours
**Shipped today:** With AI help: drafted GTM, unit economics, landing copy, metrics and retro documents. Deployed to Vercel, checked Lighthouse scores, added screenshots.
**Learned:** Nothing majorly new today, the deployment, Lighthouse checks, and documentation workflow followed a repeatable process I have already done before, which helped me move quickly with AI assistance.
**Stuck on:** Nothing, everything went smoothly without blockers.
**Tomorrow:** Submit the form.