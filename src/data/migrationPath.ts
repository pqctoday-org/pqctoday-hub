// SPDX-License-Identifier: AGPL-3.0-only
// A use case's move to post-quantum cryptography, said in one line: what it relies on today, what
// replaces it and the standard behind each replacement. The algorithms come from the use-case
// record and the standards from the algorithm registry; nothing is typed by hand here.
import { ALGORITHM_EXPLANATIONS } from './algorithmExplanations'
import { ALGORITHM_REGISTRY } from './algorithmProperties'
import { getMechanismFamily, mechanismGroup, type MechanismGroup } from './cryptoMechanisms'
import type { IndustryUseCase } from './industryLandscapeData'
import { QUANTUM_BROKEN } from './quantumExposure'

export interface MigrationReplacement {
  name: string
  /** The published standard, e.g. "FIPS 204". Absent when the registry names none. */
  standard?: string
  /** The kind of scheme, for a name that says nothing by itself (LMS, XMSS). */
  kind?: string
}

export interface MigrationPath {
  group: Exclude<MechanismGroup, 'symmetric'>
  label: string
  /** Algorithms in use today that a quantum computer breaks. */
  today: string[]
  replacements: MigrationReplacement[]
}

const GROUPS: { id: MigrationPath['group']; label: string }[] = [
  { id: 'key-exchange', label: 'Key exchange' },
  { id: 'signature', label: 'Signatures' },
  { id: 'commitment', label: 'Commitments' },
]

/** The name a reader knows: "RSA" for the vocabulary's "RSA-sig" and "RSA-kex". */
export function mechanismName(family: string): string {
  return Object.hasOwn(ALGORITHM_EXPLANATIONS, family)
    ? (ALGORITHM_EXPLANATIONS[family].glossaryTerm ?? family)
    : family
}

/** The one standard every parameter set of the family is published in, or undefined: never a guess. */
export function mechanismStandard(family: string): string | undefined {
  const members = getMechanismFamily(family)?.registryMembers ?? []
  const standards = new Set(members.map((m) => ALGORITHM_REGISTRY[m]?.fipsStandard ?? null))
  const [only] = standards
  return standards.size === 1 && only ? only : undefined
}

function replacement(family: string): MigrationReplacement {
  return {
    name: mechanismName(family),
    standard: mechanismStandard(family),
    kind: getMechanismFamily(family)?.schemeKind,
  }
}

/**
 * Today's quantum-vulnerable algorithms beside their replacements, signatures and key exchange kept
 * apart: ML-KEM does not replace a signature, so the two are never shown as one pair.
 */
export function migrationPaths(
  u: Pick<IndustryUseCase, 'classicalMechanisms' | 'pqcMechanisms'>
): MigrationPath[] {
  return GROUPS.map(({ id, label }) => ({
    group: id,
    label,
    today: [
      ...new Set(
        u.classicalMechanisms
          .filter((f) => QUANTUM_BROKEN.has(f) && mechanismGroup(f) === id)
          .map(mechanismName)
      ),
    ],
    replacements: u.pqcMechanisms.filter((f) => mechanismGroup(f) === id).map(replacement),
  })).filter((p) => p.today.length > 0 || p.replacements.length > 0)
}

/** "ML-DSA (FIPS 204)", "LMS (stateful hash-based signature, NIST SP 800-208)", or the bare name. */
export function replacementText(r: MigrationReplacement): string {
  // The registry writes "FIPS 206 (in development)"; inside brackets that reads better with a comma.
  const standard = r.standard?.replace(/\s*\(([^)]*)\)/, ', $1')
  const detail = [r.kind, standard].filter(Boolean).join(', ')
  return detail ? `${r.name} (${detail})` : r.name
}
