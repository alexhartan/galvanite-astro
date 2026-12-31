---
description: Push unfinished work to its own branch so it can continue on another computer
---

Save the current work to GitHub. Never touch `staging` or `main`.

1. If the current branch is `staging` or `main`, create a `claude/<topic>` branch first and carry the changes over.
2. Run `git fetch origin`. If the remote branch has commits that are missing here, bring them in before pushing. Do not force-push over work from another computer.
3. Review `git status` and the diff. Leave out secrets and stray files.
4. Commit with the user's GitHub no-reply address, as in the existing history, and push the branch.
5. Report the branch name and what was saved. Do not open a pull request.

$ARGUMENTS
