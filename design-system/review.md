# Review：交接打包（2026-12-04）

## 怎麼檢查的

- `audit-states`：16 個狀態 × 5 個寬度（1440、1201、1200、771、380）。
  - Audit Center 9 個（和 11-27 一樣）。
  - Frame List 7 個，這次新加：清單、App 顯示選單、全選確認、詳細面板、編輯面板、新增面板、離開確認。
  - 規格表 45 條元件尺寸、2 條主按鈕不停用、20 條拿掉的文案。
- `check-tokens`：`index.html`，另外單獨查 `style.css`。
- 繁體中文模式打開 Frame List 和詳細面板，看有沒有沒翻到的字。
- 和 PM 網站 v42（Dec 2, 2026）逐項對照 Frame List，寫成 `CHANGELOG-frame-list.md`。

## 結果

- Audit Center 9 個狀態、Frame List 6 個狀態：全部通過。
- 「離開確認」有 2 個 ✗：檢查工具在確認框開著時打開「Type」表頭選單，選單被確認框的遮罩蓋住。確認框本來就要擋住整頁，這是**誤判**，不用改。
- 規格表的「Button」原本也量到「Edit frame」（說高度要 40）。它在 12/03 改成文字連結，所以在「Button」加例外，另外寫一條「Edit frame text link」規則（14/600）。
- `check-tokens index.html`：通過。
- `check-tokens style.css`：19 種字級不是寫成 `var(--text-…)`。
  - Audit Center、Frame List 用到的規則，字級都在字級表裡（12、13、14、16、20、28、48），只是寫成 px，量出來的畫面正確。
  - 不在字級表裡的（10、15、17、18、22、25、26、27）都在沒整理的頁面（Rules Library、API、Fitting Test、Size Chart）。
  - 36px 是 Audit Center 手機版統計數字的舊規則（`style.css` 約第 6669 行），後面同一個斷點的 28px 會蓋掉它，畫面上是 28px。可以刪掉。
  - 建議之後逐頁整理時一起改成 `var(--text-…)`，這次打包沒有改程式。
- 繁體中文模式：只有「Demo mapping」標籤是英文（PM 網站原本就是），其他都有翻譯。

## 這次更正的文件

- README 只寫了線上版本裡的標誌檔（Logos 群組的 `dcf-mark.svg`、`dcf-wordmark-ink.svg`），專案裡找不到。補上網站實際用的 `assets/dcf-logo.svg`、`assets/dcf-wordmark.svg`。
- `rules.md` 的檢查數量（狀態、規格條數）更新。

## 要你決定

1. **Sizing chart、Algorithm 放哪裡**：PM 網站 v42 在清單每一列加了這兩個下拉，DCF 放在另外的分頁。
2. **可用尺寸改成可以自己輸入**：12/03 會議的結論，DCF 現在是 XS～XL 固定按鈕。
3. **車型標籤的圓角**（12-02 留下的）：Bike／E-bike 是圓角膠囊，Audit Center 的尺寸標籤是 6px 圓角。
4. 設計系統的線上版本已在 12-04 重新發布，和這個資料夾一致。

---

# Review：Frame List 和 Audit Center（2026-12-02）

## 怎麼檢查的

- `audit-polish`（規格表 41 條）：Frame List、Audit Center，以及 Frame List 打開詳細面板、新增面板、Pedal List 新增面板，各 6 個寬度。
- `audit-states`：Audit Center 9 個狀態 × 5 個寬度。
- `check-tokens`：`index.html` 和它載入的樣式。
- 實際量了這次新做的元件：表頭全選、App 顯示勾選框、群組數字膠囊、車型標籤、尺寸按鈕、上傳框、側邊面板。
- 桌機和手機截圖逐一看過。

**結果**：修正後全部通過。唯一的 ✗ 是檢查工具的誤判：側邊面板開著時打開帳號選單，工具把面板當成選單檢查（已寫進 prototype-polish 的已知誤判）。

## 已修正

| 等級 | 問題 | 改成 |
|---|---|---|
| High | 骨架 loading 結束後留下暫時的 span，車名被套成 13px 灰字，勾選後又變回藍色 | 骨架結束時拆掉 span；車名統一 14/600 `ink` |
| High | 骨架蓋到藍色按鈕，按鈕上出現淺色塊 | 骨架只蓋資料，按鈕、篩選列、分頁列、表頭不參與 |
| Medium | 樹狀清單的群組名稱字重 900 | 14/600 |
| Medium | Frame List 表頭高 40px，Audit Center 是 38px | 38px |
| Medium | 數字膠囊：上方分頁 12/500，Audit Center 分頁 12/600 | 都是 12/600 |
| Medium | 編輯面板的勾選框被通用輸入框樣式撐成 26×22 | 16×16 |
| Medium | 同一件事兩個叫法：清單寫「Bike」，詳細面板寫「Standard bike」 | 都是「Bike」，中文「一般車」 |
| Medium | 手機的表頭全選框和下面的勾選框差 8px | 對齊 |
| Nitpick | 確認框按鈕「Close Issue」每個字開頭大寫 | 「Close issue」 |

## 這次寫進規格的

- README 新增「清單頁」「側邊面板與表單」兩節；顏色、圖片、動態、文字各補一條規則。
- `components.css` 新增 `dcf-vis-box`、`dcf-vis-state`、`dcf-count`、`dcf-type-tag`、`dcf-row-link`、`dcf-result`、`dcf-side-panel`、`dcf-size-opt`、`dcf-upload-tile`、`dcf-thumb`。
- `spec-check.json` 新增 8 條：車名、群組名稱、數字膠囊、車型標籤、兩種勾選框、清單表頭、尺寸按鈕。

## 要你決定

1. **車型標籤的圓角**：Bike／E-bike 是圓角膠囊，Audit Center 的尺寸標籤（XS、XL）是 6px 圓角。兩者都是灰色小標籤，形狀不同。要不要統一成同一種？
2. **設計系統的線上版本（artifact）還是舊的**：這次的改動只寫進專案資料夾，等你說再發布。

---

# Review：Audit Center 一致性（2026-11-27）

## 怎麼檢查的

- 量了 Audit Center 每個看得到的元件：字級、字重、高度、圓角、顏色、外框。
- 量的狀態：
  - 待處理、已關閉兩個分頁
  - 掃描後
  - 等級篩選選單
  - 關閉確認框
  - 設定彈窗的每日、每週、每隔多久、錯誤狀態
  - Toast、帳號選單
- 用 `audit-polish` 檢查 9 個狀態 × 5 個寬度（1440、1201、1200、771、380）：橫向捲動、截斷、對齊、選單被裁、數字欄位、元件規格。
- 用 `check-tokens` 檢查 `style.css` 寫死的值。
- 另外檢查全站 17 頁在 380 和 1440 的頁寬與 header 高度。

**結果**：修正後 9 個狀態 × 5 個寬度全部通過，全站 17 頁沒有橫向捲動，header 都是 56px。

## 已修正

| 等級 | 問題 | 改成 |
|---|---|---|
| High | 彈窗標題 18px／800，和確認框、Service Management 不一致 | 20/600，全站彈窗一起改 |
| High | 手機 header 被舊的 700px 規則撐到 66px，選單露出捲軸 | 所有寬度 56px，選單左右滑不顯示捲軸 |
| High | 選單字在 850px 以下變 13px，這個斷點不在 770／1200 規則裡 | 所有寬度 14/600 |
| High | 數字欄位打字母時直接吞掉，沒有任何提示 | 提示行馬上變紅字「只能輸入數字。」，欄位標成 `aria-invalid` |
| Medium | 彈窗圓角 16px，不在 token 裡 | 12px `radius-lg` |
| Medium | 關閉 X 圓角 8px | 6px，和全站規則一致 |
| Medium | 選單字重 650、步驟數字 800、區塊標題 700，不在字重 300／400／500／600 裡 | 600；區塊標題改 16/600 |
| Medium | 手機頁面標題 25px、統計數字 36px，不在字級表裡 | 標題 28px；統計數字 28px |
| Nitpick | 排序按鈕的 hover 圓角 4px | 6px |
| Medium | radio 選中的選項 14/600，比輸入值還粗，看起來像標題 | 14/500，和沒選中的選項一樣，只靠圓點分辨（2026-11-29 決定） |
| Nitpick | 勾選框圓角 4px 不在 token 裡 | 補 `radius-xs: 4px`，只給勾選框用（2026-11-29 決定） |
| — | 輸入框文字 13px，Service Management 是 14px | 維持 13px，寫成 DCF 的例外：彈窗裡欄位多，和標籤同大比較整齊（2026-11-29 決定） |
| — | DCF 自己的顏色（標誌色、警告黃）寫在 `style.css` | 移到 `tokens.css`，並補上字級 token `--text-xs` 到 `--text-display` |
| — | 規格表是從 Service Management 複製來的，量不到 DCF 的元件 | 換成 29 條 DCF 規則，加上 `audit-states.json` 的 9 個狀態 |

## 要你決定

1. **其他頁面還沒整理**：`style.css` 裡還有：
   - 不在字級表裡的字級：15、17、18、22、25、26、27、36
   - 不在 token 裡的圓角：9、10、11、13
   - 9 個寫死顏色的陰影
   - 舊斷點：1100、850、700

   Audit Center 用不到這些規則。建議其他頁面逐頁照這份設計系統整理，每整理一頁就加進 `audit-states.json`。

## 檢查工具的調整

- `audit-polish` 的規格表可以用 `"at": [最小寬, 最大寬]` 指定只在某個寬度範圍檢查，用在手機刻意不同的尺寸（統計數字 28px、分頁高 48px）。
- `audit-polish` 和 `check-tokens` 也會在 `design-system/` 找規格表和 tokens，不只 `design-system/project/`。
