// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi } from 'vitest'
import { act, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'

vi.mock('@/data/migrateData', () => ({
  softwareData: [
    {
      productId: 'p-text',
      softwareName: 'Text Only Product',
      vendorId: 'Acme',
      vendorName: 'Acme',
      pqcSupport: 'Yes (ML-KEM)',
      pqcCapabilityDescription: 'Hybrid mode is not offered; pure ML-KEM only.',
    },
    {
      productId: 'p-struct',
      softwareName: 'Structured Product',
      vendorId: 'Globex',
      vendorName: 'Globex',
      pqcSupport: 'Yes (ML-KEM)',
      pqcCapabilityDescription: '',
      hybridKemSupport: ['tls-default'],
    },
  ],
}))

const selection = vi.hoisted(() => ({ ids: [] as string[] }))
vi.mock('@/store/useMigrateSelectionStore', () => ({
  useSelectedProductIds: () => selection.ids,
}))

import { VendorScorecardBuilder } from './VendorScorecardBuilder'

describe('VendorScorecardBuilder dimension rows and the workshop click step', () => {
  it('the workshop selector finds the row button, and a click opens that dimension', () => {
    render(
      <MemoryRouter>
        <VendorScorecardBuilder />
      </MemoryRouter>
    )
    const sel = '[data-workshop-target="vendor-scorecard-dimension-pqc-algorithm-support"]'
    const row = document.querySelector<HTMLElement>(sel)
    expect(row).not.toBeNull()
    expect(row!.tagName).toBe('BUTTON')
    expect(row).toHaveAttribute('aria-expanded', 'false')
    expect(
      document.querySelector(
        '[data-workshop-target="vendor-scorecard-score-pqc-algorithm-support"]'
      )
    ).toBeNull()
    // The workshop replay clicks the element it finds with el.click().
    act(() => row!.click())
    expect(row).toHaveAttribute('aria-expanded', 'true')
    expect(
      document.querySelector(
        '[data-workshop-target="vendor-scorecard-score-pqc-algorithm-support"]'
      )
    ).not.toBeNull()
  })
})
