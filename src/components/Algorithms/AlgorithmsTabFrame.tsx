// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The one list shape of the Algorithms page. Every tab fills the same slots (decision 116): the page
 * gives the header, the notice band and the tab bar once (`shell`); a tab gives its filter row,
 * tiles, facet column, main block, closed sections and viewer. Inside the simulation a tab has no
 * shell and shows only its own slots.
 */
import type { ReactNode } from 'react'
import {
  FilterRow,
  LensBar,
  ListPage,
  type FacetOption,
  type FilterRowProps,
  type ListPageProps,
} from '@/components/grammar'

/** What the page gives every tab: the header, the notice band and the tab bar. */
export interface AlgorithmsShell {
  header: ReactNode
  notice: ReactNode
  learningFrame?: ReactNode
  nextAction?: ReactNode
  tabs: ReactNode
  className?: string
}

export type AlgorithmsTabFrameProps = {
  shell?: AlgorithmsShell
  /** A tab's own deep-link note (a link to a protocol that is gone), after the page's notice band. */
  tabNotice?: ReactNode
  /**
   * The tab's section anchor (`section-algorithm-<tab>`), put on the main block. Transition Guide
   * and Detailed Comparison carry theirs on their own tables; the other tabs name theirs here.
   */
  mainTarget?: string
  /** The plain sentences that open the tab's main block: what its table shows and how to read it. */
  intro?: ReactNode
} & Omit<ListPageProps, 'header' | 'notice' | 'tabs' | 'className'>

export function AlgorithmsTabFrame({
  shell,
  tabNotice,
  mainTarget,
  intro,
  main,
  ...slots
}: AlgorithmsTabFrameProps) {
  return (
    <ListPage
      stickyFacets
      inlinePreviewToggle
      skipToMain="Skip to the list"
      header={shell?.header ?? null}
      notice={
        shell?.notice || tabNotice ? (
          <>
            {shell?.notice}
            {tabNotice}
          </>
        ) : undefined
      }
      learningFrame={shell?.learningFrame}
      tabs={shell?.tabs}
      nextAction={shell?.nextAction}
      className={shell?.className}
      main={
        <>
          {shell && intro}
          {mainTarget ? (
            // The same column the shape gives the main block, so the anchor changes no spacing.
            <div data-workshop-target={mainTarget} className="flex min-w-0 flex-col gap-2">
              {main}
            </div>
          ) : (
            main
          )}
        </>
      }
      {...slots}
    />
  )
}

/**
 * The ONE filter row of a tab with no filters of its own: the lens (it names what the records do
 * not map to, so the row looks the same on every tab) and, when the tab has them, its pills and
 * its search.
 */
export function LensOnlyRow({
  facetKey = 'lens',
  label,
  facets = [],
  value = null,
  onFacetChange = () => undefined,
  maxVisible,
  search,
}: {
  facetKey?: string
  label?: string
  facets?: FacetOption[]
  value?: string | null
  onFacetChange?: (slug: string | null) => void
  maxVisible?: number
  search?: FilterRowProps['search']
}) {
  return (
    <FilterRow
      facetKey={facetKey}
      label={label}
      facets={facets}
      value={value}
      onFacetChange={onFacetChange}
      maxVisible={maxVisible}
      search={search}
      lens={
        <LensBar
          groupNotMapped
          dimensions={(['NICE area', 'Role', 'Industry', 'Geography', 'Proficiency'] as const).map(
            (dimension) => ({ dimension, available: false, options: [], value: null })
          )}
          onChange={() => undefined}
        />
      }
    />
  )
}
