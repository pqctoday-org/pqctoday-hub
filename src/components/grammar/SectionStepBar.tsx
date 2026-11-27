// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The step bar at the end of a section of a long reading page (owner decision 52 and the Learn
 * reader's "Section n of N"): the place in the page, then Back and Next. Back is off on the first
 * section and Next on the last. It sits under the section's text, so a reader who has finished a
 * section moves on from where they are.
 */
import { cn } from '@/lib/utils'
import { RoleButton } from './RoleButton'
import { verbLabel } from './verbs'

export interface SectionStepBarProps {
  /** The section the reader is at, counting from 0. */
  index: number
  /** How many sections the page has. */
  total: number
  /** The section's title, shown after the position on wide screens. */
  title?: string
  onBack: () => void
  onNext: () => void
  className?: string
}

export function SectionStepBar({
  index,
  total,
  title,
  onBack,
  onNext,
  className,
}: SectionStepBarProps) {
  return (
    <nav
      aria-label="Section steps"
      data-section-step-bar
      className={cn('flex flex-wrap items-center gap-2 border-t border-border pt-3', className)}
    >
      <p className="type-small min-w-0 flex-1 font-semibold" data-testid="section-position">
        Section {index + 1} of {total}
        {title ? <span className="text-muted-foreground max-sm:hidden"> · {title}</span> : null}
      </p>
      <RoleButton
        emphasis="quiet"
        dense
        disabled={index <= 0}
        onClick={onBack}
        data-section-step="back"
      >
        {verbLabel('back')}
      </RoleButton>
      <RoleButton
        emphasis="secondary"
        dense
        disabled={index >= total - 1}
        onClick={onNext}
        data-section-step="next"
      >
        {verbLabel('next')}
      </RoleButton>
    </nav>
  )
}
