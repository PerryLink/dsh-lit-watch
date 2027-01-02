# Changelog

## [Unreleased]

## [0.1.21] - 2027-01-02

- Docs: standardize the 11-language READMEs, market docs, and documentation gate.
- Release: patch version bump.

## [0.1.20] - 2026-12-27

- Compatibility: support DeepSeek Harness `0.4.0-rc.1` and Node `>=24.9.0 <25 || >=26.13.1`.

## [0.1.19] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [0.1.18] - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.1.17] - 2026-12-22

- Migrate peer/dev dependency from scoped `@perrylink/dsh-research-core` to bare `dsh-research-core`.

## [0.1.16] - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.1.15] - 2026-12-20

- Add v2 modules, tests and main-entry wiring.

## [0.1.14] - 2026-12-18

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.4 and refresh the README verification stamps; devDependencies/toolchain pins are aligned to 0.3.0-rc.4 (engines.dsh/peers only append >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.13] - 2026-12-15

### Fixed

- Security, correctness, documentation, and DSH 0.3.x compatibility fixes from the 2026-12-14 audit; peer dependencies aligned to the 0.3 line.
- Docs: all five READMEs now carry the current-version line (`0.1.13`, matching `package.json`); earlier editions had stale or missing version lines, and the Chinese line lives only in `README-zh.md`.

## [0.1.12] - 2026-12-13

### Changed

- Docs: the five-language README hero is now a **real tool-result-card screenshot** instead of an illustrative banner — `docs/assets/dsh-lit-watch-tool-card-2026-12-13.png`, captured with Playwright from the live DeepSeek Harness `dsh-v0.3.0-rc.1` Web UI rendering a fixture session whose tool result is this plugin's genuine `lit_watch_report` output: a watch named `rag-citation-attribution` (Crossref bibliographic query, journal articles, since 2026-11-01) was saved, really run against api.crossref.org from a temporary state root (5 new DOIs out of 9115 matches, 5 recorded in the local seen store), and rendered as a Markdown digest with a DOI/title/year/venue table plus SARIF. The watch definition is the constructed input (this repo ships no samples/quickstart); the run and the digest are real. `capture.json` and `screenshots.json` (both new) record the capture as `real: true` with the session fixture, generation command, selectors, assertions, sha256 and the `input_constructed` basis. README version lines synced to 0.1.12. Generated banner/flow/demo images stay in docs/assets. No code/API change.

## [0.1.11] - 2026-12-13

### Fixed

- Docs: removed a duplicated compatibility section and a reference to a non-existent `docs/compatibility.md` (five-language parity).

## [0.1.10] - 2026-12-13

### Changed

- Docs structure: added the canonical PerryLink family table where missing, made relative image URLs absolute (raw.githubusercontent.com), and added a compatibility section where absent. No code/API change.

## [0.1.9] - 2026-12-13

### Changed

- Image assets are now labelled as **Illustrative mockup** (frames rendered from real command output, not screenshots): README captions/alt text were corrected, and `capture.json`/`screenshots.json` record the illustrative flag. No code/API change.

## [0.1.8] - 2026-12-13

### Changed

- README language filenames switched from `README.<lang>.md` to `README-<lang>.md` so the npm package page selects `README.md` (npm takes the alphabetically last `README*` file). Five-language switch links, `package.json#files`, and packaging checks were updated accordingly. No code/API change.

## [0.1.7] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.6] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.1.5] - 2026-12-05

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.1.4] - 2026-11-22

### Changed

- Marketplace display metadata: icon, localized title/description, author.

## [0.1.3] - 2026-11-22

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.1 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.1] - 2026-11-08

### Changed

- Release-engineering refresh: CHANGELOG accuracy, package metadata and authors; no runtime changes.

## [0.1.0] - 2026-11-08

### Fixed

- Non-2xx Crossref responses are now a per-watch `http_error` failure instead of
  being parsed as an empty result and advancing the watch window.
- A non-JSON or malformed Crossref body raises `invalid_response`, so the run
  fails locally instead of leaking a `SyntaxError` out of `lit_watch_run`.
- The response cache wrote to a path containing the raw URL (including `/` and
  `:`), so writes failed silently and the cache never hit; keys are now the
  SHA-256 of the exact URL.
- `assertDate` accepted impossible calendar dates (e.g. `2026-02-31`) because
  `Date` normalizes them; it now requires an exact round trip.
- `lit_watch_report` rejects malformed `runs` payloads with `INVALID_INPUT`.
- Removed the unused tool-level `NETWORK_ERROR` code and documented the actual
  per-watch network error codes.
- A malformed 200 body is no longer written to the response cache (it would
  keep failing the same watch until the TTL expired).
- A non-array `watches.json` or non-object `seen.json` is reported as
  `STORE_ERROR` instead of being silently replaced by fresh state.

### Added

- Offline HTTP-client tests for the allowlist, per-hop redirect re-validation,
  redirect cap, non-2xx rejection, 429 retry, timeout, header injection and
  per-host throttling; cache, corrupt-store and impossible-date regression
  tests; plugin mount contract (30 tests total).

First release: literature watches over Crossref.

### Added

- `lit_watch_add`: named watches over `query.bibliographic` with optional
  Crossref filters, a fixed `since` and a row count.
- `lit_watch_run`: seen-store diff (only new DOIs), exact-URL recording,
  per-watch failure isolation, and a time window that overlaps the previous run
  by one day and is not advanced by a failed run.
- `lit_watch_report`: Markdown digest + SARIF 2.1.0.
- Bounded HTTP client (allowlist, per-hop redirect validation, timeout,
  interval, retry) with an injectable fetch for offline tests.
- 12 tests.

### Notes

- A watch reports new DOIs in a search window; it does not judge relevance.
- Local JSON state (`watches.json`, `seen.json`, `runs.jsonl`); no REP evidence.
- No scheduler and no alerts: runs are caller-driven.
