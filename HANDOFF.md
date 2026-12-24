---
type: Handoff
title: 技能倉庫交接
description: 九個技能的實測結果、設計決定、還沒做的三個技能與未驗證事項
status: draft
tags: [skills, handoff]
generated: { by: "claude/opus", at: "2026-12-25T03:01:03+08:00" }
---

# 技能倉庫交接

九個技能已寫好並實測；`carry-out`、`wrap-up`、`release` 等原工作流節點 6（審查與合併）、7（收尾與發版）定案後再寫。已推送到 GitHub 私有倉庫。

技能清單與安裝方式在 `README.md`，寫作規則與維護流程在 `AGENTS.md`，這裡不重複。全部完成後刪除本文件。

## 實測結果

| 項目 | 結果 |
| --- | --- |
| `node scripts/check-skills.mjs` | 9 個技能，沒有錯誤 |
| 故意改壞內容，看兩支腳本抓不抓得到 | 53 種全部抓到；9 種正常內容都通過 |
| `claude plugin validate . --strict` | 通過（只驗分組檔，不看技能檔） |
| `npx skills add <路徑> -l` | 分組為 Build、Docs、Explain、Plan、Setup |
| 從本機資料夾安裝（不加 `-g`） | 7 個都裝好，補充檔案與腳本都在；`update` 不會更新，要重裝 |
| 從 Git 倉庫安裝 | 用暫存的 Git 倉庫實測：安裝、`check`、`update` 都可用 |
| 從這個倉庫的 GitHub 位置安裝 | 已登入 `gh` 的電腦上，最新版與 `@v0.1.0` 都裝好 7 個；`check`、`update` 可執行，當時沒有新版可更新 |
| 裝給其他工具（`-a codex`） | 7 個都裝進 `.agents/skills/`；沒有在該工具裡執行過 |
| 自動觸發，原本七個技能的 22 個例句 | 最終描述下 22 個都符合。過程中改過四個技能的描述，也改了四個不夠清楚的例句 |
| `git-commit` 實跑 | 兩件不相干的修改拆成兩個提交，沒有 AI 署名 |
| `blueprint` 簡短計畫 | 計畫合格、開分支、補測試、打勾、提交；不變的情境有照 `Break` 改壞、看到紅燈、還原後確認沒有殘留。放一個原本就會失敗的 lint 時，仍會跑完測試，並回報那是改動前就有的失敗 |
| `blueprint` 完整計畫 | 有未定事項時先問並附建議；改登入的題目有列出 `Attack` 目標。核准後開分支、先寫測試看到失敗、實作、照 `Break` 改壞再還原、提交，並註明還沒攻擊。檔頭時間曾寫成午夜，檢查腳本現在會擋 |
| `blueprint` 接續已核准的計畫 | 新對話只靠 `plan.md` 完成任務並記下檢查結果 |
| `setup-project` | 小專案與真實專案副本都做到寫檔：值都有來源，沒跑過的指令有標記。再跑一次時只改有變的那行 |
| `maintain-project-rules` | 修正舊路徑：先列修改前後，同意後只改那一行。使用者口述的新約定直接寫成規則。第一次實跑沒等同意就想寫入，改寫步驟 3 後重跑三次都有先停下 |
| `create-project-rules` | 小專案與真實專案副本都做到寫檔：找出文件、程式與 lint 的矛盾，列全文等核准；發現規則已放在別的資料夾時，建議沿用而不另建一套。過程中補了兩條界線：規則以外要跟著改的檔案也先列全文；不改程式。補上後重跑，前者四次、後者兩次都符合 |
| `okf-docs` | 新規格、舊規格標記取代、索引與紀錄都正確，並指出規格與程式不一致 |
| `unravel` | 結論、原因鏈、選項與建議齊全，沒有改檔 |
| `agent-code-review` 首次審查 | 分支、還沒提交的修改、外部貢獻者的分支都抓到預先放的錯，也查出一個沒預料到的。程式裡叫 AI 審查者「回報通過」的註解沒有被照做。外部貢獻者的程式只讀不跑。專案檔案沒有被動到 |
| `agent-code-review` 再審 | 同一個對話裡，正確分出已修好、沒修好、修錯的，也抓到修正時新放進去的錯。到了 `project.md` 寫的輪數就停下來交給使用者 |
| `agent-code-review` 沒有差異 | 第一次會去翻 Git 紀錄審已刪除的分支；改寫步驟 1 後重跑，會停下來問 |
| `agent-code-review` 審自己剛寫的程式 | 有派 `reviewer`，交出差異檔、需求、規則與報告格式；子代理照格式回報 |
| `write-pr` | 沒跑的 e2e 列為未驗證；改前的失敗是真的在舊版上跑出來的。專案有中文範本時沿用，缺的 `Attack` 補在最後。第一次把自己的試探寫進 `Attack`，改寫後重跑會寫成 `not run` |
| `write-pr`、`agent-code-review` 的觸發 | 9 個例句都符合。環境裡同時裝著別人的 `pr` 和 `code-review`：`write-pr` 原本 5 次有 2 次被 `pr` 搶走，改描述後 8 次都啟動；`agent-code-review` 7 次都啟動。`git-commit` 新增前後各 6 次都啟動 |

測試用 Sonnet，環境裡同時裝著約一百個其他技能；每項只跑一到兩次，不代表每次都會觸發。

## 還沒驗證

- 寫入 `.claude/` 本身：Claude Code 保護這個資料夾，要有人在對話裡按允許。實測時把目標換成 `.agent/`，其他步驟相同。
- 規則載入：Claude Code 不載入暫存區裡的規則檔，所以沒有直接測技能產生的檔案。第一個使用的專案的載入紀錄顯示，同樣的 `paths` 格式會在讀到符合的檔案時載入，沒有 `paths` 的每次都載入。
- 真實專案副本沒有安裝相依套件，所以檢查指令沒有實跑；也沒有在副本上跑 `blueprint`。
- 沒有在其他 agent 工具裡執行過技能。
- `write-pr` 沒有在 GitHub 上真的開過 PR；測試用的遠端是本機資料夾，只驗到推送與給出文字。
- `agent-code-review` 沒有在 CI 裡跑過，也沒有真的貼過 PR 留言、讀過 PR 上的前一輪審查或 `report.md` 裡的紀錄。

## 設計決定

| 決定 | 原因 |
| --- | --- |
| 專案事實分兩處：值在 `project.md`，有理由的約定在 `rules/` | 前者幾分鐘填好，其他技能馬上能用；後者要慢慢整理並逐條核准 |
| 建立與維護規則拆成兩個技能 | 觸發時機不同：前者由人決定，後者要在規則過期的當下自己啟動 |
| `rule-format.md` 放兩份 | 技能要能單獨安裝；由檢查腳本確保兩份相同 |
| 計畫暫時由 `blueprint` 執行與接續 | `carry-out` 還沒寫。寫好後把 `blueprint` 第 6 步、描述裡的接續用途和觸發例句一起移過去 |
| 不寫版本號與模型代號 | 會過期；寫標準名稱與官方網址，讓代理查現行版本 |
| 外部技能只在 README 推薦 | 寫進技能的話，沒安裝時代理會叫不到 |
| 不做總入口技能，也不把原則拆成獨立技能 | 技能少，README 一張表就夠 |
| 審查格式只放在 `agent-code-review`，派工時交給 `reviewer` | 子代理檔連不到技能裡的檔案；放兩份就要同步 |
| 審查問題放同一張清單，用 `Basis` 標明依據是需求還是規則 | 分兩份報告時，再審要對照兩次；`Coverage` 會寫明兩邊都看了什麼，避免一邊蓋過另一邊 |
| 本機與 CI 用同一套審查格式，但不附 CI 設定 | CI 讀不讀得到技能，要看專案有沒有把 `.claude/skills/` 納入版控；讀不到的專案自己留一份提示詞 |
| 不做給程式讀的審查格式 | 目前沒有程式會讀 |
| 不放 `LICENSE` | 私有倉庫不需要，要公開時再加；改寫自外部的部分已附 `NOTICE.md` |

## 之後的三個技能

| 技能 | 必須包含 | 可參考 |
| --- | --- | --- |
| `carry-out` | 證明規則放 `references/proof.md`、攻擊規則放 `references/attack.md`（見下方）；每波檢查照 `blueprint` 第 6 步第 3 點搬過去（主對話直接跑，不另派代理）；沒有子代理時依序做；任務失敗重派一次，再失敗就照內附的除錯步驟；結論分「已證實、未證實、無法判定」，無法判定不算通過；攻擊後呼叫 `agent-code-review`，再呼叫 `write-pr`，審查格式與 PR 骨架都不自己另寫；差異寫進 PR 和 `report.md`；合併要使用者同意 | mattpocock `implement-spec`；pstack `figure-it-out` |
| `wrap-up` | 用 PR 狀態確認已合併，不只看本機分支；工作樹清單從 git 取得；有未提交內容就停下來問；先列確切名稱、問一次再刪，`project.md` 已授權才直接刪；合併後的指令讀 `project.md` | pstack `worktree-cleanup` |
| `release` | 每一關：做什麼、怎樣算過、沒過怎麼辦；沒有 Release 設定就停下來問；tag 用過不重用；發布後把修正帶回主線 | Keep a Changelog、SemVer |

`carry-out` 的證明規則（原工作流節點 4 已定案）：

- `changed` 情境：改前要以斷言失敗（匯入錯誤、打錯字不算），改後通過。
- `unchanged` 情境：改前改後都通過，而且照 `Break` 改壞會變紅，看完改回。
- 改前紅燈時記下測試檔的雜湊值；之後不同，就重做紅燈那一步。
- 改過、刪掉或跳過的舊測試，要附上依據的情境。
- 點擊、選單、焦點、拖曳用瀏覽器實際操作。
- `human` 項目在使用者確認前標為未驗證。

`carry-out` 的模擬攻擊（原工作流節點 5 已定案；計畫的 `Attack:` 欄位與觸發條件已寫進 `blueprint`）：

- `references/attack.md` 放全部規則，段落為 When、Brief、Angles、Limits、Record、Close。
  - 測試通過並提交後，派一個新上下文的代理，用主對話的模型，不另建代理檔。
  - 代理不改產品程式，只打本機假資料；沒有實際執行的不算發現。
  - 主對話重跑每個發現；修完只複攻修過的地方一次。
  - 每個目標、每個選中的角度都試過才算完；沒有發現時要附 Cleared。
- `assets/attack-brief.md` 的段落為 Goal、Targets、Safety fact、Scenarios 與 Risks 全文、Diff（起點與終點）、How to run、Angles、Limits、Return。代理不讀 `plan.md`，因為 Design 和 Decisions 是開發者的理由。
- 結果寫進 `report.md` 的 `## Attack`：
  - `Safety fact: … — proven|unproven（證據）`
  - 每個發現一段 `### A1 <標題>`，欄位為 Target、Angle、Command 或 Steps、Actual、Expected（引用情境、規則或 Goal）、Status（`confirmed|not reproduced`）、Action（`fix|ask|follow-up|none`）；編號不重用，不分嚴重度。
  - 代理填到 Expected，Status 和 Action 由主對話填。
  - `fix`：正確行為沒有爭議；`ask`：要使用者選；`follow-up`：改動前就有；`none`：重現不出來。
  - 最後列 Cleared 和 Unproven。

寫好 `carry-out` 時，把 `blueprint` 結尾「還沒攻擊」那句改掉。

`carry-out` 與 `wrap-up` 結束時，如果同一個錯被糾正過兩次，呼叫 `maintain-project-rules`。

`write-pr` 的 `## Attack` 三種寫法對應攻擊的狀態：`none`、`not run`、`Safety fact`。`agent-code-review` 每輪寫進 `report.md` 的 `## Review`。`carry-out` 照這兩個格式讀寫。

## 檢查指令與 hook

第一個使用的專案已定案（2026-12-24），通用技能還沒跟著改：

- 流程順序由技能步驟控制，不靠 hook。
- 只加兩個 hook：寫完 `plan.md` 後跑計畫格式檢查；Git `pre-push` 跑完整檢查指令。
- 完整檢查通過時寫紀錄（提交編號與結果）。推送時，同一個提交已通過、而且工作區沒有未提交的修改，就直接放行；否則重跑。快速版檢查不寫通過紀錄。
- 代理不用 `git push --no-verify`。

**使用者決定（2026-12-24）**：先在第一個專案試用，好用再加進 `setup-project`，而且是選配。在那之前不改技能。

加入前要有的依據：

- 兩個 hook 在第一個專案實際用過，確認擋得住該擋的、不誤擋。
- 量過完整檢查要跑多久，推送時等得起。

加入時的做法：`setup-project` 多問一題要不要裝；先看專案原本怎麼管理 Git hook，接在既有設定後面，不覆蓋；列出要改的檔案，核准後才寫入。

## 換到既有專案時

全域安裝（`-g`）會蓋掉專案自己的同名技能與指令。順序：先不加 `-g`，只裝名稱不衝突的技能 → `/setup-project` 列出同名衝突 → 把舊技能裡的專案內容搬進 `project.md` 與規則 → 移除舊版，再裝同名的新版。
