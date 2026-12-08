// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Driftguards for the parameter-set columns (classical_parameters, pqc_parameters).
 *
 * The columns name the exact parameter sets a use case runs or targets, such as
 * ECDSA P-256 or ML-KEM-768. The rules:
 *  P1  every value is an ALGORITHM_REGISTRY key, so the card can show its sizes;
 *  P2  the value's family is on the same side of the same row (a parameter set
 *      never appears without the mechanism family it belongs to);
 *  P3  no value is listed twice in a cell or on both sides of a row;
 *  P4  a filled cell needs a cited source (mechanismRefs): empty means no source
 *      names a parameter set, never "unknown but probably P-256";
 *  P5  hybrids are recorded as their components plus a construction, the way the
 *      family columns already do it (cross-web-tls: X25519 classical, ML-KEM PQC,
 *      Hybrid-KEM construction). A hybrid name (X25519MLKEM768, sntrup761x25519) is
 *      not a registry key, so P1 refuses it, and a classical component on the PQC
 *      side has no PQC family there, so P2 refuses that.
 * Every registry key must also belong to at least one mechanism family (P0), or it
 * could never pass P2.
 */
import { describe, expect, it } from 'vitest'
import { loadIndustryLandscape, type IndustryUseCase } from './industryLandscapeData'
import { CRYPTO_MECHANISMS } from './cryptoMechanisms'
import { ALGORITHM_REGISTRY } from './algorithmProperties'

const FAMILIES_OF = new Map<string, string[]>()
for (const m of CRYPTO_MECHANISMS)
  for (const key of m.registryMembers)
    FAMILIES_OF.set(key, [...(FAMILIES_OF.get(key) ?? []), m.family])

type ParamRow = Pick<
  IndustryUseCase,
  | 'useCaseId'
  | 'classicalMechanisms'
  | 'pqcMechanisms'
  | 'classicalParameters'
  | 'pqcParameters'
  | 'mechanismRefs'
>

function parameterProblems(uc: ParamRow): string[] {
  const out: string[] = []
  const sides = [
    ['classical', uc.classicalParameters, uc.classicalMechanisms],
    ['pqc', uc.pqcParameters, uc.pqcMechanisms],
  ] as const
  for (const [side, params, mechs] of sides) {
    if (new Set(params).size !== params.length)
      out.push(`P3 ${uc.useCaseId}: ${side} repeats a value`)
    for (const p of params) {
      if (!(p in ALGORITHM_REGISTRY)) {
        out.push(`P1 ${uc.useCaseId}: ${side} "${p}" is not a registry key`)
        continue
      }
      const fams = FAMILIES_OF.get(p) ?? []
      if (!fams.some((f) => mechs.includes(f)))
        out.push(
          `P2 ${uc.useCaseId}: ${side} "${p}" (${fams.join('/')}) has no family on that side`
        )
    }
  }
  const both = uc.classicalParameters.filter((p) => uc.pqcParameters.includes(p))
  if (both.length) out.push(`P3 ${uc.useCaseId}: on both sides: ${both.join(', ')}`)
  const filled = uc.classicalParameters.length + uc.pqcParameters.length > 0
  if (filled && uc.mechanismRefs.length === 0)
    out.push(`P4 ${uc.useCaseId}: filled with no mechanismRefs`)
  return out
}

describe('parameter-set columns', () => {
  const { useCases } = loadIndustryLandscape()

  it('P0: every registry key belongs to a mechanism family', () => {
    const orphans = Object.keys(ALGORITHM_REGISTRY).filter((k) => !FAMILIES_OF.has(k))
    expect(orphans).toEqual([])
  })

  it('P1–P4 hold on every live row', () => {
    expect(useCases.length).toBeGreaterThan(100)
    expect(useCases.flatMap(parameterProblems)).toEqual([])
  })

  describe('the rules themselves (synthetic rows)', () => {
    const base: ParamRow = {
      useCaseId: 'x',
      classicalMechanisms: ['ECDSA', 'X25519'],
      pqcMechanisms: ['ML-KEM'],
      classicalParameters: [],
      pqcParameters: [],
      mechanismRefs: ['RFC 8446'],
    }
    const codes = (r: Partial<ParamRow>) =>
      parameterProblems({ ...base, ...r }).map((s) => s.split(' ')[0])

    it('accepts registry keys whose family is on the same side', () => {
      expect(
        codes({ classicalParameters: ['ECDSA P-256'], pqcParameters: ['ML-KEM-768'] })
      ).toEqual([])
    })
    it('P1 refuses a hybrid or unknown name', () => {
      expect(codes({ pqcParameters: ['X25519MLKEM768'] })).toEqual(['P1'])
      expect(codes({ classicalParameters: ['P-256'] })).toEqual(['P1'])
    })
    it('P2 refuses a set whose family is missing or on the other side', () => {
      expect(codes({ classicalParameters: ['ECDH P-256'] })).toEqual(['P2'])
      expect(codes({ classicalParameters: ['ML-KEM-768'] })).toEqual(['P2'])
    })
    it('P3 refuses repeats', () => {
      expect(codes({ classicalParameters: ['ECDSA P-256', 'ECDSA P-256'] })).toEqual(['P3'])
    })
    it('P4 refuses a filled row with no cited source', () => {
      expect(codes({ classicalParameters: ['ECDSA P-256'], mechanismRefs: [] })).toEqual(['P4'])
    })
    it('P5 keeps a hybrid as components: classical half on the classical side', () => {
      expect(codes({ classicalParameters: ['X25519'], pqcParameters: ['ML-KEM-768'] })).toEqual([])
      expect(codes({ pqcParameters: ['ML-KEM-768', 'X25519'], pqcMechanisms: ['ML-KEM'] })).toEqual(
        ['P2']
      )
    })
  })
})
