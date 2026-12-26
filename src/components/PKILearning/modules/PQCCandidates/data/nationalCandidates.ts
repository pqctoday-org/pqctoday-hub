// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Candidate schemes advancing in non-NIST national standardization tracks.
 * Limited to schemes published as finalists in their respective national
 * competitions (KpqC Korea, CACR China, CRYPTREC Japan).
 */

export type NationalTrack = 'kpqc' | 'cacr' | 'cryptrec'
export type AlgKind = 'KEM' | 'Signature'

export interface NationalCandidate {
  id: string
  name: string
  track: NationalTrack
  kind: AlgKind
  family: string
  /** Brief one-paragraph summary */
  summary: string
  /** Also a NIST on-ramp candidate? */
  alsoInNistOnRamp: boolean
}

export const NATIONAL_CANDIDATES: NationalCandidate[] = [
  // ── KpqC (Korea) ───────────────────────────────────────────────────────
  {
    id: 'smaug',
    name: 'SMAUG-T',
    track: 'kpqc',
    kind: 'KEM',
    family: 'Lattice (MLWE/MLWR hybrid)',
    summary:
      'KpqC Round 2 KEM candidate. Compact key sizes; uses combined MLWE + MLWR for performance-security balance.',
    alsoInNistOnRamp: false,
  },
  {
    id: 'ntru-plus',
    name: 'NTRU+',
    track: 'kpqc',
    kind: 'KEM',
    family: 'Lattice (NTRU variant)',
    summary:
      'KpqC Round 2 KEM candidate. Improvement on classic NTRU with structural changes that simplify implementation.',
    alsoInNistOnRamp: false,
  },
  {
    id: 'paloma',
    name: 'PALOMA',
    track: 'kpqc',
    kind: 'KEM',
    family: 'Code-based',
    summary:
      'KpqC Round 2 KEM candidate, not among the four algorithms selected on 16 January 2025 (AIMer, HAETAE, NTRU+, SMAUG-T). Code-based KEM.',
    alsoInNistOnRamp: false,
  },
  {
    id: 'redog',
    name: 'REDOG',
    track: 'kpqc',
    kind: 'KEM',
    family: 'Code-based (rank metric)',
    summary:
      'KpqC Round 2 KEM candidate, not among the four algorithms selected on 16 January 2025 (AIMer, HAETAE, NTRU+, SMAUG-T). Rank-metric code-based design.',
    alsoInNistOnRamp: false,
  },
  {
    id: 'haetae',
    name: 'HAETAE',
    track: 'kpqc',
    kind: 'Signature',
    family: 'Lattice (Module-LWE)',
    summary:
      'KpqC Round 2 signature candidate. Also submitted to the NIST Additional Signatures Round 1 but did not advance to Round 2.',
    alsoInNistOnRamp: false,
  },
  {
    id: 'aimer',
    name: 'AIMer',
    track: 'kpqc',
    kind: 'Signature',
    family: 'Symmetric (MPCitH)',
    summary:
      'KpqC Round 2 signature candidate. AIM symmetric primitive + MPC-in-the-Head transform — conceptually similar to FAEST but with a different symmetric base.',
    alsoInNistOnRamp: false,
  },
  {
    id: 'mq-sign',
    name: 'MQ-Sign',
    track: 'kpqc',
    kind: 'Signature',
    family: 'Multivariate',
    summary:
      'KpqC Round 2 signature candidate, not among the four algorithms selected on 16 January 2025 (AIMer, HAETAE, NTRU+, SMAUG-T). Based on multivariate quadratic equations, like the Oil and Vinegar family.',
    alsoInNistOnRamp: false,
  },
  {
    id: 'ncc-sign',
    name: 'NCC-Sign',
    track: 'kpqc',
    kind: 'Signature',
    family: 'Lattice',
    summary:
      'KpqC Round 2 signature candidate, not among the four algorithms selected on 16 January 2025 (AIMer, HAETAE, NTRU+, SMAUG-T). A lattice signature from a Korean team.',
    alsoInNistOnRamp: false,
  },

  // ── CACR (China) ───────────────────────────────────────────────────────
  {
    id: 'lac',
    name: 'LAC',
    track: 'cacr',
    kind: 'KEM',
    family: 'Lattice (Ring-LWE)',
    summary:
      'CACR national competition winner (as LAC.PKE; results announced January 2020). Also a NIST Round 2 KEM candidate, not advanced to Round 3 (concerns included non-constant-time error-correction routines). No evidence it was subsequently adopted as an official OSCCA/GB national standard — a competition win, not a deployed design.',
    alsoInNistOnRamp: false,
  },
  {
    id: 'aigis',
    name: 'AIGIS',
    track: 'cacr',
    kind: 'Signature',
    family: 'Lattice (Module-LWE)',
    summary: 'CACR signature track winner. A Dilithium-family lattice construction.',
    alsoInNistOnRamp: false,
  },
  {
    id: 'aigis-enc',
    name: 'AIGIS-Enc',
    track: 'cacr',
    kind: 'KEM',
    family: 'Lattice (Module-LWE/LWR)',
    summary: 'CACR KEM track winner. A Kyber-family lattice construction.',
    alsoInNistOnRamp: false,
  },
  {
    id: 'scloud',
    name: 'SCloud',
    track: 'cacr',
    kind: 'KEM',
    family: 'Lattice (LWE)',
    summary:
      'CACR second-prize winner using unstructured-LWE construction for conservative security at higher bandwidth cost — analogous role to FrodoKEM.',
    alsoInNistOnRamp: false,
  },

  // ── CRYPTREC (Japan) ───────────────────────────────────────────────────
  // Japan does not run its own PQC competition; CRYPTREC studies PQC. Listed
  // here for completeness but with no domestic finalists to enumerate.
]

export const KPQC_CANDIDATES = NATIONAL_CANDIDATES.filter((c) => c.track === 'kpqc')
export const CACR_CANDIDATES = NATIONAL_CANDIDATES.filter((c) => c.track === 'cacr')
