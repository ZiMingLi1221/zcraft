---
name: wrap-up
license: MIT
description: Clean up after a pull request was merged, or put away work that was stopped or canceled. Confirms the merge, removes the branch and its worktree without losing files, updates the base branch, and reports what is left. Use when a pull request has just been merged, and when the user asks to wrap up, clean up branches or worktrees, or drop or pause a task. Start here before deleting any branch or worktree. Not for merging, for publishing a version (release), or for tidying code.
---

# Wrap up

Leave nothing behind that is finished, and lose nothing that is not. This is the one step that deletes work with no review after it, so every deletion rests on a check, not on memory.

## 1. See which case it is

| Case | Do |
| --- | --- |
| Merged: the host says `MERGED` | Steps 2 to 5 |
| Paused: to be continued later | Keep the branch and the worktree. Write in `report.md`, or in a short plan's `plan.md`, where it stopped and the next step. Commit locally, report, and stop |
| Canceled: will not be finished | [references/canceled.md](references/canceled.md) |

Look the state up, for example with `gh pr view <number> --json state,headRefName,baseRefName`. A branch that looks merged locally is not proof, and an open pull request is never cleaned up.

Take `Base branch`, `Worktrees`, `After a merge` and `Allowed without asking` from `## Git` in `.claude/project.md`, or detect them.

Records are finished before the merge, together with the change. Do not write to `plan.md` or `report.md` afterwards: the pull request shows that it was merged.

## 2. Check what would be lost

For each merged branch, from outside its worktree:

```bash
node <skill folder>/scripts/check-worktree.mjs <pull request number or branch>
```

Do not rely on Git for this: on Windows, older versions follow a junction out of the worktree and delete the files behind it without a word, with or without `--force`. The script takes the path from Git, also looks into ignored folders, and stops when there is uncommitted work, a commit that exists only here, or a link that leads out of the worktree. Pass `--parent <folder>` when `Worktrees` names another folder. The script deletes nothing.

- **Blocked**: keep that worktree and its branch, and report the reason. Do not work around it.
- **Ignored files are listed**: they are gone for good after the removal. Installed packages and build output can go. Local settings, data, notes and reports are named to the user first.

Then stop the servers and watchers that you started there. A process that someone else started is reported, not stopped: while one runs in the folder, the removal stays incomplete.

## 3. Name it, then delete it

List the exact branches, local and remote, and the full path of each worktree. Ask once for the whole list, unless `Allowed without asking` covers deleting merged branches.

Then, for each one, written out in full, without wildcards or variables:

1. Run the check of step 2 again if anything ran in the worktree since, then `git worktree remove "<path it printed>"`. If Git refuses, report why and leave the folder; do not add `--force`.
2. `git branch -d <branch>`. After a squash or rebase merge Git refuses; use `-D` only if step 2 found the branch at the commit that was merged.
3. `git push origin --delete <branch>`, only if the check says that the remote branch can be deleted, and right after it. The branch of a fork can share its name with another branch of this repository, and someone may have pushed since the merge.

Look whether the folder is gone: Git can report success and still leave a folder that holds a junction. If part of it is left, do not delete it yourself, and write no script for it. Say what probably holds it, such as a junction, or an open terminal, editor or server, and give the user the command with the full path for their shell.

## 4. Bring the base branch up to date

In the main checkout, if it is clean: switch to the base branch, `git pull --ff-only`, and run `After a merge`. If other work is open there, leave it alone and say so.

## 5. Report

- **Deleted**: branches and worktrees
- **Kept**: each with its reason
- **Release**: the open steps of the tracking issue, if this belongs to a version
- **Follow-ups**: what the plan, the review or the attack left for later
- **Also found**: other merged branches or old worktrees. List them only

If the user had to correct the same mistake twice during this work, call the Skill tool with "maintain-project-rules"; if it is not installed, propose the rule in the report.
