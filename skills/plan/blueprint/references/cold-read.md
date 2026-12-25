# Cold read

Whoever wrote the plan knows the code and no longer notices what is missing. Before a full plan is shown, one new subagent reads it with nothing else. Planning includes this subagent, so start it without asking.

Give it the full text of `plan.md` and this brief, and tell it not to open the repository:

> You have only this plan. Read it twice.
>
> 1. As the one who must build it, without asking anyone: what do you need to know before writing the code that the plan does not say?
> 2. As the reviewer of the finished change: for what would you have to open the code or ask the author before you could say that the design is right and complete?
>
> Walk through each scenario step by step, and ask at each step what happens if the user goes on typing, clicks again, leaves, or signs out just then, and if the request fails, never answers, or answers late.
>
> List only what would change the code or the verdict. For each: the question, the record it concerns, and what goes wrong if it is guessed.

Then handle every question:

- **The code answers it**: look it up and add it to the `F` record or the module. Do not answer from memory.
- **The design has a hole**: fix the design, and add the scenario and its test.
- **Only the user can answer it**: ask, or make it a `Q` record.
- **It does not matter**: leave it, for a reason you could give.

Run `check-plan.mjs` again. One round is enough; tell the user in the summary what it changed. Without subagents, do the walk through the scenarios yourself and say that nobody else read the plan.
