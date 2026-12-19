// SPDX-License-Identifier: AGPL-3.0-only
/**
 * On-demand reader for the full 2,820-record `/data/compliance-data.json` register
 * (`Common Criteria`, `FIPS 140-3`, `ESV`, `ACVP`, `EUCC`, `CSPN`) and the 498-record
 * `/data/fips-in-process.json` NIST CMVP queue (`238` MIP + `260` IUT).
 *
 * Loaded lazily ONLY when a question carries an explicit certification/validation/MIP/IUT
 * cue so cold Assistant startup and base `knowledge-core.json` stay small and fast.
 */

export interface RawComplianceCert {
  id: string
  source?: string
  date?: string
  link?: string
  type: string
  status?: string
  pqcCoverage?: string | boolean
  productName?: string
  productCategory?: string
  vendor?: string
  certificationLevel?: string
}

export interface RawMipEntry {
  module: string
  vendor: string
  standard?: string
  stage?: string
  stageDate?: string
  iutDate?: string
  firstSeen?: string
  lastSeen?: string
  leftListOn?: string
}

interface FipsInProcessPayload {
  mip?: RawMipEntry[]
  iut?: RawMipEntry[]
}

export interface CertMipHit {
  id: string
  field: string
  value: string
  deepLink: string
  rowTitle: string
  rowExtract: string
}

const CERT_OR_MIP_CUE_RE =
  /\b(?:CERT:[A-Za-z0-9._-]+|esv|eucc|cspn|cmvp|modules?\s+in\s+process|\bmip\s+(?:list|queue|status|modules?)\b|implementation\s+under\s+test|\biut\s+(?:list|queue|status|modules?)\b|in[- ]process\s+fips|anssi[- ](?:cspn|cc)[-A-Za-z0-9/._]+|bsi[- ]dsz[-A-Za-z0-9/._]+|eucc[-A-Za-z0-9/._]+|(?:acvp|esv|fips\s*140(?:-3)?|common\s+criteria|cspn|eucc)\s*#?[A-Za-z0-9-]{2,}|\b[AE]\d{4,5}\b|\bcertificate\s+#?[A-Za-z0-9/-]{3,})\b/i

/** "What is FIPS 140-3?", "Explain the CMVP", "define EUCC": the scheme itself, not its register. */
const DEFINITION_RE =
  /^\s*(?:what\s+(?:is|are|does)\b|what's\b|define\b|explain\b|describe\b|meaning\s+of\b|tell\s+me\s+about\b)/i
/** Cues that still ask about the register: a count, a list, a named queue or a certificate number. */
const REGISTER_CUE_RE =
  /\b(?:how\s+many|count|number\s+of|list|which|show|CERT:|modules?\s+in\s+process|implementation\s+under\s+test|status)\b|#|\d{3,}/i

/** Certified Products record-type tab (`?rtab=`) for each scheme name in compliance-data.json. */
const SCHEME_RTAB: Record<string, string> = {
  EUCC: 'eucc',
  ESV: 'esv',
  CSPN: 'cspn',
  ACVP: 'acvp',
  'Common Criteria': 'cc',
  'FIPS 140-3': 'fips',
}

export function isDefinitionQuestion(question: string): boolean {
  if (!DEFINITION_RE.test(question)) return false
  // A scheme's own number ("FIPS 140-3", "ISO/IEC 19790") is not a certificate number.
  const withoutSchemeNumbers = question.replace(/\b(?:fips\s*140(?:-\d)?|iso(?:\/iec)?\s*\d+(?::\d{4})?)/gi, ' ')
  return !REGISTER_CUE_RE.test(withoutSchemeNumbers)
}

const MIP_CUE_RE =
  /\b(?:modules?\s+in\s+process|\bmip\b|implementation\s+under\s+test|\biut\b|in[- ]process\s+fips|cmvp\s+queue|awaiting\s+fips)\b/i

let certsPromise: Promise<RawComplianceCert[] | null> | null = null
let fipPromise: Promise<FipsInProcessPayload | null> | null = null

export function hasCertOrMipCue(question: string): boolean {
  return CERT_OR_MIP_CUE_RE.test(String(question ?? ''))
}

async function loadComplianceCerts(): Promise<RawComplianceCert[] | null> {
  if (!certsPromise) {
    certsPromise = fetch('/data/compliance-data.json')
      .then(async (res) => (res.ok ? ((await res.json()) as RawComplianceCert[]) : null))
      .catch(() => null)
  }
  const got = await certsPromise
  if (!got) certsPromise = null
  return got
}

async function loadFipsInProcess(): Promise<FipsInProcessPayload | null> {
  if (!fipPromise) {
    fipPromise = fetch('/data/fips-in-process.json')
      .then(async (res) => (res.ok ? ((await res.json()) as FipsInProcessPayload) : null))
      .catch(() => null)
  }
  const got = await fipPromise
  if (!got) fipPromise = null
  return got
}

/** Reset cached fetches (for unit tests). */
export function resetCertMipCache(): void {
  certsPromise = null
  fipPromise = null
}

function certTagOf(r: Pick<RawComplianceCert, 'type' | 'id'>): string {
  const clean = (s: string) => s.trim().replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-|-$/g, '')
  return `CERT:${clean(r.type)}-${clean(r.id)}`
}

function certLimitationNote(type: string): string {
  const t = type.toUpperCase()
  if (t === 'ACVP') {
    return 'Scope note: ACVP validates algorithm implementation test vectors only, not the surrounding cryptographic module boundary (which requires FIPS 140-3).'
  }
  if (t === 'ESV') {
    return 'Scope note: ESV validates the SP 800-90B entropy source only, not complete module cryptography.'
  }
  if (t === 'CSPN' || t === 'EUCC' || t === 'COMMON CRITERIA') {
    return 'Scope note: Check the specific Security Target (ST) and protection profile to confirm which PQC mechanisms fall inside the evaluated TOE.'
  }
  return 'Scope note: Verify the exact validated firmware/software version and approved-mode security policy for your target environment.'
}

function formatCertHit(r: RawComplianceCert, coreIds: ReadonlySet<string>): CertMipHit {
  const tag = certTagOf(r)
  const pqc =
    typeof r.pqcCoverage === 'string' && r.pqcCoverage && r.pqcCoverage !== 'No PQC Mechanisms Detected'
      ? ` PQC mechanisms: ${r.pqcCoverage}.`
      : ''
  const level = r.certificationLevel ? ` Level: ${r.certificationLevel}.` : ''
  const date = r.date ? ` Date: ${r.date}.` : ''
  const status = r.status ? ` Status: ${r.status}.` : ''
  const value = `${r.type} #${r.id} — ${r.productName || 'Certified product'}${r.vendor ? ` (${r.vendor})` : ''}.${status}${level}${pqc}${date} ${certLimitationNote(r.type)}`
  const backingId = coreIds.has(tag)
    ? tag
    : coreIds.has('PAGE:compliance-certified-products')
      ? 'PAGE:compliance-certified-products'
      : 'PAGE:compliance'
  return {
    id: backingId,
    field: 'compliance_certificate',
    value,
    deepLink: `/compliance?tab=certified-products&cert=${encodeURIComponent(r.id)}`,
    rowTitle: `${r.type} #${r.id}: ${r.productName || r.vendor || r.id}`,
    rowExtract: value,
  }
}

function formatMipHit(
  entry: RawMipEntry,
  queue: 'mip' | 'iut',
  coreIds: ReadonlySet<string>
): CertMipHit {
  const queueLabel =
    queue === 'mip'
      ? 'NIST CMVP Modules in Process (MIP)'
      : 'NIST CMVP Implementation Under Test (IUT)'
  const stage =
    queue === 'mip'
      ? `${entry.stage || 'In review'}${entry.stageDate ? ` (since ${entry.stageDate})` : ''}`
      : `IUT listed${entry.iutDate ? ` on ${entry.iutDate}` : ''}`
  const left = entry.leftListOn ? ` Left list on ${entry.leftListOn}.` : ''
  const value = `${entry.module} (${entry.vendor}) — ${queueLabel}: ${stage}.${left} Limitation: MIP/IUT listing shows lab/CMVP progress only and is NOT a completed FIPS 140-3 validation certificate.`
  const backingId = coreIds.has('PAGE:compliance-certified-products')
    ? 'PAGE:compliance-certified-products'
    : 'PAGE:compliance'
  return {
    id: backingId,
    field: queue === 'mip' ? 'cmvp_mip' : 'cmvp_iut',
    value,
    deepLink: '/compliance?tab=certified-products&rtab=fips',
    rowTitle: `${queue.toUpperCase()} — ${entry.module} (${entry.vendor})`,
    rowExtract: value,
  }
}

const STOP = new Set([
  'a', 'about', 'an', 'and', 'are', 'by', 'can', 'cert', 'certificate', 'certificates',
  'certification', 'certified', 'cmvp', 'count', 'do', 'does', 'find', 'fips', 'for', 'from',
  'has', 'have', 'held', 'hold', 'holds', 'how', 'hub', 'in', 'is', 'list', 'many', 'me',
  'module', 'modules', 'much', 'nist', 'number', 'of', 'on', 'or', 'process', 'product',
  'products', 'queue', 'records', 'see', 'show', 'status', 'tell', 'test', 'the', 'there',
  'total', 'tracked', 'under', 'validated', 'validation', 'what', 'where', 'which', 'who',
])

function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9]{2,}/g) ?? []).filter((t) => !STOP.has(t))
}

export async function queryCertsAndMip(
  question: string,
  coreIds: ReadonlySet<string>
): Promise<CertMipHit | null> {
  if (!hasCertOrMipCue(question)) return null
  if (isDefinitionQuestion(question)) return null
  const q = question.trim()
  const qLow = q.toLowerCase()

  // 1. Check MIP / IUT queue when asked about MIP, IUT, or in-process FIPS modules
  if (MIP_CUE_RE.test(q)) {
    const fip = await loadFipsInProcess()
    if (fip) {
      const mip = fip.mip ?? []
      const iut = fip.iut ?? []
      const qToks = tokenize(q).filter((t) => !['mip', 'iut', '140'].includes(t))
      if (!qToks.length) {
        const activeMip = mip.filter((m) => !m.leftListOn).length
        const backingId = coreIds.has('PAGE:compliance-certified-products')
          ? 'PAGE:compliance-certified-products'
          : 'PAGE:compliance'
        const value = `The Hub tracks ${mip.length} NIST CMVP Modules in Process (${activeMip} currently active) and ${iut.length} Implementation Under Test (IUT) entries on Compliance → Certified Products. Limitation: MIP and IUT entries are in-progress evaluations, not completed FIPS 140-3 validations.`
        return {
          id: backingId,
          field: 'cmvp_mip_summary',
          value,
          deepLink: '/compliance?tab=certified-products&rtab=fips',
          rowTitle: 'Compliance — NIST CMVP Modules in Process (MIP & IUT)',
          rowExtract: value,
        }
      }
      let bestScore = 0
      let bestHit: CertMipHit | null = null
      const preferIut = /\biut\b|implementation\s+under\s+test/i.test(q)
      const pools: Array<['mip' | 'iut', RawMipEntry[]]> = preferIut
        ? [['iut', iut], ['mip', mip]]
        : [['mip', mip], ['iut', iut]]
      for (const [kind, list] of pools) {
        for (const entry of list) {
          const hay = `${entry.module} ${entry.vendor} ${entry.stage ?? ''}`.toLowerCase()
          let s = 0
          for (const t of qToks) {
            if (entry.vendor.toLowerCase().includes(t)) s += 3
            else if (entry.module.toLowerCase().includes(t)) s += 2.5
            else if (hay.includes(t)) s += 1
          }
          if (!entry.leftListOn) s += 0.25
          if (s > bestScore && s >= 2.5) {
            bestScore = s
            bestHit = formatMipHit(entry, kind, coreIds)
          }
        }
      }
      if (bestHit) return bestHit
    }
  }

  // 2. Check full 2,820-record compliance-data.json register
  const certs = await loadComplianceCerts()
  if (!certs?.length) return null

  // 2a. Exact CERT:<tag> or exact certificate ID match
  const tagMatch = /\b(CERT:[A-Za-z0-9._-]+)\b/i.exec(q)
  if (tagMatch) {
    const targetTag = tagMatch[1].toUpperCase()
    const exact = certs.find((c) => certTagOf(c).toUpperCase() === targetTag)
    if (exact) return formatCertHit(exact, coreIds)
  }

  for (const c of certs) {
    const cid = c.id.trim()
    if (cid.length >= 4 && qLow.includes(cid.toLowerCase())) {
      // Avoid matching bare 4-digit years like "2026" unless preceded by `#` or scheme name
      if (/^\d{4}$/.test(cid)) {
        const yearLike = new RegExp(`(?:#|fips\\s*140(?:-3)?\\s*#?|cert(?:ificate)?\\s*#?)${cid}\\b`, 'i')
        if (!yearLike.test(q)) continue
      }
      return formatCertHit(c, coreIds)
    }
  }

  // 2b. Scheme-filtered vendor/product query (e.g., "Samsung ESV certificates", "EUCC certificates", "ANSSI CSPN certificates")
  const schemeFilter =
    /\beucc\b/i.test(q)
      ? 'EUCC'
      : /\besv\b/i.test(q)
        ? 'ESV'
        : /\bcspn\b/i.test(q)
          ? 'CSPN'
          : /\bacvp\b/i.test(q)
            ? 'ACVP'
            : /\bcommon\s+criteria\b/i.test(q)
              ? 'Common Criteria'
              : /\bfips\s*140/i.test(q)
                ? 'FIPS 140-3'
                : null

  const pool = schemeFilter ? certs.filter((c) => c.type === schemeFilter) : certs
  const qToks = tokenize(q).filter(
    (t) => !['esv', 'eucc', 'cspn', 'acvp', 'criteria', 'common', '140'].includes(t)
  )

  if (schemeFilter && !qToks.length) {
    const pqcCount = pool.filter(
      (c) =>
        typeof c.pqcCoverage === 'string' &&
        c.pqcCoverage &&
        c.pqcCoverage !== 'No PQC Mechanisms Detected'
    ).length
    const backingId = coreIds.has('PAGE:compliance-certified-products')
      ? 'PAGE:compliance-certified-products'
      : 'PAGE:compliance'
    const value = `The Hub's Certified Products register holds ${pool.length} ${schemeFilter} certificate records${pqcCount ? ` (${pqcCount} listing post-quantum mechanisms)` : ''}. ${certLimitationNote(schemeFilter)}`
    return {
      id: backingId,
      field: 'compliance_scheme_summary',
      value,
      deepLink: `/compliance?tab=certified-products&rtab=${SCHEME_RTAB[schemeFilter]}`,
      rowTitle: `Compliance — ${schemeFilter} Certificates (${pool.length})`,
      rowExtract: value,
    }
  }

  let bestScore = 0
  let bestCert: RawComplianceCert | null = null
  for (const c of pool) {
    const hay = `${c.vendor ?? ''} ${c.productName ?? ''} ${c.pqcCoverage ?? ''} ${c.id}`.toLowerCase()
    let s = 0
    for (const t of qToks) {
      if ((c.vendor ?? '').toLowerCase().includes(t)) s += 3
      else if ((c.productName ?? '').toLowerCase().includes(t)) s += 2.5
      else if (hay.includes(t)) s += 1.2
    }
    if (s > bestScore && s >= 3) {
      bestScore = s
      bestCert = c
    }
  }

  return bestCert ? formatCertHit(bestCert, coreIds) : null
}
