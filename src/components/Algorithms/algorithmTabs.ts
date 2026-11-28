// SPDX-License-Identifier: AGPL-3.0-only
import type { AlgorithmTabId } from '@/data/personaConfig'
import type { PageTab } from '@/components/grammar'
export const ALGORITHM_TAB_SLUGS: Record<AlgorithmTabId, string> = {
  transition: 'transition-guide',
  detailed: 'detailed-comparison',
  support: 'protocol-support',
  landscape: 'industry-landscape',
  validation: 'validation',
}
export const slugOfTab = (t: AlgorithmTabId): string => ALGORITHM_TAB_SLUGS[t] // eslint-disable-line security/detect-object-injection
/** The tab id a `?tab=` value names: the slug of its label, or an older key. Null for anything else. */
export function tabIdOfParam(raw: string | null): AlgorithmTabId | null {
  return (
    (Object.keys(ALGORITHM_TAB_SLUGS) as AlgorithmTabId[]).find(
      (k) => k === raw || slugOfTab(k) === raw
    ) ?? null
  )
}

/**
 * A link carrying one of these without `?tab` implies the tab its resource
 * lives on (and the tab is pinned into the URL right after first paint).
 * `?algo` is deliberately absent: it opens a page-level drawer (and, on the
 * phone landing screen, a sheet that must not be pushed off that screen), so
 * it only seeds the initial tab and is never pinned.
 */
export const IMPLIED_TAB_PARAMS: ReadonlyArray<[string, AlgorithmTabId]> = [
  ['protocol', 'support'],
  ['usecase', 'landscape'],
  ['attack', 'validation'],
  ['kat', 'validation'],
  ['polarity', 'validation'],
  ['transition', 'transition'],
]
export const algorithmTabs: PageTab[] = [
  {
    slug: ALGORITHM_TAB_SLUGS.transition,
    label: 'Transition Guide',
    workshopTarget: 'tab-transition',
  },
  {
    slug: ALGORITHM_TAB_SLUGS.detailed,
    label: 'Detailed Comparison',
    workshopTarget: 'tab-detailed',
  },
  {
    slug: ALGORITHM_TAB_SLUGS.support,
    label: 'Protocol Support',
    workshopTarget: 'tab-support',
  },
  {
    slug: ALGORITHM_TAB_SLUGS.landscape,
    label: 'Industry Landscape',
    workshopTarget: 'tab-landscape',
  },
  {
    slug: ALGORITHM_TAB_SLUGS.validation,
    label: 'Validation',
    workshopTarget: 'tab-validation',
  },
]
export function initialAlgorithmTab(
  params: URLSearchParams,
  fallback: AlgorithmTabId = 'transition'
): AlgorithmTabId {
  return (
    tabIdOfParam(params.get('tab')) ??
    IMPLIED_TAB_PARAMS.find(([key]) => params.get(key))?.[1] ??
    (params.get('algo') || params.get('highlight') ? 'detailed' : fallback)
  )
}
