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
**Learned:** TODO
**Stuck on:** The intake has not been run against the live API yet. Downgrade, routing, committed discount and the three plans from Day 2 are still not built.
**Tomorrow:** Results dashboard and recommendations from the model tiers.
