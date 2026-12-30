/**
 * Runtime: watches, seen store, Crossref queries, digests.
 *
 * State lives in `<root>`: `watches.json`, `seen.json`, `runs.jsonl`. The seen
 * store is what turns a repeated query into a diff — it is a local monitoring
 * ledger, not a REP evidence store (documented limitation).
 *
 * @module dsh-lit-watch/runtime
 */

import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import path from 'node:path'
import type { ResolvedConfig } from './config.ts'
import { ALLOWED_HOSTS, createHttpClient, WatchNetworkError, type HttpClient } from './http.ts'
import { renderDigest, renderSarif } from './report.ts'
import { assertDate, assertName, buildWatchUrl, parseItems, unseenItems, type SeenStore, type Watch, type WatchRun } from './watch.ts'
import { VERSION } from './version.ts'

const stateQueues = new Map<string, Promise<void>>()

/** Stable tool-level error codes. Network errors are per-watch run errors. */
export type LitErrorCode = 'INVALID_INPUT' | 'WATCH_UNKNOWN' | 'WATCH_EXISTS' | 'LIMIT' | 'STORE_ERROR'

/** A typed failure. */
export class LitError extends Error {
  /** Stable code. */
  readonly code: LitErrorCode

  constructor(code: LitErrorCode, message: string) {
    super(message)
    this.name = 'LitError'
    this.code = code
  }
}

/** Runtime options. */
export interface LitRuntimeOptions {
  readonly config: ResolvedConfig
  readonly client?: HttpClient
  readonly now?: () => Date
}

/** Stable, filesystem-safe cache key for an exact query URL. */
function cacheKeyOf(url: string): string {
  return createHash('sha256').update(url).digest('hex')
}

/** The runtime. */
export class LitWatchRuntime {
  readonly config: ResolvedConfig

  readonly #client: HttpClient
  readonly #now: () => Date

  constructor(options: LitRuntimeOptions) {
    this.config = options.config
    this.#now = options.now ?? (() => new Date())
    this.#client =
      options.client ??
      createHttpClient({
        timeoutMs: options.config.timeoutMs,
        minIntervalMs: options.config.minIntervalMs,
        retries: options.config.retries,
        maxRedirects: options.config.maxRedirects,
        userAgent: options.config.userAgent,
        allowedHosts: ALLOWED_HOSTS,
        now: () => this.#now().getTime(),
      })
  }

  /** Current ISO timestamp. */
  iso(): string {
    return this.#now().toISOString()
  }

  /** File paths. */
  get paths(): { watches: string; seen: string; runs: string; cache: string } {
    return {
      watches: path.join(this.config.root, 'watches.json'),
      seen: path.join(this.config.root, 'seen.json'),
      runs: path.join(this.config.root, 'runs.jsonl'),
      cache: path.join(this.config.root, 'cache'),
    }
  }

  /** Serialize state mutations per root so concurrent add/run calls never clobber each other. */
  async #withStateLock<T>(body: () => Promise<T>): Promise<T> {
    const previous = stateQueues.get(this.config.root) ?? Promise.resolve()
    const run = previous.catch(() => undefined).then(body)
    stateQueues.set(this.config.root, run.then(() => undefined, () => undefined))
    return run
  }

  /** Read watches. */
  async watches(): Promise<Watch[]> {
    try {
      const parsed: unknown = JSON.parse(await readFile(this.paths.watches, 'utf8'))
      if (!Array.isArray(parsed)) throw new LitError('STORE_ERROR', 'watches.json is not a JSON array; refusing to overwrite it')
      return parsed as Watch[]
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return []
      if (error instanceof LitError) throw error
      throw new LitError('STORE_ERROR', `cannot read watches: ${(error as Error).message}`)
    }
  }

  /** Read the seen store. */
  async seen(): Promise<SeenStore> {
    try {
      const parsed: unknown = JSON.parse(await readFile(this.paths.seen, 'utf8'))
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) throw new LitError('STORE_ERROR', 'seen.json is not a JSON object; refusing to overwrite it')
      return parsed as SeenStore
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return {}
      if (error instanceof LitError) throw error
      throw new LitError('STORE_ERROR', `cannot read the seen store: ${(error as Error).message}`)
    }
  }

  /**
   * Add or replace a watch.
   * @param request - watch definition.
   * @returns the stored watch.
   */
  async add(request: { name?: string; query?: string; filter?: string; since?: string; rows?: number; replace?: boolean }): Promise<Watch> {
    return this.#withStateLock(() => this.#addUnlocked(request))
  }

  async #addUnlocked(request: { name?: string; query?: string; filter?: string; since?: string; rows?: number; replace?: boolean }): Promise<Watch> {
    if (typeof request.query !== 'string' || request.query.trim() === '') throw new LitError('INVALID_INPUT', 'query is required')
    if (request.filter !== undefined && typeof request.filter !== 'string') throw new LitError('INVALID_INPUT', 'filter must be a string when present')
    if (request.since !== undefined && typeof request.since !== 'string') throw new LitError('INVALID_INPUT', 'since must be a YYYY-MM-DD string')
    const name = assertName(request.name ?? '')
    const since = request.since === undefined ? undefined : assertDate(request.since, 'since')
    const rows = request.rows
    if (rows !== undefined && (!Number.isSafeInteger(rows) || rows <= 0 || rows > this.config.maxResults)) {
      throw new LitError('INVALID_INPUT', `rows must be between 1 and ${this.config.maxResults}`)
    }
    const watches = await this.watches()
    const existing = watches.find(watch => watch.name === name)
    if (existing !== undefined && request.replace !== true) throw new LitError('WATCH_EXISTS', `watch "${name}" already exists; pass replace: true`)
    if (existing === undefined && watches.length >= this.config.maxWatches) throw new LitError('LIMIT', `at most ${this.config.maxWatches} watches are allowed`)
    const at = this.iso()
    const query = request.query.trim()
    const filter = request.filter?.trim() === '' ? undefined : request.filter?.trim()
    const fieldsChanged = existing !== undefined && (
      existing.query !== query
      || (existing.filter ?? undefined) !== filter
      || existing.since !== since
      || existing.rows !== rows
    )
    const watch: Watch = {
      name,
      query,
      ...(filter === undefined ? {} : { filter }),
      ...(since === undefined ? {} : { since }),
      ...(rows === undefined ? {} : { rows }),
      createdAt: existing?.createdAt ?? at,
      updatedAt: at,
      ...(existing?.lastRunAt === undefined || fieldsChanged ? {} : { lastRunAt: existing.lastRunAt }),
      ...(existing?.lastNewCount === undefined || fieldsChanged ? {} : { lastNewCount: existing.lastNewCount }),
    }
    const next = [...watches.filter(item => item.name !== name), watch]
    await mkdir(this.config.root, { recursive: true, mode: 0o700 })
    await writeFile(this.paths.watches, `${JSON.stringify(next, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 })
    return watch
  }

  /** Cache read. */
  async #cacheGet(key: string, fresh: boolean): Promise<string | undefined> {
    if (fresh || this.config.cacheTtlMs <= 0) return undefined
    try {
      const parsed = JSON.parse(await readFile(path.join(this.paths.cache, `${key}.json`), 'utf8')) as { at: number; body: string }
      if (typeof parsed.at !== 'number' || !Number.isFinite(parsed.at) || typeof parsed.body !== 'string') return undefined
      const age = this.#now().getTime() - parsed.at
      if (age < 0 || age > this.config.cacheTtlMs) return undefined
      return parsed.body
    } catch {
      return undefined
    }
  }

  /** Cache write (best effort). */
  async #cachePut(key: string, body: string): Promise<void> {
    if (this.config.cacheTtlMs <= 0) return
    try {
      await mkdir(this.paths.cache, { recursive: true, mode: 0o700 })
      await writeFile(path.join(this.paths.cache, `${key}.json`), JSON.stringify({ at: this.#now().getTime(), body }), { encoding: 'utf8', mode: 0o600 })
    } catch {
      // A cache failure is a miss.
    }
  }

  /**
   * Run one or all watches.
   * @param request - watch name (omit for all) and cache bypass.
   * @returns the runs.
   */
  async run(request: { name?: string; fresh?: boolean } = {}): Promise<{ runs: WatchRun[]; warnings: string[] }> {
    return this.#withStateLock(() => this.#runUnlocked(request))
  }

  async #runUnlocked(request: { name?: string; fresh?: boolean } = {}): Promise<{ runs: WatchRun[]; warnings: string[] }> {
    const watches = await this.watches()
    if (watches.length === 0) throw new LitError('INVALID_INPUT', 'no watches are defined; add one with lit_watch_add')
    const selected = request.name === undefined ? watches : watches.filter(watch => watch.name === request.name)
    if (request.name !== undefined && selected.length === 0) throw new LitError('WATCH_UNKNOWN', `no watch named "${request.name}"`)
    const seen = await this.seen()
    const runs: WatchRun[] = []
    const warnings: string[] = []
    for (const watch of selected) {
      const previousRun = watch.lastRunAt === undefined ? undefined : new Date(watch.lastRunAt)
      const overlap = previousRun === undefined ? undefined : new Date(previousRun.getTime() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
      const since = watch.since ?? overlap
      const url = buildWatchUrl(watch, { ...(since === undefined ? {} : { since }), maxRows: this.config.maxResults, ...(this.config.mailto === undefined ? {} : { mailto: this.config.mailto }) })
      const ranAt = this.iso()
      let run: WatchRun
      try {
        const cacheKey = cacheKeyOf(url)
        const cached = await this.#cacheGet(cacheKey, request.fresh === true)
        const body = cached ?? (await this.#client.get(url, { accept: 'application/json' })).body
        const parsed = parseItems(body)
        // Cache only after a successful parse: caching an invalid body would
        // keep failing the same watch until the TTL expires.
        if (cached === undefined) await this.#cachePut(cacheKey, body)
        const freshItems = unseenItems(parsed.items, seen)
        for (const item of freshItems) seen[item.doi.toLowerCase()] = ranAt
        run = {
          name: watch.name,
          query: watch.query,
          url,
          ranAt,
          ...(parsed.totalResults === undefined ? {} : { totalResults: parsed.totalResults }),
          newItems: freshItems,
          newCount: freshItems.length,
          seenTotal: Object.keys(seen).length,
        }
      } catch (error) {
        if (error instanceof WatchNetworkError) {
          run = { name: watch.name, query: watch.query, url, ranAt, newItems: [], newCount: 0, seenTotal: Object.keys(seen).length, error: { code: error.code, message: error.message } }
        } else {
          throw error
        }
      }
      runs.push(run)
      const index = watches.findIndex(item => item.name === watch.name)
      if (run.error === undefined) {
        // Only a successful run advances the window; otherwise a failure would
        // silently skip the next interval.
        watches[index] = { ...watch, lastRunAt: ranAt, lastNewCount: run.newCount, updatedAt: ranAt }
      } else {
        warnings.push(`${watch.name}: ${run.error.code} — the watch was not advanced`)
      }
    }
    await mkdir(this.config.root, { recursive: true, mode: 0o700 })
    await writeFile(this.paths.watches, `${JSON.stringify(watches, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 })
    await writeFile(this.paths.seen, `${JSON.stringify(seen, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 })
    for (const run of runs) await appendFile(this.paths.runs, `${JSON.stringify(run)}\n`, { encoding: 'utf8', mode: 0o600 })
    return { runs, warnings }
  }

  /** Last N runs from history. */
  async history(limit = 20): Promise<WatchRun[]> {
    if (limit <= 0) return []
    try {
      const text = await readFile(this.paths.runs, 'utf8')
      return text
        .split('\n')
        .filter(line => line.trim() !== '')
        .slice(-limit)
        .map(line => JSON.parse(line) as WatchRun)
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return []
      throw new LitError('STORE_ERROR', `cannot read the run history: ${(error as Error).message}`)
    }
  }

  /** Render a digest + SARIF. */
  report(runs: readonly WatchRun[]): { markdown: string; sarif: Record<string, unknown> } {
    return { markdown: renderDigest(runs), sarif: renderSarif(runs, VERSION) }
  }
}
