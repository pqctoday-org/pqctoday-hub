// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Human-readable display labels for Assistant citations and corpus-leak guard helpers.
 *
 * Internal knowledge tags (`LM-021/s:openssl`, `TOOL:hybrid-encrypt`, `TOOL:assess`, etc.)
 * stay intact on data objects, `data-tag` attributes, and `/go/<tag>` routes for routing and
 * tests, while user-facing citation badges and source lines render clean human-readable labels.
 */

const KNOWN_TOOL_LABELS = new Map<string, string>([
  ['assess', 'Risk Assessment'],
  ['business-center', 'Command Center'],
  ['hybrid-encrypt', 'Hybrid Encryption'],
  ['openssl-studio', 'OpenSSL Studio'],
  ['report', 'Readiness Report'],
  ['tls-simulator', 'TLS Simulator'],
])

const KNOWN_PAGE_LABELS = new Map<string, string>([
  ['about', 'About PQC Today'],
  ['ai', 'AI in Cybersecurity Library'],
  ['algorithms', 'PQC Algorithms'],
  ['business-tools', 'Business Tools'],
  ['compliance', 'Compliance Frameworks'],
  ['editorial-independence', 'Editorial Independence Policy'],
  ['explore', 'Explore the Hub'],
  ['faq', 'Frequently Asked Questions'],
  ['home', 'PQC Today Home'],
  ['leaders', 'Community'],
  ['learn', 'Learning Center'],
  ['library', 'PQC Library'],
  ['migrate', 'Migration Workbench'],
  ['navigate', 'Navigate'],
  ['patents', 'PQC Patents'],
  ['playground', 'Interactive Playground'],
  ['quantum', 'Quantum Computing & Cryptography Library'],
  ['simulation', 'PQC Migration Simulation'],
  ['sponsor', 'Sponsor PQC Today'],
  ['terms', 'Terms of Service'],
  ['threats', 'Quantum Threats'],
  ['timeline', 'Global Migration Timeline'],
  ['world', 'World'],
])

const ACRONYMS = new Map<string, string>([
  ['3gpp', '3GPP'],
  ['5g', '5G'],
  ['6g', '6G'],
  ['acvp', 'ACVP'],
  ['aes', 'AES'],
  ['ai', 'AI'],
  ['api', 'API'],
  ['apis', 'APIs'],
  ['bc', 'Bouncy Castle'],
  ['ca', 'CA'],
  ['cbom', 'CBOM'],
  ['cng', 'CNG'],
  ['cnsa', 'CNSA'],
  ['crqc', 'CRQC'],
  ['dnssec', 'DNSSEC'],
  ['dora', 'DORA'],
  ['dsa', 'DSA'],
  ['ebpf', 'eBPF'],
  ['ecc', 'ECC'],
  ['ecdh', 'ECDH'],
  ['ecdsa', 'ECDSA'],
  ['fips', 'FIPS'],
  ['hkdf', 'HKDF'],
  ['hpke', 'HPKE'],
  ['hsm', 'HSM'],
  ['iot', 'IoT'],
  ['ipsec', 'IPsec'],
  ['jca', 'JCA'],
  ['jce', 'JCE'],
  ['kat', 'KAT'],
  ['kem', 'KEM'],
  ['kmip', 'KMIP'],
  ['kmip3', 'KMIP 3'],
  ['kms', 'KMS'],
  ['kpi', 'KPI'],
  ['ksp', 'KSP'],
  ['libcrypto', 'libcrypto'],
  ['lms', 'LMS'],
  ['ml', 'ML'],
  ['mti', 'MTI'],
  ['nis2', 'NIS2'],
  ['nist', 'NIST'],
  ['openssl', 'OpenSSL'],
  ['oss', 'OSS'],
  ['pci', 'PCI'],
  ['pkcs11', 'PKCS#11'],
  ['pki', 'PKI'],
  ['pqc', 'PQC'],
  ['qkd', 'QKD'],
  ['qrng', 'QRNG'],
  ['raci', 'RACI'],
  ['roi', 'ROI'],
  ['rsa', 'RSA'],
  ['sdk', 'SDK'],
  ['slh', 'SLH'],
  ['sops', 'SOPS'],
  ['ssh', 'SSH'],
  ['tee', 'TEE'],
  ['tls', 'TLS'],
  ['tpm', 'TPM'],
  ['ts', 'TS'],
  ['vpn', 'VPN'],
  ['x509', 'X.509'],
  ['xmss', 'XMSS'],
])

function humanizeSlug(slug: string): string {
  const parts = slug
    .trim()
    .split(/[-_:]+/)
    .filter(Boolean)
  if (parts.length === 0) return slug.trim()
  return parts
    .map((part) => {
      const lower = part.toLowerCase()
      const acronym = ACRONYMS.get(lower)
      if (acronym) return acronym
      if (/^[a-z]\d+$/i.test(part)) return part.toUpperCase()
      return lower.charAt(0).toUpperCase() + lower.slice(1)
    })
    .join(' ')
}

const LM_SUB_RE = /^LM-0*(\d+)\/([swe]):(.+)$/
const LM_ROOT_RE = /^LM-0*(\d+)$/
const PT_RE = /^PT-0*(\d+)$/
const VND_RE = /^VND-0*(\d+)$/

const LOWERCASE_PREFIX_LABELS = new Map<string, string>([
  ['assessment', 'Assessment'],
  ['country', 'Country'],
  ['implattack', 'Implementation Attack'],
  ['industrystandard', 'Industry Standard'],
  ['mission', 'Mission'],
  ['requirement', 'Requirement'],
  ['toolitem', 'Tool Item'],
  ['transition', 'Transition'],
])

/**
 * Maps internal Assistant citation IDs (`LM-*`, `LM-021/s:openssl`, `TOOL:hybrid-encrypt`,
 * `TOOL:assess`, `BT:*`, `PT-*`, `PAGE:*`, `PL:*`, etc.) to clean human-readable labels.
 *
 * Canonical external/record reference codes (`CMP:CNSA-2`, `LIB:FIPS 203`, `GL:ml-kem`, etc.)
 * are preserved as-is so standards and glossary references remain directly recognizable.
 */
export function formatCitationLabel(tag: string | null | undefined): string {
  const raw = (tag ?? '').trim()
  if (!raw) return ''

  const lmSub = LM_SUB_RE.exec(raw)
  if (lmSub) {
    const [, num, kind, slug] = lmSub
    if (kind === 'e') return `Module ${num} · Practice Exercises`
    if (kind === 'w') return `Module ${num} · Workshop: ${humanizeSlug(slug)}`
    return `Module ${num} · ${humanizeSlug(slug)}`
  }

  const lmRoot = LM_ROOT_RE.exec(raw)
  if (lmRoot) return `Module ${lmRoot[1]}`

  if (raw.startsWith('TOOL:')) {
    const slug = raw.slice('TOOL:'.length)
    const label = KNOWN_TOOL_LABELS.get(slug) ?? humanizeSlug(slug)
    return `Tool · ${label}`
  }

  if (raw.startsWith('BT:')) {
    const slug = raw.slice('BT:'.length)
    return `Business Tool · ${humanizeSlug(slug)}`
  }

  const pt = PT_RE.exec(raw)
  if (pt) return `Playground Tool ${pt[1]}`

  if (raw.startsWith('PL:')) {
    const rest = raw.slice('PL:'.length).split(':').filter(Boolean)
    return `Lab · ${rest.map(humanizeSlug).join(' · ')}`
  }

  if (raw.startsWith('PAGE:')) {
    const slug = raw.slice('PAGE:'.length)
    const label = KNOWN_PAGE_LABELS.get(slug) ?? humanizeSlug(slug)
    return `Page · ${label}`
  }

  if (raw.startsWith('KAT:')) {
    return `Known-Answer Test · ${raw.slice('KAT:'.length)}`
  }

  const vnd = VND_RE.exec(raw)
  if (vnd) return `Vendor ${vnd[1]}`

  const colonIdx = raw.indexOf(':')
  if (colonIdx > 0) {
    const prefix = raw.slice(0, colonIdx)
    const prefixLabel = LOWERCASE_PREFIX_LABELS.get(prefix)
    if (prefixLabel) {
      const rest = raw.slice(colonIdx + 1)
      return `${prefixLabel} · ${humanizeSlug(rest)}`
    }
  }

  return raw
}

const RAW_INTERNAL_CITATION_PATTERNS = [
  /\bLM-\d+(?:\/[swe]:[\w-]+)?/,
  /\bTOOL:[\w-]+/,
  /\bBT:[\w-]+/,
  /\bPAGE:[\w-]+/,
  /\bPT-\d+\b/,
  /\bPL:[\w:-]+/,
]

/** Returns true if a user-facing label still exposes a raw internal Hub citation ID. */
export function isRawInternalCitationId(text: string): boolean {
  return RAW_INTERNAL_CITATION_PATTERNS.some((re) => re.test(text))
}

/**
 * Editorial draft markers and internal TypeScript/React symbol names that must never leak
 * into user-facing RAG/Assistant corpus text (FM-2 corpus-leak guard).
 */
export const CORPUS_LEAK_MARKERS = [
  'though --',
  'pciListingFixture',
  'HsmPqcIntroduction',
] as const

export type CorpusLeakMarker = (typeof CORPUS_LEAK_MARKERS)[number]

/** Returns any leaked editorial or internal-symbol markers present in `text`. */
export function detectCorpusLeakMarkers(text: string): CorpusLeakMarker[] {
  if (!text) return []
  return CORPUS_LEAK_MARKERS.filter((marker) => text.includes(marker))
}

/**
 * Runtime sanitizer fallback that normalizes leaked editorial draft markers and removes
 * leaked internal source identifiers from loaded corpus text before display.
 */
export function sanitizeCorpusText(text: string): string {
  if (!text) return text
  return text
    .replace(/\bthough\s+--(?=\s|$)/g, 'though —')
    .replace(/\bpciListingFixture(?:\.ts)?\b/g, 'PCI PTS listing')
    .replace(/\bHsmPqcIntroduction(?:\.tsx)?\b/g, 'HSM PQC introduction')
}

export interface CorpusChunkLike {
  id?: string
  title?: string
  content?: string
}

/**
 * Sanitizes loaded corpus chunks in-place (returning new objects for modified chunks) so
 * editorial draft markers and internal source identifiers cannot surface in Assistant output.
 */
export function sanitizeCorpusChunks<T extends CorpusChunkLike>(chunks: readonly T[]): T[] {
  return chunks.map((chunk) => {
    const title = typeof chunk.title === 'string' ? sanitizeCorpusText(chunk.title) : chunk.title
    const content =
      typeof chunk.content === 'string' ? sanitizeCorpusText(chunk.content) : chunk.content
    if (title === chunk.title && content === chunk.content) return chunk
    return { ...chunk, title, content }
  })
}
