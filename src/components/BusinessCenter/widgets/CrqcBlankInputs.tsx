// SPDX-License-Identifier: AGPL-3.0-only
import { useState } from 'react'
import { FramePanel, PairedSlider, RoleButton, SwitchField } from '@/components/grammar'
import { COMPLIANCE_DEADLINES, CRQC_YEAR_FIELD, validCrqcYear } from '@/data/crqcScenarioInputs'

export function CrqcBlankInputs({
  onStart,
}: {
  onStart: (inputs: Record<string, string>) => void
}) {
  const [year, setYear] = useState<number | null>(null)
  const [selected, setSelected] = useState<string[]>([])

  return (
    <FramePanel as="section" label="Assumptions">
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault()
          if (year === null || validCrqcYear(year) === undefined) return
          const excluded = COMPLIANCE_DEADLINES.map((date) => date.framework).filter(
            (id) => !selected.includes(id)
          )
          onStart({ crqcYear: String(year), excludedDeadlines: JSON.stringify(excluded) })
        }}
      >
        <PairedSlider
          id="blank-crqc-year"
          {...CRQC_YEAR_FIELD}
          value={year}
          onChange={setYear}
          onClear={() => setYear(null)}
        />
        <details>
          <summary className="cursor-pointer text-sm font-medium">
            Applies to my systems ({selected.length} of {COMPLIANCE_DEADLINES.length})
          </summary>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {COMPLIANCE_DEADLINES.map((date, index) => (
              <SwitchField
                key={date.framework}
                id={`blank-crqc-date-${index}`}
                label={`${date.framework} (${date.year})`}
                checked={selected.includes(date.framework)}
                onChange={(checked) =>
                  setSelected((previous) =>
                    checked
                      ? [...previous, date.framework]
                      : previous.filter((id) => id !== date.framework)
                  )
                }
              />
            ))}
          </div>
        </details>
        <RoleButton type="submit" disabled={year === null || validCrqcYear(year) === undefined}>
          Use these inputs
        </RoleButton>
      </form>
    </FramePanel>
  )
}
