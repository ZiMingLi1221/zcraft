# Interview

The goal is a shared understanding: no decision that changes the result is left open or silently assumed.

## Rounds

Decisions depend on each other. In each round, ask every question whose prerequisites are settled, and hold back those that depend on an answer still missing. After the answers, work out which questions are now open and ask the next round.

A fact that can be looked up is not a question. Look it up, and keep back only the questions that depend on it.

## Asking

Write in the user's language, in plain words. Open the round with two or three sentences on how things work today and where the problem lies, so that the questions make sense on their own. Then for each question:

```
**Q1: <the decision, as a question>**
Why it matters: <what depends on it>
- A. <option>: <what the user will see, and what it costs>
- B. <option>: <what the user will see, and what it costs>
Recommended: A, because <reason>.
```

Word the question so that "yes" accepts the recommendation. Describe options by their effect, not by their implementation. When only one option is reasonable, do not ask: decide, and record it with `By: agent`.

## What to cover

Go through these and ask only where the answer is open and changes the result:

- Who it is for, and how they will notice that it works
- What it must not change
- Empty, missing, invalid, duplicate, very large and simultaneous cases
- Failure: what the user sees, and what is kept
- Permissions and data that must stay private
- Existing data, existing callers, and how to go back
- Where it ends: what belongs to a later task

If the user brings an unfamiliar subject, sort what matters into known, known to be open, and not noticed yet. Explain the third group first; that is where the expensive surprises are.

## Finishing

Stop when no question is left that would change the plan. Repeat the decisions in a few lines and let the user correct them. Put what stays open on purpose under Open Questions, with its owner and the tasks it blocks.
