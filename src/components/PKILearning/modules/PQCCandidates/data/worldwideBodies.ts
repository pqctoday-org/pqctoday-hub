// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Parallel PQC standardization tracks running outside the NIST process.
 * Survey-level entries for all bodies; drill-down detail for the most
 * active three (KpqC, CACR, ISO/IEC).
 */

export type BodyDepth = 'drill-down' | 'survey'
export type ProcessStage = 'open-call' | 'evaluation' | 'finalists' | 'standardized' | 'monitoring'

export interface StandardsBody {
  id: string
  name: string
  region: string
  /** Survey-level entries get a one-paragraph card; drill-downs get a full panel. */
  depth: BodyDepth
  /** Current process stage (most-active project) */
  stage: ProcessStage
  /** One-line role description */
  role: string
  /** Detailed narrative (used on drill-down panels) */
  detail: string
  /** Reference URL */
  url: string
  /** Relationship to NIST: 'aligned' (adopts NIST output), 'parallel' (independent process), 'overlay' (profiles NIST output for a region/sector) */
  nistRelation: 'aligned' | 'parallel' | 'overlay'
}

export const WORLDWIDE_BODIES: StandardsBody[] = [
  // ── Drill-down: three most-active non-NIST processes ───────────────────
  {
    id: 'kpqc',
    name: 'KpqC (Korea PQC Competition)',
    region: 'South Korea',
    depth: 'drill-down',
    stage: 'finalists',
    role: 'National PQC algorithm competition run by the KpqC Research Group (established 2021), which is a selection process rather than a standards body.',
    detail:
      'The KpqC Research Group (established in 2021; its organization page lists a center head from the National Security Research Institute, NSR, as director) announced the national competition on 25 November 2021, and Round 1 ran from November 2022 to November 2023. The final results were announced on 16 January 2025, with a pointer to the National Intelligence Service (NIS) website notice: NTRU+ and SMAUG-T (KEMs) and AIMer and HAETAE (signatures). Selection by the competition is not the same as a published national standard: in its 22 April 2026 notice the research group says Korean Standard (KS) proposals have been submitted for the two KEMs, proposals for the two signatures are still being reviewed, and the algorithms may change during standardization. HAETAE and AIMer were also submissions to the NIST additional-signature process (Round 1), but neither advanced to Round 2.',
    url: 'https://www.kpqc.or.kr/',
    nistRelation: 'parallel',
  },
  {
    id: 'cacr-china',
    name: 'CACR PQC Competition (China)',
    region: 'China',
    depth: 'drill-down',
    stage: 'finalists',
    role: 'Chinese Association for Cryptologic Research national PQC contest, complemented by OSCCA standards work and by the newer NGCC program, which published 119 first-round candidates in September 2026.',
    detail:
      'CACR, a research organization rather than a standardization body, ran a competition beginning in 2018 that covered both symmetric and asymmetric algorithms, aiming to prompt new post-quantum designs rather than to standardize new schemes.',
    url: 'https://www.cacrnet.org.cn/',
    nistRelation: 'parallel',
  },
  {
    id: 'iso-iec-sc27',
    name: 'ISO/IEC JTC 1 / SC 27',
    region: 'International',
    depth: 'drill-down',
    stage: 'standardized',
    role: 'International standards body standardizing NIST PQC algorithms as well as others, such as Classic McEliece and FrodoKEM.',
    detail:
      'In June 2026 an amendment to ISO/IEC 18033-2 (encryption) added ML-KEM, Classic McEliece and FrodoKEM. SC 27 / WG 2 is also integrating NIST PQC algorithms into the ISO/IEC 14888 (digital signatures) family. ISO/IEC 14888-4 was published in June 2024 and covers stateful signature mechanisms with appendix, where the signer must track used one-time keys and never reuse one. Their security rests on the properties of the hash function beneath them.',
    url: 'https://www.iso.org/committee/45306.html',
    nistRelation: 'aligned',
  },

  // ── Survey: lighter mentions ───────────────────────────────────────────
  {
    id: 'cryptrec',
    name: 'CRYPTREC (Japan)',
    region: 'Japan',
    depth: 'survey',
    stage: 'monitoring',
    role: 'Japanese government cryptographic algorithm evaluation program.',
    detail:
      'CRYPTREC maintains the e-Government Recommended Ciphers List and studies PQC. It runs no PQC competition of its own.',
    url: 'https://www.cryptrec.go.jp/en/',
    nistRelation: 'aligned',
  },
  {
    id: 'ietf',
    name: 'IETF (pquip, lamps) and its research counterpart IRTF (CFRG)',
    region: 'International (standards-setting)',
    depth: 'survey',
    stage: 'evaluation',
    role: 'Internet protocol integration — PQC bindings to TLS, IPsec, SSH, X.509, JOSE/COSE.',
    detail:
      'CFRG reviews PQC primitives for IETF use; the pquip WG produces deployment guidance; lamps defines X.509 PQC bindings (e.g., ML-DSA OIDs, hybrid composite signatures); tls WG specifies hybrid key exchange. The codepoints, not the math, are decided here.',
    url: 'https://datatracker.ietf.org/wg/pquip/about/',
    nistRelation: 'overlay',
  },
  {
    id: 'etsi-qsc',
    name: 'ETSI Quantum-Safe Cryptography',
    region: 'Europe',
    depth: 'survey',
    stage: 'evaluation',
    role: 'European technical specifications, such as TS 103 744 on hybrid key establishment, plus technical reports and migration guidance.',
    detail:
      "ETSI TC CYBER's Quantum-Safe Cryptography WG publishes technical reports on PQC migration, while ETSI TS 119 312 lists cryptographic suites for creating and validating digital signatures, electronic timestamps, and related certificates.",
    url: 'https://www.etsi.org/technologies/quantum-safe-cryptography',
    nistRelation: 'overlay',
  },
  {
    id: 'eu-pqcrypto',
    name: 'EU PQ-Crypto research stream',
    region: 'European Union',
    depth: 'survey',
    stage: 'evaluation',
    role: 'Horizon Europe funding for research on the transition to quantum-resistant cryptography.',
    detail:
      'The European Commission designs supportive measures on PQC with actions under the Digital Europe Programme and the Horizon Europe Programme (EU NIS Cooperation Group roadmap, June 2025). Horizon Europe included a call, “Transition towards Quantum-Resistant Cryptography” (HORIZON-CL3-2022-CS-01), which closed on 16 November 2022 (GSMA PQ.01, February 2023). Not a standards body.',
    url: 'https://cordis.europa.eu/',
    nistRelation: 'aligned',
  },
  {
    id: 'bsi',
    name: 'BSI (Germany)',
    region: 'Germany',
    depth: 'survey',
    stage: 'standardized',
    role: 'German federal IT security agency; publishes Technical Guidelines (TR-02102) covering recommended algorithms.',
    detail:
      'BSI maintains a conservative position — recommends hybrid PQC + classical combinations and continues to list FrodoKEM as an acceptable, more conservative lattice KEM alongside ML-KEM. On 1 October 2026, BSI published a notice advising against new use of Classic McEliece in new developments following 2026 structural-attack progress on binary Goppa codes (while reporting no practical attack on TR-02102-1 parameter sets and keeping Classic McEliece in TR-02102-1 until its next revision, pointing new projects to FrodoKEM, ML-KEM, or HQC once standardized). TR-02102-1 is a recommendation to developers of new cryptographic systems; BSI names other BSI documents as binding for certain applications.',
    url: 'https://www.bsi.bund.de/EN/Topics/Cryptography/cryptography_node.html',
    nistRelation: 'overlay',
  },
  {
    id: 'anssi',
    name: 'ANSSI (France)',
    region: 'France',
    depth: 'survey',
    stage: 'standardized',
    role: 'French national cybersecurity agency; strongly recommends hybrid PQC, which combines a classical and a post-quantum algorithm, and makes it mandatory only inside its regulated perimeter.',
    detail:
      'ANSSI position: post-quantum algorithms have had too little scrutiny to be deployed without the assurance hybrid (classical + PQC) provides, so it strongly recommends hybrid wherever post-quantum protection is deployed, except for hash-based signatures (SLH-DSA, XMSS, LMS). ANSSI says that, to date, its PQC guidance has no regulatory force by itself; hybrid is mandatory only inside the regulated perimeter (classified and Diffusion Restreinte data, vital-infrastructure systems, product qualification). Published guidance describes the hybrid modes it recommends and the migration phases.',
    url: 'https://cyber.gouv.fr/en/publications',
    nistRelation: 'overlay',
  },
]
