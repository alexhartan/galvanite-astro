---
description: Get the newest work from GitHub without losing local changes
---

Update this computer's copy of the site from GitHub.

1. Run `git fetch origin` and `git status`. If there are unsaved changes, list them for the user first. Never discard, reset or overwrite them.
2. Fast-forward the current branch to its remote. If the two have diverged, or unsaved changes are in the way, stop and explain the options.
3. If `origin/staging` has commits that the current branch lacks, say what they are and merge them in. If there are conflicts, explain them before resolving.
4. If `package-lock.json` changed, run `npm ci`.
5. Make sure the dev server is running, then report the branch, what changed and the local link.

$ARGUMENTS
