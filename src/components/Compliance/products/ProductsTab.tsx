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
 * One table (block 2): Product, Vendor, Certification, Status, Verified. A row opens the one
 * record viewer (`?open=<product>`), whose detail slot lists the certificates behind the row.
 */
import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router'
import {
  Chip,
  DataTable,
  FacetPill,
  ListFooter,
  RecordViewer,
  goPath,
  type DataColumn,
  type ViewerRecord,
} from '@/components/grammar'
import { DeepLinkNotice } from '@/components/common/DeepLinkNotice'
import { useScrollToDeepLinkTarget } from '@/hooks/useScrollToDeepLinkTarget'
import { useAskAssistant } from '@/hooks/useAskAssistant'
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
  isPqcCertificate,
  latestCertDate,
  pqcEvidenceKind,
  pqcEvidenceLabel,
  productKey,
  productLifecycle,
  productVendors,
  summarizeCoverage,
  type ProductCertification,
} from './productsModel'
import { EvidenceClassLegend } from '../EvidenceClassLegend'

interface ProductsTabProps {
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

/** Status: the lifecycle word (family 2), and the FIPS status when the catalogue holds one. */
function StatusChips({ row, item }: { row: ProductCertification; item: SoftwareItem | undefined }) {
  const lifecycle = productLifecycle(row)
  return (
    <span className="flex flex-wrap gap-1">
      {lifecycle && <Chip family="lifecycle" word={lifecycle} />}
      {item?.fipsStatus && <Chip family="category" word={`FIPS: ${item.fipsStatus}`} />}
    </span>
  )
}

export function ProductsTab({
  openProductId = null,
  onOpenProduct,
  onCloseProduct,
}: ProductsTabProps = {}) {
  const myProducts = useMigrateSelectionStore((s) => s.myProducts)
  const toggleMyProduct = useMigrateSelectionStore((s) => s.toggleMyProduct)
  const askAssistant = useAskAssistant()
  const [showAll, setShowAll] = useState(false)
  const [pqcOnly, setPqcOnly] = useState(false)

  const owned = useMemo(() => new Set(myProducts), [myProducts])
  const hasInventory = owned.size > 0

  const rows = useMemo(
    () => buildProductRows(certsByProduct, showAll || !hasInventory ? undefined : owned),
    [showAll, hasInventory, owned]
  )
  const visible = useMemo(
    () => (pqcOnly ? rows.filter((r) => r.pqcCount > 0 || r.evaluatedClaimCount > 0) : rows),
    [rows, pqcOnly]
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
          <span className="type-small text-muted-foreground">
            {r.coverage === 'mixed'
              ? `${r.pqcCount} PQC · ${r.classicalCount} classical`
              : COVERAGE_LABEL[r.coverage]}
          </span>
        </span>
      ),
      phone: 'meta',
      phoneText: schemeText,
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

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="type-eyebrow">Inventory</span>
          {hasInventory && (
            <FacetPill
              label={`My products (${owned.size})`}
              pressed={!showAll}
              onToggle={(on) => setShowAll(!on)}
            />
          )}
          <FacetPill label="PQC evidence only" pressed={pqcOnly} onToggle={setPqcOnly} />
        </div>

        <p className="text-xs text-muted-foreground">
          <span className="font-semibold text-foreground">{totals.products}</span> product
          {totals.products === 1 ? '' : 's'} with{' '}
          <span className="font-semibold text-foreground">{totals.certificates}</span> certificate
          {totals.certificates === 1 ? '' : 's'} — {totals.byCoverage.pqc} with PQC validation
          evidence, {totals.byCoverage.mixed} mixed, {totals.evaluatedClaims} evaluation record
          {totals.evaluatedClaims === 1 ? '' : 's'} naming PQC, and {totals.byCoverage.classical}{' '}
          classical only.
        </p>

        {!hasInventory && (
          <p className="text-[11px] text-muted-foreground">
            You haven&apos;t marked anything as yours yet, so this shows the whole catalogue. Pick
            your products on{' '}
            <Link to="/migrate" className="text-primary hover:underline">
              Migrate
            </Link>{' '}
            and this narrows to them.
          </p>
        )}
      </div>

      <EvidenceClassLegend />

      {notice && (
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
      )}

      <DataTable
        title="Products"
        columns={columns}
        rows={visible}
        getTag={productKey}
        onOpen={open}
        openTag={openProductId}
        emptyThing="products"
        activeFilter={pqcOnly ? 'PQC evidence only' : undefined}
        onClearFilters={pqcOnly ? () => setPqcOnly(false) : undefined}
      />
      <ListFooter shown={visible.length} total={visible.length} />

      <RecordViewer
        record={viewerRecord}
        onClose={() => onCloseProduct?.()}
        onAskAssistant={() => openRow && askAssistant(openRow.softwareName)}
        onCopyLink={onCopyLink}
        onSave={toggleMyProduct}
        onOpenRelated={() => undefined}
      />
    </div>
  )
}

/** The record the one viewer opens for a product: the certificates behind the row go in its detail slot (V6). */
function productViewerRecord(row: ProductCertification): ViewerRecord {
  const item = catalogueItem(row)
  const lifecycle = productLifecycle(row)
  const verified = item?.lastVerifiedDate?.trim() || null
  const vendors = vendorText(row)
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
      { key: 'coverage', value: COVERAGE_LABEL[row.coverage] },
      ...(item?.fipsStatus ? [{ key: 'fips_status', value: item.fipsStatus }] : []),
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
