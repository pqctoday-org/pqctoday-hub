// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Workshop step 4: which published dates apply to which kind of organization. The reader picks a
 * description and sees the dates, who they bind and the document they come from.
 */
import { useState } from 'react'
import { Link } from 'react-router'
import { LESSON_TEXT } from '../data/lessonText'
import { RoleButton } from '@/components/grammar'

const TEXT = LESSON_TEXT.workshop.clock
const NONE = 'none'

export const ClockStep = ({ onComplete }: { onComplete: () => void }) => {
  const [picked, setPicked] = useState<string | null>(null)
  const profile = TEXT.profiles.find((p) => p.id === picked)

  const pick = (id: string) => {
    setPicked(id)
    onComplete()
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-card p-6 space-y-4">
        <h3 className="type-block-title">{TEXT.title}</h3>
        <p className="text-sm text-muted-foreground">{TEXT.intro}</p>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label={TEXT.title}>
          {[
            ...TEXT.profiles.map((p) => ({ id: p.id, label: p.label })),
            { id: NONE, label: 'None of these' },
          ].map((option) => (
            <RoleButton
              emphasis={picked === option.id ? 'primary' : 'secondary'}
              key={option.id}
              type="button"
              aria-pressed={picked === option.id}
              onClick={() => pick(option.id)}
              className="text-xs h-auto min-h-touch md:min-h-0 whitespace-normal text-left"
            >
              {option.label}
            </RoleButton>
          ))}
        </div>

        <div role="status" data-testid="clock-result" data-clock={picked ?? ''}>
          {profile ? (
            <div className="p-4 rounded-lg bg-muted/50 border border-border space-y-2">
              <ul className="space-y-1 text-sm text-foreground">
                {profile.dates.map((date) => (
                  <li key={date}>{date}</li>
                ))}
              </ul>
              <p className="text-sm text-muted-foreground">{profile.scope}</p>
              <p className="text-xs text-muted-foreground">Source: {profile.source}</p>
            </div>
          ) : picked === NONE ? (
            <p className="p-4 rounded-lg bg-muted/50 border border-border text-sm text-foreground">
              {TEXT.none}
            </p>
          ) : null}
        </div>
      </section>

      <p className="text-sm text-muted-foreground">
        {TEXT.takeaway}{' '}
        <Link to="/timeline" className="text-primary hover:underline">
          Open the full timeline
        </Link>
      </p>
    </div>
  )
}
