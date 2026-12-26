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
    // The detail line is the row's own text under its pill; the pill itself also uses the small
    // type style, so look only at the row's direct children.
    expect(document.querySelectorAll('[data-facet-item="eu"] > div.type-small')).toHaveLength(1)
    expect(document.querySelectorAll('[data-facet-item="apac"] > div.type-small')).toHaveLength(0)
  })
})
