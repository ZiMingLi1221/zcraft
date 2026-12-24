# zcraft

一套能裝進任何專案的 agent 技能：先規劃再動手、原子提交、文件有跡可循、解釋講得清前因後果。技能只寫做事的方法，專案自己的事實留在專案裡。

```mermaid
flowchart LR
    you(["你說要改什麼"]) --> blueprint["blueprint<br/>規劃"]
    blueprint --> carry["carry-out<br/>實作與證明"]
    carry --> commit["git-commit"]
    carry --> review["agent-code-review"]
    carry --> pr["write-pr"]
    pr --> fix["Auto-fix"]
    fix --> merge(["你決定合併"])
```

改程式時從 `blueprint` 開始，其餘由流程接手；每個技能也能單獨使用。**怎麼用、流程圖與常見問題在[使用指南](docs/guide/README.md)。**

## 技能

| 階段 | 技能 | 啟動 | 做什麼 | 留下什麼 |
| --- | --- | --- | --- | --- |
| 設定 | `setup-project` | 手動 | 掃描專案，記下指令、分支、文件位置、高風險路徑 | `.claude/project.md`、子代理檔 |
| 設定 | `create-project-rules` | 手動 | 從程式與紀錄整理專案規則：技術棧、流程、PR、CI、業務 | `.claude/rules/` |
| 設定 | `maintain-project-rules` | 自動 | 規則過期、重複犯錯或有新約定時，修單條規則 | 更新後的規則 |
| 規劃 | `blueprint` | 自動 | 查事實、問決定、寫計畫，取得你的核准 | `plan.md` |
| 實作 | `carry-out` | 自動 | 照核准的計畫分波實作、證明每個情境、找人攻擊高風險的部分、開 PR，再用 Auto-fix（預設開啟）把 CI 與審查的問題修到乾淨並分類回報；也能接續做到一半的計畫 | 程式、`report.md`、PR |
| 實作 | `git-commit` | 自動 | 拆成原子提交，不加 AI 署名 | 提交 |
| 交付 | `agent-code-review` | 自動 | 審查分支、PR 或還沒提交的修改，每個問題都查證過；修好後可以再審一次 | 審查報告，不改程式 |
| 交付 | `write-pr` | 自動 | 寫或更新 PR 內文：改了什麼、改前改後的證據、合併風險、還沒驗證的 | PR 內文；你要求時才開 PR |
| 文件 | `okf-docs` | 自動 | 寫報告、規格、交接，維護索引與紀錄 | OKF 文件 |
| 解釋 | `unravel` | 自動 | 補齊因果，一次講一個主題，讓人能做決定 | 只回話 |

手動技能要自己輸入 `/名稱`；自動技能會依情況啟動，也可以手動輸入。

## 安裝

需要 Node.js 22.20 以上，並先登入 Git 或 `gh`（私有倉庫）。在**目標專案的資料夾**執行，會列出技能讓你勾選：

```bash
npx skills@latest add ZiMingLi1221/zcraft
```

指定要裝給哪個工具，把 `<agent>` 換成工具代號，例如 `claude-code`、`codex`、`cursor`：

```bash
npx skills@latest add ZiMingLi1221/zcraft -a <agent>
```

裝好後開新對話，輸入 `/setup-project`，之後直接說要做什麼。

**`-g` 會裝到整台電腦**，並蓋掉每個專案裡的同名技能和指令。確定要這樣再加。其他選項、更新與移除在[安裝與設定](docs/guide/01-setup.md)。

## 搭配推薦

別人維護的技能，不裝也不影響上面的流程。每個階段的完整清單在[搭配其他人的技能](docs/guide/08-companions.md)，最值得先裝的是：

| 技能 | 什麼時候用 | 來源 |
| --- | --- | --- |
| `create-verification-skill` | 幫專案產生一個會操作真畫面、留下證據的技能，每個專案做一次 | `backnotprop/pstack` |
| `maintain-verification-skill` | 畫面改了很多，或發版前，更新上面那個技能 | `backnotprop/pstack` |
| `diagnosing-bugs` | 很難重現或一直修不好的 bug | `mattpocock/skills` |
| `grilling` | 還沒有要做事，只想把一個想法問到底 | `mattpocock/skills` |
| `prototype` | 用可以丟掉的小程式回答設計問題 | `mattpocock/skills` |
| `modern-web-guidance` | 做網頁畫面時查現行寫法 | `GoogleChrome/modern-web-guidance` |

## 維護

規則與流程在 [AGENTS.md](AGENTS.md)，每一版的差別在 [CHANGELOG.md](CHANGELOG.md)，發現技能有問題時照 [Issue 規則與格式](docs/issue-format.md)記錄。修改後執行：

```bash
node scripts/check-skills.mjs
```
