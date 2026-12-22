// SPDX-License-Identifier: AGPL-3.0-only
//
// The record viewer (UX grammar part H) for a Migrate record: a vendor (its roadmap and its
// products) or a catalogue product. The Roadmaps, Replace and Plan tabs share it, so a record
// looks and acts the same wherever it opens.

import { useMemo, type ReactNode } from 'react'
import { roadmapByVendorId } from '@/data/vendorRoadmapData'
import {
  crossSourceEnrichmentForRoadmap,
  enrichmentByVendorId,
  enrichmentForRoadmap,
} from '@/data/vendorRoadmapEnrichmentData'
import { vendorMap, softwareData } from '@/data/migrateData'
import type { SoftwareItem } from '@/types/MigrateTypes'
import { useAskAssistant } from '@/hooks/useAskAssistant'
import { productQuestion, vendorQuestion } from '@/utils/askAssistantQuestions'
import {
  EmptyState,
  RecordViewer,
  goPath,
  verbLabel,
  type ViewerRecord,
} from '@/components/grammar'
import { VendorRoadmapPanel } from '../VendorRoadmapPanel'
import { ProductDetail } from './ProductDetail'
import { ProductDocumentsList } from './ProductDocumentsList'
import { VendorShippedPqc } from './VendorShippedPqc'
import { shippedPqcProducts } from './workbenchCatalog'
import { documentsForProduct, documentsForVendor } from '@/data/productDocumentsData'
import { productViewerRecord, vendorViewerRecord } from './migrateViewerRecords'
import { WorldLinkPill } from '@/components/World/WorldLinkPill'
import { hasWorldProduct, hasWorldVendor } from '@/components/World/worldCoverage'
import { worldGlobeVendorHref, worldProductHref } from '@/components/World/worldHref'

const PRODUCT_BY_ID = new Map(softwareData.map((p) => [p.productId, p]))

/** What a tag opens: a vendor with a roadmap card or a vendor of the catalogue, or a product. */
export function migrateRecordKind(tag: string | null): 'vendor' | 'product' | null {
  if (!tag) return null
  if (PRODUCT_BY_ID.has(tag)) return 'product'
  return vendorMap.has(tag) || roadmapByVendorId.has(tag) || enrichmentByVendorId.has(tag)
    ? 'vendor'
    : null
}

function recordFor(
  tag: string,
  productActions?: (product: SoftwareItem) => ReactNode
): ViewerRecord | null {
  const product = PRODUCT_BY_ID.get(tag)
  if (product)
    return productViewerRecord(product, {
      detail: (
        <div className="flex flex-col gap-3">
          {productActions?.(product)}
          {hasWorldProduct(product.productId) && (
            <div>
              <WorldLinkPill
                to={worldProductHref(product.productId)}
                title="Open the City building and service that uses this product"
                testId="migrate-product-world-link"
              />
            </div>
          )}
          <ProductDetail product={product} />
          <ProductDocumentsList documents={documentsForProduct(product.productId)} />
        </div>
      ),
    })
  if (migrateRecordKind(tag) !== 'vendor') return null
  const roadmaps = roadmapByVendorId.get(tag) ?? []
  const analyses = enrichmentByVendorId.get(tag) ?? []
  const website = vendorMap.get(tag)?.website
  const vendorInWorld = hasWorldVendor(tag)
  const vendorDocuments = documentsForVendor(tag)
  // No roadmap and no analysis: show what the vendor's products ship today, if anything.
  const shipped = roadmaps.length === 0 && analyses.length === 0 ? shippedPqcProducts(tag) : []
  return vendorViewerRecord(tag, {
    detail:
      roadmaps.length > 0 ||
      analyses.length > 0 ||
      shipped.length > 0 ||
      vendorInWorld ||
      vendorDocuments.length > 0 ? (
        <div className="flex flex-col gap-4">
          {vendorInWorld && (
            <div>
              <WorldLinkPill
                to={worldGlobeVendorHref(tag)}
                label="See headquarters on the World Globe"
                title="Open this vendor's site on the World Globe"
                testId="migrate-vendor-world-link"
              />
            </div>
          )}
          {roadmaps.length > 0 ? (
            roadmaps.map((r) => (
              <VendorRoadmapPanel
                key={r.compositeId}
                roadmap={r}
                enrichment={enrichmentForRoadmap(r.vendorId, r.roadmapUrl)}
                crossSource={crossSourceEnrichmentForRoadmap(r.vendorId, r.roadmapUrl)}
              />
            ))
          ) : analyses.length > 0 ? (
            <VendorRoadmapPanel roadmap={undefined} enrichment={analyses[0]} />
          ) : shipped.length > 0 ? (
            <VendorShippedPqc products={shipped} />
          ) : (
            <EmptyState thing="roadmaps" reason="not-recorded" />
          )}
          <ProductDocumentsList documents={vendorDocuments} />
        </div>
      ) : (
        <EmptyState thing="roadmaps" reason="not-recorded" />
      ),
    sourceAndTrust: website ? (
      <a
        href={website}
        target="_blank"
        rel="noopener noreferrer"
        className="type-small text-primary-legible underline underline-offset-2"
      >
        {verbLabel('source')}
      </a>
    ) : undefined,
  })
}

interface MigrateRecordViewerProps {
  /** The open record's tag (a product id or a vendor id), or null for closed. */
  tag: string | null
  /** Open another record (the related list) or close (null). */
  onOpen: (tag: string | null) => void
  /** Extra actions for a product record (for example Choose for the plan), above its detail. */
  productActions?: (product: SoftwareItem) => ReactNode
}

export function MigrateRecordViewer({ tag, onOpen, productActions }: MigrateRecordViewerProps) {
  const askAssistant = useAskAssistant()
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the actions are re-read when the tag changes, not on every render
  const record = useMemo(() => (tag ? recordFor(tag, productActions) : null), [tag])
  const openSource = useMemo(() => {
    if (!tag) return undefined
    const product = PRODUCT_BY_ID.get(tag)
    const href = product
      ? product.authoritativeSource?.trim() || product.repositoryUrl?.trim()
      : vendorMap.get(tag)?.website?.trim()
    return href ? { href, label: 'Open source' } : undefined
  }, [tag])
  return (
    <RecordViewer
      record={record}
      onClose={() => onOpen(null)}
      onAskAssistant={() => {
        if (!record) return
        const name = record.title ?? record.tag
        const ask = migrateRecordKind(record.tag) === 'vendor' ? vendorQuestion : productQuestion
        askAssistant(ask(name))
      }}
      openSource={openSource}
      onCopyLink={(t) => {
        void navigator.clipboard?.writeText(`${window.location.origin}${goPath(t)}`)
      }}
      onOpenRelated={onOpen}
    />
  )
}
