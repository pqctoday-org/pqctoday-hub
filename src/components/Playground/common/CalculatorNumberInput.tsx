// SPDX-License-Identifier: AGPL-3.0-only
import { useId, useRef, useState } from 'react'
import { Input } from '@/components/ui/input'
import { RoleButton, verbLabel } from '@/components/grammar'

interface CalculatorNumberInputProps {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  integer?: boolean
}

/** An invalid draft remains editable while the model keeps its last valid input. */
export function CalculatorNumberInput({
  label,
  value,
  onChange,
  min = 0,
  max = 1_000_000,
  integer = false,
}: CalculatorNumberInputProps) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [draft, setDraft] = useState<string | null>(null)
  const error =
    draft === null
      ? undefined
      : `Enter a ${integer ? 'whole number' : 'number'} from ${min.toLocaleString('en-US')} to ${max.toLocaleString('en-US')}. The estimate still uses ${value.toLocaleString('en-US')}.`

  return (
    <div className="space-y-1 text-sm">
      <label className="block" htmlFor={id}>
        {label}
      </label>
      <Input
        id={id}
        ref={input}
        type="number"
        min={min}
        max={max}
        step={integer ? 1 : 'any'}
        value={draft ?? value}
        error={error}
        onChange={(event) => {
          const field = event.currentTarget
          if (field.value !== '' && field.validity.valid && Number.isFinite(field.valueAsNumber)) {
            setDraft(null)
            onChange(field.valueAsNumber)
          } else {
            setDraft(field.value)
          }
        }}
      />
      {error && (
        <RoleButton
          emphasis="quiet"
          dense
          onClick={() => {
            setDraft(null)
            input.current?.focus()
            input.current?.select()
          }}
        >
          {verbLabel('tryAgain')}
        </RoleButton>
      )}
    </div>
  )
}
