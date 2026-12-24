# 工作流技能

一套能裝進任何專案的 agent 技能：先規劃再動手、原子提交、文件有跡可循、解釋講得清前因後果。技能只寫做事的方法，專案自己的事實留在專案裡。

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

需要 Node.js 22.20 以上。在**目標專案的資料夾**執行，會列出技能讓你勾選：

```bash
npx skills@latest add ZiMingLi1221/skills
```

指定要裝給哪個工具，把 `<agent>` 換成工具代號：

```bash
npx skills@latest add ZiMingLi1221/skills -a <agent>
```

常用代號：`claude-code`、`codex`、`cursor`、`gemini-cli`、`github-copilot`。可以一次寫多個，用空格隔開；`-a` 後面不能留空。目前只在 Claude Code 實際執行過這些技能。

| 想做什麼 | 指令 |
| --- | --- |
| 只看有哪些技能，不安裝 | `npx skills@latest add ZiMingLi1221/skills -l` |
| 只裝指定的技能 | `npx skills@latest add ZiMingLi1221/skills -a claude-code --skill blueprint git-commit` |
| 安裝固定版本 | `npx skills@latest add ZiMingLi1221/skills@v0.1.0 -a claude-code` |
| 從本機資料夾安裝 | `npx skills@latest add <這個倉庫的完整路徑> -a claude-code` |

這是私有倉庫，安裝前要先登入 Git 或 `gh`。從本機資料夾安裝的不能用 `update` 更新，改完要重新安裝一次。

裝好後開一個新對話，照這個順序開始：

1. `/setup-project`
2. `/create-project-rules`（專案有程式看不出來的約定時）
3. 直接說要做什麼，`blueprint` 會先規劃，核准後由 `carry-out` 執行

**`-g` 會裝到整台電腦**，並蓋掉每個專案裡的同名技能和指令，例如專案自己的 `git-commit`。確定要這樣再加。

## 更新與移除

```bash
npx skills@latest check
npx skills@latest update -p
npx skills@latest remove <技能名稱> -a claude-code
```

`check` 只查看有沒有新版和本機修改。更新前先看 [CHANGELOG.md](CHANGELOG.md) 有沒有標示「不相容」。

安裝後的技能檔不要直接改，重新安裝時會被覆蓋；要改就改這個倉庫。安裝時會在專案留下 `skills-lock.json`，裡面記著來源；從本機資料夾安裝時會記到本機的相對路徑，別人的電腦上用不了。

## 搭配推薦

這些是別人維護的技能，不裝也不影響上面的技能。

| 技能 | 什麼時候用 | 來源 |
| --- | --- | --- |
| `grilling`、`grill-me` | 還沒有要做事，只想把一個想法問到底 | `mattpocock/skills` |
| `domain-modeling` | 整理專案名詞與架構決策 | `mattpocock/skills` |
| `prototype` | 用可以丟掉的小程式回答設計問題 | `mattpocock/skills` |
| `teach` | 分多次學會一個概念 | `mattpocock/skills` |
| `modern-web-guidance` | 做網頁畫面時查現行寫法 | `GoogleChrome/modern-web-guidance` |
| `reflect` | 從一段對話找出該改進的技能 | `backnotprop/pstack` |
| `automate-me` | 把個人工作習慣整理成技能 | `backnotprop/pstack` |

安裝方式相同：`npx skills@latest add <來源>`，再勾選要的技能。

## 維護

規則與流程在 [AGENTS.md](AGENTS.md)，每一版的差別在 [CHANGELOG.md](CHANGELOG.md)，發現技能有問題時照 [Issue 規則與格式](docs/issue-format.md)記錄。修改後執行：

```bash
node scripts/check-skills.mjs
```
