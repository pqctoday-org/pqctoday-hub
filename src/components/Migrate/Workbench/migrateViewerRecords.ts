// SPDX-License-Identifier: AGPL-3.0-only
//
// Turns a vendor or a catalogue product into the one record viewer's record (UX grammar part H).
// Pure: the page decides what goes in the detail slot (V6) and which records the viewer links to.

import type { ReactNode } from 'react'
import type { RelatedItem, ViewerFact, ViewerRecord } from '@/components/grammar'
import { vendorMap } from '@/data/migrateData'
import { productIndustryFacts } from '@/data/dimensionFacts'
import { roadmapByVendorId } from '@/data/vendorRoadmapData'
import type { SoftwareItem } from '@/types/MigrateTypes'
import { productSupportWord } from './productStatus'
import { productsForVendor, shippedPqcProducts } from './workbenchCatalog'
import { roadmapVendorName } from './workbenchCatalog'
import { vendorSupportWord } from './roadmapEntries'

const clean = (v: string | undefined | null): string | undefined => {
  const t = (v ?? '').trim()
  return t || undefined
}

export interface VendorRecordParts {
  /** V6: the type detail panel. */
  detail?: ReactNode
  /** V7: Source & trust. */
  sourceAndTrust?: ReactNode
}

/** The viewer record of a vendor: its tag is the vendor id. */
export function vendorViewerRecord(vendorId: string, parts: VendorRecordParts = {}): ViewerRecord {
  const vendor = vendorMap.get(vendorId)
  const roadmaps = roadmapByVendorId.get(vendorId) ?? []
  const products = productsForVendor(vendorId)
  // A vendor with no roadmap row is still reviewed when its PQC products are: their verified
  // catalogue rows (and the proof they cite) stand as the vendor's provenance.
  const shipped =
    roadmaps.length === 0
      ? shippedPqcProducts(vendorId).filter(
          (p) => /^verified/i.test(p.verificationStatus || '') && clean(p.lastVerifiedDate)
        )
      : []
  const verified =
    (roadmaps.length > 0
      ? roadmaps.map((r) => r.lastVerifiedDate)
      : shipped.map((p) => p.lastVerifiedDate)
    )
      .filter(Boolean)
      .sort()
      .at(-1) ?? null
  const sourceHref = roadmaps[0]?.roadmapUrl ?? shipped.map((p) => clean(p.proofUrl)).find(Boolean)
  const facts: ViewerFact[] = []
  if (clean(vendor?.hqCountry)) facts.push({ key: 'hq_country', value: vendor!.hqCountry })
  if (clean(vendor?.vendorType)) facts.push({ key: 'vendor_type', value: vendor!.vendorType })
  const related: RelatedItem[] = products.map((p) => ({
    tag: p.productId,
    title: p.softwareName,
    type: 'product',
  }))
  return {
    tag: vendorId,
    typeLabel: 'Vendor',
    status: { family: 'support', word: vendorSupportWord(products) },
    title: roadmapVendorName(vendorId),
    summary: clean(roadmaps[0]?.coverageNotes),
    provenance: { reviewed: verified !== null, verified, sourceHref },
    facts,
    detail: parts.detail,
    sourceAndTrust: parts.sourceAndTrust,
    related,
  }
}

/** The viewer record of a catalogue product: its tag is the product id. */
export function productViewerRecord(
  product: SoftwareItem,
  parts: VendorRecordParts = {}
): ViewerRecord {
  const vendor = product.vendorId ? vendorMap.get(product.vendorId) : undefined
  const verified = clean(product.lastVerifiedDate) ?? null
  const facts: ViewerFact[] = []
  if (clean(product.categoryName)) facts.push({ key: 'category_name', value: product.categoryName })
  if (clean(product.licenseType)) facts.push({ key: 'license_type', value: product.licenseType })
  facts.push(...productIndustryFacts(product))
  const related: RelatedItem[] = product.vendorId
    ? [
        {
          tag: product.vendorId,
          title: vendor?.vendorDisplayName || vendor?.vendorName || product.vendorId,
          type: 'vendor',
        },
      ]
    : []
  return {
    tag: product.productId,
    typeLabel: 'Product',
    status: { family: 'support', word: productSupportWord(product) },
    title: product.softwareName,
    issuedBy: vendor?.vendorDisplayName || vendor?.vendorName,
    summary: clean(product.productBrief),
    provenance: {
      reviewed: /^verified/i.test(product.verificationStatus || '') && verified !== null,
      verified,
      sourceHref: clean(product.productBriefUrl),
    },
    facts,
    detail: parts.detail,
    sourceAndTrust: parts.sourceAndTrust,
    related,
  }
}
