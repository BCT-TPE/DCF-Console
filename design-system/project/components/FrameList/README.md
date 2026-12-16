# FrameList

照年份、品牌、車型、分類排的車架。[預覽](preview.html)

- 用在：Bike Catalog · Frames
- 程式：`dcf/app.js`、`dcf-bridge.js`、`dcf-shadow.css`（`.frame-tree-*`）

## 規格

在 1440 寬的預覽頁量到的值，顏色寫對應的 token。

| 部位 | 樣子 |
|---|---|
| 群組列 | 高 54，14/600，內距 20 22 20 24，底 `--surface`，字 `--ink` |
| 車架名稱 | 高 22，14/600，字 `--ink` |
| 下拉 | 高 36，13/500，圓角 8，內距 0 40 0 12，底 `--surface`，字 `--ink`，框 `--line` |

## 規則

- 勾選框改 App 顯示，立刻生效。點整列打開面板。
- Hidden 的車架：名稱 `--ink-muted`、500，縮圖 45%。
- Size chart 和 Algorithm 只在這裡指派。
