// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { isThreatScenario } from '@/data/threatRecordTypes'
import { threatsData } from '@/data/threatsData'
import { DataFoundationSection } from './DataFoundationSection'

describe('the About page threat count', () => {
  it('counts attack scenarios, as the Threats page does', async () => {
    render(
      <MemoryRouter>
        <DataFoundationSection />
      </MemoryRouter>
    )
    const scenarios = threatsData.filter(isThreatScenario)
    const sectors = new Set(scenarios.map((t) => t.industry)).size
    // eslint-disable-next-line testing-library/no-node-access -- a tile has no role or name to query by
    const tile = (await screen.findByText('Attack Scenarios')).parentElement
    expect(tile).toHaveTextContent(
      new RegExp(`^${scenarios.length}Attack Scenarios${sectors} industry sectors$`)
    )
  })
})
