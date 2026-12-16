# StatusPill

版本的狀態。[預覽](preview.html)

- 用在：Rules Library、API、Workspace 的版本選單
- 程式：`contract.js`（`ctStatusPill`）、`style.css`（`.ct-status`）

## 規格

在 1440 寬的預覽頁量到的值，顏色寫對應的 token。

| 部位 | 樣子 |
|---|---|
| 標籤 | 高 27，12/600，圓角 膠囊，內距 0 12，底 `--surface-active`，字 `--brand-text` |

## 規則

- Rules Library：Draft → Published → Suspended。API 多一個 Testing（黃色）。
- 被取代的版本叫 `Suspended`，唯讀，只能 Duplicate。
