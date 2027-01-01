// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Where an Industry Landscape card's "Threats" link goes: the scenarios of its own sector, or, for a
 * sector with none, the scenarios of the classical mechanism the card names. Never an empty list.
 */
import type { IndustryUseCase } from '@/data/industryLandscapeData'
import { isThreatScenario } from '@/data/threatRecordTypes'
import { threatsData } from '@/data/threatsData'
import { threatsIndustryHref } from '@/components/Threats/threatsUrlParams'
import { threatsToAlgorithm } from './algorithmThreats'
import { mechanismWord } from './readerWords'

const scenarios = threatsData.filter(isThreatScenario)

/** The name a threat scenario uses for a mechanism family. */
const THREAT_NAME: Readonly<Record<string, string>> = {
  'RSA-sig': 'RSA',
  'RSA-kex': 'RSA',
  ECDSA: 'ECDSA',
  ECDH: 'ECDH',
  X25519: 'X25519',
  X448: 'X448',
  EdDSA: 'Ed25519',
  FFDH: 'DH',
  SM2: 'SM2',
}

/** The Threats page filtered to this sector, or null when no scenario belongs to it. */
export const threatsForIndustry = (industry: string): string | null =>
  threatsIndustryHref(industry, scenarios)

export function threatsForUseCase(
  uc: Pick<IndustryUseCase, 'industry' | 'classicalMechanisms'>
): { href: string; label: string } | null {
  const sector = threatsForIndustry(uc.industry)
  if (sector) return { href: sector, label: `Threat scenarios for ${uc.industry}` }
  for (const family of uc.classicalMechanisms) {
    if (!Object.hasOwn(THREAT_NAME, family)) continue
    // eslint-disable-next-line security/detect-object-injection -- own key checked above
    const name = THREAT_NAME[family]
    const found = threatsToAlgorithm(name)
    // The list may be searched for the whole curve family: the label then says so.
    const shown =
      name === 'RSA'
        ? name
        : found?.searchName === 'elliptic'
          ? 'elliptic curves'
          : mechanismWord(family)
    if (found) return { href: found.listHref, label: `Threat scenarios for ${shown}` }
  }
  return null
}
