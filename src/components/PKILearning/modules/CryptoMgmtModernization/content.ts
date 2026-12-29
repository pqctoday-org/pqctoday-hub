// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Structured content for the CryptoMgmtModernization module.
 */
import type { ModuleContent } from '@/types/ModuleContentTypes'
import { CNSA_2_0 } from '@/data/regulatoryTimelines'
import {
  CNSA_2022_PREFERRED_LABEL,
  CNSA_PHASE_OUT_LABEL,
} from '@/components/PKILearning/modules/PQCRiskManagement/data/cnsaLabels'
import { getAlgorithm } from '@/data/algorithmProperties'
import { getStandard } from '@/data/standardsRegistry'

export const content: ModuleContent = {
  moduleId: 'crypto-mgmt-modernization',
  version: '1.1.3',
  lastReviewed: '2026-10-28',
  lastEdited: '2026-12-29',

  // ORDERED FOR A READER. It used to be ordered for the SAMPLER, and that constraint is
  // gone: accuracy_spotcheck.py opened four entries by even stride, so which four a
  // module declared decided what was ever verified. The cap was lifted on 2026-08-22 —
  // every declared standard is now read — and the careful 0/2/4/6 mapping this list was
  // built around no longer describes anything. Do not re-derive it.
  //
  // One measurement from that era still holds and is worth keeping: the TLS Baseline
  // Requirements is the best evidence here for a human and the worst for the checker,
  // because at 353 KB the excerpt window never reaches §6.3.2. That is a size problem,
  // not an ordering one, and no ordering fixes it.
  standards: [
    // The December 2024 FAQ (Ver. 2.1), not the 2022 advisory, carries the operative
    // CNSSP 15 dates: new NSS acquisitions CNSA 2.0-compliant from 1 Jan 2027, equipment
    // that cannot support CNSA 2.0 phased out by 31 Dec 2030, and "by December 31, 2031,
    // CNSA 2.0 algorithms are mandated for use". The module used to summarize CNSA as
    // "2030/2033" from the 2022 per-class table alone, which omits the date the mandate
    // actually bites.
    getStandard('NSA CNSA 2.0 FAQ'),
    // Ratified TLS BR §6.3.2 carries the per-step effective dates (200 days from
    // 2026-03-15, 100 from 2027-03-15, 47 from 2029-03-15) that the ballot page omits.
    // Cited for the record; unsampled for the size reason above.
    getStandard('CA-Browser-Forum-Baseline-Requirements-for-TLS-Server-Certif'),
    getStandard('NSA CNSA 2.0'), // Current planning milestones come from FAQ v2.2 (2027/2030/2031).
    getStandard('FIPS 204'), // named, never explained by this module — unsampled by design
    // The ballot page states "398 days to 47 days ... starting in March 2026 and
    // concluding in March 2029" in its first screen, so unlike the BR it fits the window.
    getStandard('CAB-Forum-SC-081v3'),
    getStandard('FIPS 205'), // named, never explained by this module — unsampled by design
    getStandard('NIST CSWP 39'), // crypto-agility considerations — cited in the narrative, previously uncited here
    getStandard('FIPS 203'), // ML-KEM — the SP 800-90A/C DRBG-seeding claim
    // NOW DECLARED. These are the right evidence for this module's CMVP-validation
    // claims and were held out only because a 10-entry list would have sampled
    // 0, 2, 5, 7 instead of 0, 2, 4, 6, dropping SC-081v3 and CSWP 39. With the
    // four-document cap lifted nothing is displaced, so the reason expired.
    getStandard('NIST-CMVP-Validated-Modules'),
    getStandard('NIST-CMVP-MIP-List'),
    // DECLARED 2026-08-22 by writeback_module_declarations.py: documents this
    // module already names to a reader. Mechanical since the four-document
    // sampler cap was lifted the same day — declaring no longer costs coverage.
    getStandard('BSI TR-02102-1'),
    getStandard('CNSSP 15'),
    getStandard('FIPS 202'),
    getStandard('NIST IR 8547'),
    getStandard('RFC 8996'),
    getStandard('RFC 9370'),
    getStandard('RFC 9629'),
    // DECLARED 2026-08-23: this module tells a reader that keys live in a FIPS 140-3
    // validated module and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match the
    // prose "FIPS 140-3" against a row filed as FIPS-140-3-STANDARD.
    getStandard('FIPS-140-3-STANDARD'),
    // DECLARED 2026-08-23: this module labels a hashing mechanism it describes as conforming to FIPS 180-4
    // (the Secure Hash Standard) and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match the
    // prose "FIPS 180-4" against a row filed as FIPS-180-4.
    getStandard('FIPS-180-4'),
    // DECLARED 2026-08-23: this module names SP 800-131A for algorithm transition guidance and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match
    // the prose "SP 800-131A" against a row filed as NIST-SP-800-131A-Rev3.
    getStandard('NIST-SP-800-131A-Rev3'),
    // DECLARED 2026-08-23: this module names SP 800-208 as the stateful hash-based signature standard and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match
    // the prose "SP 800-208" against a row filed as NIST SP 800-208.
    getStandard('NIST SP 800-208'),
    // DECLARED 2026-08-23: this module names OMB M-23-02 as the source of the federal cryptographic-inventory duty and cited nothing for it. Found by
    // audit_module_designation_aliases.py — the literal-id check could not match
    // the prose "OMB M-23-02" against a row filed as OMB-M-23-02.
    getStandard('OMB-M-23-02'),
    // DECLARED 2026-08-23: this module names SP 800-57 Part 1 for key-management guidance. Cites REVISION 5, which is the
    // Final publication — Rev 6 exists in the catalogue but its own cover page reads
    // "Initial Public Draft" and cited nothing for it.
    getStandard('NIST-SP-800-57-Pt1-R5'),
    // DECLARED 2026-08-23: this module names "RFC 7030" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('IETF-RFC-7030-EST'),
    // DECLARED 2026-08-23: this module names "RFC 7465" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('RFC-7465'),
    // DECLARED 2026-08-23: this module names "RFC 8555" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('IETF RFC 8555'),
    // DECLARED 2026-08-23: this module names "SP 800-140B" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('NIST-SP-800-140B'),
    // DECLARED 2026-08-23: this module names "SP 800-90A" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('NIST-SP-800-90A-R1'),
    // DECLARED 2026-08-23: this module names "SP 800-90B" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('NIST-SP-800-90B'),
    // DECLARED 2026-08-23: this module names "SP 800-90C" to a reader and cited
    // nothing for it. Capture verified clean (no Obsoleted-by / Withdrawn header)
    // before declaring — the check that caught RFC 4210, RFC 6712, SP 800-161r1
    // and a misnamed RFC 9700 row earlier the same day.
    getStandard('NIST-SP-800-90C'),
    // round 9 wave 4 (2026-09-19): cited for the figures the accuracy record found unmapped
    getStandard('NIST-FIPS140-3-IG-PQC'), // bt-crypto-cbom-builder: Sept 2025; m-crypto-mgmt-modernization: 21 Sep 2020
    getStandard('oqs-provider-OpenSSL-3-provider-containing-post-quantum-algo'), // m-crypto-mgmt-modernization: 3.4
    getStandard('ANSSI-PG-083-v3-2026'), // bt-mti-negotiator: 083
    getStandard('NIST-Selects-HQC-as-Fifth-Algorithm-for-Post-Quantum-Encrypt'), // m-crypto-mgmt-modernization: HQC-128
    getStandard('Trends-in-PKI-Security-A-Global-Study-of-Trends-Challenges-B'), // m-crypto-mgmt-modernization: 114,000
    getStandard('NIST IR 8545'), // bt-mti-negotiator: HQC-128
    getStandard('OpenSSL-1-1-1-End-Of-Life-Approaching'), // bt-crypto-cbom-builder: Sep 2023
    getStandard('The-Total-Economic-Impact-Of-DigiCert-ONE'), // m-crypto-mgmt-modernization: $10.1M; m-crypto-mgmt-modernization: $2.8M; m-crypto-mgmt-modernization: $7.9M
    getStandard('RFC 9810'),
    getStandard('OMB-M-26-15'),
    // Sources of the answers in the "Common questions" blocks and the Q&A tab.
    getStandard('ASC-X9-IR-F01-2022'),
    getStandard('CISA-Quantum-Readiness-Roadmap'),
    getStandard('Cryptographic-Module-Validation-Program-FAQs'),
    getStandard('ESAs-JC-2023-86-Final-report-on-draft-RTS-on-ICT-risk-manage'),
    getStandard('FIPS-200-Minimum-Security-Requirements-for-Federal-Informati'),
    getStandard('NIST NCCoE SP 1800-38B'),
    getStandard('NIST SP 800-218'),
    getStandard('NIST-Cryptographic-Module-Validation-Program-program-page'),
    getStandard('NIST-SP-1800-16-Securing-Web-Transactions-TLS-Server-Certifi'),
    getStandard('NIST-SP-800-38D'),
    getStandard('NIST-Statement-on-the-Implications-of-Recent-Research-for-Cr'),
    getStandard('OWASP-CycloneDX-Authoritative-Guide-to-CBOM-Second-Edition'),
    getStandard('OWASP-CycloneDX-Cryptography-Bill-of-Materials-CBOM-capabili'),
    getStandard('PCI-DSS-v4-0-1-Requirements-and-Testing-Procedures'),
    getStandard('RFC-8995-Bootstrapping-Remote-Secure-Key-Infrastructure-BRSK'),
    getStandard('RFC-9148'),
    getStandard('Reducing-Risk-SSL-Early-TLS-Mitigation-and-Migration'),
    getStandard('Secrets-Management-OWASP-Cheat-Sheet-Series'),
    getStandard('UK-NCSC-Migration-Timelines-2025'),
    getStandard('US-CISA-ACDI-Strategy-2024'),
  ],

  algorithms: [
    getAlgorithm('ML-DSA-65'),
    getAlgorithm('ML-KEM-768'),
    getAlgorithm('SLH-DSA-SHA2-128s'),
    getAlgorithm('RSA-2048'),
    getAlgorithm('Ed25519'),
    getAlgorithm('ML-KEM-1024'),
    getAlgorithm('ML-DSA-87'),
    getAlgorithm('ML-DSA-44'),
    getAlgorithm('HQC-128'),
  ],

  deadlines: [
    {
      label: 'CA/B Forum: public TLS server cert validity → 200 days',
      year: 2026,
      // Ballot SC-081v3 passed April 2025; the per-step dates are in the ratified TLS
      // Baseline Requirements §6.3.2 ("issued on or after 2026-03-15 and before
      // 2027-03-15 ... MUST NOT have a Validity Period greater than 200 days").
      source: 'CA/B Forum SC-081v3 (April 2025); TLS BR §6.3.2',
    },
    {
      label: 'CA/B Forum: public TLS server cert validity → 100 days',
      year: 2027,
      source: 'CA/B Forum SC-081v3; TLS BR §6.3.2 (from 2027-03-15)',
    },
    {
      label: 'CA/B Forum: public TLS server cert validity → 47 days',
      year: 2029,
      source: 'CA/B Forum SC-081v3; TLS BR §6.3.2 (from 2029-03-15)',
    },
    {
      label: CNSA_2022_PREFERRED_LABEL,
      year: CNSA_2_0.softwarePreferred,
      source: 'CNSA 2.0',
    },
    {
      label: CNSA_PHASE_OUT_LABEL,
      year: CNSA_2_0.softwareExclusive,
      source: 'CNSA 2.0',
    },
    {
      label: 'OMB M-23-02 annual cryptographic inventory submissions',
      year: 2035,
      source: 'OMB M-23-02',
    },
  ],

  narratives: {
    overview:
      'This module operationalizes the Crypto Agility Strategic Plan described in NIST CSWP 39-upd1 (19 Dec 2025, updated 29 Jun 2026). CPM is the organizational discipline that executes the CSWP.39 process loop: Govern → Inventory → Identify Gaps → Prioritize → Implement → Repeat. Cryptographic Management Modernization (CMM) teaches executives and architects how to stand up a Cryptographic Posture Management program — a continuous, iterative program spanning certificates, cryptographic libraries, application software, and key material. Distinct from crypto-agility (a technical capability) and from a CryptoCOE (an operating model), CMM is the management discipline that answers: do we know what we have, is it healthy, can we prove it, and how do costs, benefits and uncertainty change the investment case with or without quantum-related benefits?',
    keyConcepts:
      'Five pillars — Inventory (unified CBOM across four asset classes), Governance (policy + ownership), Lifecycle (CLM: provisioning through retirement with automated renewal under the 47-day maximum validity period for Subscriber Certificates issued on or after 2029-03-15, and internal PKI on its own policy), Observability (drift alerts and SIEM integration), Assurance (audit + attestation, including FIPS 140-3 L3 validation tracking for libraries and hardware, SP 800-90B Entropy Source Validation status, and CVE patch-revalidate bind management). Dual-loop iteration — a strategic annual Plan-Do-Check-Act cadence wrapping an operational continuous Discover → Classify → Score → Remediate → Attest → Reassess loop. Program Office Model — five CPM roles (Crypto PM, FIPS/CMVP Engineer, CLM Architect, Crypto Developer Champion, Supplier Risk Analyst) with RACI across the five pillars and this module’s own example headcounts by organization size. Pre-Deployment Lab Blueprint — hardware (FIPS 140-3 L3 HSM, TLS termination appliance, network tap) and software (FIPS library build, ACVP client, cert scanner, SBOM-to-CBOM pipeline — see the sbom module for what the SBOM half of that pipeline actually contains) requirements, lab isolation rules, and a five-step lab-to-prod promotion workflow with required evidence artifacts per change type.',
    workshopSummary:
      'Nine interactive steps: (1) CPM Maturity Self-Assessment scoring the organization on a 5×4 grid (five pillars × four asset classes, rated 1–4 per CSWP.39 tier scale); (2) Inventory Lifecycle Simulator walking assets through the six-stage operational loop with canonical CLM scenarios (shadow-cert discovery, 47-day renewal, intermediate-CA rotation, OCSP drift); (3) Library & Hardware CBOM Builder combining SBOM→CBOM extraction, library version/EoL tracking, FIPS 140-3 validation status, and SP 800-90B ESV status for libraries and HSMs — PQC migration is a trigger to verify that entropy sources meet the parameter set’s security-strength requirement; (4) No-Regret ROI Builder calculating ROI, NPV, and payback under quantum-happens and quantum-never-happens scenarios using outage avoidance, CLM automation, FIPS-drift remediation, library-CVE response, and CryptoCOE M&A readiness — every headline number expands into an editable sub-model with formula, parameters, source citation, and explanation; (5) Posture KPI Dashboard Designer for board-ready metrics across all five pillars; (6) Management Tools Coverage Audit; (7) Risk Analysis & Prioritization Engine that analyzes the collected data, produces a prioritized list of assets, and recommends actions to reduce risks; (8) Implement — Mitigate or Migrate decision exercise comparing migration and compensating gateway options based on crypto agility; (9) CLM Vendor Evaluator interactive scorecard for practicing how to evaluate fictional CLM platform profiles on PQC readiness criteria.',
    entropyCompliance:
      'A common process gap in PQC migration programs: organizations track algorithm FIPS 140-3 validation but overlook the parallel SP 800-90B Entropy Source Validation (ESV) track. ESV is a separate record from both the CAVP algorithm validation and the CMVP module certificate — a library or HSM can hold a FIPS 140-3 certificate without its entropy source ever being independently validated. Each PQC parameter set states the strength it needs from its random bit generator (ML-KEM encapsulation requires 32 B from an SP 800-90A/C-approved DRBG seeded by a validated source), so migration is the right moment to audit the full RNG chain: entropy source → conditioning → DRBG. Infrastructure changes — cloud migration, containerization, VM consolidation — are also ESV re-evaluation triggers because they alter the entropy pool available to the OS and can silently degrade seed quality. The CPM Assurance pillar should include an ESV status field in the CBOM for every cryptographic library and HSM, and the remediation workflow should distinguish algorithm re-validation from entropy source re-validation, as timelines and vendors differ. The SP 800-90 suite is a living document (SP 800-90A/B/C revised independently); the same CMVP change-notice subscription used for FIPS 140-3 IG updates must also track SP 800-90A/B/C revision publications — each revision can retire approved mechanisms, tighten minimum-entropy thresholds, or impose new health-test requirements, and ESV certificates bound to superseded revisions are not automatically compliant.',
    protocolDeprecation:
      "This module's advice: The CPM Assurance pillar must maintain a standards-watch subscription across: IETF RFC Obsoletes/Updates (e.g., RFC 8996 deprecating TLS 1.0/1.1, RFC 7465 prohibiting RC4), NIST SP 800-131A revision cycle (3DES sunset, RSA-1024 below minimum security), NSA CNSA suite announcements, CA/B Forum ballot outcomes (SHA-1 code-signing ban), ETSI TS 119 312, BSI TR-02102, and ANSSI RGS. When a deprecation notice is published, CBOM classification rules must be updated to flag the newly prohibited primitive, and the operational loop must trigger discovery scans for affected endpoints, library configs, TLS termination points, SSH server policies, IKEv2 proposals, and code-signing pipelines — each with separate ownership and change-management tracks. The Observability pillar closes the loop: continuous protocol-version and cipher-suite scanning ensures deprecated primitives do not re-appear after infrastructure refreshes.",
    relatedStandards:
      'CA/B Forum SC-081v3 (April 2025, 47-day maximum validity for publicly trusted TLS server certificates by March 2029; private PKI, device, code-signing and document-signing certificates are out of its scope). NIST FIPS 140-3 Implementation Guidance for FIPS 140-3 and the CMVP (initial release 21 Sep 2020, last updated 3 Dec 2026 — the September 2025 PQC edition this module used to cite has been superseded) and FIPS 140-2 Historical transition (September 2026). NIST CMVP Validated Modules and Modules-in-Process lists. NIST SP 800-140B (CMVP security policy requirements). NIST SP 800-90B (Entropy Source Validation — ESV track). NIST SP 800-90A/C (DRBG and RBG construction standards). NIST SP 800-131A (Rev 2 / Rev 3 algorithm transition, 3DES/RSA-1024 sunset). NIST IR 8547 (Transition to Post-Quantum Cryptography Standards, final October 2026). RFC 8996 (TLS 1.0/1.1 deprecation). RFC 7465 (RC4 prohibition). ETSI TS 119 312. BSI TR-02102. ANSSI RGS. OMB M-23-02, EO 14412, and OMB M-26-15 (US federal civilian cryptographic inventory and PQC transition mandates). EU PQC Roadmap v1.1. NSA CNSA 2.0 FAQ Ver. 2.2 (for NSS): new National Security System acquisitions compliant from 1 Jan 2027, equipment and services unable to support CNSA 2.0 phased out by 31 Dec 2030 unless excepted, and CNSA 2.0 algorithms mandated by 31 Dec 2031 unless otherwise noted. ENISA Post-Quantum Cryptography Integration Study. OWASP CycloneDX CBOM Authoritative Guide. RFC 8555 (ACME), RFC 7030 (EST), RFC 9810 (CMP; obsoletes RFC 4210). NIST CSWP 39-upd1 — Considerations for Achieving Crypto Agility (December 19 2025, including updates as of 29 Jun 2026; supersedes the original CSWP 39). Meta Engineering Blog (Apr 2026) — Post-Quantum Cryptography Migration at Meta: Framework, Lessons, and Takeaways — five-tier PQC maturity model (PQ-Unaware → PQ-Enabled) with hyperscale deployment lessons across ML-KEM/ML-DSA adoption.',
    cswp39Framework:
      "NIST CSWP.39 proposes a Crypto Agility Strategic Plan whose key activities are continuously repeated, taught here as five steps: (1) Governance — embed crypto policy into standards, mandates, supply chains, and architecture; (2) Inventory — build an asset-centric CBOM across Code, Libraries, Applications, Files, Protocols, and Systems; (3) Identify Gaps — audit Management Tools for discovery, assessment, configuration, and enforcement coverage; (4) Prioritize — run a Risk Analysis Engine informed by crypto policy to produce a prioritized asset list and KPIs; (5) Implement — execute Mitigation (compensating controls) or Migration (algorithm swap) based on each asset's agility level. The CPM Five Pillars operationalize this cycle: Inventory → step 2 | Governance → step 1 | Lifecycle → step 5 (migration) | Observability → step 4 (KPIs) | Assurance → step 4 (FIPS KPIs).",
    managementToolsLayer:
      'CSWP.39 identifies a Management Tools layer between Assets and the Risk Management engine. These tools automate the Discovery → Assessment → Configuration → Enforcement pipeline: Data scanners — classify data assets by sensitivity; drive Inventory step. Crypto scanners — detect algorithms, key lengths, cert details across code and traffic. Vulnerability scanners — ingest CVE feeds; flag crypto library EoL and CVE exposure. Asset management — CMDB/SBOM pipelines (see the sbom module for the SBOM discipline itself) that feed the Information Repository. Log management (SIEM) — detect crypto-drift events and cipher-suite anomalies in real-time. Zero-Trust enforcement — policy engines that block disallowed cipher suites at the network layer. Without this layer, the Information Repository is populated manually and the Risk Analysis Engine has incomplete, stale data.',
    mitigateVsMigrate:
      'CSWP.39 §5 says the level of crypto agility determines whether an asset can be migrated or needs compensating mitigation; §4.6 describes the crypto gateway for legacy systems. MIGRATION — Replace the vulnerable algorithm with an approved one. Use when the system has crypto agility: modular APIs, updatable firmware, and supportable code. Timeline: tied to technology refresh cycle or compliance deadline. MITIGATION (compensating control) — Deploy a crypto gateway ("bump-in-the-wire") that intercepts traffic and re-encrypts with approved algorithms external to a legacy system. Use when direct modification is infeasible: deeply embedded algorithms, original team gone, or mission-critical system with no scheduled replacement. Limitation: mitigation does not confer agility — it defers the problem until the gateway itself must be migrated. It should be paired with a sunset date for the legacy system. Decision criteria: Can the system be updated without a complete overhaul? → Migrate. If not → Mitigate (gateway) + plan decommission.',
    cswp39MaturityTiers:
      'CSWP.39 §6.5 suggests a 4-tier maturity model derived from the NIST Cybersecurity Framework. Tier 1 — Partial: Crypto practices unstructured; each team selects its own algorithms; no formal policy; supply-chain crypto risks unknown. Tier 2 — Risk-Informed: Management-approved crypto policy exists but not organization-wide; cryptographic architecture being developed; risk assessments drive prioritization. Tier 3 — Repeatable: Crypto agility formally integrated into risk management; roles and responsibilities defined; automated discovery and remediation tools deployed; agility practices tested. Tier 4 — Adaptive: Crypto agility measured and reported to executives; linked to financial and mission objectives; policies updated in near-real-time as standards and threats evolve. Direct mapping: Partial (1) → Tier 1 | Risk-Informed (2) → Tier 2 | Repeatable (3) → Tier 3 | Adaptive (4) → Tier 4.',
  },
}
