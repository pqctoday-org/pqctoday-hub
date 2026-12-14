// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Products — "which of the things I run are certified, and under which scheme?"
 *
 * Assembles a chain that already exists in the repo but has never been shown
 * in one place: the product catalogue, the certification cross-reference, and
 * the CMVP / ACVP / Common Criteria certificate behind each link.
 *
 * Inventory comes from `useMigrateSelectionStore.myProducts` — the list
 * /migrate already maintains. This page does not mint a second one.
 *
 * The Products view of Certified products, as the list shape: one table (block 2), Product, Vendor,
 * Certification, Status, Verified. A row opens the one record viewer (`?open=<product>`), whose
 * detail slot lists the certificates behind the row. The At a glance tiles are the four coverage
 * classes (each filters the table), the Inventory group is the facet column, and what the evidence
 * proves is a closed section. `CertifiedProductsTab` holds the Products | Certificates switch.
 */
import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import {
  Chip,
  DataTable,
  RecordViewer,
  StatTiles,
  ViewSwitch,
  goPath,
  type ActiveFilter,
  type DataColumn,
  type FacetColumnGroup,
  type ShapeSection,
  type ViewerRecord,
} from '@/components/grammar'
import { DeepLinkNotice } from '@/components/common/DeepLinkNotice'
import { useScrollToDeepLinkTarget } from '@/hooks/useScrollToDeepLinkTarget'
import { useAskAssistant } from '@/hooks/useAskAssistant'
import { productQuestion } from '@/utils/askAssistantQuestions'
import { formatDate } from '@/lib/format'
import { certsByProduct } from '@/data/certificationXrefData'
import { softwareData } from '@/data/migrateData'
import { productIndustryFacts } from '@/data/dimensionFacts'
import { useMigrateSelectionStore } from '@/store/useMigrateSelectionStore'
import type { CertificationXref, SoftwareItem } from '@/types/MigrateTypes'
import { recordTypeLabel } from '../recordSemantics'
import {
  COVERAGE_LABEL,
  buildProductRows,
  effectiveFipsStatus,
  formatProductsAside,
  isPqcCertificate,
  latestCertDate,
  matchesProductSearch,
  pqcEvidenceKind,
  pqcEvidenceLabel,
  productKey,
  productLifecycle,
  productVendors,
  summarizeCoverage,
  type ProductCertification,
} from './productsModel'
import { EvidenceClassLegend } from '../EvidenceClassLegend'
import { ComplianceTabFrame, type ComplianceChrome } from '../ComplianceTabFrame'
import { RECORD_TYPE_TABS, matchesCertType } from '../recordSemantics'
import { CertificatesView } from '../certificates/CertificatesView'

type CoverageClass = 'pqc' | 'mixed' | 'claim' | 'classical'

const COVERAGE_CLASSES: { id: CoverageClass; label: string }[] = [
  { id: 'pqc', label: 'PQC validation evidence' },
  { id: 'mixed', label: 'Mixed coverage' },
  { id: 'claim', label: 'Evaluated claim' },
  { id: 'classical', label: 'Classical only' },
]

const inClass = (r: ProductCertification, c: CoverageClass) =>
  c === 'claim' ? r.evaluatedClaimCount > 0 : r.coverage === c

interface ProductsTabProps {
  chrome: ComplianceChrome
  /** The Products | Certificates switch, drawn with the register pills. */
  switcher?: ReactNode
  certType: string
  onCertTypeChange: (type: string) => void
  /**
   * `?open=<productId>` (the old `?prod=` is still accepted): the product the viewer shows.
   * Opening a row pushes it (`onOpenProduct`); closing the viewer replaces it away
   * (`onCloseProduct`).
   */
  openProductId?: string | null
  onOpenProduct?: (id: string) => void
  onCloseProduct?: () => void
}

/** The catalogue item behind a row, by product id then by name (the catalogue is the source of the Verified date and FIPS status). */
const catalogueById = new Map(softwareData.map((s) => [s.productId, s]))
const catalogueByName = new Map(softwareData.map((s) => [s.softwareName, s]))
const catalogueItem = (row: ProductCertification): SoftwareItem | undefined =>
  catalogueById.get(row.productId) ?? catalogueByName.get(row.softwareName)

const schemeText = (row: ProductCertification) =>
  row.schemes
    .map((s) => `${recordTypeLabel(s.scheme)}${s.count > 1 ? ` ×${s.count}` : ''}`)
    .join(', ')

const evidenceText = (row: ProductCertification) =>
  row.coverage === 'mixed'
    ? `${row.pqcCount} PQC · ${row.classicalCount} classical`
    : row.coverage === 'none' && row.evaluatedClaimCount > 0
      ? 'Evaluated claim (not ACVP/CMVP)'
      : COVERAGE_LABEL[row.coverage]

const evidenceColor = {
  pqc: 'text-success-legible',
  mixed: 'text-warning',
  classical: 'text-status-error',
  none: 'text-muted-foreground',
} as const

const vendorText = (row: ProductCertification) => {
  const v = productVendors(row)
  return v.length > 2 ? `${v.slice(0, 2).join(', ')} +${v.length - 2}` : v.join(', ')
}

/** The Verified cell: the catalogue's verified date, or "Not yet reviewed" when it has none. */
function VerifiedChip({ item }: { item: SoftwareItem | undefined }) {
  const date = item?.lastVerifiedDate?.trim()
  return date ? (
    <Chip family="freshness" word="Verified" date={date} />
  ) : (
    <Chip family="source" word="Not yet reviewed" />
  )
}

/** Status: the lifecycle word (family 2), and the reconciled FIPS status. */
function StatusChips({ row, item }: { row: ProductCertification; item: SoftwareItem | undefined }) {
  const lifecycle = productLifecycle(row)
  const fipsStatus = effectiveFipsStatus(row, item?.fipsStatus)
  return (
    <span className="flex flex-wrap gap-1">
      {lifecycle && <Chip family="lifecycle" word={lifecycle} />}
      {fipsStatus && <Chip family="category" word={`FIPS: ${fipsStatus}`} />}
    </span>
  )
}

export function ProductsTab({
  chrome,
  switcher,
  certType,
  onCertTypeChange,
  openProductId = null,
  onOpenProduct,
  onCloseProduct,
}: ProductsTabProps) {
  const myProducts = useMigrateSelectionStore((s) => s.myProducts)
  const toggleMyProduct = useMigrateSelectionStore((s) => s.toggleMyProduct)
  const askAssistant = useAskAssistant()
  const [showAll, setShowAll] = useState(false)
  const [pqcOnly, setPqcOnly] = useState(false)
  const [coverage, setCoverage] = useState<CoverageClass | null>(null)
  const [query, setQuery] = useState('')
  const [searchFocus, setSearchFocus] = useState(0)

  const owned = useMemo(() => new Set(myProducts), [myProducts])
  const hasInventory = owned.size > 0

  const rows = useMemo(
    () => buildProductRows(certsByProduct, showAll || !hasInventory ? undefined : owned),
    [showAll, hasInventory, owned]
  )
  const needle = query.trim().toLowerCase()
  const matches = (r: ProductCertification, skip?: 'coverage' | 'register') =>
    (!pqcOnly || r.pqcCount > 0 || r.evaluatedClaimCount > 0) &&
    (skip === 'coverage' || !coverage || inClass(r, coverage)) &&
    (skip === 'register' ||
      certType === 'all' ||
      r.schemes.some((sc) => matchesCertType({ type: sc.scheme }, certType))) &&
    matchesProductSearch(r, needle)
  const visible = useMemo(
    () => rows.filter((r) => matches(r)),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- matches reads exactly these
    [rows, pqcOnly, coverage, certType, needle]
  )
  const totals = useMemo(() => summarizeCoverage(rows), [rows])

  // ── `?open=` ──────────────────────────────────────────────────────────
  // Every catalogue row, unfiltered — to tell "hidden by the inventory or
  // PQC-only view" (widen it) from "no such product" (say so).
  const allRows = useMemo(() => buildProductRows(certsByProduct), [])
  const [notice, setNotice] = useState<
    | { kind: 'widened'; message: string; before: { showAll: boolean; pqcOnly: boolean } }
    | { kind: 'not-found'; message: string }
    | null
  >(null)
  // The row the reader opened by hand is already on screen — no scroll.
  const [selfOpened, setSelfOpened] = useState<string | null>(null)
  const [scrollTarget, setScrollTarget] = useState<string | null>(null)
  // React to each NEW param value during render (the same pattern
  // useComplianceUrlState uses for `?framework=`), so a second link on the
  // mounted route is honoured too.
  const [lastProd, setLastProd] = useState<string | null>(null)
  if (openProductId !== lastProd) {
    setLastProd(openProductId)
    if (openProductId) {
      const target = allRows.find((r) => productKey(r) === openProductId)
      if (!target) {
        setNotice({
          kind: 'not-found',
          message: `No product with the ID “${openProductId}” has certification records here — it may have been renamed or removed from the catalogue.`,
        })
      } else {
        const hiddenByInventory = !rows.some((r) => productKey(r) === openProductId)
        const hiddenByPqc = pqcOnly && target.pqcCount === 0 && target.evaluatedClaimCount === 0
        if (hiddenByInventory || hiddenByPqc) {
          const why = [
            hiddenByInventory ? 'your inventory view' : null,
            hiddenByPqc ? 'the PQC-evidence-only filter' : null,
          ]
            .filter(Boolean)
            .join(' and ')
          setNotice({
            kind: 'widened',
            message: `Showing ${target.softwareName} — it was hidden by ${why}, so that was relaxed to show it.`,
            before: { showAll, pqcOnly },
          })
          if (hiddenByInventory) setShowAll(true)
          if (hiddenByPqc) setPqcOnly(false)
        } else {
          setNotice(null)
        }
        // A coverage or register choice that hides the product is relaxed too.
        if (coverage && !inClass(target, coverage)) setCoverage(null)
        if (openProductId !== selfOpened) setScrollTarget(openProductId)
      }
    }
  }
  useScrollToDeepLinkTarget(
    scrollTarget,
    scrollTarget ? `[data-record-tag="${CSS.escape(scrollTarget)}"]` : null
  )

  const openRow = openProductId
    ? (allRows.find((r) => productKey(r) === openProductId) ?? null)
    : null
  const openIndex = scrollTarget ? visible.findIndex((r) => productKey(r) === scrollTarget) : -1

  const open = (key: string) => {
    setSelfOpened(key)
    onOpenProduct?.(key)
  }

  const columns: DataColumn<ProductCertification>[] = [
    {
      key: 'product',
      header: 'Product',
      render: (r) => <span className="type-body font-semibold">{r.softwareName}</span>,
      phone: 'title',
      phoneText: (r) => r.softwareName,
    },
    {
      key: 'vendor',
      header: 'Vendor',
      render: (r) => vendorText(r),
      phone: 'meta',
      phoneText: vendorText,
    },
    {
      key: 'certification',
      header: 'Certification',
      render: (r) => (
        <span className="flex flex-wrap items-center gap-1">
          {r.schemes.map((s) => (
            <Chip
              key={s.scheme}
              family="category"
              word={`${recordTypeLabel(s.scheme)}${s.count > 1 ? ` ×${s.count}` : ''}`}
            />
          ))}
          <span className={`type-small ${evidenceColor[r.coverage]}`}>{evidenceText(r)}</span>
        </span>
      ),
      phone: 'meta',
      phoneText: (r) => [schemeText(r), evidenceText(r)].filter(Boolean).join(' · '),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusChips row={r} item={catalogueItem(r)} />,
      phone: 'status',
    },
    {
      key: 'verified',
      header: 'Verified',
      render: (r) => <VerifiedChip item={catalogueItem(r)} />,
    },
  ]

  const onCopyLink = useCallback((tag: string) => {
    try {
      void navigator.clipboard?.writeText(`${window.location.origin}${goPath(tag)}`)
    } catch {
      /* the clipboard can be blocked; the address bar still holds the link */
    }
  }, [])

  const viewerRecord: ViewerRecord | null = openRow ? productViewerRecord(openRow) : null

  const euccCatalogueEmpty = useMemo(
    () =>
      !allRows.some((r) => r.schemes.some((sc) => matchesCertType({ type: sc.scheme }, 'eucc'))),
    [allRows]
  )
  const registerCount = (id: string) =>
    rows.filter(
      (r) =>
        matches(r, 'register') &&
        (id === 'all' || r.schemes.some((sc) => matchesCertType({ type: sc.scheme }, id)))
    ).length
  const classCount = (c: CoverageClass) =>
    rows.filter((r) => matches(r, 'coverage') && inClass(r, c)).length

  const clearAll = () => {
    setPqcOnly(false)
    setCoverage(null)
    setQuery('')
    onCertTypeChange('all')
    setSearchFocus((n) => n + 1)
  }
  const activeFilters: ActiveFilter[] = [
    ...(pqcOnly
      ? [{ id: 'pqc', label: 'Inventory: PQC evidence only', onClear: () => setPqcOnly(false) }]
      : []),
    ...(coverage
      ? [
          {
            id: 'coverage',
            label: `Coverage: ${COVERAGE_CLASSES.find((c) => c.id === coverage)?.label}`,
            onClear: () => setCoverage(null),
          },
        ]
      : []),
  ]

  const facets: FacetColumnGroup[] = [
    {
      id: 'inventory',
      title: 'Inventory',
      active: pqcOnly || (hasInventory && !showAll),
      items: [
        {
          id: 'catalogue',
          label: 'All catalogue',
          count: allRows.length,
          pressed: showAll || !hasInventory,
          onToggle: () => setShowAll(true),
        },
        ...(hasInventory
          ? [
              {
                id: 'mine',
                label: 'My products',
                count: owned.size,
                pressed: !showAll,
                onToggle: () => setShowAll(false),
              },
            ]
          : []),
        {
          id: 'pqc-only',
          label: 'PQC evidence only',
          pressed: pqcOnly,
          onToggle: setPqcOnly,
        },
      ],
    },
    ...(hasInventory
      ? []
      : [
          {
            id: 'inventory-note',
            title: 'Your products',
            children: (
              <p className="type-small text-muted-foreground">
                You haven&apos;t marked anything as yours yet, so this shows the whole catalogue.
                Pick your products on{' '}
                <Link to="/migrate" className="text-primary-legible underline underline-offset-2">
                  Migrate
                </Link>{' '}
                and this narrows to them.
              </p>
            ),
          },
        ]),
    ...(euccCatalogueEmpty && registerCount('eucc') === 0
      ? [
          {
            id: 'eucc-note',
            title: 'EUCC (ENISA): 0',
            children: (
              <p className="type-small text-muted-foreground">
                EUCC scheme launched in 2025; no ENISA PQC certificates published yet.
              </p>
            ),
          },
        ]
      : []),
  ]

  const coverageTileCounts = COVERAGE_CLASSES.map((c) => ({
    ...c,
    count: classCount(c.id),
  }))
  const coverageTileSum = coverageTileCounts.reduce((sum, c) => sum + c.count, 0)
  const hasMultiSchemeOverlap =
    coverageTileSum > totals.products || rows.some((r) => r.schemes.length > 1)

  const tiles = (
    <StatTiles
      title="At a glance"
      hideTitle={false}
      aside={formatProductsAside(totals, hasMultiSchemeOverlap)}
      info="This Products view counts catalogue products cross-referenced to certificates; switch to Certificates for the full certificate register counted in the page header. Because a single product can hold certificates under multiple schemes (e.g. NIST CAVP plus Common Criteria), tile and register counts can sum to more than the unique product total."
      tiles={coverageTileCounts.map((c) => ({
        id: c.id,
        label: c.label,
        value: c.count.toLocaleString('en-GB'),
        action: 'See the list ›',
        pressed: coverage === c.id,
        onSelect: () => setCoverage(coverage === c.id ? null : c.id),
      }))}
    />
  )

  const main = (
    <DataTable
      key={scrollTarget ?? 'products'}
      title="Products"
      hideTitle={false}
      columns={columns}
      rows={visible}
      getTag={productKey}
      onOpen={open}
      openTag={openProductId}
      pageSize={openIndex >= 25 ? Math.ceil((openIndex + 1) / 25) * 25 : 25}
      emptyThing="products"
      onClearFilters={
        activeFilters.length > 0 || certType !== 'all' || query ? clearAll : undefined
      }
    />
  )

  const sections: ShapeSection[] = [
    {
      id: 'evidence',
      title: 'What the evidence proves',
      summary: 'Algorithm validation, module validation, evaluated claim, no reviewed evidence',
      count: 4,
      content: <EvidenceClassLegend />,
    },
  ]

  return (
    <ComplianceTabFrame
      chrome={chrome}
      notice={
        notice || (certType === 'eucc' && euccCatalogueEmpty && registerCount('eucc') === 0) ? (
          <div className="flex flex-col gap-2">
            {notice && (
              <div data-notice>
                <DeepLinkNotice
                  kind={notice.kind}
                  message={notice.message}
                  onUndo={
                    notice.kind === 'widened'
                      ? () => {
                          setShowAll(notice.before.showAll)
                          setPqcOnly(notice.before.pqcOnly)
                          setNotice(null)
                        }
                      : undefined
                  }
                  onDismiss={() => {
                    if (notice.kind === 'not-found') onCloseProduct?.()
                    setNotice(null)
                  }}
                />
              </div>
            )}
            {certType === 'eucc' && euccCatalogueEmpty && registerCount('eucc') === 0 && (
              <p
                data-testid="eucc-zero-note"
                className="type-small rounded-xl border border-border bg-muted/40 px-3 py-2 text-muted-foreground"
              >
                EUCC (ENISA): 0 — the EUCC scheme launched in 2025; no ENISA PQC certificates have
                been published yet.
              </p>
            )}
          </div>
        ) : undefined
      }
      pills={{
        facetKey: 'register',
        label: 'Register',
        allLabel: 'All Records',
        facets: RECORD_TYPE_TABS.filter((t) => t.id !== 'all').map((t) => ({
          slug: t.id,
          label: t.label,
          count: registerCount(t.id),
        })),
        value: certType === 'all' ? null : certType,
        onChange: (slug) => onCertTypeChange(slug ?? 'all'),
        maxVisible: 4,
        extra: switcher,
      }}
      search={{
        value: query,
        onChange: setQuery,
        label: 'Search products',
        focusToken: searchFocus,
      }}
      activeFilters={{ filters: activeFilters, onClearAll: clearAll }}
      tiles={tiles}
      facets={facets}
      facetsLabel="Filter the products"
      main={main}
      sections={sections}
      viewer={
        <RecordViewer
          record={viewerRecord}
          onClose={() => onCloseProduct?.()}
          onAskAssistant={() => openRow && askAssistant(productQuestion(openRow.softwareName))}
          openSource={(() => {
            if (!openRow) return undefined
            const item = catalogueItem(openRow)
            const href =
              item?.authoritativeSource?.trim() ||
              item?.repositoryUrl?.trim() ||
              openRow.certificates[0]?.certLink?.trim()
            return href ? { href, label: 'Open document' } : undefined
          })()}
          onCopyLink={onCopyLink}
          onSave={toggleMyProduct}
          onOpenRelated={() => undefined}
        />
      }
    />
  )
}

/** The record the one viewer opens for a product: the certificates behind the row go in its detail slot (V6). */
function productViewerRecord(row: ProductCertification): ViewerRecord {
  const item = catalogueItem(row)
  const lifecycle = productLifecycle(row)
  const verified = item?.lastVerifiedDate?.trim() || null
  const vendors = vendorText(row)
  const fipsStatus = effectiveFipsStatus(row, item?.fipsStatus)
  return {
    tag: productKey(row),
    typeLabel: 'Product',
    status: lifecycle ? { family: 'lifecycle', word: lifecycle } : undefined,
    title: row.softwareName,
    issuedBy: vendors || undefined,
    date: latestCertDate(row) ? formatDate(latestCertDate(row)!, 'day') : undefined,
    summary: item?.productBrief?.trim() || undefined,
    provenance: {
      reviewed: verified !== null,
      verified,
      sourceHref: item?.authoritativeSource?.startsWith('http')
        ? item.authoritativeSource
        : undefined,
    },
    facts: [
      { key: 'certification', value: schemeText(row) },
      { key: 'coverage', value: evidenceText(row) },
      ...(fipsStatus ? [{ key: 'fips_status', value: fipsStatus }] : []),
      ...(item ? productIndustryFacts(item) : []),
    ],
    detail: (
      <ul
        data-testid="product-certificates"
        className="rounded-xl border border-border bg-card divide-y divide-border"
      >
        {row.certificates.map((cert) => (
          <CertificateRow key={cert.certId} cert={cert} />
        ))}
      </ul>
    ),
  }
}

function CertificateRow({ cert }: { cert: CertificationXref }) {
  const pqc = isPqcCertificate(cert)
  const evidenceKind = pqcEvidenceKind(cert)
  const namesPqc = evidenceKind !== 'none'
  return (
    <li
      className={`border-l-[3px] px-4 py-2.5 ${
        pqc ? 'border-status-success' : namesPqc ? 'border-status-warning' : 'border-status-error'
      }`}
    >
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <Chip family="category" word={recordTypeLabel(cert.certType)} />
        <code className="type-code text-muted-foreground">{cert.certId}</code>
        {cert.certLink && (
          <a
            href={cert.certLink}
            target="_blank"
            rel="noopener noreferrer"
            className="type-small text-primary-legible underline underline-offset-2"
          >
            Source ›
          </a>
        )}
      </div>
      <p className="type-small text-muted-foreground">
        {cert.certProduct}
        {cert.certVendor ? ` · ${cert.certVendor}` : ''}
        {cert.certDate ? ` · ${formatDate(cert.certDate, 'day')}` : ''}
      </p>
      <p className="type-small font-semibold">
        {namesPqc ? `${pqcEvidenceLabel(cert)}: ${cert.pqcAlgorithms}` : pqcEvidenceLabel(cert)}
      </p>
    </li>
  )
}

type CertifiedList = 'products' | 'certificates'

/**
 * Certified products (decision 71): the Products view, or the certificate register behind a
 * Products | Certificates switch (`?list=certificates`; an old `?tab=records` link opens it).
 */
export function CertifiedProductsTab({
  list,
  onListChange,
  products,
  certificates,
}: {
  list: CertifiedList
  onListChange: (list: CertifiedList) => void
  products: Omit<ProductsTabProps, 'switcher'>
  certificates: Omit<React.ComponentProps<typeof CertificatesView>, 'switcher'>
}) {
  const switcher = (
    <ViewSwitch
      label="List"
      options={[
        { value: 'products', label: 'Products' },
        { value: 'certificates', label: 'Certificates' },
      ]}
      value={list}
      onChange={onListChange}
    />
  )
  return list === 'certificates' ? (
    <CertificatesView {...certificates} switcher={switcher} />
  ) : (
    <ProductsTab {...products} switcher={switcher} />
  )
}
