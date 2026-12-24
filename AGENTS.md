# typing-test-en 專案規範（AGENTS.md）

本專案為獨立的靜態 Web App，無 `.webapp-kit` 基準檔（舊專案），採人工比對共用規範。

- **共同規範**：動工前先讀 `../webapp-kit/AGENTS.md`（兩次確認、專案鎖、低 Token 驗收）、`../webapp-kit/design.md`、`../webapp-kit/languages.md`、`../webapp-kit/legal.md`、`../webapp-kit/publishing.md`，再讀本專案 `README.md`、`SPEC.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`。
- **溝通與語言**：AI 協作與交接文件使用繁體中文（台灣）；公開 `README.md`、`SPEC.md`、預設 HTML 與 GitHub About 使用英文。支援 18 種介面與安裝語言，內建練習內容維持英文。
- **適用範圍與專案例外**：
  - **裝置優先（R019）**：以桌面／筆電與實體鍵盤為主；不適用手持單手握持／拇指熱區驗收。
  - **儲存鍵與路徑**：沿用既有 `keyflow_profile_v1` 儲存鍵以保留舊版個人進度、成就與設定；正式網址為 `https://peterkuo.github.io/typing-test-en/`（儲存庫 `peterkuo/typing-test-en`，分支 `main` 根目錄）。
  - **文字選取例外**：僅 `.typing-viewport`（即時打字流）設 `user-select: none` 以免誤選干擾；頁首、版號署名、說明、成績與結果均可選取複製。
  - **離線雙入口與零依賴**：保留純經典 `defer` 腳本架構（不使用 ESM、外部 CDN 或建置步驟），支援解壓雙擊 `index.html` 與單檔 `typing-test-en.html`。
  - **語料與歷史排除**：詞表採 CC BY 3.0 的 Google Books Ngram 衍生列表（`THIRD_PARTY.txt`），74 組練習題為原創 MIT。`v001`–`v007` 列於 `tools/blocked-versions.json` 永久排除，不可還原。
  - **瀏覽統計**：僅在正式站頂層可見且連線時，以固定路徑 `/typing-test-en/` 送出單次 GoatCounter 請求。
  - **R042 署名**：頂部版號與 `by TaiOne` 位於非可點擊容器（不可放入 `#brandHome`）；`#moreApps` 置於 `#appGuide` 最底部，且 `versions.js` 必須將 `#versions` 插在其前方。
- **常用指令**（於本專案根目錄執行，Node.js 24）：
  - `node tools/prepare-preview.mjs`（依 `origin/main` 核對並編下一版預覽與重建單檔 `typing-test-en.html`）
  - `node tools/offline.mjs`（僅重建當前版號離線單檔）
  - `node tools/home.mjs`（更新 `homeNames` 或 `controls.*.about` 後重建 18 份 `manifest*.webmanifest`）
  - `node --test`（執行 24 項決定性單元與合約測試）
  - `node tools/publish.mjs`（僅在使用者明確核准 Git & GH 後執行，發布流程依 `../webapp-kit/publishing.md`）
- **硬性限制**：切勿在本專案使用 `tools/new.mjs`；未經使用者明確同意禁止 `git commit`、`git push`、`gh` 或修改 `webApps`。
