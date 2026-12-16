# ConfirmDialog

不能復原或影響很多台的動作。[預覽](preview.html)

- 用在：刪除、發布、離開沒存的表單、一次指派很多台
- 程式：`algorithm.js`（`studioDialog`）、`dcf-bridge.js`（`eqDeleteItem`）

## 規格

在 1440 寬的預覽頁量到的值，顏色寫對應的 token。

| 部位 | 樣子 |
|---|---|
| 視窗 | 高 224，14/400，圓角 12，底 `--surface`，字 `--ink`，框 `--line` |
| 標題 | 高 26，16/600，字 `--ink` |
| 按鈕 | 高 36，14/500，圓角 6，內距 0 16，底 `--surface`，字 `--ink`，框 `--line-ring` |

## 規則

- 標題 16/600 寫動作和名稱。內文一句說會發生什麼，刪除一律以 `This cannot be undone.` 結尾。
- 按鈕是 Cancel 加動作本身。Esc 和點外面都是取消。
