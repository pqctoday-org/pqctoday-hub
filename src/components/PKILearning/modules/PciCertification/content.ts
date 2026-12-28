// SPDX-License-Identifier: AGPL-3.0-only
// OWNER: Scaffold
/**
 * Structured content for the PCI Certification deep dive (LM-071).
 *
 * SPLIT 2026-09-27 (out of LM-065, then out of LM-067 the same day): this
 * module lists exactly the references its own files cite (plus any that were
 * listed for its scheme but cited nowhere). The
 * four certification modules share some rows because the fundamentals'
 * shared-PQC sections cite scheme documents too.
 *
 * `standards[]` is the plan r2 §7 source set: the rows "already in" the
 * library plus the WS-1 rows added on 24 September 2026 (library_09242026.csv).
 * Every id below was checked against that CSV (status=active) — getStandard()
 * throws at module-init on an unknown id.
 *
 * Grouped policy/program first, then specifications, so the spot-check stride
 * sample (moduleStandardsOrdering.driftguard.test.ts) reads scheme documents.
 *
 * The six rows that were pending here (build spec §6.2) landed on 2026-09-25
 * and are now cited properly rather than in plain text.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'pci-certification',
  lastReviewed: '2026-11-01',
  // lastReviewed is the owner's sign-off of 1 November 2026 (moduleReviewHonesty.test.ts); the
  // revision record backs it. The on-page notice follows it (common/moduleReviewStatus.ts).
  version: '1.0.0',
  lastEdited: '2026-12-28',

  standards: [
    // ── PCI (public PCI SSC pages only, plan r2 D4; Document Library PDFs are not declared) ──
    getStandard('PCI-SSC-Blog-Publishes-PTS-HSM-v5-0'),
    getStandard('PCI-SSC-Bulletin-PTS-HSM-v4-Extension'),
    getStandard('PCI-PTS-Listing-Field-Definitions'),
    getStandard('PCI-SSC-P2PE-Program-Page'),
    getStandard('PCI-SSC-Blog-KMO-v1-0-Published'),
    getStandard('PCI-SSC-Blog-Authentication-Cryptography-Guidance'),
    getStandard('PCI-DSS-v4-0-1-Requirements-and-Testing-Procedures'),
    // FIPS 140-2 → 140-3 transition dates the PCI data cites (pciData.ts)
    getStandard('NIST-CMVP-140-2-to-140-3-Transition-Timeline'),
    getStandard('Just-Released-Version-3-1-of-the-PCI-PIN-Security-Standard'), // second source for claim:2ea3a54da34ed289
    getStandard('PCI-SSC-Key-Blocks-101-104-AES-TDES-key-management'),
    getStandard('PCI-SSC-blog-The-Quantum-Leap-Preparing-for-Post-Quantum-Cry'),
    getStandard('PCI-SSC-blog-The-Quantum-Leap-Preparing-for-Post-Quantum-Cry-2'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('About-Us'),
    getStandard('CISA-PQC-CATEGORY-LIST-2026'),
    getStandard('Cloudflare-PQ-Internet-2025'),
    getStandard('EMV-Payment-Tokenisation'),
    getStandard('ESAs-JC-2023-86-Final-report-on-draft-RTS-on-ICT-risk-manage'),
    getStandard('NIST IR 8547'),
    getStandard('NIST PQC FAQ'),
    getStandard('NIST-SP-800-131A-Rev2'),
    getStandard('NIST-Statement-on-the-Implications-of-Recent-Research-for-Cr'),
    getStandard('PCI-DSS-v4-0-Compensating-Controls-vs-Customized-Approach'),
    getStandard('PCI-SSC-Issues-Statement-on-Acceptable-Cryptography'),
    getStandard('RFC 8879'),
    getStandard('UK NCSC PQC Guidance'),
    getStandard('UK-NCSC-PQC-Whitepaper-2024'),
  ],

  // The anchor product's change (build spec §5): adding ML-KEM and ML-DSA. The
  // parameter sets are the ones EUCC ACM v2 recommends (plan r2 §5, Path C).
  algorithms: [getAlgorithm('ML-KEM-768'), getAlgorithm('ML-DSA-65')],

  deadlines: [
    // Deliberately empty. Market/policy deadlines are read at runtime from the
    // Hub timeline facts (build spec §5), never typed into this module; scheme
    // clocks (plan r2 §5.8) are cited to their library rows in the prose.
  ],

  narratives: {
    overview:
      'PCI Certification examines payment cryptography device approvals and operational assessments across four PCI Security Standards Council programs: PCI PTS HSM device approval alongside the payment operating stack (PCI PIN Security, Point-to-Point Encryption P2PE, and Key Management Operations KMO v1.0), plus their relationship to PCI DSS v4.0.1 and separate NIST FIPS 140-3 module validations.',
    keyConcepts:
      'Device approval is distinct from entity operational assessment: PCI PTS HSM evaluates and lists hardware security module devices (marking approvals restricted or unrestricted, and recording PQC capability notations whose implementation details live in the device Security Policy), whereas PIN Security, P2PE (v3.2 mandatory for new submissions from 1 January 2026), and KMO v1.0 (published 14 September 2026) govern how organizations operate HSMs and manage payment keys. A FIPS 140-3 Level 3 certificate is separate evidence under CMVP and never automatically grants PCI PTS HSM approval. Grounded strictly in public PCI SSC sources, the module also tracks PTS HSM v5.0 transition clocks, symmetric key-block migration context, and PCI SSC post-quantum readiness guidance.',
    workshopSummary:
      'The Payment HSM evidence review workshop walks practitioners through cross-checking a payment HSM’s public PCI PTS listing fields, device version and firmware scope, Security Policy PQC notation, separate CMVP FIPS 140-3 certificate status, and the operational KMO/PIN/P2PE assessment boundary before relying on a vendor claim.',
    relatedStandards:
      'PCI PTS HSM v5.0 announcement and PCI PTS Listing Field Definitions; PCI Key Management Operations (KMO v1.0, September 2026); PCI Point-to-Point Encryption (P2PE v3.2 program requirements); PCI PIN Security v3.1 and PCI Key Blocks guidance; PCI DSS v4.0.1; the PCI SSC statement on acceptable cryptography (8 December 2026) and its "The Quantum Leap" interview series; and the NIST CMVP FIPS 140-2 to 140-3 transition timeline.',
  },
}
