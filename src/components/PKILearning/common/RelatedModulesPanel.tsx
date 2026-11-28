// SPDX-License-Identifier: AGPL-3.0-only
/**
 * RelatedModulesPanel — "Related modules" for one module, rendered from
 * `src/data/moduleRelations.ts`.
 *
 * ONE panel, one data source. This is deliberately the same rendering slot
 * WS2-module-graph.md names for its own authored `RelatedModules` component:
 * if WS2 ever ships, its `prerequisiteIds`/`followOnIds` flow through
 * `moduleRelations()`'s `authored` branch and are rendered here INSTEAD of the
 * computed set. A second panel must never appear alongside this one — see the
 * override-seam note in moduleRelations.ts.
 *
 * Nothing renders when the module supplies its own hand-written related block
 * (`origin === 'authored-inline'`) or when there is genuinely nothing to show.
 */
import { CardGrid, type GridCard } from '@/components/grammar'
import { moduleRelations } from '@/data/moduleRelations'
import { PERSONAS } from '@/data/learningPersonas'
import { usePersonaStore } from '@/store/usePersonaStore'

export interface RelatedModulesPanelProps {
  moduleId: string
  /** The panel sits in a closed section that names it: the block keeps its name for a screen reader only. */
  hideTitle?: boolean
}

/** The lesson's related modules as cards, with each card's reason. Empty when the lesson has none. */
export function useRelatedModuleCards(moduleId: string): { origin: string; cards: GridCard[] } {
  const persona = usePersonaStore((state) => state.selectedPersona)
  const learnerPath = persona ? PERSONAS[persona]?.recommendedPath : undefined
  const { origin, entries } = moduleRelations(moduleId, undefined, learnerPath)
  return {
    origin,
    cards: entries.map((entry) => ({
      id: entry.id,
      title: entry.title,
      body: entry.reason ? (
        <span className="type-small text-muted-foreground">{entry.reason}</span>
      ) : undefined,
      action: { label: 'Open', href: `/learn/${entry.id}`, ariaLabel: `Open ${entry.title}` },
    })),
  }
}

export function RelatedModulesPanel({ moduleId, hideTitle }: RelatedModulesPanelProps) {
  const { origin, cards } = useRelatedModuleCards(moduleId)
  if (cards.length === 0) return null
  return (
    <div data-relations-origin={origin}>
      <CardGrid title="Related modules" hideTitle={hideTitle} cards={cards} />
    </div>
  )
}
