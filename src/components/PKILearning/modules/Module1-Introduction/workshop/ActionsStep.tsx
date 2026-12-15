// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Workshop step 5: put the six actions of NSA's December 2026 advisory in the advisory's order.
 * The list starts shuffled (a fixed shuffle, the same for every reader); the reader moves items up
 * and down, then checks.
 */
import { useState } from 'react'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LESSON_TEXT } from '../data/lessonText'
import { RoleButton } from '@/components/grammar'

const TEXT = LESSON_TEXT.workshop.actions

/** Positions in the advisory's order (0-based) as first shown to the reader. */
const START_ORDER = [3, 0, 5, 2, 4, 1]

export const ActionsStep = ({ onComplete }: { onComplete: () => void }) => {
  const [order, setOrder] = useState<number[]>(START_ORDER)
  const [checked, setChecked] = useState(false)

  const inPlace = order.filter((item, position) => item === position).length
  const allRight = inPlace === order.length

  const move = (position: number, delta: -1 | 1) => {
    const target = position + delta
    if (target < 0 || target >= order.length) return
    const next = [...order]
    // eslint-disable-next-line security/detect-object-injection -- both indices are bounds-checked above
    ;[next[position], next[target]] = [next[target], next[position]]
    setOrder(next)
    setChecked(false)
  }

  const check = () => {
    setChecked(true)
    if (allRight) onComplete()
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-card p-6 space-y-4">
        <h3 className="type-block-title">{TEXT.title}</h3>
        <p className="text-sm text-muted-foreground">{TEXT.scenario}</p>
        <p className="text-sm font-medium text-foreground">{TEXT.instruction}</p>

        <ol className="space-y-2">
          {order.map((itemIndex, position) => {
            // eslint-disable-next-line security/detect-object-injection -- itemIndex comes from the fixed order list
            const item = TEXT.items[itemIndex]
            const right = itemIndex === position
            return (
              <li
                key={item.id}
                data-testid="action-row"
                data-action={item.id}
                className="p-3 rounded-lg bg-muted/50 border border-border space-y-1"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm text-muted-foreground">{position + 1}.</span>
                  <span className="flex-1 text-sm font-medium text-foreground">{item.label}</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label={`Move "${item.label}" up`}
                    onClick={() => move(position, -1)}
                    disabled={position === 0}
                  >
                    <ArrowUp size={16} />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label={`Move "${item.label}" down`}
                    onClick={() => move(position, 1)}
                    disabled={position === order.length - 1}
                  >
                    <ArrowDown size={16} />
                  </Button>
                </div>
                {checked && right ? (
                  <p className="text-sm text-muted-foreground">{item.why}</p>
                ) : null}
              </li>
            )
          })}
        </ol>

        <RoleButton emphasis="primary" type="button" onClick={check}>
          Check the order
        </RoleButton>
        <p
          role="status"
          data-testid="order-result"
          data-order-right={checked ? (allRight ? 'yes' : 'no') : ''}
          className="text-sm text-foreground"
        >
          {checked
            ? allRight
              ? TEXT.correct
              : TEXT.incorrect.replace('{n}', String(inPlace))
            : null}
        </p>
      </section>

      <p className="text-sm text-muted-foreground">{TEXT.takeaway}</p>
    </div>
  )
}
