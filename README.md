# dsh-lit-watch

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Incremental Crossref literature monitoring for DeepSeek Harness: save named queries with sliding time windows, diff against a local seen-DOI store, and export Markdown/SARIF 2.1.0 digests.**

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![Node](https://img.shields.io/badge/node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?style=flat-square&labelColor=2B3245)]()

![dsh-lit-watch real tool-result card in DeepSeek Harness Web UI](docs/assets/dsh-lit-watch-tool-card-2026-12-13.png)

<!-- automd:npm-downloads -->
> npm 累计下载量：**3,109**（2026-11-08 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-08:2026-12-21/dsh-lit-watch)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### Try This First

> Add a named Crossref watch with `lit_watch_add`, run incremental diff with `lit_watch_run`, and render a Markdown/SARIF digest with `lit_watch_report`.

## Overview

`dsh-lit-watch` tracks what is newly published in a saved Crossref bibliographic search since your last run — and returns only those new items. It persists named watches, a local seen-DOI store, and exact-URL run history under `.lit-watch`, then renders concise Markdown digests and SARIF 2.1.0 notes.

## Quick Start

Install into your DeepSeek Harness profile:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-lit-watch
```

Save a watch with `lit_watch_add`, run one or all watches via `lit_watch_run`, and render the latest incremental digest with `lit_watch_report`.

## Core Capabilities

- **Named Crossref Watches (`lit_watch_add`)**: Stores a Crossref `query.bibliographic` string, optional filter (such as `type:journal-article`), starting `since` date, and row cap.
- **Sliding-Window Incremental Diff (`lit_watch_run`)**: Queries `api.crossref.org/works`, filters out DOIs already recorded in `seen.json`, overlaps subsequent windows by 1 day (`last successful run date − 1 day`) to catch late-indexed works, records the exact query URL in `runs.jsonl`, and isolates per-watch network errors without advancing failed watches.
- **Markdown & SARIF 2.1.0 Digests (`lit_watch_report`)**: Formats new items per watch into Markdown tables (DOI, title, year, venue) alongside SARIF 2.1.0 notes.

## How It Works

![dsh-lit-watch incremental diff and digest flow](docs/assets/dsh-lit-watch-flow-v5-light.svg)

1. `lit_watch_add` saves watch definitions in `<root>/watches.json`.
2. `lit_watch_run` constructs the exact Crossref URL, checks the 6-hour SHA-256 response cache (unless `fresh: true`), diffs returned DOIs against `<root>/seen.json`, and appends run metadata to `<root>/runs.jsonl`.
3. `lit_watch_report` turns the latest runs (default last 50 from history) into a Markdown digest and SARIF 2.1.0 report.

## Commands, Tools & UI

| Tool | Purpose |
| --- | --- |
| `lit_watch_add` | Saves or replaces a named Crossref bibliographic watch with optional filter and `since` date |
| `lit_watch_run` | Executes saved watches, diffs against `seen.json`, updates sliding windows, and logs exact URLs |
| `lit_watch_report` | Renders a Markdown digest and SARIF 2.1.0 notes from recent watch runs |

## Configuration

Cache TTL, polite-pool `mailto`, rate limits, redirect bounds, watch limits, and error codes are documented in [docs/configuration.md](docs/configuration.md).

## Security Boundaries, Permissions & Known Limitations

- **HTTPS-only exact-host allowlist**: Connects exclusively to `api.crossref.org`, re-validates every manual redirect hop, forbids credentials in URLs or custom ports, and sends only the query string.
- **Local JSON state (not REP records)**: State is stored locally in `watches.json`, `seen.json`, and `runs.jsonl` under `root`; `dsh-research-core` is declared as a family-wide peer contract only.
- **Crossref-only & caller-driven**: Tracks Crossref bibliographic metadata only (no full text, abstracts, citation counts, or push webhooks); a new DOI in a window is not a relevance or quality verdict.

## Compatibility

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC default mode compatible) · Node.js `^24.22.3 || >=26.13.1` · OS: Windows / macOS / Linux · License: Apache-2.0
<!-- /automd:compat -->

## Extensions & Advanced Usage

- **Scheduled digests**: Pair `lit_watch_run` and `lit_watch_report` with your host's recurring schedule to receive weekly or daily digests of newly indexed papers.

## FAQ

**What happens if Crossref times out during `lit_watch_run`?**
The error is reported per watch inside `runs[].error` and that watch's `lastRunAt` is left untouched, so the next run covers the missed interval automatically.

**Why does each subsequent run subtract 1 day from `lastRunAt`?**
The 1-day overlap ensures late-indexed publications are not skipped, while `seen.json` removes any overlap duplicates.

## Ecosystem & Interoperability

`dsh-lit-watch` complements `dsh-lit-harvest`, `dsh-cite-verify`, and `dsh-retraction-watch` in the PerryLink research plugin suite. See all 99 plugins in [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm install
pnpm test
pnpm build
```

Licensed under the [Apache-2.0 License](LICENSE). Community plugin, not affiliated with DeepSeek.

<!-- automd:footer -->

### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。
<!-- /automd:footer -->
