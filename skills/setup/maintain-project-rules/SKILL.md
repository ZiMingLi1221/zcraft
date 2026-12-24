---
name: maintain-project-rules
license: MIT
description: 'Record a standing convention or correct an outdated one in the repository''s agent rules (.claude/rules/). Use when the user says how something must be done from now on ("always", "never", "from now on"), when the same mistake is corrected again, when a rule contradicts the code, or when a change moves, renames or removes something a rule cites. Start here before exploring the code. Not for writing the first rule set; that is create-project-rules.'
---

# Maintain project rules

Keep `.claude/rules/` small and true. A wrong rule does more harm than a missing one, because agents follow it.

Edit rule files only. Read [references/rule-format.md](references/rule-format.md) before writing one. If the project has no rules yet, suggest `/create-project-rules` and stop.

## 1. Find the cause

| What happened | Do |
| --- | --- |
| A rule and the code disagree | Find out which one is right, from history and callers. If the rule is old, correct it. If the code is wrong, report it as a defect and leave the rule |
| The user states a standing convention | Write it in the matching topic |
| The same mistake was corrected twice | Check whether a rule already covers it. If so, the rule is not working: propose a lint rule, type or test, or else make its wording and `paths` reach the situation |
| A change moved, renamed or removed something | Search the rules for the old path, symbol or command, and update every hit |
| Two rules overlap, or a tool now enforces one | Merge them, or retire the one that is no longer needed |

A correction that concerns only the task at hand is not a rule.

## 2. Change as little as possible

Edit the existing rule before adding a new one. Keep its heading unless the subject changed, because other files may refer to it. A new rule must pass the four tests in the reference.

When several rules turn out to be stale, handle the one at hand, list the rest, and offer to go through them.

## 3. Get approval

Show the rule before and after, with the evidence, and stop there. Edit no rule file until the user agrees, even to correct a single path: a report that something moved is not yet agreement to the new wording. The one exception is a convention the user has just dictated: write it and show the result.

## 4. Verify and report

Check that each changed rule cites paths, symbols and commands that exist, and that its `paths` still match a file. Report one outcome:

- **Clean**: the rules already say this; nothing changed
- **Changed**: each rule, before and after, and why
- **Blocked**: which decision or evidence is missing
