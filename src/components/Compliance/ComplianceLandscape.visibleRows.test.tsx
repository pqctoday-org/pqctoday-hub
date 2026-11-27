// SPDX-License-Identifier: AGPL-3.0-only
//
// The page keeps what the Landscape lists (for its Export CSV) in its own state. Reporting the
// rows must settle after one report per change: a list that is rebuilt on every render would ask
// the page to re-render, which rebuilds the list, without end.
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { useState } from 'react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { ComplianceLandscape } from './ComplianceLandscape'
import { complianceFrameworks, type ComplianceFramework } from '@/data/complianceData'

const FRAMEWORKS = complianceFrameworks.slice(0, 40)

function Host({ regionScope }: { regionScope?: never[] }) {
  const [visible, setVisible] = useState<ComplianceFramework[]>([])
  return (
    <MemoryRouter>
      <ComplianceLandscape
        frameworks={FRAMEWORKS}
        regionScope={regionScope}
        onVisibleFrameworksChange={setVisible}
      />
      <output data-testid="reported">{visible.length}</output>
    </MemoryRouter>
  )
}

describe('ComplianceLandscape reports the rows it lists', () => {
  it('settles on the listed rows without a render loop', () => {
    render(<Host />)
    expect(Number(screen.getByTestId('reported').textContent)).toBeGreaterThan(0)
  })
  it('settles when the page hands it a new empty region scope on every render', () => {
    // The page builds this array fresh each render while the reader has picked a region.
    function Fresh() {
      return <Host regionScope={[]} />
    }
    render(<Fresh />)
    expect(Number(screen.getByTestId('reported').textContent)).toBeGreaterThan(0)
  })
})
