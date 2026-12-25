---
type: Plan
title: <title>
description: <one sentence>
status: draft
tags: [<topic>]
generated: { by: "<agent>/<model>", at: "<YYYY-MM-DDThh:mm:ss+hh:mm>" }
---

# <title>

## Context

<why this comes up now>

| ID | Request | Where |
| --- | --- | --- |
| U1 | <what the user asked for> | <IDs, or Non-goal: reason> |

## Goal

<goal>

## Non-goals

- <non-goal>

## Decisions

### D1: <title>

- Choice: <choice>
- Rejected: <alternative, and why not>
- By: <user | agent>

## Open Questions

### Q1: <question>

- Owner: <who>
- Blocks: <task IDs | None>

## Current State

### F1: <title>

- Fact: <what it does today, with the actual values>
- Source: <path and symbol | command | link>

## Impact

### I1: <title>

- Where: <who or what is affected>
- Effect: <effect>

Searched: `<command>`, <number> hits in <number> files, <what they have in common>

## Scenarios

| ID | Given | When | Now | After | Behavior |
| --- | --- | --- | --- | --- | --- |
| S1 | <starting point> | <action> | <behavior today> | <behavior afterwards> | <changed, or unchanged> |

## Design

<the idea, and a sketch of how the parts work together>

### M1: <module>

- Files: <paths>
- Based on: <F IDs, or None (new)>
- Change: <symbol, from what to what>
- Interface: <signatures, types, props, events>
- Flow: <how data and control move, also when something fails>
- Limits: <what it deliberately does not handle>

## Quality

- Layering and coupling: <what the design does, or None (reason)>
- Errors: <what the design does, or None (reason)>
- Security: <what the design does, or None (reason)>
- Resources: <what releases timers, listeners and requests, or None (reason)>
- Compatibility and deployment: <what the design does, or None (reason)>

## Tests

### Existing

| File | Change | Why |
| --- | --- | --- |
| <path> | <none, edit or remove> | <why> |

### New

| File | Test | Proves |
| --- | --- | --- |
| <path> | <name of the test> | <S IDs> |

## Risks

### R1: <title>

- Area: <area>
- When: <trigger>
- Breaks: <what goes wrong>
- Prevention: <task or check ID, and how>

Door: <one-way | two-way>, <reason>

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

Environments:

| Environment | Tool | For |
| --- | --- | --- |
| <environment> | <tool> | <V IDs> |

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
- Walkthrough: <what a person looks at, and when | None>
- Commits: <who, when, where the cuts are>
- Push: <when, and what has to be agreed first>
