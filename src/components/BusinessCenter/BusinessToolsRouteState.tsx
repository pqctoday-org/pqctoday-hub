// SPDX-License-Identifier: AGPL-3.0-only
import { BlockFrame, ListPage, PageHeader } from '@/components/grammar'
import { ListPageLoading } from '@/components/grammar/ListPageLoading'

export const businessToolsHeading = {
  eyebrow: 'Business tools',
  title: 'Business Tools',
  summary:
    'Interactive planning and governance tools for PQC migration — ROI calculators, RACI builders, vendor scorecards, and more.',
}

export function BusinessToolsRouteState({ onRetry }: { onRetry?: () => void }) {
  if (onRetry) {
    return (
      <ListPage
        className="mx-auto max-w-7xl px-4 py-6 sm:px-6"
        header={<PageHeader {...businessToolsHeading} titleClassName="page-title" />}
        main={
          <BlockFrame title="All tools" errorThing="the tools" status="error" onRetry={onRetry} />
        }
      />
    )
  }
  return (
    <ListPageLoading
      {...businessToolsHeading}
      filters={['Role', 'NICE area', 'Proficiency', 'Search business tools']}
      sections={[{ title: 'All tools' }]}
    />
  )
}
