---
description: Publish staging to the live site and check it
---

Publish `staging` to www.galvanite.io. Use only when the user asks to publish.

1. Run `git fetch origin` and list what `origin/staging` has that `origin/main` lacks. If there is nothing, say so and stop.
2. If the list contains work the user has said to hold back, stop and ask.
3. Open a pull request from `staging` to `main` and merge it with a merge commit, never a squash. Never force-push or delete either branch.
4. Wait for the deploy, about 4 minutes. Check every page on https://www.galvanite.io at phone, tablet and desktop widths, and that galvanite.io redirects to www. Do not submit the assessment form.
5. Report what is live and anything that failed or was not tested. Unfinished local work is not part of this command.

$ARGUMENTS
