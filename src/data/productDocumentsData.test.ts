// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Product and vendor pages belong to Migrate, not to the Library. One collection per page, every
 * page hangs off a product or vendor the site shows, and a citation written before the move resolves.
 */
import { describe, expect, it } from 'vitest'
import { resolveMigrateLink } from '@/components/Migrate/Workbench/workbenchCatalog'
import { AI_DOCUMENTS } from './aiReferencesData'
import { findLibraryItemByRef, libraryData, resolveCitedLibraryItem } from './libraryData'
import type { LibraryItem } from './libraryData'
import { softwareData } from './migrateData'
import {
  PRODUCT_DOCUMENTS,
  PRODUCT_DOCUMENTS_FILE,
  documentsForProduct,
  documentsForVendor,
  productDocumentLink,
} from './productDocumentsData'
import { QUANTUM_DOCUMENTS } from './quantumReferencesData'
import { collectionReferencesForModule, findCollectionReference } from './referenceCollections'
import { getStandard } from './standardsRegistry'
import { vendorMap } from './vendorData'

function ids(items: LibraryItem[], out: Set<string> = new Set()): Set<string> {
  for (const it of items) {
    out.add(it.referenceId)
    if (it.children?.length) ids(it.children, out)
  }
  return out
}

const missing = (bad: (d: (typeof PRODUCT_DOCUMENTS)[number]) => boolean): string[] =>
  PRODUCT_DOCUMENTS.filter(bad).map((d) => d.referenceId)

describe('product and vendor pages', () => {
  it('load from their own dated file, each with a unique id, a title and a link', () => {
    expect(PRODUCT_DOCUMENTS_FILE).toMatch(/^product_documents_\d{8}(_r\d+)?\.csv$/)
    expect(PRODUCT_DOCUMENTS.length).toBeGreaterThan(0)
    expect(new Set(PRODUCT_DOCUMENTS.map((d) => d.referenceId)).size).toBe(PRODUCT_DOCUMENTS.length)
    expect(missing((d) => !d.title || !/^https?:\/\//.test(d.url))).toEqual([])
  })

  it('are not also in the Library, the AI list or the Quantum list', () => {
    const elsewhere = ids(libraryData)
    for (const d of [...AI_DOCUMENTS, ...QUANTUM_DOCUMENTS]) elsewhere.add(d.referenceId)
    expect(missing((d) => elsewhere.has(d.referenceId))).toEqual([])
  })

  it('name a product the catalog shows, or a registered vendor', () => {
    const products = new Set(softwareData.map((p) => p.productId))
    expect(missing((d) => !!d.productId && !products.has(d.productId))).toEqual([])
    expect(missing((d) => !d.productId && !vendorMap.has(d.vendorId))).toEqual([])
  })

  it('are listed with that product or vendor', () => {
    expect(
      missing(
        (d) =>
          !(
            d.productId ? documentsForProduct(d.productId) : documentsForVendor(d.vendorId)
          ).includes(d)
      )
    ).toEqual([])
  })
})

describe('citations follow the move to Migrate', () => {
  it.each(PRODUCT_DOCUMENTS.map((d) => [d.referenceId, d] as const))('%s resolves', (id, d) => {
    expect(findCollectionReference(id)?.collection).toBe('migrate')
    expect(getStandard(id).deepLink).toBe(productDocumentLink(d))
    expect(findLibraryItemByRef(id)).toMatchObject({ referenceId: id, documentTitle: d.title })
    expect(resolveCitedLibraryItem(id)?.referenceId).toBe(id)
  })

  it('the link of a page about a vendor opens that vendor, with or without a roadmap', () => {
    expect(
      missing((d) => {
        if (d.productId) return false
        const query = new URLSearchParams(productDocumentLink(d).split('?')[1])
        const opened = resolveMigrateLink((k) => query.get(k))
        return opened.vendorId !== d.vendorId || opened.notice !== null
      })
    ).toEqual([])
  })

  it('a page stays a reference of the lessons it names', () => {
    expect(
      missing((d) =>
        d.moduleIds.some(
          (m) => !collectionReferencesForModule(m).some((x) => x.id === d.referenceId)
        )
      )
    ).toEqual([])
  })
})
