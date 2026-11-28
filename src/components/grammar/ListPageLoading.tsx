// SPDX-License-Identifier: AGPL-3.0-only
import { usePhoneGutter } from '@/hooks/usePhoneGutter'
import { BlockFrame, BlockSkeleton } from './BlockFrame'
import { NoticeLine } from './FixedLines'
import { PageHeader, PageTabBar, type PageHeaderProps, type PageTab } from './parts'
import { RoleButton } from './RoleButton'
import { ListPage } from './shapes'

interface ListPageLoadingProps {
  eyebrow: string
  title: string
  summary: string
  notice?: string
  forYou?: PageHeaderProps['forYou']
  filters: string[]
  tabs?: { items: PageTab[]; active: string }
  sections: { title: string; rows?: number; height?: number }[]
  showTiles?: boolean
}

/** Paint the list page's frame while its lazy route is downloading. */
export function ListPageLoading({
  eyebrow,
  title,
  summary,
  notice,
  forYou,
  filters,
  tabs,
  sections,
  showTiles = true,
}: ListPageLoadingProps) {
  const phoneGutter = usePhoneGutter(false)

  return (
    <ListPage
      className={phoneGutter}
      header={
        <PageHeader
          eyebrow={eyebrow}
          title={title}
          titleClassName="page-title"
          summary={summary}
          forYou={forYou}
        />
      }
      notice={notice && <NoticeLine text={notice} />}
      tabs={
        tabs && (
          <div inert aria-hidden="true">
            <PageTabBar
              tabs={tabs.items}
              value={tabs.active}
              onChange={() => {}}
              label={`${eyebrow} views`}
            />
          </div>
        )
      }
      filters={
        <div data-filter-part aria-hidden="true">
          <div className="md:hidden">
            <RoleButton disabled>Filters</RoleButton>
          </div>
          <div className="hidden flex-wrap gap-1.5 md:flex">
            {filters.map((filter) => (
              <RoleButton dense disabled key={filter}>
                {filter}
              </RoleButton>
            ))}
          </div>
        </div>
      }
      tiles={
        showTiles && (
          <BlockFrame
            title="At a glance"
            status="loading"
            skeleton={<BlockSkeleton rows={2} height={48} />}
          />
        )
      }
      main={sections.map(({ title: sectionTitle, rows, height }) => (
        <BlockFrame
          key={sectionTitle}
          title={sectionTitle}
          status="loading"
          skeleton={<BlockSkeleton rows={rows} height={height} />}
        />
      ))}
    />
  )
}
