<div align="center">

<img src="docs/assets/zcraft.png" alt="A person with a tabby cat resting on their head" width="180">

<h1>zcraft</h1>

<p><strong>Have your AI think first, and show proof when it is done.</strong></p>

<p>
  <a href="README.md">繁體中文</a> ｜ <strong>English</strong>
</p>

<p>
  <a href="https://agentskills.io"><img src="https://img.shields.io/badge/format-Agent_Skills-3b1507?style=flat-square" alt="Format: Agent Skills"></a>
  <img src="https://img.shields.io/badge/tested_in-Claude_Code-93827a?style=flat-square" alt="Tested in Claude Code">
  <a href="https://github.com/ZiMingLi1221/zcraft/actions/workflows/check.yml"><img src="https://github.com/ZiMingLi1221/zcraft/actions/workflows/check.yml/badge.svg?branch=main" alt="Check result"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-a3b18a?style=flat-square" alt="License: MIT"></a>
</p>

<p>
  <a href="#quick-start">Quick start</a> ·
  <a href="#the-skills">The skills</a> ·
  <a href="docs/guide/README.md">Guide</a> ·
  <a href="docs/guide/07-recipes.md">FAQ</a>
</p>

</div>

---

Hi, Zi Ming here. zcraft is the way I work with AI on code, packed into a set of skills you can install in any project.

The guide, the changelog and the contributing pages are written in Traditional Chinese. The skills themselves answer in your language.

## Why it exists

AI writes code quickly, but use it for a while and the same things keep going wrong. zcraft is here to fix them:

| What goes wrong | How zcraft helps |
| --- | --- |
| It starts editing before it understands the request | It looks up how things work today, asks you what only you can decide, and writes a plan first |
| It says "done" and you cannot tell whether that is true | Every result comes with evidence, and what was not checked is reported as not checked |
| It guesses at a bug and makes things worse | It reproduces the bug and finds the cause before fixing anything |
| Fixing one thing breaks another | It writes down what must not change, and has a separate agent try to break the risky parts |
| The chat gets too long, or tomorrow nobody knows where it stopped | Progress lives in files, so a new chat can simply continue |
| Every new project needs the same explanations again | It scans the project once and keeps the commands and rules there |

The big decisions, such as merging and releasing, are always yours.

## How it works

Say what you want to change, and it takes the next steps from there:

```mermaid
flowchart LR
    you(["You say what to change"]) --> blueprint["blueprint<br/>plan"]
    blueprint --> carry["carry-out<br/>build and prove"]
    carry --> commit["git-commit"]
    carry --> review["agent-code-review"]
    carry --> pr["write-pr"]
    pr --> fix["Auto-fix"]
    fix --> merge(["You decide to merge"])
    merge --> wrap["wrap-up<br/>clean up"]
```

For example:

```text
An expired invitation link shows a blank page. Show "This link has expired" and a button to request a new one. Links that are still valid must keep working as they do now.
```

Small changes start right after a short explanation. Larger ones wait for your approval. The [guide](docs/guide/README.md) has every step and more diagrams.

## Quick start

**1. Install.** You need Node.js 22.20 or later. Run this in **your project's folder** and pick the skills you want:

```bash
npx skills@latest add ZiMingLi1221/zcraft
```

**2. Introduce your project.** Open a new chat and type:

```text
/setup-project
```

**3. Say what you want.** There are no skill names to remember, just describe it:

```text
Add a "remember my account" option to the sign-in page
```

To install for one tool, add `-a` and its name, such as `claude-code`, `codex` or `cursor`:

```bash
npx skills@latest add ZiMingLi1221/zcraft -a <agent>
```

> [!WARNING]
> `-g` installs for the whole computer and overrides skills and commands with the same name in every project. Add it only if you mean that.

Other options, updating and removing are covered in [the setup page](docs/guide/01-setup.md).

## The skills

"Automatic" skills start from what you say. For "manual" ones, type `/name`. Each works on its own.

| Stage | Skill | Starts | What it does for you | What it leaves |
| --- | --- | --- | --- | --- |
| Setup | `setup-project` | Manual | Scans the project and records its commands, branches, document folders and risky areas | `.claude/project.md`, subagent files |
| Setup | `create-project-rules` | Manual | Works out the project's rules from its code and history | `.claude/rules/` |
| Setup | `maintain-project-rules` | Automatic | Fixes a single rule when it is outdated, a mistake keeps coming back, or you agree on something new | The updated rule |
| Plan | `blueprint` | Automatic | Sorts the work by type, size and risk, looks things up and writes the plan | `plan.md` |
| Build | `carry-out` | Automatic | Carries out the plan, proves each part, then uses Auto-fix (on by default) to get the pull request clean | Code, `report.md`, pull request |
| Build | `git-commit` | Automatic | Splits changes into commits that each do one thing, without AI attribution | Commits |
| Ship | `agent-code-review` | Automatic | Reviews a change and reports only problems it has confirmed | A review; no code is changed |
| Ship | `write-pr` | Automatic | Writes a pull request that can be reviewed without reading the chat | The text; it opens the pull request only when you ask |
| Ship | `wrap-up` | Automatic | Removes the branch and worktree after a merge, once it is sure that nothing gets lost; also puts away paused or canceled work | A short report |
| Ship | `release` | Manual | Publishes a version one gate at a time, and follows it until it is deployed and merged back | The version, its changelog, a tracking issue |
| Docs | `okf-docs` | Automatic | Writes reports, specifications and handoffs, and keeps their index | Internal documents |
| Explain | `unravel` | Automatic | Explains something from cause to effect so that you can decide | A reply only |

## Goes well with

Good skills maintained by others. zcraft works without them. The full list is in [the companions page](docs/guide/08-companions.md); these are good ones to start with:

| Skill | When | Source |
| --- | --- | --- |
| `create-verification-skill` | Once per project, to generate a skill that drives the real app and keeps evidence | `backnotprop/pstack` |
| `maintain-verification-skill` | After big interface changes or before a release, to bring that skill up to date | `backnotprop/pstack` |
| `diagnosing-bugs` | A bug that is hard to reproduce or keeps coming back | `mattpocock/skills` |
| `grilling` | You only want an idea questioned thoroughly, with no work to do yet | `mattpocock/skills` |
| `prototype` | Answering a design question with throwaway code | `mattpocock/skills` |
| `modern-web-guidance` | Looking up current practice while building web pages | `GoogleChrome/modern-web-guidance` |

## Maintaining

To report a problem or change zcraft itself, start with [CONTRIBUTING.md](CONTRIBUTING.md). The [changelog](CHANGELOG.md) says what each version changed. After a change, run:

```bash
node scripts/check-skills.mjs
```

## License

[MIT](LICENSE): use, change and share it freely, as long as you keep the notice. Parts adapted from others name their source and license in the `NOTICE.md` of each skill.
