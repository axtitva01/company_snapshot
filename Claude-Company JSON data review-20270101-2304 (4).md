# Company JSON data review

**Created:** 1/1/2027 20:03:03  
**Updated:** 1/1/2027 20:23:36  
**Exported:** 1/1/2027 23:04:40  
**Link:** [https://claude.ai/chat/a28a7fbe-ed54-3ae6-ac45-d4e3b3541e57](https://claude.ai/chat/a28a7fbe-ed54-3ae6-ac45-d4e3b3541e57)  

## User:

> 1/1/2027 20:06:57

Tighten the text so it sounds like a real product for Indian business owners and CAs, not code docs. Write a short README, and give me the git and Vercel/GitHub Pages commands to put it live.

## Assistant:

> 1/1/2027 20:07:18

> Checking the wording of error messages and output labels.
>
> - Checking the wording of error messages and output labels.
> - **Done**

I'll rewrite the on-screen wording and README in the language an owner or CA would use, leaving the calculations as they are.

> Ran command, presented file
>
> - Rewrite wording and README, rerun tests
> - Presenting file(s)...
> - **Done**

I've rewritten the on-screen text for owners and CAs and added a short README, both in the updated zip. The page now says "Check before you rely on this" for data problems and carries a "not an audit or financial advice" line.

## 1. Push to GitHub

Unzip, open a terminal in that folder (where `index.html` is), and run:

```bash
git init -b main
git add .
git commit -m "Company financial snapshot"
```

Create an empty public repository called `company-snapshot` on github.com, then replace `YOUR_USERNAME`:

```bash
git remote add origin https://github.com/YOUR_USERNAME/company-snapshot.git
git push -u origin main
```

## 2. Put it live (either one)

**GitHub Pages:** in the repository, go to **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save. After a few minutes it should be at:

```
https://YOUR_USERNAME.github.io/company-snapshot/
```

**Vercel:** with Node.js installed, run this in the same folder:

```bash
npx vercel login
npx vercel --prod
```

Accept the defaults; there's no build command. The terminal prints the live link.

## Later updates

```bash
git add .
git commit -m "Update page"
git push
```

GitHub Pages updates after the push. If you deployed to Vercel from the terminal, run `npx vercel --prod` again.

Anything you publish this way is public, including `data.js`. That's fine for the made-up sample, but don't put a real client's filings in it.

> File: [/mnt/user-data/outputs/company-page.zip](https://claude.ai/api/organizations/a0f449b2-438b-439d-b0d0-6bcbff3ee45f/conversations/a28a7fbe-ed54-3ae6-ac45-d4e3b3541e57/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fcompany-page.zip)

> File: [/mnt/user-data/outputs/site/README.md](https://claude.ai/api/organizations/a0f449b2-438b-439d-b0d0-6bcbff3ee45f/conversations/a28a7fbe-ed54-3ae6-ac45-d4e3b3541e57/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Fsite%2FREADME.md)

Powered by Claude Exporter (https://www.ai-chat-exporter.net)
