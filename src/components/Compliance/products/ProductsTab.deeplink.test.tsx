// SPDX-License-Identifier: AGPL-3.0-only
//
// Deep-link PR 2 (2026-09-29): `?open=<productId>` opens a Products row in the record viewer (the old `?prod=` is still accepted).
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter } from 'react-router'
import { ProductsTab } from './ProductsTab'
import { buildProductRows, productKey } from './productsModel'
import { certsByProduct } from '@/data/certificationXrefData'
import { useMigrateSelectionStore } from '@/store/useMigrateSelectionStore'

const ROWS = buildProductRows(certsByProduct)
const TARGET = ROWS[1]
const KEY = productKey(TARGET)

const row = (key: string) =>
  document.querySelector<HTMLElement>(`tr[data-record-tag="${CSS.escape(key)}"]`)!
const viewer = () => screen.queryByLabelText(/^Record:/)

describe('ProductsTab ?open=', () => {
  beforeEach(() => {
    useMigrateSelectionStore.setState({ myProducts: [] })
  })

  it('opens the linked product in the record viewer and marks its row', () => {
    render(
      <MemoryRouter>
        <ProductsTab
          chrome={{ header: null, notice: null, isPhone: false }}
          certType="all"
          onCertTypeChange={() => {}}
          openProductId={KEY}
        />
      </MemoryRouter>
    )
    expect(viewer()).toHaveTextContent(TARGET.softwareName)
    expect(row(KEY)).toHaveAttribute('aria-current', 'true')
    expect(screen.queryByTestId(/deeplink-notice/)).not.toBeInTheDocument()
    // The certificates behind the row are in the viewer's detail slot.
    expect(screen.getByTestId('product-certificates')).toBeInTheDocument()
  })

  it('opening a row pushes the product, closing the viewer clears the param', () => {
    const onOpen = vi.fn()
    const onClose = vi.fn()
    const { rerender } = render(
      <MemoryRouter>
        <ProductsTab
          chrome={{ header: null, notice: null, isPhone: false }}
          certType="all"
          onCertTypeChange={() => {}}
          openProductId={null}
          onOpenProduct={onOpen}
          onCloseProduct={onClose}
        />
      </MemoryRouter>
    )
    expect(viewer()).toBeNull()
    fireEvent.click(row(KEY))
    expect(onOpen).toHaveBeenCalledWith(KEY)
    rerender(
      <MemoryRouter>
        <ProductsTab
          chrome={{ header: null, notice: null, isPhone: false }}
          certType="all"
          onCertTypeChange={() => {}}
          openProductId={KEY}
          onOpenProduct={onOpen}
          onCloseProduct={onClose}
        />
      </MemoryRouter>
    )
    fireEvent.click(screen.getByRole('button', { name: /Close/ }))
    expect(onClose).toHaveBeenCalled()
  })

  it('Enter on a focused row opens it', () => {
    const onOpen = vi.fn()
    render(
      <MemoryRouter>
        <ProductsTab
          chrome={{ header: null, notice: null, isPhone: false }}
          certType="all"
          onCertTypeChange={() => {}}
          onOpenProduct={onOpen}
        />
      </MemoryRouter>
    )
    fireEvent.keyDown(row(KEY), { key: 'Enter' })
    expect(onOpen).toHaveBeenCalledWith(KEY)
  })

  it('closes the viewer when the param goes away (Back)', () => {
    const { rerender } = render(
      <MemoryRouter>
        <ProductsTab
          chrome={{ header: null, notice: null, isPhone: false }}
          certType="all"
          onCertTypeChange={() => {}}
          openProductId={KEY}
        />
      </MemoryRouter>
    )
    expect(viewer()).not.toBeNull()
    rerender(
      <MemoryRouter>
        <ProductsTab
          chrome={{ header: null, notice: null, isPhone: false }}
          certType="all"
          onCertTypeChange={() => {}}
          openProductId={null}
        />
      </MemoryRouter>
    )
    expect(viewer()).toBeNull()
  })

  it('widens the inventory view for a product the reader does not own, with Undo', () => {
    const other = ROWS.find((r) => r !== TARGET)!
    useMigrateSelectionStore.setState({ myProducts: [other.productId] })
    render(
      <MemoryRouter>
        <ProductsTab
          chrome={{ header: null, notice: null, isPhone: false }}
          certType="all"
          onCertTypeChange={() => {}}
          openProductId={KEY}
        />
      </MemoryRouter>
    )
    expect(screen.getByTestId('deeplink-notice-widened')).toHaveTextContent(TARGET.softwareName)
    expect(viewer()).toHaveTextContent(TARGET.softwareName)
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
    expect(screen.queryByTestId('deeplink-notice-widened')).not.toBeInTheDocument()
    expect(screen.getByText(/^My products$/i)).toBeInTheDocument()
  })

  it('says not-found for an unknown product, and dismissing clears the param', () => {
    const onClose = vi.fn()
    render(
      <MemoryRouter>
        <ProductsTab
          chrome={{ header: null, notice: null, isPhone: false }}
          certType="all"
          onCertTypeChange={() => {}}
          openProductId="no-such-product"
          onCloseProduct={onClose}
        />
      </MemoryRouter>
    )
    expect(screen.getByTestId('deeplink-notice-not-found')).toHaveTextContent('no-such-product')
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss notice' }))
    expect(onClose).toHaveBeenCalled()
  })
})
