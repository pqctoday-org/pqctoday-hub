// SPDX-License-Identifier: AGPL-3.0-only
import { CardGrid } from '@/components/grammar'

/**
 * Static "Decision this quarter" card. v1 hard-codes the universal exec
 * decision (approve a transition plan); future revisions will key off
 * `useAssessmentStore` state — e.g. "Schedule the board PQC briefing" if no
 * assessment exists, "Approve mid-2026 plan target" if assessment in progress,
 * "Validate deployment milestones" if rolling out.
 */
export function NextDecisionCard() {
  return (
    <CardGrid
      title="Decision this quarter"
      columns={1}
      cards={[
        {
          id: 'next-decision',
          title: 'Confirm scope, ownership and the next review gate',
          body: (
            <p className="type-small text-muted-foreground">
              Ask the accountable teams which sources and affected services support each milestone.
              Agree the evidence, dependencies and decision needed at the next gate. The assessment
              is a learning exercise; it does not establish an organisation's obligations or approve
              a programme.
            </p>
          ),
          action: { label: 'Take board assessment', href: '/assess' },
        },
      ]}
    />
  )
}
