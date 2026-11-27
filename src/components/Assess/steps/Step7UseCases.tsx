// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo } from 'react'

import { Info } from 'lucide-react'

import { useAssessmentStore } from '../../../store/useAssessmentStore'

import { AVAILABLE_USE_CASES } from '../../../hooks/assessmentData'

import { industryUseCaseConfigs, getIndustryConfigs } from '../../../data/industryAssessConfig'

import { Button } from '../../ui/button'

import { PickerField } from '@/components/grammar'
import { toggledValue } from './toggledValue'

import clsx from 'clsx'

import { PersonaHint } from './PersonaHint'
import { WhyWeAskHint } from './WhyWeAskHint'

import type { EmbeddedStepProps } from '../redesign/assessFlowModel'

const Step7UseCases = ({ hideHeading = false, hideHints = false }: EmbeddedStepProps = {}) => {
  const { cryptoUseCases, toggleCryptoUseCase, useCasesUnknown, setUseCasesUnknown, industry } =
    useAssessmentStore()

  const industryUseCases = useMemo(
    () => getIndustryConfigs(industryUseCaseConfigs, industry),
    [industry]
  )
  const industryUseCaseLabelSet = useMemo(
    () => new Set(industryUseCases.map((uc) => uc.label)),
    [industryUseCases]
  )
  const industrySpecificUseCaseLabels = useMemo(() => {
    const set = new Set<string>()
    for (const cfg of industryUseCaseConfigs) {
      if (cfg.industries.length > 0 && cfg.industries.length <= 2) {
        set.add(cfg.label)
      }
    }
    return set
  }, [])
  const universalUseCases = useMemo(
    () =>
      AVAILABLE_USE_CASES.filter(
        (uc) =>
          !industryUseCaseLabelSet.has(uc) &&
          (industry === 'Other' || !industry || !industrySpecificUseCaseLabels.has(uc))
      ),
    [industryUseCaseLabelSet, industry, industrySpecificUseCaseLabels]
  )

  return (
    <div className="space-y-4">
      {!hideHeading && (
        <>
          <h3 className="text-xl font-bold font-display text-heading">
            Where do you use cryptography?
          </h3>
          <p className="text-sm text-muted-foreground">
            Select all cryptographic use cases in your organization. This helps prioritize which
            migrations are most urgent.
          </p>
        </>
      )}

      {!hideHints && (
        <>
          <PersonaHint stepKey="use-cases" />
          <WhyWeAskHint stepKey="use-cases" />
        </>
      )}

      {/* I don't know — Step 3 model */}
      <Button
        variant="ghost"
        aria-pressed={useCasesUnknown}
        onClick={() => setUseCasesUnknown(!useCasesUnknown)}
        className={clsx(
          'w-full h-auto p-3 justify-start gap-2 whitespace-normal border',
          useCasesUnknown
            ? 'border-muted-foreground bg-muted/20 text-foreground hover:bg-muted/20'
            : 'border-dashed border-muted-foreground/40 text-muted-foreground hover:border-muted-foreground/60 hover:text-foreground hover:bg-transparent'
        )}
        data-workshop-target="assess-not-sure"
      >
        <Info size={14} className="shrink-0" />
        I&apos;m not sure — help me choose
      </Button>
      {useCasesUnknown && (
        <p className="text-xs text-muted-foreground italic">
          Recommended for {industry || 'your industry'}. You can adjust any selection.
        </p>
      )}

      <div className="space-y-4">
        {industryUseCases.length > 0 && (
          <>
            <div className="glass-panel rounded-2xl p-3 border-l-4 border-l-primary">
              <div className="flex items-center gap-2">
                <Info size={14} className="text-primary shrink-0" />
                <p className="text-xs text-muted-foreground">
                  Showing use cases common in the{' '}
                  <strong className="text-foreground">{industry}</strong> sector.
                </p>
              </div>
            </div>
            <PickerField
              multi
              id="assess-industry-use-cases"
              label={`${industry} use cases`}
              options={industryUseCases.map((uc) => ({ value: uc.label, label: uc.label }))}
              value={cryptoUseCases.filter((v) => industryUseCases.some((uc) => uc.label === v))}
              onChange={(next) => {
                const changed = toggledValue(
                  cryptoUseCases.filter((v) => industryUseCases.some((uc) => uc.label === v)),
                  next
                )
                if (changed) toggleCryptoUseCase(changed)
              }}
            />
          </>
        )}

        {universalUseCases.length > 0 && (
          <div className={clsx(industryUseCases.length > 0 && 'border-t border-border pt-3 mt-2')}>
            <PickerField
              multi
              id="assess-general-use-cases"
              label={
                industryUseCases.length > 0
                  ? 'General use cases'
                  : 'General cryptographic use cases'
              }
              options={universalUseCases.map((uc) => ({ value: uc, label: uc }))}
              value={cryptoUseCases.filter((v) => universalUseCases.includes(v))}
              onChange={(next) => {
                const changed = toggledValue(
                  cryptoUseCases.filter((v) => universalUseCases.includes(v)),
                  next
                )
                if (changed) toggleCryptoUseCase(changed)
              }}
            />
          </div>
        )}
      </div>
    </div>
  )
}

export { Step7UseCases }
