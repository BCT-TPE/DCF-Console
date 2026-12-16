# AuditSummary

三個等級各有幾個問題。[預覽](preview.html)

- 用在：Audit Center
- 程式：`dcf/app.js`、`dcf-shadow.css`（`.audit-sum-row`）

## 規格

在 1440 寬的預覽頁量到的值，顏色寫對應的 token。

| 部位 | 樣子 |
|---|---|
| 數字 | 高 48，48/300，字 `--ink` |
| Scan now | 高 36，14/500，圓角 6，內距 0 16，底 `--brand`，字 白，框 `--brand` |

## 規則

- 點數字等於用表頭篩選等級。
- 數字 48/300，手機 28。Scan now 的下緣對齊數字下緣。
