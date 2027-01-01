# Company JSON data review

**Created:** 1/1/2027 20:03:03  
**Updated:** 1/1/2027 20:23:36  
**Exported:** 1/1/2027 23:04:32  
**Link:** [https://claude.ai/chat/a28a7fbe-ed54-3ae6-ac45-d4e3b3541e57](https://claude.ai/chat/a28a7fbe-ed54-3ae6-ac45-d4e3b3541e57)  

## User:

> 1/1/2027 20:05:52

Look at your own code and find what can break. Check empty input, bad JSON, missing fields, negative profit YoY math, super long names, and 375px phone screens. Give me the fixes.

## Assistant:

> 1/1/2027 20:06:36

> Fixing the money and comparison display rules.
>
> - Fixing the money and comparison display rules.
> - **Done**

I'll patch the weak spots in the code, then run those cases in a 375px browser if one is available here.

> Checking the flagged figures and preparing the files.
>
> - Apply fixes and test edge cases at 375px
> - Check the 375px layout
> - Checking the flagged figures and preparing the files.
> - Presenting file(s)...
> - **Done**

I fixed the problems I found, and the updated zip has the new `app.js` and `style.css`.

| Area | What could break | Fix |
|---|---|---|
| Missing fields | Text like "undefined" or "NaN", and a false loan warning when both records lacked details | Says "not listed" or "Not available" |
| Odd field types | A name stored as an object could crash the page halfway through drawing | Bad values are dropped, and the page updates only once fully built |
| Profit change | After a loss there was no comparison, and a swing from profit to loss read as a percentage drop | Said in words, such as "Loss of ₹3.0 lakh, against a profit of ₹2.0 lakh" |
| Unit correction | With only two years, both could be "corrected" in opposite directions | Changes a figure only with a year on each side; otherwise just flags it |
| Long names | A huge name could push everything off screen | Cut at 120 characters |
| Small amounts | ₹1,000 showed as "₹0.0 lakh" | Amounts under ₹1 lakh show in rupees |
| Phones | Chart bars were squeezed | Bars get their own line on narrow screens |
| Empty or bad JSON | The error didn't say why every record was rejected | Now gives the first reason; also tolerates stray spaces around pasted text |

I ran the updated page in a simulated browser at 375px with empty input, bad JSON, missing fields, two loss cases, a two-year unit gap and very long names. There were no script errors, and the cases where I measured width had no sideways scrolling. I didn't test file upload or a real phone.

Two limits remain:

- **Real hundredfold growth** between years could still be mistaken for a unit error. It would be marked with an asterisk and listed under data problems, so check those.
- **A wrong unit in the first or latest year** is now only flagged, so the headline can show the uncorrected figure. Read the data problems list before relying on it.

> File: [/mnt/user-data/outputs/company-page.zip](https://claude.ai/api/organizations/a0f449b2-438b-439d-b0d0-6bcbff3ee45f/conversations/a28a7fbe-ed54-3ae6-ac45-d4e3b3541e57/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fcompany-page.zip)

> File: [/mnt/user-data/outputs/site/app.js](https://claude.ai/api/organizations/a0f449b2-438b-439d-b0d0-6bcbff3ee45f/conversations/a28a7fbe-ed54-3ae6-ac45-d4e3b3541e57/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fsite%2Fapp.js)

> File: [/mnt/user-data/outputs/site/style.css](https://claude.ai/api/organizations/a0f449b2-438b-439d-b0d0-6bcbff3ee45f/conversations/a28a7fbe-ed54-3ae6-ac45-d4e3b3541e57/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fsite%2Fstyle.css)

Powered by Claude Exporter (https://www.ai-chat-exporter.net)
