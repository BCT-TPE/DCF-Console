# SizePicker

勾選車架有哪些尺寸。[預覽](preview.html)

- 用在：Add frame、Edit frame
- 程式：`dcf/app.js`（`sizeField`）、`dcf-shadow.css`（`.size-opts`）

## 規格

在 1440 寬的預覽頁量到的值，顏色寫對應的 token。

| 部位 | 樣子 |
|---|---|
| 勾選框 | 16 × 16，圓角 4，底 `--brand`，框 `--brand` |
| 尺寸文字 | 高 22，14/400，圓角 8，字 `--ink` |

## 規則

- 七個勾選框：XXS、XS、S、M、ML、L、XL，排成一行，放不下就換行。
- 可以複選。沒選就按 Save，下方紅字說明。
- 勾了以後，下面的 Bike Geometry 表才出現那個尺寸的欄。
