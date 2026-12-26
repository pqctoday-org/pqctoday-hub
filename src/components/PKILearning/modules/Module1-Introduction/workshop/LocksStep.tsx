// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Workshop step 2: which of today's algorithms a large quantum computer breaks, which stay, and
 * which are the replacements. The reader places each algorithm in a group and sees why.
 */
import { useEffect, useState } from 'react'
import { LESSON_TEXT } from '../data/lessonText'
import { RoleButton } from '@/components/grammar'

const TEXT = LESSON_TEXT.workshop.locks

type Group = keyof typeof TEXT.groups
const GROUPS = Object.keys(TEXT.groups) as Group[]

export const LocksStep = ({ onComplete }: { onComplete: () => void }) => {
  const [placed, setPlaced] = useState<Record<string, Group>>({})

  const correct = TEXT.items.filter((item) => placed[item.name] === item.group).length
  const allCorrect = correct === TEXT.items.length

  useEffect(() => {
    if (allCorrect) onComplete()
  }, [allCorrect, onComplete])

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-card p-6 space-y-4">
        <h3 className="type-block-title">{TEXT.title}</h3>
        <p className="text-sm text-muted-foreground">{TEXT.intro}</p>

        <ul className="space-y-3">
          {TEXT.items.map((item) => {
            const choice = placed[item.name]
            const right = choice === item.group
            return (
              <li
                key={item.name}
                data-testid={`lock-${item.name}`}
                className="p-3 rounded-lg bg-muted/50 border border-border space-y-2"
              >
                <p className="font-mono font-semibold text-foreground">{item.name}</p>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label={item.name}>
                  {GROUPS.map((group) => (
                    <RoleButton
                      emphasis={choice === group ? 'primary' : 'secondary'}
                      key={group}
                      type="button"
                      aria-pressed={choice === group}
                      onClick={() => setPlaced((prev) => ({ ...prev, [item.name]: group }))}
                      className="text-xs h-auto min-h-touch md:min-h-0 whitespace-normal"
                    >
                      {TEXT.groups[group]}
                    </RoleButton>
                  ))}
                </div>
                {choice ? (
                  <p role="status" className="text-sm text-foreground">
                    <strong>
                      {right ? 'Yes.' : `Not this group: ${TEXT.groups[item.group]}.`}
                    </strong>{' '}
                    {item.why}
                  </p>
                ) : null}
              </li>
            )
          })}
        </ul>

        <p role="status" className="text-sm text-muted-foreground">
          {correct} of {TEXT.items.length} placed in the right group.
        </p>
      </section>

      <p className="text-sm text-muted-foreground">{TEXT.takeaway}</p>
    </div>
  )
}
