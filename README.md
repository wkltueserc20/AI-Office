# AI Office 1.4.5 · Windows x64

此版 electron-builder 在 unpackDirName 為 true 時才會省略 UNPACK_DIR_NAME，讓 NSIS 使用每次啟動專屬的 $PLUGINSDIR。更新打包工具後請重測連續啟動兩次，確認第一次啟動的 resources/app/dist 仍存在。角色圖集和四張待機圖也已內嵌，切換頁面會沿用已載入的圖集。

## 像素辦公室

操控皮卡丘老闆，拜訪妙蛙種子（Codex）、小火龍（Antigravity）和傑尼龜（Claude Code）。角色採用使用者提供的八張 Gemini 圖集。執行 node import-sprites.js 原圖目錄 可重建 sprites/team 下的 160 張透明 PNG 和 sprites/team.png。每隻角色有 16 個表情姿勢，後接踏步、打字、跳躍、休息各 6 格。圖集每排十格，每格 192 × 192。

按「動作」選擇全員或個別角色。數字鍵 1 至 8 依序為招牌絕活、打招呼、打哈欠、歡呼、打瞌睡、喝咖啡、打字和嚇一跳。9 是踏步，0 是思考。點皮卡丘可直接使出電光閃閃。暫停或啟用系統減少動態效果時，角色會靜止。

開啟 D:\自已做的ai\AI-Office.exe。日後更新同一路徑即可。若有舊版常駐請從系統匣退出。右上角的放大鍵切換遊戲模式，Esc 回到原版面。

在地板點一下可走動，也可用 WASD 或方向鍵，靠近後按 E。點三個座位完成今日巡桌。角色上方的體力顯示本週剩餘額度，法力顯示五小時剩餘額度。Claude Code 缺少五小時讀數時，僅遊戲法力顯示 100%*，真實讀數優先。舊表示上次讀數，待表示尚未取得。對話的「看額度」會開啟監控資料。自動巡邏只更新監控，不代領遊戲獎勵。

每天初次拜訪每桌得 1 星，巡完三桌再得 3 星。到右邊拿咖啡，送給當天沒喝過的夥伴可再得 2 星。左邊的街機有五次充電機會，游標進入金色區域時按空白鍵或點「充電」。星星可用來換地毯、皇冠及獎盃。遊戲進度與偏好存於本機資料庫；每日任務於台北午夜更新。遊戲不改變真實額度。音效預設關閉，可切換光線、暫停角色動畫或從設定選擇只顯示資料。

## 發布

在本機執行 npm run package 會在打包成功後自動發布，亦可用 npm run deploy 複製已打包的版本。只更新 D:\自已做的ai\AI-Office.exe。流程先驗證暫存副本，再覆蓋並複查 SHA-256。舊版 1.1.0 已在專案 release 留存，D 槽同版舊檔僅在雜湊吻合時移除。

## 啟動與退出

雙擊 AI-Office-Portable.exe，等候解壓並開啟主視窗。若想要固定安裝位置，改用 AI-Office-Setup.exe。兩者共用同一份本機資料，無須同時執行。此版本未簽署，Windows 可能提示發行者未知。正常使用不需要自行安裝 Node.js。需保留本機的 AI 工具及原有登入。

按右上角關閉會縮到系統匣。從熊圖示右鍵選「結束 AI Office」，或從系統設定退出。迷你視窗可拖曳並固定置頂。若啟用開機啟動，移動免安裝版前先取消。系統預設每五分鐘巡邏，設定可暫停。離線時可看最後紀錄，手動巡邏會呼叫本機 CLI，這些工具可能連線到各自的供應商。

## 讀懂資料

- Codex 使用 Windows npm 版 CLI 的 app-server，透過 account/read 與 account/rateLimits/read，按回傳的帳號信箱雜湊分開額度歷史。缺信箱時退回登入類型，可能合併不同帳號。只查目前使用者，不輪流登入。已登入不同帳號的桌面與 CLI 可能不同。
- Antigravity 呼叫 agy usage --json。首頁下拉選單可切換 Gemini 與 Claude / GPT，共享額度依供應商回報分組，與獨立 Claude Code 不同。未回傳重置時間時不推算。
- Claude Code 在這台電腦已啟用背景查詢。AI Office 每次巡邏會透過隱藏終端使用 Claude CLI 安全模式執行 /usage，僅取 Current week (all models) 與 Current session。不傳提示詞，不自動接受資料夾信任。只在 %LOCALAPPDATA%\\AI-Office\\usage-folder.txt 指定已信任目錄時執行。目錄變動、CLI 介面改版或登入過期都可能中斷更新。可在系統設定關閉。未提供的週期保持未知。
- 另一個來源是可提供 rate_limits 的工作階段。開啟「系統設定 → Claude Code 額度串接 → 設定串接」，確認後重開 Claude Code，等下一次正常工作時回報。不要為更新監控而額外發送請求。狀態列會收到 Claude 傳入的原始資料，只將五小時與七天的百分比和重置時間寫入 claude.json。狀態列由 AI Office 獨立輸出，不會執行 Ponytail。5h 與 7d 是剩餘比例，-- 表示該週期未回報。Waiting for quota 表示尚無有效額度。可用 Claude Code 的 /usage 手動對照。本版僅支援現有已驗證的指令格式或無狀態列，其他格式拒絕自動改寫。若 PowerShell 限制腳本執行，請還原。收到的最後數值會保留，請注意時間。
- **解除安裝前** 若有開啟 Claude 串接，請先到相同位置按「還原狀態列」再結束程式。若程式已移除，可重新開啟免安裝版還原。原設定保留於 %LOCALAPPDATA%\AI-Office\prior.json。請勿先移除資料目錄。
- Antigravity 與 Claude 的額度只按來源分組。切換帳號後會合併歷史。帳號頁可設定服務別名。百分比採保守整數顯示，點書桌或「查看明細」可查看較精確的數字及重置時刻。五小時和每週均為剩餘額度，灰條為舊讀數。
- 工作階段來自 .codex/sessions、.claude/projects。背景每 15 秒檢查，支援 Codex 的 JSONL 及壓縮 Zstandard 檔案，首次解壓可能需數分鐘。僅保存匿名識別、活動狀態、時間及用量統計，不複製對話。90 秒內的近期活動不等於仍在執行。已刪除的紀錄可能仍有統計快取。首次統計前的舊紀錄若已被移除則不計。
- 依台北日期加總 Codex 累積 Token 增量及 Claude 回覆用量（含快取）。分支、重試、截斷、重複紀錄與來源格式改變可能影響總數。這是本機使用估計，不可當作帳單。圖表天數以當天往前計算。額度預測採近一小時同週期內至少四次觀察、跨越至少十五分鐘，有下降才推算。重置資料缺失、過期或未達預測條件時不發出耗盡推估。

## 儲存與維護

資料位於 %LOCALAPPDATA%\AI-Office。office.db 是 SQLite 資料庫，包含額度、通知、偏好設定。stats.json 為工作統計。通知與讀數保留 95 天，分析與 CSV 取最近 31 天最多三萬筆。CSV 會含雜湊識別，請妥善保存。設定頁的備份只含資料庫，不含其他檔案。還原時先完整退出程式並保留目前副本，再將備份複製為 office.db。若要重建統計，退出後將 stats.json 改名備份再啟動。

## 開發

在 Windows x64 使用 Node.js 24，解壓原始碼後執行 npm ci、npm run build、npm start。npm run package 輸出到 finalbuild。node verify.js 對隔離設定執行額度橋接測試。node check.js 會啟動真實桌面版、讀取目前 CLI、寫入巡邏資料、切換動畫與模型群組，並在本機產生測試快照，請勿公開 view 或截圖。

main.cjs 處理系統匣、視窗、通知及定時更新。preload.cjs 暴露本機 IPC。sources.cjs 讀取服務。office.cjs 以 SQLite 儲存快照。stats.cjs 在 Worker 中增量統計。ui.tsx、Playroom.tsx 與 world.ts 使用 React、Astryx 樣式變數及 Canvas 2D。無需常駐 HTTP 伺服器。圖表採 SVG，角色動作採像素繪製，字型使用本地 Noto Sans TC。

官方介面參考 [Codex](https://developers.openai.com/codex/app-server/) 與 [Claude Code](https://code.claude.com/docs/en/statusline)。


## 每日裝飾

裝飾店自 2026-12-15 起按台灣日期每天上架一件，較早商品可翻頁補買。裝飾用星星解鎖，擺在辦公室中間窗台，一次展示一件。每日新品由本機日期算出，不需網路或排程。

## GitHub Pages 互動展示

https://wkltueserc20.github.io/ai-office/

執行 npm run demo 後，以 node demo-test.js 驗證 dist-demo。只發布 dist-demo 和授權文字至網站的 public/ai-office/。勿發布 view、測試截圖、資料庫或工作目錄。主站的 Workbox 排除 ai-office 路徑，避免接管子頁。示範數值由 demo.ts 在瀏覽器生成，重新整理即清除遊戲與設定。桌面版使用原有的 npm run build。
