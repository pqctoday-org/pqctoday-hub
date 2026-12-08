// SPDX-License-Identifier: AGPL-3.0-only
import { useSearchParams } from 'react-router'
import { MIGRATE_TABS, tabFromParam, tabSlug } from './migrateTabs'
import { ListPageLoading } from '@/components/grammar/ListPageLoading'

export function MigrationWorkbenchSkeleton() {
  const [params] = useSearchParams()
  const tab = tabFromParam(params.get('tab')) ?? 'replace'
  const sections = {
    replace: ['Pick an area', 'Products'],
    plan: ['Your plan'],
    roadmaps: ['Vendor roadmaps'],
    services: ['Migration services'],
    vendorrisk: ['Vendor headquarters'],
    vulns: ['Crypto Vulnerability Watch'],
  }
  return (
    <ListPageLoading
      eyebrow="Migrate"
      title="PQC Migration Workbench"
      summary="Explore catalog evidence and build an illustrative post-quantum migration sequence."
      filters={['Role', 'Product support']}
      tabs={{ items: MIGRATE_TABS, active: tabSlug(tab) }}
      sections={sections[tab].map((title) => ({ title }))}
    />
  )
}
