// SPDX-License-Identifier: AGPL-3.0-only
import { Expander } from '@/components/grammar'
import { cn } from '@/lib/utils'
import type { EntityProfile } from '@/services/knowledge/knowledgeProfiles'
import { COPY } from './copy'

const MAX_FACTS = 5

export interface EntityProfileCardProps {
  profile: EntityProfile
  className?: string
}

/**
 * Compact, scannable summary card for a sourced entity profile ("At a glance").
 * Folded to one line until opened, so the open answer card still fits the drawer without scrolling
 * (the header budget, UX handoff 8.1 and 8.2). Uses semantic theme tokens only so light and dark
 * modes stay consistent.
 */
export function EntityProfileCard({ profile, className }: EntityProfileCardProps) {
  const visibleFacts = profile.facts
    .filter((fact) => fact.text.trim().length > 0)
    .slice(0, MAX_FACTS)
  const sourceCount = new Set(
    visibleFacts.map((fact) => fact.source_id.trim()).filter((id) => id.length > 0)
  ).size

  return (
    <section aria-label={COPY.profileCardAria(profile.label)} className={cn(className)}>
      <Expander compact title={COPY.profileCardAria(profile.label)}>
        <div className="space-y-2 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="type-card-title text-heading">{profile.label}</h3>
            {profile.time_span?.trim() && (
              <span className="type-small inline-flex shrink-0 items-center rounded-[4px] border border-border bg-muted px-2 py-0.5 font-medium text-muted-foreground">
                {profile.time_span}
              </span>
            )}
          </div>

          {profile.summary.trim() && (
            <p className="text-xs leading-relaxed text-foreground">{profile.summary}</p>
          )}

          {visibleFacts.length > 0 && (
            <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-foreground/90">
              {visibleFacts.map((fact, idx) => (
                <li key={`${fact.source_id}-${idx}`}>{fact.text}</li>
              ))}
            </ul>
          )}

          {sourceCount > 0 && (
            <p className="text-xs text-muted-foreground">{COPY.profileGroundedIn(sourceCount)}</p>
          )}
        </div>
      </Expander>
    </section>
  )
}
