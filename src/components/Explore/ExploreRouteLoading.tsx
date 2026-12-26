// SPDX-License-Identifier: AGPL-3.0-only
import {
  BlockFrame,
  BlockSkeleton,
  ListPage,
  PageHeader,
  type PageHeaderProps,
} from '@/components/grammar'
import { TILES } from '@/data/exploreTiles'
import { usePersonaStore } from '@/store/usePersonaStore'
import { usePersonaForYou } from '@/components/shared/usePersonaForYou'
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { PILOT_SITE_PAGES } from '@/data/pilotGrammarCopy'

export function ExploreHeader({ forYou }: Pick<PageHeaderProps, 'forYou'>) {
  return (
    <PageHeader
      title="Explore PQC Today"
      titleClassName="page-title"
      decision={PILOT_SITE_PAGES.explore.decision}
      takeaway={PILOT_SITE_PAGES.explore.takeaway}
      count={{ value: TILES.length, unit: 'topics' }}
      forYou={forYou}
    />
  )
}

export function ExploreRouteLoading() {
  const persona = usePersonaStore((s) => s.selectedPersona)
  const personal = !!persona && persona !== 'curious'
  const forYou = usePersonaForYou('/explore')
  const gutter = usePhoneGutter()
  return (
    <ListPage
      className={gutter}
      header={<ExploreHeader forYou={forYou} />}
      main={
        <>
          {(personal ? ['For you', 'Everything else'] : ['All topics']).map((title) => (
            <BlockFrame
              key={title}
              title={title}
              status="loading"
              skeleton={<BlockSkeleton rows={2} height={84} />}
            />
          ))}
        </>
      }
    />
  )
}
