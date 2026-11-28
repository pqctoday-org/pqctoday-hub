// SPDX-License-Identifier: AGPL-3.0-only
import { Info } from 'lucide-react'

import { useAssessmentStore } from '../../../store/useAssessmentStore'
import { usePersonaStore } from '../../../store/usePersonaStore'

import { InlineTooltip } from '../../ui/InlineTooltip'

import { Button } from '../../ui/button'

import { WizardOptions } from '@/components/grammar'

import clsx from 'clsx'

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
          <h3 className="text-xl font-bold font-display text-heading">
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
      <Button
        variant="ghost"
        aria-pressed={migrationUnknown}
        onClick={() => setMigrationUnknown(!migrationUnknown)}
        className={clsx(
          'w-full h-auto p-3 justify-start gap-2 whitespace-normal border',
          migrationUnknown
            ? 'border-muted-foreground bg-muted/20 text-foreground hover:bg-muted/20'
            : 'border-dashed border-muted-foreground/40 text-muted-foreground hover:border-muted-foreground/60 hover:text-foreground hover:bg-transparent'
        )}
        data-workshop-target="assess-not-sure"
      >
        <Info size={14} className="shrink-0" />
        I&apos;m not sure — help me choose
      </Button>
      {migrationUnknown && (
        <p className="text-xs text-muted-foreground italic">
          Recommended for {industry || 'your industry'}. You can adjust any selection.
        </p>
      )}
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
