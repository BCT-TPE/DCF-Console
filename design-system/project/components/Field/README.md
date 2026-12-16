# Field

輸入一個值。[預覽](preview.html)

- 用在：Workspace、Add／Edit 面板、所有彈窗
- 程式：`style.css`（`.field`）、`dcf-shadow.css`

## 規格

在 1440 寬的預覽頁量到的值，顏色寫對應的 token。

| 部位 | 樣子 |
|---|---|
| 輸入框 | 高 36，13/500，圓角 8，內距 0 12，底 `--surface`，字 `--ink`，框 `--line` |
| 標籤 | 高 21，13/600，字 `--ink-body` |
| 必填星號 | 高 18，13/600，字 `--danger` |

## 規則

- 高 36、圓角 8、輸入值 13/500。篩選列、清單裡的下拉和 Geometry 格子都一樣。
- 標籤 13/600。必填在標籤後 2px 放 `--danger` 星號，字重 600。
- 出錯：白底、`--danger` 框、`--shadow-focus-danger`，下方 4px 紅字 13/500，結尾有句號。
