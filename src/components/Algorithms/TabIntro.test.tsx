// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter } from 'react-router'
import { algorithmsData } from '@/data/algorithmsData'
import { libraryData } from '@/data/libraryData'
import { tierChip } from './algorithmChips'
import { RowResourceLinks, rowResources } from './RowResourceLinks'
import { isRejectedPath, pqcNameOf } from './transitionPaths'
import { LANDSCAPE_VIEW_INTRO, STATUS_WORDS, TAB_INTRO, TabIntro } from './TabIntro'

describe('tab introductions', () => {
  it('opens every tab with at least one full sentence', () => {
    for (const text of Object.values(TAB_INTRO)) expect(text).toMatch(/^[A-Z“].{60,}\.$/)
  })

  it('explains every status word the Transition Guide uses', () => {
    const explained = new Set(STATUS_WORDS.map((s) => String(s.chip.word)))
    for (const t of algorithmsData.filter((x) => x.status)) {
      const word = String(tierChip(t.statusTier, t.region, t.status).word)
      expect(explained, `${word} (${t.status})`).toContain(word)
    }
    for (const s of STATUS_WORDS) expect(s.meaning.length).toBeGreaterThan(20)
  })

  it('shows the words on the Transition Guide only', () => {
    const { rerender } = render(<TabIntro tab="transition" />)
    expect(screen.getByText('What the status words mean')).toBeInTheDocument()
    rerender(<TabIntro tab="landscape" />)
    expect(screen.queryByText('What the status words mean')).not.toBeInTheDocument()
  })
})

describe('the Industry Landscape views', () => {
  it.each(['mechanism', 'construction', 'parameter'] as const)(
    'the %s view says what to pick there, not "pick an industry"',
    (view) => {
      render(<TabIntro tab="landscape" view={view} />)
      // eslint-disable-next-line security/detect-object-injection -- typed key of a constant map
      expect(screen.getByText(LANDSCAPE_VIEW_INTRO[view].text)).toBeInTheDocument()
      expect(screen.queryByText(/Pick an industry/)).toBeNull()
    }
  )

  it('the Industry view keeps its own text', () => {
    render(<TabIntro tab="landscape" view="industry" />)
    expect(screen.getByText(/^Pick an industry/)).toBeInTheDocument()
  })
})

describe('row resources', () => {
  const names = [
    ...new Set(algorithmsData.filter((t) => t.pqc && !isRejectedPath(t)).map(pqcNameOf)),
  ]

  it('leads to records the Library holds and lessons that exist', () => {
    const ids = new Set(libraryData.map((i) => i.referenceId))
    const { specs, lessons } = rowResources(names)
    expect(specs.length).toBeGreaterThan(0)
    expect(lessons.length).toBeGreaterThan(0)
    for (const s of specs) expect(ids).toContain(s.label)
    for (const l of lessons) expect(l.href).toMatch(/^\/learn\/[a-z0-9-]+$/)
  })

  it('shows both links on a row for ML-KEM', () => {
    render(
      <MemoryRouter>
        <RowResourceLinks names={['ML-KEM-768']} />
      </MemoryRouter>
    )
    const row = screen.getByTestId('row-resources')
    expect(row).toHaveTextContent('Library: FIPS 203')
    expect(row).toHaveTextContent('Learn:')
  })
})
