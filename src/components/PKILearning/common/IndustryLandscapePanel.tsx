// SPDX-License-Identifier: AGPL-3.0-only
/**
 * IndustryLandscapePanel — "In the Industry Landscape" for one module.
 *
 * The landscape → Learn mapping was one-way until 2026-09-17 (audit L2): a
 * landscape industry linked to its module, nothing linked back. This renders
 * the reverse edge from the same CSV column, so a reader who arrived at
 * healthcare-pqc can jump to the Healthcare use cases, their mechanisms and
 * their standards. Nothing renders for a module no landscape row names.
 * Round 9, wave 1.6 (2026-09-19): rows also reach the module that teaches
 * their target protocol or mechanism (landscapeProtocolModules), listed after
 * the sector rows and marked "By protocol".
 */
import { CardGrid, type GridCard } from '@/components/grammar'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { landscapeIndustriesForModule } from '@/components/Algorithms/landscapeLearnLinks'

/** The industries whose use cases point at the module, as cards. */
export function industryLandscapeCards(moduleId: string): GridCard[] {
  const { useCases } = loadIndustryLandscape()
  return landscapeIndustriesForModule(moduleId, useCases).map((e) => ({
    id: e.industry,
    title: e.industry,
    body: (
      <span className="type-small text-muted-foreground">
        {e.edge === 'protocol' ? 'By protocol · ' : ''}
        {e.useCaseLabels.slice(0, 3).join(' · ')}
        {e.useCaseLabels.length > 3 ? ` · +${e.useCaseLabels.length - 3} more` : ''}
      </span>
    ),
    action: { label: 'Open', href: e.href, ariaLabel: `Open ${e.industry}` },
  }))
}

export function IndustryLandscapePanel({
  moduleId,
  hideTitle,
}: {
  moduleId: string
  /** The panel sits in a closed section that names it. */
  hideTitle?: boolean
}) {
  const cards = industryLandscapeCards(moduleId)
  if (cards.length === 0) return null
  return (
    <div data-testid="industry-landscape-panel">
      <CardGrid title="In the Industry Landscape" hideTitle={hideTitle} cards={cards} />
    </div>
  )
}
