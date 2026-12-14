// SPDX-License-Identifier: AGPL-3.0-only
//
// Migration services: the companies that deliver PQC migration as a service, in the UX grammar's
// parts and blocks. Filter row with the service-group facet and search, a phase facet column, a
// record list grouped by service group, and the record viewer for one service. A service is not a
// product: it carries no PQC-support or FIPS fields, only what the company's own page says it does
// and which migration phases it covers.

import { useMemo, useState } from 'react'
import {
  SERVICE_GROUPS,
  SERVICE_PHASES,
  migrationServices,
  type ServicePhase,
} from '@/data/migrateServicesData'
import {
  Chip,
  FacetColumn,
  FilterRow,
  ListPage,
  RecordList,
  RecordViewer,
  StatTiles,
  metaDate,
  slugify,
  type FacetColumnGroup,
  type FacetOption,
} from '@/components/grammar'
import { FilterDrawer } from '@/components/common/FilterDrawer'
import { useAskAssistant } from '@/hooks/useAskAssistant'
import { serviceQuestion } from '@/utils/askAssistantQuestions'
import { BARE_FRAME, type MigrateFrame } from './migrateFrame'
import { PHASE_LABEL, filterServices, serviceViewerRecord } from './servicesHelpers'

export function ServicesTab({ frame = BARE_FRAME }: { frame?: MigrateFrame } = {}) {
  const askAssistant = useAskAssistant()
  const [groupSlug, setGroupSlug] = useState<string | null>(null)
  const [phase, setPhase] = useState<ServicePhase | null>(null)
  const [query, setQuery] = useState('')
  const [openTag, setOpenTag] = useState<string | null>(null)

  const group = SERVICE_GROUPS.find((g) => slugify(g) === groupSlug) ?? null
  const rows = useMemo(
    () => filterServices(migrationServices, group, phase, query),
    [group, phase, query]
  )
  const openService = migrationServices.find((s) => s.serviceId === openTag) ?? null

  const facets: FacetOption[] = SERVICE_GROUPS.map((g) => ({
    slug: slugify(g),
    label: g,
    count: migrationServices.filter((s) => s.group === g).length,
  }))
  const facetGroups: FacetColumnGroup[] = [
    {
      id: 'phase',
      title: 'Migration phase',
      items: SERVICE_PHASES.map((p) => ({
        id: p.id,
        label: p.label,
        count: migrationServices.filter((s) => s.phases.includes(p.id)).length,
        pressed: phase === p.id,
        onToggle: (on: boolean) => setPhase(on ? p.id : null),
      })),
    },
  ]
  const facetColumn = <FacetColumn groups={facetGroups} label="Filter the services" />

  const activeChips = [
    ...(group ? [{ id: 'group', label: `Type: ${group}`, onClear: () => setGroupSlug(null) }] : []),
    ...(phase
      ? [{ id: 'phase', label: `Phase: ${PHASE_LABEL.get(phase)}`, onClear: () => setPhase(null) }]
      : []),
    ...(query.trim()
      ? [{ id: 'q', label: `Search: ${query.trim()}`, onClear: () => setQuery('') }]
      : []),
  ]
  const activeFilter = activeChips.map((c) => c.label).join(' · ')
  const clearFilters = () => {
    setGroupSlug(null)
    setPhase(null)
    setQuery('')
  }

  const searchProps = { value: query, onChange: setQuery, label: 'Filter migration services' }
  const groupRow = (withSearch: boolean) => (
    <FilterRow
      facetKey="service"
      label="Service type"
      facets={facets}
      value={groupSlug}
      onFacetChange={setGroupSlug}
      search={withSearch ? searchProps : undefined}
    />
  )
  const filters = frame.isPhone ? (
    <div data-filter-part className="flex items-center gap-1.5">
      <FilterDrawer
        filterContent={
          <>
            {groupRow(false)}
            {facetColumn}
          </>
        }
        activeFilterCount={activeChips.length}
        onClearAll={clearFilters}
      />
      <div className="min-w-0 flex-1">
        <FilterRow
          facetKey="q"
          facets={[]}
          value={null}
          onFacetChange={() => {}}
          search={searchProps}
        />
      </div>
    </div>
  ) : (
    groupRow(true)
  )

  const companies = new Set(migrationServices.map((s) => s.company)).size
  const fullCycle = migrationServices.filter((s) => s.phases.length === SERVICE_PHASES.length)
  const tiles = (
    <StatTiles
      title="At a glance"
      hideTitle={false}
      aside="who delivers PQC migration work"
      info="Each service links to the company's own page. The phases are what that page says the service covers, not an assessment of how well it delivers them. The list is illustrative, not the whole market, and it does not rank or endorse anyone."
      tiles={[
        { id: 'companies', value: String(companies), label: 'companies offering PQC services' },
        {
          id: 'full',
          value: String(fullCycle.length),
          label: 'say they cover every migration phase',
        },
      ]}
    />
  )

  const main = (
    <RecordList
      title="Migration services"
      hideTitle={false}
      rows={rows}
      total={rows.length}
      groupBy={(s) => s.group}
      toRow={(s) => ({
        tag: s.serviceId,
        title: s.company,
        before: <Chip family="category" word="Service" />,
        meta: [
          s.serviceName,
          `${s.phases.length} of ${SERVICE_PHASES.length} phases`,
          metaDate('Verified', s.lastVerifiedDate),
        ].filter((m): m is string => Boolean(m)),
        metaLimit: 3,
        summary: s.description,
        chips: <Chip family="category" word={s.group} />,
      })}
      onOpen={setOpenTag}
      openTag={openTag}
      emptyThing="services"
      activeFilter={activeFilter || undefined}
      onClearFilters={activeFilter ? clearFilters : undefined}
    />
  )

  return (
    <ListPage
      className={frame.className}
      header={frame.header}
      notice={frame.notice}
      tabs={frame.tabs}
      tabPanel={frame.tabPanel}
      filters={filters}
      activeFilters={{ filters: activeChips, onClearAll: clearFilters }}
      tiles={query.trim().length > 0 ? null : tiles}
      facets={frame.isPhone ? undefined : facetColumn}
      facetsLabel="Filter the services"
      main={main}
      viewer={
        <RecordViewer
          record={openService ? serviceViewerRecord(openService) : null}
          onClose={() => setOpenTag(null)}
          onAskAssistant={() => openService && askAssistant(serviceQuestion(openService.company))}
          openSource={
            openService?.url?.trim()
              ? { href: openService.url.trim(), label: 'Open source' }
              : undefined
          }
          onCopyLink={() => {
            void navigator.clipboard?.writeText(`${window.location.origin}/migrate?tab=services`)
          }}
          onOpenRelated={setOpenTag}
        />
      }
    />
  )
}
