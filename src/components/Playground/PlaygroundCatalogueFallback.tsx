// SPDX-License-Identifier: AGPL-3.0-only
import { useSearchParams } from 'react-router'
import { BlockFrame } from '@/components/grammar/BlockFrame'
import { NoticeLine } from '@/components/grammar/FixedLines'
import { ListPageLoading } from '@/components/grammar/ListPageLoading'
import { PageHeader } from '@/components/grammar/parts'
import { ListPage } from '@/components/grammar/shapes'
import { reloadPage } from '@/utils/updateReload'

export const playgroundCatalogueHeading = {
  eyebrow: 'Playground',
  title: 'Explore cryptographic operations and models',
  summary: 'Pick a category, jump into a full playground, or start with what fits your role.',
}

export function PlaygroundCatalogueFallback({ state }: { state: 'loading' | 'error' }) {
  const [params] = useSearchParams()
  const query = params.get('q')?.trim()
  const heading = query
    ? { ...playgroundCatalogueHeading, title: `Results for “${query}”`, summary: '' }
    : playgroundCatalogueHeading
  const notice = 'This runs in your browser or a sandbox. It is not production crypto.'
  const section = query ? 'Search results' : 'All tools'
  if (state === 'loading') {
    return (
      <ListPageLoading
        {...heading}
        notice={notice}
        filters={['Difficulty', 'Runs', 'Search playground']}
        sections={[{ title: section, rows: 4 }]}
        showTiles={!query}
      />
    )
  }
  return (
    <ListPage
      header={<PageHeader {...heading} titleClassName="page-title" />}
      notice={<NoticeLine text={notice} />}
      main={
        <BlockFrame title={section} status="error" errorThing="the tools" onRetry={reloadPage} />
      }
    />
  )
}
