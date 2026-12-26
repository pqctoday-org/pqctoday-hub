// SPDX-License-Identifier: AGPL-3.0-only
import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import '@testing-library/jest-dom'
import { EmbedProvider } from '../../../../embed/EmbedProvider'
import { useModuleStore } from '@/store/useModuleStore'
import { useTLSStore, type TLSRunRecord } from '@/store/tls-learning.store'
import { TLSBasicsModule } from './TLSBasicsModule'
import { TLSDowngradeScenario } from './components/TLSDowngradeScenario'
import { TLSKeyShareBudget } from './components/TLSKeyShareBudget'
import { TLSExercises } from './components/TLSExercises'

describe('TLSBasics remediations', () => {
  it('uses RoleButton with aria-pressed on all 3 downgrade mode toggles', () => {
    render(<TLSDowngradeScenario />)
    const normalBtn = screen.getByRole('button', { name: /Normal Connection/i })
    const attackBtn = screen.getByRole('button', { name: /Under Attack/i })
    const defendedBtn = screen.getByRole('button', { name: /Classical Retry Refused/i })

    expect(normalBtn).toHaveAttribute('aria-pressed', 'true')
    expect(attackBtn).toHaveAttribute('aria-pressed', 'false')
    expect(defendedBtn).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(attackBtn)
    expect(normalBtn).toHaveAttribute('aria-pressed', 'false')
    expect(attackBtn).toHaveAttribute('aria-pressed', 'true')
    expect(defendedBtn).toHaveAttribute('aria-pressed', 'false')
  })

  it('defends against the forced retry by refusing it, with no PQ Lock or attribution claim', () => {
    const { container } = render(<TLSDowngradeScenario />)
    fireEvent.click(screen.getByRole('button', { name: /Classical Retry Refused/i }))
    expect(screen.getByText('Fallback refused')).toBeInTheDocument()
    expect(container.textContent).toMatch(/refuses to retry without ML-KEM/)
    expect(container.textContent).not.toMatch(/PQ Lock|Westerbaan|Chromium/)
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

  it('does not auto-complete Comparison when advancing Next with fewer than two simulator runs, and marks it complete after two runs', () => {
    useModuleStore.getState().resetModuleProgress('tls-basics')
    useTLSStore.setState({ runHistory: [] })

    const baseState = useTLSStore.getState()
    const makeRun = (id: number, withInputs: boolean): TLSRunRecord => ({
      id,
      timestamp: new Date('2026-12-18T12:00:00Z'),
      inputs: withInputs
        ? {
            clientConfig: baseState.clientConfig,
            serverConfig: baseState.serverConfig,
            clientMessage: 'PING',
            serverMessage: 'PONG',
          }
        : undefined,
      cipher: 'TLS_AES_256_GCM_SHA384',
      keyExchange: 'X25519MLKEM768',
      signature: 'ML-DSA-65',
      clientIdentity: 'none',
      serverIdentity: 'ML-DSA-65',
      clientCaKeyType: 'none',
      serverCaKeyType: 'ML-DSA-65',
      totalBytes: 4200,
      handshakeBytes: 3900,
      appDataBytes: 300,
      success: true,
    })

    // Start directly on Workshop Step 2 (comparison, 0-based index 2) via window.location
    window.history.pushState({}, '', '/learn/tls-basics?tab=workshop&step=2')
    render(
      <EmbedProvider>
        <MemoryRouter initialEntries={['/learn/tls-basics?tab=workshop&step=2']}>
          <TLSBasicsModule />
        </MemoryRouter>
      </EmbedProvider>
    )

    // Advancing Next past Comparison with 0 runs moves to Step 3 (hsm-demo) without marking comparison complete
    fireEvent.click(screen.getByRole('button', { name: /Next/i }))
    expect(useModuleStore.getState().modules['tls-basics']?.completedSteps ?? []).not.toContain(
      'comparison'
    )

    // One genuine simulator run + one input-less record still keeps comparison incomplete
    act(() => {
      useTLSStore.setState({ runHistory: [makeRun(1, true), makeRun(2, false)] })
    })
    expect(useModuleStore.getState().modules['tls-basics']?.completedSteps ?? []).not.toContain(
      'comparison'
    )

    // Recording a second genuine simulator run completes comparison
    act(() => {
      useTLSStore.setState({ runHistory: [makeRun(1, true), makeRun(3, true)] })
    })
    expect(useModuleStore.getState().modules['tls-basics']?.completedSteps ?? []).toContain(
      'comparison'
    )
    window.history.pushState({}, '', '/')
  })
})
