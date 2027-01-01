// SPDX-License-Identifier: AGPL-3.0-only
/**
 * What every record of the Threats page must give its reader, checked on ALL published records of
 * both sides: a way to its source, to its sector's Landscape use cases, one trust line, and no
 * wording that is only for the people who maintain the site.
 */
import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { AI_ATTACK_ADVICE } from '@/data/aiAttackKinds'
import { AI_ATTACK_RECORDS } from '@/data/aiAttackRecords'
import { libraryData } from '@/data/libraryData'
import { allCollectionReferences } from '@/data/referenceCollections'
import { THREAT_CLAIM_STATUS } from '@/data/threatClaimStatus'
import { isOwnSource } from '@/data/threatSourceRecord'
import { threatsData } from '@/data/threatsData'
import { sourceGivesAdvice } from './AiAttackAdviceBlock'
import { AiAttackViewer } from './AiAttackViewer'
import { AI_GENERAL_ADVICE_BELOW, aiDefences, aiLessons } from './aiDefence'
import { landscapeUseCases } from './threatLandscape'
import { ThreatSourceAndTrust } from './ThreatDetailBody'
import { ThreatViewerHost } from './ThreatViewerHost'

const noop = () => undefined

/** Words that only the site's maintainers would know. */
const INTERNAL =
  /Maintenance-pipeline|Lower resource|Unscored|Not mapped|Split Preview|\.csv\b|url_needs_review|second reader|data_quality|\bUC-\d/i

/** Whether an in-site address opens a document record that exists. */
function opensDocument(href: string): boolean {
  // A document of the AI, Quantum or Migrate list: its own page link.
  if (allCollectionReferences().some((d) => d.pageLink === href)) return true
  const url = new URL(href, 'https://site.example')
  const id = url.searchParams.get('ref')
  return url.pathname === '/library' && libraryData.some((l) => l.referenceId === id)
}

const libraryLinks = (root: HTMLElement) =>
  [...root.querySelectorAll('a')].filter((a) =>
    /^(Library record|Record) of this source/.test(a.textContent?.trim() ?? '')
  )

/** The words of the link say which page it opens. */
const expectHonestLabel = (link: HTMLAnchorElement) => {
  const page = new URL(link.href).pathname
  const words = link.textContent ?? ''
  expect(words.startsWith('Library record of this source: ')).toBe(page === '/library')
  expect(words.includes('on our AI in cybersecurity page')).toBe(page === '/ai')
  expect(words.includes('on our Quantum computing and quantum cryptography page')).toBe(
    page === '/quantum'
  )
}

const trustNote = () => document.querySelectorAll('[data-fixed-line="trust-note"]')

describe.each(threatsData.map((t) => [t.threatId, t] as const))('threat %s', (_id, threat) => {
  it('gives its reader every link and one trust line, in plain words', () => {
    render(
      <MemoryRouter>
        <ThreatViewerHost threat={threat} onClose={noop} />
      </MemoryRouter>
    )
    const page = document.body
    // Its document: a Library record that exists, or the source itself.
    const own = screen.queryByTestId('threat-source-record')
    if (own) {
      const links = libraryLinks(own)
      expect(links).toHaveLength(1)
      expect(opensDocument(links[0].getAttribute('href')!)).toBe(true)
      expectHonestLabel(links[0])
    } else {
      const direct = screen.getByTestId('threat-source-direct')
      expect(direct.textContent).toMatch(/\S/)
    }
    expect(screen.getByRole('link', { name: /Open cited source/ })).toHaveAttribute(
      'href',
      threat.sourceUrl
    )
    // Its sector in the Landscape.
    const landscape = within(screen.getByTestId('record-landscape-links')).getAllByRole('link')
    expect(landscape[0].getAttribute('href')).toMatch(/^\/algorithms\?tab=landscape/)
    // One trust line, and the documents it names by title.
    expect(trustNote()).toHaveLength(1)
    expect(page.textContent).not.toMatch(INTERNAL)
  })
})

/**
 * What is NOT established about a record, read from the data's own fields, and the words that must
 * tell the reader. Every case is asserted both ways, so a record never claims a gap it does not have.
 */
describe('open points about a source reach the reader', () => {
  const claimsOf = (id: string) => THREAT_CLAIM_STATUS?.rows?.[id]?.claims ?? {}
  const verdict = (id: string, claim: string) =>
    new Map(Object.entries(claimsOf(id))).get(claim)?.verdict?.toLowerCase()
  const MAIN = ['threat_description', 'crypto_at_risk', 'pqc_replacement']

  it.each(threatsData.map((t) => [t.threatId, t] as const))('%s', (id, threat) => {
    render(
      <MemoryRouter>
        <ThreatViewerHost threat={threat} onClose={noop} />
      </MemoryRouter>
    )
    const page = document.body.textContent ?? ''
    const top = trustNote()[0].textContent ?? ''
    const verdicts = MAIN.map((c) => verdict(id, c))
    const notFound = verdicts.filter((v) => v === 'undeterminable' || v === 'contradicted').length
    const open = verdicts.filter((v) => v !== 'supported').length - notFound

    // The source document itself is not confirmed.
    expect(/not separately confirmed that the link|not yet confirmed/.test(page)).toBe(
      verdict(id, 'main_source') !== 'match'
    )
    // Claims nobody has checked, all of them or some: in the top line and beside the source.
    expect(/not yet checked/.test(top)).toBe(open > 0 || !threat.lastVerified)
    expect(/three main claims are not yet checked/.test(page)).toBe(open === MAIN.length)
    expect(page.includes(`; ${open} not checked yet`)).toBe(open > 0 && open < MAIN.length)
    // Claims the source does not state.
    expect(/our own analysis/.test(top)).toBe(notFound > 0)
    expect(page.includes(`${notFound} not found there`)).toBe(notFound > 0)
    const stated = threat.secondarySources?.some((s) => s.claims.includes('threat_description'))
    expect(page.includes("doesn't itself state the quantum-specific points")).toBe(
      ['undeterminable', 'contradicted'].includes(verdicts[0] ?? '') && !stated
    )
    // Never checked at all, out of date, or a source we want to replace.
    if (!threat.lastVerified) expect(top).toMatch(/^Not yet checked against its source/)
    expect(/stronger source/.test(top)).toBe(threat.sourceUrlQuality === 'url_needs_review')
  })
})

describe.each(AI_ATTACK_RECORDS.map((r) => [r.id, r] as const))('AI case %s', (_id, record) => {
  it('gives its reader every link and one trust line, in plain words', () => {
    render(
      <MemoryRouter>
        <AiAttackViewer record={record} onClose={noop} />
      </MemoryRouter>
    )
    const links = libraryLinks(document.body)
    expect(links).toHaveLength(1)
    expect(opensDocument(links[0].getAttribute('href')!)).toBe(true)
    expectHonestLabel(links[0])
    expect(screen.getByRole('link', { name: /Open cited source/ })).toHaveAttribute(
      'href',
      record.sourceUrl
    )
    const landscape = within(screen.getByTestId('record-landscape-links')).getAllByRole('link')
    expect(landscape[0].getAttribute('href')).toMatch(/^\/algorithms\?tab=landscape/)
    // What protects against it: the defense a story states, or a plain "not named", and lessons.
    const defence = within(screen.getByTestId('ai-defence'))
    const { own, story, none } = aiDefences(record)
    expect([own, story, none].filter(Boolean).length).toBeGreaterThan(0)
    for (const text of [own?.text, story?.text].filter((t) => t !== undefined))
      expect(defence.getByText(text)).toBeInTheDocument()
    if (none)
      expect(screen.getByTestId('ai-defence')).toHaveTextContent(
        sourceGivesAdvice(record, AI_ATTACK_ADVICE) ? AI_GENERAL_ADVICE_BELOW : none
      )
    expect(aiLessons(record).length).toBeGreaterThan(0)
    expect(defence.getAllByRole('link', { name: /^Lesson: / }).length).toBe(
      aiLessons(record).length
    )
    expect(trustNote()).toHaveLength(1)
    expect(document.body.textContent).not.toMatch(INTERNAL)
  })
})

describe('sectors in the Landscape', () => {
  it('every sector with a record on either side has use cases there', () => {
    const sectors = new Set([...threatsData, ...AI_ATTACK_RECORDS].map((r) => r.industry))
    expect([...sectors].filter((s) => landscapeUseCases(s).length === 0)).toEqual([])
  })
})

describe('the other documents of a threat', () => {
  const open = (threat: (typeof threatsData)[number]) =>
    render(
      <MemoryRouter>
        <ThreatSourceAndTrust threat={threat} />
      </MemoryRouter>
    )

  it('never lists the cited source again', () => {
    const own = threatsData.filter((t) => t.secondarySources?.some((s) => isOwnSource(t, s.ref)))
    for (const t of own) {
      const view = open(t)
      for (const line of screen.queryAllByTestId('second-source'))
        for (const s of t.secondarySources!.filter((x) => isOwnSource(t, x.ref)))
          expect(line.innerHTML).not.toContain(`ref=${encodeURIComponent(s.ref)}"`)
      view.unmount()
    }
  })

  it('does not say "also" where nobody recorded that both documents state it', () => {
    const t = threatsData.find((x) => x.secondarySources?.some((s) => !isOwnSource(x, s.ref)))!
    const other = t.secondarySources!.find((s) => !isOwnSource(t, s.ref))!.ref
    const view = open({
      ...t,
      secondarySources: [{ ref: other, claims: ['pqc_replacement'] }],
    })
    expect(screen.getByTestId('second-source')).toHaveTextContent(
      /^Stated in .*: the replacement\.$/
    )
    view.unmount()
    open({
      ...t,
      secondarySources: [{ ref: other, claims: ['pqc_replacement'], only: ['pqc_replacement'] }],
    })
    expect(screen.getByTestId('second-source')).toHaveTextContent(
      /^The replacement: this part comes from .*, not from the source named above\.$/
    )
  })
})
