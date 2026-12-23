// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { EmbedProvider } from '../../../../embed/EmbedProvider'
import { SecureBootIntroduction } from './components/SecureBootIntroduction'
import { SecureBootExercises } from './components/SecureBootExercises'
import { AttestationFlowDesigner } from './workshop/AttestationFlowDesigner'
import { TPMKeyHierarchyExplorer } from './workshop/TPMKeyHierarchyExplorer'
import { ATTESTATION_TYPES, BOOT_CHAIN_STAGES } from './data/secureBootConstants'

const pageText = () => (document.body.textContent ?? '').replace(/\s+/g, ' ')

const chooseFlow = (name: RegExp) => {
  fireEvent.click(screen.getByRole('button', { name: /Attestation Type/i }))
  fireEvent.click(screen.getByRole('option', { name }))
}

describe('Secure Boot: attestation flows', () => {
  it('shows the TPM quote as one TPM2_Quote step that also signs', () => {
    render(
      <MemoryRouter>
        <AttestationFlowDesigner />
      </MemoryRouter>
    )
    expect(pageText()).toMatch(
      /TPM2_Quote: the TPM hashes the selected PCRs.*signs it with the AIK/
    )
    expect(pageText()).not.toContain('TPM2_Sign')
  })

  it('shows FIDO Device Onboard with server-only TLS and no post-quantum attestation', () => {
    render(
      <MemoryRouter>
        <AttestationFlowDesigner />
      </MemoryRouter>
    )
    chooseFlow(/FIDO Device Onboard/i)
    expect(pageText()).toContain('TLS with server authentication only')
    expect(pageText()).not.toContain('mutual authentication')
    expect(pageText()).not.toContain('ML-DSA-65 (PQC)')
    expect(pageText()).not.toContain('RSA-2048 or ECDSA P-384')
  })
})

describe('Secure Boot: claims kept to what is supported', () => {
  it('does not require ML-DSA of update systems and marks dual signing as not yet offered', () => {
    render(
      <EmbedProvider>
        <MemoryRouter>
          <SecureBootIntroduction onNavigateToWorkshop={() => {}} />
        </MemoryRouter>
      </EmbedProvider>
    )
    expect(pageText()).not.toContain('must validate ML-DSA')
    expect(pageText()).toContain('UEFI Secure Boot does not offer this today')
    expect(pageText()).toContain('began expiring in June 2026')
  })

  it('does not call the interim TPM hybrid quantum-safe', () => {
    render(
      <MemoryRouter>
        <TPMKeyHierarchyExplorer />
      </MemoryRouter>
    )
    fireEvent.click(screen.getByRole('button', { name: /Hybrid/i }))
    expect(pageText()).toContain('this is not quantum-safe attestation')
    expect(pageText()).not.toContain('This adds a quantum-safe signature')
    expect(pageText()).not.toContain('ML-DSA signature is quantum-safe')
  })

  it('describes the exercises as the workshop behaves', () => {
    render(
      <MemoryRouter>
        <SecureBootExercises onNavigateToWorkshop={vi.fn()} />
      </MemoryRouter>
    )
    expect(pageText()).not.toContain('certificate chain structures')
    expect(pageText()).toContain('already over the illustrative 100 ms budget at 120 MHz')
  })

  it('names DICE correctly and drops unsupported boot-chain details', () => {
    const chain = JSON.stringify(BOOT_CHAIN_STAGES)
    expect(chain).not.toContain('ECDSA P-384')
    expect(chain).not.toContain('WHQL')
    expect(chain).not.toContain('stored in Boot Guard')
    const attestation = JSON.stringify(ATTESTATION_TYPES)
    expect(attestation).toContain('Device Identifier Composition Engine')
    expect(attestation).not.toContain('RFC-track')
  })
})
