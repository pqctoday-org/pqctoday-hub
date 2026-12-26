// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo } from 'react'

import { ArrowRight, Info } from 'lucide-react'
import { Link, useInRouterContext } from 'react-router'

import { useAssessmentStore } from '../../../store/useAssessmentStore'
import { usePersonaStore } from '../../../store/usePersonaStore'

import { industrySensitivityConfigs, getIndustryConfigs } from '../../../data/industryAssessConfig'
import { getPersonaStepContent } from '../../../data/personaWizardHints'

import { InlineTooltip } from '../../ui/InlineTooltip'

import { Button } from '../../ui/button'
import { Chip } from '@/components/grammar'
import { NotSureToggle } from './NotSureToggle'

import clsx from 'clsx'

import { PersonaHint } from './PersonaHint'

import type { EmbeddedStepProps } from '../redesign/assessFlowModel'

const Step4Sensitivity = ({ hideHeading = false, hideHints = false }: EmbeddedStepProps = {}) => {
  const inRouter = useInRouterContext()
  const {
    dataSensitivity,
    toggleDataSensitivity,
    sensitivityUnknown,
    setSensitivityUnknown,
    industry,
    assessmentMode,
    dataRetention,
    toggleDataRetention,
  } = useAssessmentStore()

  const persona = usePersonaStore((s) => s.selectedPersona)
  const experienceLevel = usePersonaStore((s) => s.experienceLevel)
  const stepContent = getPersonaStepContent(persona, 'sensitivity', experienceLevel, industry)

  const industrySensitivities = useMemo(
    () => getIndustryConfigs(industrySensitivityConfigs, industry),
    [industry]
  )

  const universalLevels = [
    {
      value: 'low',
      label: 'Low',
      description: 'Public data, marketing content, non-sensitive business data',
      color: 'border-success bg-success/10 text-success-legible',
    },
    {
      value: 'medium',
      label: 'Medium',
      description: 'Internal business data, employee information, general customer data',
      color: 'border-primary bg-primary/10 text-primary',
    },
    {
      value: 'high',
      label: 'High',
      description: 'Financial records, health data, personal identifiable information (PII)',
      color: 'border-warning bg-warning/10 text-warning',
    },
    {
      value: 'critical',
      label: 'Critical',
      description: 'State secrets, classified data, long-lived cryptographic keys, nuclear/defense',
      color: 'border-destructive bg-destructive/10 text-destructive',
    },
  ]

  return (
    <div className="space-y-4">
      {!hideHeading && (
        <>
          <h3 className="type-block-title">{stepContent.title ?? 'How sensitive is your data?'}</h3>
          <p className="text-sm text-muted-foreground">
            {stepContent.description ?? (
              <>
                Data sensitivity determines your exposure to{' '}
                <InlineTooltip term="HNDL">
                  &ldquo;Harvest Now, Decrypt Later&rdquo; (HNDL)
                </InlineTooltip>{' '}
                attacks. Select all that apply — your risk is assessed against the highest level
                present.
              </>
            )}
          </p>
        </>
      )}

      {!hideHints && <PersonaHint stepKey="sensitivity" />}

      <div className="rounded-xl border border-border bg-muted/10 p-3 border-l-4 border-l-warning mb-4">
        <div className="flex items-start gap-2">
          <Info size={16} className="text-warning shrink-0 mt-0.5" aria-hidden="true" />
          <p className="type-small text-muted-foreground">
            <strong className="text-warning">HNDL</strong>: Adversaries collect encrypted data today
            and wait for quantum computers to decrypt it. If your data needs to remain confidential
            for 10+ years, the threat is <em>already active</em>.
          </p>
        </div>
      </div>

      {/* ── "I don't know" escape hatch ── */}
      <NotSureToggle
        pressed={sensitivityUnknown}
        onToggle={setSensitivityUnknown}
        hint={`Recommended for ${industry || 'your industry'}. You can adjust any selection.`}
      />

      <div className="space-y-4">
        {/* ── Industry-specific data types ── */}
        {industrySensitivities.length > 0 && (
          <>
            <div className="rounded-xl border border-border bg-muted/10 p-3 border-l-4 border-l-primary">
              <div className="flex items-center gap-2">
                <Info size={14} className="text-primary shrink-0" />
                <p className="text-xs text-muted-foreground">
                  Sensitivity-level examples for the{' '}
                  <strong className="text-foreground">{industry}</strong> sector. Selecting any
                  example selects its level; all examples at that level are selected together. This
                  records a sensitivity category, not an inventory of data types.
                </p>
              </div>
            </div>
            <div
              className="space-y-3"
              role="group"
              aria-label={`${industry} sensitivity-level examples`}
            >
              {industrySensitivities.map((item) => {
                const level = SENSITIVITY_SCORE_TO_LEVEL[item.sensitivityScore] ?? 'medium'
                // eslint-disable-next-line security/detect-object-injection
                const severityWord = SENSITIVITY_SEVERITY_WORD[level]
                const isSelected = dataSensitivity.includes(level)
                return (
                  <Button
                    key={item.id}
                    variant="ghost"
                    aria-pressed={isSelected}
                    onClick={() => toggleDataSensitivity(level)}
                    className={clsx(
                      'w-full h-auto p-4 flex-col items-start whitespace-normal border',
                      isSelected
                        ? 'border-primary bg-primary/10 text-primary hover:bg-primary/10'
                        : 'border-border text-muted-foreground hover:border-primary/30 hover:bg-transparent'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <span className="font-bold text-sm">{item.label}</span>
                      {severityWord && <Chip family="severity" word={severityWord} />}
                    </div>
                    <p className="text-xs mt-1 opacity-80">{item.description}</p>
                  </Button>
                )
              })}
            </div>
          </>
        )}

        {/* ── Universal sensitivity levels ── */}
        <div
          className={clsx(industrySensitivities.length > 0 && 'border-t border-border pt-3 mt-2')}
        >
          {industrySensitivities.length > 0 && (
            <p className="text-xs text-muted-foreground font-medium mb-2">
              General sensitivity levels
            </p>
          )}
          <div className="space-y-3" role="group" aria-label="Data sensitivity levels">
            {universalLevels.map((level) => (
              <Button
                key={level.value}
                variant="ghost"
                aria-pressed={dataSensitivity.includes(level.value)}
                onClick={() => toggleDataSensitivity(level.value)}
                className={clsx(
                  'w-full h-auto p-4 flex-col items-start whitespace-normal border',
                  dataSensitivity.includes(level.value)
                    ? `${level.color} hover:bg-transparent`
                    : 'border-border text-muted-foreground hover:border-primary/30 hover:bg-transparent'
                )}
              >
                <span className="font-bold text-sm">{level.label}</span>
                <p className="text-xs mt-1 opacity-80">{level.description}</p>
              </Button>
            ))}
          </div>
        </div>
      </div>
      {assessmentMode === 'quick' && (
        <div className="rounded-xl border border-border bg-card p-3.5 space-y-2">
          <p className="type-eyebrow font-mono text-muted-foreground">Shelf life (optional)</p>
          <p className="type-small text-muted-foreground">
            How long must your most sensitive records stay confidential?
          </p>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: '1-5y', label: '1–5 years' },
                { id: '5-10y', label: '5–10 years' },
                { id: '10-25y', label: '10–25 years' },
                { id: '25-plus', label: '25+ years' },
              ] as const
            ).map((opt) => {
              const selected = dataRetention.includes(opt.id)
              return (
                <Button
                  key={opt.id}
                  type="button"
                  variant={selected ? 'secondary' : 'outline'}
                  size="sm"
                  aria-pressed={selected}
                  onClick={() => {
                    // One answer: picking another period replaces the previous one.
                    for (const other of dataRetention) {
                      if (other !== opt.id) toggleDataRetention(other)
                    }
                    toggleDataRetention(opt.id)
                  }}
                  className={clsx(
                    'min-h-touch type-small',
                    selected && 'border-primary text-primary font-semibold'
                  )}
                >
                  {opt.label}
                </Button>
              )
            })}
          </div>
        </div>
      )}
      <div className="flex justify-end">
        {inRouter ? (
          <Link
            to="/threats"
            target="_blank"
            rel="noopener noreferrer"
            className="type-small text-primary hover:underline flex items-center gap-1"
          >
            <ArrowRight size={12} aria-hidden="true" />
            Explore threat landscape
          </Link>
        ) : (
          <a
            href="/threats"
            target="_blank"
            rel="noopener noreferrer"
            className="type-small text-primary hover:underline flex items-center gap-1"
          >
            <ArrowRight size={12} aria-hidden="true" />
            Explore threat landscape
          </a>
        )}
      </div>
    </div>
  )
}

export { Step4Sensitivity }

const SENSITIVITY_SCORE_TO_LEVEL: Record<number, 'low' | 'medium' | 'high' | 'critical'> = {
  0: 'low',
  5: 'medium',
  15: 'high',
  25: 'critical',
}
const SENSITIVITY_SEVERITY_WORD: Record<
  'low' | 'medium' | 'high' | 'critical',
  'Low' | 'Medium' | 'High' | 'Critical'
> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
}
