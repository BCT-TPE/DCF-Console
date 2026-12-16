# BikeGeometry

每個尺寸的車架幾何數值。[預覽](preview.html)

- 用在：Add frame、Edit frame；面板裡是唯讀版
- 程式：`dcf-bridge.js`（`GEO_STD`、`GEO_LIM`）、`dcf-shadow.css`（`.eq-geo-table`）

## 規格

在 1440 寬的預覽頁量到的值，顏色寫對應的 token。

| 部位 | 樣子 |
|---|---|
| 表頭 | 高 34，13/600，內距 6 8，底 `--surface-soft`，字 `--ink-muted` |
| 輸入框 | 高 36，13/500，圓角 8，內距 0 8，底 `--surface`，字 `--ink`，框 `--line` |

## 規則

- 格子和一般輸入框同一個樣子：圓角 8、13/500。
- 離開格子時檢查。超出範圍標紅、不能存；比前一個尺寸小標黃、可以存。
- 欄位欄固定在左邊，放不下時表格左右捲，不切掉數字。
