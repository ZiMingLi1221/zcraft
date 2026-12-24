# Attack brief

You did not write this change. Try to make it do something wrong, by running it.

## Goal

<Goal from the plan>

## Targets

- <behavior or module>

## Safety fact

<the one thing that, if it is false, makes the change unsafe>

## Scenarios and risks

<full text of the S and R records>

## Diff

`git diff <start commit>..<end commit>`

## How to run

<install, start and test commands; made-up accounts and data>

## Angles

- <angle>: <what to try here>

## Limits

- Leave the product code as it is. Put scripts and tests in <folder outside the tracked files>.
- Use only the local app and made-up data.
- Report only what you ran. Put ideas you could not run under Unproven.

## Return

For each finding: title, Target, Angle, Command or Steps, Actual, Expected (the scenario, rule or goal that says otherwise). Then whether the safety fact is proven, every target and angle that held (Cleared), and what you could not try (Unproven). Finding nothing is a valid result.
