// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the Financial Services & Payments module
 * (module id remains `emv-payment-pqc` — see manifest.ts for why).
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'emv-payment-pqc',
  version: '2.2.0',
  // The latest recorded claim review is 24 Aug. This release changes content,
  // so it updates lastEdited without presenting the edit as an evidence review.
  lastReviewed: '2026-12-24',
  lastEdited: '2026-12-29',

  standards: [
    getStandard('FIPS 186-5'),
    getStandard('FIPS 203'),
    getStandard('FIPS 204'),
    getStandard('FIPS 205'),
    getStandard('Falcon-Spec-v12'),
    // Banking half — each verified against its cached PDF this session.
    getStandard('EPC-342-08-v16-0-1-Guidelines-on-Cryptographic-Algorithms-Us'),
    getStandard('Swift-Customer-Security-Controls-Framework-CSCF-v2026'),
    getStandard('BIS-OTHP107'),
    getStandard('UK-CMORG-PQC-Guidance-2025'),
    getStandard('Europol-QSFF-Call-to-Action-2025'),
    getStandard('FS-ISAC-PQC-Timeline-2026'),
    getStandard('DORA-REG-2022-2554'),
    // Added 2026-07-31: both are sector bodies the module already deep-links to
    // from SECTOR_BODIES, but they were absent here, so they never reached the
    // References tab.
    //
    // 2026-08-01: was G7-Financial-PQC-Roadmap-2026, which is the US Treasury
    // *press release* announcing the statement (download_url is
    // home.treasury.gov/news/press-releases/sb0355). The statement itself is a
    // separate row pointing at the PDF the Treasury and UK Cabinet Office both
    // host. Verified against the cached document: "G7 CYBER EXPERT GROUP
    // STATEMENT ON Advancing a Coordinated Roadmap for the Transition to
    // Post-Quantum Cryptography in the Financial Sector", January 2026.
    getStandard('G7-Financial-PQC-Roadmap-2026'),
    getStandard('SG-MAS-Quantum-Advisory-2024'),
    // Added 2026-08-01: read against the cached PDF (was named-but-unread in
    // EPC_CITED_EMERGING). Sets a dated transition expectation, not an
    // algorithm mandate — see the deadlines[] comment below.
    getStandard('EU-NIS-CG-Roadmap-v1.1'),
    // Added 2026-08-01. All four were already tagged for this module in the
    // library (except CA-CFDIR — see below) yet went uncited, so the References
    // tab omitted the sector's four most substantive PQC sources. Each verified
    // against its cached document and anchored to a live publisher URL.
    //
    // X9 is the body behind X9.143, which this module teaches — citing its own
    // 120-page quantum risk study closes that gap.
    getStandard('ASC-X9-IR-F01-2022'),
    // The module cited BIS Project Leap (BIS-OTHP107) but not BIS's actual
    // sector roadmap. rag-summary.md already listed this as a source, so the
    // summary described a citation the module did not make.
    getStandard('BIS-Paper-158'),
    // Adds a jurisdiction to those in SECTOR_BODIES. NOTE: this row's
    // module_ids does not yet include emv-payment-pqc — the reverse link is owed
    // in the next library revision.
    getStandard('CA-CFDIR-Quantum-Readiness-2023'),
    // Europol/QSFF scoring framework for ranking systems by quantum risk and
    // migration time; mentions EMV throughout.
    getStandard('Europol-FS-ISAC-PQC-Financial-2026'),
    // Added 2026-08-01 for the new open-banking-psd2 section. eur-lex.europa.eu
    // blocks automated fetches; read against the legislation.gov.uk mirror
    // (retained EU law) instead — see the library rows' data_quality_notes.
    getStandard('PSD2-Directive-EU-2015-2366'),
    getStandard('EBA-RTS-SCA-2018-389'),
    // DECLARED 2026-08-23: this module tells a reader that keys live in a FIPS 140-3
    // validated module and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match the
    // prose "FIPS 140-3" against a row filed as FIPS-140-3-STANDARD.
    getStandard('FIPS-140-3-STANDARD'),
    // DECLARED 2026-08-23: this module labels an AES-GCM mechanism it describes as conforming to SP 800-38D
    // and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match the
    // prose "SP 800-38D" against a row filed as NIST-SP-800-38D.
    getStandard('NIST-SP-800-38D'),
    // DECLARED 2026-08-23: this module names SP 800-38B as the CMAC specification and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match
    // the prose "SP 800-38B" against a row filed as NIST-SP-800-38B-Recommendation-for-Block-Cipher-Modes-of-Ope.
    getStandard('NIST-SP-800-38B-Recommendation-for-Block-Cipher-Modes-of-Ope'),
    // round 9 wave 4 (2026-09-19): cited for the figures the accuracy record found unmapped
    getStandard('2025-in-Numbers'), // Historical baseline; the current fleet headline cites EMVCo's Q2 2026 newsletter inline.
    getStandard('ISO-8583-2023-Financial-transaction-card-originated-messages'), // m-emv-payment-pqc: ISO 8583
    getStandard('RFC-9846-The-Transport-Layer-Security-TLS-Protocol-Version-1'), // TLS 1.3 (RFC 8446 row is retired; 9846 is the current text) — m-emv-payment-pqc: 1.3
    getStandard('The-Straits-Times-DBS-PayLah-users-can-scan-UnionPay-QR-code'), // m-emv-payment-pqc: 9.4B
    // Cited in learner text for the hybrid TLS update (published RFC), the card-side findings
    // and EMVCo's stated position, the PCI device and 3DS standards, the NIST transition
    // trajectory shown on the migration timeline, and the Federal Reserve HNDL paper behind
    // Mosca's theorem. Nacha-Quantum-Safe-Payments-Readiness-Road-Map is linked from
    // SECTOR_BODIES as a recommended roadmap only; add it here once its library row is reviewed.
    getStandard('RFC-10024'),
    getStandard('EMVCo-Quantum-Position-Statement'),
    getStandard('EMVCo-JCF-Webinar-2024'),
    getStandard('EMV-Break-Fix-Verify-2021'),
    getStandard('EMV-Key-Management-Explained'),
    getStandard('Post-Quantum-Protocols-for-Banking-Applications'),
    getStandard('Mastercard-Migration-to-Post-Quantum-Cryptography-White-Pape'),
    getStandard('PKCS11-V32-OS-OASIS'),
    getStandard('PCI-SSC-Blog-Publishes-PTS-HSM-v5-0'),
    getStandard('PCI-PTS-Listing-Field-Definitions'),
    getStandard('PCI-SSC-P2PE-Program-Page'),
    getStandard('MAS-P019-2026-PQC-Consultation'),
    getStandard('NIST IR 8547'),
    getStandard('FRB-FEDS-2025093-Blockchain-PQC'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('A-look-at-the-latest-post-quantum-signature-standardization'),
    getStandard('CISA-PQC-CATEGORY-LIST-2026'),
    getStandard('CISA-Quantum-Readiness-Roadmap'),
    getStandard('Cloudflare-PQ-Internet-2025'),
    getStandard('DORA-RTS-2024-1774'),
    getStandard('Integrated-Methodology-for-Information-Security-Risk-Managem'),
    getStandard('NIST CSWP 39'),
    getStandard('NIST PQC FAQ'),
    getStandard('NIST-SP-800-131A-Rev2'),
    getStandard('NIST-SP-800-63B-4'),
    getStandard('PCI-SSC-Issues-Statement-on-Acceptable-Cryptography'),
    getStandard('Project-Leap-Quantum-proofing-the-financial-system'),
    getStandard('RFC-10073-Composite-ML-DSA-for-Use-in-X-509-Public-Key-Infra'),
    getStandard('RFC-9954-Hybrid-Key-Exchange-in-TLS-1-3'),
    getStandard('RFC-9958'),
    getStandard('Side-channel-and-Fault-injection-attacks-over-Lattice-based'),
    getStandard('UK NCSC PQC Guidance'),
    getStandard('UK-NCSC-Migration-Timelines-2025'),
  ],

  algorithms: [
    getAlgorithm('ECDH P-256'),
    getAlgorithm('ECDSA P-256'),
    getAlgorithm('FN-DSA-512'),
    getAlgorithm('ML-DSA-44'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('RSA-2048'),
    getAlgorithm('X25519'),
  ],

  deadlines: [
    // Deliberately empty. Unlike Government & Defense, the financial sector has
    // no dated algorithm mandate — its pressure comes from operational-
    // resilience regulation and HNDL exposure. Inventing dates here would
    // misrepresent the sector.
    //
    // 2026-08-01: re-verified against the primary documents rather than left as
    // an assertion. The sector's own body says so in as many words — G7 CEG,
    // January 2026: "This statement does not set guidance or regulatory
    // expectations", and its dual-track approach "encourages institutions to
    // consider a risk-based prioritization of their systems and data assets
    // rather than prescribe fixed timelines. The period 2030-32 is reflective
    // of the variety of envisaged approaches taken across G7 jurisdictions."
    //
    // The dated obligations that do reach banks are horizontal, not sectoral:
    // the EU NIS CG Coordinated Implementation Roadmap v1.1 sets end-2030 for
    // high-risk use cases and 2035 overall, and the word "financial" does not
    // appear in it. It binds EU-regulated institutions through NIS2/DORA, not
    // as a payments mandate. Populating deadlines[] from it would attribute
    // horizontal policy to the sector — the error this comment guards against.
  ],

  narratives: {
    overview:
      'Advanced module covering post-quantum migration across the whole payments and banking estate: the EMV card ecosystem (over 15.6 billion EMV Chip cards globally at the end of 2025, reported by EMVCo on 15 July 2026; the five selected network profiles do not define that global denominator), retail and card-not-present acceptance, interbank settlement rails, bank key management, and the sector regulation setting the pace. Three learner paths — Cards & Acceptance, Banking & Settlement, Retail & E-Commerce — so no audience is asked for the full 120 minutes.',
    keyConcepts:
      'EMV card authentication: SDA (static RSA), DDA (dynamic RSA per transaction), CDA (combined with application cryptogram). Settlement rails: Swift messaging, domestic RTGS, and correspondent chains. Key blocks: a key wrapped together with its usage attributes so it cannot be repurposed — the attribute binding is the security property. Harvest-now-decrypt-later drives the timetable: exposure is a function of how long data stays sensitive, not of a guessed CRQC date.',
    workshopSummary:
      'Payment Network Comparator — official stance, public evidence, and a clearly labeled public or tentative plan for Visa, Mastercard, American Express, UnionPay and Discover. Transaction Simulator. Card Provisioning Visualizer. Tokenization Explorer. POS Crypto Analyzer. Migration Risk Matrix. Settlement Exposure Modeller — HNDL exposure per rail, driven by retention rather than a guessed CRQC year. Sector Regulation Timeline — sector bodies filtered by jurisdiction, each linked to its cached source document.',
    relatedStandards:
      'EPC 342-08 v16.0.1 (24 June 2026) anchors the banking half: it names ML-KEM, ML-DSA, SLH-DSA and FN-DSA. Planned FIPS 206 is listed by NIST as in development (checked 29 October 2026), so this hub cites the distinct Falcon v1.2 candidate specification rather than presenting it as FIPS text. EPC also cites ANSI X9.143 as the current key-block standard. Swift CSCF v2026 controls 2.1/2.4/2.5A/2.6 point at Swift cryptography guidance that Swift states will follow its post-quantum strategy. BIS Project Leap Phase 2 is the central-bank experiment. This module works against PCI DSS v4.0.1, the edition retained in its standards library; consult the PCI SSC Document Library for the applicable document and access terms. ANSI X9.143, X9.24-1/-2 and TR-31 are paywalled, and are cited here as normative but unobtainable rather than paraphrased.',
  },
}
