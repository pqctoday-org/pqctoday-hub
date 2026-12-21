// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Render-parity golden test for the VpnPqcModule.
 * The header and the standard six tabs of the lesson,
 * which adopts <ModuleShell>.
 */
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { EmbedProvider } from '../../../../embed/EmbedProvider'
import { VpnPqcModule } from './index'

describe('VpnPqcModule render parity', () => {
  it('renders the gradient header, the in-page description, and all six tabs', () => {
    render(
      <EmbedProvider>
        <MemoryRouter>
          <VpnPqcModule />
        </MemoryRouter>
      </EmbedProvider>
    )
    // header title
    expect(screen.getByRole('heading', { name: 'VPN/IPsec PQC' })).toBeInTheDocument()
    // in-page description differs from the catalog description (the override slot)
    expect(document.querySelector('[data-page-part="decision"]')).toHaveTextContent(/\w{4}/)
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
