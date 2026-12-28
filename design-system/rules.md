# 行為規則

全站五頁的行為：什麼時候出現、按了會怎樣、文字怎麼寫。尺寸、顏色和版面寫在 `README.md`，每個元件的細節在 `project/components/`。要改規則，全站同類的一起改。

## 表格

- 整列可以點，點了打開那個項目（車架、坐墊、踏板）。列裡的按鈕（關閉）只做自己的事。
- 篩選放在它管的那一欄表頭，可以多選，圖示用滑桿。上方的統計數字和表頭篩選是同一個篩選。
- 有篩選時，表格上方一行寫結果數，例如 `5 筆符合篩選`，後面接 `Clear`。
- 「發現時間」可以排序，箭頭在表頭文字後面。
- 分頁（待處理／已關閉）用底線分頁，數字放在膠囊裡。數字是總數，不跟著篩選變。
- 兩個分頁的欄位位置一樣：另一個分頁的資料放成看不見的列，一起算欄寬。
- 表頭選單開在最上層（fixed），表格左右捲動時關閉。
- 不隱藏欄位。窄螢幕時表格在卡片裡左右捲，「項目」欄固定在左邊。

## 狀態與標示

- 問題只有兩種狀態：待處理、已關閉。關閉後不能重新開啟。
- 關閉要確認：
  - 確認框寫編號、名稱和「關閉後無法重新開啟」。
  - 「取消」預設有焦點，Esc 或點外面就取消。
- 新問題：
  - 「項目」欄左邊留白處放 7px 藍色圓點，整列淡藍底（品牌藍 4%）。
  - 點開或關閉那一列，或下一次掃描時拿掉。
  - 圓點有讀屏文字「新問題」。
- 新問題排在待處理的最上面，不論等級。

## 立即掃描

- 按下後：
  - 按鈕顯示轉圈和「掃描中…」，不停用、不用骨架。
  - 「最近掃描」的時間位置先寫「掃描中…」。
- 完成後：
  - 時間更新並閃一下。
  - 新問題加到最上面，閃一次。
  - Toast 寫「掃描完成，新增 N 個問題」。
- 示意資料：每次掃描都會新增 1–2 個問題（原型自己編的）。

## 表單

- 每個欄位下方固定留一行提示：
  - 平常是灰色的限制說明。
  - 出錯時同一行變紅字，下面的內容不會跳動。
- 必填：標籤後 2px 放紅色星號。
- 只能輸入數字的欄位（時間、每隔多久、每月幾日）：打字母時不收，提示行馬上變紅字「只能輸入數字。」。
- 時間用四格數字（HH:MM），打完一格自動跳下一格；可以貼上 `0300`。
- 主要按鈕不停用。按下去才檢查，錯誤顯示在欄位下方，焦點移到第一個錯的欄位。
  - 唯一的例外：在這個視窗裡怎麼填都不可能完成時才停用，並用一句話寫出要先做什麼。目前只有一處：刪除有車架的分類，但沒有其他分類可以移過去。
- 欄位出錯的樣子（全站同一種）：白底、`danger` 紅框、3px 淡紅外框（`--shadow-focus-danger`），下方紅字 13px／500，離欄位 4px。空的寫「Enter a value.」或「This field is required.」，不是數字寫「Numbers only.」。
- 彈窗的標題列和底部按鈕固定，中間內容捲動。Esc 關閉。

## App 顯示（Frame、Pedal、Saddle 清單）

- 勾選框放在每列最左邊，排成一直欄。勾了立刻生效，跳 Toast，不跑骨架。
- 例外：車架還缺 Geometry、尺寸表或演算法時，勾 App 顯示先跳確認「Show <name> in the App?」，寫出缺什麼，按鈕是 `Cancel` 和 `Show in App`（2026-12-18，好用度 5）。
- 表頭全選先跳確認框，只改目前清單上看得到的列。按鈕是 `Cancel` 加 `Show all`／`Hide all`。

## 側邊面板

- 清單的列打開面板，清單不動：縮圖、縮排、欄位位置、捲動位置都不變。Add 保留文字。
- 清單變窄（約 760px 以下，例如 1280 寬開著面板）時欄位都保留：勾選框、縮圖、名稱固定在左邊，Size chart 和 Algorithm 在右邊左右捲動，做法和兩個指派頁一樣。篩選列維持一行，搜尋框先縮短，有篩選時只留「Clear」。手機寬度才收掉縮圖。
- 面板高度不夠 400px 時才捲動頁面。
- 從詳細進編輯：返回、Cancel、Esc、Save 都回到詳細；X 整個關掉。
- **每台車一張卡片**（2026-12-28，客戶回饋第 2 點）：車架的檢視、Edit、Add 都是獨立一頁，不再跟清單並排。
  - 版面：跟其他頁一樣寬，檢視和 Edit 用同一個骨架，切換時只有文字變成輸入框。左邊圖片（360×225），中間基本資料（標籤在上，位置跟欄位一樣。標籤 13/400 `--ink-muted`，內容 14/600 `--ink`），右邊 420：檢視放「Ready for the App」，Edit 放 Bike type 和 Available sizes。下面 Geometry 用滿整個寬度。1280 以下右邊那塊排到下面。
  - 看過檢視再按 Edit，不再出現載入骨架。手機整頁，圖片和資料並排縮小。
  - 標題寫車名和年份，Edit 寫「Edit TCR Advanced SL · 2026」，因為旁邊沒有清單可以看。
  - 沒有 X，左上角返回箭頭回到來的地方：Audit Center 或清單（捲動位置不變）。Esc 和瀏覽器上一頁一樣。有改動沒存會先問。
  - 重新整理留在同一張卡片。在卡片上按導覽列的 Bike Catalog 回到清單。
  - Pedals、Saddles、Categories 還是右邊的面板。
- 車架卡片在圖片和基本資料下面是「Ready for the App」清單：Geometry、Size chart、Algorithm、App visibility 各寫狀態，Geometry 那列點了到 Edit frame 的第一個空格，Size chart、Algorithm 直接在那列用下拉改，App visibility 直接勾（2026-12-28）。前三項都完成，右上角就寫綠色 `Ready`；沒完成寫 `2 to do`。App visibility 是選擇不是待辦，Hidden 不算進去，用空心灰點（2026-12-22，Equipment 3）。
- Add／Edit 面板（Frames、Pedals、Saddles、Categories）有改動時，關面板（X、Cancel、返回箭頭、點背景、Esc）、換車架、換分頁、換頁都先跳「Save changes to <name>?」（新增時是「Save this new frame?」），內文「Your changes will be lost if you leave without saving.」，按鈕 Leave 和藍色 Save，右上角 X 是留下來繼續改。Save 存好再繼續剛剛的動作，必填沒填就留在表單、欄位標紅；Leave 不存直接繼續。沒改動就直接關。重新整理只能用瀏覽器原生提醒。

- 預覽面板（Frames、Pedals、Saddles、Categories）的標題列右邊是 `Edit`、`⋯`、X，沒有分隔線。全站的 `⋯` 都跟 X 一樣：36px、沒有框、灰色圖示、滑過淺灰底（2026-12-16，Candace 1）。紅字 Delete 收在 `⋯` 裡，不直接放在畫面上。Esc 先關選單，再關面板。
- 車架 Geometry 的欄位順序永遠照標準的 21 個欄位（`GEO_STD`），自己加的欄位接在後面，面板和表單一樣。

## 提示

- (i) 說明：深色小提示，滑過或鍵盤焦點時出現，只放一兩句。
- 文字被「…」截斷時，滑過顯示全文（全站自動）。不用 `title` 屬性。

## Rules Library、Fitting Workspace、API（2026-12-14 review 後加入）

這幾條來自 12/14 主管 review 的「建議寫進 DESIGN.md 的規則」，網站已照做。

- **下拉選單**：全站用同一個自訂下拉（`dcf/ui-select.js`），不用瀏覽器原生選單。選項超過 8 個才有搜尋框，搜尋框文字跟介面語言（Search／搜尋）。
- **兩個選項、有預設值**：用兩段式按鈕（`.seg39`），不用下拉。例如 Male／Female、Bicycle／E-bike。放在表單裡時跟輸入框一樣高（36px）、一樣寬；放在篩選列（Body Dimension）維持 45px。
- **必填檢查**：主要按鈕不停用。按下去時所有漏填欄位一起變紅，欄位下方寫原因，跳一個 Toast，捲到第一個漏填處。不用瀏覽器原生的提示框。
- **名稱不可重複**：同一層的名稱不分大小寫和前後空白，比對英文部分。重複時欄位下方紅字「This name is already used.」。
- **編輯雙語名稱**：像「Gravel 礫石車」這種中英並列的值，在英文介面的編輯框裡也整串顯示，不只顯示英文，避免存檔時把中文刪掉。
- **Toast**（2026-12-16，照 Service Management）：全站共用 `toast.js`、`toast.css`。放在畫面上方中間，頁首下面 12px，圓角 12、14px／500。完成是白底灰框加綠色勾勾；被擋下或需要處理是黃底黃框加警告圖示。約 4 秒，有連結 8 秒，滑鼠移上去會暫停。一次只有一個，新的取代舊的。只寫結果，結尾一律有句號（程式自動補），例如「Road Standard v1.1 published.」。每個完成的動作都有自己的 Toast。
- **Toast 接下一步**（2026-12-16，Candace 1）：還有下一步要做時，句子後面接一個藍色文字連結，例如「Test Frame added. Assign a size chart」「Road Standard assigned to Test Frame. Test in Workspace」。有連結的停 8 秒，滑過不會消失。一個 Toast 最多一個連結。
- **還沒指派的車架**：Frames 清單的 Size chart、Algorithm 下拉一樣寫「Not assigned」，框用 warning 樣式：跟欄位出錯同一種（白底、有色框、3px 淡色外框），顏色換成 `--warn`。打開或聚焦時是一般的藍框。年份、品牌、分類那幾層維持一般灰框。車架詳細面板在尺寸下面用黃色標籤寫缺什麼：「Size chart not assigned」「Algorithm not assigned」，指派後就消失。
- **Geometry 數字檢查**（2026-12-16，好用度 3）：離開那一格時檢查，原因寫在那一列正下方。超出合理範圍標紅，不能存，例如「XS: enter a value from 60 to 90°.」。Stack、Reach、Seat Tube Length、Crank Length、Stem Length 比前一個尺寸小時標黃，可以存，例如「M is smaller than S.」。每個欄位的範圍寫在 `dcf-bridge.js` 的 `GEO_LIM`，是先估的寬鬆值，待 DCF 確認。
- **尺寸表空檔**（2026-12-16，好用度 3）：沒有尺寸涵蓋的身高或 Inseam，用黃色提示列寫在表格下方和發布視窗，例如「No size covers a height of 171–174 cm.」。範圍重疊是正常的，不提醒。
- **一次改很多台**（2026-12-16，好用度 3）：在年份、品牌、Bicycle／E-bike、分類那幾層換 Size chart 或 Algorithm 時，先問「Assign Road Standard to 13 frames in 2026?」，寫出幾台目前用別的、幾台有自己的不會變。按 Assign 後的 Toast 附「Undo」。
- **上層的指派套到底下所有車架**（2026-12-16 決定，維持原本的做法）：年份、品牌、Bicycle／E-bike、分類四層都能選任何一份尺寸表或演算法，不限車種。底下沒有自己設定的車架都會套用，包含 Mountain 和 E-bike。套用前的確認視窗會寫出影響幾台。
- **新增的車架跟著上層**：年份、品牌、Bicycle、分類已經有指派時，新車架存檔就套用。
- **確認框按鈕**：寫動作本身和對象，例如 `Publish v1.1`，不寫 `Confirm`。
- **版本清單**：照版本號由新到舊排，Published 不固定排第一。Draft 顯示發布後會用的號碼，所以在最上面。Size Charts、Algorithms、API 一樣。點名稱直接打開它的 Published 版本（沒有就打開最新的），並展開版本清單。
- **版本狀態**（2026-12-15 決定 1）：Rules Library 是 Draft → Published → Suspended，沒有 Testing。API 多一個測試階段：Draft → Testing → Published → Suspended（原本的 Active 改名 `Testing`，Draft 上的按鈕是 `Start testing`）。Testing 可以改、可以在 Fitting Workspace 測，標籤用黃色（跟 `.pill.amber` 同色）。Workspace 的版本選單用一樣的狀態名稱，Published 排第一個、預設選它，不另外取新名稱。
- **被取代的版本**：Rules Library 和 API 一樣，發布新版後舊的 Published 變成 `Suspended`：灰色標籤、唯讀，只能 Duplicate。標籤名稱維持 `Suspended`，不改成 review 建議的 `Replaced`（2026-12-14 決定）。
- **指派跟著新版走**：發布新版尺寸表時，車架和上層（年份、品牌、Bicycle、分類）的指派一起換到新版，不會留在 Suspended 的舊版。
- **草稿版本號**：草稿一建立就顯示發布後會用的號碼，清單和標題都寫「v1.1」加 Draft 標籤，Rules Library 和 API 一樣。
- **草稿的影響說明**（Size Charts 和 Algorithms 都有）：草稿寫「Replaces v1.0 on 5 frames when published」，相容性用這幾台車架檢查。沒有車架在用的草稿寫「Not used by any frame yet」，不顯示綠色「相容」。
- **一個畫面一個主按鈕**：提示條裡的動作用文字按鈕（`.stale-link`：跟提示條同色、粗體、底線），不用藍色實心按鈕。
- **篩選只放一個地方**：表頭能篩的欄位（App visibility、Size chart、Algorithm），上方篩選列不再放一次。
- **指派的來源**：跟著上層的車架寫「From Road」；自己設定的車架在名稱後面加灰色 `Custom` 標籤，並有「Reset to Road」。不寫「Use parent」。
- **長表格**：捲動時表頭固定。車架面板的 Geometry 表和 Rules Library 的 Body Dimension 表滑過時，同列同欄 `#F4F6F9`，表頭 `#E9EDF3`，交叉那格 `#E7EEF9` 加品牌藍框和藍字。
- **數字格不切字**（2026-12-16）：Add／Edit frame 的 Geometry 表，欄寬至少放得下「1003.5」，值更長時那一欄跟著變寬，表格左右捲。
- **Geometry 缺值**（2026-12-16，好用度 1）：車架面板「Bike Geometry」標題右邊放黃色標籤「2 values missing」，填滿就消失。每次存檔，Audit Center 會列出空格，等級 Critical：同一個尺寸缺 1 到 3 格，一格一列（「Required geometry field stackMm has no value」）；超過 3 格合成一列（「8 geometry values missing」），點了跳到第一個空格。兩邊的數字要一樣。
- **從 Audit Center 點問題**（2026-12-16）：車架的 Geometry 問題直接開那台車的卡片並進入 Edit，看不到清單，捲到那一格、放游標，Critical 標紅、Warning 標黃，改了值標記就消失。表格沒有那個欄位時，加一列空的。其他車架問題開卡片。導覽換到 Bike Catalog，瀏覽器上一頁回到 Audit Center。存檔後的 Toast 接「Back to Audit Center」。
- **Geometry 還缺幾格**（2026-12-16，好用度 2，Add／Edit frame）：面板底部 Cancel 和 Save 中間寫「2 values missing」（`--warn-text`）加藍色連結「Go to next」，一個尺寸一個尺寸往下跳到空格，放好游標，最後一格之後回到第一格；全部填完就不顯示。表頭沒填完的「20/21」用 `--warn-text` 加底線，點了跳到那個尺寸的第一個空格。不擋存檔。目前表格裡每個欄位都算必填，待 DCF 確認。
- **Geometry 欄位搜尋**（Add／Edit frame）：表格上方的搜尋框，捲動時固定在上面。英文、中文、程式名稱都能找。不藏其他列，捲到第一個符合的列並加淺藍底，顯示「1 of 2」，Enter 下一個、Shift+Enter 上一個、Esc 清掉。中文名稱寫在 `dcf-bridge.js` 的 `GEO_ZH`。
- **建議尺寸**（Workspace 第 2 步）：同寬小卡，最多三張一排。順序是小標、尺寸（28px）、Height、Inseam、短標籤（綠色 In range、黃色 Slightly outside）。第一推薦用淺藍底加細藍框，不用像按鈕的色塊。
- **頁面大標題**：五頁同一個樣式和位置。28px／500、字距一般，距離頁首 24px（770px 以下 20px），說明文字在標題下 8px。
- **只能看的資料**（2026-12-16，Candace 2）：預覽面板用清單，標籤在左（灰）、值在右，例如 Brand、Series、Year、Category、Sizes。不要把品牌和系列用「·」串成一行。元件是 `.eq-info`。
- **頁面內距**（2026-12-16）：內容區 24px 36px 36px。1200px 以下左右 24px，770px 以下 20px 16px 32px。
- **指派在 Frames 清單和車架卡片做**（2026-12-16 會議 1、3）：Bike Catalog（會議 2，原本叫 Equipment，中文「車款目錄」）的分頁是 Frames、Pedals、Saddles、Categories，全部靠左。沒有指派頁，舊連結會轉到 Frames。其他頁的「Assign a size chart」直接打開那一台的 Size chart 下拉。
- **上方導覽順序**（2026-12-24 改，12/22 客戶會議 3）：Audit Center、Bike Catalog、Rules Library、Fitting Workspace。先看問題，再維護資料、改規則，最後才模擬。API 暫時移到頭像選單，在 Language 下面，頁面和網址 `#contract` 不變。名稱要不要改成 Dashboard、Master data 還沒定。
- **有 Critical 時**（會議 8，2026-12-21 Candace 2 改）：導覽的 Audit Center 後面加紅色數字，滑過用黑底提示寫「4 critical issues may affect fitting results.」（中文「4 個重大問題可能影響 Fitting 結果。」）。頁面上方不放紅色 Notice，數字已經說了。Warning、Info 不算。
- **Audit 自動更新**（會議 9、10）：沒有 Close、沒有 AUD 編號、沒有 Open／Closed 分頁和 Action 欄。每次存檔都重新檢查，解決的自動離開清單，問題再出現就自動回來。Toast 寫結果，例如「Changes saved. 1 issue resolved. Fix next issue」。程式在 `dcf-audit.js`。
- **Audit Center 先看要馬上修的**（12/22 客戶會議 1，2026-12-28 改，`dcf-audit.js` 的 `auditPage`）：
  - Critical 獨立一塊：淡紅底、大紅字，寫影響幾台車、最久放了幾天。主要按鈕是 `Fix next issue`，Scan now 是白色按鈕，在標題列右邊。Warning、Info 是旁邊兩張小卡，按了只看那一種。
  - 清單分「Fix now」和「Review when you can」兩段，一台車一列，同一台車的問題排在同一列裡。段落標題後面寫「4 issues on 3 bikes」，大數字算的是問題，列數是車。放最久的在最上面，Warning 排在 Info 前面。日期改成「Open 28 days」，Critical 用紅字。沒有表頭的篩選和排序。
  - 紅色只用在大區塊、列左邊的線、天數，列底不放紅色。
  - 還有 Critical 時，存檔的 toast 接 `Fix next issue`，直接打開下一個。都修完才接 `Back to Audit Center`。
  - 沒有 Critical：紅色區塊變綠，寫「No critical issues」和還剩幾個。
  - 動態每次進頁只播一次：紅色外圈擴散兩下、Critical 一列一列出現、修好後數字往下跳、全部完成時打勾畫一次。系統設定減少動態時不動。
  - 示範資料的日期跟著今天走，最久的 Critical 固定是 28 天。
- **解決的問題不忽然消失**（會議 12）：那一列留在原位，改成綠勾「Resolved」和淡綠底，離開這頁或按 Scan now 後才收進清單最下面的「Resolved today · Show」。掃描發現問題又出現，就變回原本的等級。時間分開寫：「Last full scan: … · Updated 2 min ago」，Updated 只在存檔改變清單時出現。表格欄寬固定，Show／Hide 或篩選時不會跳動。
- **全部清空**（會議 11）：只留一塊綠色「All clear」，寫檢查了什麼、下次什麼時候掃描，下面先列 4 筆今天解決的，可以看全部。今天沒有解決任何問題時，All clear 放大置中。鈴鐺和導覽的數字一起消失。
- **Parameters & functions**（會議 6）：編輯 Draft 時一直顯示在公式右邊，1200px 以下排到下面。
- **Hidden 的資料**（Frames、Pedals、Saddles）：名稱改灰色 `#56657A`、weight 500，縮圖透明度 45%。勾選框和狀態文字不變淡，整列一樣可以點、可以編輯。
- **並排的固定區塊**：捲動後停在同一條線，頁首下方 16px（Frames 篩選列和車架面板都是 72px）。
- **打開面板後的自動捲動**（2026-12-21 Equipment 1）：捲完時分頁列如果一半在頁首下面，就再捲一點讓它全部藏起來（或大半還看得到時全部露出來），頁首下方不會露出一段藍色底線。只在剛打開面板時調整，使用者自己捲不動它。
- **分類圖示**：清單（32px）和預覽面板（64px）用同一個圖示，寫在 `dcf-bridge.js` 的 `CAT_ICON`。
- **要先做別的步驟才會出現的區塊**：放虛線框，寫出要先做什麼，例如「Select available sizes to enter geometry.」。
- **Frame 下拉**（Workspace，標籤寫「Frame」）：照年份分組，新的在上面。「Select a frame」只當提示文字，不放進選項。沒有尺寸表的車架還是可以選，右邊加灰色小標籤 `No size chart`，第 2 步寫「This frame has no size chart」並連到 Size Chart Assignment。
- **流程步驟**：沒算之前，每個步驟整塊只放一個空白狀態，不放空的輸入框。完成的打勾是 24px 淺綠圓（`#E8F3EC`）加綠勾，要比步驟標題安靜。
- **骨架 loading**（`skeleton.js`，全站）：要向後端拿資料才用，只在畫面上切換的不用。
  - 進頁、換分頁 900ms：只有資料是灰塊，標題、分頁、按鈕、篩選列、表頭先出現。
  - 只替畫面上看得到的內容畫灰塊（2026-12-16）：收起來的清單（關著的 `<details>`）不畫。有底色的小東西（狀態圓點、尺寸標籤、選取列的淺藍底）載入時一起藏起來，不露出真的資料。一個輸入框連同單位算一塊。
  - 篩選、排序 450ms：只換表格內容。搜尋等停止打字 0.3 秒後才換。
  - 第一次打開某個車架的面板或 Edit frame、Workspace 按 Calculate、Rules Library 換尺寸表或演算法、API 換版本：資料區。
  - 不用：打開載入過的面板、勾 App visibility、切換輸出項目。接上後端後，150ms 內就回來的也不顯示。
- **全大寫**：不用。標題、小標、表頭都照原本的大小寫（Sentence case）。
- **截斷文字**：滑過顯示深色提示（和 (i) 同一個樣式）。文字沒有被截斷，但版面太窄改用縮寫時（例如「● 2」），用 `data-rf-tip` 放完整文字。
- **空狀態**：標題 14/600，說明 13px 灰字，圖示 44px，比所在區塊的標題小。圖示框圓角 8，上下留白 40px，全站一樣。
- **搜尋或篩選沒有結果**（2026-12-16，好用度 4）：所有清單同一個樣子：放大鏡圖示、「No frames match」（換成該頁的名稱：pedals、saddles、categories、issues）、「Change the search or filters.」、文字連結「Clear filters」。
- **提示列**（2026-12-16，好用度 4）：`.notice` 只有一個樣子，寫在 `toast.css`：圖示 18px、13px／500、圓角 12、內距 12／16、沒有框線。灰色是說明，黃色（`.warning`、`.stale-notice`）是需要注意，紅色（`.wf-alert`、`.bdt-issues`、`.trial-error`）是被擋下，只換底色和文字顏色。要做的事接在同一句後面，用有底線的文字連結，例如「Inputs changed. The results below are from the previous values. Recalculate」。
- **錯誤文字**（2026-12-16，好用度 4）：欄位下方和對話框裡都是 13px／500、`--danger`，沒有底色，結尾有句號。
- **句號**（2026-12-16，文案 5）：Toast、提示列、欄位錯誤、說明句結尾加句號。標題、標籤、按鈕、連結、小標籤（chip）、步驟狀態（例如「2 of 3 steps complete」）不加。
- **名稱固定**（2026-12-16，文案 1、2）：尺寸表只叫 Size chart，不寫 Sizing chart。功能、API、分頁的名稱寫 Body Dimension（單數、大寫）；句子裡指那些尺寸時寫 body dimensions（小寫）。
- **車架在英文介面寫 frame**（2026-12-16）：句子裡不寫 Bike Frame、bike frame。說明句不用分號，拆成兩句。
- **欄位標籤用名詞**（2026-12-16，文案 3、4）：標籤寫「Frame」，動作留給空選項「Select a frame」。篩選的第一個選項用複數：All years、All categories、All statuses。
- **前往其他頁的連結**：一律用文字連結加右箭頭（`.go-link`：深色 13px 粗體、16px 箭頭、沒有框），文字寫出要去哪裡，例如「Edit size charts in Rules Library →」。不用按鈕。
- **單位**：同一種量全站用同一個單位，數字旁邊寫單位，例如「Height 170–180 cm」。
- **Workspace 第一次計算**：按 Calculate 之前，改 Shared input 不會自動計算。
- **Workspace 結果過期**：有結果後再改 Shared input，不會自動重算。步驟上方出現黃色提示條「Inputs changed…」和 Recalculate，貼齊頁首下緣，捲到步驟時標題停在提示條下面。只有結果數值變淡，還能改的欄位（6 個身體尺寸、Frame size）維持原樣。步驟裡的欄位改了則立刻更新該步驟。
- **API Response Schema**：最後一欄寫 `Built-in`（API 帶入，唯讀，附 (i) 說明）或 `Custom`（手動新增，可編輯的版本後面有 Edit）。
- **資料只在一個地方改**：同一筆資料不要有兩個編輯入口。車架的指派在 Bike Catalog：Frames 清單和那台車的卡片，兩邊是同一個下拉（2026-12-28）。

## 2026-12-18 review 後加入

- **品牌和系列**：Add／Edit frame 從現有的清單選，選了自動帶 ID。清單最後是 `New brand`／`New series`，選了才出現名稱欄位，ID 由名稱產生。打的名稱跟現有的一樣（不分大小寫）就改選現有的，不會多一組（好用度 1）。
- **Hidden 車架的問題**：還沒在 App 顯示的車架，它的重大問題算成警告，不算進全站的紅色提示和導覽的紅色數字；打開 App 顯示後變回重大問題（好用度 3）。
- **Workspace 第 3 步算不出來**：直接寫缺什麼（沒有演算法、某個尺寸沒有 Geometry），每一項一個 `.go-link` 連到 Bike Catalog 的那台車，跟第 2 步「This frame has no size chart」同一種樣子（好用度 7）。
- **尺寸表的數字**：Edit size range／Add size 離開欄位就檢查，身高 100 到 230 cm、Inseam 50 到 110 cm，超出變紅、不能存（範圍待 DCF 確認）。兩個尺寸重疊超過 5 cm，表格下方和 Publish 視窗出現黃色提醒。Publish 視窗列出和上一個 Published 版本不同的數字（好用度 10）。
- **Catalog Sync 的問題**：每一列都能點。官網有、清單沒有 → 打開 Add frame 並帶好名稱和年份；官網多了尺寸 → Edit frame 並標出那個尺寸；圖片換了 → Edit frame 並停在圖片（好用度 12）。
- **Email 通知還沒設定**：一進來從鈴鐺下方跳出小框「Email notifications are off」，按鈕 `Set up email` 和 `Don't remind me`，× 只關這一次。鈴鐺選單最上面一直有這一列。存好 email 以後兩個都不再出現。Audit Center 的連結叫「Scan & email settings」（Candace 1）。
  - 開始做事就自己收回鈴鐺（2026-12-21 好用度 1）：捲動頁面、打開面板或對話框時，小框收起來，這次造訪不再跳，鈴鐺選單裡那一列還在。小框不會蓋住面板的 Edit 和 ⋯。
- **新增車架後的下一步**：toast 照缺的順序帶下一步：先 `Add geometry`（打開 Edit frame 停在第一格），有 Geometry 才是 `Assign a size chart`。面板沒有 Geometry 時寫「No geometry yet.」加 `Add geometry →` 連結。
- **一次改很多台的 App 顯示**：年份、品牌、車種那層的勾選框先問「Show 7 frames in the App?」／「Hide 7 frames from the App?」，說幾台還缺資料；做完的 toast 有 `Undo`，回到每台原本的狀態。
- **尺寸不符的清單**：紅點 = App 會推薦這台車沒有的尺寸，黃點 = 這台車有的尺寸永遠不會被推薦；紅的排前面。車名點了到 Bike Catalog 打開那一台。全部對上時標籤是綠色，不列清單。
- **做完了就有 toast**：Edit size range 存好寫「S updated.」，Add size 寫「S added.」。
- **能直接打開某一筆的網址**：`#frames/FR-002`、`#pedals/PD-001`、`#saddles/SD-001` 打開那一台；`#audit/AUD-011` 跟點那一列一樣。問題已經修好時留在 Audit Center，toast 寫「… was already fixed on 日期.」。
- **鈴鐺列出修好的問題**：「Resolved since your last visit」列上次關掉鈴鐺之後修好的問題，最多 5 筆，每筆寫名稱、類別、多久前，點了打開那一台。關掉鈴鐺就不再列。誰修的要等有修改紀錄。
- **坐墊、踏板的問題**：Audit 點了直接打開那一個的面板。
- **Body Dimension 的表頭**：第一行是 Excel 的代碼，第二行灰色小字是 Workspace 用的名稱（例如 Thigh_L. / Femur length）。欄寬照名稱撐開、不切字，放不下表格左右捲。名稱要跟 DCF 確認。
- **Formula 的 AI**（12/21，會議 1）：Formula 框右下角一顆圓形 AI 按鈕（星星圖示），框裡的上箭頭才是送出。
  - 打開先是「Write a new formula」：打字框一打開就有游標，旁邊有麥克風（瀏覽器支援語音時才出現），下面 3 個範例點了填進框裡。底部是 `Explain this formula`。
  - 寫好的公式先給人看，新加的部分標綠色，有 Valid 檢查和「Uses」，按 `Replace formula` 才取代，toast 有 `Undo`。看不懂的要求不寫公式，請對方照範例寫出數值和怎麼改。
  - Explain 用 1、2、3 步驟說明，有疑慮時一行黃色提醒。Published 的版本按 AI 只會說明。
  - 單位檢查不靠 AI，併進 Valid：mm 和 ° 相加減、cos/sin/tan 用到 mm 都直接顯示錯誤。
  - 原型沒有接 AI，是用規則讀懂百分比、加減、四捨五入到、不小於／不大於、乘除。範例句子和說明文字要跟 PM 確認。
  - **等待**（12/21 review Rules 3）：標題換成剛剛那句話，星星輕輕閃，「Writing formula…」約 1 秒後換「Checking units…」，公式的位置放灰色骨架（同骨架 loading 的顏色）。約 1.8 秒後結果淡入。等待時只有 `Stop`，按了回到打字框，那句話還在。從 loading 到結果視窗高度不變。系統設定減少動態時不閃、不淡入。接上 AI 後：等太久寫「This is taking longer than usual.」，失敗寫「Couldn't write the formula. Try again」並留著那句話。
  - **結果可以回去改**（Rules 2）：結果左下角 `Edit request` 回到打字框，原本那句還在。打到一半關掉，字留著，換到別的公式才清掉。`Replace formula` 不停用：公式有錯時按下去，公式框標紅、焦點移到 `Edit request`。
  - **說明時看得到公式**（Rules 1）：Explain 最上面放完整公式（跟 Suggested formula 同樣式），標籤旁寫「Reading formula…」，1、2、3 步驟一條一條出現，位置一開始就留好，視窗不變高。
  - 視窗放在 AI 按鈕上方，上方空間不夠時放下方，不會被面板的捲動區切掉。
- **稽核訊息用欄位名稱**（12/21 demo 檢查）：問題描述寫車架表格上的名稱（`Stack`、`Seat Tube Angle`），不寫程式欄位名（`stackMm`）；車架清單一律叫 Bike Catalog（中文：車款目錄），不再寫 Frame List。存的訊息不變，只改顯示（`dcf-audit.js` 的 `auditText`）。
- **Edit frame 的尺寸標題不離開畫面**（12/21 demo 檢查）：Geometry 表往下捲時，XS／S／M 那一列停在搜尋框下方，跳到缺值時看得出是哪個尺寸（`dcf-bridge.js` 的 `geoHead`）。
- **英文介面不出現中文**：12/21 全站（各頁、預覽面板、編輯表單、對話框、API 四個分頁）掃過一次，沒有中文。
- **12/21 demo 檢查的一致性**：尺寸一律寫 `XS / S / M`（` · ` 只用來分隔不同資訊）。騎士一律叫 Rider（中文：騎士），跟 API 一致。Categories 搜尋框寫「Search category name or ID…」。API 和 Rules Library 左側選中版本的標籤都是白底。Workspace 的結果用短名稱（Stem length、Spacer height），偏差每項一列：數值加狀態標籤（Normal／Out of range）。
- **發布前先試算**（12/21 review 好用度 2、9）：尺寸表和演算法的 Publish 視窗底部按鈕列左邊有 `Test in Workspace →`（只在有車架使用時出現，不佔上方文案的位置），按下去關視窗、挑一台用到它的車架、自動計算，並打開比較。Workspace 第 2、3 步有草稿時，結果下方有 `Compare with Draft v1.1`：同一位騎士用 Published 和 Draft 各算一次並排，有差的列底色標黃加 `Changed`，上方一句寫幾項不同。草稿算不出尺寸寫 `No size fits`（`draft-compare.js`）。
- **演算法發布前看得到改了哪些公式**（12/22 review Rules 2）：Publish 視窗列「Changes from v1.0」，每個改過的輸出上面是舊公式、下面是草稿，新的部分標綠，跟 Formula AI 的結果同樣式。新增、移除的輸出和改過的參數值也會列。沒改寫「No formulas changed from v1.0.」。
- **Body Dimension 也有版本**（好用度 4）：跟尺寸表一樣，看到的是 Published（唯讀），`Duplicate` 建草稿，`Edit` 和 `Upload CSV` 只改草稿，`Publish` 列出改了哪些數值後取代舊版。有草稿時篩選列多一組 Version 切換。每個地區＋性別只有一份草稿。Workspace 和 API 只用 Published。
  - **發布後 Workspace 真的換表**（12/22 review Rules 1）：第 1 步的數字從 Published 的 USA 表讀，寫出用的是哪一份，例如「USA · Male · v1.1」。API 頁的 Execution 和 JSON Preview 也一樣。發布後上一次的結果清掉，手動改過的數字留著。表裡沒有的身高用最接近的一列，並寫出來。Asia 的發布視窗不寫會切換，因為 API 沒有地區欄位（`body-upload.js` 的 `bdtLookup`）。
  - 欄位對應要跟 DCF 確認：Leg length 用 Inseam、Torso length 用 Back A＋B＋C、Arm length 用 Upper arm＋Forearm。表裡沒有肩寬，還是用身高估。
- **複製到下一年**（好用度 6）：車架面板 ⋯ 選單有 `Duplicate to 2027`：複製 Geometry 和尺寸，年份 +1、預設 Hidden，不複製尺寸表和演算法的指派。同名同年已存在時不重複建立。複製完清單和數字馬上更新，展開那一年、選到新車那一列；原本的搜尋或篩選會擋住新車時就清掉（12/22 review Equipment 1）。
- **Audit 的車名加年份**（12/22 review Equipment 2）：一律寫 `TCR Advanced SL · 2027`，鈴鐺的「Resolved since your last visit」也一樣；email 接上後照同樣寫法。問題跟著車架 ID 走，同名不同年份時，點下去開的是那一年的車（`dcf-audit.js` 的 `auditObject`）。
- **清單看得出能不能上架**（好用度 8）：車架清單的 Visible／Hidden 後面寫 `Ready` 或 `N to do`，跟面板同一個算法、同一個說法。空間不夠時先截尺寸，編號留完整（12/22 review Equipment 3）。App visibility 篩選多 Ready／Not ready 兩個選項，有數量。
- **Workspace 車架提醒**（好用度 5、10）：車架名稱寫 `品牌 · 系列`。選到有 Critical geometry 缺值的車架時，只出現一則提醒：一個尺寸寫「2 geometry values are missing for size XS.」，多個尺寸合併寫「17 geometry values are missing: 16 in XS, 1 in L.」。

## 交付前的檢查

- 跑 `audit-states.cjs`：16 個狀態 × 5 個寬度（1440、1201、1200、771、380）。
  - Audit Center 9 個：待處理、已關閉、掃描後、等級選單、關閉確認、設定（每日、每週、自訂週期、錯誤）
  - Frame List 7 個：清單、App 顯示選單、全選確認、詳細面板、編輯面板、新增面板、離開確認（2026-12-04 加）
- 規格表在 `design-system/spec-check.json`：
  - 45 條元件尺寸
  - 2 條「主按鈕不停用」
  - 20 條拿掉的文案
- 新做一個彈窗、選單或「勾了才出現」的區塊時，同一次改動在 `audit-states.json` 加一個狀態。
- 新元件第一次寫下尺寸時，同時在 `spec-check.json` 加一條規則。

## 拿掉的東西（畫面上又出現就是錯）

- Create frame／建立車架
- Reopen／重新開啟
- Not in Frame List
- View difference
- Mark as resolved／已處理
- 每列的「N 個問題」
- Edit settings／編輯設定（改叫 Scan & email settings／掃描與 Email 設定，2026-12-18）
- 「No new issues」
- 標籤裡的「(comma separated)」
- Frame List 的統計卡片（Total frames、Available size combinations）
- 「NEW RECORD」小標
- 可用尺寸的「以逗號分隔」文字欄位（改成勾選框）
- Equipment 的 Export／匯出（2026-12-15）
