// SPDX-License-Identifier: AGPL-3.0-only
import { useState } from 'react'
import { FramePanel, RoleButton } from '@/components/grammar'
import { Input } from '@/components/ui/input'

const lifetimeFields = [
  ['rootCaYears', 'infra-root-ca-years', 'Root CA lifetime (years)'],
  ['intermediateCaYears', 'infra-intermediate-ca-years', 'Intermediate CA lifetime (years)'],
  ['endEntityDays', 'infra-end-entity-days', 'End-entity lifetime (days)'],
] as const

type LifetimeKey = (typeof lifetimeFields)[number][0]

export function InfrastructureLifetimeFields({
  values,
  onChange,
}: {
  values: Partial<Record<LifetimeKey, string>>
  onChange: (key: LifetimeKey, value: string) => void
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {lifetimeFields.map(([key, id, label]) => (
        <label key={key} htmlFor={id} className="block text-xs font-medium text-muted-foreground">
          {label}
          <Input
            id={id}
            name={key}
            className="mt-1"
            type="number"
            min={1}
            step={1}
            value={values[key] ?? ''}
            onChange={(event) => onChange(key, event.target.value)}
          />
        </label>
      ))}
    </div>
  )
}

export function InfrastructureBlankInputs({
  onStart,
}: {
  onStart: (inputs: Record<string, string>) => void
}) {
  const [values, setValues] = useState<Partial<Record<LifetimeKey, string>>>({})
  return (
    <FramePanel as="section" label="Inputs">
      <form
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault()
          onStart(values)
        }}
      >
        <InfrastructureLifetimeFields
          values={values}
          onChange={(key, value) => setValues((previous) => ({ ...previous, [key]: value }))}
        />
        <RoleButton type="submit" disabled={!Object.values(values).some(Boolean)}>
          Use these inputs
        </RoleButton>
      </form>
    </FramePanel>
  )
}
