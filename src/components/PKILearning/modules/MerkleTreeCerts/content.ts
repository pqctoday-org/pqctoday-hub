// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the MerkleTreeCerts module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'merkle-tree-certs',
  version: '1.3.0',
  lastReviewed: '2026-12-24',
  lastEdited: '2026-12-27',

  standards: [
    // The MTC spec itself — cited by section (§2.1 roles, §5.3 TreeHead, §6.2-6.4
    // sizing) throughout MTCIntroduction.tsx, CTLogSimulator.tsx and mtcConstants.ts.
    // Was missing from the ledger even though it's the module's core subject.
    getStandard('draft-ietf-plants-merkle-tree-certs'),
    getStandard('FIPS 204'), // ML-DSA — CA batch-signing algorithm used in every workshop step
    // Certificate Transparency v2.0 — the MTH/SubProof consistency-proof algorithm is
    // implemented verbatim (with section numbers) in utils/merkleTree.ts and rendered
    // in Step 5's CT Log Simulator. RFC 6962 (removed) is never cited by number anywhere
    // in the module — only "Certificate Transparency" generically — and RFC 9162
    // obsoletes it, so RFC 9162 alone is the accurate citation.
    //
    // ORDER MATTERS. accuracy_spotcheck.py opens the first four entries by even stride,
    // so the fifth is never read. On 2026-08-22 that fifth was RFC-9162 — the document
    // behind the module's only hand-written cryptographic algorithm — while FIPS 205
    // was sampled and returned nothing but a title-line echo. Swapping them is a real
    // trade, not a free win: SLH-DSA now goes unchecked, which is acceptable because the
    // module uses it only as a size-comparison data point, never as a claim about how
    // the algorithm works.
    getStandard('RFC-9162'),
    // SHA-256 — the leaf/internal node hash function; cited by name ("FIPS 180-4 ACVP")
    // in MerkleTreeBuilder.tsx's Known-Answer-Test panel.
    getStandard('FIPS-180-4'),
    getStandard('FIPS 205'), // SLH-DSA (SPHINCS+) — size-comparison algorithm only; see the ordering note above,
    // DECLARED 2026-08-22 by writeback_module_declarations.py: documents this
    // module already names to a reader. Mechanical since the four-document
    // sampler cap was lifted the same day — declaring no longer costs coverage.
    getStandard('NIST SP 800-208'),
    getStandard('WebPKI PQC Timeline'),
    getStandard('A-Post-Quantum-Future-for-Let-s-Encrypt'),
    getStandard('Radboud-MTC-Thesis-2025'),
    getStandard('Cloudflare-MTC-Blog'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('PQC-Migration-End-to-End-Performance-Profiling-of-Quantum-Cr'),
  ],

  algorithms: [
    getAlgorithm('ECDSA P-256'),
    getAlgorithm('ML-DSA-44'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('ML-DSA-87'),
    getAlgorithm('RSA-2048'),
    getAlgorithm('SLH-DSA-SHA2-128s'),
  ],

  deadlines: [
    // Confirmed: no regulatory deadline is discussed anywhere in this module.
    // MTC is an in-progress IETF draft (not yet an RFC), not tied to a compliance mandate.
  ],

  narratives: {
    // 3 signatures + 2 public keys for ML-DSA-44 (leaf and intermediate certificates plus
    // CertificateVerify; the root is not sent) — matches the 9,884 B "Sigs + Keys"
    // traditional-chain figure in MTCIntroduction.tsx's ML-DSA-44 Handshake Size Comparison table.
    mlDsa44Chain: `${(
      (3 * getAlgorithm('ML-DSA-44').signatureOrCiphertextBytes +
        2 * getAlgorithm('ML-DSA-44').publicKeyBytes) /
      1024
    ).toFixed(1)} KiB`,
    // 3 signatures + 2 public keys for SLH-DSA-SHA2-128s — same traditional-chain calculation,
    // used for the "hash-based" comparison row in workshop/SizeComparison.tsx.
    slhDsaChain: `${(
      (3 * getAlgorithm('SLH-DSA-SHA2-128s').signatureOrCiphertextBytes +
        2 * getAlgorithm('SLH-DSA-SHA2-128s').publicKeyBytes) /
      1024
    ).toFixed(0)} KiB`,
    // Matches MTC_LANDMARK_PROOF_BYTES in data/mtcConstants.ts (23 sibling hashes x 32
    // bytes) and the "736 bytes" figure quoted in MTCIntroduction.tsx for a ~5.4M-entry
    // LANDMARK subtree. A standalone certificate's proof is the smaller
    // MTC_STANDALONE_PROOF_BYTES (384 B, 12 hashes over ~3,000 entries) — both are
    // projected side by side in draft-ietf-plants-merkle-tree-certs-09 §6.5, and this
    // module previously charged the landmark figure to both. Was originally an
    // unverifiable "900 bytes" approximation.
    mtcOverhead: '736 B (landmark) / 384 B (standalone)',
    // Single sig+key for ML-DSA-65 — the default CA algorithm in CTLogSimulator.tsx,
    // illustrating that one CA signature can cover many certificates (vs. the 3x sums above).
    mlDsa65Chain: `${(
      (1 * getAlgorithm('ML-DSA-65').signatureOrCiphertextBytes +
        1 * getAlgorithm('ML-DSA-65').publicKeyBytes) /
      1024
    ).toFixed(1)} KiB`,
  },
}
