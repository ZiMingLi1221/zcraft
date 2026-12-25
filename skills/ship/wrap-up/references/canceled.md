# Canceled work

The code goes, but what was learned stays on this computer.

1. Say in `report.md`, or in a short plan's `plan.md`, why it was canceled and what was found out.
2. Copy the task folder to `<plans folder>/.archive/<same name>/` in the main checkout. The archive stays on this computer: put a `.gitignore` with the single line `*` into `.archive/`, which also ignores itself.
3. Compare the copy with the original. Take the files from the branch if they were committed there.
4. If a pull request is open, ask whether to close it, with the reason as a comment.
5. Show the user the branch, the commits that exist nowhere else (`git log --oneline <branch> --not --remotes`), and the uncommitted files. They are lost with the branch.
6. Only after the user confirms this branch by name: check the worktree as in step 2 of the skill. A missing merge is expected here and is the only reason that may be passed over. Then delete in the order of step 3, with `git branch -D <branch>`. The check does not clear the remote branch of canceled work: compare `git ls-remote --heads origin <branch>` with the commit that the user was shown, and leave it if they differ or if the pull request came from a fork. When Git refuses because of the uncommitted files that the user has given up, `git worktree remove --force` is allowed, but only if the script found no link that leads out.

`Allowed without asking` does not cover canceled work.
