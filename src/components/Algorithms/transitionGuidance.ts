// SPDX-License-Identifier: AGPL-3.0-only
import { ALGORITHM_REGISTRY } from '@/data/algorithmProperties'

/**
 * The 2030 "deprecated" / 2035 "disallowed" dates shown for classical
 * algorithms come from NIST IR 8547, final since 27 October 2026 (it replaced
 * the November 2024 initial public draft), and written for systems that follow
 * NIST standards and guidelines. Only NIST rows that
 * carry exactly those labels are attributed to it; the same wording on a row
 * from another body is shown as an unrecorded source rather than borrowed
 * from NIST, and older NIST dates (SP 800-131A era) get no IR 8547 label.
 */
export const TRANSITION_GUIDANCE_NOTE =
  'These dates come from NIST IR 8547 (final, October 2026): quantum-vulnerable public-key algorithms at 112 bits of security or more are deprecated after 2030 and disallowed under NIST standards and guidelines after 2035. They apply to systems that follow NIST guidance; other jurisdictions set their own dates. Separately, Executive Order 14412 (June 2026) directs US federal agencies to move high-value assets and high-impact systems (not National Security Systems) to post-quantum key establishment by 31 December 2030 and post-quantum signatures by 31 December 2031.'

/** How two authorities differ on symmetric ciphers and hashes. Shown under the Transition Guide's list. */
export const NIST_ASD_SYMMETRIC_NOTE =
  "NIST keeps AES-128, AES-192 and SHA-256 approved and does not expect to move away from them in the post-quantum migration, while Australia's ASD will not approve them beyond 2030, for interoperability and maintainability reasons."

/** Where each half of the sentence comes from: IR 8547 section 2.1.3, and the ASD manual (December 2026). */
export const NIST_ASD_SYMMETRIC_SOURCES = [
  {
    label: 'NIST IR 8547',
    href: 'https://nvlpubs.nist.gov/nistpubs/ir/2026/NIST.IR.8547.pdf',
  },
  {
    label: 'ASD Guidelines for cryptography',
    href: 'https://www.cyber.gov.au/business-government/asds-cyber-security-frameworks/ism/cyber-security-guidelines/guidelines-for-cryptography',
  },
] as const

export const DATE_SOURCE_NOT_RECORDED_NOTE =
  'This row carries the same wording as the NIST IR 8547 dates, but its region is not NIST and the catalog does not record which document sets this date for that body.'

/**
 * A combined key-exchange row: a classical and a post-quantum algorithm used together. NIST IR 8547,
 * section 4.1.2: "as long as at least one of the inputs to an approved composite (i.e., hybrid)
 * key-establishment technique comes from an approved key-establishment scheme, the combination can be
 * FIPS 140-validated, even if other inputs are disallowed." So the date its classical part must go is
 * not a date for the combination. It holds only while one part is a scheme NIST has approved.
 */
export const COMBINED_NO_END_DATE =
  'NIST sets no end date for this combination: with one approved part it can still be validated'
/** Beside the date of the classical part, for as long as the row carries that date. */
export const COMBINED_CLASSICAL_DATE_NOTE =
  'This date is for the classical part on its own. It is not an end date for the combination.'

/** "Hybrid KEM", "Hybrid KEM (HPKE)", "Composite KEM": the row's own function says it is a pair. */
const COMBINED_KEM = /^(?:hybrid|composite) kem(?: \(.*\))?$/i

const lettersAndDigits = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '')

/** The key-establishment schemes in a published FIPS: "mlkem768" for ML-KEM-768. */
const APPROVED_KEMS = Object.values(ALGORITHM_REGISTRY)
  .filter((a) => a.sharedSecretBytes !== undefined && /^FIPS \d+$/.test(a.fipsStandard ?? ''))
  .map((a) => lettersAndDigits(a.name))

interface PairRow {
  function: string
  pqc: string
  deprecationDate: string
}

/** True for a pair with a NIST-approved part. */
function isApprovedPair(t: PairRow): boolean {
  const name = lettersAndDigits(t.pqc)
  return COMBINED_KEM.test(t.function.trim()) && APPROVED_KEMS.some((kem) => name.includes(kem))
}

/** The pair's row carries no date: what NIST says about the combination stands in its place. */
export const hasNoEndDate = (t: PairRow): boolean =>
  isApprovedPair(t) && t.deprecationDate.trim() === ''

/** The pair's row carries the date of its classical part, which must not read as the pair's own. */
export const hasClassicalPartDate = (t: PairRow): boolean =>
  isApprovedPair(t) && IR_8547_LABELS.has(t.deprecationDate.trim())

export type TransitionDateSource = 'nist-ir-8547' | 'not-recorded'

const IR_8547_LABELS = new Set([
  '2030 (Deprecated) / 2035 (Disallowed)',
  '2030 (Deprecated)',
  '2035 (Disallowed)',
  'After 2030 (Deprecated) / After 2035 (Disallowed)',
  'After 2030 (Deprecated)',
  'After 2035 (Disallowed)',
])

/**
 * Which source the UI may name for a transition date label, or null when the
 * label is not one of the IR 8547 forms (the label is then shown on its own).
 */
export function transitionDateSource(label: string, region: string): TransitionDateSource | null {
  if (!IR_8547_LABELS.has(label.trim())) return null
  if (region === 'NIST') return 'nist-ir-8547'
  return 'not-recorded'
}
