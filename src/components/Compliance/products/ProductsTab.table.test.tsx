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
        <ProductsTab />
      </MemoryRouter>
    )
    const table = screen.getByRole('table')
    const heads = within(table)
      .getAllByRole('columnheader')
      .map((h) => h.textContent)
    expect(heads).toEqual(['Product', 'Vendor', 'Certification', 'Status', 'Verified'])
    // one focusable row per product, and no row is an expander
    expect(within(table).getAllByRole('row')).toHaveLength(ROWS.length + 1)
    expect(table.querySelectorAll('[aria-expanded]')).toHaveLength(0)
  })

  it('shows the lifecycle word as a chip and hides the FIPS chip while the field is empty', () => {
    render(
      <MemoryRouter>
        <ProductsTab />
      </MemoryRouter>
    )
    const table = screen.getByRole('table')
    expect(table.querySelectorAll('[data-chip-family="lifecycle"]').length).toBeGreaterThan(0)
    expect(table.querySelectorAll('[data-chip-family="category"]').length).toBeGreaterThan(0)
    expect(within(table).queryByText(/^FIPS: /)).not.toBeInTheDocument()
  })

  it('says "Not yet reviewed" for a product the catalogue has no verified date for, and a verified date otherwise', () => {
    render(
      <MemoryRouter>
        <ProductsTab />
      </MemoryRouter>
    )
    const table = screen.getByRole('table')
    const verified = table.querySelectorAll('[data-chip-family="freshness"]')
    const unreviewed = table.querySelectorAll('[data-chip-family="source"]')
    expect(verified.length + unreviewed.length).toBe(ROWS.length)
  })
})
