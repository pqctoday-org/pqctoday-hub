// SPDX-License-Identifier: AGPL-3.0-only
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { EmbedProvider } from '../../../../embed/EmbedProvider'
import { useModuleStore } from '@/store/useModuleStore'
import { PKIWorkshop } from './index'

vi.mock('./CSRGenerator', () => ({ CSRGenerator: () => <div>CSR Step</div> }))
vi.mock('./RootCAGenerator', () => ({ RootCAGenerator: () => <div>RootCA Step</div> }))
vi.mock('./CertSigner', () => ({ CertSigner: () => <div>CertSigner Step</div> }))
vi.mock('./CertParser', () => ({ CertParser: () => <div>CertParser Step</div> }))
vi.mock('./CRLGenerator', () => ({ CRLGenerator: () => <div>CRL Step</div> }))
vi.mock('./MTCComparison', () => ({ MTCComparison: () => <div>MTC Step</div> }))
vi.mock('./AcmePqcWalkthrough', () => ({ AcmePqcWalkthrough: () => <div>ACME Step</div> }))
vi.mock('./CertCapacityCalculator', () => ({
  CertCapacityCalculator: () => <div>Capacity Step</div>,
}))

describe('PKIWorkshop custom stepper', () => {
  beforeEach(() => {
    useModuleStore.getState().resetModuleProgress('pki-workshop')
  })

  it('marks Steps 7 and 8 as optional reference, keeps Finish enabled after chip jumps, and uses inline Confirm reset without window.confirm', () => {
    const confirmSpy = vi.spyOn(window, 'confirm')
    render(
      <EmbedProvider>
        <MemoryRouter>
          <PKIWorkshop />
        </MemoryRouter>
      </EmbedProvider>
    )
    fireEvent.click(screen.getByRole('tab', { name: 'Workshop' }))

    // Optional labels preserved from manifest.ts on Steps 7 and 8
    expect(
      screen.getByRole('button', { name: /Step 7: ACME \+ PQC \(optional reference\)/i })
    ).toBeInTheDocument()
    const step8Chip = screen.getByRole('button', {
      name: /Step 8: Cert Capacity \(optional reference\)/i,
    })
    expect(step8Chip).toBeInTheDocument()

    // Jumping directly to optional Step 8 while required Steps 1–6 are incomplete keeps Finish disabled with hint
    fireEvent.click(step8Chip)
    // a jump is not work done: no step is recorded
    expect(useModuleStore.getState().modules['pki-workshop']?.completedSteps ?? []).not.toContain(
      'csr'
    )
    expect(screen.getByRole('button', { name: /Finish/i })).toBeDisabled()
    expect(screen.getByText(/Complete Steps 1–6 to finish/i)).toBeInTheDocument()

    // Completing the 6 required steps (0..5) marks the module completed and enables Finish on Step 8 without requiring Steps 7–8
    act(() => {
      for (const id of ['csr', 'root-ca', 'sign', 'parse', 'revoke', 'mtc']) {
        useModuleStore.getState().markStepComplete('pki-workshop', id)
      }
    })
    expect(useModuleStore.getState().modules['pki-workshop']?.status).toBe('completed')
    expect(screen.getByRole('button', { name: /Finish/i })).not.toBeDisabled()

    // Inline two-click Confirm reset (no window.confirm) with focus management
    fireEvent.click(screen.getByRole('button', { name: /Start over/i }))
    expect(confirmSpy).not.toHaveBeenCalled()
    let confirmResetBtn = screen.getByRole('button', { name: /Confirm reset/i })
    expect(confirmResetBtn).toHaveFocus()

    // Cancelling returns focus to Start over without resetting completed steps
    fireEvent.click(screen.getByRole('button', { name: /Cancel/i }))
    const startOverAfterCancel = screen.getByRole('button', { name: /Start over/i })
    expect(startOverAfterCancel).toHaveFocus()
    expect(useModuleStore.getState().modules['pki-workshop']?.status).toBe('completed')

    // Confirming reset clears progress and returns focus to Start over
    fireEvent.click(startOverAfterCancel)
    confirmResetBtn = screen.getByRole('button', { name: /Confirm reset/i })
    expect(confirmResetBtn).toHaveFocus()
    fireEvent.click(confirmResetBtn)
    expect(confirmSpy).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: /Start over/i })).toHaveFocus()
    expect(useModuleStore.getState().modules['pki-workshop']?.completedSteps ?? []).toEqual([])
    confirmSpy.mockRestore()
  })

  it('the five-step Playground workshop can be finished: Finish records the last step', () => {
    render(
      <EmbedProvider>
        <MemoryRouter>
          <PKIWorkshop playgroundMode />
        </MemoryRouter>
      </EmbedProvider>
    )
    fireEvent.click(screen.getByRole('button', { name: /Step 5: Revocation/i }))
    expect(screen.getByRole('button', { name: /Finish/i })).toBeDisabled()
    expect(screen.getByText(/Complete Steps 1–4 to finish/i)).toBeInTheDocument()
    act(() => {
      for (const id of ['csr', 'root-ca', 'sign', 'parse']) {
        useModuleStore.getState().markStepComplete('pki-workshop', id)
      }
    })
    fireEvent.click(screen.getByRole('button', { name: /Finish/i }))
    expect(useModuleStore.getState().modules['pki-workshop']?.completedSteps).toContain('revoke')
    expect(screen.getByRole('button', { name: /Finish/i })).toBeDisabled()
  })
})
