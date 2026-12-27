# dsh-lit-watch

**面向 DeepSeek Harness 的 Crossref 文献增量监测插件：保存带滑动时间窗口的命名检索，基于本地已见 DOI 库精确去重，并导出 Markdown / SARIF 2.1.0 简报。**

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]()

[English](README-en.md)

![dsh-lit-watch 在 DeepSeek Harness Web UI 中的真实工具结果卡片](docs/assets/dsh-lit-watch-tool-card-2026-12-13.png)

<!-- automd:npm-downloads -->
> npm 累计下载量：**3,109**（2026-11-08 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-lit-watch)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-lit-watch` 用于持续追踪 Crossref 书目检索中自上次运行以来真正新增的文献条目。它在本地 `.lit-watch` 目录维护命名监测任务、已见 DOI 库与精确查询 URL 历史，并一键生成 Markdown 简报与 SARIF 2.1.0 通知。

## 快速上手

在 DeepSeek Harness 配置中安装该插件：

```bash
dsh plugin --profile <name> add dsh-research-core dsh-lit-watch
```

使用 `lit_watch_add` 保存监测任务，调用 `lit_watch_run` 拉取增量更新，再通过 `lit_watch_report` 输出本轮新增文献简报。

## 核心能力

- **命名 Crossref 监测任务（`lit_watch_add`）**：保存 Crossref `query.bibliographic` 检索式、可选过滤条件（如 `type:journal-article`）、起始 `since` 日期与单次返回条数上限。
- **滑动窗口增量去重（`lit_watch_run`）**：查询 `api.crossref.org/works`，对照 `seen.json` 仅保留新 DOI；后续运行自动采用“上次成功日期 − 1 天”重叠窗口以防延迟入库遗漏，记录精确请求 URL 至 `runs.jsonl`，并在网络失败时隔离单任务、绝不推进失败任务的时间窗口。
- **Markdown 与 SARIF 2.1.0 简报（`lit_watch_report`）**：按监测任务生成新增文献表格（DOI、标题、年份、期刊）及标准 SARIF 2.1.0 提示。

## 工作原理

![dsh-lit-watch 增量去重与简报生成流程图](docs/assets/dsh-lit-watch-flow-v5-light.svg)

1. `lit_watch_add` 将监测配置持久化到 `<root>/watches.json`。
2. `lit_watch_run` 构造精确 Crossref 请求 URL，按需命中 6 小时 SHA-256 响应缓存（传入 `fresh: true` 可强制刷新），与 `<root>/seen.json` 差集去重，并将运行记录追加至 `<root>/runs.jsonl`。
3. `lit_watch_report` 汇总近期运行历史（默认最近 50 条）并渲染 Markdown 简报与 SARIF 2.1.0 报告。

## 命令、工具与界面

| 工具名 | 用途 |
| --- | --- |
| `lit_watch_add` | 创建或更新命名 Crossref 文献监测任务 |
| `lit_watch_run` | 执行监测查询、对照 `seen.json` 去重、推进滑动窗口并记录精确 URL |
| `lit_watch_report` | 根据近期运行记录渲染 Markdown 简报与 SARIF 2.1.0 提示 |

## 配置

缓存有效期、礼貌池 `mailto`、限速与重定向限制、监测数量上限及错误码说明，请参阅 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯 HTTPS 精确域名白名单**：仅连接 `api.crossref.org`，逐跳复核手动重定向，禁止 URL 携带凭据或自定义端口，且仅外发检索式文本。
- **本地 JSON 状态（非 REP 记录）**：所有状态保存在 `root` 下的 `watches.json`、`seen.json` 与 `runs.jsonl`；声明 `dsh-research-core` 仅为保持科研插件家族统一安装契约。
- **仅限 Crossref 与主动触发**：只返回 Crossref `select` 指定书目字段（不含全文、摘要或被引数），不包含邮件/Webhook 推送；新增条目不代表相关性或质量高低。

## 兼容性

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1` · Node.js `>=24.9.0 <25 || >=26.13.1` · 系统：Windows / macOS / Linux · 许可证：Apache-2.0
<!-- automd:compat -->

## 扩展与进阶

- **定时文献速递**：可结合宿主定时任务周期性调用 `lit_watch_run` 与 `lit_watch_report`，自动汇总每周或每日新发表文献。

## FAQ

**如果某次 `lit_watch_run` 遇到 Crossref 超时会丢失期间的新论文吗？**
不会。失败任务会在 `runs[].error` 中单独报告且不更新 `lastRunAt`，下次运行会自动补查该时间段。

**为什么后续运行要将窗口起点往前多回溯 1 天？**
1 天重叠窗口可覆盖延迟入库的文献，同时由 `seen.json` 自动过滤掉重叠区间内的重复 DOI。

## 生态与互操作

`dsh-lit-watch` 与 `dsh-lit-harvest`、`dsh-cite-verify`、`dsh-retraction-watch` 共同构成 PerryLink 科研文献追踪工作流。完整 99 个插件目录请参阅 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm test
pnpm build
```

基于 [Apache-2.0 许可证](LICENSE) 开源。社区插件，与 DeepSeek 官方无关。

<!-- automd:footer -->
