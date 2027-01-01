// SPDX-License-Identifier: AGPL-3.0-only
/** A Landscape source link opens the document its label names, or the label is not a link. */
import { createElement } from 'react'
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter } from 'react-router'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { getMechanismFamily } from '@/data/cryptoMechanisms'
import { algorithmsData } from '@/data/algorithmsData'
import {
  activeLibraryRecord,
  evidenceDocuments,
  landscapeSource,
  recordIsNamedDocument,
} from './landscapeSource'
import { LandscapeSourceLine } from './LandscapeSourceLine'
import { landscapeUsesOf } from './landscapeUses'
import { normalizeUrlKey } from './libraryRef'

const { useCases } = loadIndustryLandscape()
const byId = (id: string) => {
  const uc = useCases.find((u) => u.useCaseId === id)
  if (!uc) throw new Error(`no use case ${id}`)
  return landscapeSource(uc)
}

describe('landscapeSource', () => {
  it("opens a Library record with that address or that title, or the source's own page", () => {
    for (const uc of useCases) {
      const s = landscapeSource(uc)
      if (s.kind === 'external') expect(s.href, uc.useCaseId).toBe(uc.sourceUrl.trim())
      if (s.kind !== 'document') continue
      // The record a reader lands on is the one the link names, not a refused or a search address.
      expect(activeLibraryRecord(s.record.referenceId), uc.useCaseId).toBe(s.record)
      const address = normalizeUrlKey(uc.sourceUrl)
      expect(
        (address !== null && address === normalizeUrlKey(s.record.downloadUrl)) ||
          recordIsNamedDocument(s.label, s.record),
        `${uc.useCaseId}: "${s.label}" opens "${s.record.documentTitle}"`
      ).toBe(true)
    }
  })

  it("goes to the source's own page when the Library has no active record of it", () => {
    const uc = {
      mainSource: 'Announcing quantum-safe digital signatures in Example Cloud',
      sourceUrl: 'https://cloud.example.com/blog/quantum-safe-signatures',
    }
    for (const sourceLibraryRef of ['', 'No-Such-Record'])
      expect(landscapeSource({ ...uc, sourceLibraryRef })).toEqual({
        kind: 'external',
        label: uc.mainSource,
        href: uc.sourceUrl,
        related: undefined,
      })
    // A bare site address is not the document's address.
    expect(
      landscapeSource({ ...uc, sourceUrl: 'https://cloud.example.com/', sourceLibraryRef: '' }).kind
    ).toBe('text')
  })

  it("offers no record that opens a product page under a document's name", () => {
    for (const uc of useCases) {
      const s = landscapeSource(uc)
      const shown = evidenceDocuments([...uc.mechanismRefs, ...uc.hsmCertificationRefs], new Set())
      if (s.kind !== 'document' && s.related) shown.push(s.related)
      for (const doc of shown)
        expect(activeLibraryRecord(doc.referenceId), `${uc.useCaseId}: ${doc.referenceId}`).toBe(
          doc
        )
    }
  })

  it('marks the external link and never sends a source to a list page', () => {
    for (const uc of useCases) {
      const { unmount } = render(
        createElement(
          MemoryRouter,
          null,
          createElement(LandscapeSourceLine, { source: landscapeSource(uc) })
        )
      )
      for (const a of screen.queryAllByRole('link')) {
        const href = a.getAttribute('href') ?? ''
        if (a.dataset.testid === 'row-source-external') {
          expect(href).toMatch(/^https?:\/\/[^/]+\/./)
          expect(a).toHaveTextContent('external site')
          expect(a).toHaveTextContent(uc.mainSource.replace(/\s+/g, ' '))
        } else expect(href, uc.useCaseId).toMatch(/^\/library\?ref=./)
      }
      unmount()
    }
  })

  it('opens ISO/SAE 21434 for the vehicle use cases that cite it', () => {
    for (const uc of useCases.filter((u) => /ISO\/SAE 21434/.test(u.mainSource))) {
      const s = landscapeSource(uc)
      expect(s.kind, uc.useCaseId).toBe('document')
      expect(s.kind === 'document' && s.record.documentTitle).toMatch(/21434/)
    }
  })

  it('opens the ETSI cryptographic suites for qualified signatures, not the eIDAS regulation', () => {
    const s = byId('leg-qes')
    expect(s.kind === 'document' && s.record.documentTitle).toMatch(/119 312/)
  })

  it('does not take a related record for the named document', () => {
    const record = (documentTitle: string) => ({ referenceId: 'x', documentTitle })
    expect(
      recordIsNamedDocument(
        'CA/Browser Forum PKI Standards',
        record('CA/Browser Forum Ballot SMC013 - PKI')
      )
    ).toBe(false)
    expect(
      recordIsNamedDocument('NIST FIPS 140-3', record('Implementation Guidance for FIPS 140-3'))
    ).toBe(false)
    expect(
      recordIsNamedDocument('ETSI TS 119 312 V2.1.1', record('eIDAS Regulation (EU) 910/2014'))
    ).toBe(false)
    expect(recordIsNamedDocument('RFC 9941', record('RFC 9942'))).toBe(false)
  })
})

describe('landscapeUsesOf', () => {
  it('leads only to algorithm families the Landscape knows, by purpose for RSA', () => {
    const hrefs = algorithmsData.flatMap(landscapeUsesOf)
    expect(hrefs.length).toBeGreaterThan(0)
    for (const use of hrefs) expect(getMechanismFamily(use.family)).toBeTruthy()
    const rsa = algorithmsData.filter((t) => t.classical === 'RSA')
    for (const t of rsa)
      expect(landscapeUsesOf(t)[0].family).toBe(/sign/i.test(t.function) ? 'RSA-sig' : 'RSA-kex')
  })
})
