// SPDX-License-Identifier: AGPL-3.0-only
import { Info } from 'lucide-react'
import { FacetPill } from '@/components/grammar'

/**
 * The "I'm not sure" choice of an Assess step: one toggle that asks the Hub to fill the step from
 * the profile's assumptions, with the line that says what it did while it is on. The toggle is the
 * grammar's facet pill (a button with `aria-pressed`); the guided cues find it by its target.
 */
export function NotSureToggle({
  pressed,
  onToggle,
  hint,
}: {
  pressed: boolean
  onToggle: (next: boolean) => void
  /** The line shown while the toggle is on. */
  hint: string
}) {
  return (
    <>
      <div>
        <FacetPill
          label={"I'm not sure — help me choose"}
          icon={<Info size={14} aria-hidden="true" />}
          pressed={pressed}
          onToggle={onToggle}
          targetId="assess-not-sure"
        />
      </div>
      {pressed && <p className="type-small text-muted-foreground italic">{hint}</p>}
    </>
  )
}
