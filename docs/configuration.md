# `dsh-lit-watch` Configuration & Tool Reference

## Plugin Configuration

| Key | Default | Meaning |
| --- | --- | --- |
| `enabled` | `true` | Set to `false` to disable tool registration |
| `root` | `.lit-watch` | Local storage root for `watches.json`, `seen.json`, `runs.jsonl`, and response cache |
| `userAgent` | `dsh-lit-watch/0.1.0 (...)` | User-Agent header sent to `api.crossref.org` |
| `mailto` | — | Optional Crossref polite-pool contact email |
| `timeoutMs` | `15000` | Per-request timeout in milliseconds |
| `minIntervalMs` | `150` | Minimum request interval in milliseconds |
| `retries` | `1` | Bounded retry count for transient responses (e.g., HTTP 429) |
| `maxRedirects` | `3` | Maximum manual redirects (each hop re-validated against allowlist) |
| `cacheTtlMs` | `21600000` | 6-hour exact-URL SHA-256 response cache (`fresh: true` bypasses cache) |
| `maxResults` | `100` | Per-watch row cap |
| `maxWatches` | `50` | Maximum saved watches in `watches.json` |

## Tool Parameters

### `lit_watch_add`
`{ name, query, filter?, since?, rows?, replace? }` -> `{ ok, watch }`

### `lit_watch_run`
`{ name?, fresh? }` -> `{ ok, runs, totalNew, warnings }`
- Subsequent runs set `since = last successful run date - 1 day` to prevent late-indexing gaps while `seen.json` deduplicates overlaps.
- Failed runs do not advance `lastRunAt`.

### `lit_watch_report`
`{ runs? }` (defaults to last 50 runs from `runs.jsonl`) -> `{ ok, markdown, sarif }`

## Error Codes

- Tool errors: `INVALID_INPUT` · `WATCH_UNKNOWN` · `WATCH_EXISTS` · `LIMIT` · `STORE_ERROR`
- Per-watch run errors (`runs[].error`): `blocked_host` · `invalid_url` · `too_many_redirects` · `timeout` · `http_error` · `invalid_response` · `network_error`
