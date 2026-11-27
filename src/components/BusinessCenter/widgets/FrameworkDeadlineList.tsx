// SPDX-License-Identifier: AGPL-3.0-only
import type { TrackedFramework } from '../hooks/useBusinessMetrics'
import type { ApplicabilityTier } from '@/utils/applicabilityEngine'
import { deadlineUrgency } from '@/utils/deadlineUrgency'
import { Chip, type ChipProps } from '@/components/grammar'

/** Where a tracked framework came from, as an Origin chip (family 7). */
const SOURCE_CHIP: Record<TrackedFramework['source'], ChipProps> = {
  compliance: { family: 'origin', word: 'Yours', title: 'Source: tracked on the Compliance page' },
  assess: {
    family: 'origin',
    word: 'Seeded',
    from: 'your assessment',
    title: 'Source: your assessment',
  },
  both: {
    family: 'origin',
    word: 'Yours',
    title: 'Source: tracked on the Compliance page and in your assessment',
  },
  'auto-mandatory': {
    family: 'origin',
    word: 'Seeded',
    from: 'your jurisdiction',
    title: 'Source: your jurisdiction',
  },
}

const TIER_LABEL: Record<ApplicabilityTier, string> = {
  mandatory: 'Mandatory',
  recognized: 'Recognized',
  'cross-border': 'Cross-border',
  advisory: 'Advisory',
  derived: 'Derived',
  informational: 'Informational',
}

function FrameworkRow({ framework }: { framework: TrackedFramework }) {
  // A date that has passed is shown neutrally: the list does not know whether
  // anything is still outstanding for this reader. "Passed" follows the same
  // rule as the Compliance and Assess pages (the deadline's year is before the
  // current year), so a deadline in the current year, a range that starts now,
  // or an "Ongoing" entry is never called passed.
  const datePassed = deadlineUrgency(framework.deadline) === 'overdue'
  const tier = framework.applicability?.tier
  const reason = framework.applicability?.reason

  const deadlineLabel = datePassed
    ? 'Date passed'
    : framework.daysUntilDeadline !== null && framework.daysUntilDeadline > 0
      ? `${Math.floor(framework.daysUntilDeadline / 365)}y ${Math.floor((framework.daysUntilDeadline % 365) / 30)}m`
      : framework.deadline || 'TBD'

  return (
    <div className="flex items-center justify-between py-2 border-b border-border last:border-0">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-sm font-medium text-foreground truncate">{framework.label}</span>
          {tier && (
            // eslint-disable-next-line security/detect-object-injection
            <Chip family="category" word={TIER_LABEL[tier]} />
          )}
          <Chip {...SOURCE_CHIP[framework.source]} />
        </div>
        {reason && <span className="block text-xs text-muted-foreground">{reason}</span>}
        {framework.requiresPQC && (
          <span className="text-xs text-muted-foreground">PQC required</span>
        )}
      </div>
      <Chip family="category" word={deadlineLabel} />
    </div>
  )
}

export interface FrameworkDeadlineListProps {
  frameworks: TrackedFramework[]
  limit?: number
}

export function FrameworkDeadlineList({ frameworks, limit = 6 }: FrameworkDeadlineListProps) {
  if (frameworks.length === 0) return null
  const visible = frameworks.slice(0, limit)
  const overflow = frameworks.length - limit

  return (
    <div className="flex-1 overflow-y-auto max-h-48 space-y-0">
      {visible.map((fw) => (
        <FrameworkRow key={fw.id} framework={fw} />
      ))}
      {overflow > 0 && (
        <p className="text-xs text-muted-foreground pt-2 text-center">+{overflow} more</p>
      )}
    </div>
  )
}
