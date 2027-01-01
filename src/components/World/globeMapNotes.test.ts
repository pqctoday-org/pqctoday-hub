// SPDX-License-Identifier: AGPL-3.0-only
// Under "What the source says" stands only what a source says. These checks fail when a note of our
// own, or a caption that names only a part of a web page, could reach a reader in either view.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { shownWorldRoutes, shownWorldSites, worldSources } from '@/data/worldSourcesData'
import ours from './globeMapNotes.json'
import { sourceStatement } from './globeMapNotes'

interface PageRecord {
  site_id?: string
  route_id?: string
  claim_basis?: string
  quote?: string
}
const page = readFileSync('public/world/globe.html', 'utf8')
const start = page.indexOf('>', page.indexOf('id="world-data"')) + 1
const data = JSON.parse(page.slice(start, page.indexOf('</script>', start))) as {
  nodes: PageRecord[]
  routes: PageRecord[]
  sources: Record<string, { locator?: string }>
}
const onPage = new Map([...data.nodes, ...data.routes].map((r) => [r.site_id ?? r.route_id, r]))
const shown = [
  ...shownWorldSites.map((s) => ({ id: s.siteId, claim: s.claim })),
  ...shownWorldRoutes.map((r) => ({ id: r.routeId, claim: r.claim })),
]
const squeeze = (text: string) => text.replace(/[\s·]+/g, ' ').trim()

describe('what a source says', () => {
  it('never holds a note of our own, on the Globe page or on the phone', () => {
    for (const note of ours.notes) {
      expect(page, note).not.toContain(note.trim())
      for (const { id, claim } of shown) {
        const { says, quote } = sourceStatement(id, claim)
        expect(`${says ?? ''} ${quote ?? ''}`, id).not.toContain(note.trim())
      }
    }
  })

  it('finds a new note: no statement is the same for three places or more', () => {
    const count = new Map<string, string[]>()
    for (const { id, claim } of shown) {
      const { says } = sourceStatement(id, claim)
      if (says) count.set(says, [...(count.get(says) ?? []), id])
    }
    // True of every route it stands for, and said by the source itself.
    count.delete('IATA groups international civil passenger traffic by these regions.')
    expect([...count].filter(([, ids]) => ids.length >= 3)).toEqual([])
  })

  it('is the same on the Globe page and on the phone', () => {
    for (const { id, claim } of shown) {
      const { says, quote } = sourceStatement(id, claim)
      const record = onPage.get(id)
      expect([id, record?.claim_basis, record?.quote]).toEqual([id, says, quote])
    }
  })

  it('quotes words that stand in the record’s own sources', () => {
    for (const { id, claim } of shown) {
      const { quote } = sourceStatement(id, claim)
      if (!quote) continue
      const found = worldSources.some(
        (s) =>
          s.recordId === id &&
          s.quoteFound &&
          squeeze(s.quote).includes(squeeze(quote.replace(/…$/, '')))
      )
      expect(found, id).toBe(true)
    }
  })

  it('has no caption such as “Footer” or “Menu” beside a source', () => {
    const captions = new Set(ours.captions)
    const bare = /^(page |site )?(footer|menu|header|contact information)$/i
    for (const [key, { locator }] of Object.entries(data.sources))
      expect(locator && (captions.has(locator) || bare.test(locator)), key).toBeFalsy()
  })
})
