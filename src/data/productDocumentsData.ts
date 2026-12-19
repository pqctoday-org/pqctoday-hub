// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The product and vendor pages that lessons cite: documentation, releases, announcements, source
 * code, certificates and roadmaps. They belong to Migrate, not to the Library: each names the
 * Migrate product it is about, or the vendor when it is about no single product.
 *
 * product_documents_MMDDYYYY.csv: one row per page. A page moved from the Library keeps its
 * reference id (origin "library"), so a citation written as a Library id still resolves.
 */
import { loadLatestCSV, splitSemicolon } from './csvUtils'
import { filterActive } from './loaderUtils'

export const PRODUCT_DOCUMENT_KINDS = {
  docs: 'Product documentation',
  release: 'Release notes',
  announcement: 'Vendor announcement',
  software: 'Source code',
  certificate: 'Product certificate',
  roadmap: 'Vendor roadmap',
} as const
export type ProductDocumentKind = keyof typeof PRODUCT_DOCUMENT_KINDS

const isKind = (v: string): v is ProductDocumentKind => Object.hasOwn(PRODUCT_DOCUMENT_KINDS, v)

export interface ProductDocument {
  referenceId: string
  title: string
  url: string
  publisher: string
  /** YYYY, YYYY-MM or YYYY-MM-DD, as the page gives it. */
  date: string
  /** What the page is, in words. */
  kind: string
  /** The document type on record, such as "Industry Report"; empty when none was given. */
  documentType: string
  productId: string
  vendorId: string
  summary: string
  /** The Learn modules this page is a reference for. */
  moduleIds: string[]
  localFile: string
  trustedSourceId: string
  origin: 'library' | 'migrate-list'
  status: string
}

interface RawProductDocument {
  reference_id: string
  document_title: string
  download_url: string
  authors_or_organization: string
  initial_publication_date: string
  document_type: string
  product_id: string
  vendor_id: string
  document_kind: string
  short_description: string
  module_ids: string
  local_file: string
  trusted_source_id: string
  origin: string
  status: string
  deprecated_at: string
  deprecated_reason: string
}

export function toProductDocument(r: RawProductDocument): ProductDocument | null {
  const referenceId = r.reference_id?.trim()
  const kind = r.document_kind?.trim() ?? ''
  const productId = r.product_id?.trim() ?? ''
  const vendorId = r.vendor_id?.trim() ?? ''
  if (!referenceId || !isKind(kind) || !(productId || vendorId)) return null
  return {
    referenceId,
    title: r.document_title?.trim() ?? '',
    url: r.download_url?.trim() ?? '',
    publisher: r.authors_or_organization?.trim() ?? '',
    date: r.initial_publication_date?.trim() ?? '',
    // eslint-disable-next-line security/detect-object-injection -- isKind checked the key
    kind: PRODUCT_DOCUMENT_KINDS[kind],
    documentType: r.document_type?.trim() ?? '',
    productId,
    vendorId,
    summary: r.short_description?.trim() ?? '',
    moduleIds: splitSemicolon(r.module_ids),
    localFile: r.local_file?.trim() ?? '',
    trustedSourceId: r.trusted_source_id?.trim() ?? '',
    origin: r.origin?.trim() === 'library' ? 'library' : 'migrate-list',
    status: r.status?.trim() || 'active',
  }
}

const docs = loadLatestCSV<RawProductDocument, ProductDocument>(
  import.meta.glob('./product_documents_*.csv', { query: '?raw', import: 'default', eager: true }),
  /product_documents_(\d{2})(\d{2})(\d{4})(?:_r(\d+))?\.csv$/,
  toProductDocument
)

export const PRODUCT_DOCUMENTS: ProductDocument[] = filterActive(docs.data)
export const PRODUCT_DOCUMENTS_FILE = docs.metadata?.filename ?? null

/** Where a page opens: its product in Migrate, or its vendor's roadmap. */
export const productDocumentLink = (d: Pick<ProductDocument, 'productId' | 'vendorId'>): string =>
  d.productId
    ? `/migrate?product=${encodeURIComponent(d.productId)}`
    : `/migrate?tab=roadmaps&vendor=${encodeURIComponent(d.vendorId)}`

/** The pages recorded for one Migrate product. */
export const documentsForProduct = (productId: string): ProductDocument[] =>
  PRODUCT_DOCUMENTS.filter((d) => d.productId === productId)

/** The pages recorded for a vendor and no single product. */
export const documentsForVendor = (vendorId: string): ProductDocument[] =>
  PRODUCT_DOCUMENTS.filter((d) => !d.productId && d.vendorId === vendorId)
