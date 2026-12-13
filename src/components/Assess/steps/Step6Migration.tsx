// SPDX-License-Identifier: AGPL-3.0-only
import { useAssessmentStore } from '../../../store/useAssessmentStore'
import { usePersonaStore } from '../../../store/usePersonaStore'

import { InlineTooltip } from '../../ui/InlineTooltip'

import { WizardOptions } from '@/components/grammar'
import { NotSureToggle } from './NotSureToggle'

import { PersonaHint } from './PersonaHint'
import { WhyWeAskHint } from './WhyWeAskHint'
import {
  getPersonaStepContent,
  getPersonaOptionDescriptions,
} from '../../../data/personaWizardHints'
import type { EmbeddedStepProps } from '../redesign/assessFlowModel'

const Step6Migration = ({ hideHeading = false, hideHints = false }: EmbeddedStepProps = {}) => {
  const { migrationStatus, setMigrationStatus, migrationUnknown, setMigrationUnknown, industry } =
    useAssessmentStore()
  const persona = usePersonaStore((s) => s.selectedPersona)
  const experienceLevel = usePersonaStore((s) => s.experienceLevel)
  const stepContent = getPersonaStepContent(persona, 'migration', experienceLevel, industry)
  const optionDescs = getPersonaOptionDescriptions(persona, 'migration', industry)

  const statuses = [
    {
      value: 'started' as const,
      label: 'Already Started',
      description:
        optionDescs['started'] ??
        'We have begun implementing PQC algorithms in production or testing.',
    },
    {
      value: 'planning' as const,
      label: 'Planning to Start',
      description:
        optionDescs['planning'] ??
        "We have a roadmap or budget allocated but haven't started implementation.",
    },
    {
      value: 'not-started' as const,
      label: 'Not Started',
      description: optionDescs['not-started'] ?? 'We have not begun any PQC migration activities.',
    },
  ]

  return (
    <div className="space-y-4">
      {!hideHeading && (
        <>
          <h3 className="type-block-title">
            {stepContent.title ?? (
              <>
                What is your <InlineTooltip term="PQC">PQC</InlineTooltip> migration status?
              </>
            )}
          </h3>
          <p className="text-sm text-muted-foreground">
            {stepContent.description ??
              'Understanding where you are in the migration journey helps prioritize recommendations.'}
          </p>
        </>
      )}

      {!hideHints && (
        <>
          <PersonaHint stepKey="migration" />
          <WhyWeAskHint stepKey="migration" />
        </>
      )}

      {/* Smart defaults escape hatch */}
      <NotSureToggle
        pressed={migrationUnknown}
        onToggle={setMigrationUnknown}
        hint={`Recommended for ${industry || 'your industry'}. You can adjust any selection.`}
      />
      <WizardOptions
        label="Migration status"
        options={statuses.map((st) => ({
          value: st.value,
          label: st.label,
          description: st.description,
        }))}
        value={migrationStatus || null}
        onChange={(v) => setMigrationStatus(v as Parameters<typeof setMigrationStatus>[0])}
      />
    </div>
  )
}

export { Step6Migration }
