# typingTestEng 交接紀錄

- 本次發布目標 v002，分支 main。已驗證 18 份安裝檔及 Edge 本機繁中預填「英文打字測速」。已檢查程式語法、安裝檔與入口頁。 上線後核對公開目錄、正式快取與本機清單。

## 主畫面預設名稱

- 保留既有 10 種介面語言，安裝名稱跟隨目前介面。 設計和驗收以電腦、實體鍵盤為主，不套用 iPhone 手持判準。 名稱沿用公開目錄，啟動位置不隨語言改變。
- 更新 js/i18n.js 的 homeNames 或圖示後執行 node tools/home.mjs，重建 18 份安裝檔。 sw.js 快取各語系安裝檔。
- 本機共用清單已刷新。Edge 桌面驗證 Apple 名稱、瀏覽器解析的安裝檔、語言切換和斷網重開。 iPhone、iPad 及 Android 的實機新增、圖示文字與啟動仍待驗證。既有圖示不保證自動改名。本次主畫面名稱更新列入 v002，沿用 https://peterkuo.github.io/typingTestEng/ 的 main 根目錄部署。
