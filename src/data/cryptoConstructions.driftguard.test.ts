// SPDX-License-Identifier: AGPL-3.0-only
//
// Driftguards for the construction layer (cryptoConstructions.ts, added
// 2026-11-13). Check ids K1–K15 follow the construction-layer plan. They pin:
//   - the registry is internally consistent (algorithms, outlook, successions);
//   - every value in the three construction columns resolves;
//   - rows agree with the constructions they claim (outlook and algorithms);
//   - every construction is used by an active row;
//   - every proof resolves to an active Library row a reader can open freely;
//   - a standards row on a construction's proof document lists it (K15).
// Per-row proof (a cited document names the construction) is checked by the
// private proof matcher, which reads the cached documents.

import { describe, expect, it } from 'vitest'
import {
  CRYPTO_CONSTRUCTIONS,
  CYCLONEDX_PRIMITIVES,
  HYBRID_CLASSICAL_HALF_ELSEWHERE,
  NO_FAMILY_EXEMPT,
  PQC_OUTLOOK_LABEL,
  STANDARDS_STATUS_LABEL,
  getConstruction,
  instantiationsOf,
  isKnownConstruction,
  type CryptoConstruction,
} from './cryptoConstructions'
import { CRYPTO_MECHANISMS, getMechanismFamily, isKnownMechanism } from './cryptoMechanisms'
import { ALGORITHM_EXPLANATIONS } from './algorithmExplanations'
import { loadIndustryLandscape } from './industryLandscapeData'
import { resolveCitedLibraryItem } from './libraryData'
import { MANIFEST_BY_ID } from '../components/PKILearning/manifest/registry'
import algorithmsGlossary from './glossary/algorithms.json'
import conceptsGlossary from './glossary/concepts.json'
import protocolsGlossary from './glossary/protocols.json'
import standardsGlossary from './glossary/standards.json'
import organizationsGlossary from './glossary/organizations.json'
import pkcs11Glossary from './glossary/pkcs11.json'

const { useCases, standards } = loadIndustryLandscape()

/** Symmetric families: valid on the PQC side because they stay and are only re-sized. */
const SYMMETRIC_FAMILIES = new Set(['AES', 'SHA', 'SNOW3G', 'ZUC', 'ChaCha20', 'Ascon', '3DES'])

const glossaryTerms = new Set(
  [
    algorithmsGlossary,
    conceptsGlossary,
    protocolsGlossary,
    standardsGlossary,
    organizationsGlossary,
    pkcs11Glossary,
  ].flatMap((g) => (Array.isArray(g) ? g : []).map((e: { term: string }) => e.term))
)

function allProofRefs(c: CryptoConstruction): string[] {
  return [
    ...c.proofRefs,
    ...instantiationsOf(c).flatMap((x) => x.inst.proofRefs),
    ...(c.successions ?? []).flatMap((s) => s.proofRefs),
  ]
}

describe('construction layer driftguards', () => {
  it('construction ids are unique and CSV-safe', () => {
    const ids = CRYPTO_CONSTRUCTIONS.map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(id, id).toMatch(/^[A-Za-z0-9][A-Za-z0-9-]*$/)
  })

  it('K1: every value in the construction columns resolves to a construction', () => {
    const bad: string[] = []
    for (const uc of useCases)
      for (const id of [...uc.classicalConstructions, ...uc.pqcConstructions])
        if (!isKnownConstruction(id)) bad.push(`${uc.useCaseId}: ${id}`)
    for (const st of standards)
      for (const id of st.constructionsReferenced)
        if (!isKnownConstruction(id)) bad.push(`${st.standardId}: ${id}`)
    expect(bad).toEqual([])
  })

  it('K2: instantiation algorithms resolve; empty only with a stated reason; builtOn is acyclic', () => {
    for (const c of CRYPTO_CONSTRUCTIONS) {
      for (const { side, inst } of instantiationsOf(c)) {
        for (const a of inst.algorithms)
          expect(isKnownMechanism(a), `${c.id} ${side}: unknown algorithm ${a}`).toBe(true)
        if (inst.algorithms.length === 0)
          expect(
            NO_FAMILY_EXEMPT[c.id],
            `${c.id} ${side}: empty algorithms without a reason`
          ).toBeTruthy()
        expect(inst.proofRefs.length, `${c.id} ${side}: no proof`).toBeGreaterThan(0)
      }
      for (const b of c.builtOn ?? [])
        expect(isKnownConstruction(b), `${c.id} builtOn ${b}`).toBe(true)
    }
    for (const id of Object.keys(NO_FAMILY_EXEMPT)) expect(isKnownConstruction(id), id).toBe(true)
    const visit = (id: string, path: string[]) => {
      expect(path.includes(id), `builtOn cycle: ${[...path, id].join(' → ')}`).toBe(false)
      for (const b of getConstruction(id)?.builtOn ?? []) visit(b, [...path, id])
    }
    for (const c of CRYPTO_CONSTRUCTIONS) visit(c.id, [])
  })

  it('K3: CycloneDX primitive is in the 1.7 enum; "other" states a reason', () => {
    for (const c of CRYPTO_CONSTRUCTIONS) {
      expect(CYCLONEDX_PRIMITIVES as readonly string[], c.id).toContain(c.cycloneDxPrimitive)
      if (c.cycloneDxPrimitive === 'other') expect(c.otherReason, c.id).toBeTruthy()
    }
  })

  it('K4: the PQC outlook matches the instantiations and successions', () => {
    for (const c of CRYPTO_CONSTRUCTIONS) {
      const has = (k: 'classical' | 'pqc' | 'hybrid') => (c[k]?.length ?? 0) > 0
      switch (c.outlook) {
        case 'stays-both':
          expect(has('classical') && (has('pqc') || has('hybrid')), c.id).toBe(true)
          break
        case 'replaced':
          expect(
            (c.successions ?? []).filter((x) => x.relation === 'replaced-by').length,
            `${c.id}: replaced without a successor`
          ).toBeGreaterThan(0)
          expect(has('classical'), c.id).toBe(true)
          break
        case 'extended':
          expect(
            (c.successions ?? []).filter((x) => x.relation === 'extended-by').length,
            `${c.id}: extended without the part that extends it`
          ).toBeGreaterThan(0)
          expect(has('classical'), c.id).toBe(true)
          break
        case 'bridge':
          expect(has('hybrid'), `${c.id}: bridge without a hybrid instantiation`).toBe(true)
          break
        case 'pqc-native':
          expect(has('classical'), `${c.id}: pqc-native with a classical instantiation`).toBe(false)
          expect(has('pqc') || has('hybrid'), c.id).toBe(true)
          break
        case 'no-successor-yet':
          expect(c.noSuccessorReason, c.id).toBeTruthy()
          expect(c.noSuccessorCheckedOn, c.id).toMatch(/^\d{4}-\d{2}-\d{2}$/)
          break
      }
      if (c.outlook !== 'replaced' && c.outlook !== 'extended')
        expect(c.successions ?? [], c.id).toEqual([])
      for (const x of c.successions ?? [])
        expect(x.relation, `${c.id} → ${x.to}`).toBe(
          c.outlook === 'extended' ? 'extended-by' : 'replaced-by'
        )
      // A PQC instantiation names only PQC families or symmetric families.
      for (const inst of c.pqc ?? [])
        for (const a of inst.algorithms) {
          const fam = getMechanismFamily(a)
          expect(
            fam && (!fam.classical || SYMMETRIC_FAMILIES.has(a)),
            `${c.id}: classical asymmetric ${a} in a pqc instantiation`
          ).toBe(true)
        }
      // A hybrid instantiation needs both halves, unless the construction is
      // listed with the reason its classical half is not an algorithm family.
      for (const inst of c.hybrid ?? []) {
        const fams = inst.algorithms.map((a) => getMechanismFamily(a))
        const hasPq = fams.some((f) => f && !f.classical)
        const hasClassical = fams.some((f) => f && f.classical)
        expect(hasPq, `${c.id}: hybrid instantiation without a PQC algorithm`).toBe(true)
        expect(
          hasClassical || Boolean(HYBRID_CLASSICAL_HALF_ELSEWHERE[c.id]),
          `${c.id}: hybrid without a classical half`
        ).toBe(true)
      }
    }
  })

  it('K4b: successions point at real constructions and form no cycle', () => {
    for (const c of CRYPTO_CONSTRUCTIONS)
      for (const s of c.successions ?? []) {
        const to = getConstruction(s.to)
        expect(to, `${c.id} → ${s.to}`).toBeDefined()
        expect(to?.outlook, `${c.id} → ${s.to}: successor is itself being replaced`).not.toBe(
          'replaced'
        )
        expect(s.context, `${c.id} → ${s.to}: no context`).toBeTruthy()
        expect(s.proofRefs.length, `${c.id} → ${s.to}: no proof`).toBeGreaterThan(0)
      }
  })

  /**
   * Rows whose own cited source says the successor is NOT available there yet,
   * with that reason (K4c). Each entry is a sourced statement, not a gap.
   */
  const SUCCESSOR_NOT_AVAILABLE: Record<string, string> = {
    'cloud-kms:Asymmetric-Key-Wrap':
      'AWS-KMS-Import-Wrapping-Keys: AWS KMS imports key material only under RSA or SM2 wrapping keys and cannot import into ML-KEM or ML-DSA keys.',
  }

  it('K4c: a use case running a replaced construction targets its successor', () => {
    const gaps: string[] = []
    for (const uc of useCases)
      for (const id of uc.classicalConstructions) {
        const c = getConstruction(id)
        if (c?.outlook !== 'replaced' || uc.pqcMechanisms.length === 0) continue
        if (SUCCESSOR_NOT_AVAILABLE[`${uc.useCaseId}:${id}`]) continue
        const successors = new Set((c.successions ?? []).map((s) => s.to))
        if (!uc.pqcConstructions.some((p) => successors.has(p)))
          gaps.push(`${uc.useCaseId}: ${id} without one of ${[...successors].join(', ')}`)
      }
    expect(gaps).toEqual([])
  })

  it('K5: construction columns agree with each construction’s outlook', () => {
    const bad: string[] = []
    for (const uc of useCases) {
      for (const id of uc.classicalConstructions)
        if (getConstruction(id)?.outlook === 'pqc-native')
          bad.push(`${uc.useCaseId}: ${id} is new for PQC, not run today`)
      for (const id of uc.pqcConstructions) {
        const o = getConstruction(id)?.outlook
        if (o === 'replaced' || o === 'no-successor-yet')
          bad.push(`${uc.useCaseId}: ${id} (${o}) cannot be a PQC target`)
      }
    }
    expect(bad).toEqual([])
  })

  // An instantiation with no algorithm family (NO_FAMILY_EXEMPT, e.g. a
  // preshared-key construction) is covered by any row: it needs no algorithm.
  it('K6: each claimed construction has an instantiation the row’s algorithms cover', () => {
    const bad: string[] = []
    for (const uc of useCases) {
      const classical = new Set(uc.classicalMechanisms)
      const pqc = new Set(uc.pqcMechanisms)
      const all = new Set([...classical, ...pqc])
      for (const id of uc.classicalConstructions) {
        const c = getConstruction(id)
        if (!c) continue
        const ok = [...(c.classical ?? []), ...(c.hybrid ?? [])].some((inst) =>
          inst.algorithms.every((a) => all.has(a))
        )
        if (!ok) bad.push(`${uc.useCaseId}: classical ${id} needs one of its algorithm sets`)
      }
      for (const id of uc.pqcConstructions) {
        const c = getConstruction(id)
        if (!c) continue
        const ok = [...(c.pqc ?? []), ...(c.hybrid ?? [])].some((inst) =>
          inst.algorithms.every((a) => {
            const fam = getMechanismFamily(a)
            return fam && (fam.classical ? all.has(a) : pqc.has(a))
          })
        )
        if (!ok) bad.push(`${uc.useCaseId}: PQC ${id} needs one of its algorithm sets`)
      }
    }
    expect(bad).toEqual([])
  })

  it('K7: every construction is used by an active row, directly or inside one a use case names', () => {
    // Same rule as constructionUsage(): a standards row counts directly, and
    // "inside" propagates through builtOn from use-case usage only, so every
    // construction that passes here has a non-zero count in the UI.
    const named = useCases.flatMap((u) => [...u.classicalConstructions, ...u.pqcConstructions])
    const used = new Set([...named, ...standards.flatMap((s) => s.constructionsReferenced)])
    const seen = new Set<string>()
    const stack = [...new Set(named)]
    while (stack.length > 0) {
      const id = stack.pop()!
      if (seen.has(id)) continue
      seen.add(id)
      for (const b of getConstruction(id)?.builtOn ?? []) {
        used.add(b)
        stack.push(b)
      }
    }
    const unused = CRYPTO_CONSTRUCTIONS.map((c) => c.id).filter((id) => !used.has(id))
    expect(unused).toEqual([])
  })

  it('K8: every proof resolves to a citable Library row that is not a paid document', () => {
    // A proof names an active row, or a retired row whose superseded_by chain ends at an
    // active row; the row it is checked against is the one the reader lands on.
    // The stricter rule (access_type classified, and never registration-required or
    // blocked) needs the raw CSV and is checked by the private validator.
    const bad: string[] = []
    for (const c of CRYPTO_CONSTRUCTIONS)
      for (const ref of new Set(allProofRefs(c))) {
        const row = resolveCitedLibraryItem(ref)
        if (!row) bad.push(`${c.id}: ${ref} is not a citable Library row`)
        else if (row.accessType === 'paid') bad.push(`${c.id}: ${ref} is paid`)
      }
    expect(bad).toEqual([])
  })

  // Row-level: a row is flagged only when EVERY PQC construction it names is
  // still research or study; one standardised construction can carry the claim.
  it('K9: a research or study PQC construction is not claimed as standardised', () => {
    const bad: string[] = []
    for (const uc of useCases) {
      if (uc.pqcClaimBasis !== 'standardised' || uc.pqcConstructions.length === 0) continue
      const allImmature = uc.pqcConstructions.every((id) => {
        const c = getConstruction(id)
        const statuses = [...(c?.pqc ?? []), ...(c?.hybrid ?? [])].map((i) => i.status)
        return statuses.length > 0 && statuses.every((s) => s === 'study' || s === 'research')
      })
      if (allImmature) bad.push(uc.useCaseId)
    }
    expect(bad).toEqual([])
  })

  // A PQC-side construction is a claim about the row's post-quantum path, so a row
  // whose sources describe none (claim basis 'none') names no PQC construction.
  it('K16: a Standalone PQC side has PQC algorithms, a PQC path and no wrapper construction', () => {
    // NK-03 (2026-12-07): "Standalone" separates "PQC algorithms used directly" from an
    // empty cell that was never assessed, so it must not sit beside a construction.
    const bad = useCases
      .filter((uc) => uc.pqcStandalone)
      .filter(
        (uc) =>
          uc.pqcMechanisms.length === 0 ||
          uc.pqcClaimBasis === 'none' ||
          uc.pqcConstructions.length > 0
      )
      .map((uc) => uc.useCaseId)
    expect(bad).toEqual([])
  })

  it('K14: a row that claims no PQC path names no PQC construction', () => {
    const bad = useCases
      .filter((uc) => uc.pqcClaimBasis === 'none' && uc.pqcConstructions.length > 0)
      .map((uc) => `${uc.useCaseId}: ${uc.pqcConstructions.join(';')}`)
    expect(bad).toEqual([])
  })

  /**
   * Standards rows whose Library document is a proof of a construction in the
   * registry but that do not cite it, each with the reason (K15). The document
   * was read against the construction's own description; the entry says why the
   * row is right to leave it out.
   */
  const STANDARD_PROOF_NOT_CITED: Record<string, string> = {
    'draft-ietf-mls-pq-ciphersuites:MLS-PQ-Combiner':
      'draft-ietf-mls-pq-ciphersuites-07 supports the ML-KEM cipher-suite half of the combiner instantiation. The combiner itself is specified in draft-ietf-mls-combiner, which has its own standards row.',
    'NIST-SP-800-227:ECDH-KA':
      'NIST SP 800-227 is the proof for ECDH-KA’s successor (key encapsulation, used in hybrids); it specifies KEMs, not elliptic-curve key agreement, so its standards row is right to list only the KEM-side constructions.',
  }

  // A standards row whose Library document is one of a construction's proofs
  // (its own, an instantiation's or a succession's) lists that construction, so the standards counts in the construction
  // views cannot silently miss the document that defines it.
  it('K15: a standards row on a construction’s proof document lists the construction', () => {
    const missing: string[] = []
    const used = new Set<string>()
    for (const st of standards)
      for (const c of CRYPTO_CONSTRUCTIONS) {
        if (!allProofRefs(c).includes(st.libraryRef)) continue
        if (st.constructionsReferenced.includes(c.id)) continue
        const key = `${st.standardId}:${c.id}`
        if (STANDARD_PROOF_NOT_CITED[key]) used.add(key)
        else missing.push(key)
      }
    expect(missing).toEqual([])
    // An exemption that no longer applies must be removed with the fix.
    expect([...used].sort()).toEqual(Object.keys(STANDARD_PROOF_NOT_CITED).sort())
  })

  it('K10: every construction has a complete plain-language explanation', () => {
    for (const c of CRYPTO_CONSTRUCTIONS) {
      const e = c.explain
      expect(e.plain.length, `${c.id}: plain`).toBeGreaterThan(60)
      expect(e.whyItMattersForPqc.length, `${c.id}: why`).toBeGreaterThan(30)
      expect(e.diagram.inputs.length, `${c.id}: diagram inputs`).toBeGreaterThan(0)
      expect(e.diagram.outputs.length, `${c.id}: diagram outputs`).toBeGreaterThan(0)
      if (e.glossaryTerm)
        expect(glossaryTerms.has(e.glossaryTerm), `${c.id}: glossary ${e.glossaryTerm}`).toBe(true)
      if (e.learnModuleId)
        expect(MANIFEST_BY_ID[e.learnModuleId], `${c.id}: module ${e.learnModuleId}`).toBeDefined()
    }
  })

  it('K10: every algorithm family has a plain-language explanation (D6)', () => {
    const families = CRYPTO_MECHANISMS.map((m) => m.family)
    expect(Object.keys(ALGORITHM_EXPLANATIONS).sort()).toEqual([...families].sort())
    for (const [fam, e] of Object.entries(ALGORITHM_EXPLANATIONS)) {
      expect(e.plain.length, fam).toBeGreaterThan(60)
      expect(e.whyItMattersForPqc.length, fam).toBeGreaterThan(20)
      if (e.glossaryTerm)
        expect(glossaryTerms.has(e.glossaryTerm), `${fam}: ${e.glossaryTerm}`).toBe(true)
    }
  })

  it('every outlook and status has a reader-facing label', () => {
    for (const c of CRYPTO_CONSTRUCTIONS) {
      expect(PQC_OUTLOOK_LABEL[c.outlook]).toBeTruthy()
      for (const { inst } of instantiationsOf(c))
        expect(STANDARDS_STATUS_LABEL[inst.status]).toBeTruthy()
    }
  })
})
