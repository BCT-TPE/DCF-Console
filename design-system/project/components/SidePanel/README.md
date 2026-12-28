# SidePanel

看一個項目，不離開清單。[預覽](preview.html)

- 用在：Bike Catalog 四個分頁
- 程式：`dcf/app.js`、`dcf-bridge.js`（`drawFramePanel`、`eqInfo`）

## 規格

在 1440 寬的預覽頁量到的值，顏色寫對應的 token。

| 部位 | 樣子 |
|---|---|
| 標題列 | 高 61，14/400，內距 12 16 12 24，字 `--ink` |
| 標題 | 高 32，20/600，字 `--ink` |
| 資料標籤 | 高 20，13/400，字 `--ink-body` |
| 按鈕 | 高 36，14/500，圓角 6，內距 0 16，底 `--surface`，字 `--ink`，框 `--line-ring` |

## 規則

- 桌機寬 520，開在清單右邊；1200 以下是全幅抽屜。
- 標題列右邊是 Edit、`⋯`、X。Delete 收在 `⋯` 裡。
- 只能看的資料：標籤在左、值在右（`.eq-info`）。
- 車架（檢視、Edit、Add）從 2026-12-28 起是獨立一頁的卡片（`.frame-card`），不是右側面板。欄位和按鈕相同，版面規則見 `design-system/rules.md`「每台車一張卡片」。
