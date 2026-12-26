# 產品評審團審查意見：`typing-test-en`

> 修繕進度：已於 v014 完成 Top 3 與關鍵 Bug 修繕
> 審閱日期：2026-12-26｜審閱模式：多觀點產品評審團（唯讀審閱，未修改任何程式碼）
> 綜合評分：**78 / 100**（🟡 75-89 堪用待打磨）｜美學 74 · 介面合理性 77 · 極簡 66 · 傳播 84 · 護城河 88
> 一句總評：內核是工匠級離線英打瑞士刀，但首屏硬塞 30+ 元件、滿街 Emoji 與每鍵重繪鍵盤 DOM 拖累了無印極簡質感與 1ms 手感。

---

## 1. 一句總評與五維短評

> **一句總評**：內核是工匠級的離線英打瑞士刀，外殼卻像把「段位、任務、音效、虛擬鍵盤、考照」全攤在玄關的五金行——打起字來極穩，但進門前先被 30 多個按鈕看花眼。

| 審查維度 | 分數 | 犀利短評 |
| :--- | :---: | :--- |
| **🎨 美學質感** | **74** | 6 主題與 WCAG AA 實測過關、等寬不抖動細節佳；但主頁充斥 `📊🎯🎨⚡🌱` 系統 Emoji，`#appGuide` 彈窗硬寫死亮綠白底、在預設暗黑模式下極突兀，多處強調色同時搶焦點。 |
| **🖐️ 互動合理性** | **77** | `Esc`/`Tab`/`Enter`/IME 防誤觸與 `0.22` 淡化心流很懂桌面盲打；但 `updateKeyboardGuide()` 每敲一鍵就 `innerHTML` 重建整張 31 鍵盤（難怪 p95 延遲飆到 14.7ms），且 `.hud-bar` 把即時數據與設定下拉混在一起。 |
| **✂️ 80/20 極簡度** | **66** | 靜態盤點高達 44 個 `<button>`＋3 個 `<select>`；`.top-actions` 硬塞 8 個項目逼到 `1180px` 才勉強單行，首屏一次曝光超過 30 個可互動元件，離「首屏 20% 核心控件」還差一刀大減法。 |
| **🚀 傳播擴散力** | **84** | 零後端決定性種子對戰 URL（`?list=books-1&wordSeed=...`）、1200×630 Canvas PNG 戰績卡與 18 語系極強；扣分在結算頁圖卡固定黑底不跟隨主題，且首屏頂列分享鍵偏早出現。 |
| **🛡️ 差異化護城河** | **88** | 雙入口 `file://` 零依賴＋Web Audio 物理合成軸音＋真實 5,000 字詞弱點特訓＋30 篇原創故事（含 8 篇臺灣題材）＋SSC/CPCT 應試模擬，護城河極深；唯 SSC 錯漏字對齊演算法尚有明顯誤差。 |

---

## 2. 七問直擊

### 1. 賣點是什麼？誰在什麼情境下最受益？
- **核心賣點**：**「零連網、零帳號、一鍵雙擊即用的科學英打教練＋應試／故事雙引擎」**。
- **最受益對象與情境**：
  1. **印度／亞洲公職與企業考照族（SSC CGL/CHSL/CPCT/BPO）**：在學校電腦室、補習班或弱網環境，能直接離線練 15 分鐘長文、看 **KDPH**、開 **禁用退格鍵**，並切換印地語／繁中／英文介面。
  2. **想順便學英文的練習者**：受夠 Monkeytype 隨機單字與 Keybr 偽單字的族群，可用 **Story & Learn**（30 篇微知識＋8 篇臺灣在地故事）＋ **詞彙重點卡**，搭配 **Smart Coach** 用真實高頻字練卡手字母／雙字母。
- **賣點重疊／模糊提醒**：產品同時想當「Monkeytype（心流測速）＋ Keybr（弱點特訓）＋ IndiaTyping（考照）＋ 雙語閱讀學習機」，五個 Mode 並排在 `.mode-tabs` 且全部設定攤開，讓只想快速測 30 秒 WPM 的過路客第一眼找不到安靜的入口。

### 2. 操作方式與介面配置合理、最佳化了嗎？
- **做得好的地方（桌面鍵盤流）**：
  - `#hiddenInput` 嚴格隔離輸入法組字（`isComposing` / `keyCode === 229`），`Tab` 跳 `#btnNewText`、`Shift+Tab` 返回、`Esc` 重練或先關彈窗，完全尊重盲打肌肉記憶。
  - `#hudPrimary` 等 4 個數值預留 `min-inline-size` 與 `tabular-nums`，開打不跳動；`ResizeObserver` 監聽 `#typingStream` 斷行重定位游標；`btnCopyRes` 改用固定底部 `#appToast`（1.8s）＋ `.is-copied` 邊框，零寬度抖動。
- **明顯扣分與卡點**：
  - **`.hud-bar` 職責混雜**：左側是即時動態讀數（`#hudPrimary`、`#hudWpm`、`#hudAcc`、`#comboBadge`），右側卻硬塞了 `#ghostSelect`、`#soundSelect`、`#btnToggleKb` 三個「場前偏好設定」。打字時眼睛餘光左看秒數、右看下拉選單，資訊動線斷裂。
  - **每按一鍵重建虛擬鍵盤 DOM（關鍵效能瓶頸）**：`js/app.js` 的 `handleKeyDown` 每敲一鍵就呼叫 `updateKeyboardGuide()` → `app.charts.renderKeyboard($('keyboardContainer'), 'guide', null, nextChar)`，直接 `container.innerHTML = ...` 整組重繪 31 顆按鍵！這正是 `HANDOFF.md` 實測長文 p95 延遲達 `14.7 ms`（遠超 `1 ms` 目標）的元兇之一。改成只切換 `.kb-next` 的 classList 即可幾乎降為 0ms。
  - **「按了沒回饋」與情境錯置的小坑**：
    - `#modalCustom` 點 `#btnStartCustom` 時若字數 `< 5`，程式 `if (val.length >= 5)` 直接吞掉點擊、零提示也無錯誤紅字。
    - `Flow` 模式下結算按鈕 `#btnResNext` 文案綁定 `nextChapterBtn`（「下一篇內容」／`Next Passage`），詞不達意。
    - `Exam & Pro` 的 `Code (Dev)`（14 篇）與 `Business / BPO`（10 篇）缺少像 `Story & Learn` 的 `#storyPicker` 選單，只能盲按 `New Test` 輪詢下一題。
    - `#resultsPanel` 在 `Flow`／`Story` 模式依然顯示 `#resKdph` 卡片，且同時出現兩顆 `.btn-primary`（`#btnDrillWeak` 與 `#btnResNext`）＋一顆 `.chip.active`（`#btnChallengeFriend`），視覺焦點分散。
  - **危險鍵與手機拇指區**：`#btnResetData` 在 `#modalGrowth` 底部跟 `#btnExportJson`、`#btnImportJson` 並排同列（只差 `10px` 間距與文字改紅色），雖有 `confirm()` 把關，仍建議獨立隔開並降權為危險確認區；手機 `390px` 預設開啟 `#keyboardSection` 佔去 180px 高度，而 `#hiddenInput` 在手機虛擬鍵盤（常回傳 `Unidentified` / `229`）下幾乎無法正常測速，應在窄螢幕／純觸控偵測時預設收合 `#keyboardSection` 並給予外接鍵盤友好提示。

### 3. KISS 了嗎？最簡了嗎？
- **尚未達到 80/20 克制**：主畫面在未打任何一字前，同時展示：
  1. `.topbar`（品牌＋`v013 by TaiOne`＋`#btnShareApp`＋`?`＋`#rankPill`＋`#btnGrowth`＋`#btnQuests 0/4`＋`#btnSettings`＋`#langSelect`，共 **8 個右側項目**）
  2. `.mode-bar`（5 個模式分頁＋`Flow` 模式下多達 9 個子控件）
  3. `.hud-bar`（4 個指標＋連擊膠囊＋3 個設定元件）
  4. `.race-track` ＋ `.arena-card` ＋ `#keyboardSection`（預設展開）。
- **低頻應該收進「？」或「設定」**：
  - `#rankPill`（段位）、`#btnQuests`（每日任務）屬留存系統，應整併進 `#btnGrowth`（「成長檔案」彈窗分頁或頂區），**不該在頂列佔用兩個常駐膠囊**。
  - `#ghostSelect`、`#soundSelect`、`#btnToggleKb` 屬於偏好設定，與 `#btnSettings`（「外觀設定」）功能重疊——應統一收進 `#modalSettings`（或只留一顆極簡靜音切換／幽靈開關），讓 `.hud-bar` 回歸純粹的「時間／WPM／正確率」。
  - `Flow` 子控制列的 `Blind Zen`（盲打隱錯）與 `Word Tier`（`top 250 / 1.5k / 5k / 9.3k`）屬進階設定，可收斂為預設隱藏或收納式進階列，主列只留 `Time / Words` 與 `15s 30s 60s 120s`。
- **工程師腔／介面用語檢視**：整體文案相當親切，但 `Blind Zen`（無印風可稱「隱錯盲打」）、`Raw WPM`、`Consistency`、`KDPH` 在非考照模式時對一般英文學習者稍顯硬核，加上 `Flow`／`Smart Coach`／`Story & Learn`／`Exam & Pro` 全部使用 Emoji 當按鈕圖示，削弱了「無印日用品」的冷靜質感。

### 4. 有達到預期的目標嗎？
- **README / SPEC / HANDOFF 對照現實的 4 個落差**：
  1. **單鍵 1ms 效能目標未達**：`SPEC.md` 目標 `< 1 ms`，`HANDOFF.md` v010 實測長文中位數 `4.4 ms`、p95 `14.7 ms`——主因即前述每鍵 `innerHTML` 重建整座鍵盤 DOM。
  2. **SSC / CPCT 計分與規格仍有已知偏差**：`SPEC.md` 坦承 `analyzeMistakes()` 分母使用「游標前應打單字數」而非實際輸入字數，且以陣列索引硬對齊單字，導致**少打或多打一個空白鍵，後面整串單字全部連環算 Full Mistake**。對真實備考生而言，這會嚴重打擊模擬分數可信度。
  3. **視覺與主題一致性的缺口**：雖然 `styles.css` 在 v013 補齊 6 主題 Design Tokens 並通過 WCAG AA，但 `#appGuide`（`?` 說明視窗）在 `index.html` 內寫死了 `#fff` 白底＋`#206150` 墨綠按鈕，打開 `?` 瞬間像跳到另一個網站；而 `downloadResultCardPNG` 也寫死 Obsidian 深藍底金字，未跟隨使用者選的 Paper Ivory 或 Matcha Zen 主題。
  4. **行動裝置體感落差**：雖有 `390px` 零溢位與 44px 觸控高度，但預設開著虛擬指法鍵盤、又以實體鍵盤 `keydown` 為唯一計分管道，手機用戶點進來容易誤以為「打字壞掉了」。

### 5. 有更好的做法嗎？（跳脫現狀的結構升級）
- **雙層「Zen 首屏」架構**：打開網頁預設只見「頂列 4 件事（Logo＋語系／設定／成長／？分享）→ 精簡模式膠囊 → 超乾淨打字視窗（只顯示秒數＋WPM＋正確率）」。首次使用預設關閉佔位的 31 鍵虛擬鍵盤與跳動的 Ghost 藍點，改用開打時才輕柔喚醒的「節奏線」；需要考照、特訓、音效、幽靈車的進階用戶一鍵切入對應模式或從設定開啟，讓 80% 輕量玩家一秒進入無印靜謐心流。

---

## 3. 六大評審犀利點評

- **🎨 美學與視覺總監**：把 `.top-actions` 的 `🌱📊🎯🎨` 和頁尾 `🌐` 全部換成極細線條 inline SVG，再把 `#appGuide` 改成跟隨 `var(--bg-card)`／`var(--text)` 變數，立刻從「工程師作品集」升級成「MUJI × Dieter Rams 日常打字器」。
- **🖐️ 互動與介面合理性審查員**：每敲一個字就用 `innerHTML` 重繪 31 顆按鍵是典型性能殺手；另外 `#btnStartCustom` 字數不足 5 字不給回饋、`.hud-bar` 把數據和設定混擺，這兩處修完手感直接提升兩個檔次。
- **✂️ 80/20 減法極簡師**：一打開首屏要同時應付 8 顆頂列按鈕、14 顆模式與子選項、7 個 HUD 元件和 31 顆虛擬鍵盤，太貪心了！把「段位＋任務」收進「成長檔案」，把「音效＋幽靈＋虛擬鍵盤開關」收進「外觀與練習設定」，主畫面瞬間能呼吸。
- **🚀 病毒傳播與分享顧問**：零後端 `?wordSeed=` 對戰與 1200×630 PNG 戰績卡是超級大殺器，比一般硬塞分享鍵高明十倍！但既然戰績卡與對戰連結都在結算頁發光，主頁頂列的 `#btnShareApp` 建議低調收成純圖示按鈕（勿搶過測速主焦點），並讓 PNG 圖卡也吃得到 Matcha / Ivory 等主題配色，社群截圖辨識度會炸裂。
- **😈 魔鬼代言人**：SSC/CPCT 模擬考主打「官方級精算」，但多打一個空白就連鎖全錯的 `analyzeMistakes` 沒修前，考生拿去練兩回就會懷疑測驗準度；還有，首屏塞滿了各種指標與按鈕，卻只給了 `152px` 高（約 3 行字）的打字視窗，本末倒置！
- **🎯 領域／目標族群專家**：用真實 5,000 字詞池做 Bigram 弱點特訓、加上 8 篇臺灣題材故事與 Web Audio 無音檔軸音，完全打中「學英文＋練節奏＋弱網離線」三大痛點，這才是它跟 Monkeytype 做出真區隔的地方。

> ⚡ **評審團觀點衝突處**：**🚀 分享顧問**與 **✂️ 極簡師** 對 `#btnShareApp` 留駐頂列有拉鋸（極簡師嫌頂列 8 顆太擠、應併入成長／結算或轉純圖示）；**🎯 領域專家** 希望保留頂列 `Smart Coach / Story / Exam` 差異化模式入口，**🎨 美學總監** 則強烈要求預設隱藏 `#keyboardSection` 與考照／遊戲化標籤，把視覺重心還給打字紙面。折衷解為：**保留 5 模式標籤與頂列精簡 icon 分享，但將 Rank/Quests/Sound/Ghost/Keyboard 全數收斂，並預設收合虛擬鍵盤**。

---

## 4. 🏆 Top 3 最該改的高槓桿升級建議

### 🥇 Top 1：頂列與 HUD 80/20 大瘦身＋全面去 Emoji 化（投入小 × 爽度極高）
- **改哪裡**：
  1. `.topbar` → `.top-actions`：移除獨立的 `#rankPill`（`🌱 Novice 0 WPM`）與 `#btnQuests`（`🎯 Quests 0/4`），將「段位進度與今日 4 項微任務」整併進 `#btnGrowth`（成長檔案 Modal 頂部卡片），使頂列只剩：**`v013 by TaiOne` · `#btnShareApp`（純分享 SVG 圖示）· `#btnGrowth` · `#btnSettings` · `#langSelect` · `#appHelp`（`?`）**，連平板 `768px` 都能輕鬆單行呼吸。
  2. `.hud-bar`：將 `#ghostSelect`、`#soundSelect`、`#btnToggleKb` 移入 `#modalSettings`（或精簡為 `#btnSettings` 內的「練習偏好」分區），`#comboBadge` 改在連擊 ≥ 15 時才柔和現身；讓開打前畫面只剩乾淨的 `30s`、`0 WPM`、`100%`。
  3. 同步將 `#btnGrowth`、`#btnQuests`、`#btnSettings`、`#btnChallengeFriend`、`#btnDownloadCard`、`#coachCard`、`#takeawayCard` 的 `📊🎯🎨⚔️📸🧠✨` 換成統一筆寬 `1.8px` 的極簡 inline SVG，並將 `#appGuide` inline `<style>` 的 `#fff` / `#206150` 改接 `var(--bg-card)`、`var(--text)`、`var(--accent)`、`var(--border)`。
- **改了會多爽**：首屏可點擊干擾直接砍半，徹底擺脫廉價 Emoji 拼貼感，6 套主題包括 `?` 說明視窗內外一致，真正長出無印日用品的高級靜謐感。

### 🥈 Top 2：消滅每鍵 `innerHTML` 重繪鍵盤，還原 `< 1ms` 零延遲手感（投入極小 × 體感超明顯）
- **改哪裡**：`js/app.js` 的 `updateKeyboardGuide()`（L752）與 `js/charts.js` 的 `renderKeyboard()`（L135–166）。
- **怎麼改**：只在初始化或切換 guide/heatmap 模式時渲染一次鍵盤 DOM，並快取 `key -> element` 映射表；打字過程中只需對舊鍵 `classList.remove('kb-next')`、對新鍵 `classList.add('kb-next')`。同時在 `@media (max-width: 700px)` 或未偵測到實體鍵盤的觸控裝置上預設收合 `#keyboardSection`（`showKeyboard` 依視窗寬度決定預設值），避免手機雙鍵盤打架。
- **改了會多爽**：把長文打字 p95 延遲從 `14.7ms` 直接壓回 `1ms` 內等級，高 WPM 連打完全不掉幀，也不會因重繪讓懸停提示閃爍。

### 🥉 Top 3：補齊 4 處「微摩擦斷點」（投入小 × 完整度大躍進）
- **改哪裡與具體改法**：
  1. **`#modalCustom` 空值靜默陷阱**（`js/app.js` L1035）：點擊 `#btnStartCustom` 若 `val.length < 5`，顯示清晰的紅字行內提示（「請輸入至少 5 個字元」／`Please enter at least 5 characters`），若按 `×` 關閉則復原原本模式 tab 高亮，不再假性停在 `Custom`。
  2. **結算頁 `#resultsPanel` 單一主焦點＋貼切文案**：在非 `exam` 模式隱藏 `#resKdph` 格位；把 `#btnResNext` 文案依模式動態顯示（`Flow`/`Smart` 顯示 `New Test`，`Story`/`Exam` 顯示 `Next Passage`）；僅保留 `#btnResNext` 為唯一 `.btn-primary`，把 `#btnDrillWeak` 降為 `.btn-secondary`。
  3. **`Code` / `Business` 選題器**：比照 `Story & Learn` 的 `#storyPicker`，在 `Exam & Pro` 切到 `code`／`biz` 時於 `#subControls` 提供主題下拉選單，不必盲按 `New Test` 猜下一段是 Rust 還是 SQL。
  4. **#btnResetData 安全隔離**：在 `#modalGrowth` 中把 `#btnResetData` 從「匯出／匯入 JSON」同一排獨立出來，加一道分隔線或右置退後，避免手滑點到。

---

## 5. 💎 最值得保留、千萬別改壞的原亮點

1. **雙入口 100% 離線架構與零依賴工程紀律**：同時顧到資料夾雙擊 `index.html`（經典 `defer` 腳本免 CORS）與單檔 `typing-test-en.html`、無任何外部 CDN／音檔／字型依賴，加上 `storage.js` 的 `schemaVersion` 防禦降級與 `#errorEscape` 逃生列，穩固得無可挑剔。
2. **Web Audio 物理合成機械鍵盤聲學引擎（`js/audio.js`）**：僅用 183 行純數學波形＋Noise Buffer 濾波與隨機音高微擾（`jitter`），不下載半個 MP3 就做出逼真 Thocky / Creamy / Clicky / Typewriter 手感，是同類網頁工具的天花板級巧思。
3. **「真實語料 × 弱點追蹤 × 零後端種子對戰」的差異化閉環**：用 Google Books Ngram (CC BY 3.0) 9,300 真實英文單字＋Per-Key / Bigram 毫秒遙測做 **Smart Coach**，搭配 30 篇含 8 篇臺灣在地故事與詞彙小卡的 **Story & Learn**，以及可複現完全相同題庫與幽靈速度的 `?list=books-1&wordSeed=...` 好友挑戰 URL，每個模組都紮實有用，絕不可在減法時誤傷。
4. **桌面盲打保護細節（`SPEC.md` 憲法）**：IME 組字 `229` 安全隔離、開打後 `0.22` 柔和淡化次要列但保留 `ResizeObserver` 游標穩態與等寬數字預留空間（`min-inline-size`），是真正打字玩家寫得出來的細節。

---

## 6. 📋 給開發窗口的討論起手式（精準改版指令）

> 建議我們依序拍板並執行以下 3 步打磨（不動核心計分、儲存鍵 `keyflow_profile_v1` 與雙離線契約）：
> 1. **首屏 80/20 減法與統一設計語彙**：先討論確認是否將頂列 `#rankPill` 與 `#btnQuests` 整併進 `#btnGrowth` 彈窗、將 `#ghostSelect` / `#soundSelect` / `#btnToggleKb` 收進 `#modalSettings`（保留主頁 `#btnShareApp` 為極簡 SVG 圖示），並把主介面 Emoji 全部換成統一筆寬 inline SVG，同時讓 `#appGuide` inline CSS 改吃主題 CSS 變數（`--bg-card` / `--text` / `--accent`）。
> 2. **打字熱路徑優化（消滅 p95 14.7ms 延遲）**：修改 `js/charts.js` 與 `js/app.js` 的 `updateKeyboardGuide()`，改為單純切換 `.kb-next` class 而非每鍵 `innerHTML` 重建整張虛擬鍵盤，並在行動裝置寬度預設收合 `#keyboardSection`，跑一次 `node tools/benchmark.mjs` 驗證是否壓進 `< 1ms` 目標。
> 3. **交互斷點修補與下一步規格確認**：補上 `#modalCustom` 字數不足提示、依模式隱藏 `#resKdph` 與動態切換 `#btnResNext` 文案、為 `Code / BPO` 補選題下拉並隔離 `#btnResetData`；同時請決策 `SPEC.md` 中 **SSC/CPCT `analyzeMistakes()` 少打／多打空白鍵導致後續單字連環判錯** 的對齊模型是否在本輪一併修正。
