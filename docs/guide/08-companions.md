# 8. 搭配其他人的技能

這些是別人維護的技能，**不裝也不影響這套流程**：需要的做法已經寫在自己的技能裡。想單獨深入某一步時再裝。

「手動」表示它不會自己啟動，要輸入 `/技能名稱`。

## 依階段

| 階段 | 技能 | 什麼時候用 | 啟動 | 來源 |
| --- | --- | --- | --- | --- |
| 設定 | `writing-for-agents` | 寫 `CLAUDE.md`、`AGENTS.md` 或自己的技能 | 自動 | `mattpocock/skills` |
| 設定 | `claude-md-improver` | 檢查 `CLAUDE.md` 有沒有過期或太長 | 自動 | Claude 外掛 `claude-md-management` |
| 設定 | `principle-encode-lessons-in-structure` | 同一件事一直提醒，想改成 lint 或腳本 | 手動 | `backnotprop/pstack` |
| 全程 | `graphify` | 專案大，想用關係圖查程式 | 自動 | `Graphify-Labs/graphify` |
| 規劃 | `grilling` | 還沒有要做事，只想把想法問到底 | 自動 | `mattpocock/skills` |
| 規劃 | `prototype` | 用可以丟掉的小程式回答設計問題 | 自動 | `mattpocock/skills` |
| 規劃 | `domain-modeling`、`grill-with-docs` | 整理專案名詞與架構決策 | 自動、手動 | `mattpocock/skills` |
| 規劃 | `research` | 查外部資料並留下出處 | 自動 | `mattpocock/skills` |
| 規劃 | `codebase-design` | 設計模組的介面 | 自動 | `mattpocock/skills` |
| 規劃 | `why` | 從提交與 PR 查當初為什麼這樣做 | 手動 | `backnotprop/pstack` |
| 規劃 | `architect` | 動手前比較兩種設計 | 手動 | `backnotprop/pstack` |
| 規劃 | `blast-radius` | 小改動但怕影響別處 | 手動 | `backnotprop/pstack` |
| 規劃 | `principle-subtract-before-you-add`、`principle-sequence-verifiable-units` | 決定先刪什麼、怎麼拆步驟 | 手動 | `backnotprop/pstack` |
| 實作 | `diagnosing-bugs` | 很難重現或一直修不好的 bug | 自動 | `mattpocock/skills` |
| 實作 | `tdd` | 不走計畫，直接用測試帶著寫 | 自動 | `mattpocock/skills` |
| 實作 | `principle-attack-the-premise` | 好幾種修法都失敗 | 手動 | `backnotprop/pstack` |
| 實作 | `modern-web-guidance` | 做網頁畫面時查現行寫法 | 自動 | `GoogleChrome/modern-web-guidance` |
| 證明 | `create-verification-skill` | 幫專案產生一個會操作真畫面、留下證據的技能，**每個專案做一次** | 手動 | `backnotprop/pstack` |
| 證明 | `maintain-verification-skill` | 畫面改了很多，或發版前，更新上面那個技能 | 手動 | `backnotprop/pstack` |
| 審查 | `security-review` | 改到登入、HTML 或上傳 | 自動 | Claude Code 內建 |
| 審查 | `security-guidance` | 寫程式時自動提醒資安問題 | 自動 | Claude 外掛 |
| 審查 | `eval-builder` | 用過去的 PR 量審查抓不抓得到問題 | 自動 | Claude Code 內建 |

## 安裝

```bash
npx skills@latest add mattpocock/skills
npx skills@latest add backnotprop/pstack
```

會列出技能讓你勾選，只選需要的就好。`graphify` 照它自己的說明安裝；Claude 外掛在 Claude Code 裡用 `/plugin` 安裝。

## 不建議一起用的

| 技能 | 原因 |
| --- | --- |
| `poteto-mode` | 它自己就是一套完整流程，會自行 rebase、用自己的 PR 標題，和這裡的規則衝突。兩套擇一 |
| `interrogate` | 要同時派好幾個代理，花費高。這裡的攻擊只派一個，而且只在有風險時做 |
| `pr`、`code-review` | 和 `write-pr`、`agent-code-review` 用途相同，可能搶先啟動 |

回到[使用指南](README.md)
