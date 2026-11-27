// SPDX-License-Identifier: AGPL-3.0-only
/**
 * A Playground tool made of several demos, one step at a time (UX grammar v2.1, blocks 12 and 10):
 * the step strip names the stages, the current stage's demo fills the page below it, and the stage
 * is in the address (`?step=<n>`, 1-based). It replaces a list of expanders.
 */
import * as React from 'react'
import { StepStrip, type StripStep } from '@/components/grammar'
import { clampStep } from '@/utils/clampStep'
import { useToolStepParam } from './toolAddress'

export interface SectionSpec {
  id: string
  /** The stage's name, as the strip shows it. */
  title: string
  /** One line under the strip for the current stage. */
  description?: string
  /** The demo; drawn only while its stage is the current one. */
  render: () => React.ReactNode
}

export interface StepSectionsProps {
  sections: SectionSpec[]
  /** Names the strip for assistive technology. */
  label: string
  /** The stage the tool opens on when the address has none. */
  defaultId?: string
  /** A starting stage handed in by a link (0-based), used outside a tool frame. */
  initialStep?: number
}

export function StepSections({ sections, label, defaultId, initialStep }: StepSectionsProps) {
  const defaultIndex =
    initialStep !== undefined
      ? clampStep(initialStep, sections.length)
      : Math.max(
          0,
          sections.findIndex((s) => s.id === defaultId)
        )
  const [index, setIndex] = useToolStepParam(sections.length, defaultIndex)
  const strip: StripStep[] = sections.map((s) => ({ id: s.id, label: s.title }))
  const current = sections[index] ?? sections[0]
  const stripId = React.useId()
  return (
    <div className="space-y-3">
      <StepStrip
        label={label}
        steps={strip}
        currentId={current.id}
        onSelect={(id) => setIndex(sections.findIndex((s) => s.id === id))}
      />
      <section
        role="region"
        id={`${stripId}-${current.id}`}
        aria-label={current.title}
        className="rounded-2xl border border-border bg-card px-4 pb-4 pt-3"
      >
        {current.description && (
          <p className="type-small mb-3 text-muted-foreground">{current.description}</p>
        )}
        {current.render()}
      </section>
    </div>
  )
}
