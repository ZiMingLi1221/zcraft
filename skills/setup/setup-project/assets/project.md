# Project profile

Values the workflow skills look up. One fact per line; `none` when it does not apply.
Reasons and conventions belong in `.claude/rules/`.

## Commands

- Install: <command>
- Verify: <one command that runs every check below, or none>
- Type check: <command>
- Lint: <read-only command>
- Test: <command that runs once and exits>
- Single test: <command with a file placeholder>
- Build: <command>

## Git

- Branching model: <trunk-based | git flow | other>
- Base branch: <branch>
- Branch names: <pattern, for example feature/<name>, fix/<name>>
- Commit scopes: <list>
- Merge method: <merge | squash | rebase>
- Worktrees: <command and folder>
- After a merge: <commands to run on the base branch>
- Allowed without asking: <any of push, delete merged branches>

## Review

- Pull request template: <path>
- Required checks: <CI jobs that must pass>
- Reviewer: <person, team or automation, and how many rounds>
- Levels: <names of the review levels, which ones block a merge, and the file that defines them; none for the defaults of agent-code-review>
- Auto-fix: <on | off, default on: fix, commit and push on an open pull request until it is clean>

## Release

- Version scheme: <scheme>
- Tags: <format and branch>
- Changelog: <path>
- Version files: <paths that name the version>
- Acceptance: <how a version is accepted>
- After publishing: <who deploys, how it is checked, which branch is merged back>
- Procedure: <path to the release document>

## Docs

- Plans and reports: <folder, default docs/tasks>
- Report template: <path, or none>
- Documentation language: <language>
- Extension key prefix: <x-name>

## Risk

- <path or area>: <why it needs a full plan>

## Agents

- <subagent name>: <what to give it>
