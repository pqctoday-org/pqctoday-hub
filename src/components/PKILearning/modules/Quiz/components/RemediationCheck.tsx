// SPDX-License-Identifier: AGPL-3.0-only
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Expander } from '@/components/grammar'
import { REMEDIATION_CHECKS } from './remediationChecksData'

export function RemediationCheck({ questionId }: { questionId: string }) {
  const [selected, setSelected] = useState<number | null>(null)
  const check = REMEDIATION_CHECKS.get(questionId)
  if (!check) return null
  const passed = selected === check.correctIndex

  return (
    <Expander title="Try the same concept in a new example" compact className="mt-3">
      <fieldset className="mt-2 min-w-0 space-y-2">
        <legend className="mb-2 text-sm">{check.prompt}</legend>
        {check.options.map((option, index) => (
          <Button
            key={option}
            type="button"
            className="h-auto min-h-touch w-full justify-start whitespace-normal text-left"
            variant="outline"
            aria-pressed={selected === index}
            onClick={() => setSelected(index)}
          >
            {option}
          </Button>
        ))}
      </fieldset>
      <p role="status" className="mt-2 text-sm">
        {selected !== null && (passed ? 'Correct. ' : 'Try again. ')}
        {selected !== null && check.explanation}
      </p>
      <p className="text-xs text-muted-foreground">
        Practice answers leave your quiz score as recorded.
      </p>
    </Expander>
  )
}
