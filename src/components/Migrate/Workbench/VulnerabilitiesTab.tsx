// SPDX-License-Identifier: AGPL-3.0-only
// Migrate "Vulnerabilities" tab: the Crypto Vulnerability Watch, scoped to the
// products selected on this page. Its own chunk — the tool pulls in the CVE
// snapshot loader and the threat/attack-profile panels, none of which the other
// tabs need.
import { Suspense } from 'react'
import { lazyWithRetry } from '@/utils/lazyWithRetry'
import { FilterRow, ListPage } from '@/components/grammar'
import { FilterDrawer } from '@/components/common/FilterDrawer'
import { NotMappedLens, type MigrateFrame } from './migrateFrame'

const CryptoVulnerabilityWatch = lazyWithRetry(() =>
  import('@/components/BusinessCenter/tools/CryptoVulnerabilityWatch').then((m) => ({
    default: m.CryptoVulnerabilityWatch,
  }))
)

export function VulnerabilitiesTab({ frame }: { frame: MigrateFrame }) {
  const lens = <NotMappedLens />
  return (
    <ListPage
      className={frame.className}
      header={frame.header}
      notice={frame.notice}
      tabs={frame.tabs}
      tabPanel={frame.tabPanel}
      filters={
        frame.isPhone ? (
          <div data-filter-part className="flex items-center gap-1.5">
            <FilterDrawer filterContent={lens} activeFilterCount={0} onClearAll={() => {}} />
          </div>
        ) : (
          <FilterRow
            facetKey="vulns"
            facets={[]}
            value={null}
            onFacetChange={() => {}}
            lens={lens}
          />
        )
      }
      main={
        <Suspense fallback={<div aria-hidden="true" className="min-h-40" />}>
          <CryptoVulnerabilityWatch inMigrate />
        </Suspense>
      }
    />
  )
}
