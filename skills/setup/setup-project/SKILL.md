---
name: setup-project
license: MIT
description: Set up this repository for the zcraft skills. Records its commands, git conventions, document locations and high-risk paths in .claude/project.md, and installs subagent files.
disable-model-invocation: true
---

# Set up a project

Write `.claude/project.md`, the one place where the workflow skills look up this project's values. Run it again when the project changes: update the values that moved and leave the rest alone.

This skill records values. Conventions that need a reason belong in `.claude/rules/`; suggest `/create-project-rules` for those at the end.

## 1. Read the project

Collect a value and its source for every line of [assets/project.md](assets/project.md). Read what exists before concluding anything:

- `CLAUDE.md`, `AGENTS.md`, `CONTRIBUTING.md`, `README.md`, an existing `.claude/project.md`
- Package manifests, lockfiles, task runners, and the CI workflows, which show the commands that really gate a merge
- Commit-message configuration and `git log --oneline -30`, for scopes, prefixes and language
- `git symbolic-ref refs/remotes/origin/HEAD` for the base branch, and the merge commits on it for the merge method
- Pull request and report templates, the instructions of an automated review and its levels, release workflows, tags, changelog, files that name the version, and the folder where plans and reports already go
- `.claude/agents/`, `.claude/skills/`, `.claude/commands/`

Name environment files, but leave their values unread.

Done when every line has a value with a source, or is marked open.

## 2. Try the commands

Run each check command once and record what works. Prefer the read-only form (`lint --check` over an autofixing `lint`). Ask before running one that needs a service, writes outside the repository, or takes more than a few minutes, and mark a command that was not run as `(not run)`.

Fill in `Verify` only with a command that really runs every check that gates a merge. Compare it with the CI workflow, and report what it leaves out.

## 3. Settle what is open

Ask one question at a time, only for lines the project could not answer. Give the reason it matters, your recommended value, and what changes if the user picks another. Skip a line that does not apply and write `none`.

Two lines always need the user, because the project cannot answer them:

- **Allowed without asking**: which of push and deleting merged branches the skills may do on their own. Recommend `none`. A merge is always asked for.
- **Risk**: confirm the paths you propose, such as authentication, permissions, payments, migrations, CI and deployment.

## 4. Offer the subagents

If the project already has subagents, record them under Agents and keep their files.

Otherwise offer the four in [assets/agents/](assets/agents/): `developer`, `tester`, `refactor`, `reviewer`. They are optional; without them the skills use a general subagent. Copy the ones the user wants to `.claude/agents/`, and adjust `model` and `effort` if the user has a preference.

## 5. Show the draft, then write

Show the complete `project.md`, with the source of each value beside it, and the list of files to create or change. Write after the user approves. On a later run, show only the lines that change.

Keep the headings exactly as in the template, because other skills find values by heading.

## 6. Report

- Files written, and lines still open or not run.
- **Name clashes**: skills and commands in this project that share a name with an installed workflow skill. A skill installed globally wins over the project's own version, so the project's behavior changes without any file changing. List each clash and ask which one to keep.
- Next step: `/create-project-rules`, when the project has conventions that its code does not show.
