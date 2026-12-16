# AuditTable

還沒解決的問題。[預覽](preview.html)

- 用在：Audit Center
- 程式：`dcf/app.js`、`dcf-audit.js`、`dcf-shadow.css`（`.audit-table`）

## 規格

在 1440 寬的預覽頁量到的值，顏色寫對應的 token。

| 部位 | 樣子 |
|---|---|
| 表頭 | 高 38，13/600，內距 0 48 0 20，底 `--surface-muted`，字 `--ink-body` |
| 儲存格 | 高 68，14/400，內距 11 48 11 20，底 `--surface`，字 `--ink` |
| 名稱 | 高 22，14/600，字 `--ink` |
| 縮圖 | 高 40，圓角 6，底 `--surface-soft`，字 `--ink` |

## 規則

- 整列可以點，打開那個項目，並捲到有問題的那一格。
- 欄寬固定，Show／Hide 或篩選時不跳動。
- 等級只用圓點表示，文字一律 `--ink-body`。
