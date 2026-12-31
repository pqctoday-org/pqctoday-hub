// SPDX-License-Identifier: AGPL-3.0-only
import { tierGroups } from '../Compliance/views/forYouSelection'
import { useMemo } from 'react'
import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { BlockFrame, roleButtonClass } from '@/components/grammar'
import { useApplicabilityWithPaths } from '../../hooks/useApplicabilityWithPaths'
import {
  TIER_META,
  TIER_ORDER,
  type ApplicabilityResult,
  type ApplicabilityTier,
  type UserProfile,
} from '../../utils/applicabilityEngine'
import { seeAllLink, type SeeAllLink } from '../../utils/applicabilityLens'
import { ProfileEditor } from './parts/ProfileEditor'
import { ProfileSummary } from './parts/ProfileSummary'
import { TIER_STYLES } from './parts/tierStyles'
import { FrameworkList, LibraryList, ThreatList, TimelineList } from './parts/ApplicabilityList'
import { DerivedStandardsTable } from './parts/DerivedStandardsTable'
import type { DerivedResult } from '../../utils/trustPathTraversal'
import type { LibraryItem } from '../../data/libraryData'
import type { ThreatData } from '../../data/threatsData'
import type { TimelineEvent } from '../../types/timeline'
import { bindingDataPresent, type ComplianceFramework } from '../../data/complianceData'
import {
  BINDING_GROUPS,
  BINDING_GROUP_META,
  splitByBinding,
  type BindingGroup,
} from '../../utils/bindingSplit'

type Variant = 'tab' | 'report-section' | 'summary-card'

interface ApplicabilityPanelProps {
  variant?: Variant
  /** Override the ambient profile — used for `/compliance?country=X&industry=Y` deep-links. */
  profileOverride?: Partial<UserProfile>
  /** Show the inline profile editor even when profile is non-empty. */
  alwaysShowProfileEditor?: boolean
  /** When provided, items open an inline detail pane instead of navigating away. */
  onSelectLibrary?: (item: LibraryItem) => void
  onSelectThreat?: (item: ThreatData) => void
  onSelectTimeline?: (item: TimelineEvent) => void
  onSelectFramework?: (item: ComplianceFramework) => void
}

/**
 * Renders applicability results for the active user profile across all four
 * content domains. Used by:
 *  - /compliance "For You" tab (variant='tab')
 *  - assessment report (variant='report-section')
 *  - command center summary card (variant='summary-card')
 */
export function ApplicabilityPanel({
  variant = 'tab',
  profileOverride,
  alwaysShowProfileEditor = false,
  onSelectLibrary,
  onSelectThreat,
  onSelectTimeline,
  onSelectFramework,
}: ApplicabilityPanelProps) {
  const {
    profile,
    isEmpty,
    frameworks,
    library,
    threats,
    timeline,
    droppedCounts,
    lens,
    derivedFrameworks,
    derivedOmitted,
  } = useApplicabilityWithPaths(profileOverride)

  const isCompact = variant !== 'tab'

  if (isEmpty) {
    return (
      <ProfileEditor
        profile={profile}
        message="Set your industry and country to see what applies to you."
      />
    )
  }

  // Build the per-section render data, then emit only the sections the lens lists,
  // in lens order. This is how an executive sees mandates first while an architect
  // sees protocols first.
  const sectionRenderers: Record<string, () => React.ReactNode> = {
    frameworks: () => (
      <Section
        key="frameworks"
        title="Compliance Frameworks"
        results={frameworks}
        dropped={droppedCounts.frameworks}
        seeAll={seeAllLink('frameworks', profile)}
        list={(props) => (
          <FrameworkList {...props} compact={isCompact} onSelect={onSelectFramework} />
        )}
        // The Report does not call a framework "Mandatory" just because a body in
        // your country issues it: once frameworks have been reviewed, the displayed
        // frameworks are grouped as Binding, Guidance and drafts, or Not yet classified.
        bindingGroups={
          variant === 'report-section' && bindingDataPresent()
            ? (items) => {
                const split = splitByBinding(items)
                return BINDING_GROUPS.map((id) => ({ id, items: split[id] }))
              }
            : undefined
        }
      />
    ),
    threats: () => (
      <Section
        key="threats"
        title="Attack scenarios"
        results={threats}
        dropped={droppedCounts.threats}
        seeAll={seeAllLink('threats', profile)}
        list={(props) => <ThreatList {...props} onSelect={onSelectThreat} />}
      />
    ),
    library: () => (
      <Section
        key="library"
        title="Library — Standards & Specifications"
        results={library}
        dropped={droppedCounts.library}
        seeAll={seeAllLink('library', profile)}
        list={(props) => <LibraryList {...props} onSelect={onSelectLibrary} />}
      />
    ),
    timeline: () => (
      <Section
        key="timeline"
        title="Timeline Milestones"
        results={timeline}
        dropped={droppedCounts.timeline}
        seeAll={seeAllLink('timeline', profile)}
        list={(props) => <TimelineList {...props} onSelect={onSelectTimeline} />}
      />
    ),
  }

  // Compact variants (report/summary card) only show frameworks — full panel uses lens order.
  const sectionsToRender = variant === 'tab' ? lens.sections : (['frameworks'] as const)

  return (
    <div className="space-y-4">
      <ProfileSummary profile={profile} editable={alwaysShowProfileEditor || variant === 'tab'} />
      {variant === 'tab' && lens.framing && (
        <p className="type-small text-muted-foreground italic">{lens.framing}</p>
      )}
      {sectionsToRender.map((id) =>
        // eslint-disable-next-line security/detect-object-injection
        sectionRenderers[id] ? sectionRenderers[id]() : null
      )}
      {variant === 'tab' && derivedFrameworks.length > 0 && (
        <DerivedSection results={derivedFrameworks} omitted={derivedOmitted} />
      )}
    </div>
  )
}

// ── Subcomponents ────────────────────────────────────────────────────────

/** What a section hands its list: the block title, a line that says what it holds, a marker. */
interface ListHandOver<T> {
  results: ApplicabilityResult<T>[]
  title: string
  description?: string
  dataAttrs?: Record<`data-${string}`, string>
}

interface SectionProps<T> {
  title: string
  results: ApplicabilityResult<T>[]
  /** Per-tier counts of items hidden by the persona lens cap — surfaced as "+N more" hints. */
  dropped?: Record<ApplicabilityTier, number>
  /** Where the full list lives; shown only when the lens hides something from this section. */
  seeAll?: SeeAllLink
  /** The kind's record list (block 1). */
  list: (props: ListHandOver<T>) => React.ReactNode
  /** Replaces applicability tiers with reviewed binding groups (Report, frameworks only). */
  bindingGroups?: (
    items: ApplicabilityResult<T>[]
  ) => Array<{ id: BindingGroup; items: ApplicabilityResult<T>[] }>
}

/** A domain's section: one block, with a record list (block 1) for each tier or binding group. */
function Section<T>({ title, results, dropped, seeAll, list, bindingGroups }: SectionProps<T>) {
  const grouped = useMemo(() => tierGroups(results), [results])
  const reviewedGroups = bindingGroups?.(results).filter((g) => g.items.length > 0)
  const total = results.length
  const totalDropped = dropped ? TIER_ORDER.reduce((sum, t) => sum + (dropped[t] ?? 0), 0) : 0

  return (
    <BlockFrame
      title={title}
      description={`${total} shown${totalDropped > 0 ? ` (+${totalDropped} hidden by persona lens)` : ''}`}
      status={total === 0 && totalDropped === 0 ? 'empty' : 'ready'}
      emptyThing="items"
      emptyReason="does-not-apply"
    >
      {total === 0 && totalDropped > 0 && (
        <p className="type-small text-muted-foreground">Nothing is shown here for your role.</p>
      )}
      {reviewedGroups
        ? reviewedGroups.map((g) => {
            const meta = BINDING_GROUP_META[g.id]
            return (
              <div key={g.id}>
                {list({
                  results: g.items,
                  title: `${meta.label} (${g.items.length})`,
                  description: meta.description,
                  dataAttrs: { 'data-testid': `binding-group-${g.id}` },
                })}
              </div>
            )
          })
        : TIER_ORDER.map((tier) => {
            const items = grouped[tier]
            if (items.length === 0) return null
            const styles = TIER_STYLES[tier]
            // eslint-disable-next-line security/detect-object-injection
            const droppedHere = dropped?.[tier] ?? 0
            return (
              <div key={tier}>
                {list({
                  results: items,
                  title: `${styles.label} (${items.length})`,
                  description: `${droppedHere > 0 ? `+${droppedHere} more — ` : ''}${TIER_META[tier].description}`,
                })}
              </div>
            )
          })}

      {seeAll && totalDropped > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-x-3 type-small text-muted-foreground">
          <span>{totalDropped} more not shown here.</span>
          <Link to={seeAll.href} className={roleButtonClass('quiet')}>
            {seeAll.label}
            <ArrowRight size={12} aria-hidden="true" />
          </Link>
        </div>
      )}
    </BlockFrame>
  )
}

// ── Derived section ──────────────────────────────────────────────────────────

function DerivedSection({ results, omitted }: { results: DerivedResult[]; omitted: number }) {
  return (
    <DerivedStandardsTable
      title="Related via IR 8477"
      description={`${results.length} standard${results.length !== 1 ? 's' : ''} shown${omitted > 0 ? ` (+${omitted} hidden by persona lens)` : ''} — trust path derivations`}
      results={results}
    />
  )
}

// Re-export for legacy consumers — these now live in ./parts/
export { TierBadge } from './parts/items'
export { TIER_STYLES } from './parts/tierStyles'
