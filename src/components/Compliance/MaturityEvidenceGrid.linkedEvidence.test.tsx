// SPDX-License-Identifier: AGPL-3.0-only
/**
 * A link to one document's evidence (`?evref=`) says what the rows are: machine-extracted
 * candidate practices to verify against the primary source. The limit shows on every screen width.
 */
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MaturityEvidenceGrid } from './MaturityEvidenceGrid'
import { maturityRequirements } from '@/data/maturityGovernanceData'

describe('MaturityEvidenceGrid: linked evidence', () => {
  const refId = maturityRequirements[0].refId

  it('states the extraction limit when filtered to one document', () => {
    render(<MaturityEvidenceGrid requirements={maturityRequirements} initialRefFilter={refId} />)
    expect(screen.getByText(/^Filtered to:/)).toBeInTheDocument()
    const limits = screen.getByTestId('linked-evidence-limits')
    expect(limits).toHaveTextContent(
      'These are machine-extracted candidate practices, not automatically legal requirements.'
    )
    expect(limits).toHaveTextContent(
      'Verify the passage and primary source before relying on them.'
    )
  })

  it('has no such line when the whole map shows', () => {
    render(<MaturityEvidenceGrid requirements={maturityRequirements} />)
    expect(screen.queryByTestId('linked-evidence-limits')).not.toBeInTheDocument()
  })
})
