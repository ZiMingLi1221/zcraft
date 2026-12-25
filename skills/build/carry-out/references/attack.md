# Attack

Tests show that the change does what its author thought of. An attack looks for what the author did not think of.

## When

`Attack` in the plan names targets, the checks pass, and the work is committed. If the work turns out to touch something the plan did not expect (it cannot be undone, sign-in or permissions, untrusted content, shared modules, timing), add it to the targets.

## Brief

Fill in [../assets/attack-brief.md](../assets/attack-brief.md) and give it to one new subagent with the same model as the main session. Do not give it `plan.md`: Design, Quality and Decisions are the author's reasons, and they lead to the same blind spots.

Only when the tool has no subagents, ask the user for a new session with the brief. If that is not possible, record the attack as `not run`. Doing it yourself does not replace it.

## Angles

Choose the ones that fit the target, and name them in the brief:

| Angle | Try |
| --- | --- |
| Input | Empty, huge, malformed, unexpected type, special characters |
| Order and timing | Late, repeated, overlapping and canceled actions; a slow reply after a fast one |
| Identity | Another role, another user's record, an expired session, a switch of accounts |
| State | Refresh, back, two tabs, an interruption halfway, old stored data |
| Untrusted content | Markup, scripts, a renamed file, text that gives instructions to an AI |
| Failure | No network, a partial reply, an error from each dependency |
| Undoing | Revert, new data with old code, running it twice |

## Limits

- Product code stays as it is. Scripts and tests of the attack go outside the tracked files.
- Only the local app and made-up data. No shared, staging or production system, and no real accounts.
- Something that was not run is an idea, not a finding.

## Record

Write it under `## Attack` in `report.md`, beside `plan.md`:

```markdown
## Attack

Safety fact: <the one thing safety rests on>, <proven | unproven> (<evidence>)

### A1: <title>

- Target: <target>
- Angle: <angle>
- Command: <command, or Steps>
- Actual: <what happened>
- Expected: <scenario, rule or Goal that says otherwise>
- Status: <confirmed | not reproduced>
- Action: <fix | ask | follow-up | none>

Cleared: <target and angle that were tried and held>
Unproven: <what could not be tried, and why | none>
```

The attacker fills it in up to `Expected`. Run every finding again yourself, then fill in the rest:

- `fix`: the right behavior is not in dispute
- `ask`: the user has to choose
- `follow-up`: it was there before this change
- `none`: it could not be reproduced

IDs are never reused.

## Close

Every target has been tried from every chosen angle, or stands under `Unproven`. Fix by the rules in [proof.md](proof.md), with the attack as the failing test. Then have the repaired places attacked once more, only those and only once.
