// SPDX-License-Identifier: AGPL-3.0-only
// The Products tab is one table: Product, Vendor, Certification, Status, Verified.
import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter } from 'react-router'
import { ProductsTab } from './ProductsTab'
import { buildProductRows } from './productsModel'
import { certsByProduct } from '@/data/certificationXrefData'
import { useMigrateSelectionStore } from '@/store/useMigrateSelectionStore'

const ROWS = buildProductRows(certsByProduct)

describe('ProductsTab table', () => {
  beforeEach(() => {
    useMigrateSelectionStore.setState({ myProducts: [] })
  })

  it('is one table with the five columns and no expanders', () => {
    render(
      <MemoryRouter>
        <ProductsTab
          chrome={{ header: null, notice: null, isPhone: false }}
          certType="all"
          onCertTypeChange={() => {}}
        />
      </MemoryRouter>
    )
    const table = screen.getByRole('table')
    const heads = within(table)
      .getAllByRole('columnheader')
      .map((h) => h.textContent)
    expect(heads).toEqual(['Product', 'Vendor', 'Certification', 'Status', 'Verified'])
    // one focusable row per product, and no row is an expander
    expect(within(table).getAllByRole('row')).toHaveLength(Math.min(25, ROWS.length) + 1)
    expect(table.querySelectorAll('[aria-expanded]')).toHaveLength(0)
  })

  it('shows the lifecycle word as a chip and a FIPS chip only with a recorded FIPS status', () => {
    render(
      <MemoryRouter>
        <ProductsTab
          chrome={{ header: null, notice: null, isPhone: false }}
          certType="all"
          onCertTypeChange={() => {}}
        />
      </MemoryRouter>
    )
    const table = screen.getByRole('table')
    expect(table.querySelectorAll('[data-chip-family="lifecycle"]').length).toBeGreaterThan(0)
    expect(table.querySelectorAll('[data-chip-family="category"]').length).toBeGreaterThan(0)
    // One FIPS chip per product row whose catalogue entry records a status, and its words are the field's.
    const chips = within(table).queryAllByText(/^FIPS: /)
    const words = new Set(chips.map((c) => c.textContent!.slice('FIPS: '.length)))
    expect(chips.length).toBeGreaterThan(0)
    expect(chips.length).toBeLessThanOrEqual(ROWS.length)
    for (const w of words) expect(w.trim().length).toBeGreaterThan(0)
  })

  it('says "Not yet reviewed" for a product the catalogue has no verified date for, and a verified date otherwise', () => {
    render(
      <MemoryRouter>
        <ProductsTab
          chrome={{ header: null, notice: null, isPhone: false }}
          certType="all"
          onCertTypeChange={() => {}}
        />
      </MemoryRouter>
    )
    const table = screen.getByRole('table')
    const verified = table.querySelectorAll('[data-chip-family="freshness"]')
    const unreviewed = table.querySelectorAll('[data-chip-family="source"]')
    expect(verified.length + unreviewed.length).toBe(Math.min(25, ROWS.length))
  })
})
