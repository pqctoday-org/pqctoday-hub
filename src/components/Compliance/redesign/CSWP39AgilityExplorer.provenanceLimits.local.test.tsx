// SPDX-License-Identifier: AGPL-3.0-only
// The NIST CSWP.39 playbook (the same one a phone shows) states that it is a Hub synthesis with an
// extraction date, never NIST's own section structure.
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { CSWP39AgilityExplorer } from './CSWP39AgilityExplorer'

describe('CSWP.39 playbook source limits', () => {
  it('names the Hub synthesis and the extraction date, and never claims a review date', () => {
    render(
      <MemoryRouter>
        <CSWP39AgilityExplorer chrome={{ header: null, notice: null, isPhone: false }} />
      </MemoryRouter>
    )
    expect(
      screen.getByText(/PQC Today synthesis — not NIST.s section structure/)
    ).toBeInTheDocument()
    expect(screen.queryByText(/data reviewed/)).not.toBeInTheDocument()
  })
})
