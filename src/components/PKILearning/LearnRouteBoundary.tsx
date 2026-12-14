// SPDX-License-Identifier: AGPL-3.0-only
import { Suspense, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { BlockFrame, BlockSkeleton, ListPage, PageHeader, PageTabBar } from '@/components/grammar'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import { LEARN_MODULES } from '@/data/generated/learnModules.generated'
import { buildFlagUrl } from '@/utils/endorsement'
import { reloadPage } from '@/utils/updateReload'
import { LEARN_SUMMARY, LEARN_TABS, tabFromParams } from './redesign/learnTabs'
import { isFirstVisit } from '@/hooks/useJourney'

function LearnRouteState({ status }: { status: 'loading' | 'error' }) {
  const { search } = useLocation()
  const params = new URLSearchParams(search)
  const selected = tabFromParams(params, isFirstVisit() ? 'browse' : 'path')
  const tab = LEARN_TABS.find((t) => t.slug === selected) ?? LEARN_TABS[0]
  const gutter = usePhoneGutter()
  const forYou = usePersonaForYou('/learn')
  return (
    <ListPage
      className={gutter}
      header={
        <PageHeader
          eyebrow="Learn"
          title="Learn"
          titleClassName="page-title"
          summary={LEARN_SUMMARY}
          count={{ value: LEARN_MODULES.filter((m) => m.id !== 'quiz').length, unit: 'modules' }}
          forYou={forYou}
        />
      }
      tabs={
        <div inert>
          <PageTabBar
            tabs={[...LEARN_TABS]}
            value={tab.slug}
            label="Learn views"
            onChange={() => {}}
          />
        </div>
      }
      main={
        <>
          {status === 'loading' && tab.slug === 'path' && (
            <BlockFrame
              title={tab.label}
              status="loading"
              skeleton={<BlockSkeleton rows={1} height={75} />}
            />
          )}
          <BlockFrame
            title={tab.slug === 'path' ? 'Modules in this stage' : tab.label}
            status={status}
            errorThing="the learning modules"
            onRetry={reloadPage}
            onReport={() =>
              window.open(
                buildFlagUrl({
                  category: 'learn-module-endorsement',
                  title: 'Flag: Learn catalogue',
                  resourceType: 'Learn page',
                  resourceId: 'Learn catalogue',
                  resourceDetails: 'The learning modules could not load.',
                  pageUrl: '/learn',
                }),
                '_blank',
                'noopener,noreferrer'
              )
            }
          />
        </>
      }
    />
  )
}

export function LearnRouteBoundary({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  // A lesson or workshop keeps its own fallback. The index has five catalogue views.
  if (!/^\/(?:embed\/)?learn\/?$/.test(pathname)) return <ErrorBoundary>{children}</ErrorBoundary>
  return (
    <ErrorBoundary fallback={<LearnRouteState status="error" />}>
      <Suspense fallback={<LearnRouteState status="loading" />}>{children}</Suspense>
    </ErrorBoundary>
  )
}
