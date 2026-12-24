---
name: blueprint
description: 'Plan work in a plan.md before anything is changed, and carry out approved plans. Looks up the facts, interviews the user on the open decisions, then writes scenarios, risks, tasks and checks. Use when a task will change code or configuration, when the user asks to plan, design, scope or question an idea, or when the user says a plan is approved, to start, continue or resume it ("start wave 1"). Start here before opening the plan or the code. Small, clear changes get the short plan and go straight on. Not for questions about existing code.'
---

# Blueprint

Produce a plan that another agent, starting with an empty context, can carry out without guessing.

To carry out or resume a plan that already has `status: stable`, read it and go to step 6, starting at the first task that is not ticked.

Until a full plan is approved, write nothing but the plan file. Work in the normal mode, not the host's plan mode, because the plan is a file that stays with the project.

## 1. Look up the facts

Read the code, rules, history and documents that the request touches. Use the project's knowledge graph first if there is one. Anything that can be looked up is yours to find; ask the user only for decisions.

Read `## Risk`, `## Docs` and `## Agents` in `.claude/project.md`. If the file is missing, use the defaults below and say so once.

Done when you can name the files that will change, how they behave today, and who depends on them.

## 2. Choose the size

Use the **full** plan when any of these is true; otherwise the **short** one:

- more than about three files, or more than one module
- what the user will see is not settled
- permissions, authentication, data migration, or a path listed under Risk
- CI, deployment or dependencies
- it cannot be undone by reverting a commit

A short plan that meets one of these on the way becomes a full plan.

## 3. Settle the decisions

If a decision is open that changes the result, read [references/interview.md](references/interview.md) and interview the user. If nothing is open, go on.

## 4. Write the plan

Folder: `<plans folder>/<YYYY-MM-DD>-<short-name>/plan.md`, where the plans folder comes from Docs, by default `docs/reports/tasks`. Take the date, and the time for `generated.at`, from the system clock.

Copy [assets/plan-full.md](assets/plan-full.md) or [assets/plan-short.md](assets/plan-short.md) and fill it in by the rules in [references/plan-format.md](references/plan-format.md). Headings and field labels stay in English; the content is in the user's language.

Write each task so that it can be handed over alone: exact files, the change, what to leave untouched, and a condition that shows it is done. Name subagents from Agents, or `main` when there are none.

Then check the format and fix what it reports. The script is in this skill's folder:

```bash
node <skill folder>/scripts/check-plan.mjs <path to plan.md>
```

Before showing the plan, reread it as the agent who has to carry it out. Every place where that agent would have to guess is a missing decision or fact.

## 5. Get the go-ahead

- **Short plan**: say in two or three sentences what will change and how it will be checked, link the plan, set `status: stable`, and start.
- **Full plan**: link the plan and summarize what the user will notice, the decisions made for them, the largest risk, and anything that cannot be undone. Ask one question: whether to go ahead. Wait for the answer, then set `status: stable`.

A request to change the plan is not an approval. Update the plan, check it again, and ask again.

## 6. Carry it out

Work from the file, not from memory:

1. Create the branch named in Execution Process.
2. Do the tasks wave by wave. Give a subagent its task plus the full text of every record the task cites. Without subagents, do the tasks in order.
3. After each wave, compare the changed files with the plan, then run the project's checks yourself: the `Verify` command under `## Commands` in `.claude/project.md`, or, when there is none, type check, lint, test and build one by one. If the file is missing, use the commands the project defines.
   - Use the read-only form, and go on after a failure, so that one pass shows every problem.
   - A run that found no tests, or skipped the ones that matter, has not passed.
   - Continue only when everything passes, or when a failure was there before this work and is reported. Then tick the finished tasks and commit. Call the Skill tool with "git-commit"; if it is not installed, make one Conventional Commit per logical change.
4. When something turns out different, add a record that names what it replaces before going on. A change to Goal, Non-goals, Scenarios or Decisions needs the user's approval again.
5. Run every check under Verification and compare the output with `Expect`, not only the exit code. Where there is a `Break`, make that change, see the named test fail, restore the code, and confirm with `git diff` that nothing of it is left. Mark each check passed, failed or not run, with its evidence. A `human` check stays not run until the user confirms it.

Finish by reporting each scenario with its evidence, each task that was dropped or done differently, and each check that did not run. This skill does not attack its own work: when `Attack` names targets, report them as not attacked yet.
