// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The general post-quantum path of a classical mechanism, for a use case whose own sources name no
 * replacement. It is read from the mechanism records, never from the use case, so the page must say
 * that it is general and not that sector's plan.
 */
import { ALGORITHM_REGISTRY } from '@/data/algorithmProperties'
import {
  getMechanismFamily,
  mechanismGroup,
  pqcReplacementsFor,
  type CryptoMechanismFamily,
} from '@/data/cryptoMechanisms'

export interface GeneralPath {
  /** The classical mechanisms that have a path, in the order the card shows them. */
  from: string[]
  /** The replacements whose standard (FIPS 203, 204 or 205) is published, for the same job. */
  to: string[]
  /** More candidates exist in the mechanism records: drafts and special-purpose schemes. */
  more: boolean
  /** The classical mechanisms whose record says that nothing is standardized to replace them. */
  none: string[]
}

const inPublishedFips = (family: CryptoMechanismFamily): boolean =>
  family.registryMembers.some((m) =>
    // eslint-disable-next-line security/detect-object-injection -- key from the mechanism records
    /^FIPS 20[345]$/.test(ALGORITHM_REGISTRY[m]?.fipsStandard ?? '')
  )

/** null when the mechanism records say nothing about any of these mechanisms. */
export function generalPathFor(classical: string[]): GeneralPath | null {
  const from: string[] = []
  const none: string[] = []
  const candidates = new Set<CryptoMechanismFamily>()
  for (const family of classical) {
    const options = pqcReplacementsFor(family).filter(
      (o) => mechanismGroup(o.family) === mechanismGroup(family)
    )
    if (options.length > 0) {
      from.push(family)
      options.forEach((o) => candidates.add(o))
    } else if (getMechanismFamily(family)?.noReplacementReason) none.push(family)
  }
  const to = [...candidates].filter(inPublishedFips).map((c) => c.family)
  if (to.length === 0 && none.length === 0) return null
  return { from: to.length > 0 ? from : [], to, more: candidates.size > to.length, none }
}
