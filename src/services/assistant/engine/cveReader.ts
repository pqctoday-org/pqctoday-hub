// SPDX-License-Identifier: AGPL-3.0-only
/**
 * On-demand reader for the tracked CVEs in `/data/cve-snapshot.json`,
 * cross-referenced to Hub products through `cpeXrefs` (`@/data/cpeXrefData`).
 *
 * Loaded lazily ONLY when a question mentions a `CVE-YYYY-NNNN` identifier or asks
 * about tracked CVEs / CVSS vulnerabilities, keeping initial startup untouched.
 */
import { cpeXrefs } from '@/data/cpeXrefData'

export interface RawCveRecord {
  cveId: string
  summary: string
  severity?: string
  cvssScore?: number | null
  published?: string
  lastModified?: string
  refUrl?: string
}

interface CveSnapshotPayload {
  generatedAt?: string
  byCpe?: Record<string, RawCveRecord[]>
}

export interface CveHit {
  id: string
  field: string
  value: string
  deepLink: string
  rowTitle: string
  rowExtract: string
  extraIds?: string[]
}

const CVE_ID_RE = /\b(CVE-\d{4}-\d{4,7})\b/i
const CVE_CUE_RE = /\b(?:CVE-\d{4}-\d{4,7}|cves?|nvd\s+snapshot|vulnerability\s+watch|tracked\s+vulnerabilit(?:y|ies))\b/i
/**
 * A question that asks how to do something, why, or for an explanation is about the idea, not about which CVEs a product
 * has ("How do I use OpenSSL to check a CVE?", "Explain CVE numbering"), so a product named in it is not a request for its list.
 */
const NOT_A_LIST_ASK_RE = /^\s*(?:how\s+(?:do|does|did|can|could|should|would|to|is|are)\b|why\b|explain\b|define\b)/i

interface IndexedCves {
  byId: Map<string, { rec: RawCveRecord; products: Array<{ productId: string; name: string }> }>
  byProductId: Map<string, { name: string; cves: RawCveRecord[] }>
  totalUnique: number
}

let cveIndexPromise: Promise<IndexedCves | null> | null = null

export function hasCveCue(question: string): boolean {
  return CVE_CUE_RE.test(String(question ?? ''))
}

export function resetCveCache(): void {
  cveIndexPromise = null
}

async function loadCveIndex(): Promise<IndexedCves | null> {
  if (!cveIndexPromise) {
    cveIndexPromise = fetch('/data/cve-snapshot.json')
      .then(async (res) => {
        if (!res.ok) return null
        const payload = (await res.json()) as CveSnapshotPayload
        const byCpe = payload.byCpe ?? {}
        const productsByCpe = new Map<string, Array<{ productId: string; name: string }>>()
        for (const x of cpeXrefs) {
          if (!x.cpeUri || !x.productId) continue
          const list = productsByCpe.get(x.cpeUri) ?? []
          if (!list.some((p) => p.productId === x.productId)) {
            list.push({ productId: x.productId, name: x.softwareName })
          }
          productsByCpe.set(x.cpeUri, list)
        }

        const byId = new Map<
          string,
          { rec: RawCveRecord; products: Array<{ productId: string; name: string }> }
        >()
        const byProductId = new Map<string, { name: string; cves: RawCveRecord[] }>()

        for (const [cpe, list] of Object.entries(byCpe)) {
          const prods = productsByCpe.get(cpe) ?? []
          for (const cve of list) {
            const key = cve.cveId.toUpperCase()
            let entry = byId.get(key)
            if (!entry) {
              entry = { rec: cve, products: [] }
              byId.set(key, entry)
            }
            for (const p of prods) {
              if (!entry.products.some((ep) => ep.productId === p.productId)) {
                entry.products.push(p)
              }
              let pEntry = byProductId.get(p.productId)
              if (!pEntry) {
                pEntry = { name: p.name, cves: [] }
                byProductId.set(p.productId, pEntry)
              }
              if (!pEntry.cves.some((c) => c.cveId === cve.cveId)) {
                pEntry.cves.push(cve)
              }
            }
          }
        }
        return { byId, byProductId, totalUnique: byId.size }
      })
      .catch(() => null)
  }
  const got = await cveIndexPromise
  if (!got) cveIndexPromise = null
  return got
}

export async function queryCves(
  question: string,
  coreIds: ReadonlySet<string>,
  namedTags: readonly string[] = []
): Promise<CveHit | null> {
  if (!hasCveCue(question)) return null
  const idx = await loadCveIndex()
  if (!idx) return null

  const fallbackId = coreIds.has('PAGE:migrate-vulnerabilities')
    ? 'PAGE:migrate-vulnerabilities'
    : coreIds.has('BT:crypto-vulnerability-watch')
      ? 'BT:crypto-vulnerability-watch'
      : 'PAGE:migrate'

  // 1. Exact CVE-YYYY-NNNN lookup
  const idMatch = CVE_ID_RE.exec(question)
  if (idMatch) {
    const cveKey = idMatch[1].toUpperCase()
    const hit = idx.byId.get(cveKey)
    if (!hit) return null
    const { rec, products } = hit
    const sev = [
      rec.severity ? `${rec.severity}` : '',
      rec.cvssScore != null ? `CVSS ${rec.cvssScore}` : '',
    ]
      .filter(Boolean)
      .join(', ')
    const pub = rec.published ? ` Published: ${rec.published}.` : ''
    const prodNames = products.map((p) => p.name).slice(0, 4)
    const prodLine = prodNames.length ? ` Mapped Hub product(s): ${prodNames.join(', ')}.` : ''
    // a record may come without a summary: the answer then has the identifier, the score and the mapped products only
    const summary = String(rec.summary ?? '').replace(/\s+/g, ' ').trim()
    const value = `${rec.cveId}${sev ? ` (${sev})` : ''}${summary ? `: ${summary}` : '.'}${pub}${prodLine} Scope note: NVD CPE mapping reflects published product advisories and must be verified against your deployed version and build flags.`
    const primaryProd = products.find((p) => coreIds.has(`PRD:${p.productId}`))
    const backingId = primaryProd ? `PRD:${primaryProd.productId}` : fallbackId
    const deepLink =
      products.length === 1
        ? `/migrate?tab=vulnerabilities&product=${encodeURIComponent(products[0].productId)}`
        : '/migrate?tab=vulnerabilities'
    return {
      id: backingId,
      field: 'cve_record',
      value,
      deepLink,
      rowTitle: `${rec.cveId}${sev ? ` (${sev})` : ''}${prodNames.length ? ` — ${prodNames[0]}` : ''}`,
      rowExtract: value,
    }
  }

  // 2. Product-scoped CVE lookup (when a `PRD:*` tag was named alongside "CVEs" / "vulnerabilities")
  if (NOT_A_LIST_ASK_RE.test(question)) return null
  for (const tag of namedTags) {
    if (!tag.startsWith('PRD:')) continue
    const pid = tag.slice(4)
    const pHit = idx.byProductId.get(pid)
    if (pHit && pHit.cves.length > 0) {
      const top = [...pHit.cves]
        .sort((a, b) => (b.cvssScore ?? 0) - (a.cvssScore ?? 0))
        .slice(0, 3)
        .map(
          (c) =>
            `${c.cveId}${c.severity ? ` (${c.severity}${c.cvssScore != null ? ` ${c.cvssScore}` : ''})` : ''}`
        )
      const value = `${pHit.name} has ${pHit.cves.length} tracked CVE${pHit.cves.length === 1 ? '' : 's'} in the Hub's NVD CPE snapshot (top entries: ${top.join(', ')}). Check your exact version and patch level in Migration Workbench → Vulnerabilities.`
      return {
        id: coreIds.has(tag) ? tag : fallbackId,
        field: 'product_cves',
        value,
        deepLink: `/migrate?tab=vulnerabilities&product=${encodeURIComponent(pid)}`,
        rowTitle: `Vulnerabilities — ${pHit.name} (${pHit.cves.length} tracked CVEs)`,
        rowExtract: value,
      }
    }
  }

  return null
}
