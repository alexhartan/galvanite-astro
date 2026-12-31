---
description: Check the current work, merge it into staging and return the staging link
---

Send the current work to staging. Use only when the user asks for it. Never touch `main`.

1. Run `git fetch origin` and include the latest `origin/staging`.
2. List what will ship. Leave out anything the user has said to hold back, and keep that work safe on its own branch. If it is unclear whether something is held back, ask.
3. Run `npm run check`, `npm run build` and Prettier on the changed files. Fix all errors.
4. Test the affected pages at phone, tablet and desktop widths. Do not submit the assessment form, because it sends real emails.
5. Commit with the user's GitHub no-reply address, push the branch and open a pull request against `staging`. Squash-merge it without asking again.
6. Wait for the deploy, about 4 minutes, and check https://staging.galvanite-astro.pages.dev.
7. Give the user the staging link, what shipped, and anything held back or untested.

$ARGUMENTS
