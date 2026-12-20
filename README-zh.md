<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-lit-watch/main/docs/assets/dsh-lit-watch-tool-card-2026-12-13.png" width="100%" alt="dsh-lit-watch 真实工具结果卡片：DeepSeek Harness Web UI 中 lit_watch_report 工具调用展开后的输入参数与真实输出">

<sub>真实截图（2026-12-13，DSH <code>dsh-v0.3.0-rc.1</code>）：Web UI 对 <code>lit_watch_report</code> 工具结果的真实渲染——对一次真实 Crossref 检索的 Markdown 摘要：查询 <code>retrieval-augmented generation citation attribution</code>，9115 条命中中 5 条新 DOI、已见 5 条。该次运行真的从临时状态目录查询了 api.crossref.org；会话由工具真实输出构造成宿主校验通过的 v4 fixture，非示意图。</sub>

# dsh-lit-watch

当前版本 `0.1.15`。

**这次检索相比上次新增了什么——而且只报新增。**

*保存带时间窗口的 Crossref 文献检索；用已见 DOI 库保证重复运行只返回真正新增的条目；输出 Markdown 摘要 + SARIF。*

[English](README.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]()

</div>

---

## 它做什么

- **`lit_watch_add`** — 保存一个具名监视项：Crossref `query.bibliographic` 查询串、可选的额外过滤条件（`type:journal-article`）、固定的 `since` 日期和返回行数。
- **`lit_watch_run`** — 查询 Crossref，只保留本地已见库中没有的 DOI，记录实际使用的 URL，推进时间窗口，并追加写入 `runs.jsonl`。网络失败会按监视项分别报告，且**不会推进**该监视项。
- **`lit_watch_report`** — Markdown 摘要（每个监视项一张表）+ 针对新增条目的 SARIF 2.1.0 提示。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-lit-watch/main/docs/assets/dsh-lit-watch-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-lit-watch/main/docs/assets/dsh-lit-watch-flow-v5-light.svg" width="100%" alt="dsh-lit-watch 结构图：保存的 Crossref 检索加 since 窗口拼成一个 api.crossref.org/works URL，新 DOI 与本地已见库做差异比较，运行连同实际 URL 追加进 runs.jsonl，最后渲染 Markdown 摘要与 SARIF；失败按监视项报告且不推进窗口">
</picture>

*结构：查询 → 差异 → 记录；`runs[]` 与摘要 + SARIF 是两条输出，已见库是重复运行只返回真正新增条目的关键。图内只有工具名与字段名，五语共用同一张结构图。*

## 已验证的数据源能力

`GET /works?query.bibliographic=…&filter=from-pub-date:…&rows=…&select=…` 已于 2026-11-08 在线验证（HTTP 200，`total-results` 与条目均可解析）。插件严格使用这一请求形式；每次运行都会保存 URL，以便摘要可以复现。

## 它不做什么

- **不做相关性判断。** 监视项是 `日期窗口 × 查询`；新增 ≠ 重要，而且受 Crossref 收录范围与更新延迟影响。
- **不取全文、不取摘要、不取被引次数。** 只返回 `select` 中请求的字段。
- **不做邮件/webhook 告警。** 运行由调用方驱动（宿主调度器或用户）。
- **不接 Crossref 以外的来源。** PubMed/arXiv/CNKI 监视不在范围内。
- **不写 REP 证据。** 状态保存在本地 JSON（`watches.json`、`seen.json`、`runs.jsonl`），不是 REP 记录；这一点明确说明，不做暗示。

## 时间窗口

- 监视项首次运行：除非该监视项设置了 `since`，否则不带 `from-pub-date`。
- 后续运行：`since = 上次成功运行日期 − 1 天`（重叠一天），这样晚收录的文献不会被漏掉；已见库会去掉重叠产生的重复项。
- 运行失败时 `lastRunAt` 保持不变，因此下次运行会重新覆盖这段时间，而不是直接跳过。

## 工具

### `lit_watch_add`

`{ name, query, filter?, since?, rows?, replace? }` → `{ ok, watch }`.

### `lit_watch_run`

`{ name?, fresh? }` → `{ ok, runs, totalNew, warnings }`.

### `lit_watch_report`

`{ runs? }`（默认：取历史中最近 50 条）→ `{ ok, markdown, sarif }`.

### 错误码

工具失败：`INVALID_INPUT` · `WATCH_UNKNOWN` · `WATCH_EXISTS` · `LIMIT` · `STORE_ERROR`。

每个监视项的运行错误（位于 `runs[].error` 内）：`blocked_host` · `invalid_url` · `too_many_redirects` · `timeout` · `http_error` · `invalid_response` · `network_error`。

## 兼容性与安装

| | |
|---|---|
| DeepSeek Harness | `dsh-v0.3.0-rc.4`（最近核验 2026-12-18）；`engines.dsh`：`>=0.2.1-0 <0.4.0-0 \|\| >=0.2.2-0 <0.4.0-0 \|\| >=0.2.3-0 <0.4.0-0`；DSH peer 包范围见 `package.json`。 |
| Node | `^22.19.0 \|\| >=24.9.0`（实测 `24.22.1`），仅 ESM |
| Peer 依赖 | `@perrylink/dsh-research-core ^0.1.0`、`@deepseek-ai/cordis ^4.0.5-alpha.1 || ~4.2.0-alpha.3`、`@deepseek-ai/dsh-tools`、`@deepseek-ai/schemastery ^3.18.5-alpha.1 || ~3.20.0-alpha.3` |
| 运行时依赖 | **零** |

```sh
dsh plugin --profile <name> add @perrylink/dsh-research-core dsh-lit-watch
dsh --profile <name> --dump-config | grep dsh-lit-watch
```

> **家族统一 peer 说明：** 尽管本包运行时不 import，`@perrylink/dsh-research-core` 仍作为 peer 声明，以保证整个研究插件家族使用同一套安装契约。

## 配置

| 键 | 默认值 | 含义 |
|---|---|---|
| `enabled` | `true` | `false` 时不挂载任何内容 |
| `root` | `.lit-watch` | 监视项、已见库、运行历史、缓存 |
| `userAgent` / `mailto` | `dsh-lit-watch/0.1.0 …` / — | Crossref polite pool |
| `timeoutMs` / `minIntervalMs` | `15000` / `150` | 请求超时与频率下限 |
| `retries` / `maxRedirects` | `1` / `3` | 有界重试/重定向 |
| `cacheTtlMs` | `21600000` | 6 小时响应缓存（`fresh` 可绕过） |
| `maxResults` / `maxWatches` | `100` / `50` | 行数上限与监视项上限 |

## 安全边界

- 仅 HTTPS，精确 host 白名单（`api.crossref.org`），手动跟随重定向并逐跳重新校验。
- URL 中不含凭据，不使用自定义端口；除查询文本外不发送任何用户数据。
- 非 2xx 状态和非 JSON 响应体会让该监视项失败，而不是被当成空结果；响应缓存以实际 URL 的 SHA-256 为键。
- 监视文件是本地 JSON；只在 `root` 下写入。

## 评测

![dsh-lit-watch：仓库自身构建与测试门禁的真实运行——TypeScript 构建、5 个测试文件、包面校验，全部离线](https://raw.githubusercontent.com/PerryLink/dsh-lit-watch/main/docs/assets/dsh-lit-watch-demo.gif)

*示意渲染（Illustrative mockup）：由真实命令输出渲染的示意帧，不是真实截图。*

*动图是仓库自身 `pnpm run build` → `pnpm test` → `pnpm run verify:package` 的真实 stdout（离线 fixture、不联网；2026-11-21 复跑）。测试套件共 5 个文件、31 个测试，全部通过。*

**31 个测试**：URL 构造（查询、组合过滤、mailto）、日期/名称校验（含不存在的日历日期）、条目解析（DOI/标题必填，年份/期刊/作者）与畸形响应拒绝、大小写不敏感的差异比较、运行时三次运行的去重（2 → 0 → 1 条新增）及窗口推进、精确 URL 缓存命中、`fresh` 绕过与拒绝缓存畸形响应体、本地网络故障隔离（窗口不推进）、监视项替换/未知/上限、损坏存储拒绝、摘要 + 历史、HTTP 边界（白名单、逐跳重定向复验、重定向上限、非 2xx 拒绝、429 重试、超时、限速）、工具 schema、add→run→report 端到端、失败分支、插件契约、包契约。

不宣称任何基准成绩：其价值在于对固定已见库做差异比较的正确性，测试已经把这一点固定下来；没有人工标注的相关性语料。

README 的 hero 已换成**真实工具结果截图** <code>docs/assets/dsh-lit-watch-tool-card-2026-12-13.png</code>：会话 fixture 由工具的真实输出经 <code>make-session.mjs</code> 构造并通过宿主 v4 读取器校验，再由隔离 <code>DSH_HOME</code> 中的 DSH <code>dsh-v0.3.0-rc.1</code> Web UI 渲染、Playwright 以 1440×900 截图（2026-12-13；采集管线见 <a href="https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md"><code>00-live/fleet-2026-12-13/assets/toolview-capture/README.md</code></a>）。输入构造依据记录在 <code>capture.json</code> 的 <code>input_constructed</code>/<code>input_construction</code> 字段；旧的可视素材（原 hero、结构图、演示 GIF）保留在 <code>docs/assets/</code> 供外链使用。

## 已知限制（v0.1）

- `query.bibliographic` 的排序由 Crossref 决定；监视项可能漏掉排在 `rows` 之外的相关条目。
- 除原样透传 Crossref `filter` 外，不提供 ORCID/机构过滤。
- 不按标题去重（无 DOI 的记录按设计跳过）。
- 已见库会随每个新 DOI 增长；v0.1 没有自动清理机制。

## 许可

Apache-2.0。运行时零第三方代码。

## 家族与致谢

<details>
<summary>展开全部插件</summary>

| 插件 | 状态 |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 已退役 — 见仓库 README |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 已冻结 — 见仓库 README |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 已退役 — 见仓库 README |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 已退役 — 见仓库 README |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
