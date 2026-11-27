// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { FacetColumn } from './FacetColumn'

describe('FacetColumn item detail', () => {
  it('shows an optional detail line under its row, and leaves a row without one as before', () => {
    render(
      <FacetColumn
        groups={[
          {
            id: 'region',
            title: 'Region',
            items: [
              {
                id: 'eu',
                label: 'EU',
                count: 64,
                pressed: false,
                onToggle: () => {},
                detail: '13 countries and bodies',
              },
              { id: 'apac', label: 'APAC', count: 40, pressed: false, onToggle: () => {} },
            ],
          },
        ]}
      />
    )
    expect(screen.getByText('13 countries and bodies')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^EU/ })).toBeInTheDocument()
    expect(document.querySelectorAll('[data-facet-item]')).toHaveLength(2)
    expect(document.querySelectorAll('[data-facet-item="apac"] .type-small')).toHaveLength(0)
  })
})
