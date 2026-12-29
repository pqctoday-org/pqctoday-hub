// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { Expander, TagChip } from '@/components/grammar'
import { ExerciseStepButton } from '@/components/PKILearning/common/ExerciseStepButton'
import { TELECOM_EXERCISES } from '../data/exercises'

export const TelecomExercises: FC<{ onOpenStep: (step: number) => void }> = ({ onOpenStep }) => (
  <div className="space-y-6">
    <div className="space-y-2">
      <h2 className="type-section-title">Four telecom decisions, one per role</h2>
      <p className="type-body text-muted-foreground">
        The operators and vendors are fictional. Write down your own answer first, then open the
        checklist to compare.
      </p>
    </div>
    {TELECOM_EXERCISES.map((ex) => (
      <article key={ex.id} className="glass-panel space-y-4 p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <TagChip>{ex.role}</TagChip>
            <h3 className="type-block-title">{ex.title}</h3>
          </div>
          <ExerciseStepButton stepIndex={ex.step} onClick={() => onOpenStep(ex.step)} />
        </div>
        <p className="type-body text-foreground/90">{ex.scenario}</p>
        <p className="type-body text-foreground">
          <strong>Your decision: </strong>
          {ex.question}
        </p>
        <Expander compact title="Compare with the checklist">
          <div className="mt-3 space-y-3 type-body">
            <ul className="list-disc space-y-1.5 pl-5 text-foreground/90">
              {ex.checklist.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="text-muted-foreground">
              <strong className="text-foreground">What the sources say: </strong>
              {ex.evidence}
            </p>
            <p className="text-muted-foreground">
              <strong className="text-foreground">Limit: </strong>
              {ex.limit}
            </p>
          </div>
        </Expander>
      </article>
    ))}
  </div>
)
