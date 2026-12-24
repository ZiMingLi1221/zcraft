---
name: write-pr
license: MIT
description: Write a PR body and title that a reviewer can check without having seen the work, and open or update the PR (pull request). States what changed, before and after evidence, merge risk, how to revert, and what was not verified. Use for every PR description, body or title to write, fix or update, and when the user asks to push a branch and open a PR. Not for commit messages, for reviewing the change, or for merging.
---

# Write a pull request

The reader has the diff and nothing else. Give them what the diff cannot show: the reason, the proof, and the danger.

## 1. Read the change

Take the base from the open pull request, else from `Base branch` in `.claude/project.md`, else from `git symbolic-ref refs/remotes/origin/HEAD`.

```bash
git status --short --branch
git log --oneline <base>..HEAD
git diff <base>...HEAD
```

If the range is empty, say so and stop. Uncommitted changes are not part of the pull request: name them and leave them out.

Read the `plan.md` and `report.md` that belong to this work, if they exist, and the open pull request with its current text.

## 2. Collect the evidence

A result counts only when you saw its output, or a report or CI run recorded it, for the code as it is now. Run a missing check when it is cheap and safe. Otherwise it goes under `Not verified`, with the reason.

Tell apart what was run and what was concluded from reading. Point to evidence instead of pasting it: a command, a test name, a screenshot, a commit. Keep secrets and personal data out.

## 3. Choose the template

Use the project's template: `Pull request template` in `.claude/project.md`, or the host's usual location. Keep its headings and language.

If the template has no place for evidence or for the attack, under any name, add `## Evidence` or `## Attack` at the end. What was not verified goes with the evidence when the template has no place for it.

Without a template, copy [assets/pr-body.md](assets/pr-body.md). Its headings and labels stay in English.

## 4. Fill it in

**Title**: the form of the project's commit subjects, by default `<type>(<scope>): <subject>`. Imperative, 72 characters at most, clear without the body.

**Body**, in the user's language or the one the project uses for pull requests:

- `Summary`: one to three sentences on the change in behavior and its reason. Add one small visual only when it is quicker to grasp than a sentence: pseudocode, a call or file tree, a sequence, or a short `diff`.
- `Evidence`: one row per scenario, with the IDs from the plan. Prefer a screenshot for something visible, otherwise the test that failed before and passes now. For behavior that must stay the same, say how the check was seen to fail.
- `Attack`: whether a person or agent that did not write the change tried to break it. What you tried yourself belongs under `Evidence`. Use one of three forms:
  - `none (<reason>)`: nothing calls for it
  - `not run: <targets>`: it is called for and has not been done
  - `Safety fact: <the one thing safety rests on>, proven | unproven`, then each finding with its ID and what was done about it
- `Merge risk`: `Door` is `one-way` when a revert does not restore the old state, such as deleted data, a published version or a changed contract.
- `Review notes`: only lines that have something to say.

An attack is called for when the change cannot be undone, decides who is signed in or who may see or do what, handles untrusted content, or touches code that several modules share.

`Evidence` and `Attack` always stay, so that "nothing to report" can be told from "forgotten". Leave out other empty sections. A small change needs only `Summary`, `Evidence`, `Attack` and the `Door` line.

Then reread it against the diff: each claim is visible there or backed by evidence, and each notable change is mentioned. The text names its human author only, without "Generated with" lines or session links.

## 5. Open or update

- Asked for the text only: give it and stop.
- Asked to open: that covers pushing this branch and opening the pull request, nothing more. If the branch already has one, update it.
- Not asked: show the text and ask, unless `Allowed without asking` covers it.

Pass the body as a file (`gh pr create --body-file <file>`), so that the shell does not change it. Without a command-line client for the host, give the title and body to paste. Never force-push, and do not merge.

After new commits, update the sections they change before asking for another look. Keep what other people added to the text.

## 6. Report

The link or the text, then what is not verified and an attack that is still `not run`.
