// SPDX-License-Identifier: AGPL-3.0-only
/**
 * NIST PQC standardization lifecycle events — the timeline ribbon shown in
 * the Learn tab and the rounds simulator in Workshop step 1.
 */

export type EventKind =
  'milestone' | 'selection' | 'cryptanalysis' | 'reparameterization' | 'standardization'

export interface LifecycleEvent {
  id: string
  date: string // ISO YYYY-MM-DD (day-precision optional → use first of month if unknown)
  kind: EventKind
  title: string
  detail: string
  /** Optional candidate / scheme IDs affected (used by simulator to surface popups) */
  affects?: string[]
}

export const LIFECYCLE_EVENTS: LifecycleEvent[] = [
  {
    id: 'pqc-call-2016',
    date: '2016-12-20',
    kind: 'milestone',
    title: 'NIST PQC Standardization call',
    detail:
      'NIST issues call for proposals for post-quantum public-key encryption, KEM, and signature schemes.',
  },
  {
    id: 'round-3-selection-2020',
    date: '2020-07-22',
    kind: 'selection',
    title: 'Original PQC Round 3 finalists',
    detail:
      'Kyber, Saber, NTRU, Classic McEliece (KEMs); Dilithium, Falcon, Rainbow (signatures). Plus alternates including SIKE, FrodoKEM, BIKE, HQC, SPHINCS+, Picnic, GeMSS.',
  },
  {
    id: 'rainbow-broken-2022',
    date: '2022-02-25',
    kind: 'cryptanalysis',
    title: 'Rainbow broken — Beullens attack',
    detail:
      "A classical attack on the Rainbow multivariate signature scheme puts all its parameter sets below their security targets, and is practical against the smallest one. Rainbow was eliminated. UOV (Rainbow's ancestor) was submitted to the additional-signature call.",
  },
  {
    id: 'first-pqc-winners-2022',
    date: '2022-07-05',
    kind: 'selection',
    title: 'NIST selects Kyber, CRYSTALS-Dilithium, Falcon and SPHINCS+ for standardization',
    detail:
      'Kyber, CRYSTALS-Dilithium, Falcon and SPHINCS+ were selected for standardization. ML-KEM (FIPS 203) is derived from CRYSTALS-Kyber, ML-DSA (FIPS 204) from CRYSTALS-Dilithium, and SLH-DSA (FIPS 205) is a variant of SPHINCS+; Falcon is to be published in FIPS 206 (in development).',
  },
  {
    id: 'sike-broken-2022',
    date: '2022-07-30',
    kind: 'cryptanalysis',
    title: 'SIKE broken — Castryck–Decru attack',
    detail:
      'A classical attack on Supersingular Isogeny Key Encapsulation breaks SIKEp434, its level 1 parameter set, in about ten minutes on a single core. SIKE eliminated. SQIsign also uses isogenies, but it rests on a harder problem, computing endomorphism rings, which this attack does not affect.',
  },
  {
    id: 'sig-on-ramp-call-2022',
    date: '2022-09-06',
    kind: 'milestone',
    title: 'NIST PQC Additional Signatures call',
    detail:
      'Recognizing lattice over-concentration in the signature selections, NIST opens a parallel "on-ramp" call for additional digital signature schemes.',
  },
  {
    id: 'sig-round-1-2023',
    date: '2023-07-17',
    kind: 'milestone',
    title: 'Signature on-ramp Round 1 begins',
    detail: '40 submissions accepted for evaluation. First public cryptanalysis period opens.',
  },
  {
    id: 'fips-203-204-205-2024',
    date: '2024-08-13',
    kind: 'standardization',
    title: 'FIPS 203 / 204 / 205 published',
    detail:
      'ML-KEM (FIPS 203), ML-DSA (FIPS 204), SLH-DSA (FIPS 205) become final federal standards.',
  },
  {
    id: 'sig-round-2-selection',
    date: '2024-10-24',
    kind: 'selection',
    title: 'NIST IR 8528 — Round 2 selection',
    detail:
      '14 of 40 first-round submissions advance to Round 2: CROSS, FAEST, HAWK, LESS, MAYO, Mirath, MQOM, PERK, QR-UOV, RYDE, SDitH, SNOVA, SQIsign, UOV. NIST cites three broad criteria: security, cost and performance, and algorithm and implementation characteristics.',
  },
  {
    id: 'wedge-attack-2025',
    date: '2025',
    kind: 'cryptanalysis',
    title: 'Ran wedge attack on UOV (char 2)',
    detail:
      'Exterior-product attack exposes hidden oil subspace in characteristic-2 UOV instances. Security margins drop on 3 of 4 UOV parameter sets; MAYO-2 loses ~30 bits. (A later small-field attack pushes the UOV sets below target.)',
    affects: ['uov', 'mayo'],
  },
  {
    id: 'hawk-omsvp-refinement',
    date: '2025-02',
    kind: 'reparameterization',
    title: 'HAWK omSVP refinement',
    detail:
      "HAWK team addresses an omSVP-definition discrepancy with a refined formulation. smLIP advances do not currently apply to HAWK's cyclotomic number fields.",
    affects: ['hawk'],
  },
  {
    id: 'hqc-kem-alternate-2025',
    date: '2025-03-11',
    kind: 'standardization',
    title: 'HQC selected as KEM alternate',
    detail:
      'NIST announces it will create a draft standard based on HQC for public comment. It expects the final standard in 2027.',
  },
  {
    id: 'snova-reparam-2025',
    date: '2025-09',
    kind: 'reparameterization',
    title: 'SNOVA odd-characteristic proposal',
    detail:
      'SNOVA team proposes modified parameters using odd-characteristic fields. In that preliminary Category 1 set, the public key and the signature are each smaller than those of FN-DSA (Falcon).',
    affects: ['snova'],
  },
  {
    id: 'furue-ikematsu-2026',
    date: '2026',
    kind: 'cryptanalysis',
    title: 'Furue–Ikematsu small-field attack',
    detail:
      'Independent attack exploiting small-field characteristics in UOV pushes uov-Ip, uov-III, uov-V further below their advertised security strengths.',
    affects: ['uov'],
  },
  {
    id: 'snova-wedge-2026',
    date: '2026',
    kind: 'cryptanalysis',
    title: 'Wedge-attack variant against SNOVA',
    detail:
      "A variant of the wedge attack that exploits SNOVA's structure breaks most of its proposed parameter sets, often by a large margin (NIST IR 8610).",
    affects: ['snova'],
  },
  {
    id: 'sig-round-3-selection',
    date: '2026-05-14',
    kind: 'selection',
    title: 'Round 3 down-selection',
    detail:
      'Nine third-round candidates advance: FAEST, MQOM, SDitH (MPCitH); UOV, MAYO, QR-UOV, SNOVA (Multivariate); SQIsign (Isogeny); HAWK (Lattice). Five Round-2 schemes did not advance (CROSS, LESS, Mirath, PERK, RYDE).',
  },
  {
    id: 'hawk-key-recovery-attack',
    date: '2026-07-28',
    kind: 'cryptanalysis',
    title: 'Improved HAWK key-recovery attack',
    detail:
      "An improved key-recovery attack announced on NIST's pqc-forum reduces HAWK-n key recovery to SVP in dimension n/2 + 1, lowering HAWK-512's estimated cost from 2^150 to 2^108 gates; the announcement says it was found by Claude, with minimal technical guidance from people. It does not affect Falcon or ML-DSA.",
    affects: ['hawk'],
  },
  {
    id: 'hawk-withdrawn',
    date: '2026-07-29',
    kind: 'selection',
    title: 'HAWK withdrawn',
    detail:
      'The HAWK submission team withdraws it from the additional signatures process after a new attack roughly halves the lattice-reduction block size needed for key recovery. Eight third-round candidates remain. NIST has set no standardization year.',
    affects: ['hawk'],
  },
]
