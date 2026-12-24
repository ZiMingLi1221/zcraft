# Diagnose

Find the cause before planning the fix. A plan built on a guess fixes the symptom.

Until the cause is shown, fix nothing. Scripts, tests and logging for the search are allowed, marked with one unique prefix so that they can be found again. Replace secrets in anything you show with `<REDACTED>`.

## 1. Make it fail on command

Get one command that shows the user's exact symptom. Try, in this order: a test, a request to the running app, a command-line call, a scripted browser, a replay of recorded input, a small harness around the suspected part.

- **It fails only sometimes**: raise the rate instead of waiting for luck. Repeat it many times, run it in parallel, narrow the timing, add delays. Note how often it fails out of how many runs.
- **It once worked**: let `git bisect` find the commit, in a separate worktree.
- **It cannot be reproduced**: stop. Say what was tried, and ask for access to where it happens, a recording or log, or permission to add logging. Do not go on with a guess.

Then cut inputs and steps one at a time until everything left is needed for the failure.

## 2. Find the cause

1. Write down three to five possible causes. For each, say what you would see if it were true.
2. Test the one that rules out the most first. Change one thing at a time.
3. Follow the symptom back to the first place where something goes wrong. Where it shows is often not where it starts.
4. When two or more attempts that share an assumption have failed, write the assumption down and test that instead.

For slowness, measure first: several runs, the same data, and a profile or query plan that shows where the time goes. Check that the number measures the work you think it does.

## 3. Show it

The cause is found when you can switch the failure on and off by changing only that. Otherwise it is a theory: say so and go on looking.

Remove the logging and scripts, search for the prefix to confirm, and check with `git status` that no product code has changed. Keep the shortest command that fails: it becomes the first check in the plan.

## 4. Choose the fix

Fix it where the cause is and where all callers pass, not where it shows. Look for the same mistake elsewhere and include those places, or list them as Non-goals. If the test cannot reach the real cause, say so in the plan.
