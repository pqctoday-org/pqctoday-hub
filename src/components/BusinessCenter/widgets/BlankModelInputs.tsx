// SPDX-License-Identifier: AGPL-3.0-only
import { useId, useState, type ReactNode } from 'react'
import { BlockFrame, FramePanel, PairedSlider, PickerField, RoleButton } from '@/components/grammar'
import { Input } from '@/components/ui/input'
import {
  MIN_PRODUCT_COUNT,
  MAX_PRODUCT_COUNT,
} from '@/components/PKILearning/modules/PQCBusinessCase/components/roiProductCount'
import { DATA_SENSITIVITY_LABELS } from '@/utils/breachCostModel'
import { DELAY_COST_PROFILES } from '@/components/PKILearning/modules/PQCBusinessCase/data/businessCaseScenarios'
import { useExecutiveModuleData } from '@/hooks/useExecutiveModuleData'
import { ORG_SIZE_TIER_OPTIONS } from '@/data/orgSizeTiers'
import { EmptyToolExport } from './EmptyToolExport'
import { CrqcBlankInputs } from './CrqcBlankInputs'
import { SkillsTeamBlankInputs } from './SkillsTeamBlankInputs'
import { InfrastructureBlankInputs } from './InfrastructureBlankInputs'
import { BREACH_INDUSTRIES } from '../lib/breachIndustries'

interface NumberAssumption {
  key: string
  label: string
  min: number
  max: number
  step: number
  suffix?: string
  prefix?: string
}
const modelFields: Record<string, NumberAssumption[]> = {
  'roi-calculator': [
    {
      key: 'costPerProduct',
      label: 'Capex per product',
      min: 25000,
      max: 200000,
      step: 5000,
      prefix: '$',
    },
    {
      key: 'annualOpexPct',
      label: 'Annual opex (% of capex)',
      min: 0,
      max: 40,
      step: 1,
      suffix: '%',
    },
    { key: 'hndlExposurePct', label: 'HNDL exposure', min: 0, max: 100, step: 1, suffix: '%' },
    {
      key: 'crqcAttackerUpliftPct',
      label: 'Post-CRQC attacker uplift',
      min: 0,
      max: 100,
      step: 1,
      suffix: '%',
    },
    {
      key: 'detectionTimelineUpliftPct',
      label: 'Detection-timeline uplift',
      min: 0,
      max: 100,
      step: 1,
      suffix: '%',
    },
    {
      key: 'breachProbability',
      label: 'Annual breach probability',
      min: 0,
      max: 50,
      step: 0.1,
      suffix: '%',
    },
  ],
  'breach-simulator': [
    {
      key: 'breachScale',
      label: 'Breach severity (× industry average)',
      min: 0.25,
      max: 4,
      step: 0.25,
    },
    { key: 'yearsOfData', label: 'Years of stored data (HNDL)', min: 1, max: 25, step: 1 },
    {
      key: 'annualBreachProbPct',
      label: 'Annual breach probability',
      min: 0,
      max: 50,
      step: 0.1,
      suffix: '%',
    },
  ],
  'cost-of-inaction': [
    { key: 'discountRatePct', label: 'Discount rate', min: 0, max: 20, step: 0.5, suffix: '%' },
    { key: 'delayYears', label: 'Migration delay', min: 1, max: 8, step: 1, suffix: 'years' },
    {
      key: 'annualBreachProbPct',
      label: 'Annual breach probability',
      min: 0,
      max: 25,
      step: 0.1,
      suffix: '%',
    },
    {
      key: 'migrationDurationYears',
      label: 'Migration takes',
      min: 1,
      max: 6,
      step: 1,
      suffix: 'years',
    },
  ],
  'cost-model-explorer': [
    { key: 'systems', label: 'Systems in scope', min: 10, max: 5000, step: 10 },
    {
      key: 'itBudgetAnnual',
      label: 'Annual IT budget',
      min: 5000000,
      max: 500000000,
      step: 5000000,
      prefix: '$',
    },
    { key: 'complexity', label: 'Complexity / legacy factor', min: 0.5, max: 2, step: 0.1 },
    { key: 'horizonYears', label: 'Planning horizon', min: 1, max: 10, step: 1, suffix: 'years' },
  ],
}
export function supportsBlankModel(tool: string) {
  return (
    Object.hasOwn(modelFields, tool) ||
    tool === 'crqc-scenario' ||
    tool === 'skills-team-plan' ||
    tool === 'infra-modernization-planner'
  )
}

export type ModelAssumptions = Record<string, number>

export function BlankModelInputs({
  tool,
  title,
  onStart,
  starts,
}: {
  tool: string
  title: string
  starts: ReactNode
  onStart: (
    value?: string,
    assumptions?: ModelAssumptions,
    tier?: string,
    choices?: Record<string, string>
  ) => void
}) {
  const id = useId()
  const [values, setValues] = useState<ModelAssumptions>({})
  const [primary, setPrimary] = useState('')
  const [tier, setTier] = useState('')
  const [choices, setChoices] = useState<Record<string, string>>({})
  const choose = (key: string, value: string) =>
    setChoices((previous) => ({ ...previous, [key]: value }))
  const { frameworksByIndustry } = useExecutiveModuleData()
  const assumptions =
    tool === 'roi-calculator'
      ? [
          ...modelFields[tool],
          {
            key: 'applicableFrameworks',
            label: 'Applicable frameworks (scenario count)',
            min: 0,
            max: Math.max(frameworksByIndustry.length, 1),
            step: 1,
          },
          {
            key: 'penaltyPerIncident',
            label: 'Penalty per incident (illustrative amount)',
            min: 0,
            max: 10000000,
            step: 100000,
            prefix: '$',
          },
          {
            key: 'horizonYears',
            label: 'Planning horizon',
            min: 1,
            max: 10,
            step: 1,
            suffix: 'years',
          },
          {
            key: 'discountRatePct',
            label: 'Discount rate (WACC)',
            min: 0,
            max: 20,
            step: 1,
            suffix: '%',
          },
        ]
      : modelFields[tool]
  const clear = (key: string) =>
    setValues((previous) => {
      const next = { ...previous }
      delete next[key]
      return next
    })
  const blankNotice = (
    <BlockFrame
      title="Model inputs"
      hideTitle
      status="empty"
      emptyTitle={
        tool === 'infra-modernization-planner' ? 'Nothing checked yet.' : 'No assumptions yet.'
      }
      emptyNote="Load the sample or start typing."
      emptyActions={starts}
    />
  )
  const record = <EmptyToolExport title={title} />
  if (tool === 'crqc-scenario')
    return (
      <div className="space-y-3">
        <CrqcBlankInputs onStart={(choices) => onStart(undefined, undefined, undefined, choices)} />
        {blankNotice}
        {record}
      </div>
    )
  if (tool === 'skills-team-plan')
    return (
      <div className="space-y-3">
        <SkillsTeamBlankInputs
          onStart={(choices) => onStart(undefined, undefined, undefined, choices)}
        />
        {blankNotice}
        {record}
      </div>
    )
  if (tool === 'infra-modernization-planner')
    return (
      <div className="space-y-3">
        <InfrastructureBlankInputs
          onStart={(choices) => onStart(undefined, undefined, undefined, choices)}
        />
        {blankNotice}
        {record}
      </div>
    )
  return (
    <div className="space-y-3">
      <FramePanel label="Assumptions" as="section">
        <form
          onSubmit={(event) => {
            event.preventDefault()
            const initial =
              tool === 'cost-model-explorer' && values.systems !== undefined
                ? String(values.systems)
                : primary || undefined
            onStart(initial, values, tier || undefined, choices)
          }}
        >
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {(tool === 'breach-simulator' || tool === 'cost-of-inaction') && (
              <PickerField
                id={id + 'industry'}
                label="Industry"
                value={choices.selectedIndustry ?? ''}
                options={(tool === 'breach-simulator'
                  ? BREACH_INDUSTRIES
                  : DELAY_COST_PROFILES.map((profile) => profile.industry)
                ).map((value) => ({ value, label: value }))}
                onChange={(value) => choose('selectedIndustry', value)}
              />
            )}
            {tool === 'breach-simulator' && (
              <>
                <PickerField
                  id={id + 'region'}
                  label="Region"
                  value={choices.region ?? ''}
                  options={[
                    { value: 'global', label: 'Global' },
                    { value: 'us', label: 'United States' },
                  ]}
                  onChange={(value) => choose('region', value)}
                />
                <PickerField
                  id={id + 'data-type'}
                  label="Data type"
                  value={choices.dataSensitivityClass ?? ''}
                  options={Object.entries(DATA_SENSITIVITY_LABELS).map(([value, label]) => ({
                    value,
                    label,
                  }))}
                  onChange={(value) => choose('dataSensitivityClass', value)}
                />
              </>
            )}
            {tool === 'roi-calculator' && (
              <label htmlFor={id} className="type-small">
                Systems or products in your scenario
                <Input
                  id={id}
                  name="initialValue"
                  type="number"
                  min={MIN_PRODUCT_COUNT}
                  max={MAX_PRODUCT_COUNT}
                  value={primary}
                  onChange={(event) => setPrimary(event.target.value)}
                />
              </label>
            )}
            {assumptions.map(({ key, ...definition }) => (
              <PairedSlider
                key={key}
                id={id + key}
                {...definition}
                value={values[key] ?? null}
                onChange={(value) => setValues((previous) => ({ ...previous, [key]: value }))}
                onClear={() => clear(key)}
              />
            ))}
            {tool !== 'cost-model-explorer' && (
              <PickerField
                id={id + 'tier'}
                label="Organization size"
                value={tier}
                options={ORG_SIZE_TIER_OPTIONS.map((item) => ({ ...item }))}
                onChange={setTier}
              />
            )}
          </div>
          {tool === 'cost-of-inaction' && (
            <div className="my-3 space-y-3">
              <label className="block type-small">
                Migration cost (USD)
                <Input
                  type="number"
                  min={0}
                  step={10000}
                  value={values.migrationCostOverrideUSD ?? ''}
                  onChange={(event) => {
                    if (!event.target.value) clear('migrationCostOverrideUSD')
                    else
                      setValues((previous) => ({
                        ...previous,
                        migrationCostOverrideUSD: Number(event.target.value),
                      }))
                  }}
                />
              </label>
              <details className="rounded-xl border border-border p-3">
                <summary className="cursor-pointer font-semibold">
                  Optional organization-verified consequence
                </summary>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {[
                    {
                      key: 'verifiedEffectiveYear',
                      label: 'Verified consequence effective year',
                      min: 1,
                      max: 9999,
                    },
                    {
                      key: 'verifiedAnnualConsequenceUSD',
                      label: 'Verified annual consequence',
                      min: 0,
                    },
                    {
                      key: 'verifiedOneTimeConsequenceUSD',
                      label: 'Verified one-time consequence',
                      min: 0,
                    },
                  ].map((item) => (
                    <label key={item.key} className="type-small">
                      {item.label}
                      <Input
                        type="number"
                        min={item.min}
                        max={item.max}
                        value={values[item.key] ?? ''}
                        onChange={(event) => {
                          if (!event.target.value) clear(item.key)
                          else
                            setValues((previous) => ({
                              ...previous,
                              [item.key]: Number(event.target.value),
                            }))
                        }}
                      />
                    </label>
                  ))}
                  <label className="type-small">
                    Verified consequence source or owner
                    <Input
                      value={choices.verifiedConsequenceSource ?? ''}
                      onChange={(event) => choose('verifiedConsequenceSource', event.target.value)}
                    />
                  </label>
                </div>
              </details>
            </div>
          )}
          <RoleButton
            type="submit"
            disabled={
              !primary && !tier && !Object.keys(values).length && !Object.keys(choices).length
            }
          >
            Use these inputs
          </RoleButton>
        </form>
      </FramePanel>
      {blankNotice}
      {record}
    </div>
  )
}
