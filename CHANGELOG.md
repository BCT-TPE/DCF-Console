# CHANGELOG

Fitting Tools（`#workspace`）與 API Management（`#contract`）的調整紀錄，最新的在最上面。
圖文對照版：[docs/changes/index.html](docs/changes/index.html)。

每次 `git commit` 會由 `.githooks/post-commit` 自動把 commit 訊息記錄到當天的日期底下；
`git push` 前 `.githooks/pre-push` 會檢查每個要推出去的 commit 都已記錄。
commit 訊息加上 `[skip changelog]` 可以略過。clone 後請先執行一次：

```bash
git config core.hooksPath .githooks
```

<!-- entries -->

## 2026-12-29

### Commits

- 預設開 Audit Center，設定移到 Profile，B 版補資料畫面重排
  - 打開網址先到 Audit Center，網址有指定頁面時照舊
  - 4 個 critical 示範問題都處理完後，下次打開會自動補回，補到一半的進度保留，?restart=1 可以馬上重來
  - Scan & email settings 移到 Profile 選單，API 入口先隱藏，程式保留
  - B 版 modal 加上標題、步驟列和右上角關閉鈕，拿掉 Finish later，超過 5 格時改用進度條
  - B 版按鈕固定在最下方，Back 在左，Skip 和 Save and next 在右
  - B 版車圖透明度改為 80%，移除車圖和欄位中間的分隔線

## 2026-12-28

### Commits

- 12/22 回饋 1–3：Audit Center 強調要先修的問題、每台車一張卡片、導覽順序
  - 導覽列改成 Audit Center、Bike Catalog、Rules Library、Fitting Workspace，API 移到頭像選單
  - Audit Center：Critical 獨立一塊，主要按鈕是 Fix next issue，清單分 Fix now 和 Review when you can，一台車一列，日期改成放了幾天，存檔後帶到下一個問題
  - 車架的檢視、Edit、Add 改成獨立一頁的卡片，從 Audit Center 直接停在缺的那一格，返回時回到來的地方
  - 卡片裡可以直接改尺寸表、Algorithm 和 App 顯示，檢視和 Edit 用同一個版面
- Audit Center B 版（網址加 ?audit=b 才會出現）：用 modal 引導把缺的 Geometry 補齊
  - 進站先跳 modal，顯示缺幾格、在哪幾台車，可以選 Later 或 Start fixing
  - 一次補一格：車照片上標出量測位置，附其他尺寸的數值，存檔後自動到下一格，可以 Skip 和 Back
  - 數值跟其他尺寸差太多會再確認一次
  - 選 Later 後每一頁下方留紅色橫條，補完才消失
  - ?audit=b&restart=1 可以重新示範，原本的 Audit Center 不變

## 2026-12-22

### Commits

- 12/22 review：Rules 1 Workspace 讀已發布的 Body Dimension、Equipment 1 複製後清單馬上更新、缺值提醒合併
  - Workspace 第 1 步和 API 頁改讀已發布的 USA 表，並寫出版本，例如 USA · Male · v1.1；發布後清掉舊結果
  - Duplicate to 下一年後，車架清單和數字馬上更新，展開並選到新車
  - Workspace 車架缺 Geometry 的提醒合併成一則
- 12/22 review：Equipment 2 Audit 車名加年份、Equipment 3 清單和面板說法一致、Rules 2 演算法發布前列出改了哪些公式
  - Audit 和鈴鐺的車名加年份；問題跟著車架 ID 走，同名不同年份時會開對的那一台
  - App visibility 不算待辦，資料齊了清單和面板都寫 Ready；清單改寫 N to do，變窄時車架編號保持完整
  - 演算法發布視窗列出改過的公式（新的部分標綠）、新增或移除的輸出、改過的參數值

## 2026-12-21

### Commits

- 12/21 會議 1 Formula AI、demo 前檢查修正與一致性 5–10 項
  - 新增 Formula AI（撰寫、解釋、結果與單位檢查）
  - Header 藍色底線改成 2px，與 Frames 分頁一致
  - Audit 訊息改用欄位名稱與 Bike Catalog，英文介面不再出現中文
  - Edit frame 尺寸表頭捲動時固定在搜尋列下方
  - API 選中版本標籤白底、尺寸統一 XS / S / M、Categories 搜尋提示
  - Rider profile / 騎士身體資料、Shared input 說明文字精簡
  - Frame Configuration 結果標籤縮短，偏差改成一列並加 Normal / Out of range 標籤
- 12/21 review：Candace 1、2，Formula AI Rules 1–3，第三組小修，拿掉 Add API
  - Candace 1：按 Scan now 後 Resolved 收進「resolved today」，Show 時列在最上面
  - Candace 2：拿掉每頁上方紅色提示列，滑過導覽紅色數字顯示說明
  - Rules 3：Formula AI 等待狀態（Writing formula…、Checking units…、骨架、Stop），高度不變
  - Rules 2：結果加 Edit request、保留打到一半的字、Replace formula 不停用
  - Rules 1：Explain 上方放完整公式，步驟一條一條出現
  - Formula AI 視窗改放在按鈕上方或下方，不被面板切掉
  - Parameters 分頁底線改品牌藍，rules.md 刪掉互相矛盾的規則
  - Email 提醒在捲動或打開面板時收回鈴鐺
  - 打開車架面板後，分頁不會半卡在 header 下
  - API 頁拿掉 Add API 按鈕
- 補上 review 的 Nice to have：發布前試算、Body Dimension 版本、複製到下一年、Ready 標籤
  - 尺寸表和演算法的發布視窗加 Test in Workspace；Workspace 可以並排比較 Published 和 Draft 的結果（好用度 2、9）
  - Body Dimension 加上版本：Duplicate 建草稿、Edit 和上傳只改草稿、Publish 前列出改動（好用度 4）
  - Workspace 車架寫品牌 · 系列，缺 geometry 的尺寸會提醒（好用度 5、10）
  - 車架面板 ⋯ 加 Duplicate to 下一年，預設 Hidden（好用度 6）
  - 車架清單顯示 Ready 或缺幾項，App visibility 篩選加 Ready／Not ready（好用度 8）

## 2026-12-18

### Commits

- 12/17 review：Candace 1、好用度優先 7 項與一般 7 項
  - Candace 1：還沒設定 email 時，鈴鐺下方提醒，可直接打開設定
  - 品牌和系列改成從清單選，ID 自動產生
  - Hidden 車架的重大問題算成警告；App 顯示前還缺資料時先確認
  - 車架面板加「Ready for the App」清單，放在圖片和基本資料下面
  - Workspace 第 3 步寫出缺什麼並連到 Bike Catalog
  - 尺寸表數字檢查範圍、重疊提醒，發布前列出改了什麼
  - Catalog Sync、坐墊、踏板的問題點了直接打開那一筆
  - 新增車架的 toast 先帶 Geometry；群組勾選先問、可 Undo
  - 尺寸不符清單用紅黃點、車名可點；Edit size range 有 toast
  - 鈴鐺列出修好的問題，#audit/、#saddles/、#pedals/ 網址可直接打開
  - Body Dimension 表頭加上 Workspace 名稱
  - 規則寫進 design-system/rules.md

## 2026-12-16

### Commits

- 統一 Toast 樣式、標示還沒指派的車架，從 Audit Center 直接帶到出問題的那一格
  - 全站：Toast 改成 Service Management 樣式，放在頁首下方中間；完成是白底綠勾，被擋下或要處理是黃底警告；結尾一律有句號，英文介面不再出現中文
  - Equipment：新增車架、指派尺寸表後，Toast 接下一步的連結（Assign a size chart、Test in Workspace）；新增的車架沿用上層的指派
  - Equipment Frames：Size chart、Algorithm 還沒指派的車架，下拉框用 warning 樣式，詳細面板加黃色標籤寫缺什麼；選單裡 Not assigned 排第一個
  - Equipment Edit frame：Geometry 數字框不再切掉最後一位，數字更長時欄位自動變寬
  - Audit Center：點車架的 Geometry 問題直接開 Edit frame，捲到那一格並標出來；導覽換到 Equipment，存檔後可以回 Audit Center
  - 修正：用網址或上一頁切換頁面時，右上角的通知鈴鐺不見
- 統一提示列、空狀態和文案，修正重新整理後設定跑掉
  - 新增的車架、踏板、坐墊存成 Hidden，重新整理後不會變成 Visible
  - Algorithm 改成 Not assigned 後，重新整理不會跳回 Standard Setup
  - Audit 示範問題和車架資料對上，掃描只回報真正空白的格子
  - 提示列全站同一個形狀，只用灰、黃、紅區分，動作接在句子後面
  - 搜尋或篩選沒有結果時，各清單同一個樣子，都有 Clear filters
  - 文案：Size Charts、Body Dimension、All statuses、Frame 標籤、句號規則寫進 rules.md
- 加上三個防呆：Geometry 數字檢查、尺寸表空檔提醒、一次改很多台先確認
  - Geometry 數字超出合理範圍標紅，不能存；Stack、Reach 等比前一個尺寸小時標黃，可以存
  - 尺寸表沒有涵蓋到的身高或 Inseam，寫在表格下方和發布視窗
  - 在年份、品牌、車種、分類換 Size chart 或 Algorithm 前，先說明影響幾台，完成後可以 Undo
  - 規則寫進 rules.md；Geometry 的合理範圍是先估的，待 DCF 確認
- 修正 Size Charts 載入骨架跑版，並全站檢查骨架
  - 收起來的清單（例如尺寸不符的車架清單）不再畫灰塊，不會蓋到表頭和表格
  - 載入時藏起 Audit 的嚴重度圓點、尺寸標籤，以及 Algorithms 的標籤、按鈕和選取列底色
  - Workspace 的輸入框連同單位合成一塊；尺寸表空檔提醒也有骨架
  - 快速連續換分頁時，骨架不會提早消失
- 會議 review 項目與 Design system 收斂成一份
  - 會議：Equipment 改名 Bike Catalog，指派只在 Frames 清單做，導覽重新排序，有 Critical 時每頁顯示紅色提示
  - Audit Center：每次存檔自動重新檢查，解決的問題自動離開清單；Geometry 缺值合併成一列，欄寬固定
  - 側邊面板：資料改成標籤加值的清單，⋯ 沒有框線，Bike Geometry 標題加缺值標籤
  - 文案：英文句子拆開不用分號，統一用 frame
  - Design system：token 只在 design-system/tokens.css 定義，6 個主網站 CSS 併成一個 style.css，舊別名和 --fs-* 刪掉
  - 新增 design-system/project：tokens.json 和 19 個元件的說明與預覽頁；新增 tools/check-design-system.py
  - 照規範修正：輸入框和下拉的字統一 13px／500，Geometry 格子圓角 8px，必填星號字重 600，視窗按鈕 36px
  - 版本清單照版本號由新到舊，Published 不固定排第一

## 2026-12-15

### Commits

- Equipment 刪除、重複名稱檢查、Bike Geometry 欄位與 demo 數值，全站刪除視窗一致
  - Frames／Pedals／Saddles／Categories 預覽面板加紅字 Delete 與確認視窗。刪車架一併移除 Geometry、Size chart 與 Algorithm 指派；刪有車架的分類時必選要移到哪個分類，車架保留原本指派。
  - 全站刪除視窗統一：標題「Delete <name>?」、說明以 This cannot be undone. 結尾、紅色 Delete、toast「<name> deleted」，英文介面不再出現中文。
  - 重複檢查：車架為品牌＋名稱＋年份；Pedals、Saddles 為品牌＋型號（不分年份）。
  - Bike Geometry 改用 PM Excel 的 21 個欄位，依車型（公路、Gravel、TT、MTB、平把）放入合理 demo 數值；空格顯示 N/A，移除表格上方說明。
  - 篩選結果「N frames match · Clear」移到工具列篩選器右側；預覽面板連結換行時左側對齊；下拉選單顯示在視窗上方。
  - 修正尺寸 Reset 被隱藏、API 發布視窗按鈕文字；雙語名稱在英文介面只顯示英文。
- 依主管 review 調整 25 項：版本狀態、Equipment 清單與面板、Workspace 結果、全站骨架與欄位錯誤
  - 版本狀態：API 的 Active 改名 Testing（黃色），Draft 上的按鈕是 Start testing；發布新版後舊的 Published 變成 Suspended。Rules Library 維持 Draft → Published → Suspended。草稿顯示發布後的版本號與影響的車架數。
  - Equipment 清單：App visibility 只留表頭篩選；開面板時欄位都保留，窄寬度時 Size chart、Algorithm 左右捲動，篩選列維持一行，Add 保留文字。
  - Equipment 面板：標題列為 Edit 與 ⋯（Delete 收在選單）；Geometry 表頭固定、滑過十字高亮、欄位順序固定，編輯表單可用中英文或程式名稱搜尋欄位。
  - 指派頁：顯示 From Road、Custom 與 Reset to Road；跳到其他頁一律用文字連結加箭頭。
  - Fitting Workspace：建議尺寸改成同寬小卡；未計算前三個步驟各只有一個空白狀態；結果過期時只有結果變淡，提示條貼齊頁首。
  - 全站：新增 skeleton.js 骨架 loading；欄位錯誤統一為白底紅框、13px 紅字，非數字寫 Numbers only.。
  - 修正：搜尋清單後再按 Edit 時 Geometry 變空白；Equipment 深色提示不出現；手機寬度看不到車架名稱。
- 移除 Equipment 的 Export，並完成 review「可延後」10 項
  - Equipment：Frames、Pedals、Saddles、Categories 的篩選列拿掉 Export，只留新增按鈕。
  - Equipment：Hidden 的項目車名變灰、縮圖變淡；篩選列和預覽面板捲動後停在同一條線；分類清單和預覽用同一個圖示，Road 換成公路車；Add frame 沒勾尺寸時顯示虛線框提示，Bike type 加星號。
  - Audit Center：分頁和 Scan now 那一列改 60px。
  - Rules Library：Body Dimension 滑過改淺灰十字加藍框；Sizing Charts 欄寬平均，1280 以上不用左右捲，手機不再撐寬整頁。
  - Fitting Workspace：Select frame 照年份分組，沒有尺寸表的車架加灰色標籤，第 2 步說明原因並連到 Size Chart Assignment；Gender 跟輸入框同高同寬。
  - 修正：按 Calculate 之前改 Shared input 不再自動計算，也不會出現過期提示；換成沒有尺寸表的車架重算後，第 2 步不再留著上一台的建議尺寸。
  - 全站：五頁大標題的位置和字距一致。
- 修正 Workspace 第 2 步沒有結果、Frames 骨架跑版、側邊面板按鈕與高度
  - Workspace：發布新版尺寸表時，上層（年份、品牌、Bicycle、分類）的指派一起換到新版，不再把 Suspended 的舊版寫回車架；已經指到舊版的資料載入時自動修正
  - Workspace：沒有可用的尺寸表時，第 2 步顯示「This frame has no size chart.」和指派連結
  - Equipment Frames：骨架 loading 跟著下拉選單的位置重新量，上層幾列不再擠到左邊；車架名稱下面的小字合成一條
  - Equipment 側邊面板：Edit、Add field、Cancel、Save 和返回鍵統一成 36 高，跟全站一樣
  - Equipment 側邊面板：手機和平板撐滿整個螢幕

## 2026-12-14

### Commits

- 依 12/14 review 修正 Equipment、Rules Library、Fitting Workspace 與 API
  - Equipment：必填檢查、Save 不停用、名稱不可重複、圖片 Replace／Remove、
  - Bicycle／E-bike 兩段式按鈕、Bike Geometry 改成欄位 × 尺寸表格、
  - Size chart／Algorithm 表頭篩選與等寬下拉、分類插圖、窄版「● 2」可見數。
  - Rules Library：十字高亮、卡片等高、發布確認按鈕「Publish v1.1」、
  - Publish 不停用並標出錯誤、Toast 3 秒、點名稱開 Published 版本、
  - 草稿影響說明、唯讀表移除空欄、截字 tooltip、固定 Algorithm ID。
  - Fitting Workspace：Calculate 移到右下、自訂下拉、空狀態、來源標籤、
  - Gender 兩段式按鈕、輸入變更提示條、尺寸 Reset、單位與大小寫。
  - API：版本由新到舊、Response Schema 改 Built-in／Custom 並加範例欄位。
  - 其他：英文介面編輯雙語名稱不再刪掉中文、字級改用變數、
  - 移除不用的舊程式碼，規則寫進 design-system 文件。
- 分頁底線全站改品牌藍、Gender 改必填、Gender 按鈕間距
  - Decision 2：頂部導覽、Equipment、Rules Library、Algorithms、API 的選中分頁一律深色字加品牌藍底線，與 Audit Center 一致；README 補上規則。
  - Workspace 4：API Request Schema 的 gender 改為 Required（male / female），移除中性換算與 neutral fallback；沒有 Not specified。已存的 API 設定自動更新一次。
  - Workspace 的 Gender 兩段式按鈕移除上方間距，與 Height 輸入框對齊。
- Categories 改成清單、清單縮圖留白、Equipment 頁不再多出捲軸
  - Categories（review Candace 8）：卡片改成和 Pedals、Saddles 同一套清單與篩選列，縮圖 84×52，沒有照片時顯示分類圖示；點列開預覽面板，面板加「View N frames」，打開 Frames 並選好分類篩選。移除上一版的四張卡片插圖。
  - Frames、Pedals、Saddles、Categories 清單縮圖：圖片原本超出 84×52 框、貼邊，現在完整放進框內並留 4／8px。
  - Equipment 頁面外框扣掉頂部導覽 56px，內容少的頁面不再出現捲軸。
  - README 補上分類清單規則。
- Pedals、Saddles 移除照片，修正快速切換頁面時的錯誤
  - 依 PM 回饋（後台沒有圖片資料）：Pedals、Saddles 清單移除縮圖欄，預覽面板移除照片，新增／編輯表單移除 Image 欄位。Frames、Categories 不受影響。
  - 從 Frames 快速切到其他頁時，主控台不再出現 clientWidth 讀到 null 的錯誤。
  - README 補上踏板、坐墊沒有照片的規則。
- Audit Center、Equipment 以 dcf/ 為準，刪除舊頁面程式
  - Decision 3：Audit Center 與 Equipment 各頁只由 dcf/ 顯示。刪除主站自己的舊版：車架／踏板／坐墊／分類清單、車架詳細與 Geometry 編輯、Visibility、兩個 Assignment 頁、舊 Audit Center（問題清單、掃描設定、橫幅），以及沒有載入的 audit-v40.js／audit-v40.css。app.js 只保留這些頁面的路由（dcfRoutes）。
  - README 寫明 dcf/ 是唯一來源，以及主管更新 DCF 後的同步與檢查方式。
  - 舊版標籤維持 Suspended，寫進 design-system/rules.md。

## 2026-12-11

### Commits

- 指派頁改為 Frames 樣式清單，統一置頂表頭、提示訊息與分類卡片
  - Size Chart / Algorithm Assignment 改成與 Frames 相同的樹狀清單：搜尋、Year / Category / Status 篩選、父層 radio 指派與 Use parent
  - 欄位依 Size charts 清單順序排列，等寬且不截字；Frame 欄固定可左右捲動，捲動時加陰影
  - 搜尋列與表頭捲動時固定在導覽列下方 24px（含 Frames 頁），表格右下角圓角修正
  - 全站狀態提示統一為底部藍色膠囊，移除 Showing N of N
  - Categories：卡片圖片區固定 16:9、選取時加藍色外框，新增灰階預設車圖

## 2026-12-10

### Commits

- Output 改用 Nullable、API 欄位調整、全站英文模式補翻譯
  - Add output／Edit definition：Data type 只留 string、number、enum、boolean；Output responsibility 改為 Allow nullable toggle，移除 Applicable condition；公式支援 null
  - Add output 版面：Data type 與 Allow nullable 移到 Start from 上方
  - API 欄位對話框：Data type 在前、Parent 只列 object 欄位並顯示名稱；移除 Unit、Applies when、Source / composition rule
  - Response Schema：Return rule 改為 Allow nullable（true／false），移除 Source / composition rule 欄；Internal API 欄位顯示 (i) 提示，手動欄位顯示 Edit
  - 欄位刪除放在 Edit API Field 對話框左下角；Published 版本不能改名、編輯或刪除欄位
  - 子欄位轉角圖示垂直置中、操作欄靠右、Description 靠左
  - 英文模式：對話框輸入框的中文資料顯示為英文（未修改則存回原值），並整句補齊約一百筆只翻一半的文字
- Algorithms 改為單一 Published／Draft、版本號從 v1.0 起、API 細節調整
  - Algorithms：每個最多一個 Published 和一個 Draft；Draft 沒有版本號，發布時才給下一個號碼，被取代的 Published 變成 Suspended（唯讀），車架自動改用新版本
  - Draft 改名只影響草稿，發布後才上線；已有草稿時顯示 Edit draft，沒有時才能 Duplicate
  - Blank algorithm 建立完全空白的版本；所有新版本從 v1.0 開始
  - API：Published 版本不能改名、編輯或刪除欄位；欄位刪除移到 Edit API Field 對話框左下角；Description 靠左
  - API 四個 tab 拿掉與 tab 重複的卡片標題，只留說明文字
  - 置中對話框 header 上下 padding 16px；⋯ 選單與頭像選單項目統一為 14px／500
- Sizing Charts 改為與 Algorithms 相同的版本規則
  - 每份尺寸表最多一個 Published 和一個 Draft；Draft 沒有版本號，發布時才給下一個號碼
  - 被取代的 Published 變成 Suspended（唯讀），使用中的車架自動改用新版本
  - 已有草稿時顯示 Edit draft，沒有時才能 Duplicate；Draft 改名只影響草稿，發布後才上線
  - 舊資料自動整理：多餘的 Published、比 Published 舊或多出來的 Draft 轉為 Suspended
- Equipment 頁面調整：篩選列、預覽面板、父層指派與表單
  - 篩選列順序改為搜尋 → 年份 → 分類 → 顯示狀態，顯示狀態改為下拉篩選（Frames / Pedals / Saddles）
  - Frames 清單：Size chart 與 Algorithm 欄位改為可直接切換的選單；父層（年份 / 品牌 / 車種 / 分類）也可指派，往下套用，車架自訂優先
  - Bike Geometry 移入新增 / 編輯車架表單，面板改為唯讀；預設 demo geometry；Bike type 選單取代 E-bike 勾選
  - 編輯面板的 Save 只在有變更時可按（Frames / Pedals / Saddles / Categories）
  - Pedals / Saddles / Categories 點擊改為先開預覽，再進編輯；新增 Image 欄位，圖片全站改為非必填
  - 新預設腳踏車圖、側邊面板捲動位置、多處間距與樣式修正
- Frames 欄位在側邊面板開關後自動重新對齊
  - 清單寬度改變時（右側面板打開 / 關閉）重新計算 Size chart、Algorithm 欄位與父層選單的位置。

## 2026-12-09

### Commits

- Algorithm 編輯器與試算版面、Rules 版本規則、全站右上角 ⋯ 選單與樣式統一
  - Algorithm 編輯器：輸出清單與參數面板沿用全站元件，錯誤改為欄位提示，公式區與面板符合螢幕高，插入參數面板加關閉與搜尋
  - Simulation：左欄位右結果的兩欄版面，結果合併為一張清單，完成改 toast，錯誤長字串在框內換行
  - Rules 版本：只有 Draft 與 Published，每個 Algorithm／尺寸表只有一個 Published 且唯讀不可刪，發布新版取代舊版並把車架換過去，版號從 v1.0 起算
  - 有錯誤時 Publish 變灰；發布確認文字改為「vX will replace vY as published version…」
  - 全站右上角：Edit 與 Delete 收進 ⋯ 選單，API 新增 Edit
  - 尺寸表的尺寸不符改為標題列的標籤，點 info 才展開車架清單
  - 全站樣式：按鈕與輸入框 36px、標籤 27px、分頁 44px 且不可捲動、表頭 600、版本標題 20px
  - 移除對話框裡不必要的說明小字與 Assignment 頁重複的提示框；Parameter Dictionary 全英文化；兩個 Assignment 頁用詞一致
- Output 對話框改版、Rules 清單標題對齊、API 欄位支援 Parent 巢狀結構
  - Add Frame Configuration／Add output：Start from 改為 radio，選 Blank 時隱藏來源欄位；Add output 名稱與識別碼移到最上方
  - Output：Unit 改為 Data type（string、number、enum、array、object、boolean、mixed），與 Output responsibility 並排；Applicable condition 改為 textarea
  - Rules 與 API 左側清單、Outputs 標題列與下方項目對齊
  - API 欄位：新增 Parent（Top level 或 object／array 欄位），表格子欄位縮排，JSON Preview 依路徑產生巢狀結構，上層改名時子欄位跟著改
- API 欄位移除 Unit，Parent 與 Data type 並排
  - Add／Edit API Field 移除 Unit 欄位，Parent 與 Data type 改為同一列
  - Request 與 Response Schema 表格的資料型別欄不再顯示單位

## 2026-12-08

### Commits

- API 狀態與 Response Schema 來源、Fitting Workspace 自動重算、Body Dimension 上傳 CSV、頁首通知與個人選單
  - API：Active／Published 邏輯對調，New version 改為 Duplicate（一律建立 Draft），移除 Test；API 改為標題下的 tab，左側欄只列版本
  - API Response Schema：欄位區分 API 回傳（唯讀）與 Manual（可編輯），新增欄位一律為 Manual
  - Edit API Field：欄位與表格一致，新增 Unit、mixed 型別，Description 改 textarea，Requirement 改 radio
  - Fitting Workspace：一次 Calculate 跑完三步、改數值自動重算並提示、版面與防呆調整，移除示範資料文案
  - Rules Library：頁首與 tab 對齊 API；Body Dimension 改為 Region／Gender 篩選，可下載範本、上傳 CSV 並在頁面編輯
  - 頁首：audit banner 改為通知鈴鐺，語言移入頭像選單；全站 tab 隱藏捲軸

## 2026-12-07

### Commits

- 整合主管的 Audit Center、Equipment 頁並全站套用 DCF 設計系統
  - 加入主管的 Audit Center 與 Equipment（Frame、Pedal、Saddle 等）頁面，在 shadow DOM 中執行，稽核橫幅統一用主管的資料
  - 全站套用 design-system/ 的 token：Manrope 字體、品牌藍、字級與字重、圓角、底線分頁
  - 按鈕和 Audit Center 一致：高 36、圖示間距 6；欄位高 36
  - Fitting Test：數值變更後才顯示提示並附 Recalculate；每個步驟可選 API 的 Active / Published 版本；修正 Frame Configuration 示意圖標籤
  - API：版本號改為 v1.0、v1.1…；Active 也能測試與 New version；New version 改次要按鈕、Delete 改紅色；Frame Configuration 拿掉 Input Mapping、Input Mode 改分頁、Execution 與其他 API 一致
  - 剩下不在 token 內的顏色、圓角、字重、全大寫和 title 提示都改成設計系統的值
- Rules Library、Fitting Test、API 頁面底色和 Equipment 一致
  - 頁面上方 244px 由白色淡到淺藍色，從 header 下方開始，和 Equipment 相同
- API 頁英文介面補上錯誤訊息翻譯，分頁樣式和 Equipment 一致
  - API：Add API、欄位編輯的錯誤訊息和新增後的 Toast，英文介面不再出現中文
  - 分頁改成 Equipment（主管版）的樣式：14/600、選中黑色 2px 底線
- Rules Library 設計一致性：Sizing Charts、Algorithms 版型對齊 API 頁，Fitting Test 改名 Fitting Workspace
  - 標籤、編號、清單數量、圓角和顏色改用設計系統 token；演算法內頁分頁改成底線樣式
  - Sizing Charts、Algorithms 改成 API 頁版型：300px 側欄、獨立 hero 卡、分頁在卡片外、唯讀提示放進內容卡
  - 側欄只留名稱和狀態，名稱超過一行顯示刪節號；hero 標題後接版本框和狀態標籤，寫法和 API 一致
  - Add algorithm 移到頁面右上角，拿掉 hero 圖示和重複的說明文字
  - 側欄釘住時避開全站 header（API 頁一起修正）
  - Algorithms 頁英文介面不再出現中文：對話框、版本紀錄、試算、錯誤訊息和日期
  - 全站 nav 的 Fitting Test 改名 Fitting Workspace，API 頁標題改成 API，和 nav 一致

## 2026-12-02

### Commits

- 移除對照頁沒有用到的截圖與座標檔
  - orig-ws-nochart.jpg、orig-meta.json、new-meta.json

### API Management（API Contract）

- 每支 API 標題右側新增「Test in Fitting Tools · step N →」，跳到 Fitting Tools 對應步驟並短暫標示該區塊。
- 左側「API Catalog」改為「API flow」：三支 API 編號 1 → 2 → 3，中間標出傳遞欄位（`bodyDimensions`、`recommendedSizes[].size` → `size`），並註明步驟 3 也接收步驟 1 的 `bodyDimensions`；欄位在任一份合約找不到時標籤變黃色。新增的其他 API 列在「Other APIs」。
- 移除藍色「Request → … → Response」提示條；右側標題精簡為名稱 + 一行（POST、endpoint、Active、v1），說明只留在左側卡片。
- 三支 API 統一為 Request Schema / Execution / Response Schema / JSON Preview 四個分頁；Frame Configuration 的 Algorithm Requirements 與 Input Mapping 併入 Execution。切換 API 時停留在同一分頁。
- 英文模式不再顯示中文：新增約 63 句完整英文翻譯（表頭、欄位、說明、Execution 內容、Add API / Add field / Edit field 對話框）。只翻譯、不改合約內容。

### Fitting Tools（Fitting Workspace）

- 每個步驟的 `POST /v1/…` 按鈕會打開 API Contract 並選好對應的 API（原本一律打開第一支）。
- 移除步驟標題前的「STEP N」小標籤。
- 計算完成提示改為說明完成哪一步與結果，例如「Step 2 done · suggested M, carried into step 3」、「Step 3 ran on the default size M · run step 2 for a suggested size」。
- Step 2 卡片標頭不再重複步驟名稱；Step 1 覆寫提示改短；Step 3 演算法卡說明改為「Pick another published algorithm to test it here…」；「Executed · …」區塊併入執行鏈。
- Step 3 未使用 Step 2 建議尺寸時，進度條顯示黃色「default size」且不計入完成數。
- Frame size 選單移到「Calculate」按鈕旁，尺寸來源改為按鈕下方的提示。
- 車架選單分為「Ready」與「Size chart not assigned · step 2 unavailable」兩組；選到沒有 Size Chart 的車架時顯示提醒。
- 頁面上所有下拉選單改用同一個箭頭 icon，垂直置中（只限此頁）。
- Step 3：Published 標籤移進演算法選單並垂直置中，隱藏重複的版本號與「Frame default」；Calculate 按鈕與輸入模式分頁同一列。
- Step 3 的測試演算法卡與計算結果卡合併為一張卡片。
- Body dimensions / Coordinates 由 radio 改為分頁樣式。
- 移除步驟之間的直線與左側縮排，所有區塊與共用輸入卡片對齊。

## 2026-12-01

### Fitting Tools（Fitting Workspace）與 API Contract 共用

- 頁面外框（只限這兩頁）：稽核警示列移到麵包屑上方，隱藏頁首小標籤，麵包屑去掉底色與分隔線。

### Fitting Tools（Fitting Workspace）

- 英文模式不再夾雜中文：新增約 125 句完整英文翻譯，並修正「尺寸 M 設定」→「Size M setup」。
- 移除藍色「Integration sandbox」提示；「尚未連接正式資料」併入標題下方說明。
- 頁面重新排列為：進度條 → 共用輸入 → Step 1 Body Dimension → Step 2 Suggested Frame Size → Step 3 Frame Configuration；Step 2、3 同時顯示，移除底部「Three API response previews」。Step 2 的最佳尺寸自動帶入 Step 3。
- 「Contract-driven execution」橫幅換成 3 步驟進度條，顯示每支 API 的即時狀態。
- 修正錯誤：切到 Frame Configuration 分頁時拋出 `Cannot set properties of null`，導致計算按鈕沒有反應。

### 其他

- 本機版本與正式網站的差異：移除 Cloudflare challenge script；未指定網址 hash 時開在 `#workspace`。
