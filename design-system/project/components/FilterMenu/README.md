# FilterMenu

表頭的篩選。[預覽](preview.html)

- 用在：Audit Center、Bike Catalog
- 程式：`dcf/app.js`（`.audit-cat-pop`）

## 規格

在 1440 寬的預覽頁量到的值，顏色寫對應的 token。

| 部位 | 樣子 |
|---|---|
| 選單 | 高 122，13/600，圓角 8，內距 6，底 `--surface`，字 `--ink-body`，框 `--line-card` |
| 勾選框 | 16 × 16，圓角 4，底 `--brand`，框 `--brand` |

## 規則

- 表頭用滑桿圖示，篩選中變藍。可以複選，後面寫數字。
- 點外面、Esc、捲動時關閉。
