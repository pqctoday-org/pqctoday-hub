// SPDX-License-Identifier: AGPL-3.0-only
/**
 * From a Transition Guide row to the Industry Landscape: the lens that lists every industry using the
 * row's classical algorithm. RSA has two families there, one for signatures and one for key exchange,
 * so the row's own purpose picks the right one.
 */
import { getTransitionFunctionGroup, type AlgorithmTransition } from '@/data/algorithmsData'
import { getMechanismFamily } from '@/data/cryptoMechanisms'
import { mechanismWord } from './readerWords'
import { classicalAlgorithmNames } from './transitionCounts'

const FAMILY_BY_NAME: Record<string, string> = {
  ECDSA: 'ECDSA',
  ECDH: 'ECDH',
  DH: 'FFDH',
  Ed25519: 'EdDSA',
  Ed448: 'EdDSA',
  X25519: 'X25519',
  X448: 'X448',
  SM2: 'SM2',
  AES: 'AES',
  '3DES': '3DES',
  'SHA-1': 'SHA',
  'SHA-2': 'SHA',
}

export function landscapeUsesOf(
  t: Pick<AlgorithmTransition, 'classical' | 'function'>
): { family: string; label: string; href: string }[] {
  const families = new Set<string>()
  for (const name of classicalAlgorithmNames(t.classical)) {
    const family =
      name === 'RSA'
        ? getTransitionFunctionGroup(t.function) === 'Signature'
          ? 'RSA-sig'
          : 'RSA-kex'
        : Object.hasOwn(FAMILY_BY_NAME, name)
          ? // eslint-disable-next-line security/detect-object-injection -- own-property check above
            FAMILY_BY_NAME[name]
          : undefined
    if (family && getMechanismFamily(family)) families.add(family)
  }
  return [...families].map((family) => ({
    family,
    label: mechanismWord(family),
    href: `/algorithms?tab=landscape&mechanism=${encodeURIComponent(family)}`,
  }))
}
