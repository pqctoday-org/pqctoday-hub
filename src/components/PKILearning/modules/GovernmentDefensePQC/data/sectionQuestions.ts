// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'cnsa-suite',
    id: 'cnsa-2-0-differ-from-normal-browser',
    question: 'What is CNSA 2.0, and how does it differ from normal browser encryption?',
    answer: [
      "CNSA 2.0 is NSA's approved commercial suite of quantum-resistant algorithms for protecting US National Security Systems.",
      "For Transport Layer Security (TLS 1.3), the protocol securing web traffic, NSA's draft CNSA 2.0 profile requires standalone Category 5 ML-KEM-1024, with ML-DSA-87, AES-256, and SHA-384.",
      'Everyday browser connections instead commonly use X25519MLKEM768, a hybrid key exchange pairing classical elliptic-curve X25519 with smaller Category 3 ML-KEM-768.',
    ],
  },
  {
    section: 'cnsa-suite',
    id: 'bsi-anssi-endorse-frodokem-classic-mceliece-nist',
    question:
      'Why do BSI and ANSSI endorse FrodoKEM and Classic McEliece when NIST and NSA did not pick them for CNSA 2.0?',
    answer: [
      "Germany's BSI and France's ANSSI back FrodoKEM as a conservative alternative to structured-lattice algorithms, which use extra algebraic patterns for speed, and BSI formerly backed Classic McEliece too.",
      'ANSSI encourages FrodoKEM for high-security uses because its unstructured lattice avoids algebraic structure that future attacks might exploit, despite larger keys and slower speeds.',
      'BSI previously recommended Classic McEliece since 2020 as an older code-based scheme, but after 2026 cryptanalysis advances now advises against it for new developments.',
      'NIST passed over FrodoKEM for worse performance and noted Classic McEliece has very large public keys, while NSA chose ML-KEM-1024 for CNSA 2.0.',
    ],
  },
  {
    section: 'cnsa-suite',
    id: 'european-asian-governments-funding-quantum-key-distribution',
    question:
      'Why are European and Asian governments funding Quantum Key Distribution networks while the UK NCSC advises against QKD?',
    answer: [
      'The UK National Cyber Security Centre rejects Quantum Key Distribution (QKD), physics-based key sharing, for government and military use because it lacks authentication.',
      'NCSC states that QKD must be paired with other quantum-resistant cryptography and that mathematical post-quantum cryptography is the best mitigation against quantum computers.',
      'By contrast, the European Union funds its EuroQCI network to add a physics-based layer for critical infrastructure while building European digital sovereignty and industrial competitiveness.',
      'Similarly, Singapore launched the National Quantum-Safe Network Plus, which aims to deliver quantum-safe communications across the island.',
    ],
  },
  {
    section: 'cnsa-suite',
    id: 'could-quantum-computers-break-hashes-like-sha',
    question:
      "Could quantum computers break hashes like SHA-256, or is Grover's algorithm overstated?",
    answer: [
      "Quantum computers are unlikely to break SHA-256 in practice, and simple claims that Grover's algorithm halves symmetric security are overstated.",
      "Grover's algorithm, a quantum brute-force search method, theoretically cuts search steps quadratically, but achieving that full speedup requires running every step in series.",
      "NIST notes that practical hardware costs, poor parallelization, and quantum error-correction overhead mean Grover's algorithm will likely give little or no practical advantage.",
      'For SHA-256, NIST estimates that collision attacks remain harder than AES-192 key search under realistic limits on sequential quantum circuit depth.',
    ],
  },
  {
    section: 'cnsa-timeline',
    id: 'long-nist-cmvp-validation-backlog-make-vendor',
    question:
      'How long is the NIST CMVP validation backlog, and will it make a vendor miss the 2027 procurement gate?',
    answer: [
      'NIST reported a 180-day Cryptographic Module Validation Program (CMVP) review backlog in January 2026, with the last 30 validations averaging 348 days.',
      'NIST says it is also revising its CMVP processes to accelerate the validation of modules that implement post-quantum algorithms.',
      'That backlog does not automatically block a vendor at the January 1, 2027 National Security Systems gate if the product can be updated.',
      'NIAP Policy Letter #33 states that starting January 1, 2027, contracts must require products used in National Security Systems to implement post-quantum cryptography or be updateable.',
    ],
  },
  {
    section: 'cnsa-timeline',
    id: 'government-post-quantum-migration-estimates-running-into',
    question:
      'Why are government post-quantum migration estimates running into the billions, and where does the money go?',
    answer: [
      'The Office of the National Cyber Director projects migrating prioritized federal civilian systems between 2025 and 2035 will cost about $7.1 billion, excluding National Security Systems.',
      'A significant portion of that estimate goes toward replacing legacy hardware, firmware, and systems that cannot accept post-quantum algorithms.',
      'OMB notes that some systems have cryptography hardwired into hardware or firmware, while older systems lack the processing speed, memory, or bandwidth required.',
      'Agencies also face sustained spending on ongoing manual and automated cryptographic inventories as hardware and software undergo periodic patches and lifecycle refreshes.',
    ],
  },
  {
    section: 'cnsa-timeline',
    id: 'eu-2026-2030-2035-post-quantum-roadmap',
    question:
      'How do the EU 2026, 2030, and 2035 post-quantum roadmap deadlines line up with US CNSA 2.0 and NIST IR 8547?',
    answer: [
      'The EU roadmap and NIST IR 8547 both center on 2030 and 2035 milestones, while US National Security Systems face earlier CNSA 2.0 procurement dates.',
      'The EU roadmap wants national strategies started by the end of 2026, high-risk uses moved by 2030, and as many systems as feasible finished by 2035.',
      'NIST will deprecate quantum-vulnerable public-key cryptography after 2030 and disallow it after 2035, while Executive Order 14412 sets 2030 and 2031 deadlines for priority federal systems.',
      'For National Security Systems, CNSA 2.0 moves sooner, requiring contracts starting January 1, 2027 to specify products that implement post-quantum cryptography or can be updated.',
      'NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline.',
    ],
  },
  {
    section: 'cnsa-timeline',
    id: 'federal-agencies-supposed-build-submit-annual-cryptographic',
    question:
      'How are federal agencies supposed to build and submit annual cryptographic inventories under OMB M-23-02?',
    answer: [
      'Under OMB Memorandum M-23-02, federal civilian agencies must designate a migration lead and submit annual inventories of quantum-vulnerable cryptography to ONCD and CISA through 2035.',
      'Agencies must prioritize High Value Assets, FIPS 199 high-impact systems, and other particularly vulnerable systems operated by the agency or on its behalf.',
      'Each entry must list system identifiers, impact level, active vulnerable algorithms, key lengths, software vendors, operating systems, hosting providers, and data protection lifetimes.',
      'Agencies combine automated tools with manual hardware and software research, follow instructions on OMB MAX, and submit a funding assessment within 30 days after each annual inventory.',
    ],
  },
  {
    section: 'nss-csfc',
    id: 'rfc-8784-pre-shared-keys-ikev2-buy',
    question:
      'How do RFC 8784 pre-shared keys in IKEv2 buy time for classified VPNs before ML-KEM-1024 arrives?',
    answer: [
      'RFC 8784 extends Internet Key Exchange Version 2 (IKEv2), the VPN tunnel setup protocol, by mixing a secret post-quantum pre-shared key into key derivation.',
      'Mixing that shared secret into the SK_d key makes Child Security Association keys and later rekeyed tunnel keys quantum secure, provided the pre-shared key has enough entropy.',
      'Because fixed pre-shared keys are configured on each VPN device out of band, managing them adds operational overhead compared to automated key exchange.',
      "NSA's draft Commercial Solutions for Classified guidance advises deploying RFC 8784 pre-shared keys on both inner and outer IPsec tunnels when technically feasible.",
    ],
  },
  {
    section: 'procurement',
    id: 'cryptographic-bill-materials-cbom-government-agencies-demand',
    question:
      'What is a cryptographic bill of materials (CBOM), and why are government agencies demanding one from suppliers?',
    answer: [
      'A cryptographic bill of materials (CBOM) is a structured inventory that represents cryptographic assets inside a system.',
      'OWASP CycloneDX notes that this inventory lists cryptographic algorithms, keys, certificates, and their relationships to software components.',
      'Government agencies are focusing on CBOMs for post-quantum readiness because Executive Order 14412 directs CISA and NIST to define minimum CBOM elements.',
      'Those minimum elements are intended to enable automated assessment of the cryptographic assets inside hardware and software products.',
    ],
  },
  {
    section: 'procurement',
    id: 'fips-140-2-appliance-post-quantum-software',
    question: 'Can a FIPS 140-2 appliance with a post-quantum software patch be deployed?',
    answer: [
      'No, federal agencies should not deploy a historical FIPS 140-2 appliance in new systems, and applying an unvalidated post-quantum software patch leaves the patched version unvalidated.',
      'NIST states that historical FIPS 140-2 modules can still be procured for legacy systems, while only FIPS 140-3 validations remain active since September 22, 2026.',
      "Because modifying module code makes the patched version untested under NIST's Cryptographic Module Validation Program (CMVP), vendors need laboratory testing and FIPS 140-3 revalidation to restore validation.",
    ],
  },
  {
    section: 'procurement',
    id: 'fips-compliant-quantum-ready-mean-compared-fips',
    question: 'What do FIPS compliant and quantum-ready mean compared to FIPS 140-3 validated?',
    answer: [
      'Labels like FIPS compliant and quantum-ready are informal claims that do not prove independent federal testing or full quantum resistance, unlike formal FIPS 140-3 validation.',
      "NIST defines FIPS 140-3 compliant as a vendor's own belief without testing, whereas a validated module passes accredited laboratory testing under the Cryptographic Module Validation Program (CMVP).",
      'NIST views non-validated cryptography as unprotected plaintext, so federal agencies requiring cryptographic protection must use validated modules and verify the exact certificate number.',
      'Similarly, CISA, the federal cyber agency, notes that most post-quantum product categories cover only key exchange and lack digital signatures, so they are not fully quantum resistant.',
    ],
  },
  {
    section: 'procurement',
    id: 'openssl-3-5-boringcrypto-ml-kem-1024',
    question: 'Can OpenSSL 3.5 or BoringCrypto with ML-KEM-1024 pass FIPS 140-3 and NIAP reviews?',
    answer: [
      "OpenSSL's 3.5 FIPS provider holds a FIPS 140-3 certificate covering ML-KEM, BoringCrypto's certificate 5244 does not, and National Information Assurance Partnership (NIAP) will require CNSA 2.0 from 2028.",
      'OpenSSL Corporation states that OpenSSL FIPS Provider 3.5.9 holds active Certificate 5586 covering ML-KEM-1024, though it suggests holding deployments while version 3.5.11 fixes conformance issues.',
      "By contrast, NIST's active FIPS 140-3 listing for Google's BoringCrypto under Certificate 5244 covers classical algorithms like AES, ECDSA, and RSA without ML-KEM.",
      'Under NIAP Policy Letter 33, products meeting all CNSA 2.0 post-quantum requirements get priority, and NIAP stops accepting non-compliant products on January 1, 2028.',
    ],
  },
  {
    section: 'procurement',
    id: 'government-application-choose-stateless-slh-dsa-over',
    question:
      'When should a government application choose stateless SLH-DSA over LMS, XMSS, or ML-DSA?',
    answer: [
      'Federal civilian applications outside National Security Systems should choose stateless hash-based SLH-DSA (FIPS 205) when they need a conservative non-lattice backup without stateful key tracking.',
      'NIST designates lattice-based ML-DSA (FIPS 204) as the primary digital signature standard and intends SLH-DSA as a backup based on different math if ML-DSA proves vulnerable.',
      'Because reusing a one-time key in stateful LMS or XMSS enables forgeries, RFC 10033 recommends stateless schemes like SLH-DSA or ML-DSA for most applications.',
      'Stateful LMS or XMSS remains an option only when stateless signature sizes or speeds are prohibitive and the signing environment is tightly controlled.',
    ],
  },
]
