# Company JSON data review

**Created:** 1/1/2027 20:03:03  
**Updated:** 1/1/2027 20:23:36  
**Exported:** 1/1/2027 23:04:11  
**Link:** [https://claude.ai/chat/a28a7fbe-ed54-3ae6-ac45-d4e3b3541e57](https://claude.ai/chat/a28a7fbe-ed54-3ae6-ac45-d4e3b3541e57)  

## User:

> 1/1/2027 20:03:03

> File: filings.json

Read this company JSON and tell me what’s going on in plain English. List each year’s filings, revenue, and profit. Also find every weird thing or mistake in the data (missing years, duplicate filings, wrong units, nulls, weird dates, anything off) and tell me how we should handle each one. Don’t write any code yet.

## Assistant:

> 1/1/2027 20:03:27

> Checking dates and loan records against the filing sequence.
>
> - Checking dates and loan records against the filing sequence.
> - **Done**

# Tarangini Packaging at a glance

Tarangini was incorporated in July 2016, lost money in its first year, then grew quickly. On my corrected reading, revenue rose from ₹18.4 lakh in 2016-17 to about ₹11.25 crore in 2024-25, with losses in 2016-17 and 2019-20. Margins have been a steady 7–9% in the recent years on record. The file itself says the company and figures are made up.

Along the way it issued new shares (₹45 lakh, February 2019), registered a ₹1.2 crore loan from Sample Bank (January 2020, later shown as repaid), and replaced director Arvind Rao with Farah Khan (December 2020). The directors now appear to be Meera Joshi and Farah Khan.

## Year by year

All money is in ₹ lakh. I've assumed April–March financial years. Accounts and annual returns sit under the year they cover, and other filings under the year they were filed.

| Year | Filings | Revenue | Profit / (loss) |
|---|---|---|---|
| 2016-17 | Incorporation (S1001), accounts (S1014), annual return (S1015) | 18.4 | (3.1) |
| 2017-18 | Accounts (S1042), annual return (S1043) | 96.4 | 4.1 |
| 2018-19 | Share allotment (S1077), accounts (S1081, twice) | 214.7 | 18.2 |
| 2019-20 | Loan repaid (S1190, date suspect), loan registered (S1102), accounts (S1129) | 198.3 | (22.6) |
| 2020-21 | Director left (S1130), director joined (S1131), **no accounts** | missing | missing |
| 2021-22 | Accounts (S1166), revised accounts (S1171) | 412.9 | 29.8 |
| 2022-23 | Accounts (S1204), annual return (S1205) | 638 | 54 |
| 2023-24 | Accounts (S1239) | 891* | 77* |
| 2024-25 | Accounts (S1266) | 1,124.6 | 102.3 |
| 2025-26 | **Nothing** | missing | missing |

\*Corrected from "lakhs" to crores. This is my inference.

## Problems and how to handle them

**Fix before using the numbers**

1. **S1239 has the wrong unit (very likely).** It says 8.91 lakh revenue, between ₹6.38 crore and ₹11.25 crore. Read as crores, growth and margin (8.6%) fit neatly. Treat it as crores, flag it as corrected, keep the original, and confirm against the filed accounts.
2. **Units are mixed.** The accounts use rupees, lakhs and crores. Convert everything to one unit (I used lakhs).
3. **S1081 appears twice.** Only the date format differs. Keep one copy so 2018-19 isn't counted twice.
4. **2021-22 has two sets of accounts.** Use the revised S1171 (412.9 / 29.8) and keep S1166 (402.9 / 31.5) as history. Ask why revenue went up while profit went down.

**Dates**

5. **One date is in a different format.** The first S1081 says 29/10/2019. Standardise to 2019-10-29.
6. **The loan is repaid before it's registered.** Repayment is dated June 2019, registration January 2020. The ID S1190 suggests it was filed between December 2022 and October 2023, so the year may be a typo. It could also be an earlier loan. Don't mark the ₹1.2 crore loan as cleared until the bank or registry confirms it.
7. **IDs and dates are out of order.** S1129 (January 2021) comes before S1130 (December 2020). This may be harmless. Sort by date, and don't assume IDs show the sequence.
8. **2019-20 accounts were filed in January, not October.** This is probably the COVID-era deadline extension in India, so check that before calling it late.

**Gaps**

9. **2020-21 accounts are missing.** Show the year as missing, not zero, and don't estimate it. The jump from 2019-20 to 2021-22 covers two years.
10. **2025-26 has no accounts or annual return.** Going by earlier filing dates, both would normally have appeared by late November 2026. Check the registry for a late filing or an out-of-date extract.
11. **Most annual returns are missing.** Only 2016-17, 2017-18 and 2022-23 are here. Request 2018-19 to 2021-22 and 2023-24 onwards.
12. **Share details are incomplete.** Shareholders went from 2 to 5 at some point between the 2017-18 and 2022-23 returns. The 2019 allotment (15,000 shares, ₹300 each on average) may explain it, but nothing confirms that or gives the new share capital. Treat the ₹1 lakh capital as the figure at incorporation only.

**Worth knowing, but not errors**

13. **Null financial years** appear on one-off events such as incorporation, loans and director changes. That's expected, so leave them null.
14. **2016-17 is a short first year** of under nine months, so the growth into 2017-18 looks bigger than a like-for-like comparison would.

When you do move to code, I'd keep the raw file untouched and apply these fixes in a separate cleaned copy, with a flag on every changed or doubtful value.

Powered by Claude Exporter (https://www.ai-chat-exporter.net)
