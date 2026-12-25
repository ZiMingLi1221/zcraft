---
type: Plan
title: Expired link
description: Show a message
status: stable
tags: [invite]
generated: { by: "claude/x", at: "2026-12-24T12:00:00+08:00" }
---

# Expired link

## Context

客服常收到詢問。

| ID | Request | Where |
| --- | --- | --- |
| U1 | 過期要說明 | S1 |
| U2 | 順便改版面 | Non-goal: 另外做 |

## Goal

讓使用者知道連結過期。

## Non-goals

None

## Decisions

### D1: 用訊息

- Choice: 顯示訊息
- Rejected: 轉址，因為看不出原因
- By: user

## Open Questions

None

## Current State

### F1: 空白頁

- Fact: 過期時是空白
- Source: `src/a.ts` `load`

## Impact

None (只有一頁)

Searched: `rg "load\(" src`, 1 hit in 1 file

## Scenarios

### S1: 過期

- Given: 超過 7 天
- When: 打開
- Now: 空白
- After: 顯示訊息
- Behavior: changed

| ID | Given | When | Now | After | Behavior |
| --- | --- | --- | --- | --- | --- |
| S2 | 未過期 | 打開 `a|b` 或 a\|b | 進入頁面 | 進入頁面 | unchanged |

## Design

```ts
## Goal
type A = Map<string, number>
```

### M1: 頁面

- Files: `src/a.ts`
- Based on: F1
- Change: `load` 過期時回傳訊息
- Interface:
  ```ts
  load(id: string): Promise<Message>
  ```
- Flow: 查詢 → 過期 → 訊息
- Limits: None (沒有)

## Quality

- Layering and coupling: 只動一個檔案
- Errors: 顯示訊息
- Security: None (不碰權限)
- Resources: None (沒有計時器)
- Compatibility and deployment: None (不影響後端)

## Tests

### Existing

None (沒有測試)

### New

| File | Test | Proves |
| --- | --- | --- |
| `src/a.spec.ts` | 顯示過期 | S1 |

## Risks

### R1: 誤判

- Area: 時區
- When: 跨日
- Breaks: 提早過期
- Prevention: V1

Door: two-way, 可還原

## Implementation Tasks

- [x] **T1: 測試**
  - Files: `src/a.spec.ts`
  - Do: 寫紅燈
  - Untouched: 其他測試
  - Covers: S1
  - Depends: None
  - Wave: 1
  - Agent: tester
  - Done when: 失敗訊息是找不到文字

- [ ] **T2: 實作**
  - Files: `src/a.ts`
  - Do: 顯示訊息
  - Untouched: 查詢
  - Covers: S1, D1
  - Depends: T1
  - Wave: 2
  - Agent: main
  - Done when: V1 通過

## Verification

Environments: 只有自動測試（只改文字）

### V1: 測試

- Covers: S1, S2
- Method: command
- Command: `run a.spec`
- Expect: 結束碼 0，輸出包含「2 passed」
- Break: 讓 `load` 一律回傳過期；「有效連結」要失敗

## Execution Process

- Branch: fix/expired-link
- PRs:
  - 過期訊息: T1, T2 (here)
- Attack: none（只改顯示文字，不碰權限）
- Walkthrough: None
- Commits: main，每一波一次
- Push: 使用者同意後
