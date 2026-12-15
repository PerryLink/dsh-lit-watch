/**
 * Markdown digest escaping: arbitrary query text, titles, venues and DOIs must
 * not break the table or inline code span.
 * @module test/report.spec
 */

import { describe, expect, it } from 'vitest'
import { renderDigest } from '../src/report.ts'
import type { WatchRun } from '../src/watch.ts'

describe('renderDigest escaping', () => {
  it('escapes table cells, DOI links and query code spans', () => {
    const run: WatchRun = {
      name: 'escape',
      query: 'x `y`\nz',
      url: 'https://api.crossref.org/works?query.bibliographic=x',
      ranAt: '2026-11-01T09:00:00.000Z',
      totalResults: 1,
      newCount: 1,
      seenTotal: 1,
      newItems: [{ doi: '10.5555/a(b)[c]', title: 'A | B\nC', year: 2026, venue: 'J|x' }],
    }
    const markdown = renderDigest([run])
    const queryLine = markdown.split('\n').find(line => line.startsWith('Query:'))
    expect(queryLine).toBeDefined()
    expect(queryLine).toContain('``x `y` z``')
    expect(markdown).toContain('| A \\| B C | 2026 | J\\|x |')
    expect(markdown).toContain('[10.5555/a(b)\\[c\\]](https://doi.org/10.5555/a%28b%29%5Bc%5D)')
  })
})
