# typing-test-en 專案知識庫

> 最後壓縮日期：2026-12-25（初次整理）
> 本檔只記錄 `typing-test-en` 專案專屬的關鍵原則、決策與踩坑（壓縮後建議 ≤ 120 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

- **R053 分享按鈕位置**：目前挑戰朋友（`#btnChallengeFriend`）、PNG 圖卡（`#btnDownloadCard`）與複製成績（`#btnCopyRes`）皆位於結算畫面 `#resultsPanel`（屬成果／帶參數分享型）。待確認是否維持現狀，或另於主頁／「？」頂端補一般分享網址鍵。
- **R037 清單入口參數**：`sw.js` 目前只辨認 `__launch=browser|installed`，尚未處理 `from=webApps`；待核准更新 Service Worker 時補齊。
- **離線與歷史檔 robots 標記衝突**：`tools/history.mjs` 會在 `<head>` 前置 `<meta name="robots" content="noindex">`，但原始 `index.html` 仍留有 `index, follow`（`SPEC.md` 已紀錄，勿動既有歷史快照）。
- **SSC/CPCT 計分、BPO 欄位與 `viewport-fit=cover`**：見 `SPEC.md#scoring-and-known-discrepancies` 與 `SPEC.md#separate-future-decisions`；另待確認是否為 iPhone 補 `viewport-fit=cover` 與剪貼簿 API 失敗時的視覺備援。

## 🏛️ 第一層：憲法原則（不可動底線）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。

- 桌面與實體鍵盤優先（R019），練習中維持游標、文字與版面穩定，不因統計進位或控制項抖動。
- 雙離線入口平等支援：完整資料夾雙擊 `index.html` 與單檔 `typing-test-en.html` 皆須零伺服器、零外部依賴運作；維持經典 `defer` 腳本。
- 沿用既有儲存鍵 `keyflow_profile_v1` 與正式路徑 `/typing-test-en/`，不遺失既有使用者設定、進度與成就；離線 HTML 絕不包含個人資料。
- 語料與歷史邊界：詞表保留 CC BY 3.0 署名與來源，`v001`–`v007` 維持永久排除，不得還原至網站或測試。

## ⭐ 第二層：核心重點與現行決策（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-21`｜名稱與路徑｜取消舊品牌，改為 `English Typing Test`／`英文打字測速` 與 `typing-test-en`，保留 `keyflow_profile_v1` 相容舊紀錄｜`docs/HANDOFF.md` v008。
- `2026-12-21`｜鍵盤與專注（R019/R027）｜僅聚焦的 `#hiddenInput` 計分並忽略 IME 組字／`keyCode 229`；`Tab` 原生移至 `#btnNewText`、`Enter` 操作無逾時限制、`Esc` 重練或關閉對話框；離開輸入區不暫停計時｜v009。
- `2026-12-21`｜題庫與挑戰相容｜採 `list=books-1` 與 `wordSeed` 決定性生成；舊 `seed` 連結只提示字表不同，絕不錯誤比較｜v008。
- `2026-12-21`｜更新隔離與歷史｜瀏覽器分頁走 `browser` 快取自動查版，安裝版走 `manual` 快取僅於「？」手動更新；歷史清單採按需載入，首個合規快照為 `v008`｜v003/v005/v008。
- `2026-12-25`｜R042 署名配置｜`#brandHome` 為可點擊回首頁按鈕，因此將純文字 `v011 by TaiOne` 置於 `.top-actions`（非可點擊容器）；`#moreApps` 固定置於 `#appGuide` 最末段，`versions.js` 插入於其上方｜R042。

### 踩坑與解法（防重踩）
- `2026-12-21`｜舊 SW 缺少 `versions.js`｜啟用與開啟時執行 `completeHistoryMenu()` 僅補回缺檔，不推進安裝版版號｜v006。
- `2026-12-21`｜頁面同步按鍵延遲｜v010 實測純引擎 0.00021 ms，但開指法與音效時長文中位數達 4.4 ms、p95 達 14.7 ms，超出 1 ms 目標，後續須先分段量測再優化。
- `2026-12-25`｜`versions.js` 插入順序｜原用 `insertAdjacentHTML('beforeend', ...)` 會將 `#versions` 塞在 `#moreApps` 之後，已改為優先插在 `.guide-more-apps` 前。
- `2026-12-25`｜390px 手機虛擬鍵盤微幅內溢｜`@media (max-width: 700px)` 原固定 `.kb-key { width: 30px }` 與 `gap: 6px`，造成 `#keyboardSection` `scrollWidth` 349px > `clientWidth` 344px；改為 `.kb-row { width: 100%; gap: 4px }` 與 `flex: 0 1 30px; min-width: 0` 解決。

## 📥 第三層：近期討論收件區（待壓縮）

> 日常討論拍板、解坑、換題或點名記錄時自動追加於此；滿 10 則、超過 180 行、滿 30 天或里程碑完成時壓縮上移並清空。
