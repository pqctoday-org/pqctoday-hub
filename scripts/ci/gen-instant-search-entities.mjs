// SPDX-License-Identifier: AGPL-3.0-only
/**
 * gen-instant-search-entities — generate a compact, active-only entity list for
 * ⌘K instant cold-start search (frameworks, products, vendors, Library, AI, and
 * Quantum documents) without bundling raw multi-megabyte CSVs.
 *
 * Uses the same ids, source names, and links as the search corpus so full
 * search results deduplicate cleanly against instant hits (vendors use
 * `/migrate?vendor=<id>`).
 *
 *   node scripts/ci/gen-instant-search-entities.mjs           # (re)generate
 *   node scripts/ci/gen-instant-search-entities.mjs --check   # exit 1 if stale
 */
import { readFileSync, readdirSync, writeFileSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
import Papa from 'papaparse'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const DATA = join(ROOT, 'src', 'data')
const OUT = join(DATA, 'generated', 'instantSearchEntities.generated.json')

function latestCsv(prefix) {
  const re = new RegExp(`^${prefix}_(\\d{2})(\\d{2})(\\d{4})(?:_r(\\d+))?\\.csv$`)
  let best = null
  for (const file of readdirSync(DATA)) {
    const m = file.match(re)
    if (!m) continue
    const key = `${m[3]}${m[1]}${m[2]}${(m[4] ?? '0').padStart(3, '0')}`
    if (!best || key > best.key) best = { key, file }
  }
  if (!best) throw new Error(`no ${prefix}_*.csv found`)
  return best.file
}

function parseCsv(file) {
  const text = readFileSync(join(DATA, file), 'utf8').replace(/^\uFEFF/, '')
  return Papa.parse(text, { header: true, skipEmptyLines: true }).data
}

function isActive(row) {
  const s = String(row.status ?? 'active')
    .trim()
    .toLowerCase()
  return !s || s === 'active'
}

function clean(v) {
  return String(v ?? '')
    .replace(/\s+/g, ' ')
    .trim()
}

function slug(v) {
  return clean(v)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const complianceFile = latestCsv('compliance')
const catalogFile = latestCsv('pqc_product_catalog')
const vendorsFile = latestCsv('vendors')
const libraryFile = latestCsv('library')
const aiDocsFile = latestCsv('ai_documents')
const quantumDocsFile = latestCsv('quantum_documents')
const productDocsFile = latestCsv('product_documents')

/**
 * Compact tuple format: [source, id, title, acronym, link]
 * Keeps the generated JSON small (~400 KB raw, ~100 KB compressed).
 */
const byId = new Map()
const add = (source, id, title, acronym, link) => {
  if (!id || !title || !link || byId.has(id)) return
  byId.set(id, [source, id, title, acronym, link])
}

// 1. Frameworks (compliance)
for (const r of parseCsv(complianceFile)) {
  if (!isActive(r)) continue
  const id = clean(r.id)
  const label = clean(r.label) || id
  if (!id || !label) continue
  const acronym = id.toLowerCase() !== label.toLowerCase() ? id : ''
  add(
    'compliance',
    `compliance-${id}`,
    label,
    acronym,
    `/compliance?framework=${encodeURIComponent(id)}`
  )
}

// 2. Products (migrate)
for (const r of parseCsv(catalogFile)) {
  if (!isActive(r)) continue
  const name = clean(r.software_name)
  if (!name) continue
  const productId = clean(r.product_id)
  const chunkId = productId ? `software-${productId}` : `software-${slug(name)}`
  const formerNames = clean(r.former_names)
    .split(';')
    .map((n) => n.trim())
    .filter(Boolean)
    .join('; ')
  add(
    'migrate',
    chunkId,
    name,
    formerNames,
    `/migrate?product=${encodeURIComponent(productId || name)}`
  )
}

// 3. Vendors (vendors -> /migrate?vendor=)
for (const r of parseCsv(vendorsFile)) {
  if (!isActive(r)) continue
  const vendorId = clean(r.vendor_id)
  const displayName = clean(r.vendor_display_name) || clean(r.vendor_name)
  const vendorName = clean(r.vendor_name)
  if (!vendorId || !displayName) continue
  const acronym =
    vendorName && vendorName.toLowerCase() !== displayName.toLowerCase() ? vendorName : ''
  add(
    'vendors',
    `vendor-${vendorId}`,
    displayName,
    acronym,
    `/migrate?vendor=${encodeURIComponent(vendorId)}`
  )
}

// 4. AI documents (ai-references)
const specialLibraryIds = new Set()
for (const r of parseCsv(aiDocsFile)) {
  if (!isActive(r)) continue
  const refId = clean(r.reference_id)
  const title = clean(r.document_title) || refId
  if (!refId || !title) continue
  specialLibraryIds.add(refId)
  add(
    'ai-references',
    `ai-references-${refId}`,
    title,
    refId,
    `/ai?id=AI%3A${encodeURIComponent(refId)}`
  )
}

// 5. Quantum documents (quantum-references)
for (const r of parseCsv(quantumDocsFile)) {
  if (!isActive(r)) continue
  const refId = clean(r.reference_id)
  const title = clean(r.document_title) || refId
  if (!refId || !title) continue
  specialLibraryIds.add(refId)
  add(
    'quantum-references',
    `quantum-references-${refId}`,
    title,
    refId,
    `/quantum?id=QT%3A${encodeURIComponent(refId)}`
  )
}

// 6. Product and vendor pages (migrate-documents): each opens its Migrate record
for (const r of parseCsv(productDocsFile)) {
  if (!isActive(r)) continue
  const refId = clean(r.reference_id)
  const title = clean(r.document_title) || refId
  if (!refId || !title) continue
  specialLibraryIds.add(refId)
  const product = clean(r.product_id)
  add(
    'migrate-documents',
    `migrate-documents-${refId}`,
    title,
    refId,
    product
      ? `/migrate?product=${encodeURIComponent(product)}`
      : `/migrate?tab=roadmaps&vendor=${encodeURIComponent(clean(r.vendor_id))}`
  )
}

// 7. Library documents (library; skip any already emitted above)
for (const r of parseCsv(libraryFile)) {
  if (!isActive(r)) continue
  const refId = clean(r.reference_id)
  const title = clean(r.document_title) || refId
  if (!refId || !title || specialLibraryIds.has(refId)) continue
  add('library', `library-${refId}`, title, refId, `/library?ref=${encodeURIComponent(refId)}`)
}

const entries = [...byId.values()].sort(
  (a, b) => a[0].localeCompare(b[0]) || a[1].localeCompare(b[1])
)
const output = JSON.stringify(entries) + '\n'

if (process.argv.includes('--check')) {
  let current = ''
  try {
    current = readFileSync(OUT, 'utf8')
  } catch {
    console.error(
      'src/data/generated/instantSearchEntities.generated.json is missing. Run `npm run gen:instant-search-entities`.'
    )
    process.exit(1)
  }
  if (current !== output) {
    console.error(
      'src/data/generated/instantSearchEntities.generated.json is out of date. Run `npm run gen:instant-search-entities`.'
    )
    process.exit(1)
  }
  console.log(`instantSearchEntities.generated.json is up to date (${entries.length} entities).`)
} else {
  writeFileSync(OUT, output, 'utf8')
  console.log(
    `Wrote src/data/generated/instantSearchEntities.generated.json (${entries.length} entities).`
  )
}
