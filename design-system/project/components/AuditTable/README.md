# AuditTable

還沒解決的問題，分「Fix now」和「Review when you can」兩段，一台車一列。[預覽](preview.html)

- 用在：Audit Center
- 程式：`dcf-audit.js`（`auditGroupHtml`）、`dcf-shadow.css`（`.audit-table`）

## 規格

在 1440 寬量到的值，顏色寫對應的 token。

| 部位 | 樣子 |
|---|---|
| 段落標題 | 高 44，14/600，底 `--surface-muted`，字 `--ink-body` |
| 列 | 一個問題高 63，名稱欄 360 寬 |
| 名稱 | 14/600，字 `--ink` |
| 縮圖 | 高 40，圓角 6 |
| Critical 列 | 左邊 4px 線 `--danger`，天數 600 `--danger`，列底維持白色 |
| 修好的列 | 底 `--ok-bg-soft`，左邊線 `--ok` |
| Fix | 白色按鈕，高 36，只有 Critical 有 |

## 規則

- 放最久的在最上面，Warning 排在 Info 前面。
- 同一台車的問題排在同一列，按哪一行就打開那一格。
- 整列可以點，打開那個項目，並捲到有問題的那一格。
- 欄寬固定，Show／Hide 或篩選時不跳動。
- 手機不左右捲：名稱和 Fix 在上面，問題排在下面。
