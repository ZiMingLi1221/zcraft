# Rule format

Shared by `create-project-rules` and `maintain-project-rules`; both copies stay identical.

## What earns a rule

Rules cost context and attention in every session that loads them. Write one only when it passes all four:

1. **Not visible in the code.** Reading the files involved would not reveal it.
2. **Not enforced already.** No type, linter, test or CI job catches it. When one cheaply could, propose that check instead of the rule.
3. **Specific to this project.** General good practice is left out.
4. **Backed by evidence.** An existing document, a repeated pattern, a past failure, or the user's word.

A pattern found once is an example, not a convention. Two sightings make a candidate.

## Topics

One file per topic, named after it. Create a file only when it has content; merge a topic with a single rule into its nearest neighbor.

| Topic | Answers |
| --- | --- |
| `stack` | Which library or framework feature is used here, and which is avoided |
| `boundaries` | Which layer may call which |
| `data` | Who owns state, where it may be stored, how it is converted |
| `placement` | Where new code goes, and how it is named |
| `reuse` | Which shared building block to use before writing a new one |
| `errors` | How failures are raised, handled and shown |
| `security` | Access rules, secrets, trust of outside input |
| `testing` | What is tested at which level, with which helpers |
| `commands` | Traps in the commands. The commands themselves are in `.claude/project.md` |
| `workflow` | Branching model, releases, and why they are that way |
| `pull-requests` | What reviewers expect, size, evidence, who merges |
| `ci` | What must pass, what each job proves, known limits |
| `domain` | Terms, business processes, and rules that code alone does not explain |
| `pitfalls` | Failures that happened here and could happen again |

## File

```markdown
---
paths:
  - "src/api/**/*.ts"
---

# Errors

## Show the server's message for blocked moves

- Rule: When the server rejects a move, MUST show the message it returned.
- Why: One code covers several causes, so a fixed text would be wrong for most of them.
- Example: `src/orders/moveOrder.ts` `handleRejected`
- Check: review
```

- The heading identifies the rule, so it is unique in the project. Rules are not numbered.
- `Rule` starts with the situation (`When ...`) and uses `MUST` when breaking it causes a defect, `SHOULD` when a reason can justify an exception.
- `Why` names the consequence. A rule without a known reason is a question for the user.
- `Example` gives a path and a symbol, not a line number and not copied code.
- `Check` is the command that detects a violation, or `review`.
- `domain` may hold definitions and tables instead of this form.

## When a file loads

- With `paths`: when a matching file is read or changed. Use this by default, with the narrowest pattern that covers the rule.
- Without `paths`: in every session. Keep this for what every task needs, such as `domain`, `workflow` and `pull-requests`, and keep those files short.

A path-scoped rule stays invisible while a new file is being planned. If a rule must be known at that point, put one line in the main instruction file that says when to read which rule file.

Other tools may not load `.claude/rules/`. If the project is also used with them, list the rule files in `AGENTS.md`, each with the situation in which to read it. When unsure how a host loads rules, read its current documentation.

## Checks before finishing

- Every path, symbol and command in the rules exists.
- Every `paths` pattern matches at least one file.
- No rule contradicts another rule, the main instruction file or `.claude/project.md`, and none says the same thing twice.
- No secret, personal data or environment value appears.
- In a new session, the files without `paths` are listed as loaded, and reading one matching file loads each of the others.
