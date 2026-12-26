// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo } from 'react'

import { ArrowRight, Info } from 'lucide-react'
import { Link, useInRouterContext } from 'react-router'

import { useAssessmentStore } from '../../../store/useAssessmentStore'

import {
  industryRetentionConfigs,
  universalRetentionConfigs,
  getIndustryConfigs,
} from '../../../data/industryAssessConfig'

import { InlineTooltip } from '../../ui/InlineTooltip'

import { Button } from '../../ui/button'
import { NotSureToggle } from './NotSureToggle'

import clsx from 'clsx'

import { PersonaHint } from './PersonaHint'

import type { EmbeddedStepProps } from '../redesign/assessFlowModel'
import { UnresolvedEstimatesNotice } from '@/components/common/UnresolvedEstimatesNotice'
import { QC_FIRST_YEAR } from '@/data/quantumTimeline'

const Step8DataRetention = ({ hideHeading = false, hideHints = false }: EmbeddedStepProps = {}) => {
  const inRouter = useInRouterContext()
  const { dataRetention, toggleDataRetention, retentionUnknown, setRetentionUnknown, industry } =
    useAssessmentStore()

  const industryRetentionOptions = useMemo(
    () => getIndustryConfigs(industryRetentionConfigs, industry),
    [industry]
  )
  const industryRetentionIdSet = useMemo(
    () => new Set(industryRetentionOptions.map((r) => r.id)),
    [industryRetentionOptions]
  )
  const filteredUniversalOptions = useMemo(
    () => universalRetentionConfigs.filter((opt) => !industryRetentionIdSet.has(opt.id)),
    [industryRetentionIdSet]
  )

  return (
    <div className="space-y-4">
      {!hideHeading && (
        <>
          <h3 className="type-block-title">How long must your data stay confidential?</h3>
          <p className="text-sm text-muted-foreground">
            Select all categories that apply — <InlineTooltip term="HNDL">HNDL</InlineTooltip> risk
            is assessed against the longest period.
          </p>
        </>
      )}

      {!hideHints && <PersonaHint stepKey="retention" />}

      <div className="rounded-xl border border-border bg-muted/10 p-3 border-l-4 border-l-warning mb-4">
        <div className="flex items-start gap-2">
          <Info size={16} className="text-warning shrink-0 mt-0.5" aria-hidden="true" />
          <p className="type-small text-muted-foreground">
            If your encrypted data needs to remain confidential past the planning anchor this site
            uses for a first CRQC ({QC_FIRST_YEAR}, a planning figure, not a source figure),
            adversaries may already be harvesting it today for future quantum decryption. The Global
            Risk Institute&apos;s 2025 survey of 26 experts found a CRQC “quite possible” (28–49%)
            within 10 years.
          </p>
        </div>
      </div>
      <UnresolvedEstimatesNotice detail="oneFigure" className="mb-4" />

      {/* I don't know escape hatch */}
      <NotSureToggle
        pressed={retentionUnknown}
        onToggle={setRetentionUnknown}
        hint={`Recommended for ${industry || 'your industry'}. You can adjust any selection.`}
      />

      <div className="space-y-4">
        {industryRetentionOptions.length > 0 && (
          <>
            <div className="rounded-xl border border-border bg-muted/10 p-3 border-l-4 border-l-primary">
              <div className="flex items-center gap-2">
                <Info size={14} className="text-primary shrink-0" />
                <p className="text-xs text-muted-foreground">
                  Showing retention periods common in the{' '}
                  <strong className="text-foreground">{industry}</strong> sector.
                </p>
              </div>
            </div>
            <div className="space-y-3" role="group" aria-label={`${industry} retention periods`}>
              {industryRetentionOptions.map((opt) => (
                <Button
                  key={opt.id}
                  variant="ghost"
                  aria-pressed={dataRetention.includes(opt.id)}
                  onClick={() => toggleDataRetention(opt.id)}
                  className={clsx(
                    'w-full h-auto p-4 flex-col items-start whitespace-normal border',
                    dataRetention.includes(opt.id)
                      ? 'border-primary bg-primary/10 text-primary hover:bg-primary/10'
                      : 'border-border text-muted-foreground hover:border-primary/30 hover:bg-transparent'
                  )}
                >
                  <span className="font-bold text-sm">{opt.label}</span>
                  <p className="text-xs mt-1 opacity-80">{opt.description}</p>
                </Button>
              ))}
            </div>
          </>
        )}

        {filteredUniversalOptions.length > 0 && (
          <div
            className={clsx(
              industryRetentionOptions.length > 0 && 'border-t border-border pt-3 mt-2'
            )}
          >
            {industryRetentionOptions.length > 0 && (
              <p className="text-xs text-muted-foreground font-medium mb-2">General ranges</p>
            )}
            <div className="space-y-3" role="group" aria-label="General data retention periods">
              {filteredUniversalOptions.map((opt) => (
                <Button
                  key={opt.id}
                  variant="ghost"
                  aria-pressed={dataRetention.includes(opt.id)}
                  onClick={() => toggleDataRetention(opt.id)}
                  className={clsx(
                    'w-full h-auto p-4 flex-col items-start whitespace-normal border',
                    dataRetention.includes(opt.id)
                      ? 'border-primary bg-primary/10 text-primary hover:bg-primary/10'
                      : 'border-border text-muted-foreground hover:border-primary/30 hover:bg-transparent'
                  )}
                >
                  <span className="font-bold text-sm">{opt.label}</span>
                  <p className="text-xs mt-1 opacity-80">{opt.description}</p>
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="flex justify-end">
        {inRouter ? (
          <Link
            to="/threats"
            target="_blank"
            rel="noopener noreferrer"
            className="type-small text-primary hover:underline flex items-center gap-1"
          >
            <ArrowRight size={12} aria-hidden="true" />
            Explore HNDL threats
          </Link>
        ) : (
          <a
            href="/threats"
            target="_blank"
            rel="noopener noreferrer"
            className="type-small text-primary hover:underline flex items-center gap-1"
          >
            <ArrowRight size={12} aria-hidden="true" />
            Explore HNDL threats
          </a>
        )}
      </div>
    </div>
  )
}

export { Step8DataRetention }
