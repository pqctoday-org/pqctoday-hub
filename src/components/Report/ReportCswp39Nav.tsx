// SPDX-License-Identifier: AGPL-3.0-only
import { useState } from 'react'
import { Link } from 'react-router'
import { BlockFrame, RoleButton, StepStrip, roleButtonClass, verbLabel } from '@/components/grammar'
import { REPORT_SECTION_LABELS, getReportSectionsForStep } from '@/data/reportSectionToCswp39'
import type { CSWP39StepId } from '@/components/shared/CSWP39StepBadge'

const STEPS: { id: CSWP39StepId; number: number; title: string }[] = [
  { id: 'govern', number: 1, title: 'Govern' },
  { id: 'inventory', number: 2, title: 'Inventory' },
  { id: 'identify-gaps', number: 3, title: 'Identify Gaps' },
  { id: 'prioritise', number: 4, title: 'Prioritise' },
  { id: 'implement', number: 5, title: 'Implement' },
]

/**
 * Educational legend rendered at the top of /report. Maps each CSWP.39 step
 * to the report sections that contribute to it, so the long-form report tells
 * the same 5-step story as the Command Center. The strip (block 12) selects a step and shows
 * its report sections; the link beside them opens the step on /business.
 */
export function ReportCswp39Nav({ reveal }: { reveal?: (sectionId: string) => void } = {}) {
  const [current, setCurrent] = useState<CSWP39StepId>(STEPS[0].id)
  const step = STEPS.find((s) => s.id === current) ?? STEPS[0]
  const sections = getReportSectionsForStep(step.id)
  return (
    <BlockFrame
      title="CSWP.39 view of this report"
      hideTitle={false}
      aside="five steps"
      className="print:hidden"
    >
      <StepStrip
        label="CSWP.39 steps"
        arrows
        steps={STEPS.map((s) => ({
          id: s.id,
          label: s.title,
          count: getReportSectionsForStep(s.id).length,
        }))}
        currentId={current}
        onSelect={(id) => setCurrent(id as CSWP39StepId)}
      />
      {sections.length > 0 && (
        <ul className="space-y-0.5">
          {sections.map((id) => (
            <li key={id} className="type-small text-muted-foreground">
              {reveal ? (
                <RoleButton
                  emphasis="quiet"
                  dense
                  onClick={() => reveal(id)}
                  className="px-1 py-0.5 font-normal text-muted-foreground hover:text-foreground"
                >
                  • {REPORT_SECTION_LABELS[id]}
                </RoleButton>
              ) : (
                <>• {REPORT_SECTION_LABELS[id]}</>
              )}
            </li>
          ))}
        </ul>
      )}
      <p className="type-small text-muted-foreground">
        Each step lists the report items that belong to it.
      </p>
      <p className="type-small">
        <Link
          to={`/business#step-${step.id}`}
          className={roleButtonClass('quiet', true)}
          title={`Open the ${step.title} step on Command Center`}
        >
          {verbLabel('open')}
        </Link>
      </p>
    </BlockFrame>
  )
}
