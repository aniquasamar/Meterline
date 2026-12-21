# Metrics

## North Star
**Qualified saved reports per week:** reports that show at least $1,000 a month in savings and where the visitor left an email.

Most visitors will use this a few times a year, so activity metrics such as daily users mislead. What the business needs is people who both have a real cost problem and are willing to be contacted. Meterline sells to exactly those people.

## Three input metrics
1. **Report completion rate:** visitors who start the form and reach results. This shows whether the intake is easy enough.
2. **Report to saved email rate:** reports that end with an email. This shows whether the results earn trust and the ask comes at the right time.
3. **Share rate:** reports whose link is copied, and the visitors each shared link brings back. This is the growth loop.

## What I would instrument first
Anonymous events with no personal data, sent from the server where possible:
- `intake_used`, with `intake_fallback` when the AI fails
- `results_viewed`, with the savings band (under $50, $50 to $1,000, over $1,000)
- `report_created`, `share_copied`, `csv_downloaded`
- `lead_saved`, with whether a call was requested
- `shared_report_viewed`, with a traffic source

I would build these first because they cover the whole funnel from visit to lead, and the savings band shows whether the tool helps the right people. The app has no analytics yet.

## What would make me change direction
- **Under 5% of reports ending in a saved email after 500 reports.** The results or the ask are failing.
- **More than 70% of reports showing under $50 in savings.** The tool is reaching people with nothing to fix, so distribution is wrong.
- **Fewer than 0.2 new visitors per shared report.** There is no growth loop, and I would have to rely on content and outreach.
- **Leads that never book a call.** The tool finds interest but not buyers, and I would change who it targets.