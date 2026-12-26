// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'

vi.mock('@/data/migrateData', () => ({
  softwareData: [
    {
      productId: 'p-app',
      softwareName: 'Unlayered Product',
      infrastructureLayer: 'Application',
      pqcSupport: 'Yes (ML-KEM)',
    },
  ],
}))

vi.mock('@/store/useMigrateSelectionStore', () => ({
  useSelectedProductIds: () => ['p-app'],
  useMigrateSelectionStore: (selector: (s: object) => unknown) => selector({}),
}))

import { InfrastructureSelector } from './InfrastructureSelector'

describe('InfrastructureSelector', () => {
  it('lists a selected product that matches no named layer under Other', () => {
    render(
      <MemoryRouter>
        <InfrastructureSelector />
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { name: 'Other' })).toBeInTheDocument()
    expect(screen.getByText('Unlayered Product')).toBeInTheDocument()
  })
})
