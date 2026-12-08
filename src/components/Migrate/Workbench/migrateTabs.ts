// SPDX-License-Identifier: AGPL-3.0-only
import { TAB_KEY_ALIASES, type PageTab } from '@/components/grammar'
import type { MigrateTab } from '@/store/useMigrateSelectionStore'

/** The six tabs, in order. The address holds the slug of the visible label (?tab=vendor-roadmaps);
 *  the first tab has no parameter. The old keys (?tab=roadmaps) stay as aliases. */
export const MIGRATE_TABS: Array<PageTab & { slug: string; key: MigrateTab }> = [
  { key: 'replace', slug: 'replace-what-you-own', label: 'Replace what you own' },
  { key: 'plan', slug: 'plan-sequence', label: 'Plan & sequence' },
  { key: 'roadmaps', slug: 'vendor-roadmaps', label: 'Vendor roadmaps' },
  { key: 'services', slug: 'migration-services', label: 'Migration services' },
  { key: 'vendorrisk', slug: 'evidence-gaps', label: 'Evidence gaps' },
  { key: 'vulns', slug: 'vulnerabilities', label: 'Vulnerabilities' },
]

/** A ?tab= value (a slug, or an old key) as a tab, or null. */
export function tabFromParam(v: string | null): MigrateTab | null {
  if (!v) return null
  const old = TAB_KEY_ALIASES['/migrate']?.[v]
  return MIGRATE_TABS.find((t) => t.slug === (old ?? v) || t.key === v)?.key ?? null
}

export const tabSlug = (key: MigrateTab): string => MIGRATE_TABS.find((t) => t.key === key)!.slug
