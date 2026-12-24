# Proof

A passing test shows something only if it can fail for the right reason.

## Changed behavior, and every bug fix

1. Write the test from the scenario, not from the code.
2. Run it before the implementation. It must fail on its assertion, with the behavior of `Now`. A missing import, a typo or a broken setup is not evidence.
3. Record the command, the failing line, and the fingerprint of the test file: `git hash-object <test file>`.
4. Implement. Run the same command: it passes, and the output names the test.
5. If the fingerprint has changed, the earlier failure no longer counts. Run the new test against the old code again.

When the code came first, run the new test on the old code in a separate worktree of the base commit, outside this checkout. Run a test there that must pass as well: if that one fails too, the setup is broken, not the behavior. Remove the worktree afterwards.

## Unchanged behavior

The check passes before and after the change, and can fail: make the change named under `Break`, see the named test fail, and restore the code. Confirm with `git diff` that nothing of it is left.

## Existing tests

A test that was changed, deleted or skipped needs the scenario that calls for it. Without one, the change broke something: restore the test.

## Other methods

- **Browser**: clicks, menus, focus, dragging and layout are tried with real input in the running app. If the project has its own skill or script for driving the app, follow it. A call to `.click()` in a test does not show that a person can click. Keep a screenshot.
- **Human**: stays `not run` until the user confirms it. Say exactly what to look at.

## Conclusions

Compare the output with `Expect`, not only the exit code.

| Conclusion | When |
| --- | --- |
| `proven` | Every check of the scenario ran and gave what it had to give, before and after |
| `not proven` | A check failed, or did not run |
| `undecided` | The checks ran, but the result does not settle it, such as a test that passes and fails by turns |

Write `Result` under each `V` record: passed, failed or not run, with the evidence. A full plan also gets its row in `report.md`.
