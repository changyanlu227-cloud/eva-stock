# EVA·STOCK ／ 福音戰士看盤終端

> NERV MARKET WATCH —— 單檔 HTML 看盤工具，監看 **台指期夜盤 ・ 台積電 ADR ・ 費城半導體 ・ NVIDIA**，
> 福音戰士（EVA）風格介面，跌達警戒線時彈出「使徒、突襲來！」／「緊急撤離」全畫面警告。

![Dashboard](assets/01-dashboard.jpeg)

## 警告系統

| 條件 | 警告 |
|---|---|
| 任一站跌幅 ≥ **5%** | 🟡 **使徒、突襲來！**（ANGEL ATTACK）琥珀色覆蓋層 |
| 任一站跌幅 ≥ **8%** | 🔴 **緊急撤離**（EMERGENCY EVACUATION）紅色閃爍＋全頁震動 |

- Hits 清單依跌幅排序；ESC 或按鈕關閉；跌幅回到警戒線內**自動解除**
- 每張卡片另有獨立警戒標籤與 MAGI 決議（承認 APPROVE ／ 否決 REJECT ／ 全票否決 VETO）
- AT FIELD 能量條隨最深跌幅下降

![Alert](assets/02-alert-evacuation.jpeg)

## 背景音效

| 市場狀態 | 音效／影片 |
|---|---|
| 四檔全綠（0 跌） | `001.mp3` 循環 |
| 恰 1 檔紅（1 跌） | `002.mp3` 循環 |
| 2~4 檔紅（2~4 跌） | `004.mp4` 置中影片窗循環（002 停、004 自帶聲音） |
| （保留） | `003.mp3` 暫不使用 |

- 升級階梯：0 跌→001、1 跌→002、2~4 跌→004 影片接管；回到 0~1 跌影片取消撥放、音效規則恢復
- 004 影片窗預設在**畫面中下方**、可拖曳移動（隱藏／再出現時保留位置）
- **CLOSE ✕**：影片窗右上角可關閉影片→背景音樂依跌檔數接續（2~4 跌落回 `002.mp3`）；跌回 0~1 自動重置關閉態，下輪 2~4 跌影片可再出現
- **MUSIC ⏸ PAUSE／▶ RESUME**（快捷鍵 **M**）：音樂總開關，暫停／恢復背景樂＋影片聲音；暫停時按鈕轉琥珀色
- **常駐循環**播放、市場狀態切換時換檔；autoplay 被瀏覽器擋時，首次點擊／按鍵後續播

## 看盤內容

| 卡片 | 資料源 | 內容 |
|---|---|---|
| 台指期 夜盤 | 期交所 `quotesApi`（objId 12／2） | 夜盤即時價、漲跌點數、近月契約、成交量、**日盤收盤對比・夜vs日差額**、日盤/夜盤時段自動判斷 |
| 台積電 ADR | Yahoo Finance `TSM` | 即時價、漲跌、前收基準、當日 5 分鐘走勢圖、盤前/正常盤/盤後狀態 |
| 費城半導體指數 | Yahoo Finance `^SOX` | 同上 |
| NVIDIA | Yahoo Finance `NVDA` | 同上 |

- 每 **30 秒**自動更新；`R` 鍵手動更新；台北／紐約／在場三時鐘與更新倒數
- 台指期夜盤走勢圖以 localStorage 每 30 秒取樣累積（含日盤收盤基準線）
- 右下角 **NERV CAM**：三支 EVA GIF 隨機播放（載入random、16–40 秒自動輪播、點擊手動切換）

![NERV CAM](assets/03-nerv-cam.jpeg)

## Hugging Face Space

- Space：https://huggingface.co/spaces/Changeyan/eva-stock
- Live：https://changeyan-eva-stock.static.hf.space/
- 採 **Static Space**（2026 起 free 帳號的 Docker／Gradio Space 需 PRO）：純前端單檔 `index.html`，
  資料改走瀏覽器端 proxy  races 链，無需伺服器

![HF Live](assets/04-hf-live.jpeg)

## 快速開始

```bash
node _serve.cjs
# 開啟 http://127.0.0.1:8123/eva-stock.html
```

`_serve.cjs` 是附帶的本地伺服器：

- `/quote`：伺服器端一次聚合期交所＋Yahoo 全部來源，**徹底繞開瀏覽器 CORS 與 rate limit**（页面優先走這條）
- `/proxy?url=`：通用反向代理備援
- 沒開伺服器時（或 HF Static Space 上），頁面改走**並行 races** 容錯鏈逐卡抓取：
  直連 → `r.jina.ai` → allorigins → codetabs → 本地 proxy，**先通先贏**
  （2026-12 实测：corsproxy.io／cors.lol 已需 API key、cors-anywhere 需啟用、thingproxy 已死，故移除；
  jina 免 key 但會包 `Title:/URL Source:` 標頭，抓取後會砍到第一個 `{`／`[` 再解析）

## 技術備註

- 單檔 HTML＋ Vanilla JS＋ Canvas，無建置步驟
- 字型：Orbitron／Share Tech Mono／Noto Sans TC（Google Fonts，離線時回退系統字型）
- 六角形 AT FIELD 背景、掃描線、glitch 標題皆為 inline SVG／CSS，無外部圖片依賴
- 支援 RWD 與 `prefers-reduced-motion`

## 錯誤記錄（耕莘表）

踩過的坑以 **GitHub Issues** 累加：https://github.com/changyanlu227-cloud/eva-stock/issues

| Issue | 錯誤 | 狀態 |
|---|---|---|
| [#1](https://github.com/changyanlu227-cloud/eva-stock/issues/1) | HF Static Space CORS 容錯鏈全滅、看板卡「起動中…」 | ✅ 已修復（並行 races＋jina） |
| [#2](https://github.com/changyanlu227-cloud/eva-stock/issues/2) | `_shot.cjs` 無人機 Edge 視窗常駐桌面、garden 頁「自己開」（含 session restore） | ✅ 已修復（自己起的 Edge 自己收） |
| [#3](https://github.com/changyanlu227-cloud/eva-stock/issues/3) | HF git push 拒收 binary mp3（pre-receive declined） | ✅ 避開（binary 一律走 `hf upload`／Xet） |
| [#4](https://github.com/changyanlu227-cloud/eva-stock/issues/4) | 本地伺服器殭屍進程：port 半死、請求無回應；reload 失敗讓**舊 DOM（含拖曳殘留）被當新版本量測**，誤判影片窗位置偏 72% | ✅ 避開（CommandLine 比對殺進程重啟；量測前先確認 ready） |
| [#5](https://github.com/changyanlu227-cloud/eva-stock/issues/5) | 影片 Range 串流客户端斷流：`res` 噴 error uncaught 致 `_serve.cjs` 整包死（exit 255／半死殭屍） | ✅ 已修復（串流護欄＋uncaughtException 兜底，`225a547`） |

## 免責

資料源為期交所與 Yahoo Finance 公開 API，僅供看盤參考，不是投資建議。