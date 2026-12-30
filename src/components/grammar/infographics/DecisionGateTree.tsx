// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Shared decision-gate tree primitive for multi-gate rule evaluation (e.g. 4-question legal
 * bindingness, OS fips=1 compatibility gates, CMVP/CC change-impact routing).
 * Selecting a scenario highlights its path through each gate to its verdict; includes "Show as table".
 */
import * as React from 'react'
import { ArrowDown, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { BlockFrame } from '../BlockFrame'
import { PlainTable, TableToggle, type BlockBase } from '../blocks'
import { TONE_CLASS } from '../Chip'
import { ChoiceChips } from '../ChoiceChips'
import type { ChipTone } from '../chipRegistry'

export interface DecisionGate {
  id: string
  number: number
  question: string
}

export interface DecisionGateAnswer {
  gateId: string
  answer: string
  tone?: ChipTone
}

export interface DecisionScenario {
  id: string
  label: string
  answers: readonly DecisionGateAnswer[]
  verdict: string
  verdictTone: ChipTone
  explanation: string
}

export interface DecisionGateTreeProps extends BlockBase {
  gates: readonly DecisionGate[]
  scenarios: readonly DecisionScenario[]
  defaultScenarioId?: string
  scenarioLabel?: string
  source?: string
  note?: React.ReactNode
}

export function DecisionGateTree({
  gates,
  scenarios,
  defaultScenarioId,
  scenarioLabel = 'Trace an example',
  source,
  note,
  ...frame
}: DecisionGateTreeProps) {
  const scenarioLabelId = React.useId()
  const [asTable, setAsTable] = React.useState(false)
  const [scenarioId, setScenarioId] = React.useState(defaultScenarioId ?? scenarios[0]?.id ?? '')

  const activeScenario = scenarios.find((s) => s.id === scenarioId) ?? scenarios[0]
  const answerByGate = React.useMemo(
    () => new Map((activeScenario?.answers ?? []).map((a) => [a.gateId, a])),
    [activeScenario]
  )

  const tableColumns = ['Scenario', ...gates.map((g) => `${g.number}. ${g.question}`), 'Outcome']
  const tableRows = scenarios.map((sc) => {
    const map = new Map(sc.answers.map((a) => [a.gateId, a.answer]))
    return [sc.label, ...gates.map((g) => map.get(g.id) ?? '—'), sc.verdict]
  })

  return (
    <BlockFrame
      {...frame}
      aside={
        <div className="flex flex-wrap items-center gap-2">
          {frame.aside}
          <TableToggle on={asTable} onToggle={() => setAsTable((v) => !v)} />
        </div>
      }
      status={frame.status ?? (scenarios.length === 0 ? 'empty' : 'ready')}
      emptyThing={frame.emptyThing ?? 'decision scenarios'}
    >
      <div className="flex flex-col gap-3" data-infographic="decision-gate-tree">
        {!asTable && scenarios.length > 1 && (
          <div className="flex flex-col gap-1.5">
            <span id={scenarioLabelId} className="type-eyebrow text-muted-foreground">
              {scenarioLabel}
            </span>
            <ChoiceChips
              labelledBy={scenarioLabelId}
              value={activeScenario?.id ?? ''}
              onChange={setScenarioId}
              options={scenarios.map((s) => ({ value: s.id, label: s.label }))}
            />
          </div>
        )}

        {asTable ? (
          <PlainTable columns={tableColumns} rows={tableRows} />
        ) : activeScenario ? (
          <div className="space-y-3 rounded-[6px] border border-border bg-muted/20 p-4">
            <ol
              className="flex flex-col gap-2 lg:flex-row lg:items-stretch"
              aria-label={`Decision path for ${activeScenario.label}`}
            >
              {gates.map((gate, i) => {
                const ans = answerByGate.get(gate.id)
                const hasNext = i < gates.length - 1
                return (
                  <li
                    key={gate.id}
                    className="flex flex-1 flex-col gap-2 lg:flex-row lg:items-stretch"
                  >
                    <div className="flex flex-1 flex-col justify-between gap-2 rounded-[6px] border border-border bg-card p-3">
                      <div>
                        <div className="type-eyebrow text-muted-foreground">Gate {gate.number}</div>
                        <div className="mt-0.5 type-small font-semibold text-foreground">
                          {gate.question}
                        </div>
                      </div>
                      <span
                        className={cn(
                          'inline-block self-start rounded-[4px] border px-2 py-0.5 type-chip',
                          ans?.tone
                            ? TONE_CLASS[ans.tone]
                            : 'border-border bg-muted text-foreground'
                        )}
                      >
                        {ans?.answer ?? '—'}
                      </span>
                    </div>
                    {hasNext && (
                      <span
                        aria-hidden="true"
                        className="flex shrink-0 items-center justify-center text-muted-foreground"
                      >
                        <ArrowDown size={14} className="lg:hidden" />
                        <ArrowRight size={16} className="hidden lg:block" />
                      </span>
                    )}
                  </li>
                )
              })}
            </ol>

            {/* Terminal verdict callout card */}
            <div
              role="status"
              className="flex flex-col gap-2 rounded-[6px] border border-border border-l-[3px] border-l-primary bg-card px-3.5 py-2.5 sm:flex-row sm:items-center sm:gap-3"
            >
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <span className="type-eyebrow shrink-0 text-muted-foreground">Outcome</span>
                <span
                  className={cn(
                    'inline-flex shrink-0 items-center rounded-[4px] border px-2.5 py-0.5 type-chip',
                    TONE_CLASS[activeScenario.verdictTone]
                  )}
                >
                  {activeScenario.verdict}
                </span>
              </div>
              <p className="type-small text-muted-foreground">{activeScenario.explanation}</p>
            </div>
          </div>
        ) : null}

        {note && <p className="type-small text-muted-foreground">{note}</p>}
        {source && <p className="type-small text-muted-foreground">Source: {source}</p>}
      </div>
    </BlockFrame>
  )
}
