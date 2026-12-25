---
name: blueprint
license: MIT
description: 'Plan work in a plan.md before anything is changed. Sorts the request by type, size and risk, finds the cause of a bug, interviews the user on the open decisions, then writes scenarios, risks, tasks and checks, and gets the go-ahead. Use for every change to code or configuration, before the first edit, also for a one-line fix or a bug whose cause is unknown, and when the user asks to plan, design, scope or question an idea. Start here before opening the code. Small, clear changes get the short plan and go straight on. Not for a plan that is already approved (carry-out), or for questions about existing code.'
---

# Blueprint

Produce a plan that another agent, starting with an empty context, can carry out without guessing.

A plan that already has `status: stable` needs no new planning: go to step 6.

Until a full plan is approved, write nothing but the plan file and the throwaway scripts and logging of a diagnosis, which are gone before the plan is shown. Work in the normal mode, not the host's plan mode, because the plan is a file that stays with the project.

## 1. Look up the facts

Read the code, rules, history and documents that the request touches. Use the project's knowledge graph first if there is one. Anything that can be looked up is yours to find; ask the user only for decisions.

Keep notes while reading, for each place that will change: path and symbol, what it does today with the actual values, and the search that shows who uses it. They go into the plan. What stays in the conversation is lost to the agent that builds the change and to its reviewer.

Read `## Risk`, `## Docs` and `## Agents` in `.claude/project.md`. If the file is missing, use the defaults below and say so once.

Done when you can name the files that will change, how they behave today, and who depends on them.

## 2. Choose the route

Read [references/routes.md](references/routes.md) and settle three things, each on its own:

- **Type**: new behavior, bug, refactoring, slowness, dependency or configuration, or a question to try out. It decides what must be known before the plan. A bug whose cause is not shown yet, or slowness, goes through [references/diagnose.md](references/diagnose.md) first.
- **Size**: the short or the full plan.
- **Risk**: whether anything has to be attacked, also in a one-line change.

Tell the user the route in one line, with the reason.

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

Folder: `<plans folder>/<YYYY-MM-DD>-<short-name>/plan.md`, where the plans folder comes from Docs, by default `docs/tasks`. Take the date, and the time for `generated.at`, from the system clock.

Copy [assets/plan-full.md](assets/plan-full.md) or [assets/plan-short.md](assets/plan-short.md) and fill it in by the rules in [references/plan-format.md](references/plan-format.md). Headings and field labels stay in English; the content is in the user's language. Before writing a full plan, read [references/plan-example.md](references/plan-example.md): that is the level of detail to reach. A short plan stays short.

Write each task so that it can be handed over alone: exact files, the change, what to leave untouched, and a condition that shows it is done. Name subagents from Agents, or `main` when there are none.

Then check the format and fix what it reports. The script is in this skill's folder:

```bash
node <skill folder>/scripts/check-plan.mjs <path to plan.md>
```

The script finds what is missing, not what is vague or wrong. Before showing the plan, reread it as the agent who has to carry it out: every place where that agent would have to guess is a missing decision, fact or value. For a full plan, also compare it with the user's messages: is every wish among the requests?

**A full plan is read cold before the user sees it.** Start one new subagent that gets only the plan and the brief in [references/cold-read.md](references/cold-read.md), and close the gaps it finds. Planning includes this subagent, so start it without asking. Rereading the plan yourself does not replace it: you know the code and no longer see what is missing.

## 5. Get the go-ahead

- **Short plan**: say in two or three sentences what will change and how it will be checked, link the plan, set `status: stable`, and start.
- **Full plan**: link the plan and summarize how each request is answered, what the user will notice, the decisions made for them, the largest risk, and anything that cannot be undone. Ask one question: whether to go ahead. Wait for the answer, then set `status: stable`.

A request to change the plan is not an approval. Update the plan, check it again, and ask again.

## 6. Hand it over

Call the Skill tool with "carry-out" and the path of the plan. If it is not installed:

1. Do the tasks in order, starting at the first one that is not ticked. Run the project's type check, lint, test and build after each wave, tick what is finished, and commit it.
2. Run every check under Verification and compare the output with `Expect`. Where there is a `Break`, make that change, see the named test fail, and restore the code.
3. Report each scenario with its evidence and each check that did not run. When `Attack` names targets, report them as not attacked.
