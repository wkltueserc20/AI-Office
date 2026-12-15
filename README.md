# AI Office

**把 Codex、Antigravity 和 Claude Code 的剩餘額度，變成辦公室裡看得見的體力和法力。**

[**▶ 立即試玩**](https://wkltueserc20.github.io/ai-office/)　·　[監控總覽](https://wkltueserc20.github.io/ai-office/?1)　·　[用量分析](https://wkltueserc20.github.io/ai-office/?2)　·　[在 Windows 執行](#在-windows-執行)

[![AI Office 像素辦公室，妙蛙種子、小火龍、傑尼龜和皮卡丘一起使出招牌動作](docs/screenshots/office.png)](https://wkltueserc20.github.io/ai-office/)

打開辦公室，按 **1** 讓全員使出招牌動作。想知道哪個工具還有額度？點一下同事的座位，選「看額度」就能查到剩餘比例和重置時間。

> 網頁版免安裝、免登入。畫面和下方截圖都使用模擬資料，重新整理即重置。要追蹤自己的使用量，請執行 Windows 桌面版。

## 一眼看懂三個工具的額度

每位同事頭上都有兩條狀態列。**紅色體力**代表本週剩餘額度，**藍色法力**代表五小時剩餘額度。數值越高，能用的額度越多。

| 同事 | 工具 | 看哪裡 |
| --- | --- | --- |
| 妙蛙種子 | Codex | 比較短期與每週額度，安排下一輪工作 |
| 小火龍 | Antigravity | 切換模型群組，查看各組的共享額度 |
| 傑尼龜 | Claude Code | 如果沒有五小時讀數，遊戲顯示 100%*，明細仍標為未提供 |

| [監控總覽](https://wkltueserc20.github.io/ai-office/?1) | [用量分析](https://wkltueserc20.github.io/ai-office/?2) |
| --- | --- |
| [![淺色監控總覽與各服務的剩餘額度、重置時間](docs/screenshots/monitor.png)](docs/screenshots/monitor.png) | [![深色用量分析，近七天 Token 長條圖與額度趨勢](docs/screenshots/usage.png)](docs/screenshots/usage.png) |
| 比較三個服務的額度與回補時間。 | 切換近 1、7 或 30 天，追蹤 Token 用量與額度變化。 |

## 從巡桌到布置辦公室

1. **巡桌**　點三位同事的座位，每桌得 1 星，巡完再得 3 星。
2. **送咖啡**　到右邊拿咖啡，送給今天還沒喝過的夥伴，再得 2 星。
3. **挑戰街機**　到左邊玩充電遊戲，游標進入金色區域時按空白鍵或點「充電」。
4. **逛裝飾店**　點星星餘額，換地毯、皇冠或窗台裝飾。台北時間每天午夜上架新品，錯過也能補買。

[![巡完三桌後，用六顆星星在裝飾店挑選每日新品與常設商品](docs/screenshots/shop.png)](https://wkltueserc20.github.io/ai-office/)

點地板移動，或用 **WASD / 方向鍵** 走到座位旁按 **E**。右上角可放大辦公室，按 **Esc** 返回。遊戲獎勵不影響真實額度，自動巡邏也不會代領星星。

<details>
<summary>十種動作與快捷鍵</summary>

選「動作」指定一位角色或全員，也可以直接點皮卡丘使出電光閃閃。

| 按鍵 | 動作 | 按鍵 | 動作 |
| --- | --- | --- | --- |
| 1 | 招牌絕活 | 6 | 喝咖啡 |
| 2 | 打招呼 | 7 | 打字 |
| 3 | 打哈欠 | 8 | 嚇一跳 |
| 4 | 歡呼 | 9 | 踏步 |
| 5 | 打瞌睡 | 0 | 思考 |

暫停動畫或啟用系統的減少動態效果時，角色會靜止。

</details>

## 在 Windows 執行

桌面版 **v1.4.5** 適用於 Windows x64。先安裝 Node.js 24，確認想監控的 CLI 已在本機登入，再執行以下指令。

```powershell
git clone https://github.com/wkltueserc20/AI-Office.git
cd AI-Office
npm ci
npm run build
npm start
```

如需產生免安裝版和安裝程式，執行 `npx electron-builder --win`，檔案會輸出到 `finalbuild`。

雙擊 AI-Office-Portable.exe，等候解壓並開啟主視窗。若想要固定安裝位置，改用 AI-Office-Setup.exe。兩者共用同一份本機資料，無須同時執行。此版本未簽署，Windows 可能提示發行者未知。正常使用不需要自行安裝 Node.js。需保留本機的 AI 工具及原有登入。

按右上角關閉會縮到系統匣。從熊圖示右鍵選「結束 AI Office」，或從系統設定退出。迷你視窗可拖曳並固定置頂。若啟用開機啟動，移動免安裝版前先取消。系統預設每五分鐘巡邏，設定可暫停。離線時可看最後紀錄，手動巡邏會呼叫本機 CLI，這些工具可能連線到各自的供應商。

## 讀懂資料

- Codex 使用 Windows npm 版 CLI 的 app-server，透過 account/read 與 account/rateLimits/read，按回傳的帳號信箱雜湊分開額度歷史。缺信箱時退回登入類型，可能合併不同帳號。只查目前使用者，不輪流登入。已登入不同帳號的桌面與 CLI 可能不同。
- Antigravity 呼叫 agy usage --json。首頁下拉選單可切換 Gemini 與 Claude / GPT，共享額度依供應商回報分組，與獨立 Claude Code 不同。未回傳重置時間時不推算。
- Claude Code 啟用背景查詢後，AI Office 每次巡邏會透過隱藏終端使用 Claude CLI 安全模式執行 /usage，僅取 Current week (all models) 與 Current session。不傳提示詞，不自動接受資料夾信任。只在 %LOCALAPPDATA%\\AI-Office\\usage-folder.txt 指定已信任目錄時執行。目錄變動、CLI 介面改版或登入過期都可能中斷更新。可在系統設定關閉。未提供的週期保持未知。
- 另一個來源是可提供 rate_limits 的工作階段。開啟「系統設定 → Claude Code 額度串接 → 設定串接」，確認後重開 Claude Code，等下一次正常工作時回報。不要為更新監控而額外發送請求。狀態列會收到 Claude 傳入的原始資料，只將五小時與七天的百分比和重置時間寫入 claude.json。狀態列由 AI Office 獨立輸出，不會執行 Ponytail。5h 與 7d 是剩餘比例，-- 表示該週期未回報。Waiting for quota 表示尚無有效額度。可用 Claude Code 的 /usage 手動對照。本版僅支援現有已驗證的指令格式或無狀態列，其他格式拒絕自動改寫。若 PowerShell 限制腳本執行，請還原。收到的最後數值會保留，請注意時間。
- **解除安裝前** 若有開啟 Claude 串接，請先到相同位置按「還原狀態列」再結束程式。若程式已移除，可重新開啟免安裝版還原。原設定保留於 %LOCALAPPDATA%\AI-Office\prior.json。請勿先移除資料目錄。
- Antigravity 與 Claude 的額度只按來源分組。切換帳號後會合併歷史。帳號頁可設定服務別名。百分比採保守整數顯示，點書桌或「查看明細」可查看較精確的數字及重置時刻。五小時和每週均為剩餘額度，灰條為舊讀數。
- 工作階段來自 .codex/sessions、.claude/projects。背景每 15 秒檢查，支援 Codex 的 JSONL 及壓縮 Zstandard 檔案，首次解壓可能需數分鐘。僅保存匿名識別、活動狀態、時間及用量統計，不複製對話。90 秒內的近期活動不等於仍在執行。已刪除的紀錄可能仍有統計快取。首次統計前的舊紀錄若已被移除則不計。
- 依台北日期加總 Codex 累積 Token 增量及 Claude 回覆用量（含快取）。分支、重試、截斷、重複紀錄與來源格式改變可能影響總數。這是本機使用估計，不可當作帳單。圖表天數以當天往前計算。額度預測採近一小時同週期內至少四次觀察、跨越至少十五分鐘，有下降才推算。重置資料缺失、過期或未達預測條件時不發出耗盡推估。

## 儲存與維護

資料位於 %LOCALAPPDATA%\AI-Office。office.db 是 SQLite 資料庫，包含額度、通知、偏好設定。stats.json 為工作統計。通知與讀數保留 95 天，分析與 CSV 取最近 31 天最多三萬筆。CSV 會含雜湊識別，請妥善保存。設定頁的備份只含資料庫，不含其他檔案。還原時先完整退出程式並保留目前副本，再將備份複製為 office.db。若要重建統計，退出後將 stats.json 改名備份再啟動。

## 開發

node verify.js 對隔離設定執行額度橋接測試。node check.js 會啟動真實桌面版、讀取目前 CLI、寫入巡邏資料、切換動畫與模型群組，並在本機產生測試快照，請勿公開 view 或含真實資料的截圖。

main.cjs 處理系統匣、視窗、通知及定時更新。preload.cjs 暴露本機 IPC。sources.cjs 讀取服務。office.cjs 以 SQLite 儲存快照。stats.cjs 在 Worker 中增量統計。ui.tsx、Playroom.tsx 與 world.ts 使用 React、Astryx 樣式變數及 Canvas 2D。無需常駐 HTTP 伺服器。圖表採 SVG，角色動作採像素繪製，字型使用本地 Noto Sans TC。

官方介面參考 [Codex](https://developers.openai.com/codex/app-server/) 與 [Claude Code](https://code.claude.com/docs/en/statusline)。

### 圖集與打包

遊戲使用 160 格透明角色圖，每位角色有 16 種姿勢及 4 組各 6 格的連續動畫。已有完整圖集可直接建置。若要從八張原圖重建，執行 `node import-sprites.js 原圖目錄`。

免安裝版使用每次啟動專屬的暫存目錄，避免重複開啟時移除正在使用的資源。更新 electron-builder 後，請重測連續啟動兩次，確認原視窗的圖集仍可載入。

`npm run package` 和 `npm run deploy` 會嘗試覆蓋維護者設定的本機發布路徑。一般建置請用上面的 electron-builder 指令。

### 建置網頁展示版

```powershell
npm run demo
node demo-test.js
node shop-test.js
```

發布 `dist-demo` 的內容與授權文字到個人網站的 `public/ai-office/`。主站的 Workbox 排除這個路徑，避免把展示頁導回主站首頁。示範資料由 `demo.ts` 在瀏覽器產生。請勿發布本機資料庫、測試快照或整個工作目錄。
