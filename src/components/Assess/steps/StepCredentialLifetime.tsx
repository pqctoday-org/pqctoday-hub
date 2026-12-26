// SPDX-License-Identifier: AGPL-3.0-only
import { Info } from 'lucide-react'

import { useAssessmentStore } from '../../../store/useAssessmentStore'

import { AVAILABLE_CREDENTIAL_LIFETIME } from '../../../hooks/assessmentData'

import { InlineTooltip } from '../../ui/InlineTooltip'

import { WizardOptions } from '@/components/grammar'
import { NotSureToggle } from './NotSureToggle'

import { PersonaHint } from './PersonaHint'
import { WhyWeAskHint } from './WhyWeAskHint'

import type { EmbeddedStepProps } from '../redesign/assessFlowModel'
import { UnresolvedEstimatesNotice } from '@/components/common/UnresolvedEstimatesNotice'
import { QC_FIRST_YEAR } from '@/data/quantumTimeline'

const StepCredentialLifetime = ({
  hideHeading = false,
  hideHints = false,
}: EmbeddedStepProps = {}) => {
  const {
    credentialLifetime,
    toggleCredentialLifetime,
    credentialLifetimeUnknown,
    setCredentialLifetimeUnknown,
    industry,
  } = useAssessmentStore()

  const options = [
    {
      id: 'under-1y',
      label: 'Under 1 year',
      description:
        'Short-lived tokens, ACME auto-renewed certificates, and publicly trusted TLS server certificates (the CA/Browser Forum Baseline Requirements cap these at 200 days for certificates issued from 15 March 2026)',
    },
    {
      id: '1-3y',
      label: '1–3 years',
      description:
        'Private-PKI end-entity certificates, where your own policy sets the lifetime (publicly trusted TLS certificates are shorter than this)',
    },
    {
      id: '3-10y',
      label: '3–10 years',
      description: 'Code signing certificates, intermediate CA certificates',
    },
    {
      id: '10-25y',
      label: '10–25 years',
      description: 'Root CA certificates, long-lived PKI infrastructure',
    },
    {
      id: '25-plus',
      label: '25+ years',
      description: 'Government, aerospace, or critical infrastructure credentials',
    },
    {
      id: 'indefinite',
      label: 'Indefinite / permanent',
      description: 'Blockchain transactions, immutable audit logs, legal records',
    },
  ]

  return (
    <div className="space-y-4">
      {!hideHeading && (
        <>
          <h3 className="type-block-title">
            How long must your digital signatures &amp; certificates remain trusted?
          </h3>
          <p className="text-sm text-muted-foreground">
            Select all that apply — <InlineTooltip term="HNFL">HNFL</InlineTooltip> risk is assessed
            against the longest period. Credentials that outlive the quantum threat horizon are
            vulnerable to signature forgery.
          </p>
        </>
      )}

      {!hideHints && (
        <>
          <PersonaHint stepKey="credential" />
          <WhyWeAskHint stepKey="credential" />
        </>
      )}

      <div className="rounded-xl border border-border bg-muted/10 p-3 border-l-4 border-l-destructive mb-4">
        <div className="flex items-start gap-2">
          <Info size={16} className="text-destructive shrink-0 mt-0.5" aria-hidden="true" />
          <p className="type-small text-muted-foreground">
            <strong className="text-destructive">HNFL</strong>: Adversaries collect public keys and
            signed artifacts today and wait for quantum computers to forge signatures. Root CA
            certificates issued today with a 20-year validity period are a primary HNFL target.
          </p>
        </div>
      </div>

      {/* I don't know — Step 3 model */}
      <NotSureToggle
        pressed={credentialLifetimeUnknown}
        onToggle={setCredentialLifetimeUnknown}
        hint={`Recommended for ${industry || 'your industry'}. You can adjust any selection.`}
      />

      <WizardOptions
        label="Credential lifetime selection"
        multiple
        values={credentialLifetime}
        onToggle={toggleCredentialLifetime}
        value={null}
        onChange={() => undefined}
        options={AVAILABLE_CREDENTIAL_LIFETIME.flatMap((id) => {
          const opt = options.find((o) => o.id === id)
          return opt ? [{ value: opt.id, label: opt.label, description: opt.description }] : []
        })}
      />

      <p className="text-xs text-muted-foreground">
        Root CA certificates issued today with a 20-year validity period must be trusted past the
        planning anchor this site uses for a first CRQC ({QC_FIRST_YEAR}, a planning figure, not a
        source figure). The Global Risk Institute&apos;s 2025 survey of 26 experts found a CRQC
        “quite possible” (28–49%) within 10 years.
      </p>
      <UnresolvedEstimatesNotice detail="oneFigure" />
    </div>
  )
}

export { StepCredentialLifetime }
