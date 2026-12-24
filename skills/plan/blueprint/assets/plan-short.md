---
type: Plan
title: <title>
description: <one sentence>
status: draft
tags: [<topic>]
generated: { by: "<agent>/<model>", at: "<YYYY-MM-DDThh:mm:ss+hh:mm>" }
---

# <title>

## Goal

<goal>

## Non-goals

- <non-goal>

## Scenarios

### S1: <title>

- Given: <starting point>
- When: <action>
- Now: <behavior today>
- After: <behavior afterwards>
- Behavior: <changed | unchanged>

## Implementation Tasks

- [ ] **T1: <title>**
  - Files: <paths>
  - Do: <change>
  - Untouched: <what stays as it is>
  - Covers: <IDs>
  - Depends: <IDs | None>
  - Wave: <number>
  - Agent: <subagent | main>
  - Done when: <condition>

## Verification

### V1: <title>

- Covers: <IDs>
- Method: <command | browser | human>
- Command: <command, or replace this line with Steps>
- Expect: <exit code, and `text` that must appear in the output; or what a person sees>
- Break: <for unchanged scenarios: what to break, and which test must fail; otherwise remove this line>

## Execution Process

- Branch: <branch>
- PRs:
  - <title>: <task IDs> <(here) | (separate session)>
- Attack: <targets | none (reason)>
- Walkthrough: <what a person looks at | None>
