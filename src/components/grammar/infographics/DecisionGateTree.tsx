// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Shared decision-gate tree primitive for multi-gate rule evaluation (e.g. 4-question legal
 * bindingness, OS fips=1 compatibility gates, CMVP/CC change-impact routing).
 * Selecting a scenario highlights its path through each gate to its verdict; includes "Show as table".
 */
import * as React from 'react'
import { ArrowRight } from 'lucide-react'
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
          <ChoiceChips
            label={scenarioLabel}
            value={activeScenario?.id ?? ''}
            onChange={setScenarioId}
            options={scenarios.map((s) => ({ value: s.id, label: s.label }))}
          />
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
                return (
                  <React.Fragment key={gate.id}>
                    <li className="flex-1 rounded-[6px] border border-border bg-card p-3 flex flex-col justify-between gap-2">
                      <div>
                        <div className="type-eyebrow text-muted-foreground">Gate {gate.number}</div>
                        <div className="mt-0.5 text-xs font-semibold text-foreground">
                          {gate.question}
                        </div>
                      </div>
                      <span
                        className={cn(
                          'inline-block self-start rounded border px-2 py-0.5 text-xs font-bold',
                          ans?.tone
                            ? TONE_CLASS[ans.tone]
                            : 'border-border bg-muted text-foreground'
                        )}
                      >
                        {ans?.answer ?? '—'}
                      </span>
                    </li>
                    {i < gates.length - 1 && (
                      <li
                        aria-hidden="true"
                        className="hidden lg:flex items-center text-muted-foreground shrink-0"
                      >
                        <ArrowRight size={16} />
                      </li>
                    )}
                  </React.Fragment>
                )
              })}
            </ol>

            {/* Terminal verdict */}
            <div
              role="status"
              className="flex flex-col gap-1.5 border-t border-border pt-3 sm:flex-row sm:items-baseline sm:gap-3"
            >
              <span
                className={cn(
                  'inline-flex shrink-0 items-center rounded border px-2.5 py-0.5 text-xs font-bold',
                  TONE_CLASS[activeScenario.verdictTone]
                )}
              >
                {activeScenario.verdict}
              </span>
              <p className="type-small text-muted-foreground">{activeScenario.explanation}</p>
            </div>
          </div>
        ) : null}

        {note && <p className="type-small text-muted-foreground">{note}</p>}
        {source && <p className="text-[11px] text-muted-foreground">Source: {source}</p>}
      </div>
    </BlockFrame>
  )
}
