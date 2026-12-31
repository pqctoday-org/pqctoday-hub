// SPDX-License-Identifier: AGPL-3.0-only
/** The stage tiles of the Industry Landscape are the list's status filter (`?migration=`). Real data. */
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import '@testing-library/jest-dom'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { IndustryLandscapeView } from './IndustryLandscapeView'

const { useCases } = loadIndustryLandscape()
const idsAt = (stage: string) =>
  useCases
    .filter((u) => u.migrationStatus === stage)
    .map((u) => u.useCaseId)
    .sort()

function Probe() {
  return <span data-testid="url">{useLocation().search}</span>
}
const url = () => new URLSearchParams(screen.getByTestId('url').textContent ?? '')
const renderAt = (search = '') =>
  render(
    <MemoryRouter initialEntries={[`/algorithms?tab=landscape${search}`]}>
      <IndustryLandscapeView />
      <Probe />
    </MemoryRouter>
  )
const listed = () =>
  [...document.querySelectorAll<HTMLElement>('[data-use-case]')]
    .map((c) => c.dataset.useCase)
    .sort()

describe('Industry Landscape stage tiles', () => {
  it('press a stage to list its use cases, and "use cases" to see the industries again', async () => {
    renderAt()
    expect(listed()).toEqual([])
    fireEvent.click(screen.getByRole('button', { name: /PQC in production/ }))
    await waitFor(() => expect(url().get('migration')).toBe('production'))
    expect(idsAt('production').length).toBeGreaterThan(0)
    expect(listed()).toEqual(idsAt('production'))
    expect(
      screen.getByRole('button', { name: /^5?\d* ?PQC in production/, pressed: true })
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${useCases.length}`) }))
    await waitFor(() => expect(url().has('migration')).toBe(false))
    expect(listed()).toEqual([])
  })

  it('a shared address opens the filtered list, and an unknown stage is ignored', () => {
    const { unmount } = renderAt('&migration=pilot')
    expect(listed()).toEqual(idsAt('pilot'))
    unmount()
    renderAt('&migration=nonsense')
    expect(listed()).toEqual([])
    expect(screen.queryByText(/No use case here/)).toBeNull()
  })

  it('says in one sentence how the industries are ordered and what the estimate is', () => {
    renderAt()
    expect(
      screen.getByText(/Largest market first\..*own estimate of yearly cybersecurity spending/)
    ).toBeInTheDocument()
  })
})

describe('Industry Landscape standard links', () => {
  it('no use case card sends a standard to a bare Library search', () => {
    const industries = [...new Set(useCases.map((u) => u.industry))]
    let links = 0
    for (const industry of industries) {
      const { unmount } = renderAt(`&industry=${encodeURIComponent(industry)}`)
      const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href') ?? '')
      links += hrefs.length
      expect(
        hrefs.filter((h) => /^\/library\?q=/.test(h)),
        industry
      ).toEqual([])
      unmount()
    }
    expect(links).toBeGreaterThan(100)
  })
})
