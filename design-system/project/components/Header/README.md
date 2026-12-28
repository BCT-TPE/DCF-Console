# Header

每一頁最上面的導覽。[預覽](preview.html)

- 用在：全站
- 程式：`app.js`、`style.css`（`.global-header`）

## 規格

在 1440 寬的預覽頁量到的值，顏色寫對應的 token。

| 部位 | 樣子 |
|---|---|
| 頁首 | 高 56，14/400，內距 0 32，底 `--page-wash`，字 `--ink` |
| 導覽項目 | 高 56，14/600，內距 0 20，字 `--ink-body` |

## 規則

- 順序固定：Audit Center、Bike Catalog、Rules Library、Fitting Workspace。API 暫時放在頭像選單（2026-12-24）。
- 選中的分頁：字 `--ink`，2px `--brand` 底線。
- 有 Critical 時，Audit Center 後面放紅色數字。
