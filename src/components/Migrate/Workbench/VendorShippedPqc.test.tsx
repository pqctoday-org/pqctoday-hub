// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { roadmapByVendorId } from '@/data/vendorRoadmapData'
import { VendorShippedPqc } from './VendorShippedPqc'
import { vendorViewerRecord } from './migrateViewerRecords'
import { productsForVendor, shippedAlgorithms, shippedPqcProducts } from './workbenchCatalog'

// ResQuant (VND-665) ships ML-KEM, ML-DSA and SLH-DSA hardware cores but has no published PQC
// roadmap. Botan, the earlier example, now has a roadmap row (its development roadmap lists HQC).
// A vendor like this used to read "No roadmaps yet. Nothing has been recorded for this yet."
const SHIPPING_NO_ROADMAP = 'VND-665'

describe('vendor with no roadmap whose products ship PQC', () => {
  it('lists the products that ship PQC today, with their algorithms and proof', () => {
    expect(roadmapByVendorId.get(SHIPPING_NO_ROADMAP) ?? []).toHaveLength(0)
    const shipped = shippedPqcProducts(SHIPPING_NO_ROADMAP)
    expect(shipped.map((p) => p.productId)).toContain('resquant-crypto-accelerator')
    render(<VendorShippedPqc products={shipped} />)
    const block = screen.getByTestId('migrate-vendor-shipped-pqc')
    expect(block.textContent).toMatch(/Ships PQC today/)
    expect(block.textContent).toMatch(/ML-KEM/)
    expect(screen.getByRole('link', { name: 'Proof' })).toHaveAttribute('href', shipped[0].proofUrl)
  })

  it('takes the vendor record provenance from its verified products', () => {
    const rec = vendorViewerRecord(SHIPPING_NO_ROADMAP)
    expect(rec.provenance?.reviewed).toBe(true)
    expect(rec.provenance?.verified).toBeTruthy()
    expect(rec.provenance?.sourceHref).toBe(shippedPqcProducts(SHIPPING_NO_ROADMAP)[0].proofUrl)
  })

  it('never lists a product that does not ship PQC', () => {
    for (const vendorId of new Set([...roadmapByVendorId.keys(), SHIPPING_NO_ROADMAP])) {
      const all = productsForVendor(vendorId).map((p) => p.productId)
      for (const p of shippedPqcProducts(vendorId)) {
        expect(all).toContain(p.productId)
        expect(p.pqcStatusCanonical ?? p.pqcSupport).toMatch(/available|partial|^yes/i)
      }
    }
  })

  it('reads the algorithm list from the support field and nothing from a bare word', () => {
    expect(shippedAlgorithms('Yes (ML-KEM, ML-DSA)')).toBe('ML-KEM, ML-DSA')
    expect(shippedAlgorithms('Yes')).toBeUndefined()
    expect(shippedAlgorithms(undefined)).toBeUndefined()
    expect(shippedAlgorithms('Yes (the cited document names no claimed algorithm)')).toBeUndefined()
    expect(shippedAlgorithms('Yes (X25519MLKEM768 hybrid)')).toBe('X25519MLKEM768 hybrid')
  })

  it('renders nothing for a vendor with no shipping product', () => {
    const { container } = render(<VendorShippedPqc products={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})
