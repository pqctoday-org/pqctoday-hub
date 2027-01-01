// SPDX-License-Identifier: AGPL-3.0-only
/** Every transition row names, and opens, what its date and its status rest on. */
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter } from 'react-router'
import { algorithmsData, type AlgorithmTransition } from '@/data/algorithmsData'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { libraryData, type LibraryItem } from '@/data/libraryData'
import { isThreatScenario } from '@/data/threatRecordTypes'
import { threatsData } from '@/data/threatsData'
import { matchesThreatQuery } from '@/components/Threats/threatsUrlParams'
import { AlgorithmComparison } from './AlgorithmComparison'
import { threatsToAlgorithm } from './algorithmThreats'
import { threatsForUseCase } from './landscapeThreats'
import { transitionGroupKey } from './transitionGroups'
import { leadingPath, pathCaution, pathGroups, pqcNameOf } from './transitionPaths'
import { dateSource, readerDate, statusSource, transitionDateWords } from './transitionSources'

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
    // The present words claim more than any recorded document says.
    const unsourced = md5.map((t) => ({
      ...t,
      deprecationDate: 'Disallowed — classically broken; Grover not primary concern',
    }))
    for (const t of unsourced) expect(dateSource(t)).toEqual({ kind: 'not-recorded' })
    show(unsourced)
    expect(screen.getAllByText('The source of this date is not recorded.').length).toBeGreaterThan(
      0
    )
  })

  it('names the document of each hash and cipher date it supports, and only that part', () => {
    const date = (classical: string, deprecationDate?: string) => {
      const row = algorithmsData.find((t) => t.classical === classical && t.region === 'NIST')
      if (!row) throw new Error(`no row for ${classical}`)
      return dateSource(deprecationDate === undefined ? row : { ...row, deprecationDate }, [])
    }
    const labels = (d: ReturnType<typeof dateSource>) =>
      d.kind === 'document' ? (d.parts ?? []).map((p) => p.source.label) : []
    const present = {
      'SHA-1': ['NIST IR 8547', 'NIST SP 800-131A (January 2011)'],
      'SHA-1 (HMAC)': ['NIST IR 8547'],
      'SHA-256': ['NIST SP 800-131A Rev. 2', 'NIST IR 8547'],
      'AES-128': ['NIST IR 8547', 'NSA CNSA 2.0 FAQ'],
      'AES-192': ['NIST IR 8547'],
    }
    for (const [classical, expected] of Object.entries(present)) {
      const d = date(classical)
      expect(labels(d), classical).toEqual(expected)
      for (const part of d.kind === 'document' ? (d.parts ?? []) : []) {
        expect(part.source.inLibrary, `${classical}: ${part.source.label}`).toBe(true)
        expect(libraryIds).toContain(
          decodeURIComponent(part.source.href.replace('/library?ref=', ''))
        )
      }
    }
    // The 2011 document carries the two signature years, so nothing is left unsourced.
    const sha1 = date('SHA-1')
    expect(sha1.kind).toBe('document')
    expect(sha1.kind === 'document' && sha1.gap).toBeFalsy()

    // Words that say more than the document: no source, until the words themselves change.
    const proposed = {
      MD5: 'Broken and not NIST-approved: must not be used for digital signatures; no transition date published',
      'HMAC-MD5': 'Never approved by NIST; must not be used',
      'AES-256':
        'Not deprecated by NIST — security category 5; NIST does not expect to move away from AES in the PQC migration',
      '3DES': 'Encryption disallowed after 31 December 2023; decrypting old data still allowed',
      DES: 'Withdrawn 19 May 2005: no longer provides the security needed to protect US federal government information',
    }
    for (const [classical, words] of Object.entries(proposed)) {
      expect(date(classical, words).kind, classical).toBe('document')
      expect(date(classical, `${words}; migrate immediately`), classical).toEqual({
        kind: 'not-recorded',
      })
      const row = algorithmsData.find((t) => t.classical === classical && t.region === 'NIST')
      if (row?.deprecationDate !== words)
        expect(date(classical), classical).toEqual({ kind: 'not-recorded' })
    }
  })

  it('a pair never reads as banned: the date is its classical part, and with no date NIST sets none', () => {
    const pairs = algorithmsData.filter((t) =>
      /^(Composite|Hybrid) KEM( \(HPKE\))?$/.test(t.function)
    )
    expect(new Set(pairs.map((t) => t.function)).size).toBe(3)
    for (const row of pairs)
      for (const deprecationDate of ['', '2035 (Disallowed)']) {
        const t = { ...row, deprecationDate }
        const source = dateSource(t, [])
        expect(source.kind === 'document' && source.source.label, t.pqc).toBe('NIST IR 8547')
        const { container, unmount } = show([t])
        if (deprecationDate) {
          expect(container).toHaveTextContent('Classical part: 2035 (Disallowed)')
          expect(container).toHaveTextContent('It is not an end date for the combination.')
          expect(container).not.toHaveTextContent('NIST sets no end date')
        } else {
          expect(container).toHaveTextContent(
            'NIST sets no end date for this combination: with one approved part it can still be validated'
          )
          expect(container).not.toHaveTextContent(/2035|No transition date is published/)
        }
        unmount()
      }
  })

  it('the ECDH to NTRU+ row, with no NIST-approved part, only says that no date is published', () => {
    const ntru = algorithmsData.filter((t) => /^ECDH/.test(t.classical) && /^NTRU\+/.test(t.pqc))
    expect(ntru.length).toBeGreaterThan(0)
    for (const row of ntru)
      for (const fn of [row.function, 'Hybrid KEM'] as const) {
        const { container, unmount } = show([{ ...row, function: fn, deprecationDate: '' }])
        expect(container).toHaveTextContent('No transition date is published')
        expect(container).not.toHaveTextContent('NIST sets no end date')
        unmount()
      }
  })

  it('the classical algorithm alone keeps its dates, and an empty date says so', () => {
    const x25519 = algorithmsData.find((t) => t.classical === 'X25519' && /^ML-KEM/.test(t.pqc))
    expect(x25519 && transitionDateWords(x25519)).toBe(
      'After 2030 (Deprecated) / After 2035 (Disallowed)'
    )
    const composite = algorithmsData.find((t) => t.function === 'Composite Signature')
    expect(composite && transitionDateWords({ ...composite, deprecationDate: '' })).toBe(
      'No transition date is published'
    )
  })

  it('a standard in development with no date says what its source says, and nothing is missing', () => {
    const fn = algorithmsData.find((t) => /^FN-DSA/.test(t.pqc))
    if (!fn) throw new Error('no FN-DSA row')
    for (const deprecationDate of [fn.deprecationDate, '']) {
      const { container, unmount } = show([
        {
          ...fn,
          deprecationDate,
          standardizationDate: 'FIPS 206 in development (NIST)',
          standardizationDateISO: undefined,
        },
      ])
      expect(container).toHaveTextContent('Standards status: FIPS 206 in development (NIST)')
      expect(container).not.toHaveTextContent('The source of this date is not recorded')
      unmount()
    }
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

  it('never links a use case of the Industry Landscape to an empty list', () => {
    const scenarios = threatsData.filter(isThreatScenario)
    const { useCases } = loadIndustryLandscape()
    let bySector = 0
    for (const uc of useCases) {
      const link = threatsForUseCase(uc)
      if (!link) continue
      const params = new URLSearchParams(link.href.split('?')[1])
      const sectors = params.get('industry')?.split(',')
      const query = params.get('q')
      const listed = scenarios.filter((t) =>
        sectors
          ? sectors.includes(t.industry)
          : query
            ? matchesThreatQuery(t, query)
            : t.threatId === params.get('open')
      )
      expect(listed.length, `${uc.useCaseId}: ${link.href}`).toBeGreaterThan(0)
      if (sectors) bySector += 1
    }
    expect(bySector).toBeGreaterThan(100)
    // A sector with no scenario of its own: the threats to the mechanism the card names.
    const chips = useCases.filter((u) => /^Semiconductors/.test(u.industry))
    expect(chips.length).toBeGreaterThan(0)
    for (const uc of chips)
      if (uc.classicalMechanisms.some((m) => /^(RSA|ECDSA|ECDH)/.test(m)))
        expect(threatsForUseCase(uc)?.label, uc.useCaseId).toMatch(
          /^Threat scenarios for (RSA|EC|elliptic)/
        )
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
