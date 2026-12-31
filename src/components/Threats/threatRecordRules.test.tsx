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
import { AI_ATTACK_RECORDS } from '@/data/aiAttackRecords'
import { libraryData } from '@/data/libraryData'
import { allCollectionReferences } from '@/data/referenceCollections'
import { threatsData } from '@/data/threatsData'
import { AiAttackViewer } from './AiAttackViewer'
import { aiDefence, aiLessons } from './aiDefence'
import { landscapeUseCases } from './threatLandscape'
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
  [...root.querySelectorAll('a')].filter((a) => /^Library record/.test(a.textContent?.trim() ?? ''))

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
    expect(screen.getByRole('link', { name: /Open cited source/ })).toHaveAttribute(
      'href',
      record.sourceUrl
    )
    const landscape = within(screen.getByTestId('record-landscape-links')).getAllByRole('link')
    expect(landscape[0].getAttribute('href')).toMatch(/^\/algorithms\?tab=landscape/)
    // What protects against it: the defense a story states, or a plain "not named", and lessons.
    const defence = within(screen.getByTestId('ai-defence'))
    const own = aiDefence(record)
    expect(defence.getByText(own ? own.text : /does not name a defense yet/)).toBeInTheDocument()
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
