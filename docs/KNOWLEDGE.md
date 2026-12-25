# typing-test-en 專案知識庫

> 最後壓縮日期：2026-12-25（R2 升級為四層結構）
> 本檔為 `typing-test-en` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

- **SSC/CPCT 計分模型與 BPO 欄位**（可見功能與規格取捨）：見 `SPEC.md#scoring-and-known-discrepancies` 與 `SPEC.md#separate-future-decisions`；暫維持現行穩定行為，待確認採納之官方考制標準與例題後再調整。
- **同步按鍵延遲優化**：v010 實測開指法與音效時長文 p95 達 14.7 ms（純引擎 0.00021 ms），後續若有需求先分段量測再優化。

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。任何 AI 接手前必先完整閱讀此區。

### 專案願景與「為什麼要做」
- 提供零廣告、零登入、零外部執行期依賴、100% 可離線運作的英文打字測速與智慧弱點教練，兼顧日常心流、故事閱讀、程式/商務實戰與 SSC/CPCT 應試練習，並支援 18 種介面語言。

### 🏛️ 不可動憲法原則
- 桌面與實體鍵盤優先（R019），練習中維持游標、文字與版面穩定，不因統計進位或控制項抖動。
- 雙離線入口平等支援：完整資料夾雙擊 `index.html` 與單檔 `typing-test-en.html` 皆須零伺服器、零外部依賴運作；維持經典 `defer` 腳本。
- 沿用既有儲存鍵 `keyflow_profile_v1` 與正式路徑 `/typing-test-en/`，不遺失既有使用者設定、進度與成就；離線 HTML 絕不包含個人資料。
- 語料與歷史邊界：詞表保留 CC BY 3.0 署名與來源，`v001`–`v007` 維持永久排除，不得還原至網站或測試。

### 🗣️ 真人關鍵原話摘錄（原汁原味保留，公開專案不含個資）
- `2026-12-25`（整理自交接紀錄）：不影響流程的底層穩健與規範問題直接修掉；涉及 SSC/CPCT 計分、BPO 欄位與規格取捨先確認例題再改。
- `2026-12-25`（R2 升級授權）：全面升級最新 `webapp-kit` 規範（`d6540e5`），直接實作 R053 分享按鈕與 UI/UX 打磨、封存舊版、補 CI 並自動 `git & gh` 發布。

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

> 專門用白話記錄「AI 知道、但真人未必清楚」的平台限制、隱藏假設、技術取捨代價與未來升級選項。

- `2026-12-25`｜`tools/history.mjs` 靜態正規檢查限制｜產製離線與歷史快照時會掃描全文，任何 `localStorage.` 呼叫只允許 `getItem(` / `setItem(` / `removeItem(`（不得寫 `localStorage?.` 或 `localStorage.clear`），否則封存腳本會直接報錯｜維持現有明確呼叫並包在 `try/catch` 內。
- `2026-12-25`｜`localStorage` 跨環境與損毀風險｜無痕視窗、配額滿或損毀 JSON（如 `null`、`[]`、`{broken`）會導致啟動失敗；因此 `storage.js` 採 `schemaVersion: 1`＋`normalizeProfile` 型別防禦，加上全域 `window.onerror`/`unhandledrejection` 逃生出口提供「重新載入／重設設定」自救。
- `2026-12-25`｜`?` 快捷鍵與打字練習衝突｜標點、故事、程式碼模式需要實際輸入 `?` 字元；因此僅在焦點不在 `#hiddenInput` 與任何可編輯欄位且無彈窗開啟時，`?` 才開啟 `#appGuide` 說明視窗。
- `2026-12-25`｜雙快取隔離與 `from=webApps`｜一般分頁自動查版、主畫面安裝版手動更新（`browser` / `manual` 快取分開），從公開清單帶 `from=webApps` 開啟時強制走 `browser` 並立刻移除參數，避免誤改安裝版。
- `2026-12-25`｜剪貼簿與 `navigator.share` 退化｜`file://` 或部分 HTTP 環境不支援 `navigator.clipboard`／`navigator.share`；統一走 `copyText()`（`execCommand` 備援）＋固定底部 1.8s 不擠動版面 Toast，分享網址永遠剝除查詢參數與私密資料。
- `2026-12-25`｜舊版歷史與 Git 紀錄差異｜網站 `history/` 已永久排除 `v001`–`v007`，首個合規快照為 `v008`，但既有 Git commit 歷史未改寫；未來若需撤除須另行規劃。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-25`｜R053 分享按鈕配置（`v013`）｜本專案屬「成果／互動／帶參數型」：於主頁 `.top-actions` 新增 `#btnShareApp`（含 18 語系翻譯、`≥44px` 觸控區、打字時隨 `.topbar.focus-dim` 淡化不干擾），優先呼叫 `navigator.share`，失敗或無 API 時降級複製乾淨正式網址並彈出 1.8s Toast；結算頁保留挑戰朋友／PNG 圖卡／複製成績｜取代 v012 僅放結算頁的配置，同時守住打字專注度。
- `2026-12-25`｜R2 Design Tokens 與 WCAG AA 主題校準（`v013`）｜補齊 `--surface`、`--ink`、`--line`、`--radius`、`--tap-min: 44px` 與 `--accent-ink`（於 `:root, [data-theme]` 動態跟隨 6 主題），校正 `ivory` 與 `solarized` 強調色/輔助色/錯誤色/頁尾對比度使 6 主題全數達 AA ≥ 4.5:1，並補 `@media (prefers-reduced-motion: reduce)` 與單行緊湊桌機列（`max-width: 1180px`）。
- `2026-12-25`｜GitHub Actions CI（`v013`）｜新增 `.github/workflows/verify.yml` 與 `tools/smoke.mjs`，執行 `node --test`、Playwright Chromium 桌面/手機/`file://` 煙霧測試與部署後正式站 4 端點版本檢查（`index.html`/`sw.js`/`typing-test-en.html`/`history/index.json`）。
- `2026-12-25`｜R042 署名配置｜`#brandHome` 可點擊回首頁，純文字 `v011+ by TaiOne` 置於 `.top-actions`（非可點擊容器）；`#moreApps` 固定於 `#appGuide` 最底端，`versions.js` 插入於其上方。
- `2026-12-21`｜名稱、題庫與鍵盤行為｜改為 `English Typing Test`／`英文打字測速`（保留 `keyflow_profile_v1`）；採 `list=books-1` + `wordSeed` 決定性生成；僅 `#hiddenInput` 計分並忽略 IME 組字/`keyCode 229`，`Tab` 移至 `#btnNewText`、`Esc` 重練或關彈窗，離焦不暫停計時。

### 踩坑與解法（防重踩）
- `2026-12-25`｜CSS 別名變數定義陷阱｜若僅在 `:root` 寫 `--surface: var(--bg-card)`，切換 `[data-theme="ivory"]` 後不會重新求值；改寫於 `:root, [data-theme]` 選擇器即可動態跟隨 6 主題。
- `2026-12-25`｜`ivory` 與 `solarized` 隱性對比度不足｜實測 `ivory` `#d97706` 白底僅 `3.19:1`、`solarized` `#dc322f` 深藍底僅 `2.48:1`、`.footer-note` `#64748b` 僅 `4.0:1`；新增 `--accent-ink` 並微調色盤與頁尾色至 `var(--text-muted)` 後全數 ≥ 5.08:1。
- `2026-12-25`｜44px 觸控區導致桌機頂列換兩行｜初調後 `1280px` `.topbar` 與 `.mode-bar` 皆換行至 118px；將 `.app-shell` 放寬至 `1180px` 並微調水平 padding/gap 後恢復俐落單行（`modeBar` 58px、打字區底緣 442px）。
- `2026-12-25`｜複製按鈕改字寬度抖動｜原 `btnCopyRes.textContent = t('copied')` 會擠動鄰近按鈕；改用固定底部 Toast + `.is-copied` 邊框提示（實測寬度 `80px → 80px` 零抖動）。
- `2026-12-25`｜`versions.js` 插入順序｜須優先插在 `.guide-more-apps` 前，確保 `#moreApps` 永遠位於說明最末段。
- `2026-12-25`｜390px 手機虛擬鍵盤內溢｜`@media (max-width: 700px)` 改用 `.kb-row { width: 100%; gap: 4px }` 與 `.kb-key { flex: 0 1 30px; min-width: 0 }` 解決（`360px === 360px`）。
- `2026-12-21`｜舊 SW 缺 `versions.js`｜`activate` 與開啟時執行 `completeHistoryMenu()` 僅補回缺檔，不推進安裝版版號。

## 📥 第四層：近期討論收件區（待壓縮）

> 日常討論拍板、解坑、換題、收尾或點名記錄時自動追加於此；滿 10 則、超過 180 行、滿 30 天或里程碑完成時壓縮上移並清空。
