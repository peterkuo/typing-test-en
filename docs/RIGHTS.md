# typing-test-en 服務與授權紀錄

## v008 現行名稱與原創鍵盤圖示（2026-12-21，批次 334）

使用者已決定撤下舊品牌與字母圖樣。繁體中文「英文打字測速」、英文「English Typing Test」及其餘 16 個既有在地名稱只描述工具功能。檢索可見[其他繁中測速工具](https://taiwan-tools.com/typing/english-speed)及 [Typeloop 的英文測驗](https://www.typeloop.dev/typing-test/english)也使用相同描述。未沿用這些網站的標誌、美術或程式，未宣稱獨占名稱或已取得各地商標核准。

- 本次以 SVG 幾何元素自行繪製深藍底、金色鍵盤與三道青色擊鍵線。原稿 favicon.svg 不含外部圖檔、文字或字型。依本專案 MIT 條款提供原創圖形與產製程式。署名見 LICENSE。
- tools/icons.mjs 將原稿嵌入頁首，產生 icons/icon-180.png、icon-192.png、icon-512.png、og-image.svg 及 icons/og-image.png。分享圖文字使用系統字型，未散布字型檔。sharp 僅供本機產製，網頁與離線檔執行時不依賴它。成績卡取用頁首的同一圖案。
- 下方批次 273 是舊版查核經過，提及舊名只為追溯決策。先前公開版本、使用者下載檔、安裝捷徑及平台快取未隨本機修改更新。

## v008 名稱與圖示查核（2026-12-21，批次 273）

**舊品牌查核（批次 334 已改用描述型名稱與原創圖示）。** KeyFlow 用在英文打字軟體上有具體的同名混淆風險。字表與題庫的授權處理仍然有效。MIT 與 CC BY 聲明均未解決商品名稱或識別圖樣的問題。

- [No-Name Soft 的 Keyflow](https://no-name-soft.itch.io/keyflow) 同樣根據使用者的打字弱點安排練習。[Keyflow Typing](https://keyflowtyping.com/typing-test) 也提供 WPM 與正確率測驗。兩者和本產品的名稱、用途與使用者高度重疊。另有[同名終端機打字工具](https://github.com/YnsLaf/keyflow)。搜尋結果只能證明公開使用線索，沒有判定誰享有註冊、優先權或是否侵權。
- 依[智慧財產局檢索說明](https://www.tipo.gov.tw/tw/trademarks/568-7691.html)，文字與圖形要分開比對。亦參照 [USPTO 對混淆風險的說明](https://www.uspto.gov/trademarks/search/likelihood-confusion)。已查 KeyFlow、KEYFLOW、KF 與打字、鍵盤、軟體等公開資料。本次未能從[智慧局互動系統](https://cloud.tipo.gov.tw/S282/S282WV1/)取得有效的文字和圖形查詢結果。沒有完成各地權利狀態核定。未上傳圖檔、私人資料或專案內容。
- favicon.svg 與 og-image.svg 原始檔同見本庫 2660937（2026-12-16）。前者為漸層圓角方塊與 KF 文字，後者沿用此圖案加英文文案。逐檔核對 SVG，只有幾何、漸層和文字，未嵌入或連結外部圖片、字型檔、程式或圖庫。安裝圖示沿用 favicon.svg，介面表情符號依裝置呈現。此輪僅校訂分享圖文字。可追溯專案內來源，無從單憑提交推定權利歸屬或圖形可獨占，亦未另授權第三方商標。
- 建議先決定是否改用現有描述型名稱「英文打字測速 / English Typing Test」並另製不帶 KF 的圖示。保留 KeyFlow 時，應針對目標市場比對文字、圖形以及軟體、教育與線上服務，釐清識別圖樣來源與使用權後再評估發布。本輪未改名或更換標誌。

## 瀏覽統計（2026-12-20）

正式站以 [GoatCounter 計數端點](https://www.goatcounter.com/help/pixel) 統計連線瀏覽。未散布第三方統計程式。固定路徑和標題，排除網址參數、操作與輸入。服務會處理 IP 與瀏覽器資訊以辨識工作階段。見[隱私說明](https://www.goatcounter.com/help/privacy)和[使用條款](https://www.goatcounter.com/help/terms)。公開說明見 README，下載版不啟用。

## v008 本機權利核對（2026-12-21）

### 英文詞頻字表

- 採用 david47k 的 [Lists of the most frequently used (top) English words](https://github.com/david47k/top-english-wordlists/tree/b7585f32cee8e140001054ad5b0bbf373245c360)，來源為 [Google Books Ngram](https://storage.googleapis.com/books/ngrams/books/datasetsv3.html) 英文 20120701 資料集，編者取 1950 至 2012 年的資料。這與舊版 Web Trillion Word Corpus 為不同來源。
- 原始資料彙編、整理字表及本案篩選字表採 [CC BY 3.0 Unported](https://creativecommons.org/licenses/by/3.0/)。依條款可改作、商用、以網頁及單檔再散布。保留標題、作者、來源、授權網址與修改說明，不暗示背書或另加限制。詳見 [THIRD_PARTY.txt](../THIRD_PARTY.txt)，亦內嵌在離線 HTML。問號另有署名及連結。
- tools/words.mjs 固定兩份 20,000 筆資料的提交與 SHA-256，依小寫版的順序，用混合大小寫版交叉篩選、短字白名單與排除清單去除部分專名、縮寫和不適用詞，取不重複的 9,300 字分級。只在手動核對或重建字表時連網。一般建置及使用不抓取語料。

### 原創題庫與程式

- 本輪依使用者授權全新撰寫 30 篇故事（含 8 篇臺灣題材）與知識卡、20 篇行政文體模擬題、14 則程式碼練習、10 組商務模板及虛構資料。非官方試題或第三方摘錄。題庫、自有程式與文件的可授權部分依根目錄 LICENSE 採 MIT，保留 TaiOne 署名。使用者自訂文字未納入散布。
- 共用範本提供 MIT 文字、語系選擇及說明翻譯。使用庫內 SVG、系統字型和 Web Audio 合成音效，未新增執行時相依。Playwright 和 Edge 僅供本機驗收。統計沿用上節，離線版不含更新或統計。現行名稱與圖示見批次 334，舊圖示見批次 273。

### 舊版處置

- v001 至 v007 含來源權利未清的舊題庫和 [google-10000-english](https://github.com/first20hours/google-10000-english/blob/master/LICENSE.md) 衍生字表。舊標示不足以證明可整份採 MIT 散布。未追溯改寫授權。
- tools/blocked-versions.json 排除七版，從網站工作樹的 history 移除 v001 至 v006 檔案與索引項，v007 不再封存。舊版曾公開的 Git 歷史、已下載或快取的副本不因新版替換而消失。本機驗收不能代替正式站驗收。
