# 文献监测（dsh-lit-watch）

`dsh-lit-watch` 面向 DeepSeek Harness 提供 Crossref 文献增量监测：保存带时间窗口与可选过滤条件的命名检索，基于本地 `seen.json` 已见 DOI 库精确去重，只返回上次运行后新发表的条目，并导出 Markdown 简报与 SARIF 2.1.0 提示。

## 核心亮点

- **命名 Crossref 监测（`lit_watch_add`）**：保存 `query.bibliographic`、可选过滤条件（如 `type:journal-article`）、起始 `since` 日期与条数上限。
- **1 天重叠滑动窗口与错误隔离（`lit_watch_run`）**：查询 `api.crossref.org/works`，结合 6 小时 SHA-256 缓存与 1 天重叠窗口防止漏检延迟索引文献；单条监测超时或失败时独立报错、不推进 `lastRunAt`。
- **增量简报导出（`lit_watch_report`）**：汇总近期运行历史（默认最近 50 条）生成按监测分组的 Markdown 表格与 SARIF 2.1.0 记录。

## 快速安装

```bash
dsh plugin --profile <name> add dsh-research-core dsh-lit-watch
```

## 适用边界与隐私说明

- 仅限 HTTPS 连接 `api.crossref.org`，逐跳校验手动重定向，禁止 URL 凭据与自定义端口。
- 状态以本地 JSON/JSONL 存储在 `.lit-watch`（非 REP 证据记录），仅追踪 Crossref 书目元数据，不提供相关性或质量裁定。
