// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Merkle Tree Certificate (MTC) support of a catalogue product.
 *
 * Merkle Tree Certificates are the post-quantum way browsers plan to
 * authenticate websites: a certificate authority signs a batch of certificates
 * once, and the browser checks that a site's certificate is in the batch.
 *
 * One optional catalogue column, for browsers, PKI, certificate lifecycle,
 * TLS and edge products:
 *   mtc_support  'none', or tokens joined with '+':
 *                verify, verify-experimental, issue, issue-experimental
 *
 * A blank cell (or a missing column) means the product has not been assessed:
 * the parser returns undefined and nothing is shown. Unknown tokens are
 * ignored, so a typo never renders as a claim.
 */
import type { MtcToken, SoftwareItem } from '@/types/MigrateTypes'
import type { Tone } from './migrateToneClass'

const MTC_TOKENS: readonly MtcToken[] = [
  'verify',
  'verify-experimental',
  'issue',
  'issue-experimental',
  'none',
]

/** `mtc_support` cell → known tokens in display order, or undefined when not
 *  assessed. 'none' is dropped when a real capability is also listed, and a
 *  full form wins over its experimental form. */
export function parseMtcSupport(raw: string | undefined): MtcToken[] | undefined {
  const seen = new Set(
    (raw ?? '')
      .split('+')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)
  )
  if (seen.has('verify')) seen.delete('verify-experimental')
  if (seen.has('issue')) seen.delete('issue-experimental')
  const known = MTC_TOKENS.filter((t) => seen.has(t))
  if (known.length === 0) return undefined
  const real = known.filter((t) => t !== 'none')
  return real.length > 0 ? real : ['none']
}

export const MTC_LABEL: Record<MtcToken, string> = {
  verify: 'Accepts MTCs',
  'verify-experimental': 'Accepts MTCs (experimental)',
  issue: 'Issues MTCs',
  'issue-experimental': 'Issues MTCs (experimental)',
  none: 'No MTC support',
}

const MTC_TONE: Record<MtcToken, Tone> = {
  verify: 'success',
  'verify-experimental': 'warning',
  issue: 'success',
  'issue-experimental': 'warning',
  none: 'muted',
}

export interface MtcBadge {
  key: string
  label: string
  tone: Tone
}

/** Badges for a product's assessed MTC support; empty when not assessed. */
export function mtcSupportBadges(product: SoftwareItem): MtcBadge[] {
  return (product.mtcSupport ?? []).map((t) => ({
    key: `mtc-${t}`,
    label: MTC_LABEL[t],
    tone: MTC_TONE[t],
  }))
}
