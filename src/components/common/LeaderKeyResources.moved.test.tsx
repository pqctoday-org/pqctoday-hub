// SPDX-License-Identifier: AGPL-3.0-only
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import type { Leader } from '@/data/leadersData'
import { LeaderKeyResources } from './LeaderKeyResources'

describe('a leader reference that moved out of the Library', () => {
  it('names the collection it is in and links there', () => {
    const leader = {
      keyResourceRefs: ['FIPS 203', 'BSI-ANSSI-QKD-Position-2024'],
    } as unknown as Leader
    render(
      <MemoryRouter>
        <LeaderKeyResources leader={leader} />
      </MemoryRouter>
    )
    expect(screen.getByText('Cited in the Library')).toBeInTheDocument()
    expect(screen.getByText('Cited in the Quantum references')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /BSI-ANSSI-QKD-Position-2024/ })).toHaveAttribute(
      'href',
      '/quantum?id=QT%3ABSI-ANSSI-QKD-Position-2024'
    )
  })
})
