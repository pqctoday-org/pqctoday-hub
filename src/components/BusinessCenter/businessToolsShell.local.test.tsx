// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Business tools catalogue shell: the start-here strip only on the unfiltered
 * view, the tool page's back button returning to the filtered catalogue it came
 * from. The phone catalogue is this same grid (BusinessToolsGrid.phone.test.tsx).
 */
import { afterEach, describe, it, expect, vi } from 'vitest'
import { act, render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router'
import { BusinessToolsGrid } from './BusinessToolsGrid'
import { BusinessToolRoute } from './BusinessToolRoute'
import { BUSINESS_TOOLS } from './businessToolsRegistry'
import { businessToolsBackHref } from './lib/businessToolsBackLink'
import { usePersonaStore } from '@/store/usePersonaStore'
import { getBusinessRoleSequence } from '@/data/businessRoleConfig'

vi.mock('@/utils/analytics', () => ({
  logBusinessToolsSearch: vi.fn(),
  logBusinessToolsFilter: vi.fn(),
  logBusinessToolOpen: vi.fn(),
}))

const START_HEADING = getBusinessRoleSequence(null).heading

const UrlProbe = () => {
  const loc = useLocation()
  return <output data-testid="url">{`${loc.pathname}${loc.search}`}</output>
}

function renderShell(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/business/tools" element={<BusinessToolsGrid />} />
        <Route path="/business/tools/:toolId" element={<BusinessToolRoute />} />
      </Routes>
      <UrlProbe />
    </MemoryRouter>
  )
}

afterEach(() => {
  act(() => usePersonaStore.setState({ selectedPersona: null }))
})

describe('start-here strip', () => {
  it('shows on the unfiltered catalogue', () => {
    renderShell('/business/tools')
    expect(screen.getByText(START_HEADING)).toBeInTheDocument()
  })

  it.each(['zone=governance', 'phase=p0', 'audience=architect'])(
    'is hidden when the %s filter is active',
    (query) => {
      renderShell(`/business/tools?${query}`)
      expect(screen.queryByText(START_HEADING)).not.toBeInTheDocument()
    }
  )
})

describe('back to the catalogue', () => {
  it('returns to the filtered view the tool was opened from', () => {
    renderShell('/business/tools?audience=business&group=phase')
    const raci = BUSINESS_TOOLS.find((t) => t.id === 'raci-builder')!
    fireEvent.click(screen.getAllByRole('link', { name: new RegExp(raci.name) })[0]!)
    expect(screen.getByTestId('url').textContent).toBe('/business/tools/raci-builder')
    const back = screen.getByRole('link', { name: 'Business tools' })
    expect(back).toHaveAttribute('href', '/business/tools?audience=business&group=phase')
    fireEvent.click(back)
    expect(screen.getByTestId('url').textContent).toBe(
      '/business/tools?audience=business&group=phase'
    )
  })

  it('goes to the plain catalogue for a deep link', () => {
    renderShell('/business/tools/raci-builder')
    fireEvent.click(screen.getByRole('link', { name: 'Business tools' }))
    expect(screen.getByTestId('url').textContent).toBe('/business/tools')
  })

  it('accepts only a query string from router state', () => {
    expect(businessToolsBackHref({ fromToolsSearch: '?cat=x' })).toBe('/business/tools?cat=x')
    expect(businessToolsBackHref({ fromToolsSearch: '//evil.example' })).toBe('/business/tools')
    expect(businessToolsBackHref({ fromToolsSearch: 42 })).toBe('/business/tools')
    expect(businessToolsBackHref(null)).toBe('/business/tools')
  })
})
