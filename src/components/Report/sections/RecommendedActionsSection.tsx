// SPDX-License-Identifier: AGPL-3.0-only
// /report's "Recommended Actions" section (REPORT_SECTION_ORDER:
// 'recommendedActions'). Extracted from ReportContent.tsx — see
// reportSectionToCswp39.ts.
import { roleButtonClass } from '@/components/grammar'
import { cn } from '@/lib/utils'
import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import clsx from 'clsx'
import type { RecommendedAction } from '../../../hooks/assessmentTypes'
import type { SoftwareItem } from '@/types/MigrateTypes'
import { formatDriver } from '../../../data/driverLabels'
import { AskAssistantButton } from '../../ui/AskAssistantButton'
import { recommendedActionsQuestion } from './reportAssistantQuestions'
import { CollapsibleSection, effortConfig } from './reportContentShared'
import { migrateProductHref } from '@/utils/migrateLinks'

export const RecommendedActionsSection = ({
  recommendedActions,
  maxItems,
  industry,
  relevantSoftware,
  isPathVisible,
  defaultOpen,
}: {
  recommendedActions: RecommendedAction[]
  maxItems?: number
  industry: string
  relevantSoftware: SoftwareItem[]
  isPathVisible: (path: string) => boolean
  defaultOpen: boolean
}) => (
  <CollapsibleSection
    id="report-section-recommendedActions"
    title={`Recommended Actions${maxItems ? ` (Top ${maxItems})` : ''}`}
    icon={<ArrowRight className="text-primary" size={20} />}
    defaultOpen={defaultOpen}
    className="print:break-inside-auto"
    infoTip="recommendedActions"
    headerExtra={
      <AskAssistantButton
        question={recommendedActionsQuestion(industry)}
        className="print:hidden"
      />
    }
  >
    <div className="space-y-3">
      {recommendedActions.slice(0, maxItems).map((action) => (
        <div
          key={action.priority}
          className="flex items-start gap-3 p-3 rounded-lg border border-border hover:border-primary/30 transition-colors"
        >
          <div
            className={clsx(
              'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 border-2',
              action.category === 'immediate'
                ? 'border-destructive text-destructive'
                : action.category === 'short-term'
                  ? 'border-warning text-warning'
                  : 'border-border text-muted-foreground'
            )}
          >
            {action.priority}
          </div>
          <div className="flex-1">
            <p className="text-sm text-foreground">{action.action}</p>
            <div className="flex items-center gap-3 mt-1">
              <span
                className={clsx(
                  'type-eyebrow font-bold',
                  action.category === 'immediate'
                    ? 'text-destructive'
                    : action.category === 'short-term'
                      ? 'text-warning'
                      : 'text-muted-foreground'
                )}
              >
                {action.category}
              </span>
              {action.effort && (
                <span
                  className={clsx(
                    'type-eyebrow font-bold px-1.5 py-0.5 rounded',

                    effortConfig[action.effort]?.bg ?? 'bg-muted',

                    effortConfig[action.effort]?.color ?? 'text-muted-foreground'
                  )}
                >
                  {effortConfig[action.effort]?.label ?? action.effort} effort
                </span>
              )}
              {isPathVisible(action.relatedModule) && (
                <Link
                  to={
                    // /migrate has no industry filter: point a bare /migrate
                    // action at this report's industry-relevant products instead.
                    action.relatedModule === '/migrate' && relevantSoftware.length > 0
                      ? `/migrate?productIds=${encodeURIComponent(relevantSoftware.map((sw) => sw.productId).join(','))}`
                      : action.relatedModule
                  }
                  className={cn(roleButtonClass('quiet', true), 'print:hidden')}
                >
                  <ArrowRight size={10} />
                  {action.drivers?.includes('currentCrypto:unknown')
                    ? 'Start a sample inventory'
                    : 'Explore'}
                </Link>
              )}
            </div>
            {action.relatedModule.startsWith('/migrate') && relevantSoftware.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1.5 print:hidden">
                <span className="type-small text-muted-foreground">Tools:</span>
                {relevantSoftware.slice(0, 2).map((sw) => (
                  <Link
                    to={migrateProductHref(sw.productId)}
                    key={sw.softwareName}
                    className={roleButtonClass('quiet', true)}
                  >
                    {sw.softwareName}
                  </Link>
                ))}
              </div>
            )}
            {action.drivers && action.drivers.length > 0 && (
              <div
                className="mt-1.5 type-small text-muted-foreground leading-relaxed"
                title={`Based on your answers: ${action.drivers.map(formatDriver).join('; ')}`}
              >
                <span className="font-semibold">Based on your answers: </span>
                {action.drivers.map(formatDriver).join('; ')}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  </CollapsibleSection>
)
