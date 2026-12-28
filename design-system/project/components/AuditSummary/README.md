# AuditSummary

Critical 獨立一塊，Warning 和 Info 是旁邊兩張小卡。[預覽](preview.html)

- 用在：Audit Center
- 程式：`dcf-audit.js`（`auditPage`）、`dcf-shadow.css`（`.audit-top`）

## 規格

在 1440 寬量到的值，顏色寫對應的 token。

| 部位 | 樣子 |
|---|---|
| Critical 區塊 | 高 112，圓角 12，內距 20 24 20 32，底 `--danger-bg`，框 `--danger-line` |
| Critical 數字 | 48/600，字 `--danger` |
| 標題、說明 | 20/600，14/400 `--ink-body` |
| Fix next issue | 主要按鈕，高 36 |
| Warning、Info | 寬 150，高 112，內距 20，數字 28/500 |
| 沒有 Critical、All clear | 底 `--ok-bg`，框 `--ok-line`，勾 `--ok-text` 40 |

## 規則

- 按 Warning 或 Info 只看那一種，再按一次看全部。
- Critical 修完，紅色區塊變綠。全部處理完只留一塊 All clear，沒有小卡。
- 今天沒有解決任何問題時，All clear 高 360、置中。
- 外圈擴散兩下、數字往下跳、打勾，每次進頁只播一次。系統設定減少動態時不動。
