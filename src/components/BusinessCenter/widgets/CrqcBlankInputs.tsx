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

  const primaryDates = ['CNSA', 'NIST', 'EU'].flatMap((prefix) =>
    COMPLIANCE_DEADLINES.filter((date) => date.framework.startsWith(prefix)).slice(0, 1)
  )
  const additionalDates = COMPLIANCE_DEADLINES.filter((date) => !primaryDates.includes(date))
  const renderDeadline = (date: (typeof COMPLIANCE_DEADLINES)[number]) => (
    <SwitchField
      key={date.framework}
      id={`blank-crqc-date-${COMPLIANCE_DEADLINES.indexOf(date)}`}
      label={`${date.framework} (${date.year})`}
      checked={selected.includes(date.framework)}
      onChange={(checked) =>
        setSelected((previous) =>
          checked ? [...previous, date.framework] : previous.filter((id) => id !== date.framework)
        )
      }
    />
  )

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
        <div className="grid gap-5 md:grid-cols-2">
          <PairedSlider
            id="blank-crqc-year"
            {...CRQC_YEAR_FIELD}
            value={year}
            onChange={setYear}
            onClear={() => setYear(null)}
          />
          <fieldset className="min-w-0 space-y-3">
            <legend className="text-sm font-medium">Applies to my systems</legend>
            {primaryDates.map(renderDeadline)}
            <details>
              <summary className="cursor-pointer text-sm font-medium">
                More reference dates ({additionalDates.length})
              </summary>
              <div className="mt-3 grid gap-3">{additionalDates.map(renderDeadline)}</div>
            </details>
          </fieldset>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <RoleButton type="submit" disabled={year === null || validCrqcYear(year) === undefined}>
            Use these inputs
          </RoleButton>
          <RoleButton
            type="button"
            emphasis="quiet"
            disabled={year === null && selected.length === 0}
            onClick={() => {
              setYear(null)
              setSelected([])
            }}
          >
            Clear all
          </RoleButton>
        </div>
      </form>
    </FramePanel>
  )
}
