// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState } from 'react'
import { ListChecks, CheckCircle2, XCircle } from 'lucide-react'
import {
  CLAIM_SORTER_ITEMS,
  CLAIM_SORTER_SCOPES,
  type ClaimSorterScope,
} from '../data/claimSorterData'
import type { ClaimMaturity } from '../data/sourceClaims'
import { ClaimLine } from '../components/ClaimLine'
import { RoleButton } from '@/components/grammar'

interface AnswerState {
  maturity?: ClaimMaturity
  scope?: ClaimSorterScope
  revealed?: boolean
}

export const ClaimSorter: React.FC = () => {
  const [answers, setAnswers] = useState<ReadonlyMap<string, AnswerState>>(() => new Map())

  const updateAnswer = (id: string, patch: Partial<AnswerState>) => {
    setAnswers((prev) => {
      const next = new Map(prev)
      const cur = next.get(id) ?? {}
      next.set(id, { ...cur, ...patch })
      return next
    })
  }

  const revealedCount = [...answers.values()].filter((a) => a.revealed).length
  const correctCount = CLAIM_SORTER_ITEMS.filter((item) => {
    const a = answers.get(item.id)
    return (
      a?.revealed && a.maturity === item.expectedMaturity && a.scope === item.expectedTargetScope
    )
  }).length

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <ListChecks size={20} className="text-primary" />
            </div>
            <div>
              <h3 className="type-block-title">
                Step 4: Claim &amp; Rubric Sorter ({CLAIM_SORTER_ITEMS.length} Statements)
              </h3>
              <p className="text-sm text-muted-foreground">
                Classify each statement by evidence maturity (<code>demonstrated</code>,{' '}
                <code>reported</code>, or <code>hypothesized</code>) and target scope:{' '}
                <code>full</code> (a complete production target), <code>reduced</code>{' '}
                (round-reduced, sparse-secret or test-range variants), <code>conceptual</code> (an
                asymptotic result with no practical attack at standard parameters), or{' '}
                <code>synthesis</code> (an analyst view built from several claims). Then check your
                classification against the primary source and Capability Rubric.
              </p>
            </div>
          </div>
          <div className="text-xs px-3 py-1.5 rounded-lg bg-muted/60 border border-border font-medium text-foreground">
            Checked: {revealedCount} / {CLAIM_SORTER_ITEMS.length} &middot; Exact matches:{' '}
            {correctCount}
          </div>
        </div>

        <div className="space-y-4">
          {CLAIM_SORTER_ITEMS.map((item, idx) => {
            const ans = answers.get(item.id) ?? {}
            const isCorrect =
              ans.maturity === item.expectedMaturity && ans.scope === item.expectedTargetScope
            return (
              <div
                key={item.id}
                className="p-4 rounded-lg bg-muted/50 border border-border space-y-3"
              >
                <p className="text-sm font-medium text-foreground">
                  {idx + 1}. {item.statement}
                </p>

                <div className="flex flex-wrap items-center gap-4">
                  <div className="space-y-1">
                    <span className="type-small text-muted-foreground block">
                      Maturity classification
                    </span>
                    <div
                      className="flex flex-wrap gap-1.5"
                      role="group"
                      aria-label={`Maturity ${idx + 1}`}
                    >
                      {(['demonstrated', 'reported', 'hypothesised'] as const).map((m) => {
                        const isSelected = ans.maturity === m
                        return (
                          <RoleButton
                            emphasis={isSelected ? 'primary' : 'secondary'}
                            key={m}
                            type="button"
                            dense
                            onClick={() => updateAnswer(item.id, { maturity: m, revealed: false })}
                            className="text-xs"
                            aria-pressed={isSelected}
                          >
                            {m}
                          </RoleButton>
                        )
                      })}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="type-small text-muted-foreground block">Target scope</span>
                    <div
                      className="flex flex-wrap gap-1.5"
                      role="group"
                      aria-label={`Target scope ${idx + 1}`}
                    >
                      {CLAIM_SORTER_SCOPES.map((sc) => {
                        const isSelected = ans.scope === sc
                        return (
                          <RoleButton
                            emphasis={isSelected ? 'primary' : 'secondary'}
                            key={sc}
                            type="button"
                            dense
                            onClick={() => updateAnswer(item.id, { scope: sc, revealed: false })}
                            className="text-xs"
                            aria-pressed={isSelected}
                          >
                            {sc}
                          </RoleButton>
                        )
                      })}
                    </div>
                  </div>

                  <div className="self-end">
                    <RoleButton
                      emphasis="secondary"
                      type="button"
                      dense
                      disabled={!ans.maturity || !ans.scope}
                      onClick={() => updateAnswer(item.id, { revealed: true })}
                      className="text-xs"
                    >
                      Check &amp; Reveal Source
                    </RoleButton>
                  </div>
                </div>

                {ans.revealed ? (
                  <div className="space-y-3 pt-2 border-t border-border/60">
                    <div
                      className={`p-3 rounded border text-xs flex items-start gap-2 ${
                        isCorrect
                          ? 'bg-status-success/10 border-status-success/30 text-foreground'
                          : 'bg-status-warning/10 border-status-warning/30 text-foreground'
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 size={15} className="text-status-success shrink-0 mt-0.5" />
                      ) : (
                        <XCircle size={15} className="text-status-warning shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className="font-semibold">
                          Expected: {item.expectedMaturity} &middot; {item.expectedTargetScope}{' '}
                          target
                        </p>
                        <p className="text-muted-foreground mt-0.5">{item.rationale}</p>
                      </div>
                    </div>
                    <ClaimLine id={item.claimId} />
                  </div>
                ) : null}
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
