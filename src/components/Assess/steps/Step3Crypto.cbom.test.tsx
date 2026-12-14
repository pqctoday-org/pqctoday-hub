// SPDX-License-Identifier: AGPL-3.0-only
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { Step3Crypto } from './Step3Crypto'
import { AssessViewRedesign } from '../redesign/AssessViewRedesign'
import { LibraryCBOMBuilder } from '@/components/PKILearning/modules/CryptoMgmtModernization/workshop/LibraryCBOMBuilder'
import { useAssessmentStore } from '@/store/useAssessmentStore'
import { usePersonaStore } from '@/store/usePersonaStore'

describe('Task 1: CBOM Import discoverability & CBOM Builder → Assess handoff', () => {
  beforeEach(() => {
    useAssessmentStore.getState().reset()
    usePersonaStore.getState().setPersona('architect')
  })

  it.each(['developer', 'architect', 'ops'] as const)(
    'shows CbomImportPanel prominently on Step 3 for %s persona',
    (persona) => {
      usePersonaStore.getState().setPersona(persona)
      render(
        <MemoryRouter initialEntries={['/assess?step=3']}>
          <Step3Crypto />
        </MemoryRouter>
      )
      expect(screen.getByTestId('cbom-import-panel')).toBeInTheDocument()
      expect(screen.getByText(/Have a CBOM\? Import it instead/i)).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Choose file' })).toBeInTheDocument()
    }
  )

  it('hides CbomImportPanel for executive persona', () => {
    usePersonaStore.getState().setPersona('executive')
    render(
      <MemoryRouter initialEntries={['/assess?step=3']}>
        <Step3Crypto />
      </MemoryRouter>
    )
    expect(screen.queryByTestId('cbom-import-panel')).not.toBeInTheDocument()
  })

  it('applies multiple CBOM algorithms in the same category without toggling the category off', async () => {
    usePersonaStore.getState().setPersona('ops')
    useAssessmentStore.getState().setCryptoUnknown(true)
    render(
      <MemoryRouter initialEntries={['/assess?step=3']}>
        <Step3Crypto />
      </MemoryRouter>
    )
    const cbom = JSON.stringify({
      bomFormat: 'CycloneDX',
      specVersion: '1.7',
      components: [
        { type: 'cryptographic-asset', name: 'RSA-2048' },
        { type: 'cryptographic-asset', name: 'ECDSA P-256' },
      ],
    })
    const file = new File([cbom], 'sample-cbom.json', { type: 'application/json' })
    Object.defineProperty(file, 'text', { value: async () => cbom })

    fireEvent.change(screen.getByLabelText('Import a CycloneDX CBOM'), {
      target: { files: [file] },
    })
    const applyBtn = await screen.findByRole('button', { name: /Apply 2 to my answer/i })
    fireEvent.click(applyBtn)

    const state = useAssessmentStore.getState()
    expect(state.cryptoUnknown).toBe(false)
    expect(state.currentCrypto).toEqual(expect.arrayContaining(['RSA-2048', 'ECDSA P-256']))
    expect(state.currentCryptoCategories.length).toBeGreaterThan(0)
  })

  it('shows seeded banner on Step 3 when navigated from CBOM Builder', () => {
    useAssessmentStore.getState().toggleCrypto('RSA-2048')
    render(
      <MemoryRouter initialEntries={['/assess?step=3&seeded=cbom']}>
        <Step3Crypto />
      </MemoryRouter>
    )
    expect(screen.getByTestId('cbom-seeded-banner')).toHaveTextContent(/Seeded 1 algorithm/i)
  })

  it('seeds CBOM Builder algorithms into assessment store and navigates to Crypto step with exact count', () => {
    // Pre-populate a completed assessment and an existing manual selection to verify:
    // 1) completed status transitions to in-progress, 2) banner shows exact newly added count
    useAssessmentStore.getState().toggleCrypto('SHA-256')
    useAssessmentStore.setState({ assessmentStatus: 'complete' })

    render(
      <MemoryRouter initialEntries={['/business/tools/crypto-cbom-builder']}>
        <Routes>
          <Route path="/business/tools/crypto-cbom-builder" element={<LibraryCBOMBuilder />} />
          <Route path="/assess" element={<Step3Crypto />} />
        </Routes>
      </MemoryRouter>
    )
    const btn = screen.getByTestId('cbom-use-in-assess')
    expect(btn).toBeEnabled()
    fireEvent.click(btn)

    const state = useAssessmentStore.getState()
    expect(state.assessmentStatus).toBe('in-progress')
    expect(state.currentCrypto.length).toBeGreaterThan(1)
    expect(state.currentCryptoCategories.length).toBeGreaterThan(0)
    const addedCount = state.currentCrypto.length - 1
    expect(screen.getByTestId('cbom-seeded-banner')).toHaveTextContent(
      new RegExp(`Seeded ${addedCount} algorithm`, 'i')
    )
  })

  it.each(['quick', 'comprehensive'] as const)(
    'renders browser-local CycloneDX 1.6+ CBOM import panel for Security Architect in %s track on Step 3',
    async (mode) => {
      usePersonaStore.getState().setPersona('architect')
      useAssessmentStore.getState().setAssessmentMode(mode)
      useAssessmentStore.getState().setStep(2)
      render(
        <MemoryRouter initialEntries={[`/assess?mode=${mode}&step=3`]}>
          <AssessViewRedesign />
        </MemoryRouter>
      )
      const panel = screen.getByTestId('cbom-import-panel')
      expect(panel).toBeInTheDocument()
      expect(panel).toHaveTextContent(/CycloneDX 1\.6\+/i)
      expect(panel).toHaveTextContent(/Read in your browser/i)
      expect(screen.getByRole('link', { name: /Build a sample in CBOM Builder/i })).toHaveAttribute(
        'href',
        '/business/tools/crypto-cbom-builder'
      )

      const cbom = JSON.stringify({
        bomFormat: 'CycloneDX',
        specVersion: '1.6',
        components: [{ type: 'cryptographic-asset', name: 'RSA-2048' }],
      })
      const file = new File([cbom], 'arch-cbom.json', { type: 'application/json' })
      Object.defineProperty(file, 'text', { value: async () => cbom })
      fireEvent.change(screen.getByLabelText('Import a CycloneDX CBOM'), {
        target: { files: [file] },
      })
      fireEvent.click(await screen.findByRole('button', { name: /Apply 1 to my answer/i }))
      expect(useAssessmentStore.getState().currentCrypto).toContain('RSA-2048')
    }
  )
})
