# Plan format

The only definition of the plan's sections, records and rules. The files in `assets/` are skeletons of it, `scripts/check-plan.mjs` checks what can be checked mechanically, and [plan-example.md](plan-example.md) shows how much detail a full plan holds.

A full plan has two readers who cannot ask back: the agent that builds it without having seen the conversation, and the reviewer who compares it with the result without opening the code first. What you found out while reading the code and do not write down is lost to both.

## Sections

Keep this order. The short plan uses only the sections marked **S**. A section with nothing to say contains `None`, in a full plan with the reason: `None (<reason>)`. Only Open Questions and Non-goals need no reason.

| Section | Holds |
| --- | --- |
| Context | Why this comes up now, then `U` records: everything the user asked for, one by one, in their sense |
| Goal **S** | The result and why it is wanted, in one to three sentences |
| Non-goals **S** | What a reader might expect and will not get |
| Decisions | `D` records |
| Open Questions | `Q` records |
| Current State | `F` records: what the places that will change do today, with the actual values |
| Impact | `I` records, then a `Searched:` line per search that shows who uses the changed code: the command, the number of hits, and what they have in common |
| Scenarios **S** | `S` records |
| Design | The idea in a few sentences, with a sketch of the flow or a file tree if several parts work together. Then `M` records, one per module |
| Quality | One line each: `Layering and coupling`, `Errors`, `Security`, `Resources` (timers, listeners, requests, memory: what releases them), `Compatibility and deployment`. Add a line for another area that was examined. What the design does about it, or `None (<reason>)` |
| Tests | `### Existing`: each test file that touches the change, `none`, `edit` or `remove`, and why. `### New`: file, name of the test, and the scenarios it proves |
| Risks | `R` records, then `Door:` |
| Implementation Tasks **S** | `T` records |
| Verification **S** | In a full plan `Environments:` first: a table of environment, tool and checks if there are several, otherwise the one and the reason why it is enough. Name what cannot be tried here. Then `V` records |
| Execution Process **S** | `Branch:`, `PRs:`, `Attack:`, `Walkthrough:`; in a full plan also `Commits:` and `Push:` |

`status` in the frontmatter says only whether the plan was approved: `draft` before, `stable` after. It does not change when the work is finished; the ticked tasks and the results show that. A plan that is dropped becomes `deprecated`.

The format and `check-plan.mjs` apply to a plan while it is being written. A plan that was approved under an earlier version of the format stays as it is: it is carried out, reviewed and kept without the newer sections, and is not checked again. Do not run the script over a folder of old plans, in CI or in a hook.

## Records

Each record is a level-3 heading, `### D1: <title>`, followed by its fields as list items. Tasks are checkboxes instead, so that they can be ticked: `- [ ] **T1: <title>**`, with the fields indented by two spaces.

Records other than tasks and modules can also be the rows of a table: the first column is `ID`, the others are named like the fields. Prefer a table for `U` records, and for scenarios as soon as there are more than three, because the reader sees the whole behavior at once and notices the gaps. Write code, tags and types in backticks, and indent a code block that belongs to a field.

| Record | Fields |
| --- | --- |
| `U` request | `Request` · `Where`: the S, D, T, M or V IDs that answer it, or `Non-goal: <reason>` |
| `D` decision | `Choice` · `Rejected`: the alternatives, and why not · `By`: `user` or `agent` |
| `Q` open question | `Owner`: who answers · `Blocks`: task IDs, or `None` |
| `F` fact | `Fact`: the behavior, value, limit or message as it is now, precise enough to compare the change with it · `Source`: path and symbol, command, or link |
| `I` impact | `Where`: the caller, screen, user or system affected · `Effect` |
| `S` scenario | `Given` · `When` · `Now` · `After` · `Behavior`: `changed` or `unchanged` |
| `M` module | `Files` · `Based on`: F IDs, or `None (new)` · `Change`: which symbol changes, from what to what · `Interface`: new or changed signatures, types, props, events, or `None (<reason>)` · `Flow`: how data and control move, also when something fails · `Limits`: what it deliberately does not handle |
| `R` risk | `Area` · `When`: what sets it off · `Breaks`: what goes wrong · `Prevention`: the task or check that handles it |
| `T` task | `Files` · `Do` · `Untouched` · `Covers`: S, R or D IDs · `Depends`: T IDs, or `None` · `Wave`: a number · `Agent` · `Done when` |
| `V` check | `Covers`: S, R or T IDs · `Method`: `command`, `browser` or `human` · `Command`, or `Steps` for the other two · `Expect` · `Break`: for `unchanged` scenarios · `Result`: added once it ran: passed, failed or not run, with the evidence |

`Behavior: changed` covers new behavior and corrected behavior alike. `Behavior: unchanged` marks what must survive the change; `Now` and `After` are then the same.

A check that passes before and after the change proves an `unchanged` scenario only if it can fail. `Break` says what to break in the code for a moment and which test must then fail. Restore the code after seeing it fail.

When the design relies on a function, a request or a library, one fact lists every way it can end: success, early return, error, abort, no answer; and what is guaranteed about order and timing, by whom, and how that was checked. "Not checked" is an answer too, and becomes a risk or an open question.

`Door:` is `one-way` when a revert does not restore the old state (deleted data, published versions, changed contracts), otherwise `two-way`, with one sentence of reason.

## Rules

1. IDs are never reused or renumbered.
2. After approval, records are not rewritten. Add a new one with a `Replaces: <ID>` field.
3. Every request leads somewhere. Every scenario is covered by a check. Every `changed` scenario is also covered by a task, and every `unchanged` one by a check with `Break`.
4. Every file of a task appears in Design or Tests, with the same path. `Do` can then name the module (`M2`) instead of repeating it.
5. Tasks in the same wave do not share a file. A task runs in a later wave than the tasks it depends on.
6. A question that blocks a task keeps the plan at `status: draft`. Its answer becomes a `D` record with `Replaces: Q1`.
7. A `Done when` or `Expect` can be answered yes or no by someone who was not there.
8. Cite code by path and symbol, not by line number.
9. For a command, `Expect` gives the exit code and, in quotes or backticks, text that must appear in the output and appears only when the intended tests ran and passed. The exit code alone is not enough: a test runner can exit with 0 after its name filter matched nothing. Quote the name of a test rather than a count, because some runners count such a run as passed.

## Execution Process

- `Branch`: the name, following the project's pattern.
- `PRs`: one item per pull request, with its task IDs and `(here)` or `(separate session)`. Use a separate session only when the work has its own branch, shares no files, does not wait for results from here, and the user agrees. It then gets its own `plan.md`.
- `Attack`: the behavior or module that someone who did not write the change tries to break once the checks pass, or `none (<reason>)`, where the reason says why no condition below holds. That the change is small is not a reason. Name targets when any of these holds:
  - it cannot be undone
  - it decides who is signed in, or who may see or do what; this includes a bug that showed someone data that was not theirs
  - it handles untrusted content, such as AI answers, uploads or raw HTML
  - several modules share the changed code
  - its result depends on timing, such as streams, repeated clicks or switching accounts
- `Walkthrough`: what a person should look at before the merge, and at which point, or `None`.
- `Commits`: who commits, when, and where the cuts are.
- `Push`: when, and what has to be agreed first.
