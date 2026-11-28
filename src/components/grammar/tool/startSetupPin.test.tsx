// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable testing-library/no-container -- the pinned-save and setup marks are data attributes */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { FormulaLine, PinSaveOnPhoneContext, RecordExportBar, SeededFromLine, SetupSheet } from '..'

function phone(on: boolean) {
  vi.stubGlobal(
    'matchMedia',
    (query: string) =>
      ({
        matches: on && query.includes('max-width'),
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList
  )
}

afterEach(() => vi.unstubAllGlobals())

describe('SeededFromLine start actions', () => {
  it('offers Load sample and Seed from my assessment, and calls them', () => {
    const sample = vi.fn()
    const seed = vi.fn()
    render(
      <MemoryRouter>
        <SeededFromLine sources={[]} onLoadSample={sample} onSeedFromAssessment={seed} />
      </MemoryRouter>
    )
    fireEvent.click(screen.getByRole('button', { name: 'Load sample' }))
    fireEvent.click(screen.getByRole('button', { name: 'Seed from my assessment' }))
    expect(sample).toHaveBeenCalledTimes(1)
    expect(seed).toHaveBeenCalledTimes(1)
  })

  it('disables the seed action without a completed assessment and says why with a link', () => {
    const seed = vi.fn()
    render(
      <MemoryRouter>
        <SeededFromLine sources={[]} onSeedFromAssessment={seed} assessmentReady={false} />
      </MemoryRouter>
    )
    expect(screen.getByRole('button', { name: 'Seed from my assessment' })).toBeDisabled()
    expect(screen.getByRole('link', { name: 'Needs data ›' })).toHaveAttribute('href', '/assess')
  })
})

describe('SetupSheet', () => {
  it('keeps the fields in the page from 768 px up', () => {
    phone(false)
    render(
      <SetupSheet count={2} current="Average org">
        <label>
          Systems <input />
        </label>
      </SetupSheet>
    )
    // The fields are in the page (the row is hidden by CSS from 768 px up) and no sheet is open.
    expect(screen.getByLabelText('Systems')).toBeInTheDocument()
    expect(screen.queryByRole('dialog', { name: 'Setup' })).toBeNull()
  })

  it('collapses to one row on a phone and opens the fields as a sheet', () => {
    phone(true)
    render(
      <SetupSheet count={2} current="Average org">
        <label>
          Systems <input />
        </label>
      </SetupSheet>
    )
    // The fields stay mounted (what was chosen is kept); the sheet opens from the row.
    expect(screen.queryByRole('dialog', { name: 'Setup' })).toBeNull()
    const row = screen.getByRole('button', { name: 'Setup · 2 settings · Average org' })
    fireEvent.click(row)
    expect(screen.getByRole('dialog', { name: 'Setup' })).toBeInTheDocument()
    expect(screen.getByLabelText('Systems')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

describe('pinned Save', () => {
  it('pins Save on a phone when the frame asks for it, and not otherwise', () => {
    const { container, rerender } = render(<RecordExportBar onSave={() => {}} />)
    expect(container.querySelector('[data-pinned-save]')).toBeNull()
    rerender(
      <PinSaveOnPhoneContext.Provider value>
        <RecordExportBar onSave={() => {}} />
      </PinSaveOnPhoneContext.Provider>
    )
    expect(container.querySelector('[data-pinned-save]')).not.toBeNull()
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument()
  })
})

describe('FormulaLine', () => {
  it('draws the formula as one marked line', () => {
    const { container } = render(<FormulaLine>6 × $75,000 = $450,000</FormulaLine>)
    expect(container.querySelector('[data-slot-part="formula"]')).toHaveTextContent('$450,000')
  })
})
