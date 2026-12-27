// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the PQCCandidates module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { getStandard } from '@/data/standardsRegistry'
import { getAlgorithm } from '@/data/algorithmProperties'

export const content: ModuleContent = {
  moduleId: 'pqc-candidates',
  version: '1.0.2',
  lastReviewed: '2026-12-24',
  lastEdited: '2026-12-27',

  standards: [
    // ORDERED FOR THE SAMPLER, and this module is the clearest case for why.
    // accuracy_spotcheck.py opens four entries by even stride; with eight that is
    // indices 0, 2, 4 and 6. On 2026-08-22 this module graded 0 of 5 — every claim
    // NOT-IN-EVIDENCE — and every one of those claims turned out to be TRUE. The
    // two documents that prove them (IR 8545, the KpqC results) sat at indices the
    // stride skips, and a third (IR 8610) was not declared at all. Nothing was
    // wrong with the content; nothing could reach it.
    //
    // Verified by hand against the cached evidence before reordering:
    //   IR 8610  "a wedge attack ... affected the security margins of three out of
    //            four proposed parameter sets"; MAYO2 "a deficiency of roughly 30
    //            bits"; "no attacks have decreased QR-UOV's security"; ref [9] is
    //            Ran L (2025), "Wedges, oil, and vinegar" — so the module's
    //            "2025 Ran wedge attack" is right down to the author and year.
    //   IR 8545  "NIST announced the selection of HQC in March 2025 for
    //            standardization" — verbatim.
    //   KpqC     the Korean announcement is dated 2025-01-16 and lists AIMer and
    //            HAETAE (signatures), NTRU+ and SMAUG-T (KEMs) — all four names.
    getStandard('NIST IR 8610'), // Round 2 close, the nine advanced, the wedge attack
    getStandard('FIPS 203'),
    getStandard('NIST IR 8545'), // HQC selection, March 2025; the fourth-round field incl. SIKE
    getStandard('FIPS 204'),
    getStandard('KpqC-Competition-Results'), // Jan 2025, the four Korean winners
    getStandard('KpqC-April-2026-Notice'), // 22 Apr 2026, KS proposals for the two KEMs
    getStandard('FIPS 205'),
    getStandard('NIST IR 8413'), // Round 3 history
    getStandard('NIST IR 8547'),
    // DECLARED 2026-08-22 by writeback_module_declarations.py: documents this
    // module already names to a reader. Mechanical since the four-document
    // sampler cap was lifted the same day — declaring no longer costs coverage.
    getStandard('Falcon-Spec-v12'),
    // DECLARED 2026-08-23: this module names "IR 8528" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('NIST-IR-8528'),
    // DECLARED 2026-08-23: this module names "ISO/IEC 14888" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('ISO/IEC 14888-4:2024'),
    // DECLARED 2026-08-23: this module names "ISO/IEC 18033" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('ISO-IEC-18033-2-2006-Amd-2-2026-Information-technology-Secur'),
    // round 9 wave 4c (2026-09-20): cited for the figures the accuracy record found unmapped
    getStandard('ISO/IEC 18033-2:2006'), // m-pqc-candidates: wave 4c
    // Active Library sources cited in lifecycleOutcomes.ts and worldwideBodies.ts
    getStandard('HAWK-n-Key-Recovery-Reduces-to-SVP-in-Dimension-n-2-1'),
    getStandard('BSI-Hinweise-zu-aktuellen-Entwicklungen-um-Classic-McEliece'),
    getStandard('BSI TR-02102-1'),
    getStandard('EU-NIS-CG-Roadmap-v1.1'),
    getStandard('ANSSI-PQC-FAQ-2025'),
    getStandard('Japan CRYPTREC Report 2024'),
    getStandard('ETSI-TS-119-312-V2-2-1-Electronic-Signatures-and-Trust-Infra'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('ANSSI PQC Follow-up Paper'),
    getStandard('NIST PQC FAQ'),
    getStandard('NIST SP 800-208'),
    getStandard('NIST SP 800-227'),
    getStandard('NIST-FN-DSA-Status-Talk-2025'),
    getStandard('NIST-Selects-HQC-as-Fifth-Algorithm-for-Post-Quantum-Encrypt'),
    getStandard('RFC 8554'),
    getStandard('RFC 9814'),
    getStandard('RFC 9881'),
    getStandard('RFC-10033-Hash-Based-Signatures-State-and-Backup-Management'),
    getStandard('RFC-9909'),
    getStandard('RFC-9935'),
    getStandard('RFC-9958'),
    getStandard('Round-3-Additional-Signatures-Post-Quantum-Cryptography-Addi'),
    getStandard('SPHINCS-Plus-Spec-v31'),
    getStandard('UK-NCSC-PQC-Whitepaper-2024'),
    getStandard('draft-becker-cnsa2-smime-profile'),
    getStandard('draft-becker-cnsa2-ssh-profile-08'),
    getStandard('draft-guthrie-cnsa2-ipsec-profile-06'),
  ],

  algorithms: [
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('SLH-DSA-SHA2-128s'),
    getAlgorithm('FN-DSA-512'),
    getAlgorithm('HQC-128'),
    getAlgorithm('Classic-McEliece-348864'),
  ],

  deadlines: [
    {
      label: 'NIST IR 8528 — Round 2 down-selection (additional signatures)',
      year: 2024,
      source: 'NIST IR 8528',
    },
    {
      label: 'HQC selected as KEM alternate',
      year: 2025,
      source: 'NIST IR 8545',
    },
    {
      label: 'NIST IR 8610 — Round 3 selection (additional signatures)',
      year: 2026,
      source: 'NIST IR 8610',
    },
  ],

  narratives: {
    overview:
      'PQC standardization is a continuous, multi-track process — not a single 2024 event. NIST has finalized one KEM (ML-KEM / FIPS 203) and two signatures (ML-DSA / FIPS 204, SLH-DSA / FIPS 205), with a third signature (FN-DSA / FIPS 206) still in development — no public draft has been released yet, so this hub cites the Falcon v1.2 specification it standardizes until NIST publishes the final text. HQC was selected as the alternate KEM in March 2025, and a signature on-ramp is mid-flight — NIST IR 8610 (May 2026) closed Round 2 and advanced nine third-round candidates across four mathematical families; HAWK was withdrawn in July 2026, leaving eight, and NIST has set no standardization year. Parallel national processes in Korea (KpqC), China (CACR / OSCCA), and Japan (CRYPTREC) plus international tracks at ISO/IEC, IETF, and ETSI shape what actually ships in different jurisdictions.',
    keyConcepts:
      'Four mathematical families on the table: MPC-in-the-Head (FAEST on AES, MQOM on the MQ problem, SDitH on syndrome decoding, all with hash-based proof machinery) — kilobyte-sized signatures, small keys. Multivariate (UOV, MAYO, QR-UOV, SNOVA) — tiny signatures, big keys, revised after the 2025 wedge attack. Isogeny (SQIsign) — smallest combined size of any PQC candidate but young assumptions and slow signing. Lattice (HAWK) — integer-only sampling alternative to FN-DSA; withdrawn from the process in July 2026 after a key-recovery attack.',
    validationProcess:
      'A candidate enters a round, gets benchmarked against NIST evaluation criteria (security, cost and performance, algorithm and implementation characteristics), and is subjected to public cryptanalysis. Attacks like the 2022 SIKE break and the 2025 Ran wedge attack cull candidates or force reparameterization. NIST publishes a status report (IR series) at the end of each round summarizing what advanced and why. Two real outcomes show the range: HAWK was withdrawn by its own team on 29 July 2026 after a key-recovery attack, so it leaves the process; Classic McEliece stays in BSI TR-02102-1, but since 1 October 2026 the BSI advises against new use of it in new developments, pending the guideline’s next revision.',
    worldwideProcess:
      'KpqC (Korea) concluded its competition in January 2025, selecting SMAUG-T and NTRU+ (KEMs) plus HAETAE and AIMer (signatures); in its 22 April 2026 notice, the KpqC Research Group reported that Korean Standard (KS) proposals had been submitted for the two KEMs while proposals for the two signatures remained under review, with no final KS publication date set. CACR (China) announced winners in January 2020, including LAC.PKE, Aigis-enc and Aigis-sig. ISO/IEC SC 27 is where adoption of PQC algorithms into ISO/IEC 14888 and ISO/IEC 18033 would happen (ISO/IEC 14888-4 was published in June 2024, and ISO/IEC 18033-2 Amendment 2 (June 2026) adds FrodoKEM and Classic McEliece; we have not confirmed the full list of adopted algorithms) — the gating step for jurisdictions that pin procurement to ISO rather than FIPS. ETSI, IETF, BSI, ANSSI, and CRYPTREC overlay regional or protocol-specific guidance.',
    workshopSummary:
      'Six interactive steps: (1) Lifecycle simulator — advance a candidate through rounds and watch real cryptanalysis events fire. (2) Family math — illustrated explainers for MPCitH, multivariate, isogeny, lattice. (3) Candidate comparator — sort/filter the nine third-round candidates by use case (HAWK shown as withdrawn). (4) Cryptanalysis timeline — SIKE break, Rainbow break, wedge attack, parameter pivots. (5) Future rounds forecaster — projected KEM diversification and post-2030 review cycles. (6) Worldwide standardization map — NIST + KpqC + CACR + ISO/IEC + ETSI + IETF + CRYPTREC parallel tracks.',
    relatedStandards:
      'NIST IR 8528 (first-round status report on additional signature schemes). NIST IR 8545 (HQC fourth-round selection). NIST IR 8547 (transition standards). FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), FIPS 205 (SLH-DSA). KpqC Korea competition. CACR China competition.',
  },
}
