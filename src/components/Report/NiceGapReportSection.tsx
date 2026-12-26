// SPDX-License-Identifier: AGPL-3.0-only
import { Chip, RoleButton, TagChip, roleButtonClass } from '@/components/grammar'
import { cn } from '@/lib/utils'
import React, { useMemo, useCallback } from 'react'
import {
  GraduationCap,
  Briefcase,
  BookOpen,
  ArrowRight,
  Download,
  ChevronRight,
} from 'lucide-react'
import { Link } from 'react-router'
import { generateNiceGapReport } from '@/utils/niceGapReport'
import { NICE_COMPETENCY_AREAS, CA_TO_NFCOM, NF_COMPETENCY_AREAS } from '@/data/niceFramework'
import { MODULE_CATALOG } from '@/components/PKILearning/moduleData'
import type { AssessmentResult, AssessmentInput } from '@/hooks/assessmentTypes'

function moduleTitle(moduleId: string): string {
  // eslint-disable-next-line security/detect-object-injection
  return MODULE_CATALOG[moduleId]?.title ?? moduleId
}

// ---------------------------------------------------------------------------
// Tier badge
// ---------------------------------------------------------------------------
const TIER_LABEL = {
  awareness: 'Awareness',
  practitioner: 'Practitioner',
  expert: 'Expert',
} as const

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------
interface NiceGapReportSectionProps {
  result: AssessmentResult
  input: AssessmentInput
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export const NiceGapReportSection: React.FC<NiceGapReportSectionProps> = ({ result, input }) => {
  const report = useMemo(() => generateNiceGapReport(input, result), [input, result])

  const handleExport = useCallback(() => {
    const blob = new Blob([JSON.stringify(report.exportData, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `pqctoday-nice-gap-report-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }, [report])

  if (report.competencyGaps.length === 0) return null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <p className="text-sm text-muted-foreground">
            Mapped to{' '}
            <a
              href="https://www.nist.gov/nice/framework"
              target="_blank"
              rel="noopener noreferrer"
              className={roleButtonClass('quiet', true)}
            >
              NIST NICE Framework
            </a>{' '}
            (NIST SP 800-181 Rev 1, Components v2.2.0) · Self-attested via pqctoday.org
          </p>
        </div>
        <RoleButton onClick={handleExport} className="print:hidden shrink-0">
          <Download size={14} aria-hidden="true" />
          Export JSON
        </RoleButton>
      </div>

      {/* Section A: Competency Gaps */}
      <div>
        <h3 className="type-block-title mb-3 flex items-center gap-2">
          <GraduationCap size={16} className="text-primary shrink-0" />
          Competency Areas to Develop
        </h3>
        <div className="space-y-3">
          {report.competencyGaps.map((gap) => {
            const tierLabel = TIER_LABEL[gap.targetTier]
            const ca = NICE_COMPETENCY_AREAS[gap.competencyAreaId]
            const nf = CA_TO_NFCOM[gap.competencyAreaId]
            return (
              <div
                key={gap.competencyAreaId}
                className="rounded-xl border border-border bg-card p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap">
                    <TagChip>{gap.competencyAreaId}</TagChip>
                    <span className="text-sm font-medium text-foreground">{gap.title}</span>
                    {nf && <TagChip>{`NICE ${nf} · ${NF_COMPETENCY_AREAS[nf].title}`}</TagChip>}
                  </div>
                  <Chip family="category" word={tierLabel} />
                </div>
                <p className="text-xs text-muted-foreground">{gap.rationale}</p>
                {gap.recommendedModules.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {gap.recommendedModules.map((moduleId) => (
                      <Link
                        key={moduleId}
                        to={`/learn/${moduleId}`}
                        className={roleButtonClass('quiet', true)}
                      >
                        <BookOpen size={10} aria-hidden="true" />
                        {moduleTitle(moduleId)}
                      </Link>
                    ))}
                  </div>
                )}
                <p className="text-xs text-muted-foreground">
                  Sample TKS:{' '}
                  {ca.tksSample
                    .slice(0, 2)
                    .map((t) => t.id)
                    .join(' · ')}
                </p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Section B: Work Roles */}
      {report.workRoleRecommendations.length > 0 && (
        <div>
          <h3 className="type-block-title mb-3 flex items-center gap-2">
            <Briefcase size={16} className="text-primary shrink-0" />
            Work Roles to Hire or Upskill
          </h3>
          <p className="text-xs text-muted-foreground mb-3">
            Hub job-title and curriculum mappings; the recorded NICE activity name and any
            nearest-match limitations are shown separately.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {report.workRoleRecommendations.map((role) => (
              <div
                key={role.workRoleId}
                className="rounded-xl border border-border bg-card p-4 space-y-1.5"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-muted-foreground">{role.niceCode}</span>
                  <span className="text-sm font-medium text-foreground">{role.title}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Recorded NICE activity: {role.officialName}
                </p>
                {role.nearestMatchNote && (
                  <p className="text-xs text-muted-foreground">{role.nearestMatchNote}</p>
                )}
                <p className="text-xs text-muted-foreground">{role.rationale}</p>
                {role.onboardingModules.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {role.onboardingModules.slice(0, 3).map((m) => (
                      <Link key={m} to={`/learn/${m}`} className={roleButtonClass('quiet', true)}>
                        {moduleTitle(m)}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section C: Learning Sequence */}
      {report.learningSequence.length > 0 && (
        <div>
          <h3 className="type-block-title mb-3 flex items-center gap-2">
            <ArrowRight size={16} className="text-primary shrink-0" />
            Recommended Learning Sequence
          </h3>
          <div className="space-y-1.5">
            {report.learningSequence.slice(0, 8).map((step, idx) => {
              return (
                <Link
                  key={step.moduleId}
                  to={`/learn/${step.moduleId}`}
                  className="rounded-xl border border-border bg-card flex items-center gap-3 px-3 py-2.5 hover:bg-muted/30 transition-colors group"
                >
                  <span className="text-xs font-mono text-muted-foreground w-5 shrink-0 text-right">
                    {idx + 1}
                  </span>
                  <TagChip>{step.competencyAreaId}</TagChip>
                  <span className="text-sm text-foreground flex-1 truncate">
                    {moduleTitle(step.moduleId)}
                  </span>
                  <ChevronRight
                    size={14}
                    className="text-muted-foreground/40 group-hover:text-muted-foreground transition-colors shrink-0"
                  />
                </Link>
              )
            })}
            {report.learningSequence.length > 8 && (
              <Link to="/learn" className={cn(roleButtonClass('quiet', true))}>
                +{report.learningSequence.length - 8} more modules in the full learning path
                <ArrowRight size={12} />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Partial coverage note */}
      {report.partialCoverage.length > 0 && (
        <p className="text-xs text-muted-foreground border-t border-border pt-3">
          Partial coverage: your active migration already addresses{' '}
          {report.partialCoverage.join(', ')} — modules shown for completion.
        </p>
      )}

      {/* NICE view deep-link */}
      <div className="border-t border-border pt-4">
        <Link
          to={(() => {
            const topRole = report.workRoleRecommendations[0]?.workRoleId
            return topRole ? `/learn?view=nice&role=${topRole}` : '/learn?view=nice'
          })()}
          className={cn(roleButtonClass('quiet', true))}
        >
          <ArrowRight size={13} />
          Explore your curriculum in NICE Framework view
        </Link>
      </div>
    </div>
  )
}
