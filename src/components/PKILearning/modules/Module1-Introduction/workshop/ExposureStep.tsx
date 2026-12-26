// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Workshop step 1: harvest now, decrypt later as three numbers.
 *
 * The reader sets how long the data must stay secret, how long the migration takes and their own
 * assumption for when a quantum computer able to break today's public-key cryptography exists.
 * Nothing here is a forecast: the third number is the reader's.
 */
import { useEffect, useId, useState } from 'react'
import { LESSON_TEXT } from '../data/lessonText'

const TEXT = LESSON_TEXT.workshop.exposure

const fill = (template: string, values: Record<string, number | string>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) =>
    key in values ? String(values[key as keyof typeof values]) : whole
  )

interface SliderProps {
  label: string
  value: number
  min: number
  max: number
  onChange: (next: number) => void
}

const YearsSlider = ({ label, value, min, max, onChange }: SliderProps) => {
  const id = useId()
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-foreground">{label}</span>
        <span className="font-mono tabular-nums text-foreground">{value} years</span>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full min-h-touch accent-primary"
      />
    </div>
  )
}

/** Years of exposure under the reader's three numbers; zero or less means the migration ends in time. */
export const exposureGap = (secrecy: number, migration: number, arrival: number) =>
  secrecy + migration - arrival

export const ExposureStep = ({ onComplete }: { onComplete: () => void }) => {
  const [secrecy, setSecrecy] = useState(20)
  const [migration, setMigration] = useState(5)
  const [arrival, setArrival] = useState(15)
  const [touched, setTouched] = useState(false)

  useEffect(() => {
    if (touched) onComplete()
  }, [touched, onComplete])

  const change = (set: (n: number) => void) => (n: number) => {
    set(n)
    setTouched(true)
  }

  const gap = exposureGap(secrecy, migration, arrival)
  const exposed = gap > 0
  // No data is exposed for longer than it has to stay secret.
  const exposedYears = Math.min(secrecy, gap)
  const years = `${exposedYears} ${exposedYears === 1 ? 'year' : 'years'}`
  const values = { years, secrecy, migration, arrival }
  const total = Math.max(secrecy + migration, arrival, 1)

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-card p-6 space-y-4">
        <h3 className="type-block-title">{TEXT.title}</h3>
        <p className="text-sm text-muted-foreground">{TEXT.intro}</p>

        <div className="grid gap-4 md:grid-cols-3">
          <YearsSlider
            label={TEXT.labels.secrecy}
            value={secrecy}
            min={1}
            max={50}
            onChange={change(setSecrecy)}
          />
          <YearsSlider
            label={TEXT.labels.migration}
            value={migration}
            min={1}
            max={15}
            onChange={change(setMigration)}
          />
          <YearsSlider
            label={TEXT.labels.arrival}
            value={arrival}
            min={1}
            max={40}
            onChange={change(setArrival)}
          />
        </div>
        <p className="text-xs text-muted-foreground">{TEXT.assumptionNote}</p>

        <div className="space-y-2">
          <div
            data-testid="exposure-legend"
            className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground"
          >
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="inline-block h-3 w-3 rounded-xs bg-primary/60" />
              Migration time ({migration} years)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="inline-block h-3 w-3 rounded-xs bg-secondary/60"
              />
              Data secrecy lifetime ({secrecy} years)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="inline-block h-3 w-3 rounded-xs bg-status-warning/60"
              />
              Assumed quantum arrival ({arrival} years)
            </span>
          </div>
          <div className="space-y-2" aria-hidden="true">
            <div className="flex h-5 w-full overflow-hidden rounded bg-muted">
              <div
                className="h-full bg-primary/60"
                style={{ width: `${(migration / total) * 100}%` }}
              />
              <div
                className="h-full bg-secondary/60"
                style={{ width: `${(secrecy / total) * 100}%` }}
              />
            </div>
            <div className="flex h-5 w-full overflow-hidden rounded bg-muted">
              <div
                className="h-full bg-status-warning/60"
                style={{ width: `${(arrival / total) * 100}%` }}
              />
            </div>
          </div>
        </div>

        <div
          role="status"
          data-testid="exposure-result"
          data-exposed={exposed ? 'yes' : 'no'}
          className={`p-4 rounded-lg border text-sm text-foreground ${
            exposed ? 'border-status-warning bg-status-warning/10' : 'border-border bg-muted/50'
          }`}
        >
          {fill(exposed ? TEXT.exposed : TEXT.notExposed, values)}
        </div>
      </section>

      <p className="text-sm text-muted-foreground">{TEXT.takeaway}</p>
    </div>
  )
}
