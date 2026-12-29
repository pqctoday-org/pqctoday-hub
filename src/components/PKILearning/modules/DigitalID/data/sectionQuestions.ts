// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'credential-formats',
    id: 'difference-icao-epassport-chip-digital-travel-credential',
    question:
      'What is the difference between an ICAO ePassport chip and a Digital Travel Credential for quantum-safe travel?',
    answer: [
      'An ICAO electronic passport chip is fixed ten-year hardware, whereas a Digital Travel Credential (DTC) splits identity data into a portable digital file and linked device.',
      'ICAO explains that a DTC Virtual Component is a digital file stored anywhere, while its Physical Component can be a smartphone, contactless card, or underlying passport.',
      'By contrast, a physical electronic passport chip stores two signatures and one public key in constrained chip memory, where ML-DSA-65 or ML-DSA-87 adds 8,570 to 11,846 bytes.',
      'Both formats still depend on national Passport Public Key Infrastructure and Passive Authentication (verifying signed data), so issuers need to upgrade signing chains for both.',
    ],
  },
  {
    section: 'credential-formats',
    id: 'offline-mdl-presentation-over-nfc-ble-work',
    question:
      'How does offline mDL presentation over NFC or BLE work when post-quantum signatures exceed QR code limits?',
    answer: [
      'In offline ISO 18013-5 mobile driving licence presentation, the QR code never carries the credential signature, only compact Device Engagement setup data.',
      'ETSI TR 119 476-1 explains that Device Engagement transfers an ephemeral device key and transfer parameters over a QR code or Near Field Communication (NFC).',
      'Afterward, both devices establish an encrypted session and transfer the mobile document (mdoc) and Mobile Security Object (MSO) over Bluetooth Low Energy (BLE), NFC, or Wi-Fi.',
      'Because post-quantum signatures are much larger, IETF RFC 9958 notes that larger messages on constrained links increase handshake latency, raise energy use, and require packet fragmentation.',
    ],
  },
  {
    section: 'credential-formats',
    id: 'you-replace-ecdsa-ml-dsa-inside-sd',
    question: 'How do you replace ECDSA with ML-DSA inside an SD-JWT VC or COSE-signed mdoc?',
    answer: [
      'Replacing ECDSA with ML-DSA (a post-quantum signature standard) requires switching to registered ML-DSA algorithm identifiers and the Algorithm Key Pair (AKP) key format in JOSE and COSE.',
      'IETF RFC 9964 registers ML-DSA-44, ML-DSA-65, and ML-DSA-87 for JSON Object Signing (JOSE) and CBOR Object Signing (COSE) using AKP keys with 32-byte private seeds.',
      'In SD-JWT credentials, RFC 9901 lets applications pick post-quantum JWS algorithms, while ETSI TR 119 476-1 notes COSE Mobile Security Object signatures support future quantum-safe algorithms.',
      'Implementations also need to accommodate much larger payloads, since RFC 9964 lists ML-DSA signatures from 2,420 to 4,627 bytes and public keys from 1,312 to 2,592 bytes.',
    ],
  },
  {
    section: 'pqc-readiness',
    id: 'sd-jwt-vc-iso-mdoc-bbs-credentials',
    question:
      'Between SD-JWT VC, ISO mdoc, and BBS+ credentials, which format migrates to post-quantum cryptography most easily?',
    answer: [
      'SD-JWT VC and ISO mdoc migrate far more easily to post-quantum cryptography than BBS+ credentials, with SD-JWT avoiding the tight proximity transport limits of mdoc.',
      'IETF RFC 9901 lets SD-JWT applications select post-quantum JSON Web Signature algorithms, and IETF RFC 9964 already standardizes ML-DSA for both JOSE and COSE.',
      'ETSI TR 119 476-1 confirms that ISO mdoc uses COSE signatures that allow future quantum-safe algorithms, though larger signatures add latency and fragmentation on constrained proximity links.',
      'By contrast, the IRTF BBS draft relies on elliptic-curve discrete logarithms, which a quantum computer could break, so the authenticity of BBS credentials would no longer hold.',
    ],
  },
  {
    section: 'pqc-readiness',
    id: 'existing-ten-year-passport-stop-working-at',
    question:
      'Will an existing ten-year passport stop working at airport eGates once post-quantum rules begin?',
    answer: [
      'No, an existing ten-year passport will not suddenly stop working at airport eGates when post-quantum cryptography rules take effect.',
      'ICAO TRIP 2026 explains that a sudden global switch is impossible because issuers and borders have to update gradually during a coexistence period using both algorithms.',
      'ICAO Working Paper TAG/TRIP/5-WP/18 explicitly designs migration strategies around the ten-year lifespan of currently issued travel documents to protect interoperability.',
      'During this transition, hybrid or dual-signed new passports keep classical signatures so older inspection systems ignore unknown post-quantum extensions and continue reading passports normally.',
    ],
  },
  {
    section: 'pqc-readiness',
    id: 'pace-chip-authentication-epassport-change-moving-post',
    question:
      'How does PACE chip authentication on an ePassport change when moving to post-quantum key agreement?',
    answer: [
      'Password Authenticated Connection Establishment (PACE) currently uses classical Diffie-Hellman (DH) or elliptic-curve Diffie-Hellman (ECDH) key agreement, which must be replaced with a quantum-safe password-authenticated key agreement.',
      "ICAO TAG/TRIP/5-WP/18 explains that a quantum computer running Shor's algorithm can break DH and ECDH in PACE and recover session keys protecting chip-to-reader communication.",
      'ICAO therefore requires a future quantum-safe password-based key-agreement algorithm that derives strong session keys from low-entropy passwords like the Machine Readable Zone (MRZ) or Card Access Number (CAN).',
      'Thales demonstrated replacing PACE key agreement with a post-quantum Key Encapsulation Mechanism (ML-KEM, formerly Kyber) on a 32-bit passport chip with about 25 kilobytes of RAM.',
    ],
  },
  {
    section: 'pqc-readiness',
    id: 'nis2-dora-cyber-resilience-act-affect-qtsps',
    question:
      "How do NIS2, DORA, and the Cyber Resilience Act affect a QTSP's post-quantum compliance timeline?",
    answer: [
      'NIS2, DORA, and the Cyber Resilience Act set no fixed post-quantum cutoffs, but their binding risk-management and product-security dates press Qualified Trust Service Providers (QTSPs) to prepare early.',
      'Under the NIS2 Directive, QTSPs are essential entities regardless of size and must maintain risk-management policies and procedures governing cryptography and encryption.',
      'DORA has applied since 17 January 2025, requiring financial entities, which may be customers of a QTSP, to protect cryptographic keys based on risk assessments.',
      "The Cyber Resilience Act applies vulnerability reporting from 11 September 2026 and full product requirements from 11 December 2027, before the EU roadmap's 2030 high-risk milestone.",
    ],
  },
  {
    section: 'pqc-readiness',
    id: 'eu-pqc-roadmap-milestones-2026-2030-line',
    question:
      'How do the EU PQC roadmap milestones for 2026 to 2030 line up with ten-year passport and ID lifecycles?',
    answer: [
      "Ten-year passports and identity cards issued between 2026 and 2030 stay valid into 2036 through 2040, stretching well past the European Union's 2030 high-risk post-quantum deadline.",
      'The NIS Cooperation Group roadmap recommends starting national strategies by late 2026 and finishing high-risk transitions by 2030, classifying ten-year confidentiality needs as high-risk.',
      'ICAO TAG/TRIP/5-WP/18 similarly requires electronic travel document signatures to sustain assurance over at least ten years while balancing security with existing document lifespans.',
      'Because long device lifetimes and certificate validity periods slow transitions, the EU PQC FAQ notes that shortening those timelines can speed up migration.',
    ],
  },
  {
    section: 'pqc-readiness',
    id: 'harvest-now-decrypt-later-matter-verifiable-credentials',
    question:
      'Why does harvest now, decrypt later matter for verifiable credentials if they are signed rather than encrypted?',
    answer: [
      'Harvest now, decrypt later matters because verifiable credential presentations travel inside encrypted channels and encrypted responses that still rely on quantum-vulnerable classical key exchange.',
      'IETF RFC 9958 explains that adversaries can store sensitive encrypted traffic today and decrypt it later once a cryptographically relevant quantum computer exists.',
      'In proximity mobile document flows, ETSI TR 119 476-1 shows that the wallet and reader establish an encrypted session using ephemeral keys before transmitting personal attributes.',
      'NIST notes that sensitive data often keeps its value for many years, so recorded credential presentations could later expose long-lived personal data.',
    ],
  },
  {
    section: 'pqc-readiness',
    id: 'better-deploy-composite-hybrid-signatures-pure-ml',
    question:
      'Is it better to deploy composite hybrid signatures or pure ML-DSA first in an EUDI Wallet ecosystem?',
    answer: [
      'European standards recommend deploying hybrid signatures that combine a classical algorithm with ML-DSA rather than deploying pure ML-DSA first in the EUDI Wallet ecosystem.',
      'ETSI TS 119 312 V2.2.1 states that ML-DSA should not be used stand-alone for signing and advises EUDI Wallet mobile Secure Elements against stand-alone ML-DSA.',
      'IETF RFC 10073 explains that composite ML-DSA combinations give operators extra protection against newly discovered breaks or catastrophic bugs in ML-DSA.',
      'The EU NIS Cooperation Group likewise recommends standardized hybrid solutions where feasible, while ETSI allows smaller hybrid ML-DSA-44 with ECDSA P-256 on constrained mobile Secure Elements.',
    ],
  },
  {
    section: 'pqc-readiness',
    id: 'ml-dsa-keep-coming-up-mobile-driving',
    question: 'What is ML-DSA, and why does it keep coming up for mobile driving licences?',
    answer: [
      'ML-DSA is the Module-Lattice-Based Digital Signature Algorithm, a quantum-resistant signature standard published by NIST in FIPS 204 to replace vulnerable classical signatures.',
      'NIST SP 1800-42 warns that a future quantum computer could forge classical elliptic-curve signatures used in mobile driving licences (mDLs), making post-quantum migration necessary.',
      'IETF RFC 9964 registers ML-DSA-44, ML-DSA-65, and ML-DSA-87 for COSE, the binary signature format used in mDL credentials, as well as JOSE.',
      'It draws heavy attention for mDLs because its 2,420 to 4,627-byte signatures are dozens of times larger than classical signatures, affecting mobile storage and bandwidth.',
    ],
  },
  {
    section: 'pqc-readiness',
    id: 'nists-2030-deprecation-2035-disallowance-dates-ecc',
    question:
      "How do NIST's 2030 deprecation and 2035 disallowance dates for ECC affect US state mDL issuers?",
    answer: [
      'NIST IR 8547 plans to deprecate quantum-vulnerable elliptic-curve cryptography (ECC) after 2030 and disallow it under NIST standards after 2035, setting a transition horizon for US mDLs.',
      'NIST SP 1800-42 points mDL issuers, wallet providers, and verifiers directly to NIST IR 8547 to assess quantum risk and plan migration to post-quantum cryptography.',
      "Because relying parties verify state mDLs using Issuing Authority Certificate Authorities (IACAs), the root trust anchors listed in AAMVA's Digital Trust Service, long-lived roots need planned rotation.",
      'US federal policy also requires federal high-value and high-impact systems to adopt post-quantum digital signatures by December 31, 2031, which can affect federal agencies that verify mDLs.',
    ],
  },
  {
    section: 'pqc-readiness',
    id: 'openid4vci-openid4vp-implementations-designed-today-add-ml',
    question:
      'How can OpenID4VCI and OpenID4VP implementations be designed today to add ML-DSA later?',
    answer: [
      'Designers can prepare for ML-DSA by separating cryptographic operations from business logic and driving algorithm selection from protocol metadata rather than hardcoded ES256 defaults.',
      'NIST CSWP 39 notes that abstracting cryptographic operations from application workloads lets organizations negotiate, enforce, and evolve cryptographic policies smoothly across components.',
      'OpenID4VCI advertises supported signing algorithms through credential_signing_alg_values_supported and proof_signing_alg_values_supported, while OpenID4VP advertises supported formats through vp_formats_supported.',
      'Implementations also need storage and HTTP transport sized for RFC 9964 Algorithm Key Pair (AKP) keys and multi-kilobyte ML-DSA signatures.',
    ],
  },
  {
    section: 'pqc-readiness',
    id: 'much-extra-cpu-bandwidth-ml-dsa-verifiable',
    question:
      'How much extra CPU and bandwidth do ML-DSA verifiable presentations add on relying party servers?',
    answer: [
      'On relying party servers, ML-DSA verifiable presentations add several kilobytes of network bandwidth per signature, while one Java benchmark measured faster verification than classical ES256.',
      'Connect2id reports that verifying an ML-DSA-65 JSON Web Signature (JWS) took 129.3 microseconds on JDK 25 and 153.9 microseconds on Bouncy Castle.',
      'In the same Connect2id benchmark, classical ES256 verification took 318.3 microseconds, more than twice as long, though 2,048-bit RSA verified in 30.0 microseconds.',
      'For bandwidth, Connect2id and RFC 9964 show that base64url-encoded ML-DSA JWS signatures grow to 3,227 characters for ML-DSA-44, 4,412 for ML-DSA-65, and 6,170 for ML-DSA-87.',
    ],
  },
  {
    section: 'pqc-readiness',
    id: 'openid4vp-presentation-requests-hit-http-header-proxy',
    question:
      'Why do OpenID4VP presentation requests hit HTTP header or proxy size limits with ML-DSA JWTs?',
    answer: [
      'Base64url-encoded ML-DSA signatures add 3.2 to 6.2 kilobytes to a JSON Web Token (JWT), which can push inline requests or headers past default web server limits.',
      'NGINX documentation specifies a default 8-kilobyte buffer for request lines and individual header fields, returning HTTP 414 for oversized request lines.',
      'Under IETF RFC 6585, servers return HTTP 431 Request Header Fields Too Large when request headers exceed configured size limits.',
      'OpenID for Verifiable Presentations avoids URL and header limits by passing a request URI reference (including via HTTP POST) and returning responses with direct_post.',
    ],
  },
  {
    section: 'pqc-readiness',
    id: 'post-quantum-digital-identity-wallet-differ-from',
    question:
      'What is a post-quantum digital identity wallet, and how does it differ from current ID apps?',
    answer: [
      'A post-quantum digital identity wallet uses quantum-resistant cryptography to sign credentials, protect keys, and secure exchanges against future codebreaking quantum computers.',
      'Current phone ID apps rely on classical RSA and elliptic-curve cryptography (ECC), which NIST SP 1800-42 warns a future quantum computer could break to forge signatures.',
      'ETSI TS 119 312 V2.2.1 addresses EUDI Wallet cryptography using post-quantum signatures like ML-DSA, key encapsulation like ML-KEM, and hybrid schemes combining classical and post-quantum algorithms.',
      'Unlike current apps with tiny 64-byte signatures, post-quantum wallets also handle kilobyte-scale keys and signatures across mobile secure elements and network protocols.',
    ],
  },
  {
    section: 'pqc-readiness',
    id: 'mdls-epassports-use-ml-dsa-fn-dsa',
    question: 'Should mDLs and ePassports use ML-DSA, FN-DSA, or SLH-DSA for digital signatures?',
    answer: [
      'ML-DSA is the strongest general candidate of the three for mobile driving licences and ePassports, while SLH-DSA is a larger hash-based backup and FN-DSA is not yet finalized.',
      'IETF RFC 9958 notes that NIST has standardized ML-DSA in FIPS 204 and SLH-DSA in FIPS 205, while FN-DSA (assigned FIPS 206) remained unpublished.',
      'Cloudflare reports SLH-DSA signatures of 7,856 to 17,088 bytes that take 720 to 14,000 times longer to sign than ML-DSA-44, a heavy cost for small chips.',
      'Cloudflare also notes that Falcon (FN-DSA) has compact 666-byte signatures, but its signing is hard to implement safely against timing side-channel attacks.',
    ],
  },
  {
    section: 'pqc-readiness',
    id: 'pqc-crypto-agility-requirements-belong-rfp-eudi',
    question:
      'What PQC and crypto-agility requirements belong in an RFP for an EUDI Wallet or QTSP vendor?',
    answer: [
      'A request for proposals (RFP) for an EUDI Wallet or Qualified Trust Service Provider (QTSP) can require ETSI TS 119 312 alignment, hybrid signatures, and crypto-agile upgrades.',
      'ETSI TS 119 312 V2.2.1 covers EUDI Wallet and trust service cryptography, specifying ML-DSA, SLH-DSA, ML-KEM, and hybrid schemes combining classical and post-quantum algorithms.',
      "It also aligns mechanism suitability end dates with the European Union NIS Cooperation Group's post-quantum roadmap and includes machine-readable Cryptography Bill of Materials support.",
      'CISA, NSA, and NIST further recommend asking technology vendors for cryptographic inventories and post-quantum transition roadmaps so hardware and software upgrades stay manageable.',
    ],
  },
  {
    section: 'pqc-readiness',
    id: 'quantum-computers-matter-passport-only-holds-photo',
    question: 'Why do quantum computers matter if a passport only holds a photo and name?',
    answer: [
      'Quantum computers threaten passport authenticity more than secrecy, because an attacker could forge government signing keys and create fake passports with altered photos or names.',
      "The International Civil Aviation Organization (ICAO) warns that breaking a country's signing authority lets attackers issue fraudulent electronic passports that still appear cryptographically genuine.",
      "Future quantum computers could also break Password Authenticated Connection Establishment (PACE), the chip's encrypted channel, exposing chip communications and sensitive biometric data to eavesdropping.",
    ],
  },
  {
    section: 'pqc-readiness',
    id: 'happens-at-borders-quantum-computer-breaks-epassport',
    question: 'What happens at borders if a quantum computer breaks ePassport signing keys?',
    answer: [
      "If a quantum computer breaks a country's signing keys, attackers can forge electronic passports that pass Passive Authentication, the automated check verifying chip data integrity.",
      'ICAO explains that compromising Country Signing Certification Authority (CSCA) and Document Signer keys breaks the entire passport trust model and nullifies cryptographic protection.',
      'Border checks would fall back to visual inspection and physical forensics, forcing costly manual verification while authorities revoke compromised keys and reissue affected travel documents.',
    ],
  },
  {
    section: 'pqc-readiness',
    id: 'quantum-computer-forge-driving-licence-steal-digital',
    question: 'Can a quantum computer forge a driving licence or steal a digital wallet today?',
    answer: [
      "No, today's quantum computers cannot break classical elliptic-curve or RSA cryptography to forge a mobile driving licence or steal a digital wallet.",
      'The UK National Cyber Security Centre states that existing quantum computers are small, have high error rates, and pose no threat to public-key cryptography.',
      'The immediate quantum risk is harvest now, decrypt later, where attackers store encrypted traffic today to decrypt once capable quantum computers exist.',
      'NIST explains that although digital signatures do not face retroactive decryption, upgrading them starts early because full cryptographic transitions can take 10 to 20 years.',
    ],
  },
  {
    section: 'pqc-readiness',
    id: 'redesign-digital-ids-aes-256-sha-256',
    question: 'Why redesign digital IDs if AES-256 and SHA-256 already resist quantum attacks?',
    answer: [
      'Digital IDs still need redesigning because they rely on public-key cryptography for credential signing, device binding, and key exchange, not only symmetric ciphers or hashes.',
      'NIST IR 8547 states that symmetric primitives like AES-256 and SHA-256 are far less vulnerable to quantum attacks and remain usable in a post-quantum era.',
      "However, NIST explains that public-key algorithms such as ECDSA, RSA, and elliptic-curve key establishment are broken by Shor's algorithm on a capable quantum computer.",
      'Because mobile driving licences and electronic passports depend on these public-key schemes to authenticate credentials and sessions, they need post-quantum replacements like ML-DSA.',
    ],
  },
  {
    section: 'privacy',
    id: 'lattice-based-anonymous-credentials-achieve-unlinkable-selec',
    question:
      'How do lattice-based anonymous credentials achieve unlinkable selective disclosure without pairing curves?',
    answer: [
      'Lattice-based anonymous credentials combine lattice commitments, blind or randomized signatures, and lattice zero-knowledge proofs to prove credential validity without revealing hidden attributes or pairing curves.',
      'Bootle, Lyubashevsky, Nguyen, and Sorniotti show that proving knowledge of a committed set element and its short lattice pre-image enables practical anonymous credentials and blind signatures.',
      'Their framework keeps prover and verifier running time independent of the total user count and linear in the number of credential attributes.',
      'As a trade-off compared with pairing curves like BLS12-381, lattice presentation proofs are larger, reaching a few dozen kilobytes even for very large user populations.',
    ],
  },
  {
    section: 'privacy',
    id: 'adding-post-quantum-cryptography-eudi-wallet-let',
    question:
      'Does adding post-quantum cryptography to the EUDI Wallet let governments track ID use?',
    answer: [
      'No, replacing classical signatures with post-quantum cryptography in the EUDI Wallet does not add government tracking or notify issuers when a user presents credentials.',
      'Regulation (EU) 2024/1183 forbids attestation providers or other parties from tracking, linking, or correlating user transactions without explicit user authorization and mandates privacy-preserving unlinkability.',
      'Because salted-hash formats like SD-JWT achieve verifier unlinkability through batch issuance of separate credentials, larger post-quantum keys and signatures add storage and bandwidth overhead.',
      'ETSI TS 119 312 notes that standardized post-quantum blind signature schemes for EUDI Wallet unlinkability are still maturing and await future specification revisions.',
    ],
  },
  {
    section: 'trust-framework',
    id: 'legacy-border-egates-reject-hybrid-csca-certificates',
    question:
      'Why do legacy border eGates reject hybrid CSCA certificates with unknown OID errors?',
    answer: [
      'Legacy border eGates reject hybrid Country Signing Certification Authority (CSCA) certificates because composite signatures introduce new Object Identifiers (OIDs) that unpatched inspection terminals do not recognize.',
      'IETF RFC 10073 explains that composite post-quantum signature mechanisms explicitly lack application backward compatibility, so only upgraded systems understand their newly defined OIDs.',
      'To keep legacy readers working during migration, ICAO describes carrying a separate post-quantum security object alongside the classical one so older systems ignore what they cannot parse.',
      'Similarly, IETF RFC 9763 defines a way to link separate certificates for non-composite hybrid authentication, so each certificate can keep a single classical or post-quantum algorithm.',
    ],
  },
  {
    section: 'trust-framework',
    id: 'organizations-audit-trust-stores-tls-gateways-hsms',
    question:
      'How do organizations audit trust stores, TLS gateways, and HSMs for post-quantum certificates?',
    answer: [
      'CISA, NSA, and NIST advise creating a cryptographic inventory to gain visibility into how an organization uses cryptography across its information and operational technology systems.',
      'CISA, NSA, and NIST also advise engaging technology vendors on their post-quantum roadmaps to learn when and how commercial product updates will arrive.',
      'RFC 9958 notes that post-quantum signatures affect certificates, Hardware Security Modules (HSMs), and trust anchors, and larger message sizes can require fragmentation logic.',
      'The UK National Cyber Security Centre advises running tests on Transport Layer Security (TLS) systems to confirm post-quantum cipher suites work without falling back.',
    ],
  },
  {
    section: 'trust-framework',
    id: 'operational-overhead-running-parallel-classical-post-quantum',
    question:
      'What is the operational overhead of running parallel classical and post-quantum CA hierarchies?',
    answer: [
      'Running parallel classical and post-quantum certificate authority (CA) hierarchies requires operating separate roots of trust and issuing new post-quantum certificates across the network.',
      'NIST IR 8547 expects the migration to take at least a decade, with an extended period in which older algorithms and their post-quantum replacements coexist.',
      'The UK National Cyber Security Centre warns that hybrid or parallel public key infrastructures add complexity, higher maintenance costs, and the burden of migrating twice.',
      'When separate classical and post-quantum certificates serve one entity, RFC 9763 notes that registration authorities and CAs need extra checks and extensions to bind both certificates.',
    ],
  },
]
