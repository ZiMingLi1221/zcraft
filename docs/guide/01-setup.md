# 1. 安裝與設定

安裝一次、設定一次，之後專案有變再更新。

```mermaid
flowchart LR
    install["安裝技能"] --> newchat["開新對話"]
    newchat --> setup["/setup-project"]
    setup --> profile[".claude/project.md"]
    setup --> agents["子代理檔（選配）"]
    setup --> ask{"有程式看不出來的約定？"}
    ask -->|"有"| rules["/create-project-rules"]
    ask -->|"沒有"| ready["可以開始用"]
    rules --> rulefiles[".claude/rules/"]
    rulefiles --> ready
```

## 安裝

需要 Node.js 22.20 以上。在**目標專案的資料夾**執行：

```bash
npx skills@latest add ZiMingLi1221/zcraft -a claude-code --copy
```

| 選項 | 說明 |
| --- | --- |
| `-a <agent>` | 裝給哪個工具。常用代號：`claude-code`、`codex`、`cursor`、`gemini-cli`、`github-copilot`；可以寫多個，用空格隔開。後面不能留空 |
| `--copy` | 複製檔案。不加時可能改用捷徑，在 Windows 上搬動資料夾後會失效 |
| `--skill <名稱>` | 只裝指定的技能，可以寫多個 |
| `-l` | 只列出有哪些技能，不安裝 |
| `-g` | 裝到整台電腦，**會蓋掉每個專案的同名技能**。確定要這樣再加 |

要固定版本就寫 `ZiMingLi1221/zcraft@v0.3.0`。從本機資料夾安裝就寫這個倉庫的完整路徑，但之後不能用 `update` 更新，改完要重裝。

專案已經有同名的技能時，安裝會蓋掉它。先用 `--skill` 只裝名稱不衝突的，把舊技能裡屬於專案的內容搬進 `project.md` 與規則，再移除舊的、裝新的。

目前只在 Claude Code 實際執行過這些技能。

## `setup-project`：記下專案的值

輸入 `/setup-project`。它會讀設定檔、CI 和提交紀錄，試跑檢查指令，再把結果寫進 `.claude/project.md`。寫入前會先列出全文和每個值的來源，等你核准。

| 段落 | 記什麼 | 誰會用 |
| --- | --- | --- |
| `Commands` | 安裝、檢查、測試、建置指令 | `carry-out` |
| `Git` | 主線、分支命名、提交範圍、哪些動作不用先問 | `carry-out`、`git-commit`、`write-pr`、`wrap-up` |
| `Review` | PR 範本、誰審查、最多幾輪、審查等級、Auto-fix 開關 | `carry-out`、`write-pr`、`agent-code-review` |
| `Release` | 版本號規則、更新日誌、驗收與發布後要做的事 | `release` |
| `Docs` | 計畫與報告放哪裡、用哪個報告範本、用什麼語言 | `blueprint`、`carry-out`、`okf-docs`、`wrap-up` |
| `Risk` | 一定要寫完整計畫的路徑 | `blueprint`、`agent-code-review` |
| `Agents` | 有哪些子代理 | `blueprint` |

它還會問要不要安裝四個子代理：`developer`、`tester`、`refactor`、`reviewer`。不裝也能用，技能會改派一般的子代理。

專案的指令或分支規則變了，再跑一次就好，它只改有變的那幾行。

## `create-project-rules`：記下有理由的約定

`project.md` 只放值；「為什麼要這樣做」放在 `.claude/rules/`。輸入 `/create-project-rules`，它會從程式、設定、CI 和提交紀錄找出約定，指出文件和程式互相矛盾的地方，逐條列出全文等你核准。它不會改程式。

## `maintain-project-rules`：規則過期時修一條

會自動啟動，不用記。例如你說：

```text
以後新增 API 都要經過共用的請求函式，不要直接用 fetch
```

你親口說的約定會直接寫進規則；其他修改會先列出改前改後，等你同意。

## 更新與移除

```bash
npx skills@latest check
npx skills@latest update -p
npx skills@latest remove <技能名稱> -a claude-code
```

- `check` 只查看，不修改。更新前先看 [CHANGELOG.md](../../CHANGELOG.md) 有沒有標示「不相容」。
- `update -p` 只更新已經裝的技能。新增的技能要再跑一次安裝指令。
- 不要直接改安裝後的檔案，更新時會被覆蓋；要改就改這個倉庫。
- 子代理檔和 `project.md` 不會跟著更新，要換成新版就再跑一次 `/setup-project`。

下一頁：[整體流程](02-workflow.md)
