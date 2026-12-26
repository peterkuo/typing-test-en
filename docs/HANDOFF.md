# typing-test-en 交接紀錄

## v014 產品評審團 REVIEW.md Top 3 與關鍵效能／互動修繕（2026-12-26）

- 基準 `main` / `origin/main`：`v013`。依 `docs/REVIEW.md`（原評分 78）完成 Top 3 升級、R098/R099/R100 規範落實與 `stability-lint` 清零，編為 `v014` 並重建離線單檔 `typing-test-en.html`：
  - **Top 1 頂列與 HUD 80/20 大瘦身＋全面去 Emoji 化**：移除 `.top-actions` 獨立的 `#rankPill` 與 `#btnQuests`（完整整併進 `#modalGrowth` 頂部卡片與微任務清單）；`#btnShareApp` 收斂為 44×44px 純 SVG 分享圖示鈕；`.hud-bar` 移除 `#ghostSelect`、`#soundSelect`、`#btnToggleKb`（移入 `#modalSettings`「練習偏好」分區），`#comboBadge` 改於連擊 ≥ 15 時柔和現身。主頁、結算頁、彈窗與頁尾改用統一筆寬 `1.8px` inline SVG 取代系統 Emoji；`#appGuide` 彈窗樣式全面改吃主題 CSS 變數（`--bg-card`/`--text`/`--border`/`--accent`/`--accent-ink`）；`downloadResultCardPNG` 同步跟隨現行主題配色。
  - **Top 2 消除每鍵 `innerHTML` 重繪鍵盤**：`js/charts.js` 的 `renderKeyboard()` 在 `guide` 模式下快取 `key -> element` 映射表，打字過程僅 O(1) 切換 `.kb-next` class，不再每敲一鍵重建 31 顆按鍵 DOM；`js/storage.js` 與 `js/app.js` 讓行動裝置／窄螢幕（`<= 700px` 或 `pointer: coarse`）預設收合 `#keyboardSection`，手動切換仍持久化。
  - **Top 3 補齊 4 處互動微摩擦與規範清零**：`#modalCustom` 輸入不足 5 字時顯示 18 語紅字提示 `#customError` 並於取消時復原原模式 tab；結算頁 `#resultsPanel` 非 `exam` 模式隱藏 `#resKdphBox`，`#btnResNext` 依模式動態切換文案並保留唯一 `.btn-primary`（`#btnDrillWeak` 降為 `.btn-secondary`）；`Exam & Pro` 的 `Code` / `Business` 補齊 `#examPicker` 題目下拉；`#modalGrowth` 以獨立 `.danger-zone` 分隔區隔離 `#btnResetData`；`#appToast` 加上 `popover="manual"`（R098）；`js/storage.js` `importJSON` 的 `JSON.parse()` 加上 `try/catch`。同步補齊 18 語系 `customTooShort` / `practicePrefs` / `dangerZone` 鍵值。
- **已驗證**：
  - `node --test`：**24/24 PASS**。
  - `stability-lint typing-test-en`：**0 error(s), 0 warn(s)**。
  - `stability-smoke typing-test-en`：**5/5 gates PASS**。
- **後續**：本 repo 已推送 `origin/main`（`v014`），公開清單已排入 `directory-queue`，留待總控統一同步。

## v013 R2 共通規範升級、R053 分享、UI 打磨與 CI（2026-12-25）

- 基準 `main` / `origin/main`：`f1f372e`（`v012`）。依 `webapp-kit` `d6540e5` 完成 R2 全面升級、UI 打磨、CI 與發布準備，編為 `v013` 並重建 `typing-test-en.html`，同時由 `tools/publish.mjs` 封存 `v012` 至 `history/v012.html`：
  - **四層 `docs/KNOWLEDGE.md`**：對齊 `webapp-kit/template/docs/KNOWLEDGE.md` 四層結構（願景/憲法/真人原話 → 給人看的技術真相 → 核心決策與踩坑 → 近期收件區），保留所有既有憲法原則與重點，壓縮 ≤ 150 行。
  - **防禦性前端與逃生出口**：`js/storage.js` 補齊 `schemaVersion: 1`、`normalizeProfile()` 型別防禦（安全降級 `null`/`[]`/`{broken`/錯誤型別 JSON）與 `resetSettings()`；`index.html` 加入全域 `window.error`/`unhandledrejection` 低調逃生列 `#errorEscape`（忽略無害 `ResizeObserver loop`，提供「重新載入／重設設定」自救鈕與 18 語系翻譯）。
  - **R053 分享按鈕（`main`）與 1.8s Toast**：於 `.top-actions` 新增 `#btnShareApp`（inline SVG 圖示＋18 語系 `share`/`shareAria`/`shareCopied`，打字時隨 `.topbar.focus-dim` 柔和淡化不干擾）；點擊優先呼叫 `navigator.share`，降級複製乾淨正式網址（無查詢參數／私密資料）並顯示底部固定 `#appToast`（1.8s 自動淡出、零擠動版面）。`#btnChallengeFriend` 與 `#btnCopyRes` 改用同款 Toast + `.is-copied` 邊框提示（按鈕寬度 `80→80px` 零抖動）。
  - **系列 Design Tokens、WCAG AA 與微互動打磨**：於 `:root, [data-theme]` 補 `--surface`、`--ink`、`--line`、`--radius`、`--tap-min: 44px`、`--accent-ink`；修正 `ivory` 與 `solarized` 強調色/輔助色/錯誤色/頁尾對比度（6 主題實測全數達 WCAG AA ≥ 4.5:1）；主要互動按鍵統一 ≥ 44px；焦點框改用主題色 `color-mix`；補齊 `@media (prefers-reduced-motion: reduce)`；新增非輸入態 `?` 開說明快捷鍵（打字區與輸入框內 `?` 照常計分／輸入）；優化 `.app-shell`（`max-width: 1180px`）讓桌機 `1280x800` 頂列與模式列維持俐落單行（`modeBar` 58px、打字區底緣 442px）。
  - **GitHub Actions CI**：新增 `.github/workflows/verify.yml` 與 `tools/smoke.mjs`（執行 `node --test`、Playwright Chromium 桌面/手機/`file://` 煙霧測試與部署後 Pages 4 端點版本核對）。
- **已驗證**：
  - `node --test` **24/24 通過**。
  - 無頭 Edge CDP 全項煙霧測試 PASS：0 `console.error` / `pageerror` / HTTP ≥ 400 / 外部 CDN / 重複 `id`；桌面 `1280x800` 單行頂列與模式列、所有主按鍵/tab/chip ≥ 44px、手機 `390x844` 與 `#keyboardSection`（`360===360`）零水平溢位；6 主題 WCAG AA 實測 5.08–17.76；R053 分享退路 Toast 與 `navigator.share` 乾淨網址通過；`?` 快捷鍵不誤觸打字通過；4 種損毀 JSON 降級＋`schemaVersion: 1` 重整還原通過；逃生出口觸發顯示通過；獨立 `file://` 單檔單一 `robots=noindex`、打字與分享 Toast 通過。
- **未測與備註**：Playwright 本機未安裝（CI 會於 `ubuntu-latest` 安裝 Chromium 執行 `tools/smoke.mjs`）；實機手機／iPad／Mac／原生安裝／實體輸入法待日後抽驗；`webApps` 公開清單依協調者規則本輪未改動，留待統一批次同步。

## v012 底層穩定性與規範補齊（2026-12-25）

- 基準 `main` / `origin/main`：`e9a2786`（`v011`）。已依使用者「不影響流程的底層穩健與規範問題直接修掉」原則完成 4 項無感修補，編為 `v012` 並重建離線單檔 `typing-test-en.html`：
  - **R037 `from=webApps` 接入**：`sw.js` 遇 `from=webApps` 直接走 `browser` 快取（不觸動 `installed` 快取）並注入 `window.__fromWebApps = true` 同時移除 `from` 與 `__launch`；`index.html` 同步將 `installedMode` 判為瀏覽器模式並清除 `from=webApps`；`tests/update-modes.test.mjs` 新增回歸測試。
  - **離線與未來歷史檔 `robots` 去重**：`tools/history.mjs` 的 `fixedPage()` 先剝除原 `<meta name="robots" ...>` 再插入單一 `noindex`（不動已封存的 `v008`–`v010`）；`tests/offline.test.mjs` 新增斷言。
  - **剪貼簿 `execCommand` 備援**：`js/app.js` 的 `#btnChallengeFriend` 與 `#btnCopyRes` 改用 `copyText()`，在 `navigator.clipboard` 不可用或拒絕（如 `file://` 或區網 HTTP）時自動退回隱藏 `<textarea>` 複製。
  - **iOS 安全區生效**：`index.html` 的 `<meta name="viewport">` 補上 `viewport-fit=cover`，使既有的 `env(safe-area-inset-top)` 實際生效。
  - **R053 專家拍板**：歸為「成果／帶參數挑戰型」，主畫面維持專注不加分享鍵，保留結算頁 3 項分享操作。
- **已驗證**：`node --test` **24/24 通過**；無頭 Edge CDP 驗證 `?from=webApps&lang=zh-TW`（即使 `navigator.standalone = true` 仍判瀏覽器模式並清除 `from`）、`viewport-fit=cover`、桌面 `1280x800` 與手機 `390x844` 零溢位、獨立 `file://` 單檔單一 `robots=noindex` 與剪貼簿備援成功、0 外部請求、0 錯誤。
- **後續**：待使用者確認 `v012` 是否 `git & gh`（提交、推送 GitHub Pages，並補齊先前因佇列延後的 `webApps` 公開目錄同步與 Local 清單刷新）。

## v011 規範檢查、修補與發布（2026-12-25）

- 基準 `main` / `origin/main`：`dfb5a95`（`v010`）。已依 `publishing.md` 編為 `v011` 並重建離線單檔 `typing-test-en.html`。
- **已送交共通規範提案**：**R083**（`id=2755`，R042 說明底部公開清單連結防 `versions.js` 插在其後方）、**R088**（`id=2760`，離線／歷史封存產製時先移除原 `robots` 標記避免與 `noindex` 衝突）。
- **已完成（無爭議規範與版面修補）**：
  - 補齊精簡版專案 `AGENTS.md` 與三層結構 `docs/KNOWLEDGE.md`。
  - 補齊 **R042**：於 `.top-actions`（非可點擊容器，避開 `#brandHome`）新增可選取純文字 `v011 by TaiOne`（`dir="ltr"`，與版號同字級、署名色較淡且 6 主題對比度皆達 5.6:1 以上）；於 `#appGuide` 最底端新增 18 語系翻譯連結 `#moreApps` 指向 `https://peterkuo.github.io/webApps/`（`target="_blank" rel="noopener noreferrer"`，含 `aria-label` 另開分頁說明）；同步調整 `versions.js` 將 `#versions` 插在 `.guide-more-apps` 前，確保連結始終在說明最末段；`js/i18n.js` 支援 `data-i18n-aria`。
  - 修正手機 `390x844` 下 `#keyboardSection` 內部微幅水平溢位（`scrollWidth` 349px → 344px，對齊 `clientWidth` 344px）。
- **已驗證（本機自動化，未提交）**：
  - `node --test` 24/24 通過（含經典腳本語法、DOM 綁定、18 語系字典與 manifest、離線單檔與雙授權聲明、SW 快取隔離、GoatCounter 隱私隔離、歷史快照與計分邊界）。
  - 單一暫存驗證腳本（Node v24 原生 CDP 驅動 headless Edge 執行，已結束並清理暫存目錄）：靜態檢查 0 重複 `id`／0 寫死根路徑／0 外部 CDN；桌面 `1280x800` 與手機 `390x844` 皆 0 水平溢位（含 `#keyboardSection`）；6 主題 `v011`/`by TaiOne` 對比度 5.61–21.0、`#moreApps` 對比度 7.27；18 語系 `#appGuide` 無溢位且順序正確、阿語 RTL 下版號維持 LTR；打字／組字忽略／退格／Custom 完成至結算／重開與 `localStorage` 重整還原通過；獨立暫存目錄 `file://` 冷啟動離線單檔 0 外部請求、0 `console.error`、0 `pageerror`、0 失敗請求。
- **留待討論與後續**：
  - **R053** 分享按鈕位置（目前挑戰朋友／PNG 圖卡／複製成績都在結算頁 `#resultsPanel`，待決定是否另於主頁或「？」頂端加一般分享鍵）。
  - **R037** `from=webApps` 清單入口參數尚未接入 `sw.js`（目前僅辨認 `__launch`）。
  - 離線與歷史檔同時含 `noindex` 與 `index, follow`（沿用 `SPEC.md` 紀錄，未改動既有快照）。
  - 另見 `SPEC.md` 既有待決：SSC/CPCT 計分差異、BPO 欄位、`viewport-fit=cover` 與剪貼簿 API 失敗時的視覺備援、同步按鍵延遲分段量測。
  - 未測項目：Playwright 既有腳本 `tools/browser-check.mjs`／`tools/offline-check.mjs`（本機環境未安裝 `playwright` 套件）、實機手機／iPad／Mac／實體輸入法與原生主畫面安裝。

## v010 規格對齊與自動化驗收（2026-12-21，批次 412）

- 本次只做使用者確認的前兩項。SPEC.md、PRODUCT_DESIGN.md 和 README.md 區分目前行為與預期，原交接文件留在本機。沿用 v008 的名稱、網址、授權詞表和題庫，以及 v009 的鍵盤與專注行為。線上、單檔的產品程式只變更版號。歷史封存 2891d19 的 v009，保留 v008，依授權紀錄繼續排除 v001 至 v007。
- node --test 共 24 項通過。引擎案例涵蓋計分差異、教練、題目變化、備份與對戰。隔離 Edge 重驗 18 語、組字、鍵盤導覽、1,050 次按鍵、快取、三種下載和歷史。另在無網路與空白環境分別開啟原始首頁和獨立 HTML，驗打字、音效排程、備份還原、對戰及模擬考門檻。未驗實機手機、實體輸入法、Mac 或揚聲器。
- tools/benchmark.mjs 在 Windows、Ryzen 5 3600、Edge 159、1366×820 暖機後量測。純引擎 200 批每批 256 鍵，平均每鍵 0.00021 ms。開啟指法與音效，383 字元每幀一鍵共 300 鍵，中位數 1.7 ms、p95 2.1 ms。2,559 字元每幀十鍵共 2,000 鍵，開音效中位數 4.4 ms、p95 14.7 ms，關音效 4.4 ms、14.0 ms。頁面同步處理超出 1 ms 目標。合成事件不含實體鍵盤與螢幕繪製時間，後續應分段量測再決定優化方向。
- 正式站部署後刷新本機清單並通知公開清單維護對話更新英打列。webApps 有另一批未發布的 v064，保留該批工作，待實際同步後確認公開頁和離線清單。正式驗收與提交見批次回條。
- 暫不修改 SSC/CPCT 計分、BPO 欄位、專注模式、搜尋索引或效能。後續先確認規格與例題，再小步補驗收、提交。

## v009 鍵盤與練習視線（2026-12-21，批次 395）

- 使用者確認一次處理 R019、R027 並直接 Git 與 GitHub 發布。以 v008 為基準，計分、題目、成績資料與下載方式維持原有設定。
- 僅打字區接受計分，排除組字、輸入法過渡按鍵及其他控制項。Tab 原生移到「換一組題目」，Enter 直接操作按鈕，無時間限制。Shift+Tab 倒退，Esc 在練習與成績區重試原文，對話框內先關閉。離開輸入區不會暫停已開始的計時。
- 指法鍵盤保持清晰，提示區輕度淡化，滑鼠或焦點進入控制區即恢復。統計欄預留數字空間，長文換行後重定位游標。同步 18 語提示、說明、README 與單檔。
- 本機 node --test 13 項及隔離 Edge 的 tools/browser-check.mjs 通過。涵蓋合成組字與 Chromium 輸入法模擬、按鍵導覽、延遲 1.1 秒再按 Enter、連續 1,050 字、縮放、全螢幕、更新與下載。另核對 18 語各 1366、768、390 像素的模擬考，輸入首字時未移位或水平溢出。未使用實體輸入法、手機或 Mac 驗收。
- 歷史由上一版已發布提交 d48d3d4 產生隔離 v008，v001 至 v007 仍排除。發布後同步公開目錄與本機清單。依目前的流程，在英打與目錄整組鎖內各自執行原有發布工具。

## v008 搬遷與發布 · 批次 392（2026-12-21）

- 使用者授權本次搬遷、Git 存檔與 GitHub 發布。沿用 peterkuo/typingTestEng 的 Git 歷史，改名為 peterkuo/typing-test-en。正式入口 https://peterkuo.github.io/typing-test-en/ 。下方舊名稱、網址及暫緩發布的說明僅記錄當時狀態。
- 本機資料夾與下載檔名同步。相同來源的瀏覽器沿用既有進度儲存鍵。新路徑有獨立的安裝與離線快取範圍，請更新書籤，舊安裝先匯出備份再從新址加入主畫面。無舊站轉址。
- v001 至 v007 的語料權利未釐清，保留排除清單，不建舊版快照。移除網站歷史檔不會清除既有 Git 紀錄。v008 沿用 CC BY 3.0 詞表與 74 組原創內容。
- 新路徑重建單檔後，13 項 Node 測試與隔離 Edge 的 18 語、三個下載入口、無快取離線輸入與快取更新通過。手機實機與原生安裝待驗，沿用先前 R019、R027 的操作及設計待議事項。


## v008 本機預覽 · 批次 334（2026-12-21）

- 使用者只授權取消舊品牌並重畫鍵盤圖示。沿用 main v007 / fea1c7b 的未提交預覽 v008，保留 typingTestEng 資料夾、網址、儲存庫、快取分區及進度儲存鍵。未提交、推送、發布或搬遷。R019、R027 另議，未調整鍵盤操作。
- 以「英文打字測速／English Typing Test」顯示。其餘 16 個在地名稱不變。更新介面、提示、安裝檔、分享圖、分頁及結構化資料、複製成績、成績卡、備份檔名及商務練習虛構訂單前綴。識別與圖案的權利說明見 RIGHTS.md。保留外部挑戰參數與既有備份格式。
- 修改原稿 favicon.svg 後，以可載入 sharp 的 Node 執行 node tools/icons.mjs，再執行 node tools/home.mjs、node tools/prepare-preview.mjs、node --test 及隔離的 node tools/browser-check.mjs。v008 的 data-copy 標記同步改為 v008-3。既有安裝捷徑不保證自動更換圖示或名稱。
- 本機隔離 Edge 已確認中文及英文標題、切換語系、原有進度、成績卡與下載。實體 Apple、Android 的主畫面與正式社群分享快取待日後驗證。共用 4417 預覽首次核對未提供新增的 PNG，刷新共用清單的寫入受限。另以只提供本 App 公開資產的本機服務核對完整檔案。最新回條以批次 334 的共用驗收資料為準。

## v008 本機複驗 · 批次 273（2026-12-21）

- 依使用者要求複驗本機、校閱 18 語及查核 KeyFlow 與圖示。基準 main v007 / fea1c7b，沿用 v008。共通規範追加的 R009 r2 同批辦理。未暫存、提交、封存、推送或發布。
- 逐語核對操作、題型、下載、更新、歷史、署名與挑戰提示。修正模擬考誤稱官方、印尼文考試名、Esc 重練原文與 Tab 後 Enter 開新測驗、加權錯誤率門檻和其他譯文，校正分享圖及 README。修正 JSON-LD 的語言代碼，安裝說明以 js/i18n.js 內 controls 的 about 為準，由 node tools/home.mjs 產生 18 份安裝檔。測驗原採淨速 ≥35 WPM、每個全錯算 1、半錯算 0.5，除以輸入單字數後錯誤率 ≤5%。保留計分、英文語料、按鍵行為、主題與等級名稱。語文校閱未經各語母語人士簽核。舊 v008 預覽以頁面上的 data-copy 標記更新同版快取，安裝版仍手動檢查。
- R009 r2 於 #1522 生效，R033 於 #1523 結案。批次 269 回條 #1524、#1526 為校訂前版本。校訂後依批次 273 共用驗收表查最終證據，避免改寫本檔使驗收失效。七個舊版的原始部署索引、來源與排除原因見批次 266、RIGHTS.md 及驗收表。不可還原有疑慮的舊檔。
- 隔離 Edge 初驗在 1366、768、390 像素寬檢查 18 語模擬考、重新開始提示及控制項。連續輸入 1,050 個字元並切換全螢幕和視窗大小，焦點與打字進度保留。這是自動化模擬，未驗 Mac、手機、平板、實體輸入法或原生安裝。
- 待討論 R019、R027。輸入區內合成 isComposing 的單字元 keydown 仍計分，Tab 被攔截而不能依序移動焦點。建議忽略組字期間按鍵，恢復 Tab 導覽，另議新測驗快捷鍵。維持桌機與實體鍵盤優先，可再討論練習中簡化次要控制。R020 僅查核音訊，未新增防休眠。
- R028 當時因同名產品先不發布，後續處理見批次 334 及 [RIGHTS.md](RIGHTS.md)。保留使用者現有修改。

### 發布前後核對（另需使用者當次授權）

1. 名稱與圖示風險釐清後，核對本機版號、18 語 tools/directory-names.json、授權、測試、單檔與 Local 清單。若仍為這輪預覽則沿用 v008。依共用 publishing.md 取得 App 與 webApps 鎖再進入正式流程。
2. 發布工具 tools/publish.mjs 不含目錄同步。當次發布須確認跳過 v007，Pages 上舊版索引有效且為空、v001 至 v007 固定網址不能取得原檔，另查統計、安裝與更新。依 R009 登記 pages-review。
3. R023 由發布者同次補做。版號內嵌於 index.html，依 publishing.md 既有專案方式核對正式網址，更新 webApps 對應列、18 語、README 及離線目錄，測試、發布並驗證線上與快取更新。再由 webapp-kit 執行 node tools/catalog.mjs --refresh，核對 Local 和 Pages 的網址、版號及排序。重試只補缺項。R029 回報提交、正式網址、QR Code、兩份清單與待實機結果。

## v008 本機預覽 · 批次 266（R028 r1，使用者直接授權）

- 基準仍為 main v007 / fea1c7b，沿用批次 255 的 v008。新語料取代先前的授權待辦，未暫存、提交、封存、推送或發布。共用規範及其他 App 未修改。
- 替換為 CC BY 3.0 的 Google Books 衍生詞頻字表和 74 組原創練習。見 RIGHTS.md。執行 node tools/words.mjs 可連網核對來源與排序。一般改動執行 node tools/prepare-preview.mjs、node --test 和 node tools/browser-check.mjs，瀏覽器驗收需本機 Playwright 及 Edge。
- 舊已讀 ID 留在個人紀錄及成就，新文章計數只看現行 ID。新版好友連結使用 list=books-1 與 wordSeed，舊 seed 僅提示另外索取連結，不比對不同題目。換字表或排序需一併變更識別及測試指紋。已快取早期 v008 的瀏覽器可在新 worker 接手後重新載入，安裝版仍需手動更新。
- v001 至 v006 原檔及索引保留在 Git 忽略的 .retired-local/，六份 HTML 搬移前後 SHA-256 相同。勿將此目錄放入發布內容。v001 至 v007 列入排除清單。Git 歷史未重寫。下一次正式發布應核對封存跳過 v007、網站索引為空且舊網址不可下載。v008 成為經確認的前一正式版後才可依流程封存。當時 R009 r1 對空索引的限制已由第 2 版修訂。
- 本機 Node 11 項測試通過，涵蓋全文輸入、字母與常見雙字母覆蓋、舊版排除、版本及單檔授權。Edge 隔離驗證舊挑戰提示、新挑戰複製後重開、舊預覽快取更新、已讀進度、三入口下載、斷網重開、臺灣題材與歷史空清單。未做 macOS、行動裝置或原生安裝實機驗收。正式站仍待另外授權，先前下載的副本與已公開的 Git 歷史無法由這輪變動撤回。

## v008 先前實作 · 共通規範批次 255（①②）

- 直接派工，基準 v007 / fea1c7b，已比對 GitHub main。授權僅本機實作、隔離驗收與預覽，未暫存、提交、封存、推送或發布。不調整其他 App、共用規範或防休眠。英文打字以電腦和實體鍵盤為主，練習內容維持英文。
- R007、R008、R021、R028、R030（均 r1）由 index.html 的 APP_VERSION 同步三入口下載、問號說明與快取。node tools/prepare-preview.mjs 依已核對的 origin/main 編號並重建單檔，同輪重跑沿用。node tools/offline.mjs 僅重建。發布工具先核對預覽與離線檔一致，這輪未執行。單檔採原始檔產製，內含 MIT 和第三方聲明。R028 已於批次 266 更換語料，見 RIGHTS.md。
- R013、R014、R009（均 r1）已改為 18 種介面語言。網址優先，舊設定保留為手選（舊版未區分自動與手選），可切回自動。第一偏好不支援改用英文。同步分頁、安裝名與歷史連結。以 tools/directory-names.json 對照安裝檔，未變動公開目錄。舊版已於批次 266 排除。主題、成就及等級的專有名稱保留原文。
- node --test 通過 8 項。node tools/browser-check.mjs 以隔離 Edge 檢查 Ctrl+S、Meta+S 與問號下載完全相同，純淨目錄斷網 file 重開、輸入及退格、無 HTTP，18 語系分頁、模擬安裝、無 SW、單檔說明、日文偏好與繁中網址、歷史前三與全部、另頁、下載、資料隔離、各模式及輸入中切語系。未以實體 Mac、iPhone、iPad、Android 或原生安裝環境驗證，譯文仍宜母語校閱。
- 本機共用清單 Local v008、正式站欄 v007。公開目錄與 Pages 未發布。其他項目留待討論。任何 Git 或 GH 操作另須授權。後續若調整本輪，沿用 v008。

## v007 更新說明（R030）

- 從公開清單保留既有 18 語系名稱供發布前查核。

- 依現有介面顯示更新方式，不新增單檔入口。區網 HTTP 無 Service Worker 時不顯示手動更新指示。保留既有更新機制，依本輪授權提交及發布，手機實測待確認。

## v006 快取補檔

- 舊背景程式可能已更新頁面和版號，卻未快取新增的 versions.js。啟用和開啟時檢查已保存的頁面，只補回缺少的歷史選單腳本。保留主畫面手動更新、既有版號和偏好，斷網時維持原快取。舊版清單與檔案仍按需取得。
- 測試涵蓋舊快取換版、安裝版維持原版與斷網重開，實機待驗證。

## v005 歷史版本

- 「？」歷史版本按需顯示最近三個舊版，可展開全部，在新分頁開啟或下載固定 HTML。偏好按版本隔離，已安裝版維持原更新方式。
- 依原始提交內嵌 CSS 與 JavaScript，題庫的程式碼範例為純文字。依共用規範自有程式採 MIT，字表與第三方內容保留原標示。尚未使用版號時的部署不另編版號。
- history/index.json 記錄實際推送或部署的版本、日期與來源提交。首批回補僅收錄可確認版號的版本。同版多次部署取最後一次。
- 從乾淨 main 執行 node tools/publish.mjs，先核對上次部署。封存工具 tools/history.mjs 依原提交產生單檔，保留授權，不含使用者資料，不更新或追蹤。重大風險版填入 tools/blocked-versions.json 並移除索引及檔案。驗收新舊版開啟、離線、偏好隔離及目錄同步，實機觸控與主畫面仍待確認。

## v004 正式站瀏覽統計

- 使用 taione 的 GoatCounter，限定正式站 /typingTestEng/ 及其 index.html。線上頂層頁面可見時只計一次，僅傳固定路徑、固定標題及隨機防快取值。不載入第三方統計腳本。此設定取代先前統計相關紀錄，搜尋驗證維持原狀。
- 執行 node --test tests/page-view.test.mjs 檢查私人參數隔離及離線、預覽、其他路徑不計數。發布時另核對正式請求，後台收件須獨立確認。

## v003 依開啟方式更新

- 一般分頁在開啟或重載時自動查版，主畫面與獨立安裝版保留舊有 manual 快取，只有從說明按「檢查更新並安裝」才更新。browser 快取獨立，整批取得成功才換版。離線沿用可用快取，下載的 HTML 維持原版。此規則取代下方舊版兩種方式都手動更新的紀錄。
- 沿用首頁內的 APP_VERSION。舊版 Service Worker 尚未交接時，可能需要再開啟一次。實機待測 iPhone、iPad、Android 手機與平板，特別是主畫面與瀏覽器交替開啟。
- 本機驗證通過 Node 測試 1 項。Edge 手機尺寸模擬以先前 Git 版建立快取，再切換新版，確認一般分頁自動升級、模擬主畫面保留原版、手動更新後兩種模式均可離線重開。

### 先前紀錄

- 本次發布目標 v002，分支 main。已驗證 18 份安裝檔及 Edge 本機繁中預填「英文打字測速」。已檢查程式語法、安裝檔與入口頁。 上線後核對公開目錄、正式快取與本機清單。

## 主畫面預設名稱

- 當時保留 10 種介面語言（v008 已擴充為 18 種），安裝名稱跟隨目前介面。 設計和驗收以電腦、實體鍵盤為主，不套用 iPhone 手持判準。 名稱沿用公開目錄，啟動位置不隨語言改變。
- 更新 js/i18n.js 的 homeNames 或圖示後執行 node tools/home.mjs，重建 18 份安裝檔。 sw.js 快取各語系安裝檔。
- 本機共用清單已刷新。Edge 桌面驗證 Apple 名稱、瀏覽器解析的安裝檔、語言切換和斷網重開。 iPhone、iPad 及 Android 的實機新增、圖示文字與啟動仍待驗證。既有圖示不保證自動改名。本次主畫面名稱更新列入 v002，沿用 https://peterkuo.github.io/typingTestEng/ 的 main 根目錄部署。
