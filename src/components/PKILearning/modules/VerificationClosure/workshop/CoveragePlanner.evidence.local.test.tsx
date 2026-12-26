// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import '@testing-library/jest-dom'
import { CoveragePlanner } from './CoveragePlanner'

describe('Coverage plan proof labels', () => {
  it('labels the sampled Tier-3 count as a sampled check, matching how it is computed', () => {
    render(<CoveragePlanner />)
    const table = within(screen.getByRole('table', { name: 'Verification plan' }))
    const tier3 = table.getByRole('row', { name: /Tier-3/ })
    expect(tier3).toHaveTextContent('514')
    expect(tier3).toHaveTextContent('sampled check')
    expect(tier3).not.toHaveTextContent('drift monitoring')
    expect(table.getByRole('row', { name: /Total verifications/ })).toHaveTextContent('644')
  })
})
