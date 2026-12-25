# 2. 整體流程

`blueprint` 是起點，`carry-out` 是主幹，其他技能在需要時由它們呼叫，也都能單獨使用。

```mermaid
flowchart TD
    you(["你說要改什麼"]) --> route{"blueprint<br/>依類型分流"}
    route -->|"bug 原因不明、變慢"| diagnose["先找出原因"]
    route -->|"其他"| blueprint["查事實、問決定<br/>寫計畫"]
    diagnose --> blueprint
    blueprint -->|"小修改：說明後直接開始"| build
    blueprint -->|"大改動"| approve{"你核准計畫"}
    approve --> build

    subgraph carry ["carry-out"]
        build["分波實作"] --> commit["git-commit"]
        commit --> prove["證明每個情境"]
        prove --> attack["攻擊<br/>計畫有列目標時"]
        attack --> review["agent-code-review<br/>PR 不會自動審，或涉及資安時"]
        review --> body["write-pr"]
        body --> open{"你同意開 PR"}
        open --> fix["Auto-fix<br/>等 CI 與審查，修好再推送"]
    end

    fix --> merge{"你同意合併"}
    merge --> wrap["wrap-up<br/>清掉分支與工作樹"]
    wrap --> done(["完成"])
    done -.->|"累積夠了，你輸入 /release"| release["release"]
```

標示「你…」的菱形是要你決定的地方。分流的細節在[規劃](03-plan.md)。在工作分支上的本機提交不會另外問；推送和開 PR 會問，可以在 `project.md` 的 `Allowed without asking` 放寬；合併每次都會問。

## 用檔案交接

技能之間不靠對話記憶，而是靠檔案。所以對話太長、換電腦或隔天再做，開新對話說「接著做」就能繼續。

```mermaid
flowchart LR
    setup["setup-project"] --> profile[(".claude/project.md")]
    rules["create-project-rules<br/>maintain-project-rules"] --> rulefiles[(".claude/rules/")]
    blueprint["blueprint"] --> plan[("plan.md")]
    carry["carry-out"] --> report[("report.md")]
    review["agent-code-review"] --> report

    profile --> blueprint
    profile --> carry
    plan --> carry
    plan --> review
    plan --> pr["write-pr"]
    report --> pr
    rulefiles --> review
    report -->|"新對話接手"| carry
```

| 檔案 | 內容 | 位置 |
| --- | --- | --- |
| `project.md` | 專案的指令、分支、審查設定 | `.claude/project.md` |
| 規則 | 有理由的約定 | `.claude/rules/` |
| `plan.md` | 目標、情境、風險、任務、怎麼驗證 | `docs/tasks/<日期>-<名稱>/` |
| `report.md` | 每個情境的證據、攻擊與審查紀錄 | 和 `plan.md` 同一個資料夾 |

小修改只有 `plan.md`，結果直接寫在裡面。

## 誰做、誰檢查

寫程式的人容易漏看自己的錯，所以分開：

| 角色 | 做什麼 | 限制 |
| --- | --- | --- |
| 主對話 | 派工、跑檢查、核對每個結論、提交 | 不把檢查交給子代理 |
| `tester` | 先寫會失敗的測試 | 不改程式 |
| `developer` | 讓測試通過 | 不改測試 |
| 攻擊代理 | 想辦法弄壞成果 | 不看計畫裡的設計理由，不改程式 |
| `reviewer` | 讀差異找問題 | 只讀，不執行 |

下一頁：[規劃](03-plan.md)
