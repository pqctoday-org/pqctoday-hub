// SPDX-License-Identifier: AGPL-3.0-only
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import '@testing-library/jest-dom'
import { EmbedProvider } from '../../../../embed/EmbedProvider'
import { TLSDowngradeScenario } from './components/TLSDowngradeScenario'
import { TLSKeyShareBudget } from './components/TLSKeyShareBudget'
import { TLSExercises } from './components/TLSExercises'

describe('TLSBasics remediations', () => {
  it('uses RoleButton with aria-pressed on all 3 downgrade mode toggles', () => {
    render(<TLSDowngradeScenario />)
    const normalBtn = screen.getByRole('button', { name: /Normal Connection/i })
    const attackBtn = screen.getByRole('button', { name: /Under Attack/i })
    const defendedBtn = screen.getByRole('button', { name: /With PQ Lock \+ Continuity/i })

    expect(normalBtn).toHaveAttribute('aria-pressed', 'true')
    expect(attackBtn).toHaveAttribute('aria-pressed', 'false')
    expect(defendedBtn).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(attackBtn)
    expect(normalBtn).toHaveAttribute('aria-pressed', 'false')
    expect(attackBtn).toHaveAttribute('aria-pressed', 'true')
    expect(defendedBtn).toHaveAttribute('aria-pressed', 'false')
  })

  it('links TLS 1.3 key schedule to the Library RFC 9846 record instead of broken ietf-ftp URL', () => {
    render(
      <MemoryRouter>
        <TLSKeyShareBudget />
      </MemoryRouter>
    )
    const link = screen.getByRole('link', { name: /TLS 1\.3 key schedule/i })
    expect(link).toHaveAttribute(
      'href',
      '/library?ref=RFC-9846-The-Transport-Layer-Security-TLS-Protocol-Version-1'
    )
  })

  it('displays accurate SEC1/SPKI P-256 and PKCS#1/SPKI RSA-2048 public key sizes in TLSExercises', () => {
    render(
      <EmbedProvider>
        <MemoryRouter>
          <TLSExercises onNavigateToSimulate={vi.fn()} />
        </MemoryRouter>
      </EmbedProvider>
    )
    fireEvent.click(screen.getByText(/Algorithm trade-off reference/i))
    expect(screen.getByText('65 B (SEC1; 64 B raw X||Y) / 91 B (SPKI)')).toBeInTheDocument()
    expect(screen.getByText('270 B (PKCS#1) / 294 B (SPKI)')).toBeInTheDocument()
  })
})
