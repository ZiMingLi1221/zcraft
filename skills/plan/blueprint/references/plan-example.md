---
type: Plan
title: Undo after archiving a message
description: Archiving shows a notice with Undo for six seconds, and each archive can be undone on its own
status: draft
tags: [messages, notices]
generated: { by: "agent/model", at: "2030-03-04T14:20:31+01:00" }
---

# Undo after archiving a message

<!-- A complete full plan. It shows how much detail is expected, not what your plan should be about. -->

## Context

Support counted 41 requests in February to bring back a message that was archived by mistake. Archive sits next to Reply, and on a phone the two buttons are 8 px apart. The only way back today is to open the Archive folder and search.

| ID | Request | Where |
| --- | --- | --- |
| U1 | After archiving, offer Undo for a few seconds | S1, S2, D1 |
| U2 | Archiving several messages quickly must not lose the earlier Undo | S3, D2 |
| U3 | If the undo fails, say so; the message must not just stay away | S5 |
| U4 | It has to work on the phone, where most mistakes happen | S1, V3 |
| U5 | "Maybe also for delete" | Non-goal: delete is permanent on the server, so it needs a server change first |

## Goal

Someone who archives a message by mistake gets it back with one tap, in its old place, without leaving the list.

## Non-goals

- Undo for delete, move and spam.
- Undo after a reload, or on another device.
- Moving the Archive and Reply buttons apart. That is a separate request.

## Decisions

### D1: How long Undo stays

- Choice: 6 seconds, and the clock stops while the pointer or keyboard focus is on the notice
- Rejected: 3 seconds, the length of today's notices, because reading and reaching for the button took testers 4 seconds; staying until closed, because the notices would pile up
- By: user

### D2: Several archives in a row

- Choice: one notice per archive, at most 3 at a time; a fourth pushes out the oldest, whose archive then stands
- Rejected: one shared notice "3 archived, undo all", because it cannot bring back only the one that was a mistake
- By: user

### D3: When the server is told

- Choice: archive at once, and call `unarchive` on Undo
- Rejected: wait 6 seconds before archiving, because closing the tab in that time would lose the archive without a word
- By: agent

## Open Questions

None

## Current State

### F1: Archiving removes the row first and asks the server second

- Fact: `archive(id)` takes the message out of `items` at once, then sends the request. On failure it calls `reload()`, which loads page 1 and scrolls to the top. It returns nothing, so the caller cannot tell when it is finished.
- Source: `src/messages/messageStore.ts`, `archive`

### F2: The old position is not kept

- Fact: `items` is an array sorted by `receivedAt`, newest first. `archive` uses `filter`, so the index is gone afterwards. Two messages can have the same `receivedAt`; the server then sorts by `id`, descending.
- Source: `src/messages/messageStore.ts`, `archive` and `sortItems`

### F3: Only one notice can be shown

- Fact: `current` holds a single notice. `show(text, kind)` overwrites it and restarts a timer of 3000 ms. There is no button, and no way to close one particular notice.
- Source: `src/notices/noticeStore.ts`, `show`; `src/notices/Notice.tsx`

### F4: The server can already undo

- Fact: `POST /messages/{id}/unarchive` returns 200 with the whole message, 404 when it was deleted in the meantime, and 200 again when it is called twice.
- Source: `docs/api.yaml`, `unarchiveMessage`; tried on the test server on 2030-03-04

### F5: Notices sit at the bottom of the screen

- Fact: `.notice` is fixed at `bottom: 16px`. On screens below 640 px the tab bar is 56 px high and covers the lower part of the notice. Nobody noticed so far, because there was nothing to tap.
- Source: `src/notices/notice.css`, `.notice`; `src/layout/TabBar.tsx`

## Impact

### I1: Every other notice

- Where: the 14 places that call `show`
- Effect: none that a user sees. `show(text, kind)` keeps its signature and its 3 seconds; it now returns an ID that these callers ignore

### I2: The archive shortcut

- Where: `src/messages/shortcuts.ts`, key `e`
- Effect: it calls the same `archive`, so it gets Undo without a change of its own

Searched: `rg "notices\.show\(" src`, 14 hits in 9 files, all with one or two arguments
Searched: `rg "\.archive\(" src`, 3 hits: `MessageRow.tsx`, `shortcuts.ts` and `messageStore.test.ts`

## Scenarios

| ID | Given | When | Now | After | Behavior |
| --- | --- | --- | --- | --- | --- |
| S1 | A list with A, B and C | B is archived | B disappears, nothing else happens | B disappears, and a notice says "Archived" with Undo for 6 seconds | changed |
| S2 | The notice of B is showing | Undo is chosen | Not possible | B is back between A and C, the notice closes, the scroll position stays | changed |
| S3 | A and B were archived within 2 seconds | Undo is chosen on the notice of A | Not possible | Only A comes back; the notice of B goes on with its own time | changed |
| S4 | Three notices are showing | A fourth message is archived | Not possible | The oldest notice goes, and its message stays archived | changed |
| S5 | The connection is lost after archiving B | Undo is chosen | Not possible | The notice becomes "Could not undo" with Try again; B stays away until the server has agreed | changed |
| S6 | B was deleted on another device | Undo is chosen | Not possible | The notice says "This message was deleted", without Try again | changed |
| S7 | Any screen | Settings are saved | "Saved" shows for 3 seconds, without a button | The same | unchanged |
| S8 | The server refuses the archive | B is archived | The list is loaded again from the top, and an error shows | The same, and no Undo is offered | unchanged |

## Design

The notice store learns to hold several notices, each with its own timer and an optional button. The message store returns what is needed to undo. Neither knows the other: `MessageRow` connects them.

```text
MessageRow ── archive(id) ──▶ messageStore ──▶ POST archive
    │                              │
    │◀──── undo(), or null ────────┘
    └── show("Archived", { action }) ──▶ noticeStore ──▶ NoticeList ──▶ Notice
```

### M1: Notice store

- Files: `src/notices/noticeStore.ts`
- Based on: F3
- Change: `current` becomes `notices`, an array with the oldest first and at most 3 entries (`MAX_NOTICES`). Every entry owns its timer. `pause(id)` keeps the time that is left, `resume(id)` starts again with it. Pushing out an entry clears its timer.
- Interface:
  ```ts
  type Action = { label: string; run: () => Promise<void> }
  show(text: string, kind?: Kind, options?: { action?: Action; duration?: number }): NoticeId
  update(id: NoticeId, patch: Partial<Pick<Notice, 'text' | 'kind' | 'action'>>): void
  close(id: NoticeId): void
  ```
- Flow: `show` → entry with timer → timer or `close` removes it. `update` on a closed ID does nothing.
- Limits: at most 3 at a time, for errors too. An error can be pushed out by three newer notices.

### M2: Notice list and button

- Files: `src/notices/Notice.tsx`, `src/notices/NoticeList.tsx`, `src/notices/notice.css`
- Based on: F3, F5
- Change: `NoticeList` is new and draws the entries from `notices`. `Notice` gets the button, disabled while `run` is pending. The fixed position moves from `.notice` to `.notice-list`; below 640 px `bottom` is `calc(56px + 16px)`, so that the tab bar covers nothing. The button is at least 44 px high.
- Interface: `Notice` takes `notice: Notice` instead of reading the store
- Flow: pointer enter or focus → `pause(id)`; leave or blur → `resume(id)`
- Limits: `role="status"` reads the text aloud, but does not move the focus to the button. With the keyboard it is reached by Tab.

### M3: Message store

- Files: `src/messages/messageStore.ts`
- Based on: F1, F2, F4
- Change: `archive` waits for the server and returns an undo function, or `null` when it failed; the failure path stays as it is. Undo calls `unarchive`, then puts the returned message in with the new `insertSorted`, which compares `receivedAt` and then `id`, like the server. If the message is already in `items`, it is replaced, not added.
- Interface:
  ```ts
  archive(id: MessageId): Promise<(() => Promise<UndoResult>) | null>
  type UndoResult = 'done' | 'deleted' | 'failed'
  ```
- Flow: undo → `POST unarchive` → 200: `insertSorted`, `'done'`; 404: `'deleted'`; anything else: `'failed'`
- Limits: if the user has opened another folder by then, the message is not put into the visible list. It is there when the folder is opened again.

### M4: The row connects both

- Files: `src/messages/MessageRow.tsx`
- Based on: F1
- Change: `onArchive` waits for `archive`. With an undo function it shows the notice for 6000 ms; `'failed'` updates that notice to "Could not undo" with Try again, `'deleted'` updates it to "This message was deleted" without a button.
- Interface: None (no props change)
- Flow: see the sketch above
- Limits: the row is gone by the time Undo runs, so the callback must not use its state

## Quality

- Layering and coupling: the stores do not import each other; the row connects them. The notice store knows nothing about messages.
- Errors: three outcomes of the undo, each with its own text (S5, S6). An archive that fails behaves as before (S8).
- Security: None (the server checks the rights to the message for `unarchive` as for `archive`; tried with a second account, 403)
- Resources: every timer is cleared by `close`, by being pushed out, and when the user signs out. A pending request is not cancelled; its result for a closed notice is dropped by `update`.
- Compatibility and deployment: no server change and no stored data. Old and new clients can run side by side.

## Tests

### Existing

| File | Change | Why |
| --- | --- | --- |
| `src/notices/noticeStore.test.ts` | edit | 4 of 6 tests read `current`; they now read `notices[0]`. What they expect stays the same |
| `src/messages/messageStore.test.ts` | none | Covers the failure path, and proves S8 as it is |
| `src/settings/SettingsPage.test.tsx` | none | Uses `show` with two arguments, and proves S7 |

### New

| File | Test | Proves |
| --- | --- | --- |
| `src/notices/noticeStore.test.ts` | keeps the timer of each notice apart | S3 |
| `src/notices/noticeStore.test.ts` | drops the oldest notice when a fourth arrives | S4 |
| `src/messages/undoArchive.test.tsx` | offers undo after archiving | S1 |
| `src/messages/undoArchive.test.tsx` | puts the message back between its neighbours | S2 |
| `src/messages/undoArchive.test.tsx` | offers another try when undo fails | S5 |
| `src/messages/undoArchive.test.tsx` | says that the message was deleted | S6 |

## Risks

### R1: The message comes back twice

- Area: data on screen
- When: the list reloads while the undo request is on its way
- Breaks: B is shown twice, and the second row reacts to nothing
- Prevention: `insertSorted` replaces an entry with the same ID (T3); V2 reloads between Undo and the answer

### R2: The wrong message comes back

- Area: timing
- When: two notices, and the older one closes just as its button is pressed
- Breaks: Undo acts on the message that moved into its place
- Prevention: the action belongs to the entry and not to a position in the list (T2); the attack tries it

Door: two-way, a revert brings back the old notices, and nothing is stored

## Implementation Tasks

- [ ] **T1: Tests for the notices**
  - Files: `src/notices/noticeStore.test.ts`
  - Do: move the 4 tests to `notices[0]` and add the two new ones from Tests
  - Untouched: what the existing tests expect
  - Covers: S3, S4
  - Depends: None
  - Wave: 1
  - Agent: tester
  - Done when: the two new tests fail because `notices` does not exist

- [ ] **T2: Several notices, with a button**
  - Files: `src/notices/noticeStore.ts`, `src/notices/Notice.tsx`, `src/notices/NoticeList.tsx`, `src/notices/notice.css`
  - Do: M1 and M2
  - Untouched: the 14 callers of `show`, and the 3 seconds of ordinary notices
  - Covers: S3, S4, S7, R2, D2
  - Depends: T1
  - Wave: 2
  - Agent: developer
  - Done when: `noticeStore.test.ts` and `SettingsPage.test.tsx` pass

- [ ] **T3: Undo in the message store**
  - Files: `src/messages/messageStore.ts`
  - Do: M3
  - Untouched: the failure path of `archive`, and `sortItems`
  - Covers: S2, S6, S8, R1, D3
  - Depends: None
  - Wave: 2
  - Agent: developer
  - Done when: `messageStore.test.ts` passes without a change

- [ ] **T4: Connect the row**
  - Files: `src/messages/MessageRow.tsx`, `src/messages/undoArchive.test.tsx`
  - Do: write the four tests first, then M4
  - Untouched: Reply, and the layout of the row
  - Covers: S1, S2, S5, S6, D1
  - Depends: T2, T3
  - Wave: 3
  - Agent: main
  - Done when: the four tests failed before M4 and pass after it

## Verification

Environments:

| Environment | Tool | For |
| --- | --- | --- |
| Automated tests | the project's test runner | V1, V2 |
| Phone, 390 × 844, touch | Browser with device emulation | V3 |
| Desktop, 1440 × 900, mouse and keyboard | Browser | V4 |
| A real iPhone | Not available here | The user, before the merge; until then the pull request says "not tried on iOS" |

### V1: What stays the same

- Covers: S7, S8
- Method: command
- Command: `npm test -- SettingsPage messageStore`
- Expect: exit code 0, and the output contains `✓ shows Saved for three seconds` and `✓ reloads when archiving fails`
- Break: set the default duration to 6000 and "shows Saved for three seconds" must fail; return an undo function on failure and "reloads when archiving fails" must fail

### V2: Undo

- Covers: S1, S2, S3, S4, S5, S6, R1
- Method: command
- Command: `npm test -- noticeStore undoArchive`
- Expect: exit code 0, and the output contains `✓ keeps the timer of each notice apart`, `✓ drops the oldest notice when a fourth arrives`, `✓ offers undo after archiving`, `✓ puts the message back between its neighbours`, `✓ offers another try when undo fails` and `✓ says that the message was deleted`

### V3: On the phone

- Covers: S1, S2, S3
- Method: browser
- Steps: archive three messages quickly; measure the lowest notice and the tab bar; choose Undo on the middle one; read the scroll position before and after
- Expect: at least 16 px between notice and tab bar; button height at least 44 px; only the middle message returns; the scroll position differs by 0 px

### V4: With mouse and keyboard

- Covers: S1, S5
- Method: browser
- Steps: archive with `e`; rest the pointer on the notice for 10 seconds; reach Undo with Tab; switch the network off and press Enter
- Expect: the notice is still there after 10 seconds, goes 6 seconds or less after the pointer leaves, and shows "Could not undo" with Try again

## Execution Process

- Branch: feature/undo-archive
- PRs:
  - Undo after archiving: T1, T2, T3, T4 (here)
- Commits: main commits after each wave, once the checks pass: the notices (T1, T2), the store (T3), the row (T4)
- Walkthrough: after wave 3 and before the push, the user tries V3 on their own phone and looks at the texts of the three notices
- Push: after the walkthrough, when the user says so; then the pull request
- Attack: the notice store and undo, because two independent timers and requests meet there: quick archives, Undo at the last moment, reloading in between, signing out with open notices
