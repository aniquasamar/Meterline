# Retro

## 1. The hardest bug

The hardest bug was a rate limit that kept saying "Too many reports from your network" while the table that stores hits showed zero rows. I first suspected the counting: maybe hits were being recorded wrongly or never cleared. I emptied the table and the count stayed at zero, so the limit itself could not be what was blocking me.

Then I suspected the message. My limiter returned only true or false, so any database error was treated as "limited". A broken query looked exactly like a busy one. I changed it to return ok, limited or error, and to log the real error. The terminal then showed an error with an empty message. That was the clue: the query used a HEAD request, which cannot return an error body. I switched to a normal read so the message would show, and in parallel ran a script granting the server's role access to the new tables, because tables made in the SQL editor were not reachable through the API. The grants fixed it.

The next failure, "could not find the company column", came from an old table from my first day that `create table if not exists` had silently skipped. I dropped it with CASCADE, which removed only the foreign key that pointed at it. The lesson is that a safety check that fails closed must also say why it failed.

## 2. A decision I reversed

I first built the AI intake on OpenAI's API with a cheap model. When I came to get a key I found it needs prepaid credit, and I did not want to depend on spending money for a project whose live demo has to keep working while reviewers use it.

I reversed that and moved the intake to Google's Gemini through its OpenAI-compatible endpoint, which has a free tier. Because the request code only needed a base URL, a model name and a key, the change was small, and I made all three settings so the provider can change again without code edits.

The trade-off is privacy: Google may use free-tier prompts to improve its products. I added that to the FAQ and the prompts document, so the page says it plainly instead of hiding it. I also kept the daily call cap, so a free tier running out cannot take the tool down. If the AI fails for any reason, the manual form still works, which is what makes the provider choice low-risk.

## 3. How my intake prompt evolved

The first version asked the model for the structured fields with no conversion rules. Two parts of the assignment's own example looked risky before I tested anything: "nightly job that tags 200k tickets" could be read as 200,000 requests a month instead of 6 million, and "GPT-4-class" names no exact model. I added a rule that daily jobs are multiplied by 30, a rule that a vague model name becomes null so the user must choose, and an `inferred` list so the page can mark guesses.

## 4. How I used AI coding tools

I used Claude throughout for planning, code, tests, SQL and documents, and Gemini as the runtime model for the plain-English intake. I used it to draft most files, then ran the tests, type checker and linter, and tried the app myself.

I did not trust it with prices, quality tiers or what counts as an official source. I checked prices against each provider's own pricing page, which found real errors in my first data: one Gemini model had a priority-tier price entered as its standard price, and two open-weight models on Groq had wrong prices. I also kept every calculation in plain code, with the AI only filling a form that the user reviews.

Two times the AI was wrong and I caught it by running its output. It wrote SQL with `null` inside quotes, and Postgres rejected it. It also wrote `create table if not exists leads`, which did nothing because an older table of that name existed, so my first lead save failed with a missing column. Running things, not reading them, found both.

## 5. Self-rating

- **Discipline: 8.** I worked across the days and kept a build log with real problems in it, but the customer conversations started later than they should have, which cost me learning time and left less room to act on what I heard.
- **Code quality: 7.** The code is typed and tested, and the cost logic is pure and separate from the web layer, but some files are long and I have no browser tests.
- **Design sense: 7.** The pages are clear, accessible and consistent, and the share image works, but I spent little time iterating on the visual design.
- **Problem-solving: 8.** I found the real causes of the rate limit and table problems by testing assumptions one at a time, though it took several rounds.
- **Product thinking: 7.** The honest low-savings message and the share loop are good decisions, but I tested the product with real users late.