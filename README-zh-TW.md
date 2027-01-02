# dsh-lit-watch

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**面向 DeepSeek Harness 的 Crossref 文獻增量監測外掛：保存帶滑動時間視窗的命名檢索、對照本機已見 DOI 庫去重，並匯出 Markdown／SARIF 2.1.0 簡報。**

![dsh-lit-watch 工具結果卡片](docs/assets/dsh-lit-watch-tool-card-2026-12-13.png)

### 先試這一句

> 使用 `lit_watch_add` 新增一個命名 Crossref 監測，透過 `lit_watch_run` 執行增量比對，再用 `lit_watch_report` 產生 Markdown／SARIF 簡報。

## 概述

`dsh-lit-watch` 追蹤已保存的 Crossref 書目檢索自上次執行以來的新發表文獻，並僅回傳新增條目。外掛在 `.lit-watch` 下持久化命名監測、本機已見 DOI 庫與精確 URL 執行歷史，並輸出精簡的 Markdown 簡報與 SARIF 2.1.0 記錄。

## 快速開始

在 DeepSeek Harness 設定檔中安裝：

```bash
dsh plugin --profile <name> add dsh-research-core dsh-lit-watch
```

以 `lit_watch_add` 建立監測、以 `lit_watch_run` 執行單一或全部監測，並以 `lit_watch_report` 渲染最新增量簡報。

## 核心能力

- **命名 Crossref 監測（`lit_watch_add`）**：保存 Crossref `query.bibliographic` 查詢字串、選用篩選條件（如 `type:journal-article`）、起始 `since` 日期與列數上限。
- **滑動視窗增量比對（`lit_watch_run`）**：查詢 `api.crossref.org/works`，過濾 `seen.json` 已記錄的 DOI，後續視窗自動重疊 1 天（`上次成功日期 − 1 天`）以防漏檢延遲索引文獻，將精確查詢 URL 寫入 `runs.jsonl`，並對單一監測的網路錯誤做隔離、不推進失敗監測的時間點。
- **Markdown 與 SARIF 2.1.0 簡報（`lit_watch_report`）**：將各監測的新增條目格式化為 Markdown 表格（DOI、標題、年份、期刊／會議）並附帶 SARIF 2.1.0 記錄。

## 運作流程

![dsh-lit-watch 增量比對與簡報流程](docs/assets/dsh-lit-watch-flow-v5-light.svg)

1. `lit_watch_add` 將監測定義保存至 `<root>/watches.json`。
2. `lit_watch_run` 組裝精確 Crossref URL、檢查 6 小時 SHA-256 回應快取（除非指定 `fresh: true`）、將回傳 DOI 與 `<root>/seen.json` 比對，並將執行中繼資料附加至 `<root>/runs.jsonl`。
3. `lit_watch_report` 將近期執行紀錄（預設最近 50 筆）渲染為 Markdown 簡報與 SARIF 2.1.0 報告。

## 指令、工具與介面

| 工具 | 用途 |
| --- | --- |
| `lit_watch_add` | 建立或覆寫命名 Crossref 書目監測（含選用篩選與 `since` 日期） |
| `lit_watch_run` | 執行已保存監測、與 `seen.json` 增量去重、更新滑動視窗並記錄精確 URL |
| `lit_watch_report` | 將近期監測執行結果渲染為 Markdown 簡報與 SARIF 2.1.0 記錄 |

## 設定

快取 TTL、禮貌池 `mailto`、速率限制、重新導向上限、監測數量上限與錯誤碼詳見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **僅限 HTTPS 精確主機白名單**：僅連線至 `api.crossref.org`，逐跳重新驗證手動重新導向、禁止 URL 含憑證或自訂連接埠，僅傳送查詢字串。
- **本機 JSON 狀態（非 REP 紀錄）**：狀態保存在 `root` 下的 `watches.json`、`seen.json` 與 `runs.jsonl`；`dsh-research-core` 僅作為家族統一 peer 契約宣告。
- **僅限 Crossref 且由呼叫端觸發**：僅追蹤 Crossref 書目中繼資料（不含全文、摘要、引用數或推送 webhook）；視窗內出現新 DOI 不代表相關性或品質評定。

## 相容性

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（相容 `0.4.1-alpha.1` PTC 預設模式）· Node.js `^24.22.3 || >=26.13.1` · 作業系統：Windows / macOS / Linux · 授權：Apache-2.0

## 擴充與進階用法

- **排程簡報**：搭配宿主的定期排程執行 `lit_watch_run` 與 `lit_watch_report`，即可每週或每日收到新收錄論文簡報。

## 常見問題

**若 `lit_watch_run` 期間 Crossref 逾時會怎樣？**
錯誤會按監測獨立回報於 `runs[].error`，且該監測的 `lastRunAt` 保持不變，下次執行會自動補齊遺漏區間。

**為何每次後續執行都會從 `lastRunAt` 往前減 1 天？**
1 天重疊視窗可確保延遲索引的論文不會漏掉，而 `seen.json` 會自動去除重複項目。

## 生態與互通

`dsh-lit-watch` 與 `dsh-lit-harvest`、`dsh-cite-verify`、`dsh-retraction-watch` 互補。完整外掛家族見 [docs/family.md](docs/family.md)。

## 開發與授權

```bash
pnpm install
pnpm test
pnpm build
```

採用 [Apache-2.0 License](LICENSE) 授權。社群外掛，與 DeepSeek 無官方隸屬關係。
