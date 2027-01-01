# Company JSON data review

**Created:** 1/1/2027 20:03:03  
**Updated:** 1/1/2027 20:23:36  
**Exported:** 1/1/2027 23:04:19  
**Link:** [https://claude.ai/chat/a28a7fbe-ed54-3ae6-ac45-d4e3b3541e57](https://claude.ai/chat/a28a7fbe-ed54-3ae6-ac45-d4e3b3541e57)  

## User:

> 1/1/2027 20:03:42

Let’s plan a simple webpage for this company that a business owner can understand in 1 minute. No backend, easy to put on GitHub Pages or Vercel. Tell me what sections should be on the page, how the JSON gets cleaned, what should show if someone pastes empty/broken/huge JSON, and how it should fit on a phone.

## Assistant:

> 1/1/2027 20:03:53

> Checking the margin figures against the totals.
>
> - Checking the margin figures against the totals.
> - **Done**

The page should answer three questions from top to bottom: **is the company growing, is it making money, and what can't I trust yet?**

## Page sections

1. **Summary.** Company name and one sentence: "Sales reached ₹11.25 crore in 2024-25, with a profit of ₹1.02 crore." Add "No 2025-26 filings in this data" so nobody assumes it's up to date.
2. **Three number cards.** Revenue, profit and profit margin for the latest year, each compared with the year before.
3. **One chart.** Revenue and profit by year. Missing 2020-21 is an empty slot marked "not filed in this data", and corrected figures get an asterisk.
4. **Check before relying.** The top three issues in plain words: the assumed unit for 2023-24, the unconfirmed loan repayment and the missing filings.
5. **Company facts.** Incorporation date, current directors and key events such as the share allotment and loan.
6. **Full details (collapsed).** Yearly table, all filings and every cleaning change.
7. **Try your own data.** A paste box and a "Reset to sample" button, placed last so it doesn't distract the owner.

## Cleaning the JSON

Keep the original untouched and work on a copy, in this order:

1. Check that it has a company name and a list of filings.
2. Standardise dates, reading `29/10/2019` as day/month/year.
3. Convert money to rupees, then display in lakh or crore.
4. Remove duplicates only when the ID and all values match after steps 2 and 3. If the same ID has different values, flag it.
5. For two sets of accounts in one year, use the one marked revised and note the old figures. If neither is marked, show a conflict.
6. Flag a figure that is about 100 times out of line with nearby years. Show the suggested correction as "assumed", never silently.
7. Leave missing values as "not available", never zero.

## Bad input

| Input | What the page says or does |
|---|---|
| Empty | "Paste your company JSON first." |
| Broken | "This isn't valid JSON," with the approximate location if the browser provides it |
| Valid but wrong shape | Name what's missing, such as "No filings list found" |
| Some bad records | Show the good ones and list the skipped ones with reasons |
| Huge (say over 1 MB or 5,000 filings) | Refuse before processing and state the limit |
| Unknown unit or impossible date | Exclude that value and flag it |

On any failure, keep the last working view on screen and label it as the previous data. Treat pasted text strictly as text, so it can't run as code on the page.

## Phone layout

- Use a single column, with the summary and latest revenue visible without scrolling.
- Stack the number cards.
- Use horizontal chart bars so year labels stay readable.
- Turn table rows into one card per year, with no sideways scrolling.
- Make buttons easy to tap and keep body text at least 16px.

## Hosting

A static page works on both GitHub Pages and Vercel, with no server or build step. Pasted data stays in the browser if we add no analytics or external calls. Anything bundled with a public site is visible to everyone, which is fine for this made-up company but not for private filings.

To test the one-minute goal, show it to someone unfamiliar with the data and ask them the three questions at the top.

Powered by Claude Exporter (https://www.ai-chat-exporter.net)
