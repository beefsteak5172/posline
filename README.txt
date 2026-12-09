posline_all_v48 — 一包全掌握
==============================
先開：posline-main/hub.html（全掌握中心）
  → 後端即時狀態（版本／LINE點餐開關／菜單版本／今日營業／最早取餐）
  → 所有頁面入口、檔案放哪裡對照

資料夾
  GAS_後端/LineAll.gs        → Apps Script「程式碼.gs」整份貼上，新版本部署
                               之後執行 v24_selfCheck、v25_selfCheck 確認「全部生效」
  POS_店內使用/1.html        → 店內電腦（POS）
  posline-main/              → GitHub Pages（beefsteak5172/posline）整個內容覆蓋
      hub.html               ← 新：全掌握中心
      control_board.html     ← 總看板（頁尾已加「全掌握中心」連結）
      index / progress / store / kiosk / kitchen_board / tool_orders ...
      img/qrBeef.jpg           ← LINE 好友 QR 圖（index.html 會讀取）

注意
  - README.txt 放在解壓後的套件根目錄，與 GAS_後端、POS_店內使用、posline-main 同一層。
  - GitHub Pages 請上傳 posline-main 資料夾「裡面的全部內容」到儲存庫根目錄。
  - QR 圖在 GitHub 儲存庫中的位置必須是 img/qrBeef.jpg。
    網址：https://beefsteak5172.github.io/posline/img/qrBeef.jpg
  - 不要只部署 ZIP 外層散裝的 HTML/JS；完整網站頁面在 posline-main 資料夾。
  - 發布順序：先更新並部署 GAS，再更新 GitHub Pages；新版點餐頁的送單去重需搭配新版 GAS。
  - 更新前先備份 POS 資料。更新後重新登入店內看板，並實際測試一張測試單及備份還原流程。
  - 餐點完成通知由 customer-push-sw.js 顯示；同一網站路徑下開著 index/store/kiosk 等頁面也會出現系統通知。
    每台裝置仍須先在 LINE 點餐/進度流程完成推播登記並允許通知；瀏覽器或作業系統也須支援推播。
  - 已移除程式寫入日誌的管理密鑰輸出；部署端仍需輪替曾記錄過的 LINE_MENU_KEY，並更新使用該密鑰的管理設定。
  - tool_orders.html 使用的 /api/gas proxy 程式不在本套件內；目前其密碼仍透過 URL 傳送，需取得 proxy 原始碼後另行改為 POST。
  - LineAll.gs 內舊版函式被檔尾 v24 區塊同名函式覆蓋（設計如此），改函式請改檔尾那份。
  - 三處（GAS／GitHub／POS）版本不一致最常出事，改完先看 hub.html 的「後端版本」。
