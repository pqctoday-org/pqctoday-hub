// SPDX-License-Identifier: AGPL-3.0-only
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import '@testing-library/jest-dom'
import { EmbedProvider } from '../../../../embed/EmbedProvider'
import { LessonStepBarHost, useHostedFlowBar } from '@/components/PKILearning/common/lessonStepBar'
import { HybridCryptoIntroduction } from './components/HybridCryptoIntroduction'
import { HybridCryptoExercises } from './components/HybridCryptoExercises'
import { CertificateTlsExercise } from './workshop/CertificateTlsExercise'
import { ContainedStepWizardHost } from './workshop/ContainedStepWizardHost'
import { StepWizard } from '@/components/PKILearning/modules/DigitalAssets/components/StepWizard'

function OuterLessonObserver() {
  const outerFlow = useHostedFlowBar()
  return <div data-testid="outer-flow-state">{outerFlow ? 'locked' : 'unlocked'}</div>
}

describe('HybridCrypto remediations', () => {
  it('passes step indices 1 and 2 (never MouseEvent) from HybridCryptoIntroduction workshop links', () => {
    const nav = vi.fn()
    render(
      <EmbedProvider>
        <MemoryRouter>
          <HybridCryptoIntroduction onNavigateToWorkshop={nav} />
        </MemoryRouter>
      </EmbedProvider>
    )
    fireEvent.click(screen.getByRole('button', { name: /Try it in the Step 2 workshop/i }))
    expect(nav).toHaveBeenLastCalledWith(1)

    fireEvent.click(screen.getByRole('button', { name: /Try it in the Step 3 workshop/i }))
    expect(nav).toHaveBeenLastCalledWith(2)
  })

  it('keeps outer LessonStepBarHost unlocked when StepWizard runs inside ContainedStepWizardHost', () => {
    render(
      <LessonStepBarHost>
        <OuterLessonObserver />
        <ContainedStepWizardHost>
          <StepWizard
            steps={[
              { id: 's1', title: '1. Gen', description: 'desc', code: 'x', language: 'bash' },
              { id: 's2', title: '2. Encap', description: 'desc', code: 'y', language: 'bash' },
            ]}
            currentStepIndex={0}
            onNext={vi.fn()}
            onBack={vi.fn()}
            onExecute={async () => {}}
            isExecuting={false}
            output={null}
            error={null}
            isStepComplete={false}
          />
        </ContainedStepWizardHost>
      </LessonStepBarHost>
    )
    expect(screen.getByTestId('outer-flow-state')).toHaveTextContent('unlocked')
    expect(screen.getByText('Sub-step 1 of 2')).toBeInTheDocument()
  })

  it('includes guided exercises for Steps 6 (Hybrid Formats) and 7 (Certificate Inspector)', () => {
    const setConfig = vi.fn()
    const goWorkshop = vi.fn()
    render(
      <EmbedProvider>
        <MemoryRouter>
          <HybridCryptoExercises
            onNavigateToWorkshop={goWorkshop}
            onSetWorkshopConfig={setConfig}
          />
        </MemoryRouter>
      </EmbedProvider>
    )
    expect(screen.getByText(/8\. Compare Hybrid X\.509 Certificate Formats/i)).toBeInTheDocument()
    expect(
      screen.getByText(/9\. Inspect DER Trees & Six IETF Reference Certificates/i)
    ).toBeInTheDocument()

    const buttons = screen.getAllByRole('button', { name: /Load.*Run|Start|Open/i })
    fireEvent.click(buttons[7])
    expect(setConfig).toHaveBeenLastCalledWith({ step: 5 })
    fireEvent.click(buttons[8])
    expect(setConfig).toHaveBeenLastCalledWith({ step: 6 })
  })

  it('uses internal Library and Learn links without ietf-ftp in CertificateTlsExercise', () => {
    render(
      <MemoryRouter>
        <CertificateTlsExercise />
      </MemoryRouter>
    )
    const rfc9846Link = screen.getByRole('link', { name: /CertificateVerify \(RFC 9846/i })
    expect(rfc9846Link).toHaveAttribute(
      'href',
      '/library?ref=RFC-9846-The-Transport-Layer-Security-TLS-Protocol-Version-1'
    )
    const simLink = screen.getByRole('link', { name: /Explore the TLS simulator/i })
    expect(simLink).toHaveAttribute('href', '/learn/tls-basics?tab=workshop')
  })
})
