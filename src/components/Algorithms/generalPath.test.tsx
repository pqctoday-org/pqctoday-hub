// SPDX-License-Identifier: AGPL-3.0-only
/** A card whose own sources name no replacement shows the general path, marked as general. Real data. */
import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { mechanismGroup } from '@/data/cryptoMechanisms'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { generalPathFor } from './generalPath'
import { IndustryLandscapeView } from './IndustryLandscapeView'

const { useCases } = loadIndustryLandscape()

describe('generalPathFor', () => {
  it('names the published standards for the same job, and says when there are more', () => {
    expect(generalPathFor(['RSA-sig', 'ECDSA'])).toEqual({
      from: ['RSA-sig', 'ECDSA'],
      to: ['ML-DSA', 'SLH-DSA'],
      more: true,
      none: [],
    })
    expect(generalPathFor(['ECDH', 'FFDH'])?.to).toEqual(['ML-KEM'])
  })

  it('says that nothing is standardized when the record says so, and nothing for ciphers', () => {
    expect(generalPathFor(['BLS'])).toEqual({ from: [], to: [], more: false, none: ['BLS'] })
    expect(generalPathFor(['AES', 'SHA'])).toBeNull()
  })
})

describe('the card', () => {
  it('every line with no recorded replacement carries the general path, and no other line does', () => {
    let notes = 0
    for (const industry of new Set(useCases.map((u) => u.industry))) {
      const { unmount } = render(
        <MemoryRouter
          initialEntries={[`/algorithms?tab=landscape&industry=${encodeURIComponent(industry)}`]}
        >
          <IndustryLandscapeView />
        </MemoryRouter>
      )
      for (const uc of useCases.filter((u) => u.industry === industry)) {
        const card = document.querySelector<HTMLElement>(`[data-use-case="${uc.useCaseId}"]`)
        if (!card) throw new Error(`no card for ${uc.useCaseId}`)
        if (uc.classicalMechanisms.length + uc.pqcMechanisms.length === 0) {
          expect(within(card).getByTestId('no-mechanism-named')).toBeInTheDocument()
          continue
        }
        const open = (['key-exchange', 'signature', 'commitment'] as const).filter(
          (g) =>
            uc.classicalMechanisms.some((m) => mechanismGroup(m) === g) &&
            !uc.pqcMechanisms.some((m) => mechanismGroup(m) === g)
        )
        const paths = within(card).queryAllByTestId('general-path')
        expect(paths, uc.useCaseId).toHaveLength(open.length)
        for (const p of paths) {
          expect(p).toHaveTextContent(/^In general:/)
          expect(p).toHaveTextContent(
            'This is the general path, not this sector’s plan.'.replace('’', "'")
          )
        }
        notes += paths.length
      }
      unmount()
    }
    expect(notes).toBeGreaterThan(60)
  }, 60_000)
})

describe('a linked card', () => {
  it('is marked for as long as the address names it', () => {
    render(
      <MemoryRouter
        initialEntries={['/algorithms?tab=landscape&industry=Legal&usecase=leg-timestamp']}
      >
        <IndustryLandscapeView />
      </MemoryRouter>
    )
    const mark = screen.getByTestId('linked-use-case')
    expect(mark.closest('[data-use-case]')).toHaveAttribute('data-use-case', 'leg-timestamp')
  })
})
