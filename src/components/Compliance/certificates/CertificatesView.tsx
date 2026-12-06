// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The certificate register, as the list shape: the Certificates view of Certified products
 * (decision 71). One data table of certification records (Certificate · Scheme · Product · Vendor ·
 * PQC · Verified), 25 at a time, each row opening the one certificate viewer. The register types
 * are the pills of the one filter row and the At a glance tiles; status, PQC algorithm, category,
 * source, Migrate category and vendor are the facet column. The snapshot notice, the retrieval
 * dates, the scope note, the glossary and the FIPS 140-3 trend chart are closed sections.
 */
import { useCallback, useDeferredValue, useEffect, useMemo, useState, type ReactNode } from 'react'
import { RefreshCw } from 'lucide-react'
import {
  ChartPanel,
  Chip,
  DataTable,
  RoleButton,
  StatTiles,
  type ActiveFilter,
  type DataColumn,
  type FacetColumnGroup,
  type ShapeSection,
  Expander,
} from '@/components/grammar'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import type { TrustTier } from '@/data/trustScore'
import { complianceFrameworks } from '@/data/complianceData'
import { frameworkDateLine } from '@/utils/frameworkDateLine'
import { ComplianceTabFrame, type ComplianceChrome } from '../ComplianceTabFrame'
import type { SortColumn } from '../ComplianceTable'
import { CertificateViewerHost } from '../CertificateViewerHost'
import { PqcCertificationTrendChart } from '../PqcCertificationTrendChart'
import { RecordsGlossaryStrip } from '../redesign/RecordsGlossaryStrip'
import { getMigrateCategory } from '../migrateCategories'
import { recordFilterExclusions } from '../recordFilters'
import {
  NO_SCHEME_ID_LABEL,
  RECORD_TYPE_TABS,
  SNAPSHOT_NOTICE,
  applyRecordScope,
  buildEntropyIndex,
  formatIsoDate,
  pqcCoverageSummary,
  pqcNames,
  recordTypeDescription,
  recordTypeLabel,
  retrievalSummary,
  schemeCertificateId,
  scopeNotice,
  snapshotRetrievalEntries,
  isPqcApplicable,
  type RecordScope,
} from '../recordSemantics'
import type { ComplianceMeta, ComplianceRecord } from '../types'

export type CertSortColumn = 'id' | 'type' | 'productName' | 'vendor' | 'date'

const PQC_ALGOS = ['ML-KEM', 'ML-DSA', 'SLH-DSA', 'LMS', 'XMSS', 'HSS', 'FN-DSA', 'Falcon']
const REGISTER_TABS = RECORD_TYPE_TABS.filter((t) => t.id !== 'all')

/** Framework whose mandate deadline a register shows (registers without one show none). */
const TAB_FRAMEWORK_ID: Record<string, string> = {
  fips: 'FIPS-140-3',
  acvp: 'ACVP',
  cc: 'COMMON-CRITERIA',
}
const TAB_RECORD_TYPE: Record<string, string> = { eucc: 'EUCC', cspn: 'CSPN', esv: 'ESV' }

const MONTH_ABBR = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

interface CertificatesViewProps {
  chrome: ComplianceChrome
  data: ComplianceRecord[]
  meta?: ComplianceMeta | null
  lastUpdated?: Date | null
  loading?: boolean
  onRefresh?: () => void
  onVisibleRecordsChange?: (records: ComplianceRecord[]) => void
  recordScope: RecordScope
  onRecordScopeChange: (scope: RecordScope) => void
  certType: string
  onCertTypeChange: (type: string) => void
  filterText: string
  onFilterTextChange: (text: string) => void
  pqcFilters: string[]
  onPqcFiltersChange: (v: string[]) => void
  categoryFilters: string[]
  onCategoryFiltersChange: (v: string[]) => void
  sourceFilters: string[]
  onSourceFiltersChange: (v: string[]) => void
  vendorFilters: string[]
  onVendorFiltersChange: (v: string[]) => void
  migrateCatFilters: string[]
  onMigrateCatFiltersChange: (v: string[]) => void
  tierFilters?: TrustTier[]
  sortColumn: string
  /** The Products | Certificates switch of Certified products, drawn with the register pills. */
  switcher?: ReactNode
  sortDirection: 'asc' | 'desc'
  onSortColumnChange: (c: SortColumn) => void
  onSortDirectionChange: (d: 'asc' | 'desc') => void
  /** The open record (`?cert=`). */
  selectedRecordId?: string
  onSelectRecord: (id: string) => void
  onCloseRecord: () => void
}

const toggled = (list: string[], v: string) =>
  list.includes(v) ? list.filter((x) => x !== v) : [...list, v]

export function CertificatesView(props: CertificatesViewProps) {
  const {
    chrome,
    data,
    meta,
    lastUpdated,
    loading,
    onRefresh,
    onVisibleRecordsChange,
    recordScope,
    onRecordScopeChange,
    certType,
    onCertTypeChange,
    filterText,
    onFilterTextChange,
    pqcFilters,
    onPqcFiltersChange,
    categoryFilters,
    onCategoryFiltersChange,
    sourceFilters,
    onSourceFiltersChange,
    vendorFilters,
    onVendorFiltersChange,
    migrateCatFilters,
    onMigrateCatFiltersChange,
    tierFilters,
    sortColumn,
    switcher,
    sortDirection,
    onSortColumnChange,
    onSortDirectionChange,
    selectedRecordId,
    onSelectRecord,
    onCloseRecord,
  } = props
  const [searchFocus, setSearchFocus] = useState(0)
  const text = useDeferredValue(filterText)
  const isEsv = certType.toLowerCase() === 'esv'
  const entropyIndex = useMemo(() => buildEntropyIndex(data), [data])
  const scopedData = useMemo(() => applyRecordScope(data, recordScope), [data, recordScope])
  const hiddenByScope = data.length - scopedData.length

  const excludedBy = useCallback(
    (
      record: ComplianceRecord,
      over: Partial<{
        certType: string
        pqc: string[]
        category: string[]
        source: string[]
        vendor: string[]
        migrateCat: string[]
      }> = {}
    ) =>
      recordFilterExclusions(record, {
        scope: 'all',
        certType,
        text,
        pqc: pqcFilters,
        category: categoryFilters,
        source: sourceFilters,
        vendor: vendorFilters,
        migrateCat: migrateCatFilters,
        tiers: tierFilters,
        ...over,
      }).length > 0,
    [
      certType,
      text,
      pqcFilters,
      categoryFilters,
      sourceFilters,
      vendorFilters,
      migrateCatFilters,
      tierFilters,
    ]
  )

  const filtered = useMemo(() => {
    const rows = scopedData.filter((r) => !excludedBy(r))
    rows.sort((a, b) => {
      // eslint-disable-next-line security/detect-object-injection -- sortColumn is a record key chosen by a column header
      const aVal = a[sortColumn as keyof ComplianceRecord]
      // eslint-disable-next-line security/detect-object-injection -- as above
      const bVal = b[sortColumn as keyof ComplianceRecord]
      if (aVal === bVal) return 0
      if (sortColumn === 'date') {
        const d = new Date(String(aVal)).getTime() - new Date(String(bVal)).getTime()
        return sortDirection === 'asc' ? d : -d
      }
      const c = String(aVal).localeCompare(
        String(bVal),
        undefined,
        sortColumn === 'id' ? { numeric: true } : undefined
      )
      return sortDirection === 'asc' ? c : -c
    })
    return rows
  }, [scopedData, excludedBy, sortColumn, sortDirection])

  // The page's Export CSV exports exactly these rows.
  useEffect(() => {
    onVisibleRecordsChange?.(filtered)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reports on each change of the filtered rows only
  }, [filtered])

  const openRecord = useMemo(
    () =>
      selectedRecordId
        ? (filtered.find((r) => r.id === selectedRecordId) ??
          data.find((r) => r.id === selectedRecordId))
        : undefined,
    [selectedRecordId, filtered, data]
  )

  const typeCount = (id: string) =>
    scopedData.filter((r) => !excludedBy(r, { certType: id })).length
  const countWith = (over: Parameters<typeof excludedBy>[1]) =>
    scopedData.filter((r) => !excludedBy(r, over)).length

  const categories = useMemo(
    () => Array.from(new Set(data.map((d) => d.productCategory).filter(Boolean))).sort(),
    [data]
  )
  const sources = useMemo(
    () => Array.from(new Set(data.map((d) => d.source).filter(Boolean))).sort(),
    [data]
  )
  const vendors = useMemo(
    () => Array.from(new Set(data.map((d) => d.vendor).filter(Boolean))).sort(),
    [data]
  )
  const migrateCategories = useMemo(() => {
    const seen = new Map<string, string>()
    for (const r of data) {
      const mc = getMigrateCategory(r.productCategory)
      if (mc && !seen.has(mc.categoryId)) seen.set(mc.categoryId, mc.categoryName)
    }
    return [...seen.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  }, [data])

  const sort = { key: sortColumn, dir: sortDirection }
  const onSort = (key: string) => {
    if (sortColumn === key) onSortDirectionChange(sortDirection === 'asc' ? 'desc' : 'asc')
    else {
      onSortColumnChange(key as SortColumn)
      onSortDirectionChange('asc')
    }
  }

  const certNumber = (r: ComplianceRecord) => schemeCertificateId(r) ?? NO_SCHEME_ID_LABEL
  const columns: DataColumn<ComplianceRecord>[] = [
    {
      key: 'id',
      header: 'Certificate',
      sortable: true,
      render: (r) => <span className="type-code">{certNumber(r)}</span>,
      phone: 'meta',
      phoneText: certNumber,
    },
    {
      key: 'type',
      header: 'Scheme',
      sortable: true,
      render: (r) => (
        <span title={recordTypeDescription(r.type)}>
          <Chip family="category" word={recordTypeLabel(r.type)} />
        </span>
      ),
      phone: 'status',
    },
    {
      key: 'productName',
      header: 'Product',
      sortable: true,
      render: (r) => <span className="font-semibold">{r.productName}</span>,
      phone: 'title',
      phoneText: (r) => r.productName,
    },
    {
      key: 'vendor',
      header: 'Vendor',
      sortable: true,
      render: (r) => r.vendor,
      phone: 'meta',
      phoneText: (r) => r.vendor,
    },
    {
      key: 'pqc',
      header: 'PQC',
      headerTitle:
        'PQC names on Common Criteria, EUCC and CSPN rows are named in the Security Target, not validated PQC support.',
      render: (r) => {
        if (!isPqcApplicable(r.type)) return <span className="text-muted-foreground">—</span>
        const names = pqcNames(r.pqcCoverage)
        return names.length > 0 ? (
          <span title={pqcCoverageSummary(r)} className="type-small">
            {names.join(', ')}
          </span>
        ) : (
          <span className="type-small text-muted-foreground" title={pqcCoverageSummary(r)}>
            {pqcCoverageSummary(r).split(' (')[0]}
          </span>
        )
      },
    },
    {
      key: 'date',
      header: 'Verified',
      sortable: true,
      render: (r) => formatIsoDate(r.date) ?? r.date,
    },
  ]

  // Certifications by month verified: the last 12 months up to the newest record in view.
  const monthBars = useMemo(() => {
    const dated = filtered.map((r) => new Date(r.date)).filter((d) => !Number.isNaN(d.getTime()))
    if (dated.length === 0) return []
    const newest = new Date(Math.max(...dated.map((d) => d.getTime())))
    const months: { key: string; label: string; value: number }[] = []
    for (let i = 11; i >= 0; i--) {
      const d = new Date(Date.UTC(newest.getUTCFullYear(), newest.getUTCMonth() - i, 1))
      months.push({
        key: `${d.getUTCFullYear()}-${d.getUTCMonth()}`,
        label: `${MONTH_ABBR[d.getUTCMonth()]} ${d.getUTCFullYear()}`,
        value: 0,
      })
    }
    for (const d of dated) {
      const m = months.find((x) => x.key === `${d.getUTCFullYear()}-${d.getUTCMonth()}`)
      if (m) m.value += 1
    }
    return months
  }, [filtered])

  const retrieval = useMemo(() => snapshotRetrievalEntries(meta), [meta])
  const newestRecordDate = lastUpdated ? formatIsoDate(lastUpdated.toISOString()) : null

  const clearAll = () => {
    onPqcFiltersChange([])
    onCategoryFiltersChange([])
    onSourceFiltersChange([])
    onVendorFiltersChange([])
    onMigrateCatFiltersChange([])
    onFilterTextChange('')
    setSearchFocus((n) => n + 1)
  }
  const activeFilters: ActiveFilter[] = [
    ...(isEsv
      ? []
      : pqcFilters.map((f) => ({
          id: `pqc-${f}`,
          label: `PQC: ${f}`,
          onClear: () => onPqcFiltersChange(pqcFilters.filter((x) => x !== f)),
        }))),
    ...categoryFilters.map((f) => ({
      id: `cat-${f}`,
      label: `Category: ${f}`,
      onClear: () => onCategoryFiltersChange(categoryFilters.filter((x) => x !== f)),
    })),
    ...sourceFilters.map((f) => ({
      id: `src-${f}`,
      label: `Source: ${f}`,
      onClear: () => onSourceFiltersChange(sourceFilters.filter((x) => x !== f)),
    })),
    ...vendorFilters.map((f) => ({
      id: `ven-${f}`,
      label: `Vendor: ${f}`,
      onClear: () => onVendorFiltersChange(vendorFilters.filter((x) => x !== f)),
    })),
    ...(isEsv
      ? []
      : migrateCatFilters.map((f) => ({
          id: `mc-${f}`,
          label: `Migrate category: ${migrateCategories.find(([id]) => id === f)?.[1] ?? f}`,
          onClear: () => onMigrateCatFiltersChange(migrateCatFilters.filter((x) => x !== f)),
        }))),
  ]

  const facets: FacetColumnGroup[] = [
    {
      id: 'status',
      title: 'Status',
      active: recordScope === 'all',
      items: [
        {
          id: 'current',
          label: 'Current only (Active / Validated)',
          pressed: recordScope === 'current',
          onToggle: () => onRecordScopeChange('current'),
        },
        {
          id: 'all',
          label: 'Include historical / archived',
          count: hiddenByScope > 0 ? hiddenByScope : undefined,
          pressed: recordScope === 'all',
          onToggle: (on: boolean) => onRecordScopeChange(on ? 'all' : 'current'),
        },
      ],
    },
    ...(isEsv
      ? []
      : [
          {
            id: 'pqc',
            title: 'PQC algorithm',
            active: pqcFilters.length > 0,
            items: PQC_ALGOS.map((a) => ({
              id: a,
              label: a,
              count: countWith({ pqc: [a] }),
              pressed: pqcFilters.includes(a),
              onToggle: () => onPqcFiltersChange(toggled(pqcFilters, a)),
            })),
          },
          {
            id: 'mcat',
            title: 'Migrate category',
            defaultOpen: false,
            active: migrateCatFilters.length > 0,
            items: migrateCategories.map(([id, name]) => ({
              id,
              label: name,
              count: countWith({ migrateCat: [id] }),
              pressed: migrateCatFilters.includes(id),
              onToggle: () => onMigrateCatFiltersChange(toggled(migrateCatFilters, id)),
            })),
          },
        ]),
    {
      id: 'category',
      title: 'Product category',
      defaultOpen: false,
      active: categoryFilters.length > 0,
      items: categories.map((c) => ({
        id: c,
        label: c,
        count: countWith({ category: [c] }),
        pressed: categoryFilters.includes(c),
        onToggle: () => onCategoryFiltersChange(toggled(categoryFilters, c)),
      })),
    },
    {
      id: 'source',
      title: 'Source',
      defaultOpen: false,
      active: sourceFilters.length > 0,
      items: sources.map((s) => ({
        id: s,
        label: s,
        count: countWith({ source: [s] }),
        pressed: sourceFilters.includes(s),
        onToggle: () => onSourceFiltersChange(toggled(sourceFilters, s)),
      })),
    },
    {
      id: 'vendor',
      title: 'Vendor',
      defaultOpen: false,
      active: vendorFilters.length > 0,
      children: (
        <FilterDropdown
          items={vendors}
          selectedId=""
          onSelect={() => undefined}
          multiSelectedIds={vendorFilters}
          onMultiSelect={onVendorFiltersChange}
          defaultLabel="Vendor"
          ariaLabel="Vendor"
          searchable
        />
      ),
    },
  ]

  const tileFor = (id: string, label: string) => ({
    id,
    label,
    value: typeCount(id).toLocaleString('en-GB'),
    action: 'See the list ›',
    pressed: certType === id,
    onSelect: () => onCertTypeChange(certType === id ? 'all' : id),
  })
  const tiles = (
    <StatTiles
      title="At a glance"
      hideTitle={false}
      aside={`from ${scopedData.length.toLocaleString('en-GB')} certification records`}
      tiles={[
        {
          ...tileFor('all', 'Certification records'),
          pressed: certType === 'all',
          onSelect: () => onCertTypeChange('all'),
        },
        tileFor('fips', 'FIPS 140-3'),
        tileFor('acvp', recordTypeLabel('ACVP')),
        tileFor('cc', 'Common Criteria'),
      ]}
    />
  )

  const main = (
    <>
      {monthBars.some((b) => b.value > 0) && (
        <ChartPanel
          title="Certifications by month verified"
          hideTitle={false}
          aside="last 12 months"
          layout="columns"
          bars={monthBars.map(({ label, value }) => ({ label, value }))}
          table={{
            columns: ['Month', 'Certifications'],
            rows: monthBars.map((b) => [b.label, b.value]),
          }}
          source=""
        />
      )}
      <DataTable
        title="Certification records"
        hideTitle={false}
        aside={
          onRefresh ? (
            <RoleButton
              emphasis="quiet"
              dense
              onClick={onRefresh}
              disabled={loading}
              title={
                retrieval.length > 0
                  ? `Reload the published snapshot (${retrievalSummary(retrieval, ', ')}). Certificate data is not fetched live from the certification bodies.`
                  : 'Reload the published snapshot. Certificate data is not fetched live from the certification bodies.'
              }
            >
              <RefreshCw
                size={14}
                aria-hidden="true"
                className={loading ? 'animate-spin' : undefined}
              />
              Reload this snapshot
            </RoleButton>
          ) : undefined
        }
        columns={columns}
        rows={filtered}
        getTag={(r) => r.id}
        onOpen={(id) => onSelectRecord(id)}
        openTag={selectedRecordId ?? null}
        sort={sort}
        onSort={onSort}
        pageSize={25}
        status={loading && data.length === 0 ? 'loading' : undefined}
        rowAttrs={(r) => ({ 'data-deeplink-id': r.id })}
        emptyThing="certification records"
        onClearFilters={activeFilters.length > 0 || filterText ? clearAll : undefined}
        caption="Certification records"
      />
    </>
  )

  const deadlineLines = Object.entries(TAB_FRAMEWORK_ID)
    .map(([id, frameworkId]) => {
      const fw = complianceFrameworks.find((f) => f.id === frameworkId)
      const line = fw ? frameworkDateLine(fw) : undefined
      if (!fw || !line || line.kind === 'none' || /^ongoing$/i.test(fw.deadline ?? '')) return null
      const label = REGISTER_TABS.find((t) => t.id === id)?.label ?? fw.label
      return `${label}: ${line.kind === 'published' ? line.text : `Deadline: ${fw.deadline}`}`
    })
    .filter(Boolean) as string[]

  const sections: ShapeSection[] = [
    {
      id: 'snapshot',
      title: 'About this snapshot',
      summary: 'Where the records come from, when they were retrieved and what they leave out',
      content: (
        <div className="flex flex-col gap-1.5 type-small text-muted-foreground">
          <p data-testid="records-snapshot-notice">{SNAPSHOT_NOTICE}</p>
          {(retrieval.length > 0 || newestRecordDate) && (
            <>
              <p data-testid="records-retrieval">
                {retrieval.length > 0 && retrievalSummary(retrieval)}
                {retrieval.length > 0 && newestRecordDate && ' · '}
                {newestRecordDate && `Newest record date: ${newestRecordDate}`}
              </p>
              <Expander compact title="What this means">
                When each source list was retrieved for this snapshot, and the date of the most
                recent certificate in it (not the retrieval date).
              </Expander>
            </>
          )}
          <p data-testid="records-scope-notice">
            <span className="font-semibold text-foreground">Scope:</span> {scopeNotice(meta)} PQC
            names on Common Criteria, EUCC and CSPN rows are named in the Security Target, not
            validated PQC support.
          </p>
          {recordScope === 'current' && hiddenByScope > 0 && (
            <p>
              Current only — {hiddenByScope.toLocaleString()} historical / archived record
              {hiddenByScope !== 1 ? 's' : ''} hidden.
            </p>
          )}
          {deadlineLines.length > 0 && <p>{deadlineLines.join(' · ')}</p>}
          {certType in TAB_RECORD_TYPE && !isEsv && (
            <p>{recordTypeDescription(TAB_RECORD_TYPE[certType])}</p>
          )}
          {isEsv && (
            <p data-testid="esv-tab-note">
              <span className="font-semibold text-foreground">Entropy source validations</span>{' '}
              (NIST CMVP, SP 800-90B) certify a noise source, not a module or an algorithm, and say
              nothing about post-quantum algorithms. The PQC and Migrate-category filters therefore
              do not apply on this tab. Every value comes from the NIST certificate page; NIST does
              not say whether a source is hardware or software, only whether its noise source is
              physical. Where a FIPS 140-3 module&apos;s Security Policy names its entropy
              certificates (read so far for modules that list a PQC algorithm), the module and the
              certificate link to each other.
            </p>
          )}
        </div>
      ),
    },
    {
      id: 'trend',
      title: 'PQC progress along the FIPS 140-3 track',
      summary: 'By month, from the records in the current scope',
      content: (
        <div className="flex flex-col gap-3" data-testid="records-reading-aids">
          <PqcCertificationTrendChart
            data={scopedData}
            asOf={lastUpdated ?? null}
            recordScope={recordScope}
          />
        </div>
      ),
    },
    {
      id: 'glossary',
      title: 'Glossary',
      summary: 'The terms these records use',
      content: <RecordsGlossaryStrip />,
    },
  ]

  return (
    <ComplianceTabFrame
      chrome={chrome}
      pills={{
        facetKey: 'register',
        label: 'Register',
        allLabel: 'All Records',
        facets: REGISTER_TABS.map((t) => ({ slug: t.id, label: t.label, count: typeCount(t.id) })),
        value: certType === 'all' ? null : certType,
        onChange: (slug) => onCertTypeChange(slug ?? 'all'),
        maxVisible: 4,
        extra: switcher,
      }}
      search={{
        value: filterText,
        onChange: onFilterTextChange,
        label: isEsv
          ? 'Search entropy sources, vendors or certificate # (E321)'
          : 'Search products, vendors, types or certificate #',
        focusToken: searchFocus,
      }}
      activeFilters={{ filters: activeFilters, onClearAll: clearAll }}
      tiles={tiles}
      facets={facets}
      facetsLabel="Filter the certification records"
      main={main}
      sections={sections}
      viewer={
        <CertificateViewerHost
          isOpen={!!openRecord}
          onClose={onCloseRecord}
          record={openRecord ?? null}
          entropy={entropyIndex}
        />
      }
    />
  )
}
