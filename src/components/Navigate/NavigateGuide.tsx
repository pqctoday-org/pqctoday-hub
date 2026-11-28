// SPDX-License-Identifier: AGPL-3.0-only
import { ArrowUpRight, BookOpen, List, Route, X } from 'lucide-react'
import { Link } from 'react-router'
import { RoleButton, verbLabel } from '@/components/grammar'
import type { PersonaId } from '@/data/learningPersonas'
import { pageRelationsFor } from '@/data/pageRelations'
import { nextStepFor } from '@/data/nextSteps'

import { NAVIGATE_ROLE_START } from './navigateRoleStart'

/**
 * The page's authored next step and related pages. The full-bleed canvas leaves no room for
 * the footer every other page shows them in, so the guide carries them.
 */
export function NavigateRelatedPages({ persona }: { persona: PersonaId | null }) {
  const next = nextStepFor('/navigate', persona)
  const related = pageRelationsFor('/navigate').filter((r) => r.to !== next?.to)
  if (!next && related.length === 0) return null
  return (
    <nav aria-label="Related pages" className="space-y-1 border-t border-border pt-2 text-xs">
      {next && (
        <Link
          to={next.to}
          className="inline-flex items-center gap-1 font-medium text-primary-legible underline underline-offset-2"
          title={next.why}
        >
          {next.label} <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
        </Link>
      )}
      {related.length > 0 && (
        <p className="text-muted-foreground">
          Related:{' '}
          {related.map((r, i) => (
            <span key={r.to}>
              {i > 0 && ' · '}
              <Link
                to={r.to}
                className="text-primary-legible underline underline-offset-2"
                title={r.reason}
              >
                {r.title}
              </Link>
            </span>
          ))}
        </p>
      )}
    </nav>
  )
}

interface NavigateGuideProps {
  persona: PersonaId | null
  onTour: () => void
  onList: () => void
  onDismiss: () => void
}

export function NavigateGuide({ persona, onTour, onList, onDismiss }: NavigateGuideProps) {
  return (
    <section
      // Narrow on a tablet or desktop: the graph is centred in the canvas, so a
      // 288 px card stays in the empty left margin and does not cover the
      // category labels (a wide card hid the "Trusted source" label).
      className="glass-panel absolute left-3 right-3 top-3 z-10 max-w-xl space-y-2 p-3 sm:left-4 sm:right-auto sm:top-4 sm:w-72"
      aria-labelledby="navigate-guide-title"
      data-testid="navigate-guide"
    >
      <div className="flex items-center gap-2">
        <BookOpen className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <h2 id="navigate-guide-title" className="text-sm font-semibold text-foreground">
          Explore how the hub connects
        </h2>
        <RoleButton emphasis="quiet" dense className="ml-auto shrink-0" onClick={onDismiss}>
          <X className="h-4 w-4" aria-hidden="true" />
          {verbLabel('close')}
        </RoleButton>
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Each node is a hub record; each line is a declared relationship in the dataset. Darker nodes
        have more recorded connections in this graph—they are not more important, trustworthy, or
        mature. The density control shows the most-connected records per category, so hidden nodes
        are not missing evidence.
      </p>
      {persona && NAVIGATE_ROLE_START[persona] && (
        <p
          className="text-xs leading-relaxed text-foreground"
          data-testid="navigate-guide-role-start"
        >
          {NAVIGATE_ROLE_START[persona]}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <RoleButton emphasis="primary" dense className="gap-1.5" onClick={onTour}>
          <Route className="h-3.5 w-3.5" aria-hidden="true" />
          Start guided tour
        </RoleButton>
        <RoleButton dense className="gap-1.5" onClick={onList}>
          <List className="h-3.5 w-3.5" aria-hidden="true" />
          Open accessible list
        </RoleButton>
      </div>
      <NavigateRelatedPages persona={persona} />
    </section>
  )
}
