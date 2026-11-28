// SPDX-License-Identifier: AGPL-3.0-only
import { useId } from 'react'
import { BlockFrame, RoleButton } from '@/components/grammar'
import { Input } from '@/components/ui/input'
import {
  MIN_PRODUCT_COUNT,
  MAX_PRODUCT_COUNT,
} from '@/components/PKILearning/modules/PQCBusinessCase/components/roiProductCount'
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

export function BlankModelInputs({
  tool,
  onStart,
}: {
  tool: string
  onStart: (value: string) => void
}) {
  const id = useId()
  const field = fields[tool]
  return (
    <div className="space-y-3">
      <BlockFrame
        title="Model inputs"
        hideTitle
        status="empty"
        emptyTitle={
          tool === 'infra-modernization-planner' ? 'Nothing checked yet.' : 'No assumptions yet.'
        }
        emptyNote="Load the sample or start typing."
      />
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
    </div>
  )
}
