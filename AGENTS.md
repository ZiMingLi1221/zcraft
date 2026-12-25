# zcraft

Portable agent skills that carry one personal workflow into any project: plan before changing, commit atomically, ship through review, keep documents and explanations traceable. Installed with `npx skills`, read by whichever agent works in that project.

Skills live in `skills/<category>/<name>/`, by workflow stage. Installation drops the category, so names are unique.

- `setup/`: prepare a project (`setup-project`, `create-project-rules`, `maintain-project-rules`)
- `plan/`: agree on the work before changing anything (`blueprint`)
- `build/`: make, prove and commit the change (`carry-out`, `git-commit`)
- `ship/`: review, hand over, clean up and release (`agent-code-review`, `write-pr`, `wrap-up`, `release`)
- `docs/`: internal documents (`okf-docs`)
- `explain/`: explanations that lead to a decision (`unravel`)

## Generic

A skill holds procedure. Project facts live in the project that installs it, and this repository is public, so no project, account, stack or personal path appears here:

- `.claude/project.md`: values skills look up (commands, base branch, scopes). Written by `setup-project`; its `assets/project.md` is the only definition of the headings. Not auto-loaded: a skill reads the heading it needs, and detects the value or asks when it is missing.
- `.claude/rules/`: conventions with a reason (stack, branching, pull requests, CI, domain). Written by `create-project-rules`.

## Connected, yet standalone

- **Hand over through files.** `blueprint` leaves a `plan.md` that `carry-out` can pick up in a new session from the file alone.
- **Call by name**: `Call the Skill tool with "git-commit"`, followed by what to do when it is not installed. Only automatic skills can be called; for a manual one, ask the user to type it.
- Links stay inside the skill folder. Never call a skill from another repository; `graphify` is the one optional tool. Skills by others that people may want go in the `README.md` table.
- Adapted content is rewritten, with a `NOTICE.md` (source URL, commit, license text copied from the source).

## Light

- Write only what changes the agent's default behavior. Aim for 80 lines and 600 words in `SKILL.md`; the limit is 120 lines and 1,000 words.
- Add a reference, asset or script only when some runs need it and others do not, or when a script gives a surer answer.
- `description`: outcome, then "Use when" with the situations as the user would put them, then "Not for" with the nearest neighbor.
- Every skill sets `license: MIT`, because it is installed without the `LICENSE` file. Manual skills set `disable-model-invocation: true`; drafts set `metadata.internal: true`.
- Instructions in English; output in the user's language.
- Name a standard and link its current text; leave out version numbers and model IDs. Only `NOTICE.md` pins a commit.

## Maintaining

Before changing how something works, read [docs/decisions.md](docs/decisions.md): it says why it is that way, and what the user decided. Record a new decision there.

| Change | Update together |
| --- | --- |
| Anything a user of the skills would notice | `CHANGELOG.md`, under `[未發布]` |
| `README.md` | `README.en.md`, with the same sections, tables and commands |
| Add, rename or remove a skill | `.claude-plugin/marketplace.json`, `README.md`, `README.en.md`, `docs/guide/`, `evals/triggers.md`, the list above, every skill that calls it |
| Description | `evals/triggers.md`, then try the examples again |
| Something listed in `evals/untested.md` was seen working | Remove it there |
| What a skill does, asks or leaves behind | Its section and diagram in `docs/guide/`, written for the person using it |
| Issue format | `docs/issue-format.md` and the templates in `.github/ISSUE_TEMPLATE/` |
| These steps | `CONTRIBUTING.md`, the short version for people |
| `project.md` heading | Every skill that reads it |
| `plan.md` format | `plan-format.md`, `plan-example.md`, both skeletons and `check-plan.mjs` in `blueprint` |
| `rule-format.md` | Both copies, in `create-project-rules` and `maintain-project-rules` |

1. Start from a run that went wrong or a repeated correction. Unless it is fixed on the spot, record it as an issue by [docs/issue-format.md](docs/issue-format.md); show the text to the user before posting it. Fix it with a script or check when one can catch it; otherwise change the text, and remove what it replaces.
2. Update the files in the table, then run `node scripts/check-skills.mjs`. After a change to a script, and before every release, also `node --test scripts/tests/*.test.mjs`. CI runs both, and `scripts/check-install.mjs`; a weekly job runs `check-links.mjs` and `check-diagrams.mjs`.
3. Try the skill once in a throwaway project, without `-g`: a global install overrides same-named skills in every project.
4. Commit as `<type>(<skill>): <subject>`, no AI attribution, with the changelog entry in the same commit. Pushing or creating a remote needs the user's approval.

**Changelog and versions.** One version covers the whole repository. `CHANGELOG.md` opens with the format, the categories and which part of the version to raise; follow it. Write entries in Traditional Chinese, for someone deciding whether to upgrade. To release, when the user asks: turn `[未發布]` into `[x.y.z] - <date>`, add an empty `[未發布]` above it, commit as `chore(release): vx.y.z`, and tag that commit `vx.y.z`. A tagged version is never edited or tagged again; a mistake becomes the next patch.
