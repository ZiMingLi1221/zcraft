# zcraft 使用指南

zcraft 讓你只要說**想要什麼**和**怎樣算完成**，規劃、實作、證明、審查與開 PR 由代理照固定流程走，需要你決定時才停下來問。

第一次用照順序讀；之後每一頁都能單獨看。

| 頁面 | 內容 |
| --- | --- |
| [1. 安裝與設定](01-setup.md) | 安裝、更新、第一次設定專案 |
| [2. 整體流程](02-workflow.md) | 技能怎麼接在一起、用哪些檔案交接、哪些時候要你決定 |
| [3. 規劃](03-plan.md) | `blueprint`，依類型、大小、風險分流 |
| [4. 實作與證明](04-build.md) | `carry-out`、`git-commit` |
| [5. 審查、開 PR、收尾與發版](05-ship.md) | `agent-code-review`、`write-pr`、Auto-fix、`wrap-up`、`release` |
| [6. 文件與解釋](06-docs-and-explain.md) | `okf-docs`、`unravel` |
| [7. 常用說法與常見問題](07-recipes.md) | 可以直接複製的說法、容易踩到的坑 |
| [8. 搭配其他人的技能](08-companions.md) | 每個階段可以搭配哪些技能 |

## 只記一件事

說出目標和怎樣算完成，不用指定技能名稱：

```text
邀請連結過期時現在是一片空白，改成顯示「連結已過期」和重新申請的按鈕。沒過期的連結要維持原樣。
```

`blueprint` 會自己啟動，先查程式現況，再告訴你打算怎麼改。

## 該用哪個技能

```mermaid
flowchart LR
    start{"你想做什麼？"}
    start -->|"改程式、修 bug、重構"| blueprint["blueprint"]
    start -->|"做已核准的計畫"| carry["carry-out"]
    start -->|"只要提交"| commit["git-commit"]
    start -->|"檢查別人或自己的修改"| review["agent-code-review"]
    start -->|"寫 PR 或開 PR"| pr["write-pr"]
    start -->|"合併後收尾、放棄某項工作"| wrap["wrap-up"]
    start -->|"發新版本"| release["/release"]
    start -->|"寫報告、規格、交接"| docs["okf-docs"]
    start -->|"想知道為什麼"| why["unravel"]
    start -->|"專案第一次使用"| setup["/setup-project"]
```

除了 `/setup-project`、`/create-project-rules` 和 `/release` 要自己輸入，其他技能會依你說的話啟動。沒有啟動時，直接輸入 `/技能名稱`。
