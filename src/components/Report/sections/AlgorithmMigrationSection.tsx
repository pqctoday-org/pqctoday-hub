// SPDX-License-Identifier: AGPL-3.0-only
// /report's "Algorithm Migration Priority" section (REPORT_SECTION_ORDER:
// 'algorithmMigration'). Extracted from ReportContent.tsx — see
// reportSectionToCswp39.ts.
import { Chip, DataTable, roleButtonClass, type DataColumn } from '@/components/grammar'
import { cn } from '@/lib/utils'
import { Link } from 'react-router'
import {
  ShieldAlert,
  AlertTriangle,
  CheckCircle,
  FlaskConical,
  BookOpen,
  ArrowRight,
} from 'lucide-react'
import type { AlgorithmMigration, MigrationEffortItem } from '../../../hooks/assessmentTypes'
import { AskAssistantButton } from '../../ui/AskAssistantButton'
import { algorithmMigrationQuestion } from './reportAssistantQuestions'
import { CollapsibleSection, scopeConfig, getLearnLink } from './reportContentShared'

const COMPLEXITY_SEVERITY: Record<string, 'Low' | 'Medium' | 'High' | 'Critical'> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
}

export const AlgorithmMigrationSection = ({
  algorithmMigrations,
  migrationEffort,
  industry,
  defaultOpen,
}: {
  algorithmMigrations: AlgorithmMigration[]
  migrationEffort?: MigrationEffortItem[]
  industry: string
  defaultOpen: boolean
}) => (
  <CollapsibleSection
    id="report-section-algorithmMigration"
    title="Candidate Algorithm Transitions"
    icon={<ShieldAlert className="text-primary" size={20} />}
    defaultOpen={defaultOpen}
    className="print:break-inside-auto"
    infoTip="algorithmMigration"
    headerExtra={
      <AskAssistantButton
        question={algorithmMigrationQuestion(industry)}
        className="print:hidden"
      />
    }
  >
    <div>
      <DataTable
        title="Candidate Algorithm Transitions"
        hideTitle
        rows={algorithmMigrations}
        printAll
        getTag={(algo) => algo.classical}
        emptyThing="algorithm transitions"
        columns={
          [
            {
              key: 'classical',
              header: 'Current',
              phone: 'title',
              render: (algo: AlgorithmMigration) => (
                <span className="font-medium text-foreground">{algo.classical}</span>
              ),
            },
            {
              key: 'quantumVulnerable',
              header: 'Vulnerable?',
              phone: 'status',
              render: (algo: AlgorithmMigration) =>
                algo.quantumVulnerable ? (
                  <span className="flex items-center gap-1 text-destructive">
                    <AlertTriangle size={14} aria-hidden="true" /> Yes
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-success">
                    <CheckCircle size={14} aria-hidden="true" /> No
                  </span>
                ),
            },
            {
              key: 'replacement',
              header: 'Candidate transition',
              render: (algo: AlgorithmMigration) => (
                <div className="flex items-center gap-2 text-primary">
                  <span>{algo.replacement}</span>
                  {algo.quantumVulnerable && !algo.replacement.includes('No change') && (
                    <>
                      <Link
                        to="/playground"
                        className="inline-flex items-center gap-0.5 type-small text-muted-foreground hover:text-primary transition-colors whitespace-nowrap print:hidden"
                        aria-label={`Try ${algo.replacement} in Playground`}
                      >
                        <FlaskConical size={10} aria-hidden="true" />
                        <span className="hidden lg:inline">Try</span>
                      </Link>
                      {(() => {
                        const learnLink = getLearnLink(algo.replacement)
                        if (!learnLink) return null
                        return (
                          <Link
                            to={learnLink.path}
                            className="inline-flex items-center gap-0.5 type-small text-muted-foreground hover:text-primary transition-colors whitespace-nowrap print:hidden"
                            aria-label={`Learn about ${learnLink.label}`}
                          >
                            <BookOpen size={10} aria-hidden="true" />
                            <span className="hidden lg:inline">{learnLink.label}</span>
                          </Link>
                        )
                      })()}
                    </>
                  )}
                </div>
              ),
            },
            ...(migrationEffort
              ? [
                  {
                    key: 'effort',
                    header: 'Effort',
                    render: (algo: AlgorithmMigration) => {
                      const effort = migrationEffort.find((e) => e.algorithm === algo.classical)
                      if (!effort) return <span className="text-xs text-muted-foreground">—</span>
                      const sev = COMPLEXITY_SEVERITY[effort.complexity]
                      return sev ? (
                        <Chip family="severity" word={sev} />
                      ) : (
                        <Chip family="category" word={effort.complexity} />
                      )
                    },
                  },
                  {
                    key: 'scope',
                    header: 'Scope',
                    render: (algo: AlgorithmMigration) => {
                      const effort = migrationEffort.find((e) => e.algorithm === algo.classical)
                      if (!effort) return <span className="text-xs text-muted-foreground">—</span>
                      return (
                        <Chip
                          family="category"
                          word={scopeConfig[effort.estimatedScope]?.label ?? effort.estimatedScope}
                        />
                      )
                    },
                  },
                ]
              : []),
            {
              key: 'notes',
              header: 'Notes',
              phone: 'meta',
              render: (algo: AlgorithmMigration) => {
                const effort = migrationEffort?.find((e) => e.algorithm === algo.classical)
                return (
                  <div className="text-muted-foreground text-xs">
                    <p>{algo.notes}</p>
                    {effort && <p className="mt-1">Effort model: {effort.rationale}</p>}
                  </div>
                )
              },
            },
          ] satisfies DataColumn<AlgorithmMigration>[]
        }
      />
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        These are educational starting points based on the selected primitive. Confirm the actual
        function, protocol profile, security category, interoperability needs and applicable
        authority before choosing an algorithm or hybrid construction.
      </p>
      <div className="flex items-center gap-4 mt-3 print:hidden">
        <Link
          to={`/algorithms${
            algorithmMigrations.filter((a) => a.quantumVulnerable).map((a) => a.classical).length >
            0
              ? `?highlight=${encodeURIComponent(
                  algorithmMigrations
                    .filter((a) => a.quantumVulnerable)
                    .map((a) => a.classical)
                    .join(',')
                )}`
              : ''
          }`}
          className={cn(roleButtonClass('quiet', true))}
        >
          <ArrowRight size={12} />
          Compare algorithms
        </Link>
      </div>
    </div>
  </CollapsibleSection>
)
