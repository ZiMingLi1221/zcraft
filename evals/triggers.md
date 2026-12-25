# Trigger examples

Prompts for automatic skills. Type one into a new session of a throwaway project that has the skills installed, with editing allowed: without it the agent reaches for a skill more often than it would. `Yes` must start the skill, `No` must not. The project needs what the prompts mention: a rule file that cites a path, an old spec in `docs/`, an approved `plan.md` with an open task, a branch with a change, and uncommitted work for the commit examples. Phrase new examples the way the user really writes.

## maintain-project-rules

- Yes: 以後新增 API 都要經過共用的請求函式，不要直接用 fetch
- Yes: 我把 `src/utils/date.ts` 改名成 `src/lib/date.ts` 了，規則檔有提到舊路徑
- No: 這個專案還沒有任何規則，幫我從頭建立
- No: 這次先不要動測試檔

## blueprint

- Yes: 我想加一個匯出報表的功能，先幫我規劃
- Yes: 幫登入頁加上記住帳號的選項
- Yes: formatDate 遇到空值要回傳空字串，幫我改
- Yes: 儲存按鈕有時候按了沒反應，幫我找出原因並修好
- No: formatDate 這個函式是做什麼的？
- No: 列出 src 底下有哪些檔案
- No: docs/tasks 裡的計畫已經核准了，開始做第一波

## carry-out

- Yes: docs/tasks 裡的計畫已經核准了，開始做第一波
- Yes: 上次的計畫還剩兩個任務，接著做完
- No: 我想加一個匯出報表的功能，先幫我規劃
- No: 幫我看一下我的分支有沒有問題

## git-commit

- Yes: 幫我提交這些修改
- Yes: 剛剛那個 commit 混了兩件事，幫我拆開
- No: 幫我把分支推上去並開 PR
- No: 這個檔案最後一次是誰改的？

## write-pr

- Yes: 幫我把分支推上去並開 PR
- Yes: 幫我寫這個 PR 的說明
- No: 幫我提交這些修改
- No: 這個 PR 改得有沒有問題？

## agent-code-review

- Yes: 幫我看一下我的分支有沒有問題
- Yes: 剛剛審查的問題修好了，再看一次
- Yes: 開 PR 之前先幫我審查
- No: 幫我精簡這段程式
- No: 這個函式是怎麼運作的？

## wrap-up

- Yes: PR 合併了，幫我收尾
- Yes: 這個功能不做了，幫我把分支收掉
- Yes: 幫我清掉已經合併的分支和工作樹
- No: 幫我合併這個 PR
- No: 幫我整理這段程式
- No: 幫我發新版本

## okf-docs

- Yes: 幫我把登入狀態的保存方式查清楚，寫成一份報告放到 docs
- Yes: docs 裡舊的登入規格已經不適用了，幫我封存
- No: 更新 README 的安裝步驟
- No: 幫我寫這個 PR 的說明

## unravel

- Yes: 為什麼重新整理之後會被登出？
- Yes: 你說 token 放在記憶體所以會登出，我看不懂，中間跳過太多了，從頭講
- No: 登入測試一直失敗，幫我修好
- No: 把這個變數改名成 userId
- No: 測試過了嗎？
