---
name: git-commit
license: MIT
description: Commit work as atomic Conventional Commits. Splits changes by logical unit, stages explicit paths, follows the repository's scopes, and adds no AI attribution. Use when the user asks to commit, to write or fix a commit message, or to split or undo a local commit, and whenever a workflow step ends in a commit. Not for pushing, or for opening and merging pull requests.
---

# Commit

Leave a history in which each commit is one decision that can be read, reviewed and reverted alone.

## 1. Look

```bash
git status --short --branch
git diff
git diff --cached
git log --oneline -10
```

Take branch, scope and prefix conventions from `## Git` in `.claude/project.md`. If the file is missing, follow the commit-message configuration, then the pattern in `git log`.

If you are on the base branch, create a branch first, unless the user or the project's history shows that work is committed there directly.

## 2. Split

One commit makes one logical change, together with its tests and documentation. A subject that needs "and" describes two commits. Keep these apart: behavior and refactoring, source and generated files, formatting and everything else.

Sort every changed file into this work or not this work. Changes that were there before stay unstaged.

When one file holds two changes, stage part of it without the interactive prompt: write `git diff -- <file>` to a temporary patch, keep the hunks you want, and run `git apply --cached <patch>`.

## 3. Decide whether to ask

Commit directly when the user asked for a commit, or approved a plan that this work belongs to. Ask first when a file mixes this work with changes you cannot explain, or when a file may hold a secret.

If the user asked only for a message, give the message and stop.

## 4. Write the message

```
<type>(<scope>): <subject>
```

- Type: `feat`, `fix`, `refactor`, `perf`, `style`, `test`, `docs`, `build`, `ci`, `chore` or `revert`, unless the project defines its own list.
- Scope: from the project's list. Leave it out rather than invent one.
- Subject: one imperative English sentence, starting in lower case, 72 characters at most, no period, no emoji. Say what changes for the reader of the history, not which files moved.
- Body: none by default. Add one only when the reason would surprise a reader: a trade-off, a trap, a constraint. Explain why, in lines of 100 characters at most.
- Breaking change: `!` before the colon, and a `BREAKING CHANGE:` footer that says what to use instead.
- The commit names its human author only. Leave out `Co-Authored-By`, "Generated with" and session links, also when a tool adds them by default.

```
fix(auth): keep the session when a token refresh times out

A timeout says nothing about the token, so only an explicit rejection signs the user out.
```

## 5. Commit

```bash
git add -- <path> <path>
git diff --cached --stat
git commit -m "<message>"
```

Check that the staged list matches the message before committing. Repeat for each unit.

If a hook fails, fix the cause, stage again, and commit again. Hooks stay on. If a hook changed files, look at the change before staging it.

## 6. Report

Give the hash and subject of each commit, and list what was left uncommitted and why.

## Correcting

Find out first whether the commit is shared: `git branch -r --contains <hash>` prints nothing for a local one.

| Situation | Do |
| --- | --- |
| Local, last message wrong | `git commit --amend -m "<message>"` |
| Local, last commit should be several | `git reset HEAD~1`, then commit in units |
| Local, last few commits should be one | `git reset --soft HEAD~<n>`, then commit once |
| Shared, content wrong | A new commit, or `git revert <hash>` with the reason in the body |
| Shared, message wrong | Leave it. Put the correction in the pull request |

Shared history only moves forward: correct it with new commits, so that nobody else's copy breaks.
