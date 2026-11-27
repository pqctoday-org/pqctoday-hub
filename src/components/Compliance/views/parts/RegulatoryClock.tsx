// SPDX-License-Identifier: AGPL-3.0-only
import { useState } from 'react'
import { RecordList } from '@/components/grammar'
import { upcomingReferenceMilestones } from './regulatoryMilestones'
import type { ComplianceFramework } from '../../../../data/complianceData'
import type { ApplicabilityResult } from '../../../../utils/applicabilityEngine'

interface RegulatoryClockProps {
  mandatoryFrameworks: ApplicabilityResult<ComplianceFramework>[]
  recognizedFrameworks?: ApplicabilityResult<ComplianceFramework>[]
  onSelectFramework?: (framework: ComplianceFramework) => void
}

/** The upcoming reference milestones as a record list (block 1): the year, then the source record it comes from. */
export function RegulatoryClock({
  mandatoryFrameworks,
  recognizedFrameworks = [],
  onSelectFramework,
}: RegulatoryClockProps) {
  const [currentYear] = useState(() => new Date().getFullYear())
  const lines = upcomingReferenceMilestones(mandatoryFrameworks, recognizedFrameworks, currentYear)
  return (
    <RecordList
      title="Upcoming reference milestones"
      description="Year-level reference data; confirm exact dates, affected systems and applicability. Historical entries remain in the timeline."
      rows={lines}
      emptyThing="milestones"
      emptyReason="not-recorded"
      toRow={({ item, year }) => ({
        tag: `fw:${item.id}`,
        title: item.label,
        wrap: true,
        meta: [String(year)],
      })}
      onOpen={(tag) => {
        const hit = lines.find((l) => `fw:${l.item.id}` === tag)
        if (hit) onSelectFramework?.(hit.item)
      }}
    />
  )
}
