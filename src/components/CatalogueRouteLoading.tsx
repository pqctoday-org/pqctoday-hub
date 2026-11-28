// SPDX-License-Identifier: AGPL-3.0-only
import { useSearchParams } from 'react-router'
import { useIsBelowMdViewport } from '@/hooks/useIsBelowMdViewport'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import {
  patentsHeading,
  patentsNoticeSubject,
  patentsTabs,
  threatsHeading,
  threatsNotice,
} from './cataloguePageCopy'
import { ListPageLoading } from '@/components/grammar/ListPageLoading'
import { PATENT_FILTER_PARAMS, resolvePatentTab } from '@/components/Patents/patentDeepLink'

import { algorithmTabs, ALGORITHM_TAB_SLUGS, initialAlgorithmTab } from './Algorithms/algorithmTabs'

export function AlgorithmsRouteLoading() {
  const [params] = useSearchParams()
  const tab = initialAlgorithmTab(params)
  const active = ALGORITHM_TAB_SLUGS[tab]
  const forYou = usePersonaForYou('/algorithms')
  return (
    <ListPageLoading
      eyebrow="Algorithms"
      title="Post-Quantum Algorithms & Protocols"
      summary="Compare post-quantum algorithms and track their support across IETF protocols"
      forYou={forYou}
      filters={['Region', 'Search']}
      tabs={{ items: algorithmTabs, active }}
      sections={[
        {
          title:
            tab === 'transition'
              ? 'Algorithm transition'
              : algorithmTabs.find((item) => item.slug === active)!.label,
        },
      ]}
    />
  )
}

export function ThreatsRouteLoading() {
  const isPhone = useIsBelowMdViewport()
  const forYou = usePersonaForYou('/threats')
  return (
    <ListPageLoading
      {...threatsHeading}
      forYou={forYou}
      notice={threatsNotice}
      filters={[
        'NICE area',
        'Role',
        'Industry',
        'Proficiency',
        'All',
        'Critical',
        'High',
        'Medium',
        'Low',
        'Search threats',
      ]}
      sections={
        isPhone
          ? [{ title: 'All threats' }]
          : [{ title: 'Threats by industry', rows: 1, height: 104 }, { title: 'All threats' }]
      }
    />
  )
}

export function PatentsRouteLoading() {
  const [params] = useSearchParams()
  const forYou = usePersonaForYou('/patents')
  const active = resolvePatentTab(params, [...PATENT_FILTER_PARAMS, 'year'])
  const insights = active === 'insights'
  return (
    <ListPageLoading
      {...patentsHeading}
      forYou={forYou}
      notice={`About this content: educational — not ${patentsNoticeSubject}.`}
      tabs={{ items: patentsTabs, active }}
      filters={active === 'explore' ? ['Geography', 'Search patents'] : ['Geography']}
      showTiles={insights}
      sections={
        insights
          ? [
              { title: 'Patents by filing year', rows: 1, height: 128 },
              { title: 'Top assignees', rows: 1, height: 104 },
            ]
          : [{ title: active === 'search' ? 'Search patents' : 'Patents' }]
      }
    />
  )
}

export function TimelineRouteLoading() {
  const forYou = usePersonaForYou('/timeline')
  const isPhone = useIsBelowMdViewport()
  return (
    <ListPageLoading
      eyebrow="Timeline"
      title="Global Migration Timeline"
      summary="Published post-quantum migration milestones across jurisdictions and international bodies."
      forYou={forYou}
      filters={['Geography', 'Search']}
      sections={
        isPhone
          ? [{ title: 'All events' }]
          : [{ title: 'Countries', rows: 2, height: 48 }, { title: 'All events' }]
      }
    />
  )
}

export function CommunityRouteLoading() {
  const forYou = usePersonaForYou('/leaders')
  const isPhone = useIsBelowMdViewport()
  return (
    <ListPageLoading
      eyebrow="Community"
      title="Community"
      summary="People appearing in post-quantum research, standards, policy and implementation sources."
      forYou={forYou}
      filters={['Geography', 'Search']}
      sections={
        isPhone
          ? [{ title: 'People' }]
          : [{ title: 'Where they are', rows: 2, height: 48 }, { title: 'People' }]
      }
    />
  )
}
