# Plan format

The only definition of the plan's sections, records and rules. The files in `assets/` are skeletons of it, and `scripts/check-plan.mjs` checks what can be checked mechanically.

## Sections

Keep this order. The short plan uses only the sections marked **S**. A section with nothing to say contains `None`.

| Section | Holds |
| --- | --- |
| Goal **S** | The result and why it is wanted, in one to three sentences |
| Non-goals **S** | What a reader might expect and will not get |
| Decisions | `D` records |
| Open Questions | `Q` records |
| Current State | `F` records |
| Impact | `I` records |
| Scenarios **S** | `S` records |
| Design | The shape of the solution: data, flow, files. A tree, table or short sketch where it is clearer than prose |
| Risks | `R` records, then `Checked, no risk:` and `Door:` |
| Implementation Tasks **S** | `T` records |
| Verification **S** | `V` records |
| Execution Process **S** | `Branch:`, `PRs:`, `Attack:`, `Walkthrough:` |

`status` in the frontmatter says only whether the plan was approved: `draft` before, `stable` after. It does not change when the work is finished; the ticked tasks and the results show that. A plan that is dropped becomes `deprecated`.

## Records

Each record is a level-3 heading, `### D1: <title>`, followed by its fields as list items. Tasks are checkboxes instead, so that they can be ticked: `- [ ] **T1: <title>**`, with the fields indented by two spaces.

| Record | Fields |
| --- | --- |
| `D` decision | `Choice` · `Rejected`: the alternatives, and why not · `By`: `user` or `agent` |
| `Q` open question | `Owner`: who answers · `Blocks`: task IDs, or `None` |
| `F` fact | `Fact` · `Source`: path and symbol, command, or link |
| `I` impact | `Where`: the caller, screen, user or system affected · `Effect` |
| `S` scenario | `Given` · `When` · `Now` · `After` · `Behavior`: `changed` or `unchanged` |
| `R` risk | `Area` · `When`: what sets it off · `Breaks`: what goes wrong · `Prevention`: the task or check that handles it |
| `T` task | `Files` · `Do` · `Untouched` · `Covers`: S, R or D IDs · `Depends`: T IDs, or `None` · `Wave`: a number · `Agent` · `Done when` |
| `V` check | `Covers`: S, R or T IDs · `Method`: `command`, `browser` or `human` · `Command`, or `Steps` for the other two · `Expect` · `Break`: for `unchanged` scenarios · `Result`: added once it ran: passed, failed or not run, with the evidence |

`Behavior: changed` covers new behavior and corrected behavior alike. `Behavior: unchanged` marks what must survive the change; `Now` and `After` are then the same.

A check that passes before and after the change proves an `unchanged` scenario only if it can fail. `Break` says what to break in the code for a moment and which test must then fail. Restore the code after seeing it fail.

`Checked, no risk:` lists areas that were examined and found safe, so that nobody examines them twice. `Door:` is `one-way` when a revert does not restore the old state (deleted data, published versions, changed contracts), otherwise `two-way`, with one sentence of reason.

## Rules

1. IDs are never reused or renumbered.
2. After approval, records are not rewritten. Add a new one with a `Replaces: <ID>` field.
3. Every scenario is covered by a check. Every `changed` scenario is also covered by a task, and every `unchanged` one by a check with `Break`.
4. Tasks in the same wave do not share a file. A task runs in a later wave than the tasks it depends on.
5. A question that blocks a task keeps the plan at `status: draft`. Its answer becomes a `D` record with `Replaces: Q1`.
6. A `Done when` or `Expect` can be answered yes or no by someone who was not there.
7. Cite code by path and symbol, not by line number.
8. For a command, `Expect` gives the exit code and, in quotes or backticks, text that must appear in the output and appears only when the intended tests ran and passed. The exit code alone is not enough: a test runner can exit with 0 after its name filter matched nothing. Quote the name of a test rather than a count, because some runners count such a run as passed.

## Execution Process

- `Branch`: the name, following the project's pattern.
- `PRs`: one item per pull request, with its task IDs and `(here)` or `(separate session)`. Use a separate session only when the work has its own branch, shares no files, does not wait for results from here, and the user agrees. It then gets its own `plan.md`.
- `Attack`: the behavior or module that someone who did not write the change tries to break once the checks pass, or `none (<reason>)`, where the reason says why no condition below holds. That the change is small is not a reason. Name targets when any of these holds:
  - it cannot be undone
  - it decides who is signed in, or who may see or do what; this includes a bug that showed someone data that was not theirs
  - it handles untrusted content, such as AI answers, uploads or raw HTML
  - several modules share the changed code
  - its result depends on timing, such as streams, repeated clicks or switching accounts
- `Walkthrough`: what a person should look at before the merge, or `None`.

## Example records

```markdown
### S1: Expired link

- Given: a user opens an invitation link older than 7 days
- When: the page loads
- Now: a blank page
- After: a message says the link has expired, with a button to request a new one
- Behavior: changed

### S2: Valid link

- Given: a user opens an invitation link from today
- When: the page loads
- Now: the sign-up form opens
- After: the sign-up form opens
- Behavior: unchanged

- [ ] **T1: Show the expired state**
  - Files: `src/invite/InvitePage`, `src/invite/messages`
  - Do: render the expired message when the lookup returns the expired error code
  - Untouched: the lookup request and the valid-link path
  - Covers: S1
  - Depends: None
  - Wave: 1
  - Agent: main
  - Done when: the test "shows the expired message" passes

### V1: Expired link test

- Covers: S1
- Method: command
- Command: `<single test command> InvitePage`
- Expect: exit code 0, and the output contains `✓ shows the expired message`

### V2: Valid link test

- Covers: S2
- Method: command
- Command: `<single test command> InvitePage`
- Expect: exit code 0, and the output contains `✓ opens the sign-up form`
- Break: make the lookup in `src/invite/InvitePage` always return the expired code; "opens the sign-up form" must fail
```
