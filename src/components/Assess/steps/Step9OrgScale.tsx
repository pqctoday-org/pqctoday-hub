// SPDX-License-Identifier: AGPL-3.0-only
import { useAssessmentStore } from '../../../store/useAssessmentStore'

import { Heading, WizardOptions } from '@/components/grammar'
import { NotSureToggle } from './NotSureToggle'

import { PersonaHint } from './PersonaHint'

import type { EmbeddedStepProps } from '../redesign/assessFlowModel'

const Step9OrgScale = ({ hideHeading = false, hideHints = false }: EmbeddedStepProps = {}) => {
  const {
    systemCount,
    setSystemCount,
    teamSize,
    setTeamSize,
    scaleUnknown,
    setScaleUnknown,
    industry,
  } = useAssessmentStore()

  const systemOptions = [
    { value: '1-10' as const, label: '1-10 systems' },
    { value: '11-50' as const, label: '11-50 systems' },
    { value: '51-200' as const, label: '51-200 systems' },
    { value: '200-plus' as const, label: '200+ systems' },
  ]

  const teamOptions = [
    { value: '1-10' as const, label: '1-10 engineers' },
    { value: '11-50' as const, label: '11-50 engineers' },
    { value: '51-200' as const, label: '51-200 engineers' },
    { value: '200-plus' as const, label: '200+ engineers' },
  ]

  return (
    <div className="space-y-6">
      {!hideHeading && (
        <>
          <h3 className="type-block-title">What is your organizational scale?</h3>
          <p className="type-body text-muted-foreground">
            Migration scope and team capacity directly affect timelines and effort.
          </p>
        </>
      )}

      {!hideHints && <PersonaHint stepKey="scale" />}

      <NotSureToggle
        pressed={scaleUnknown}
        onToggle={setScaleUnknown}
        hint={`Recommended for ${industry || 'your industry'}. You can adjust any selection.`}
      />

      <div className="space-y-2">
        <Heading className="type-block-title">Systems using cryptography</Heading>
        <WizardOptions
          label="Number of systems"
          columns={2}
          options={systemOptions}
          value={systemCount || null}
          onChange={(v) => setSystemCount(v as Parameters<typeof setSystemCount>[0])}
        />
      </div>

      <div className="space-y-2">
        <Heading className="type-block-title">Engineering team size</Heading>
        <WizardOptions
          label="Team size"
          columns={2}
          options={teamOptions}
          value={teamSize || null}
          onChange={(v) => setTeamSize(v as Parameters<typeof setTeamSize>[0])}
        />
      </div>
    </div>
  )
}

export { Step9OrgScale }
