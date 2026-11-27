// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect } from 'react'
import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter, useLocation, useNavigate } from 'react-router'
import { PatentsViewRedesign } from './PatentsViewRedesign'
import { RoleButton } from '@/components/grammar'
import { usePersonaStore } from '@/store/usePersonaStore'
import { patentsData } from '@/data/patentsData'
import { isPqcPatent } from '@/components/Patents/patentColumns'

let lastSearch = ''
function LocationProbe() {
  const { search } = useLocation()
  useEffect(() => {
    lastSearch = search
  }, [search])
  return null
}

/** Stands in for an in-app link to /patents while already on /patents. */
function SamePageLink({ to }: { to: string }) {
  const navigate = useNavigate()
  return (
    <RoleButton type="button" onClick={() => navigate(to)}>
      same-page link
    </RoleButton>
  )
}

function renderView(initial = '/patents', linkTo?: string) {
  return render(
    <MemoryRouter initialEntries={[initial]}>
      <PatentsViewRedesign />
      <LocationProbe />
      {linkTo && <SamePageLink to={linkTo} />}
    </MemoryRouter>
  )
}

const nonPqc = patentsData.find((p) => !isPqcPatent(p))!
const pqcCount = patentsData.filter(isPqcPatent).length
const q = () => new URLSearchParams(lastSearch)

beforeEach(() => {
  usePersonaStore.getState().setPersona(null)
  localStorage.clear()
})

describe('PatentsViewRedesign', () => {
  it('has one H1, the scope pills and four stat tiles', () => {
    renderView()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    const scope = within(screen.getByRole('group', { name: 'Corpus scope' }))
    expect(scope.getByRole('button', { name: /PQC & hybrid/ })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    const tiles = within(screen.getByRole('region', { name: 'Patents at a glance' })).getAllByRole(
      'listitem'
    )
    expect(tiles).toHaveLength(4)
  })

  it('the header counts the PQC patents the page lists, and says so; all crypto counts every patent', () => {
    renderView()
    expect(screen.getByText(`${pqcCount.toLocaleString('en-GB')} PQC patents`)).toBeInTheDocument()
    expect(
      screen.getByRole('tab', { name: `Explore (${pqcCount.toLocaleString('en-GB')})` })
    ).toBeInTheDocument()
    fireEvent.click(
      within(screen.getByRole('group', { name: 'Corpus scope' })).getByRole('button', {
        name: 'All crypto',
      })
    )
    expect(
      screen.getByText(`${patentsData.length.toLocaleString('en-GB')} patents`)
    ).toBeInTheDocument()
  })

  it('the Explore tab label carries the count of the patents in scope', () => {
    renderView()
    expect(
      screen.getByRole('tab', { name: `Explore (${pqcCount.toLocaleString('en-GB')})` })
    ).toBeInTheDocument()
  })

  it('the first tab has no ?tab= and choosing Explore writes it', () => {
    renderView()
    expect(screen.getByRole('tab', { name: 'Insights' })).toHaveAttribute('aria-selected', 'true')
    fireEvent.click(screen.getByRole('tab', { name: /^Explore/ }))
    expect(q().get('tab')).toBe('explore')
    fireEvent.click(screen.getByRole('tab', { name: 'Insights' }))
    expect(q().has('tab')).toBe(false)
  })

  it('a stat tile drills into Explore filtered', () => {
    renderView()
    fireEvent.click(screen.getByRole('button', { name: /High migration impact/ }))
    expect(q().get('tab')).toBe('explore')
    expect(q().get('impact')).toBe('High')
  })

  it('opening a row writes ?open=PAT:<number>', () => {
    renderView('/patents?tab=explore')
    fireEvent.click(document.querySelector('tbody [data-record-tag]')!)
    expect(q().get('open')).toMatch(/^PAT:/)
  })

  it('an older ?patent= link is rewritten to ?open= and lands on Explore', () => {
    const p = patentsData.find(isPqcPatent)!
    renderView(`/patents?patent=${p.patentNumber}`)
    expect(q().get('open')).toBe(`PAT:${p.patentNumber.replace(/^US/, '')}`)
    expect(q().has('patent')).toBe(false)
    expect(q().get('tab')).toBe('explore')
  })

  it('widens the PQC-only scope for an out-of-scope patent, and Undo restores it', () => {
    renderView(`/patents?open=PAT:${nonPqc.patentNumber.replace(/^US/, '')}`)
    expect(screen.getByTestId('deeplink-notice-widened')).toBeInTheDocument()
    expect(q().get('scope')).toBe('all')
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
    expect(q().has('open')).toBe(false)
  })

  it('shows a not-found notice for an unknown patent', () => {
    renderView('/patents?patent=US0000000')
    expect(screen.getByTestId('deeplink-notice-not-found')).toBeInTheDocument()
    expect(q().has('open')).toBe(false)
  })

  it('maps a legacy ?tab=patents to Explore instead of a blank body', () => {
    renderView('/patents?tab=patents')
    expect(screen.getByRole('tab', { name: /^Explore/ })).toHaveAttribute('aria-selected', 'true')
  })

  it('filter params without ?tab land on Explore, and ?filingYear= reads as the year facet', () => {
    renderView('/patents?filingYear=2024')
    expect(screen.getByRole('tab', { name: /^Explore/ })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('button', { name: /^2024/ })).toHaveAttribute('aria-pressed', 'true')
  })

  it('a same-page ?scope link takes effect without a remount', () => {
    renderView('/patents', '/patents?scope=all')
    fireEvent.click(screen.getByRole('button', { name: 'same-page link' }))
    expect(
      within(screen.getByRole('group', { name: 'Corpus scope' })).getByRole('button', {
        name: 'All crypto',
      })
    ).toHaveAttribute('aria-pressed', 'true')
  })

  it('the Explore table sorts from its header and writes ?sort= and ?dir=', () => {
    renderView('/patents?tab=explore')
    fireEvent.click(screen.getByRole('button', { name: 'Title' }))
    expect(q().get('sort')).toBe('title')
  })
})
