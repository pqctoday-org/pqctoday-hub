// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The nine NIST PQC Additional Signatures Round 2 → Round 3 candidates.
 *
 * Sizes are one NIST Category 1 parameter set per scheme, from the Round 3
 * specifications (August 2026). HAWK, withdrawn, keeps its Round 2 HAWK-512
 * sizes.
 */
import type { FamilyId } from './families'

export type CandidateStatus = 'advancing' | 'reparameterised' | 'shrunk' | 'stable' | 'withdrawn'

export interface Candidate {
  /** Stable URL-safe ID */
  id: string
  /** Display name as used by the submission team */
  name: string
  /** Mathematical family */
  family: FamilyId
  /** NIST Category 1 public key size (bytes) */
  publicKeyBytes: number
  /** NIST Category 1 signature size (bytes) */
  signatureBytes: number
  /** NIST Category 1 private key size (bytes) */
  privateKeyBytes: number
  /** Underlying hardness assumption (short label) */
  hardness: string
  /** One-sentence pitch — why NIST kept this scheme */
  whyAdvanced: string
  /** Lifecycle status flag */
  status: CandidateStatus
  /** Specific concerns flagged by NIST or recent cryptanalysis */
  caveats: string
  /** Canonical reference URL */
  referenceUrl: string
}

export const CANDIDATES: Candidate[] = [
  // ── MPC-in-the-Head ────────────────────────────────────────────────────
  {
    id: 'faest',
    name: 'FAEST',
    family: 'mpcith',
    publicKeyBytes: 32,
    privateKeyBytes: 32,
    signatureBytes: 5170,
    hardness: 'AES (symmetric)',
    whyAdvanced:
      'Security rests mainly on AES, the most studied symmetric cipher in existence. Most conservative MPCitH foundation.',
    status: 'stable',
    caveats:
      'Size example: FAEST v3.0 FAEST-128f, with a 32 B public key, a 32 B serialized private key (16 B x plus 16 B k), and a 5,170 B signature. Other parameter sets trade signature size against speed; these are versioned values, not universal family bounds.',
    referenceUrl: 'https://faest.info/faest-spec-v3.0.pdf',
  },
  {
    id: 'mqom',
    name: 'MQOM',
    family: 'mpcith',
    publicKeyBytes: 64,
    privateKeyBytes: 96,
    signatureBytes: 2932,
    hardness: 'Random multivariate quadratic (MQ)',
    whyAdvanced:
      'Best combined pk+sig sizes across all three NIST levels among MPCitH candidates; competitive signing and verification speeds. In MQOM v3.0 (Round 3), Category I signatures are about 2.5 to 3.3 KB across variants.',
    status: 'stable',
    caveats:
      'NIST explicitly flagged that ROM and QROM security proofs need further maturation. MQOM v3.0 has fast and short variants over GF(16) and a shorter variant over GF(2); sizes shown are for MQOM3-L1-gf16-short.',
    referenceUrl: 'https://csrc.nist.gov/projects/pqc-dig-sig/round-3-additional-signatures',
  },
  {
    id: 'sdith',
    name: 'SDitH',
    family: 'mpcith',
    publicKeyBytes: 70,
    privateKeyBytes: 147,
    signatureBytes: 3721,
    hardness: 'Syndrome decoding (random linear codes)',
    whyAdvanced:
      "Coding-theory hardness is studied since the 1970s — alongside FAEST's AES, the most well-analysed foundation in the MPCitH category. SDitH v3.0 (Round 3) has a combined pk+sig of about 3.8 KB at Cat I.",
    status: 'stable',
    caveats:
      'Typically slower than MQOM and FAEST; sizes only become competitive with careful tuning. Sizes shown are for SDitH3-L1-gf2-short (v3.0).',
    referenceUrl: 'https://csrc.nist.gov/projects/pqc-dig-sig/round-3-additional-signatures',
  },

  // ── Multivariate ───────────────────────────────────────────────────────
  {
    id: 'uov',
    name: 'UOV',
    family: 'multivariate',
    publicKeyBytes: 66576,
    privateKeyBytes: 32,
    signatureBytes: 96,
    hardness: 'Unbalanced Oil and Vinegar (MQ + trapdoor)',
    whyAdvanced:
      'Smallest signatures in the competition at NIST Category 1 (96 B). Construction dates to 1999 — an old, well-studied design. Sizes shown are for uov-Is with the compressed public key (66,576 B) and 32 B compressed secret key; the key-size-optimised uov-Ip has a 46,591 B compressed public key and 135 B signatures (Round 3 specification).',
    status: 'reparameterised',
    caveats:
      'In Round 2, the 2025 Ran wedge attack cut the security margins of uov-Ip, uov-III and uov-V, and a 2026 small-field attack by Furue and Ikematsu took them below their targets. The August 2026 Round 3 update changed those three sets and kept characteristic 2. uov-Is, shown here, is unchanged.',
    referenceUrl: 'https://csrc.nist.gov/projects/pqc-dig-sig/round-3-additional-signatures',
  },
  {
    id: 'mayo',
    name: 'MAYO',
    family: 'multivariate',
    publicKeyBytes: 1456,
    privateKeyBytes: 24,
    signatureBytes: 464,
    hardness: 'UOV variant — whipping algorithm expands seed to UOV instance',
    whyAdvanced:
      "Tiny SK (24 B) and small signature (464 B) with manageable PK (~1.5 KB). Solves UOV's public-key-size problem via seed expansion.",
    status: 'reparameterised',
    caveats:
      'In Round 2 the wedge attack left the MAYO2 set about 30 bits short. The August 2026 Round 3 update changed MAYO1 and MAYO2, kept characteristic 2, and sized MAYO2 against a newer key-recovery attack by Ran and Merz that was not yet published. Sizes shown are for MAYO1.',
    referenceUrl: 'https://csrc.nist.gov/projects/pqc-dig-sig/round-3-additional-signatures',
  },
  {
    id: 'qr-uov',
    name: 'QR-UOV',
    family: 'multivariate',
    publicKeyBytes: 24256,
    privateKeyBytes: 32,
    signatureBytes: 200,
    hardness: 'Quotient-ring UOV (odd characteristic)',
    whyAdvanced:
      'Only multivariate candidate immune to the original Ran wedge attack — odd-characteristic field design dodged the structural exploit. Sizes shown are for the balanced Cat I set (q=127, v=156, m=54, ℓ=3).',
    status: 'stable',
    caveats:
      'Subsequent extensions of the wedge attack to odd characteristic did not reduce security below existing attack complexities, but the analysis remains ongoing.',
    referenceUrl: 'https://csrc.nist.gov/projects/pqc-dig-sig/round-3-additional-signatures',
  },
  {
    id: 'snova',
    name: 'SNOVA',
    family: 'multivariate',
    publicKeyBytes: 1016,
    privateKeyBytes: 96,
    signatureBytes: 272,
    hardness: 'Simple Noncommutative-ring UOV (block-ring + whipping)',
    whyAdvanced:
      'Most aggressive size optimisation in the multivariate family. Its Category 1 combined pk+sig is smaller than that of FN-DSA (Falcon).',
    status: 'reparameterised',
    caveats:
      'NIST (May 2026) did not see SNOVA as having reached a stable form: in Round 2 a wedge-attack variant broke most of its parameter sets. The August 2026 Round 3 update reformulated the scheme and added odd-field options; the recommended sets still work over GF(16). Sizes shown are for SNOVA_I_S.',
    referenceUrl: 'https://csrc.nist.gov/projects/pqc-dig-sig/round-3-additional-signatures',
  },

  // ── Isogeny ────────────────────────────────────────────────────────────
  {
    id: 'sqisign',
    name: 'SQIsign',
    family: 'isogeny',
    publicKeyBytes: 83,
    privateKeyBytes: 270,
    signatureBytes: 200,
    hardness: 'Supersingular isogeny endomorphism ring problem',
    whyAdvanced:
      'Smallest combined pk+sig of any PQC signature candidate by a wide margin (200 B sig + 83 B pk at NIST Cat 1, fits in one Ethernet frame).',
    status: 'stable',
    caveats:
      'Cousin scheme SIKE was broken in 2022 by torsion-point exploit — SQIsign does not expose torsion points but the math remains young. Constant-time signing is an open implementation challenge.',
    referenceUrl: 'https://csrc.nist.gov/projects/pqc-dig-sig/round-3-additional-signatures',
  },

  // ── Lattice ────────────────────────────────────────────────────────────
  {
    id: 'hawk',
    name: 'HAWK',
    family: 'lattice',
    publicKeyBytes: 1024,
    privateKeyBytes: 184,
    signatureBytes: 555,
    hardness: 'Search Module Lattice Isomorphism (smLIP) + One-More-SVP (omSVP)',
    whyAdvanced:
      'Compact lattice signatures with integer-only arithmetic — eliminates the floating-point side-channel hazard that makes FN-DSA hard to deploy on constrained hardware.',
    status: 'withdrawn',
    caveats:
      'Withdrawn by its submission team on 29 July 2026, after a new attack roughly halved the lattice-reduction block size needed to recover an equivalent private key.',
    referenceUrl: 'https://csrc.nist.gov/projects/pqc-dig-sig/round-3-additional-signatures',
  },
]

export const CANDIDATES_BY_ID: Record<string, Candidate> = Object.fromEntries(
  CANDIDATES.map((c) => [c.id, c])
)

export function getCandidate(id: string): Candidate | undefined {
  return CANDIDATES_BY_ID[id] // eslint-disable-line security/detect-object-injection
}
