// SPDX-License-Identifier: AGPL-3.0-only
//
// Parameter sets on the Industry Landscape: the chips on a card, and the
// ?param= lens. Uses a small fixture landscape, not the live CSV.

import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import '@testing-library/jest-dom'
import { landscapeFixtureCsv } from './landscapeParamFixture'

vi.mock('@/data/csvUtils', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/data/csvUtils')>()
  return {
    ...actual,
    loadLatestCSV: (modules: Record<string, unknown>, ...rest: unknown[]) => {
      const isLandscape = Object.keys(modules).some((k) => k.includes('industry_landscape_'))
      const swapped = isLandscape
        ? { './industry_landscape_01012030.csv': landscapeFixtureCsv(true) }
        : modules
      return (actual.loadLatestCSV as (...a: unknown[]) => unknown)(swapped, ...rest)
    },
  }
})

import { IndustryLandscapeView } from './IndustryLandscapeView'
import { ParameterPairing, parameterSuggestions } from './ParameterLens'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'

const { useCases } = loadIndustryLandscape()

function Probe() {
  return <span data-testid="url-search">{useLocation().search}</span>
}
const renderAt = (search: string) =>
  render(
    <MemoryRouter initialEntries={[`/algorithms?tab=landscape${search}`]}>
      <IndustryLandscapeView />
      <Probe />
    </MemoryRouter>
  )
const cardOf = (id: string) =>
  // eslint-disable-next-line testing-library/no-node-access
  document.querySelector<HTMLElement>(`[data-use-case="${id}"]`)

describe('ParameterPairing (card chips)', () => {
  it('renders a chip per parameter set when present', () => {
    const uc = useCases.find((u) => u.useCaseId === 'fx-tls')!
    render(<ParameterPairing uc={uc} />)
    const group = screen.getByRole('group', { name: 'Parameter sets' })
    expect(within(group).getByRole('button', { name: 'ECDSA P-256' })).toBeInTheDocument()
    expect(within(group).getByRole('button', { name: 'RSA-2048' })).toBeInTheDocument()
    expect(within(group).getByRole('button', { name: 'ML-KEM-768' })).toBeInTheDocument()
  })

  it('renders nothing when the row names no parameter set', () => {
    const uc = useCases.find((u) => u.useCaseId === 'fx-plain')!
    const { container } = render(<ParameterPairing uc={uc} />)
    expect(container).toBeEmptyDOMElement()
  })
})

describe('?param= lens', () => {
  it('lists only the use cases naming the key, with a header strip', () => {
    renderAt('&param=ECDSA%20P-256')
    expect(cardOf('fx-signing')).not.toBeNull()
    expect(cardOf('fx-tls')).not.toBeNull()
    expect(cardOf('fx-plain')).toBeNull()
    const header = screen.getByTestId('parameter-header')
    expect(header).toHaveTextContent('ECDSA P-256')
    expect(header).toHaveTextContent('Public key')
    expect(screen.getByTestId('parameter-count')).toHaveTextContent('Named in 2 use cases')
  })

  it('matches a key on the PQC side too', () => {
    renderAt('&param=ML-KEM-768')
    expect(cardOf('fx-tls')).not.toBeNull()
    expect(cardOf('fx-signing')).toBeNull()
  })

  it('shows the picker for an empty value, P-256 first', () => {
    renderAt('&param=')
    const picker = screen.getByTestId('parameter-picker')
    const first = within(picker).getAllByRole('button')[0]
    expect(first).toHaveAccessibleName(/^ECDSA P-256/)
    expect(parameterSuggestions(useCases)[0].key).toBe('ECDSA P-256')
  })

  it('handles an unknown key with a notice and the picker', () => {
    renderAt('&param=NOPE-999')
    expect(screen.getByText(/No parameter set matches "NOPE-999"/)).toBeInTheDocument()
    expect(screen.getByTestId('parameter-picker')).toBeInTheDocument()
    expect(screen.queryByTestId('parameter-header')).toBeNull()
  })

  it('clears like the construction lens: back to the picker', () => {
    renderAt('&param=ECDSA%20P-256')
    const header = screen.getByTestId('parameter-header')
    expect(header).toBeInTheDocument()
    const active = screen.getAllByRole('button', { name: 'ECDSA P-256' })[0]
    fireEvent.click(active)
    expect(screen.getByTestId('parameter-picker')).toBeInTheDocument()
    expect(screen.getByTestId('url-search').textContent).toContain('param=')
  })
})
