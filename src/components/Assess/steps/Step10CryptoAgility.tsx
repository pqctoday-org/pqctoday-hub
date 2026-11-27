// SPDX-License-Identifier: AGPL-3.0-only
import { Info } from 'lucide-react'

import { useAssessmentStore } from '../../../store/useAssessmentStore'

import { InlineTooltip } from '../../ui/InlineTooltip'

import { Button } from '../../ui/button'
import { Chip, WizardOptions } from '@/components/grammar'
import clsx from 'clsx'

import { PersonaHint } from './PersonaHint'
import { WhyWeAskHint } from './WhyWeAskHint'

import { usePersonaStore } from '../../../store/usePersonaStore'
import {
  PERSONA_STEP_HINTS,
  getPersonaStepContent,
  getPersonaOptionDescriptions,
} from '../../../data/personaWizardHints'

import type { EmbeddedStepProps } from '../redesign/assessFlowModel'

const Step10CryptoAgility = ({
  hideHeading = false,
  hideHints = false,
}: EmbeddedStepProps = {}) => {
  const { cryptoAgility, setCryptoAgility, agilityUnknown, setAgilityUnknown, industry } =
    useAssessmentStore()
  const persona = usePersonaStore((s) => s.selectedPersona)
  const experienceLevel = usePersonaStore((s) => s.experienceLevel)
  const recommendedOptions = persona
    ? PERSONA_STEP_HINTS[persona]?.agility?.recommendedOptions // eslint-disable-line security/detect-object-injection
    : undefined
  const stepContent = getPersonaStepContent(persona, 'agility', experienceLevel, industry)
  const optionDescs = getPersonaOptionDescriptions(persona, 'agility', industry)

  const options = [
    {
      value: 'fully-abstracted' as const,
      label: 'Fully Abstracted',
      description:
        optionDescs['fully-abstracted'] ??
        'Crypto library wrappers or config-driven — easy to swap algorithms.',
    },
    {
      value: 'partially-abstracted' as const,
      label: 'Partially Abstracted',
      description:
        optionDescs['partially-abstracted'] ??
        'Some systems use wrappers, others have algorithms hardcoded.',
    },
    {
      value: 'hardcoded' as const,
      label: 'Hardcoded Throughout',
      description:
        optionDescs['hardcoded'] ?? 'Algorithms are embedded directly in application code.',
    },
  ]

  return (
    <div className="space-y-4">
      {!hideHeading && (
        <>
          <h3 className="text-xl font-bold font-display text-heading">
            {stepContent.title ?? 'How easily can you swap cryptographic algorithms?'}
          </h3>
          <p className="text-sm text-muted-foreground">
            {stepContent.description ?? (
              <>
                <InlineTooltip term="Crypto Agility">Crypto agility</InlineTooltip> is a major
                factor in migration complexity. Abstracted implementations are far easier to
                migrate.
              </>
            )}
          </p>
        </>
      )}

      {!hideHints && (
        <>
          <PersonaHint stepKey="agility" />
          <WhyWeAskHint stepKey="agility" />
        </>
      )}

      {/* Smart defaults escape hatch */}
      <Button
        variant="ghost"
        aria-pressed={agilityUnknown}
        onClick={() => setAgilityUnknown(!agilityUnknown)}
        className={clsx(
          'w-full h-auto p-3 justify-start gap-2 whitespace-normal border',
          agilityUnknown
            ? 'border-muted-foreground bg-muted/20 text-foreground hover:bg-muted/20'
            : 'border-dashed border-muted-foreground/40 text-muted-foreground hover:border-muted-foreground/60 hover:text-foreground hover:bg-transparent'
        )}
        data-workshop-target="assess-not-sure"
      >
        <Info size={14} className="shrink-0" />
        I&apos;m not sure — help me choose
      </Button>
      {agilityUnknown && (
        <p className="text-xs text-muted-foreground italic">
          Recommended for {industry || 'your industry'}. You can adjust any selection.
        </p>
      )}
      <WizardOptions
        label="Crypto agility level"
        options={options.map((opt) => ({
          value: opt.value,
          label: opt.label,
          description: opt.description,
          badge: recommendedOptions?.includes(opt.value) ? (
            <Chip family="category" word="Recommended" />
          ) : undefined,
        }))}
        value={cryptoAgility || null}
        onChange={(v) => setCryptoAgility(v as Parameters<typeof setCryptoAgility>[0])}
      />
    </div>
  )
}

export { Step10CryptoAgility }
