// SPDX-License-Identifier: AGPL-3.0-only
import { useId, useState, type ReactNode } from 'react'
import {
  BlockFrame,
  FramePanel,
  PairedSlider,
  PickerField,
  RecordExportBar,
  RoleButton,
} from '@/components/grammar'
import { Input } from '@/components/ui/input'
import {
  MIN_PRODUCT_COUNT,
  MAX_PRODUCT_COUNT,
} from '@/components/PKILearning/modules/PQCBusinessCase/components/roiProductCount'
import { ORG_SIZE_TIER_OPTIONS } from '@/data/orgSizeTiers'
import { CrqcBlankInputs } from './CrqcBlankInputs'
import { SkillsTeamBlankInputs } from './SkillsTeamBlankInputs'
import { InfrastructureBlankInputs } from './InfrastructureBlankInputs'
import { BREACH_INDUSTRIES } from '../lib/breachIndustries'

interface StarterField {
  label: string
  type: 'text' | 'number' | 'select'
  min?: number
  max?: number
  step?: number
}
const fields: Record<string, StarterField> = {
  'roi-calculator': {
    label: 'Systems or products in your scenario',
    type: 'number',
    min: MIN_PRODUCT_COUNT,
    max: MAX_PRODUCT_COUNT,
  },
  'breach-simulator': { label: 'Industry', type: 'select' },
  'cost-of-inaction': { label: 'Delay before migration (years)', type: 'number', min: 1, max: 8 },
  'cost-model-explorer': {
    label: 'Systems in scope',
    type: 'number',
    min: 10,
    max: 5000,
    step: 10,
  },
  'crqc-scenario': { label: 'CRQC arrival year', type: 'number', min: 2028, max: 2045 },
  'skills-team-plan': { label: 'Cryptographic instances in your estate', type: 'number', min: 1 },
  'infra-modernization-planner': { label: 'HSM inventory', type: 'text' },
}

interface NumberAssumption {
  key: string
  label: string
  min: number
  max: number
  step: number
  suffix?: string
  prefix?: string
}
const financialFields: Record<string, NumberAssumption[]> = {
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
  const field = fields[tool]
  const [values, setValues] = useState<ModelAssumptions>({})
  const [primary, setPrimary] = useState('')
  const [tier, setTier] = useState('')
  const financial = financialFields[tool]
  const clear = (key: string) =>
    setValues((previous) => {
      const next = { ...previous }
      delete next[key]
      return next
    })
  const unavailable = () => {}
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
  const record = (
    <FramePanel label={title + ' — export'} as="section">
      <p className="type-small text-muted-foreground">Not saved</p>
      <RecordExportBar
        disabled
        onSave={unavailable}
        onCopy={unavailable}
        onPrint={unavailable}
        downloads={[{ id: 'markdown', label: 'Markdown', onSelect: unavailable }]}
      />
    </FramePanel>
  )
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
  if (financial)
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
              onStart(initial, values, tier || undefined)
            }}
          >
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {tool === 'roi-calculator' && (
                <label htmlFor={id} className="type-small">
                  {field.label}
                  <Input
                    id={id}
                    name="initialValue"
                    type="number"
                    min={field.min}
                    max={field.max}
                    value={primary}
                    onChange={(event) => setPrimary(event.target.value)}
                  />
                </label>
              )}
              {financial.map(({ key, ...definition }) => (
                <PairedSlider
                  key={key}
                  id={id + key}
                  {...definition}
                  value={values[key] ?? null}
                  onChange={(value) => setValues((previous) => ({ ...previous, [key]: value }))}
                  onClear={() => clear(key)}
                />
              ))}
              {tool === 'roi-calculator' && (
                <PickerField
                  id={id + 'tier'}
                  label="Organization size"
                  value={tier}
                  options={ORG_SIZE_TIER_OPTIONS.map((item) => ({ ...item }))}
                  onChange={setTier}
                />
              )}
            </div>
            <RoleButton type="submit" disabled={!primary && !tier && !Object.keys(values).length}>
              Use these inputs
            </RoleButton>
          </form>
        </FramePanel>
        {blankNotice}
        {record}
      </div>
    )
  return (
    <div className="space-y-3">
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          const value = String(new FormData(event.currentTarget).get('initialValue') ?? '').trim()
          if (value) onStart(value)
        }}
      >
        <div className="space-y-1">
          <label className="type-small" htmlFor={id}>
            {field.label}
          </label>
          {field.type === 'select' ? (
            <select
              id={id}
              name="initialValue"
              className="w-full rounded-md border border-border bg-background px-3 py-2"
              required
              defaultValue=""
            >
              <option value="" disabled>
                Choose an industry
              </option>
              {BREACH_INDUSTRIES.map((industry) => (
                <option key={industry}>{industry}</option>
              ))}
            </select>
          ) : (
            <Input
              id={id}
              name="initialValue"
              type={field.type}
              min={field.min}
              max={field.max}
              step={field.step}
              required
            />
          )}
        </div>
        <RoleButton type="submit">Use this input</RoleButton>
      </form>
      {blankNotice}
      {record}
    </div>
  )
}
