<div align="center">

<img src="docs/assets/zcraft.png" alt="頭上趴著一隻虎斑貓的人" width="180">

<h1>zcraft</h1>

<p><strong>讓 AI 先想清楚再動手，做完拿得出證據。</strong></p>

<p>
  <strong>繁體中文</strong> ｜ <a href="README.en.md">English</a>
</p>

<p>
  <a href="https://agentskills.io"><img src="https://img.shields.io/badge/format-Agent_Skills-3b1507?style=flat-square" alt="格式：Agent Skills"></a>
  <img src="https://img.shields.io/badge/tested_in-Claude_Code-93827a?style=flat-square" alt="在 Claude Code 測試過">
  <a href="https://github.com/ZiMingLi1221/zcraft/actions/workflows/check.yml"><img src="https://github.com/ZiMingLi1221/zcraft/actions/workflows/check.yml/badge.svg?branch=main" alt="檢查結果"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-a3b18a?style=flat-square" alt="授權：MIT"></a>
</p>

<p>
  <a href="#快速開始">快速開始</a> ·
  <a href="#有哪些技能">有哪些技能</a> ·
  <a href="docs/guide/README.md">使用指南</a> ·
  <a href="docs/guide/07-recipes.md">常見問題</a>
</p>

</div>

---

嗨，這裡是 Zi Ming。zcraft 是我平常和 AI 一起寫程式的做法，整理成一套可以裝進任何專案的技能。

## 為什麼做這個

AI 寫程式很快，但用久了常會遇到這些事。zcraft 就是為了解決它們：

| 常遇到的困擾 | zcraft 怎麼幫你 |
| --- | --- |
| 還沒弄懂需求就開始改 | 先查程式現況，把要你決定的事問清楚，寫成計畫再動手 |
| 說「做好了」，卻不知道是真是假 | 每個結果都附證據；沒驗證的就老實說沒驗證 |
| bug 用猜的，越修越多 | 先重現、找到原因，才開始修 |
| 改好一個地方，弄壞另一個 | 先寫下哪些行為不能變，風險高的再另派代理想辦法弄壞它 |
| 對話太長，或隔天就忘了做到哪 | 進度寫在檔案裡，開新對話說「接著做」就好 |
| 每換一個專案都要重新交代一次 | 掃描一次專案就記住，指令和規則留在那個專案裡 |

合併、發版這種重要的事，永遠由你決定。

## 怎麼運作

你只要說想改什麼，其他的它會一步一步接下去：

```mermaid
flowchart LR
    you(["你說要改什麼"]) --> blueprint["blueprint<br/>規劃"]
    blueprint --> carry["carry-out<br/>實作與證明"]
    carry --> commit["git-commit"]
    carry --> review["agent-code-review"]
    carry --> pr["write-pr"]
    pr --> fix["Auto-fix"]
    fix --> merge(["你決定合併"])
    merge --> wrap["wrap-up<br/>收尾"]
```

例如直接這樣說：

```text
邀請連結過期時現在是一片空白，改成顯示「連結已過期」和重新申請的按鈕。沒過期的連結要維持原樣。
```

小修改說明後就直接做，大改動會等你核准。每一步的細節和更多流程圖，都在[使用指南](docs/guide/README.md)。

## 快速開始

**1. 安裝**：需要 Node.js 22.20 以上。到**你的專案資料夾**執行，再勾選想要的技能：

```bash
npx skills@latest add ZiMingLi1221/zcraft
```

**2. 認識專案**：開一個新對話，輸入：

```text
/setup-project
```

**3. 說你想做什麼**：不用記技能名稱，直接講就好：

```text
幫登入頁加上記住帳號的選項
```

想指定裝給哪個工具，加上 `-a` 和工具代號，例如 `claude-code`、`codex`、`cursor`：

```bash
npx skills@latest add ZiMingLi1221/zcraft -a <agent>
```

> [!WARNING]
> `-g` 會裝到整台電腦，並蓋掉每個專案裡同名的技能和指令。確定要這樣再加。

其他選項、更新與移除在[安裝與設定](docs/guide/01-setup.md)。

## 有哪些技能

「自動」會依你說的話啟動，「手動」要自己輸入 `/名稱`。每個都能單獨使用。

| 階段 | 技能 | 啟動 | 幫你做什麼 | 留下什麼 |
| --- | --- | --- | --- | --- |
| 設定 | `setup-project` | 手動 | 掃描專案，記下指令、分支、文件位置和高風險的地方 | `.claude/project.md`、子代理檔 |
| 設定 | `create-project-rules` | 手動 | 從程式與紀錄整理出專案規則 | `.claude/rules/` |
| 設定 | `maintain-project-rules` | 自動 | 規則過期、同樣的錯一再發生，或你有新約定時，修那一條 | 更新後的規則 |
| 規劃 | `blueprint` | 自動 | 看是哪種工作、多大、風險多高，查清楚後寫計畫 | `plan.md` |
| 實作 | `carry-out` | 自動 | 照計畫做完並逐項證明，開 PR 後用 Auto-fix（預設開啟）修到乾淨 | 程式、`report.md`、PR |
| 實作 | `git-commit` | 自動 | 把修改拆成一筆一件事的提交，不加 AI 署名 | 提交 |
| 交付 | `agent-code-review` | 自動 | 審查修改，只回報查證過的問題 | 審查報告，不改程式 |
| 交付 | `write-pr` | 自動 | 寫一份不用看對話也能審的 PR 說明 | PR 內文；你要求時才開 PR |
| 交付 | `wrap-up` | 自動 | 合併後清掉分支和工作樹，刪之前先確認不會弄丟東西；也處理暫停或取消的工作 | 收尾回報 |
| 交付 | `release` | 手動 | 一關一關發新版本，追蹤到部署和併回主線都完成 | 版本、更新日誌、追蹤 issue |
| 文件 | `okf-docs` | 自動 | 寫報告、規格、交接，並維護索引 | 內部文件 |
| 解釋 | `unravel` | 自動 | 把一件事從原因講到結果，讓你能做決定 | 只回話 |

## 搭配推薦

這些是別人維護的好用技能，不裝也不影響 zcraft。完整清單在[搭配其他人的技能](docs/guide/08-companions.md)，可以先從這幾個開始：

| 技能 | 什麼時候用 | 來源 |
| --- | --- | --- |
| `create-verification-skill` | 幫專案產生一個會操作真畫面、留下證據的技能，每個專案做一次 | `backnotprop/pstack` |
| `maintain-verification-skill` | 畫面改了很多，或發版前，更新上面那個技能 | `backnotprop/pstack` |
| `diagnosing-bugs` | 很難重現或一直修不好的 bug | `mattpocock/skills` |
| `grilling` | 還沒有要做事，只想把一個想法問到底 | `mattpocock/skills` |
| `prototype` | 用可以丟掉的小程式回答設計問題 | `mattpocock/skills` |
| `modern-web-guidance` | 做網頁畫面時查現行寫法 | `GoogleChrome/modern-web-guidance` |

## 維護

發現問題或想改 zcraft 本身，從 [CONTRIBUTING.md](CONTRIBUTING.md) 開始。每一版改了什麼在[更新日誌](CHANGELOG.md)。改完執行：

```bash
node scripts/check-skills.mjs
```

## 授權

[MIT](LICENSE)：可以自由使用、修改和分享，保留授權聲明就好。改寫自其他人的部分，來源與授權寫在各技能的 `NOTICE.md`。
