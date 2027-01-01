// SPDX-License-Identifier: AGPL-3.0-only
/** Every transition row names, and opens, what its date and its status rest on. */
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter } from 'react-router'
import { algorithmsData, type AlgorithmTransition } from '@/data/algorithmsData'
import { libraryData, type LibraryItem } from '@/data/libraryData'
import { isThreatScenario } from '@/data/threatRecordTypes'
import { threatsData } from '@/data/threatsData'
import { matchesThreatQuery } from '@/components/Threats/threatsUrlParams'
import { AlgorithmComparison } from './AlgorithmComparison'
import { threatsToAlgorithm } from './algorithmThreats'
import { transitionGroupKey } from './transitionGroups'
import { leadingPath, pathCaution, pathGroups, pqcNameOf } from './transitionPaths'
import { dateSource, readerDate, statusSource } from './transitionSources'

const libraryIds = new Set<string>()
const addIds = (item: LibraryItem) => {
  libraryIds.add(item.referenceId)
  item.children?.forEach(addIds)
}
libraryData.forEach(addIds)

const closedRows = new Map<string, AlgorithmTransition[]>()
for (const t of algorithmsData) {
  const key = transitionGroupKey(t)
  closedRows.set(key, [...(closedRows.get(key) ?? []), t])
}

const show = (rows: AlgorithmTransition[]) =>
  render(
    <MemoryRouter>
      <AlgorithmComparison
        filteredData={rows}
        compareSet={new Set()}
        compareType={null}
        maxCompareReached={false}
        onToggleTransitionRow={() => {}}
      />
    </MemoryRouter>
  )

describe('sources of a transition row', () => {
  it('links the status of every row, and only to Library records that exist', () => {
    for (const t of algorithmsData) {
      const source = statusSource(t)
      expect(source, `${t.pqc} (${t.region})`).not.toBeNull()
      if (!source) continue
      expect(source.label).not.toMatch(/^(candidate|withdrawn|research|round 3|draft)$/i)
      if (source.inLibrary)
        expect(libraryIds).toContain(decodeURIComponent(source.href.replace('/library?ref=', '')))
      else expect(source.href).toMatch(/^https:\/\//)
    }
  })

  it('opens NIST IR 8547 in the Library for the NIST 2030 and 2035 dates', () => {
    const rsa = algorithmsData.find(
      (t) => t.region === 'NIST' && /After 2030/.test(t.deprecationDate)
    )
    expect(rsa && dateSource(rsa)).toEqual({
      kind: 'document',
      source: { label: 'NIST IR 8547', href: '/library?ref=NIST%20IR%208547', inLibrary: true },
    })
  })

  it('gives a national date its national document, not the successor standard', () => {
    const frodo = algorithmsData.find(
      (t) => t.region === 'BSI/ANSSI' && /FrodoKEM/.test(t.pqc) && t.deprecationDate
    )
    const source = frodo && dateSource(frodo)
    expect(source?.kind === 'document' && source.source.label).toMatch(/BSI TR-02102-1/)
  })

  it('says so when a date has no recorded document', () => {
    const md5 = algorithmsData.filter((t) => t.classical === 'MD5')
    expect(md5.length).toBeGreaterThan(0)
    for (const t of md5) expect(dateSource(t)).toEqual({ kind: 'not-recorded' })
    show(md5)
    expect(screen.getAllByText('The source of this date is not recorded.').length).toBeGreaterThan(
      0
    )
  })

  it('writes "TBD" shorthand in words', () => {
    expect(readerDate('TBD — NGCC program targeting ~2028')).toBe(
      'No date set yet (NGCC program targeting about 2028)'
    )
    for (const t of algorithmsData)
      for (const label of [t.deprecationDate, t.standardizationDate])
        expect(readerDate(label)).not.toMatch(/TBD|~\d{4}/)
  })
})

describe('the closed row', () => {
  it('speaks for its most finished path', () => {
    const ed25519 = [...closedRows.values()].find(
      (paths) => paths[0].classical === 'Ed25519' && paths.length > 1
    )
    expect(ed25519).toBeDefined()
    expect(leadingPath(ed25519 ?? []).statusTier).toBe('final')
  })

  it('carries the warning of an opened path', () => {
    const warned = [...closedRows.values()].filter((paths) => paths.some(pathCaution))
    expect(warned.length).toBeGreaterThan(0)
    for (const paths of warned) {
      const group = pathGroups(paths).find((g) => g.cautioned)
      expect(group?.label).toBe(
        'Listed in guidance, but BSI advises against new use since 1 Oct 2026'
      )
      expect(group?.names.join()).toMatch(/McEliece/)
      expect(pqcNameOf(leadingPath(paths))).not.toMatch(/McEliece/)
    }
    const several = warned.find((paths) => paths.length > 1) ?? []
    show(several)
    const table = screen.getAllByRole('table')[0]
    expect(within(table).queryByRole('button', { name: /^Hide the/ })).toBeNull()
    expect(within(table).getByText(/BSI advises against new use since/)).toBeInTheDocument()
    expect(within(table).getByText(/Listed; BSI advises against/)).toBeInTheDocument()
  })
})

describe('threats to an algorithm', () => {
  it('names published scenarios whose at-risk text covers it', () => {
    const rsa = threatsToAlgorithm('RSA')
    expect(rsa?.searchName).toBe('RSA')
    expect(rsa?.threats.length).toBeGreaterThan(3)
    for (const threat of rsa?.threats ?? []) {
      const row = threatsData.find((t) => t.threatId === threat.id)
      expect(row?.cryptoAtRisk).toMatch(/RSA/)
      expect(threat.title).not.toBe(threat.id)
    }
    expect(threatsToAlgorithm('X25519')?.threats.length).toBeGreaterThan(0)
    expect(threatsToAlgorithm('(classical only)')).toBeNull()
  })

  it('never links to an empty or unrelated list, for any row', () => {
    const scenarios = threatsData.filter(isThreatScenario)
    let linked = 0
    for (const classical of new Set(algorithmsData.map((t) => t.classical))) {
      const found = threatsToAlgorithm(classical)
      if (!found) continue
      linked += 1
      const ids = new Set(found.threats.map((t) => t.id))
      const params = new URLSearchParams(found.listHref.split('?')[1])
      const query = params.get('q')
      if (query === null) {
        expect(ids, classical).toContain(params.get('open'))
        continue
      }
      const listed = scenarios.filter((t) => matchesThreatQuery(t, query))
      expect(listed.length, `${classical}: ${query}`).toBeGreaterThan(0)
      const own = listed.filter((t) => ids.has(t.threatId)).length
      expect(own / listed.length, `${classical}: ${query}`).toBeGreaterThanOrEqual(0.5)
    }
    expect(linked).toBeGreaterThan(20)
  })

  it('links the Threats page from the row', () => {
    show(algorithmsData.filter((t) => t.classical === 'RSA' && t.region === 'NIST'))
    expect(screen.getAllByRole('link', { name: 'Threats to it' })[0]).toHaveAttribute(
      'href',
      '/threats?q=RSA'
    )
  })
})

describe('going back to the table', () => {
  it('keeps the opened row open, in any sort order', () => {
    const rows = algorithmsData.filter((t) => t.region === 'NIST')
    const view = show(rows)
    fireEvent.click(screen.getAllByRole('button', { name: /^Show the/ })[0])
    const name = screen.getAllByRole('button', { name: /^Hide the/ })[0].getAttribute('aria-label')
    view.unmount()
    // MemoryRouter starts with a POP navigation, as Back does.
    show(rows)
    expect(screen.getAllByRole('button', { name: name ?? '' }).length).toBeGreaterThan(0)
  })
})
