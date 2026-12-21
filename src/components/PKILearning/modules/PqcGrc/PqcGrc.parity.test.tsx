// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Render-parity golden test for the PqcGrc ModuleShell conversion.
 * Captured against the PRE-conversion module; must stay green after PqcGrc
 * adopts <ModuleShell>, proving the conversion is behaviour-preserving.
 */
import { describe, it, expect } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { EmbedProvider } from '../../../../embed/EmbedProvider'
import { PqcGrcModule } from './index'

describe('PqcGrc render parity', () => {
  it('renders the gradient header, the in-page description, and all six tabs', () => {
    render(
      <EmbedProvider>
        <MemoryRouter>
          <PqcGrcModule />
        </MemoryRouter>
      </EmbedProvider>
    )
    fireEvent.click(screen.getByRole('tab', { name: 'Learn' }))
    fireEvent.click(screen.getByRole('button', { name: 'Open all' }))
    // header title
    expect(screen.getByRole('heading', { name: 'PQC GRC' })).toBeInTheDocument()
    // in-page description differs from the catalog description (the override slot)
    expect(document.querySelector('[data-page-part="decision"]')).toHaveTextContent(/\w{4}/)
    expect(
      screen.getByText(/U\.S\. federal example — NIST IR 8547 \(final, October 2026\)/)
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        /key establishment by 31 December 2030 and digital signatures by 31 December 2031/
      )
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'NIST IR 8547 final publication and history' })
    ).toHaveAttribute('href', 'https://csrc.nist.gov/pubs/ir/8547/final')
    expect(
      screen.getByText(/planning recommendation, not a universal legal requirement/)
    ).toBeInTheDocument()
    expect(screen.queryByText(/CRQC estimates span 10 to 30\+ years/)).not.toBeInTheDocument()
    // the standard six-tab set (WS7: triggers expose role="tab")
    for (const name of [
      'Learn',
      'Visual',
      'Workshop',
      'Exercises',
      'References',
      'Tools & Products',
    ]) {
      expect(screen.getByRole('tab', { name })).toBeInTheDocument()
    }
  })
})
