# Literature Watch (dsh-lit-watch)

`dsh-lit-watch` delivers incremental Crossref literature monitoring inside DeepSeek Harness: save named bibliographic queries with sliding time windows, diff against a local `seen.json` DOI store so repeated runs return only newly published items, and export Markdown digests alongside SARIF 2.1.0 notes.

## Highlights

- **Named Crossref Watches (`lit_watch_add`)**: Stores a Crossref `query.bibliographic` string, optional filters (such as `type:journal-article`), starting `since` date, and row limit.
- **1-Day Overlap Sliding Window & Fault Isolation (`lit_watch_run`)**: Queries `api.crossref.org/works` with a 6-hour SHA-256 cache and 1-day overlap to catch late-indexed works; per-watch failures are isolated in `runs[].error` without advancing `lastRunAt`.
- **Incremental Digests (`lit_watch_report`)**: Formats recent runs (default last 50) into per-watch Markdown tables (DOI, title, year, venue) and SARIF 2.1.0 notes.

## Quick Install

```bash
dsh plugin --profile <name> add dsh-research-core dsh-lit-watch
```

## Boundaries & Privacy

- HTTPS-only exact-host allowlist (`api.crossref.org`), manual redirect validation, and no URL credentials or custom ports.
- Stores local JSON/JSONL state under `.lit-watch` (not REP records) and tracks Crossref bibliographic metadata only without relevance or quality verdicts.
