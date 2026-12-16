DCF Console 是單車 Fitting 的內部後台，使用者只有個位數。這份設計系統管全站五頁：Audit Center、Bike Catalog、Fitting Workspace、Rules Library、API。做新畫面時照這份寫，不要從畫面上複製寫死的數值。

- 最後更新：2026-12-16（收斂成一份）
- 兩份文件的分工：**這份寫長相**（顏色、字、間距、元件的尺寸和版面），**`rules.md` 寫行為**（什麼時候出現、按了會怎樣、文字怎麼寫）。同一件事只寫在一邊；兩邊都碰到時，尺寸以這份為準，行為以 `rules.md` 為準。
- 這個資料夾的檔案：
  - `tokens.css`：**唯一定義 token 的地方**，全站載入的就是這個檔。`:root` 給主網站，`:host` 給 Bike Catalog 和 Audit Center 的 shadow root
  - `project/tokens.json`：每個 token 的值和用途
  - `project/components/<元件>/`：19 個元件，各有 `README.md`（規格、規則、程式在哪）和 `preview.html`（直接用網站的 CSS 顯示）
  - `rules.md`：行為規則和拿掉的東西
  - `spec-check.json`：自動檢查用的規格表（元件尺寸、主按鈕不停用、拿掉的文案）
  - `review.md`：以前每一次檢查的紀錄，當時的檔名和數值不再更新
- 網站的 CSS（2026-12-16 從 10 個檔收成 5 個）：

| 檔案 | 管什麼 | 可以改嗎 |
|---|---|---|
| `design-system/tokens.css` | 所有 token | 可以，同時改 `project/tokens.json` |
| `style.css` | 主網站：頁首、Fitting Workspace、Rules Library、API | 可以 |
| `toast.css` | Toast 和提示列，兩邊共用 | 可以 |
| `dcf-shadow.css` | Bike Catalog、Audit Center：蓋在主管的樣式上 | 可以 |
| `dcf/style.css` | 主管的 DCF Console 原始樣式 | 不改，更新時整份換掉 |

  `dcf/tokens.css` 是主管交付的原檔，網站不再載入。主管更新它時，把新的值抄到 `tokens.css`。
- 改完 CSS 跑 `python3 tools/check-design-system.py`：token 重複定義、用了不存在的 token、字級寫 px、`tokens.json` 沒跟上，都會列出來。

## 元件

| 元件 | 什麼時候用 |
|---|---|
| [Header](project/components/Header/README.md) | 每一頁最上面的導覽 |
| [PageHead](project/components/PageHead/README.md) | 頁面大標題、說明和分頁 |
| [Button](project/components/Button/README.md) | 送出或開始一個動作 |
| [Field](project/components/Field/README.md) | 輸入一個值 |
| [Select](project/components/Select/README.md) | 從清單選一個 |
| [SegmentedControl](project/components/SegmentedControl/README.md) | 兩個選項、有預設值 |
| [SizePicker](project/components/SizePicker/README.md) | 勾選車架有哪些尺寸 |
| [StatusPill](project/components/StatusPill/README.md) | 版本的狀態 |
| [VersionList](project/components/VersionList/README.md) | 一份資料的所有版本 |
| [Notice](project/components/Notice/README.md) | 放在頁面裡的一句提醒 |
| [Toast](project/components/Toast/README.md) | 一個動作完成或被擋下 |
| [ConfirmDialog](project/components/ConfirmDialog/README.md) | 不能復原或影響很多台的動作 |
| [EmptyState](project/components/EmptyState/README.md) | 沒有資料或篩選不到 |
| [AuditSummary](project/components/AuditSummary/README.md) | 三個等級各有幾個問題 |
| [AuditTable](project/components/AuditTable/README.md) | 還沒解決的問題 |
| [FilterMenu](project/components/FilterMenu/README.md) | 表頭的篩選 |
| [FrameList](project/components/FrameList/README.md) | 照年份、品牌、車型、分類排的車架 |
| [SidePanel](project/components/SidePanel/README.md) | 看一個項目，不離開清單 |
| [BikeGeometry](project/components/BikeGeometry/README.md) | 每個尺寸的車架幾何數值 |

## 原則

- **使用的人要快速把事情做完**：點一下就開，少開彈窗，處理留在原地。整列可點，關閉只要一個確認。
- **一種元件只有一種樣子**：同類元件全站共用一份樣式。要做不一樣的，先說差在哪裡、為什麼。
- **只用 token**：顏色、圓角、陰影、字級都用 `var(--…)`。不在 token 裡的值先提出來，決定補 token 或改成最近的一級。
- **中英文都要完整**：所有文字都要有英文。英文不用分號，日期寫 `Nov 03, 2026`。

## 文字與文案

- 動作和標題用同一個詞：按鈕「設定」打開「掃描與 Email 通知設定」；Close 打開「關閉這個問題？」。
- 確認框的按鈕是「取消」加動作本身（`關閉問題`），不要用 OK、確定。
- 提示寫成一句可以照做的話，例如 `可輸入 1–23，從上次掃描開始計算`。錯誤說哪裡錯、怎麼改，例如 `請輸入 00:00–23:59。`、`只能輸入數字。`。
- 欄位說明放在欄位下方的灰色提示行，不放在標籤的括號裡。
- 數字用 `font-variant-numeric: tabular-nums`。時間一律 24 小時制。
- 英文模式：所有字串都要翻譯（`i18n.js` 的 pairs 或 `localized(en, tw)`），不留中文。雙語資料（`Gravel 礫石車`、使用者新增或改名的也一樣）在英文模式只顯示英文那一半，表單裡也是；存檔時只換掉英文那一半，中文保留（2026-12-15）。不用分號；需要連接兩句時用句點。新加或搬動的文字一律用 `localized(en, tw)`，逐字翻譯會黏字。
- 大小寫：只有句首大寫（`Close issue`、`Add frame`），不用全大寫，也不要每個字開頭大寫。

## 顏色

- 底色：頁面 `page-wash` 往 `page` 漸層；卡片、彈窗、選單、輸入框用 `surface`。
- 文字：標題和主要值用 `ink`；內文、標籤、表頭用 `ink-body`；次要說明、編號、問題類型用 `ink-muted`。`ink-faint` 只用在 14px 以上。
- 品牌藍 `brand`：主要按鈕、文字連結、目前分頁的底線、新問題圓點、勾選框。hover 用 `brand-hover`。分類標籤（Bike／E-bike）不用品牌藍，一律灰色。
- App 顯示狀態用圓點加文字：顯示是 `ok` 實心點加 `ok-text` 字，隱藏是 `ink-faint` 空心點加 `ink-muted` 字。
- 等級只用圓點表示，文字一律 `ink-body`：
  - Critical：`danger`
  - Warning：`warn-yellow`
  - Info：`ink-icon-muted`
- `danger` 也用在必填星號、錯誤提示行和錯誤外框。
- 線條：卡片外框用 `line-card`；列分隔和分頁列底線用 `line-divider`；輸入框用 `line`；次要按鈕和 radio 用 `line-ring`。
- 標誌用 `logo-ink`（#202020），以 CSS mask 上色，沒有底色。

## 字

- 字體：`Manrope` 搭配 `Noto Sans TC`，從 Google Fonts 載入；編號用 `--font-mono`。
- 字級只用：12、13、14、16、20、28、48。字重只用：300、400、500、600。
- 字級寫變數，不寫 px：`--text-xs` 12、`--text-sm` 13、`--text-md` 14、`--text-lg` 16、`--text-xl` 20、`--text-2xl` 28、`--text-display` 48。舊名稱 `--fs-*` 已經刪掉。只有固定大小圓圈或徽章裡的符號（× 刪除、通知數字、頭像縮寫、? 說明）跟著外框用 px（2026-12-14，review Rules 11）。
- 常用的組合：
  - 頁面標題 28/500
  - 彈窗標題 20/600
  - 區塊標題、確認框標題 16/600
  - 分頁 14/600，選中和沒選中一樣，只差顏色和底線（2026-12-01：Audit Center 從 16 改小，頁面上方分頁從 13/500 統一）
  - 選中的分頁：字 `ink`，2px `brand` 底線。全站所有分頁列（頂部導覽、Equipment、Rules Library、Algorithms、API、Audit Center）都一樣（2026-12-14 Decision 2：原本 Rules、API、Equipment 是黑色底線）
  - 內文 14/400
  - 選單和連結 14/600
  - 按鈕 14/500
  - 標籤和表頭 13/600
  - 輸入值 13/500：輸入框、下拉、搜尋框、篩選列、清單裡的下拉、Geometry 格子都一樣（DCF 例外，Service Management 是 14px）
  - radio 選項 14/500，選中和沒選中一樣
  - 提示行 12/500
  - 統計數字 48/300

## 間距、圓角、陰影

- 頁面左右邊距：
  - 桌機 36px
  - 平板 24px
  - 手機 16px
- 表格欄間距：每欄最長的文字之後留 `--col-gap`。
  - 桌機 48px
  - 平板 32px
  - 手機 20px
  - 儲存格左內距 20px，手機 16px。
- 圓角：
  - 4px `radius-xs`：只用在勾選框
  - 6px `radius-sm`：按鈕、X、縮圖、尺寸標籤、選單項目
  - 8px `radius-md`：輸入框（包含 Geometry 格子）、下拉、時間格、選單
  - 12px `radius-lg`：卡片、彈窗、Toast
  - 圓形：圓點、radio、頭像
- 陰影：卡片 `shadow-card`；選單和 Toast 用 `shadow-menu`；彈窗 `shadow-dialog`；焦點 `shadow-focus`；欄位出錯 `shadow-focus-danger`。

## 斷點：固定與延伸

版面只在 770 和 1200 切換：Phone 380–770、Tablet 771–1200、Desktop 1201 以上。不要為了一個地方另訂寬度。

| 元件 | 固定 | 延伸 |
|---|---|---|
| Header | 高 56px、選單字 14/600、頭像 32px | 選單在手機左右滑，不顯示捲軸；手機只留標誌圖形 |
| 頁面標題 | 28/500 | 文字太長就換行 |
| 統計數字 | 48/300，手機 28 | 三格平分寬度，中間直線分隔 |
| 卡片 | 圓角 12、外框 `line-card` | 寬度撐滿內容區 |
| 分頁列 | 高 44；字 14/600 | 太窄時左右滑，不顯示捲軸 |
| 工具列按鈕 | 高 36，和搜尋框、下拉一樣高（2026-12-01） | 放在篩選列右邊，例如 Add frame；Audit Center 的 Scan now、側邊面板的 Edit／⋯／Add field／Cancel／Save 和返回鍵也都是 36 |
| 表格 | 縮圖 56×40、表頭高 38、圓點 7px | 「類型／問題」欄吃剩下的寬度並換行；比 980px 窄時在卡片裡左右捲，「項目」欄固定在左邊 |
| 項目名稱 | 14/600 | 最寬 360px（手機 200px），超過用「…」，滑過顯示全名 |
| 彈窗 | 標題列和底部按鈕固定 | 內容在中間捲動，寬 660px，手機滿版 |
| 欄位 | 高 36px | 寬度跟著欄 |

## 圖示與圖片

- 圖示用 1.8–2.2 線寬的線條圖示：篩選用滑桿圖示，不用漏斗；排序用上下箭頭。
- 項目縮圖用官網的車款或配件照片（giant-bicycles.com/tw、liv-cycling.com/tw），白底 `surface` 加 `line-card` 外框，等比縮放不裁切（`object-fit: contain`）。圖片載不到時顯示單車圖示，不顯示破圖，也不顯示文字。
- 圖片預覽、詳細頁的照片一律白底，不用品牌色或黑底。
- 標誌：網站用 `assets/dcf-logo.svg`（圖形）和 `assets/dcf-wordmark.svg`（字標），白色原檔當 CSS mask，再用 `logo-ink` 上色。已經上好 `logo-ink` 色的 `dcf-mark.svg`、`dcf-wordmark-ink.svg` 放在設計系統線上版本的 Logos 群組。

## 動態

- 骨架 loading 用 Service Management 的灰色流光（1.2 秒一輪）：
  - 進頁 900ms
  - 篩選、搜尋、排序：只換表格內容，450ms
  - 資料出現時淡入 0.25 秒
- 骨架由 `skeleton.js` 負責（2026-12-15），全站五頁都有。灰塊照實際內容的位置和大小畫在上面一層，所以頁面重畫也不會消失。`dcf/ui-skeleton.js` 不再載入。
- 骨架只蓋資料。按鈕、篩選列、分頁列和表頭不參與，載入時維持原樣（藍色按鈕上蓋灰塊會像破圖）。
- 掃描、關閉這類只在畫面上處理的動作不用骨架，按鈕內顯示轉圈。勾選 App 顯示也不用骨架，清單立刻更新。
- 新加入的列用淡藍底閃一次（2.4 秒淡掉）。
- 所有動態都遵守 `prefers-reduced-motion`。


## 清單頁（Frame、Pedal、Saddle、Category）

- **版面**：標題和說明，下面一張卡片。卡片最上面是篩選列：搜尋框、下拉，新增按鈕靠右（高 36）。771 以下按鈕換到下一行靠右。
- **結果行**：有搜尋或篩選時，篩選列下方左邊一行「7 frames match · Clear」。沒有篩選時不顯示；0 筆時只顯示空白狀態加「Clear filters」。
- **表頭篩選**：用滑桿圖示，點了打開選單：勾選框加名稱加數字，可以複選。選單開在最上層（fixed），點外面、Esc、捲動時關閉。篩選中表頭按鈕變藍。App visibility、Type、Severity、Type / Issue 都用這一個元件。
- **App 顯示用勾選框**，放在每列最左邊，排成一直欄：
  - 表頭的勾選框是全選，有全選、部分（–）、全不選三種狀態。點了先跳確認框（`Show 12 frames in the App?`／`Hide 12 frames from the App?`，按鈕 `Cancel`＋`Show all`／`Hide all`），只改目前清單上看得到的列。
  - 群組列的勾選框改底下全部，不跳確認。
  - 勾了立刻生效，跳 Toast，不跑骨架。
- **樹狀清單**（Frame List）：年份、品牌、Bicycle／E-bike、分類四層。
  - 群組列：勾選框、縮排（每層 20px，手機 12px）、收合箭頭、名稱 14/600、灰色數字膠囊（車架數）。分類那一層才加「● 2 visible」；清單太窄（1280 開著面板）時只寫「● 2」，滑過顯示「2 visible」。
  - 車架列：勾選框、縮圖 84×52（面板開著時不變；只有 1201–1214 太窄，改成 56×40；手機寬度不顯示）、車名 14/600 `ink`、灰色小字「● Visible · FR-001 · XS / S / M」、車型標籤。
  - 群組列和車架列都是白底。
- **車型標籤**：Bike、E-bike 都是灰色（`line-row` 底、`ink-body` 字），寬度依文字，左右 10px。
- **欄寬照內容排**：每欄用最長的內容量，欄間 24px，從左排過去，右邊留白；表頭灰底拉滿。
- **踏板、坐墊沒有照片**（2026-12-14 PM：後台沒有圖片資料）：清單沒有縮圖欄，勾選框後面直接是名稱；預覽面板只有文字；新增／編輯表單沒有 Image 欄位。
- **分類清單**（Category，2026-12-14 review Candace 8：卡片改清單）：和踏板、坐墊同一張卡片、同一個篩選列、同一種列，但有縮圖（84×52，和車架縮圖同一個元件）。沒有 App 顯示勾選框，所以縮圖從最左邊開始。有上傳照片就顯示照片（完整顯示不裁切）；沒有照片顯示分類類型圖示（`surface-muted` 底、`ink-muted` 線條：公路、碎石、計時、登山，其他用單車），右邊名稱 14/600 和灰字「CAT-001 · 8 frames」。點了打開預覽面板，面板內容裡有文字連結「View 8 frames」，打開 Frames 並選好該分類篩選。
- **整列可以點**：車架列打開詳細面板，踏板、坐墊、分類列打開預覽面板。沒有鉛筆。滑過 `surface-hover`，鍵盤 Enter 一樣會打開。點勾選框只改 App 顯示。
- **選取的列**：面板開著時，那一列 `surface-selected` 底加左邊 3px `brand` 直線。列裡的標籤要比選取底色深一階，才看得到。

## 側邊面板與表單

- **位置**：桌機 1201 以上開在清單卡片右邊，寬 520px（2026-12-03 從 440 加寬），間距 16px，沒有遮罩，清單可以繼續捲動和搜尋。1200 以下是全幅抽屜。
- **打開面板時清單不動**（2026-12-03）：縮圖、縮排、Type 欄位置、列高、捲動位置都維持原樣。搜尋框和下拉也不變寬窄，Add 保留文字（2026-12-15）。1280 寬開面板時，Size chart 和 Algorithm 在清單裡左右捲動，勾選框、縮圖、名稱固定（2026-12-15）。面板高度不夠 400px 時才捲動頁面。Pedal、Saddle 表格的欄寬照內容排（最後一欄吃剩下的寬度），所以打開面板欄位也不動；1201–1319 欄間改 20px（面板開關都一樣，2026-12-03 Candace 決定維持），1320 以上 48px。
- **標題列**：高約 61px（上下 12px），標題 20/600。編號（FR-001）跟在標題右邊同一行，灰色小字；詳細面板和編輯面板都一樣（2026-12-03）。
- **車架詳細面板**（2026-12-03 從上下排改成左圖右文，摘要從 497px 降到 125px）：左邊白底照片框 200×125（手機 140×88），等比縮放。右邊是標籤在左、值在右的清單：Brand、Series、Year、Category（`Road · Bicycle`）、Sizes（`XS / S / M / ML / L`，和清單一樣用「/」）（2026-12-16）。`Edit` 和 `⋯`（Delete）在標題列右邊，跟 Algorithms 一樣（2026-12-15）。再下面是 Bike Geometry。
- **從詳細面板進編輯**：標題左邊多返回箭頭。返回、Cancel、Esc、Save 都回到詳細面板，X 整個關掉。從別處進的編輯沒有返回箭頭。
- **尺寸選擇**：XXS、XS、S、M、ML、L、XL 七個勾選框，排成一行，放不下就換行；勾選框 16px，文字 14/400，間距 24px。可以複選，沒選時欄位下方紅字「Select at least one size.」。
- **勾選框**：16px、圓角 4px（`radius-xs`）、1.5px 細線勾號。不要用瀏覽器原生的。
- **圖片上傳框**：虛線框高 200px，中間加號、「Choose image」和格式說明，整個框可以點。點了框內轉圈 loading，再顯示圖片（白底、等比縮放）。下方只有一個「Replace image」連結。Save 不停用。
- **Bike Geometry 表格**（2026-12-14，依 12/14 review Candace 3，取代 12/03「分尺寸編輯、不做總表」的決定）：一張表，每列一個欄位（Field、Unit），每欄一個在上方勾選的尺寸，表頭寫尺寸和「已填/欄位數」，例如 `M 7/7`。欄位那一欄固定在左邊，尺寸多時表格在框裡左右捲。空格存成「N/A」。取消勾選再勾回來，填過的值還在；已存過的尺寸被取消時，表格下方提示存檔後會移除。車架面板是同一張表的唯讀版，空格顯示灰字「N/A」。唯讀版欄位欄固定 182px、尺寸欄平均分，1440 寬放得下 6 個尺寸；超過才左右捲。表頭在面板裡捲動時固定。編輯表的欄位欄 190px，完整顯示「Seatpost Max Insertion」。
- **離開確認**：Add／Edit 面板有改動時，關面板、換車架、換分頁、換頁、Esc 都跳全站的確認框「Save changes to <name>?」，按鈕 Leave／Save（藍色，預設停在 Save），X 是留下來繼續改。Save 存好再繼續；必填沒填就留在表單。沒改動直接關。重新整理或關分頁只能用瀏覽器原生提醒（技術限制）。
- **說明文字收進 (i)**：區塊標題後面放 (i)，滑過或聚焦才顯示深色提示，不放整塊藍底說明。面板裡的提示往下開，才不會被面板的捲動區裁掉。
- **確認框**：標題 16/600，按鈕是 `Cancel` 加動作本身（`Close issue`、`Show all`）。
- **刪除**（2026-12-15，PM：直接刪，多一個確認視窗）：全站同一種視窗，就是 API「Delete Body Dimension v1.2?」那個（`studioDialog`，寬 580、標題列 16px 24px、標題 16/600、內文 14px、按鈕 36px 間距 12px）。
  - 標題 `Delete <名稱>?`；內文一句說會移除什麼，結尾固定 `This cannot be undone.`；按鈕 `Cancel` 加紅色實心 `Delete`（`.btn.primary.ct-danger`），不用 Confirm、不用「Delete field」這類變體。
  - 刪完跳 toast `<名稱> deleted`。
  - 目前有：API 版本與欄位、Size Chart 草稿與尺寸列、Algorithm 草稿與輸出、Body Dimension 上傳資料、Frames／Pedals／Saddles／Categories（在預覽面板標題列的 ⋯ 選單裡，2026-12-15；刪車架會一起移除 Bike Geometry 和指派）。
  - **Categories**（2026-12-15）：底下沒有車架就直接確認刪除。有車架時，視窗多一個必選的「Move N frames to」下拉（其他分類），沒選就按 Delete 會跳全站的必填錯誤；車架移過去後保留原本的 Size Chart 和 Algorithm，這個分類列上的「Assign all」一起清掉。toast `Gravel deleted · 3 frames moved to Road`。沒有其他分類可移時，說明要先新增分類，Delete 停用（「主要按鈕不停用」的唯一例外，見 `rules.md`「表單」）。
  - DCF 頁面（shadow DOM）不能用 `studioDialog`（會蓋掉側邊面板），用同樣的標記另外畫一層，量起來要和 API 的一樣。

設計系統的線上版本（artifact）：https://claude.ai/artifact/TpQHbijapx9Pc4dQZvRokG 停在 2026-12-04，還沒有這次的內容。以這個資料夾為準。
