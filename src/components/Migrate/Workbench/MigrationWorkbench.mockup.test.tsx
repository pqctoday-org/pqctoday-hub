// SPDX-License-Identifier: AGPL-3.0-only
// The Migrate page in the page mockup's order (4.229 mockup round, decisions 47 and 72 to 75).
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { MigrationWorkbench } from './MigrationWorkbench'
import { useMigrateSelectionStore } from '@/store/useMigrateSelectionStore'
import { usePersonaStore } from '@/store/usePersonaStore'
import { softwareData } from '@/data/migrateData'
import { roadmapByVendorId } from '@/data/vendorRoadmapData'
import { groupArchitectureVariants } from './workbenchCatalog'

vi.mock('@/hooks/useIsMobileShell', () => ({ useIsMobileShell: () => false }))
vi.mock('@/hooks/useRevisions', () => ({
  useRevisions: () => ({ revisions: [], isLoading: false, error: null }),
  byRecord: () => [],
}))

const renderAt = (path = '/migrate') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <MigrationWorkbench />
    </MemoryRouter>
  )

beforeEach(() => {
  useMigrateSelectionStore.setState({ plan: [], choice: {}, tab: 'replace' })
  usePersonaStore.setState({ selectedPersona: 'architect' })
})

describe('Migrate, Replace what you own', () => {
  it('header: decision, takeaway, the count of records, For-you line, notice line', () => {
    renderAt()
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
    expect(
      screen.getByText(`${softwareData.length.toLocaleString('en-GB')} records`)
    ).toHaveAttribute('data-chip-count')
    expect(screen.getByText(/For you, /)).toBeInTheDocument()
    expect(screen.getByText(/About this content: educational/)).toBeInTheDocument()
  })

  it('links each selected tab to its own named panel', () => {
    renderAt()
    for (const name of [/^Replace/, /^Plan/, /^Vendor/, /^Evidence/, /^Vulnerabilit/]) {
      fireEvent.click(screen.getByRole('tab', { name }))
      const tab = screen.getByRole('tab', { name, selected: true })
      const panel = screen.getByRole('tabpanel', { name })
      expect(tab).toHaveAttribute('aria-controls', panel.id)
      expect(panel).toHaveAttribute('aria-labelledby', tab.id)
    }
  })

  it('keeps keyboard focus on the new tab after the tab strip remounts', () => {
    renderAt()
    const first = screen.getByRole('tab', { name: /^Replace/ })
    first.focus()
    fireEvent.keyDown(first, { key: 'ArrowRight' })
    expect(screen.getByRole('tab', { name: /^Plan/, selected: true })).toHaveFocus()
  })

  it('the lens row names the role pill and keeps unmapped lenses out of the top filter bar', () => {
    renderAt()
    const lens = within(screen.getByRole('group', { name: 'Lens' }))
    expect(lens.getByRole('button', { name: /Role/ })).toHaveTextContent('Security Architect')
    expect(lens.queryByText(/Not mapped:/)).toBeNull()
  })

  it('role narrowing is on for the reader\'s role and "All roles" clears it', () => {
    renderAt()
    const narrowed = screen.getAllByRole('button', { name: /^Open area / }).length
    fireEvent.click(screen.getByRole('button', { name: /Role/ }))
    fireEvent.click(screen.getByRole('option', { name: 'All roles' }))
    expect(screen.getAllByRole('button', { name: /^Open area / }).length).toBeGreaterThan(narrowed)
  })

  it('stat tiles count the catalogue and filter the list; the pressed tile equals the list', () => {
    renderAt()
    const tiles = within(screen.getByRole('region', { name: 'At a glance' }))
    const available = tiles.getByRole('button', { name: /available/ })
    const count = Number(
      available.querySelector('[data-tile-value]')!.textContent!.replace(/,/g, '')
    )
    fireEvent.click(available)
    expect(available).toHaveAttribute('aria-pressed', 'true')
    expect(
      screen.getByText(new RegExp(`${count.toLocaleString('en-GB')} products in`))
    ).toBeInTheDocument()
  })

  it('the product list shows 25 at a time with the shared footer and Show 25 more', () => {
    renderAt()
    const products = within(screen.getByRole('region', { name: 'Products' }))
    const total = Number(
      products
        .getByText(/^[\d,]+ products in [\d,]+ categories$/)
        .textContent!.split(' ')[0]
        .replace(/,/g, '')
    )
    expect(total).toBeGreaterThan(50)
    const groupedTotal = groupArchitectureVariants(softwareData).length
    const rows = () =>
      products.getAllByRole('listitem').filter((li) => li.querySelector('[data-record-tag]'))
    expect(rows()).toHaveLength(25)
    expect(
      products.getByText(`Showing 1–25 of ${groupedTotal.toLocaleString('en-GB')}`)
    ).toBeInTheDocument()
    fireEvent.click(products.getByRole('button', { name: 'Show 25 more' }))
    expect(rows()).toHaveLength(50)
    expect(
      products.getByText(`Showing 1–50 of ${groupedTotal.toLocaleString('en-GB')}`)
    ).toBeInTheDocument()
  })

  it('"none or not determined (incl. PSK)" is one tile and one visible, clearable pill', () => {
    renderAt()
    fireEvent.click(screen.getByRole('button', { name: /none or not determined \(incl\. PSK\)/ }))
    const pill = screen.getByRole('button', { name: 'None or not determined (incl. PSK)' })
    expect(pill).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(pill)
    expect(
      screen.queryByRole('button', { name: 'None or not determined (incl. PSK)' })
    ).not.toBeInTheDocument()
  })

  it('the 4 At a glance stat tiles sum to the exact total record count', () => {
    renderAt()
    const tiles = within(screen.getByRole('region', { name: 'At a glance' }))
    const values = tiles
      .getAllByRole('button')
      .map((btn) => Number(btn.querySelector('[data-tile-value]')!.textContent!.replace(/,/g, '')))
    expect(values).toHaveLength(4)
    expect(values.reduce((sum, n) => sum + n, 0)).toBe(softwareData.length)
  })

  it('collapses the At a glance stat tiles when a search query is active', () => {
    renderAt()
    expect(screen.getByRole('region', { name: 'At a glance' })).toBeInTheDocument()
    const search = screen.getByRole('searchbox', { name: 'Search migrate' })
    fireEvent.change(search, { target: { value: 'openssl' } })
    expect(screen.queryByRole('region', { name: 'At a glance' })).not.toBeInTheDocument()
    fireEvent.change(search, { target: { value: '   ' } })
    expect(screen.getByRole('region', { name: 'At a glance' })).toBeInTheDocument()
  })

  it('applies sticky positioning, z-index, and scroll-margin clearance to the tab bar so sticky header does not intercept tab clicks', () => {
    renderAt()
    const tablist = screen.getByRole('tablist', { name: 'Migrate' })
    expect(tablist.parentElement?.className).toContain('sticky')
    expect(tablist.parentElement?.className).toContain('z-30')
    expect(tablist.parentElement?.className).toContain('scroll-mt-28')
    expect(tablist.parentElement?.className).toContain('[&_button]:scroll-mt-28')
  })

  it('groups Chainguard FIPS Provider CPU/architecture sub-variants into one row on page 1', () => {
    renderAt()
    const products = within(screen.getByRole('region', { name: 'Products' }))
    const chainguardTitles = products.queryAllByText(/Chainguard FIPS Provider for OpenSSL/i)
    expect(chainguardTitles).toHaveLength(1)
    expect(products.getByText('9 CPU builds')).toBeInTheDocument()
  })

  it('areas are compact cards, and the foundations a group of the facet column', () => {
    renderAt()
    expect(screen.getByText('RSA-2048 / X25519 → X25519 + ML-KEM-768 (example)')).toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: 'Add TLS key exchange to plan' }))
    expect(
      screen.getByRole('button', { name: 'Remove TLS key exchange from plan' })
    ).toHaveAttribute('aria-pressed', 'true')
    // The foundations are a group of the left facet column, not a block of the page.
    expect(
      within(screen.getByRole('group', { name: 'Filter the products' })).getByText(
        'Foundations & infrastructure'
      )
    ).toBeInTheDocument()
  })

  it('opening an area replaces the picker, with a way back to all areas', () => {
    renderAt()
    fireEvent.click(screen.getAllByRole('button', { name: /^Open area / })[0])
    expect(screen.queryByRole('heading', { name: 'Pick an area' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Add .* to plan/ })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '‹ All areas' }))
    expect(screen.getByRole('heading', { name: 'Pick an area' })).toBeInTheDocument()
  })

  it('products are rows with a Product badge, the category and a support chip', () => {
    renderAt()
    const list = within(screen.getByRole('region', { name: 'Products' }))
    expect(list.getAllByText('Product').length).toBeGreaterThan(0)
    expect(list.getByText(/^Showing 1–25 of /)).toBeInTheDocument()
  })
})

describe('Migrate, Plan & sequence and Vendor roadmaps', () => {
  it('an empty plan holds the one call to action', () => {
    renderAt('/migrate?tab=plan-sequence')
    expect(screen.getByText('Nothing in your plan yet.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Add what you run ›' })).toBeInTheDocument()
  })

  it('each vendor row says whether it rests on a published roadmap or on enrichment only', () => {
    renderAt('/migrate?tab=vendor-roadmaps')
    const rows = within(screen.getByRole('region', { name: 'Vendor roadmaps' }))
    expect(roadmapByVendorId.size).toBeGreaterThan(0)
    expect(rows.getAllByText('Published roadmap').length).toBeGreaterThan(0)
  })

  it('excludes non-vendor regulators with 0 products (ANSSI) and no-public-roadmap entries (AIMS) from Vendor roadmaps', () => {
    renderAt('/migrate?tab=vendor-roadmaps')
    const search = screen.getByRole('searchbox', { name: 'Filter vendor roadmaps' })
    fireEvent.change(search, { target: { value: 'ANSSI' } })
    expect(screen.queryByText('ANSSI')).not.toBeInTheDocument()
    fireEvent.change(search, { target: { value: 'AIMS' } })
    expect(
      screen.queryByText(/African Institute for Mathematical Sciences/i)
    ).not.toBeInTheDocument()
  })
})
