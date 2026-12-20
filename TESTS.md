# Tests

Run all tests with `npm test`. Run one file with `npx vitest run src/lib/cost-engine.test.ts`.

## `src/lib/cost-engine.test.ts` (6 tests)
| Test | What it covers |
|---|---|
| computes monthly list cost from per-request tokens | Base cost formula |
| charges the input rate when no cache price exists | Missing cache price gives no saving |
| applies the long-prompt threshold per request, not per month | Threshold pricing |
| applies batch rates to the batch share | Batch pricing |
| does not double-count caching and batch | Levers are not stacked, and savings add up |
| rejects shares above 100% | Input validation |

## `src/lib/extract.test.ts` (8 tests)
| Test | What it covers |
|---|---|
| accepts a valid extraction and keeps the inferred markers | Valid LLM output |
| rejects out-of-range or malformed output | Invalid LLM output |
| blanks a model id that is not in the database | Unknown model handling |
| falls back to the manual form on an HTTP error | AI failure fallback |
| falls back when the request fails or times out | AI failure fallback |
| returns lines when the model answers correctly | Happy path with a fake API |
| sends the request to the configured base URL with a bearer key | Provider settings |
| accepts form strings and rejects negative values | Workload input validation |

## `src/lib/optimizer.test.ts` (9 tests)
| Test | What it covers |
|---|---|
| baseline equals list cost with every lever off | Baseline cost |
| downgrade saving is baseline minus the chosen model's list cost | Model downgrade |
| caching saves money on the chosen model | Prompt caching |
| batch saves money on the share that can wait | Batch pricing |
| does not double-count: lever savings add up to baseline minus optimised | No double-counting, all three plans |
| committed capacity is 20% of the spend that remains | Committed discount |
| never moves a must-stay-frontier workload below Frontier | Quality rule, no routing |
| never recommends an unrated model and keeps conservative plans free of routing | Eligibility, plan rules |
| totals add up across lines and report lines with incomplete pricing | Totals, error lines |

## `src/lib/report.test.ts` (5 tests)
| Test | What it covers |
|---|---|
| keeps names and savings but no prices or contact fields | Public report privacy |
| quotes commas and neutralises formula-like cells | CSV safety |
| has a header, a row per workload and a total row | CSV structure |
| accepts a valid lead and lowercases the email | Lead validation |
| rejects bad emails, odd report ids and a filled honeypot | Lead validation, abuse protection |

## Checked by hand
The public report page, share image, CSV download and error responses were run against a mock database. Lead saving, the Resend email and database rate limits were not run against real services.

## Still needed
- No tests for the dashboard, the API routes, rate limiting or the daily cap.
- No browser tests.
- The OpenAI request has only been tested with a fake, never the live Gemini API.