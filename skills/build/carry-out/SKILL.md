---
name: carry-out
license: MIT
description: 'Carry out an approved plan.md: build it wave by wave, prove every scenario, have the risky parts attacked, open the pull request, then keep fixing what CI and code review find until it can be merged. Use when the user says a plan is approved, to start, continue or resume it ("start wave 1"), to finish the tasks that are left, or to follow up on its pull request. Start here before opening the plan or the code. Not for work without a plan (blueprint), or for reviewing a change on its own (agent-code-review).'
---

# Carry out a plan

Turn the plan into a change whose every claim someone else can check. Work from the file, not from memory: a new session must be able to go on from `plan.md` and `report.md` alone.

## 1. Pick up the plan

Read all of `plan.md`, and `report.md` beside it if there is one. Start at the first task that is not ticked.

- `status: draft`: say which question or approval is missing, and stop.
- Code that the plan describes has changed since: check the facts it rests on before building on them.

Take commands, branch rules and `Allowed without asking` from `.claude/project.md`, or detect them. Create the branch named in Execution Process, in a separate worktree when `Worktrees` says so or when the checkout holds other people's changes.

Run the checks once before changing anything, so that failures that were already there can be told from new ones. For a full plan, copy the `Report template` from `.claude/project.md`, or [assets/report.md](assets/report.md), to `report.md`. Add the sections Proof, Attack and Review if the project's template has nothing for them: other skills read them. A short plan keeps its results in `plan.md`, and gets a report only when there is an attack to record.

## 2. Build, wave by wave

1. **Prove first.** Before a `changed` scenario is implemented, write its test and see it fail, by the rules in [references/proof.md](references/proof.md).
2. **Hand out the tasks.** Give a subagent its task, the rules for its files, and from the plan, in full: the introduction of Design, every record the task cites, the modules and test rows for its files with the facts they are based on, and Quality. Whoever implements does not edit the test. Subagents that work at the same time only edit files; installing, checks and commits stay with you. Without subagents, do the tasks in order.
3. **Compare** the changed files with the plan. Account for any file that no task names.
4. **Run the checks yourself**: `Verify` under `## Commands` in `.claude/project.md`, or type check, lint, test and build one by one.
   - Use the read-only form, and go on after a failure, so that one pass shows every problem.
   - A run that found no tests, or skipped the ones that matter, has not passed.
   - Go on only when everything passes, or when the same failure was there before this work and is reported.
5. **Tick and commit.** Tick the finished tasks. Call the Skill tool with "git-commit"; if it is not installed, make one Conventional Commit per logical change. A local commit on the work branch is part of the plan and needs no question, whatever `Allowed without asking` says.

**When a task fails**, send it back once with the exact error. If it fails again, take it over: reproduce it with one command, write down the possible causes, test them one at a time, and fix the cause where all callers pass. When the failed fixes share an assumption, write it down and test it before the next one. After three failed attempts, stop and tell the user what is known.

**When something turns out different**, add a record to the plan that names what it replaces, before going on. A change to Goal, Non-goals, Scenarios or Decisions needs the user's approval again.

## 3. Prove the scenarios

Run every check under Verification by the rules in [references/proof.md](references/proof.md), and write each result down. Fix what fails and run it again.

## 4. Have it attacked

When `Attack` names targets, read [references/attack.md](references/attack.md) once the proof is committed, and start a new subagent with the brief. Carrying out the plan includes this subagent, for a short plan too, so start it without asking. Trying to break the change yourself is not an attack: whoever wrote it has the same blind spots. With `none`, go on.

## 5. Have it reviewed

If pull requests here are reviewed automatically (`Reviewer` in `project.md`), leave the review to that, except for what it does not cover: a change to the review or CI setup itself, or to security.

Otherwise call the Skill tool with "agent-code-review"; if it is not installed, give the diff, the scenarios and the rules to one fresh subagent and check each of its findings yourself. A fix for a finding is proved like any other change.

## 6. Open the pull request

Call the Skill tool with "write-pr"; if it is not installed, write what changed, the evidence for each scenario, the attack, the risk and what is not verified. Pushing and opening need the user's word, or `Allowed without asking`. When you ask, say that Auto-fix is on by default: after the push you fix, commit and push on your own until the pull request is clean, unless the user says no.

Then follow [references/watch-pr.md](references/watch-pr.md): turn on Auto-fix, wait for CI and the review, fix what is confirmed, report by category, and check again before a merge. Merging needs the user's approval each time. Once it is merged, call the Skill tool with "wrap-up"; if it is not installed, list the branch and the worktree that can go, and delete them only after the user agrees.

## 7. Report

Say what the user will notice, then:

- each request (`U`) from Context: done, done differently, or not done
- each scenario as `proven`, `not proven` or `undecided`, with its evidence
- tasks dropped or done differently, and why
- attack and review findings that are still open
- what only a person can check, from `Walkthrough` and the `human` checks

Only `proven` counts as done. If the user had to correct the same mistake twice, call the Skill tool with "maintain-project-rules"; if it is not installed, propose the rule in the report.
