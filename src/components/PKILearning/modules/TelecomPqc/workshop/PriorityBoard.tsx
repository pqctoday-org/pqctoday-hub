// SPDX-License-Identifier: AGPL-3.0-only
import { useState, type FC } from 'react'
import { ChoiceChips, Expander } from '@/components/grammar'
import {
  BOARD_CLOSING,
  BOARD_INTRO,
  BOARD_SYSTEMS,
  CRITERIA,
  type Placement,
} from '../data/priorityBoard'
import { StepDone } from './StepDone'

const PLACEMENTS: { value: Placement; label: string }[] = [
  { value: 'now', label: 'Start now' },
  { value: 'plan', label: 'Plan and prepare' },
  { value: 'wait', label: 'Wait for a blocker, protect meanwhile' },
]

export const PriorityBoard: FC = () => {
  const [placed, setPlaced] = useState<ReadonlyMap<string, Placement>>(new Map())
  const done = placed.size === BOARD_SYSTEMS.length
  return (
    <div className="space-y-6">
      <p className="type-body text-foreground/90">{BOARD_INTRO}</p>
      <Expander title="The six criteria">
        <dl className="mt-2 space-y-2 type-body">
          {CRITERIA.map((c) => (
            <div key={c.id}>
              <dt className="font-semibold">{c.label}</dt>
              <dd className="text-muted-foreground">{c.question}</dd>
            </div>
          ))}
        </dl>
      </Expander>

      <div className="space-y-4">
        {BOARD_SYSTEMS.map((s) => {
          const placement = placed.get(s.id)
          const feedback = PLACEMENTS.find((p) => p.value === placement)
          return (
            <article key={s.id} className="space-y-3 rounded-xl border border-border bg-card p-5">
              <h3 className="type-block-title">{s.name}</h3>
              <p className="type-body text-foreground/90">{s.what}</p>
              <ul className="space-y-1 type-small text-muted-foreground">
                {CRITERIA.flatMap((c) => {
                  const note = s.criteriaNotes[c.id]
                  return note
                    ? [
                        <li key={c.id}>
                          <strong className="text-foreground">{c.label}: </strong>
                          {note}
                        </li>,
                      ]
                    : []
                })}
                <li>
                  <strong className="text-foreground">Blocker: </strong>
                  {s.blocker}
                </li>
              </ul>
              <ChoiceChips
                label={`Where to place: ${s.name}`}
                options={PLACEMENTS}
                value={placement ?? ''}
                onChange={(v) => {
                  const next = PLACEMENTS.find((p) => p.value === v)
                  if (next) setPlaced((prev) => new Map(prev).set(s.id, next.value))
                }}
              />
              {feedback && (
                <p
                  className="rounded-lg border border-border bg-muted/40 p-3 type-body text-foreground/90"
                  role="status"
                >
                  {s.feedback[feedback.value]}
                </p>
              )}
            </article>
          )
        })}
      </div>

      {placed.size > 0 && (
        <section className="space-y-3" aria-label="Your board">
          <h3 className="type-block-title">Your board</h3>
          <div className="grid gap-3 md:grid-cols-3">
            {PLACEMENTS.map((p) => (
              <div key={p.value} className="rounded-lg border border-border p-4">
                <h4 className="type-eyebrow text-primary">{p.label}</h4>
                <ul className="mt-2 list-disc space-y-1 pl-4 type-small">
                  {BOARD_SYSTEMS.filter((s) => placed.get(s.id) === p.value).map((s) => (
                    <li key={s.id}>{s.name}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          {done && <p className="type-body text-foreground/90">{BOARD_CLOSING}</p>}
        </section>
      )}
      <StepDone
        stepId="priority-board"
        stepIndex={2}
        ready={done}
        remaining={`${placed.size} of ${BOARD_SYSTEMS.length} systems placed.`}
      />
    </div>
  )
}
