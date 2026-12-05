// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { CalendarClock, Hourglass, KeyRound, ListOrdered, ShieldCheck } from 'lucide-react'
import { useModuleStore } from '@/store/useModuleStore'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { PQC101Module } from './PQC101Module'
import { ExposureStep } from './workshop/ExposureStep'
import { LocksStep } from './workshop/LocksStep'
import { ReplacementStep } from './workshop/ReplacementStep'
import { ClockStep } from './workshop/ClockStep'
import { ActionsStep } from './workshop/ActionsStep'
import { LESSON_TEXT } from './data/lessonText'
import { PQC101Exercises } from './PQC101Exercises'
import { Button } from '@/components/ui/button'
import manifest from './manifest'

const MODULE_ID = 'pqc-101'

const W = LESSON_TEXT.workshop

const PARTS: WorkshopPart[] = [
  {
    id: 'harvest-exposure',
    title: `Step 1: ${W.exposure.title}`,
    description: W.exposure.description,
    icon: Hourglass,
  },
  {
    id: 'which-locks-break',
    title: `Step 2: ${W.locks.title}`,
    description: W.locks.description,
    icon: KeyRound,
  },
  {
    id: 'replacement-in-action',
    title: `Step 3: ${W.replacement.title}`,
    description: W.replacement.description,
    icon: ShieldCheck,
  },
  {
    id: 'which-deadline',
    title: `Step 4: ${W.clock.title}`,
    description: W.clock.description,
    icon: CalendarClock,
  },
  {
    id: 'first-six-actions',
    title: `Step 5: ${W.actions.title}`,
    description: W.actions.description,
    icon: ListOrdered,
  },
]

const STEPS = [ExposureStep, LocksStep, ReplacementStep, ClockStep, ActionsStep]

export const Module1: FC = () => {
  // Migrated onto ModuleShell (the shared stepper). The bespoke "curious mode"
  // tab/step filtering is dropped: the curious experience is owned by the
  // page-level CuriousModuleView (shown for every module), so this module no
  // longer needs to self-filter — it now behaves like every other lesson.
  const markStepComplete = useModuleStore((s) => s.markStepComplete)
  return (
    <ModuleShell
      manifest={manifest}
      title="PQC 101: Introduction"
      description="Understand the quantum threat, the new standards, the dates that apply, and the first actions to take."
      learn={(api) => (
        <>
          <PQC101Module />
          <div className="mt-6 flex justify-end">
            <Button
              variant="gradient"
              onClick={() => api.goToWorkshop()}
              className="px-6 py-2 font-bold rounded-lg transition-colors"
            >
              Go to Workshop &rarr;
            </Button>
          </div>
        </>
      )}
      exercises={(api) => (
        <PQC101Exercises
          onNavigateToWorkshop={() => api.goToWorkshop()}
          onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step)}
        />
      )}
      workshopParts={PARTS}
      renderWorkshopStep={(index, configKey) => {
        // eslint-disable-next-line security/detect-object-injection -- index is the shell's own step number
        const Step = STEPS[index]
        // eslint-disable-next-line security/detect-object-injection -- index is the shell's own step number
        const part = PARTS[index]
        if (!Step || !part) return null
        return (
          <Step
            key={`${part.id}-${configKey}`}
            onComplete={() => markStepComplete(MODULE_ID, part.id)}
          />
        )
      }}
    />
  )
}
