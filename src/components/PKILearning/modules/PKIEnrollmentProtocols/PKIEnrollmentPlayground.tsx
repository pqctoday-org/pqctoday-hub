// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { LearningFrame, StepStrip, WizardFooter } from '@/components/grammar'
import { useToolStepParam } from '@/components/Playground/toolFrame/toolAddress'
import { ExternalLink } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button-variants'
import { KeyGenStep } from './workshop/KeyGenStep'
import { CmpInitialReq } from './workshop/CmpInitialReq'
import { EstSimpleEnroll } from './workshop/EstSimpleEnroll'
import { CmpKemKeyUpdate } from './workshop/CmpKemKeyUpdate'
import { WORKSHOP_STEPS } from './constants'

/** The Learn lesson's frame for a step, drawn under the same step here. */
const StepFrame: React.FC<{ id: string }> = ({ id }) => {
  const frame = WORKSHOP_STEPS.find((s) => s.id === id)?.frame
  return frame ? <LearningFrame {...frame} /> : null
}

const steps = [
  { id: 'key', label: 'Generate end-entity key' },
  { id: 'cmp', label: 'CMP Initial Request' },
  { id: 'est', label: 'EST simpleenroll' },
  { id: 'update', label: 'CMP KEM Key Update' },
]

export const PKIEnrollmentPlayground: React.FC = () => {
  const navigate = useNavigate()
  const [step, setStep] = useToolStepParam(steps.length)
  const [eeKeyPem, setEeKeyPem] = useState<Uint8Array | null>(null)
  const [eeKeyAlgorithm, setEeKeyAlgorithm] = useState<string | null>(null)

  return (
    <div className="space-y-6">
      <div className="rounded-md border border-primary/30 bg-primary/5 p-3 text-sm">
        Four-step PKI enrollment showcase — RFC 9810 (CMP, obsoletes RFC 4210) · RFC 9883 (CRMF KEM
        POP) · RFC 7030 (EST). Generate a key, enroll via CMP, enroll the same key via EST, then
        perform a quantum-safe KEM key update against an in-browser mock CA (for production, verify
        authorization, HSM key protection, and CA interoperability with your own PKI tools).{' '}
        {/* `underline`, not `hover:underline`: this link sits inside a
            paragraph, so colour alone is not a sufficient affordance
            (axe link-in-text-block / WCAG 1.4.1). */}
        <Link to="/learn/pki-enrollment-protocols?tab=workshop" className="text-primary underline">
          Open the full module for composite enrollment and cert inspection steps.
        </Link>
      </div>

      <StepStrip
        label="PKI enrollment steps"
        steps={steps}
        currentId={steps[step].id}
        onSelect={(id) => setStep(steps.findIndex((item) => item.id === id))}
      />

      <section hidden={step !== 0} className="space-y-3">
        <h2 className="type-section-title">Step 1 — Generate end-entity key</h2>
        <KeyGenStep
          onKeyReady={(algorithm, key) => {
            setEeKeyAlgorithm(algorithm)
            setEeKeyPem(key)
          }}
        />
        <StepFrame id="keygen" />
      </section>

      <section hidden={step !== 1} className="space-y-3">
        <h2 className="type-section-title">Step 2 — CMP Initial Request (ML-DSA signed)</h2>
        <CmpInitialReq eeKeyPem={eeKeyPem} eeKeyAlgorithm={eeKeyAlgorithm} />
        <StepFrame id="cmp-ir" />
      </section>

      <section hidden={step !== 2} className="space-y-3">
        <h2 className="type-section-title">Step 3 — EST simpleenroll (RFC 7030)</h2>
        <EstSimpleEnroll eeKeyPem={eeKeyPem} eeKeyAlgorithm={eeKeyAlgorithm} />
        <StepFrame id="est-enroll" />
      </section>

      <section hidden={step !== 3} className="space-y-3">
        <h2 className="type-section-title">
          Step 4 — CMP KEM Key Update (RFC 9810 / RFC 9883 encrCert POP)
        </h2>
        <CmpKemKeyUpdate />
        <StepFrame id="cmp-kur" />
      </section>

      <WizardFooter
        step={step + 1}
        total={steps.length}
        onBack={() => setStep(step - 1)}
        onSkip={() => setStep(step + 1)}
        onNext={() =>
          step < steps.length - 1 ? setStep(step + 1) : navigate('/learn/pki-enrollment-protocols')
        }
        finishLabel="Open full module"
      />

      {step < steps.length - 1 && (
        <div className="pt-4 border-t border-border">
          <Link
            to="/learn/pki-enrollment-protocols"
            className={buttonVariants({ variant: 'outline', className: 'gap-1' })}
          >
            Open full module <ExternalLink size={14} aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  )
}
