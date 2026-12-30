// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'cbom',
    id: 'teams-share-crypto-inventory-as-cyclonedx-cboms',
    question:
      'Should teams share crypto inventory as CycloneDX CBOMs, SPDX 3.0 security profiles, or spreadsheets?',
    answer: [
      'Among those three options, only CycloneDX defines a native Cryptography Bill of Materials (CBOM), a structured inventory of cryptographic assets.',
      'OWASP CycloneDX states that its CBOM format lets automated tools check cryptographic assets and dependencies against security policies.',
      'SPDX 3.0.1, an open bill of materials standard, limits its Security profile to software vulnerabilities, severity scores, and fix status.',
      'The General Services Administration notes that federal agencies initially submitted post-quantum inventories in spreadsheets, while CISA emphasizes open machine-processable formats for automation at scale.',
    ],
  },
  {
    section: 'cbom',
    id: 'cbom-differ-from-sbom-both-needed',
    question: 'How does a CBOM differ from an SBOM, and are both needed?',
    answer: [
      'A Software Bill of Materials (SBOM) tracks software components and their dependencies, whereas a Cryptography Bill of Materials (CBOM) catalogs cryptographic assets and usage.',
      'OWASP CycloneDX explains that cryptographic libraries implement algorithms and protocols, yet listing a library alone does not show what an application actually uses.',
      'Teams need both views to connect software packages to cryptographic risk, and CycloneDX natively embeds cryptographic assets as a component type inside existing bills of materials.',
      'CycloneDX also lets producers link separate SBOM and CBOM files through external references or BOM-Link, a standard identifier for referencing across bills of materials.',
    ],
  },
  {
    section: 'cbom',
    id: 'cyclonedx-cboms-represent-algorithm-parameters-key-sizes',
    question:
      'How do CycloneDX CBOMs represent algorithm parameters, key sizes, and hybrid modes for automated parsing?',
    answer: [
      'CycloneDX stores machine-readable cryptographic details inside a cryptoProperties object, pairing algorithmProperties for algorithm specifics with oid for the standardized object identifier.',
      'Inside algorithmProperties, parameterSetIdentifier records the algorithm parameter set such as key length, digest length, or post-quantum variant name.',
      'For cryptographic keys and other material, relatedCryptoMaterialProperties records the asset size in bits through its size field.',
      'To model hybrid modes combining classical and post-quantum algorithms, OWASP CycloneDX defines a combiner algorithm component that lists each constituent algorithm in the dependencies graph.',
    ],
  },
  {
    section: 'cbom',
    id: 'buyers-verify-vendor-really-supports-post-quantum',
    question: 'How can buyers verify that a vendor really supports post-quantum cryptography?',
    answer: [
      'Buyers can verify support by testing live encrypted connections, checking independent NIST validation records, and confirming final standards instead of early drafts.',
      'The UK National Cyber Security Centre recommends testing encrypted Transport Layer Security connections to confirm they use post-quantum settings instead of falling back to classical cryptography.',
      "The GSA Buyer's Guide explains that NIST's Cryptographic Module Validation Program tests implementations independently, and NIST offers a public search page for active validated modules.",
      'The UK National Cyber Security Centre also advises using only robust implementations of final NIST standards and published internet standards rather than draft versions.',
    ],
  },
  {
    section: 'contracts',
    id: 'buyers-require-contractual-audit-rights-vendor-cryptography',
    question:
      'Should buyers require contractual audit rights for vendor cryptography or accept annual self-attestation?',
    answer: [
      'NIST supply chain guidance recommends matching verification rigor to how critical the product is, choosing among certifications, third-party assessments, site visits, or self-attestation.',
      'For critical suppliers, NIST SP 800-161 advises stronger checks such as formal certifications, third-party assessment surveys, and on-site visits.',
      'NIST SP 800-161 also states that audit and accountability policies should address supplier audits to examine supplier quality and supply chain risk.',
      "For cryptographic implementations, the GSA Buyer's Guide points to independent NIST Cryptographic Module Validation Program testing or vendor evidence showing how requirements are met.",
    ],
  },
  {
    section: 'contracts',
    id: 'vendors-charging-extra-license-fees-forcing-enterprise',
    question:
      'Are vendors charging extra license fees or forcing enterprise tier upgrades for post-quantum cryptography?',
    answer: [
      'Pricing practices vary across vendors and hardware generations, with some providers including post-quantum cryptography at no extra charge and others requiring separate licenses on older models.',
      'Cloudflare states that post-quantum cryptography is included free in all Cloudflare products and services that can support it.',
      'Entrust states that post-quantum algorithms are always enabled on nShield 5 hardware security modules, while a separate feature license is required only for older nShield XC models.',
      "Because costs differ by supplier, the GSA Buyer's Guide advises checking licensing fees and maintenance costs, and CISA, NSA, and NIST recommend documenting expected vendor migration costs.",
    ],
  },
  {
    section: 'readiness',
    id: 'suppliers-internal-key-management-matter-front-end',
    question:
      "Why does a supplier's internal key management matter if front-end TLS already uses hybrid X25519MLKEM768?",
    answer: [
      "Front-end hybrid Transport Layer Security (TLS) protects data only on the outer network hop, not a supplier's internal connections or stored keys.",
      'Microsoft documents that Azure Front Door terminates client TLS at the edge and opens a separate origin connection without applying front-end hybrid key exchange.',
      "Inside a supplier's systems, hardware security modules (HSMs), dedicated devices storing private keys, handle key operations, backups, and key wrapping that encrypts keys for distribution.",
      'If a supplier relies on classical public-key algorithms internally, future quantum computers could decrypt harvested data or forge digital signatures used to prove authenticity.',
    ],
  },
  {
    section: 'readiness',
    id: 'vendors-create-immediate-post-quantum-risk-versus',
    question: 'Which vendors create immediate post-quantum risk versus those that can wait?',
    answer: [
      'Vendors handling sensitive data needing long-term secrecy or running high-impact systems create immediate risk because attackers can harvest encrypted data today for later decryption.',
      'The UK National Cyber Security Centre (NCSC) also flags high-value, root-level public keys with long operational lifetimes as needing attention before a quantum computer exists.',
      'By contrast, IETF RFC 9954 notes that session authentication cannot be broken retroactively, so vendors providing only short-lived authentication face less urgent exposure today.',
      'The UK NCSC targets 2031 for highest-priority systems and 2035 for full migration, noting that systems without public-key cryptography require no action.',
    ],
  },
  {
    section: 'risk-matrix',
    id: 'small-organization-limited-leverage-get-post-quantum',
    question:
      'How can a small organization with limited leverage get post-quantum answers from large enterprise vendors?',
    answer: [
      "Small organizations can gather answers from public vendor roadmaps, publicly available product resources, and NIST's Cryptographic Module Validation Program (CMVP) database instead of custom questionnaires.",
      'The UK National Cyber Security Centre (NCSC) notes that smaller firms using standard commodity software should receive many post-quantum upgrades through routine vendor updates.',
      'To signal demand to large suppliers, the UK NCSC suggests sharing a migration statement of intent, and it encourages sharing good practice through industry bodies or regulator forums.',
      'The UK NCSC also recommends requiring security evidence during contract competitions and reassessing risks when contracts come up for renewal.',
    ],
  },
  {
    section: 'risk-matrix',
    id: 'small-team-prioritize-suppliers-contact-first-across',
    question:
      'How can a small team prioritize which suppliers to contact first across hundreds of vendors?',
    answer: [
      'The UK National Cyber Security Centre (NCSC) recommends grouping suppliers into risk profiles based on operational impact, service type, and the sensitivity of data they process.',
      'CISA, NSA, and NIST advise prioritizing high-impact systems, industrial control systems, sensitive datasets with long protection lifetimes, and datasets with outside access.',
      'NIST SP 800-161 likewise advises running supplier risk assessments on a prioritized basis using criticality analysis, which ranks the most vital systems and components first.',
      'The UK NCSC also recommends setting protection requirements according to the risk of each contract and reassessing those risks when contracts are renewed.',
    ],
  },
  {
    section: 'risk-matrix',
    id: 'organization-mission-critical-supplier-has-no-post',
    question:
      'What should an organization do when a mission-critical supplier has no post-quantum roadmap yet?',
    answer: [
      'The Canadian Centre for Cyber Security notes that teams can isolate unready legacy systems on the network or wrap their traffic inside a post-quantum encrypted tunnel.',
      'That agency also stresses keeping senior executives informed of emerging roadblocks as migration progresses.',
      'CISA, NSA, and NIST urge buyers to plan changes to existing and future contracts so older products receive post-quantum upgrades on schedule.',
      'When systems cannot support post-quantum encryption, U.S. Office of Management and Budget Memorandum M-26-15 directs agencies to prioritize them for replacement or decommissioning.',
    ],
  },
  {
    section: 'risk-matrix',
    id: 'questions-vendor-security-questionnaire-ask-separate-real',
    question:
      'What questions should a vendor security questionnaire ask to separate real post-quantum engineering from vague promises?',
    answer: [
      'CISA, NSA, and NIST advise asking vendors for lists of embedded cryptography inside products and concrete roadmaps with timelines for testing and integration.',
      'Ask which system components can be upgraded and which must be replaced, because the Canadian Centre for Cyber Security says knowing this helps with transition planning.',
      'Whenever a vendor claims compliance or certification under FIPS 140 security standards for cryptographic modules, NIST advises requesting the validation certificate number.',
      'The U.S. General Services Administration adds that uncertified vendors should demonstrate how they meet NIST validation requirements and support crypto-agility, meaning easy algorithm swaps later.',
    ],
  },
  {
    section: 'supply-chain',
    id: 'goes-wrong-vendor-ships-early-kyber-dilithium',
    question:
      'What goes wrong when a vendor ships an early Kyber or Dilithium draft instead of final FIPS 203 and 204?',
    answer: [
      "Early draft implementations fail to interoperate with final standards because IETF RFC 9881 states that pre-standard Dilithium and final ML-DSA, NIST's post-quantum signature standard, are not compatible.",
      'Similarly, NIST FIPS 203 documents changes between pre-standard CRYSTALS-KYBER and final ML-KEM, its key-encapsulation standard for exchanging secret keys, that alter key generation, encapsulation, and decapsulation outputs.',
      'IETF RFC 10024 formally obsoleted the experimental TLS 1.3 web-encryption identifiers for pre-standard Kyber768, leaving early draft deployments unable to use standardized negotiation without another upgrade.',
      'A draft implementation also cannot count as approved ML-KEM in a FIPS 140-3 module, because NIST requires compliance with final FIPS 203 and prior algorithm validation.',
    ],
  },
  {
    section: 'supply-chain',
    id: 'buyers-spot-vague-quantum-resistant-claims-vendor',
    question: 'How can buyers spot vague quantum-resistant claims in vendor marketing?',
    answer: [
      'Buyers can spot empty marketing claims by checking whether a vendor names finalized NIST standards for key exchange and signatures, namely FIPS 203, 204, and 205.',
      'Citing symmetric encryption like AES alone is misleading because UK NCSC notes that symmetric algorithms are not significantly impacted by quantum computers, unlike public-key cryptography.',
      'CISA, NSA, and NIST advise asking vendors for lists of embedded cryptography and concrete migration roadmaps with timelines for testing and product integration.',
      'The U.S. General Services Administration adds that vendors without NIST Cryptographic Module Validation Program certification should demonstrate how their implementations meet those certification requirements.',
    ],
  },
  {
    section: 'supply-chain',
    id: 'packet-captures-tls-handshakes-confirm-hybrid-post',
    question: 'How can packet captures or TLS handshakes confirm hybrid post-quantum key exchange?',
    answer: [
      'Inspect the ServerHello response in a packet capture or live Transport Layer Security (TLS) handshake to verify the server chose a hybrid post-quantum key exchange group.',
      'A TLS 1.3 server sends one key_share entry in its ServerHello, naming the group it selected from those the client offered.',
      "IETF RFC 10024 assigns code point 4588 (0x11EC) to X25519MLKEM768, which combines X25519 with ML-KEM-768, so look for that value in the server's reply.",
      'OpenSSL documents using its s_client command with options such as -brief and -tlsextdebug to summarize connection parameters and print TLS extensions returned by the server.',
    ],
  },
  {
    section: 'supply-chain',
    id: 'lms-xmss-support-better-vendor-readiness-evidence',
    question: 'Is LMS or XMSS support better vendor readiness evidence than waiting for ML-DSA?',
    answer: [
      'Supporting stateful hash-based signatures like LMS or XMSS shows readiness for narrow firmware and software signing, not general signing where stateless ML-DSA is standard.',
      'UK NCSC explains that LMS and XMSS rely on tracking one-time signing keys so none are ever reused, making state management tractable mainly for firmware and software.',
      'NIST states that stateful hash-based signatures suit limited uses like code signing, while FIPS 204 standardizes lattice-based ML-DSA for general digital signatures.',
      'NIST SP 800-208 specifies that private key state must be updated in nonvolatile memory before exporting a signature so one-time keys are never reused.',
    ],
  },
  {
    section: 'supply-chain',
    id: 'buyers-weigh-hybrid-pqc-today-against-promised',
    question: 'How can buyers weigh hybrid PQC today against promised pure PQC next year?',
    answer: [
      'A vendor shipping hybrid key exchange today addresses immediate harvest now, decrypt later risk, whereas a promised future release leaves current traffic exposed and depends on roadmap delivery.',
      'IETF RFC 9954 explains that hybrid key exchange combines classical and post-quantum algorithms to enable protection against retroactive decryption while retaining traditional security.',
      'UK NCSC notes that hybrid schemes support interoperability and implementation defense during phased rollouts, but recommends treating them as an interim step toward pure post-quantum cryptography.',
      'For promised future releases, CISA, NSA, and NIST advise checking testing and integration timelines, while the U.S. General Services Administration advises evaluating vendor PQC track records.',
    ],
  },
  {
    section: 'supply-chain',
    id: 'crypto-agility-mean-vendor-sales-deck-buyers',
    question: 'What does crypto-agility mean in a vendor sales deck and how can buyers verify it?',
    answer: [
      'In practice, cryptographic agility means a system can replace or adapt its encryption algorithms, keys, and libraries quickly while preserving security and ongoing operations.',
      'NIST CSWP 39 defines crypto agility as the capability to replace and adapt algorithms across protocols, applications, libraries, software, hardware, and firmware without disrupting operations.',
      'NIST explains that products achieve this by separating applications from algorithm code through a cryptographic application programming interface (API).',
      'To verify sales claims, the U.S. General Services Administration advises asking vendors to show how they adapt to changing requirements and meet NIST cryptographic validation requirements.',
    ],
  },
  {
    section: 'supply-chain',
    id: 'using-aes-256-make-saas-vendor-quantum',
    question: 'Does using AES-256 make a SaaS vendor quantum-safe?',
    answer: [
      'No, AES-256 alone does not make a service quantum-safe, because AES only covers symmetric cryptography, which encrypts data with a shared key.',
      'Nearly all internet communications also rely on public-key cryptography, which handles key agreement to share keys and digital signatures to prove identity.',
      'The UK National Cyber Security Centre notes that a future quantum computer could break conventional key agreement to decrypt stored traffic and forge digital signatures.',
      'The agency states that a system is only fully protected against quantum threats once it no longer depends solely on traditional public-key cryptography.',
    ],
  },
  {
    section: 'supply-chain',
    id: 'proprietary-post-quantum-ciphers-qkd-better-nist',
    question:
      'Are proprietary post-quantum ciphers or QKD better than NIST standards, or a red flag?',
    answer: [
      'A vendor pitching proprietary or non-standardized post-quantum ciphers or quantum key distribution instead of NIST standards is a red flag rather than stronger security.',
      'The UK NCSC cautions against non-standardized post-quantum products because their security may be unverifiable, they are unlikely to work with standards-compliant products, and buyers risk migrating twice.',
      'Quantum key distribution, which uses quantum mechanics to share encryption keys, requires specialized hardware and cannot provide authentication to verify who is communicating.',
      'The agency recommends NIST-standardized post-quantum cryptography, vetted through global expert scrutiny, and states that organizations should not rely solely on quantum key distribution.',
    ],
  },
  {
    section: 'contracts',
    id: 'worth-negotiating-pqc-contract-clauses-today-nist',
    question:
      'Is it worth negotiating PQC contract clauses today if NIST standards could still change?',
    answer: [
      'Yes, U.S. agencies urge planning contract changes now, NIST released its first finalized post-quantum cryptography (PQC) standards in 2024, and migration will likely take over a decade.',
      'NIST IR 8547 warns that encrypted data already faces a harvest now, decrypt later threat where attackers collect data today to decrypt when quantum computers mature.',
      'The U.S. General Services Administration (GSA) notes that initial NIST standards will not be the last, so agencies must plan maintenance processes for future standards.',
      'GSA therefore advises choosing crypto-agile vendors whose systems can switch to new cryptography instead of committing to one algorithm as NIST introduces updates.',
    ],
  },
  {
    section: 'contracts',
    id: 'crypto-agility-mean-vendor-contract-versus-promising',
    question:
      'What does crypto-agility mean in a vendor contract versus promising future ML-KEM support?',
    answer: [
      'In procurement, crypto-agility means a vendor product can switch to new encryption methods instead of committing to one algorithm such as ML-KEM (Module-Lattice-Based Key-Encapsulation Mechanism).',
      'GSA defines cryptographic agility as changing keys, key lengths, algorithms, and libraries quickly, while NIST CSWP 39 adds interfaces supporting varying parameter sizes.',
      'Office of Management and Budget (OMB) Memorandum M-26-15 specifies that algorithm choices must live in external configuration files so updates avoid new software releases.',
      'Rather than an open-ended promise, CISA, NSA, and NIST look for vendor roadmaps with testing timelines and contract considerations that ensure timely upgrades.',
    ],
  },
  {
    section: 'contracts',
    id: 'exact-questions-rfp-include-avoid-buying-legacy',
    question:
      'What exact questions should an RFP include to avoid buying legacy cryptography today?',
    answer: [
      'CISA, NSA, and NIST advise asking vendors for post-quantum cryptography roadmaps showing testing timelines, product integration dates, update delivery methods, and expected migration costs.',
      'A request for proposal should also ask how products support NIST standards ML-KEM, ML-DSA, and SLH-DSA, or hybrid architectures combining traditional and post-quantum algorithms.',
      'The General Services Administration recommends verifying cryptographic agility, meaning the ability to switch algorithms later, alongside NIST deprecation timelines and total ownership costs like licensing and maintenance.',
      'Where post-quantum products are widely available in listed categories, CISA advises buying only post-quantum-capable products and using its joint vendor-neutral questions to check readiness.',
    ],
  },
  {
    section: 'contracts',
    id: 'hidden-costs-procurement-budget-migrating-hardware-pki',
    question:
      'What hidden costs should procurement budget for when migrating hardware, PKI, and supplier integrations?',
    answer: [
      'Procurement budgets need to cover preparatory work, hardware replacements, public key infrastructure (PKI) updates, interoperability testing, and outside expertise beyond basic software upgrades.',
      'The UK National Cyber Security Centre (NCSC) stresses budgeting for preparation and extensive testing of library, software, hardware, and cross-service interoperability, plus issuing new PKI certificates.',
      'NIST IR 8547 notes that hardware security modules (HSMs) and PKI components must be upgraded or redesigned, and authentication migration may require new hardware cryptographic tokens.',
      "The U.S. General Services Administration (GSA) notes that costs include contractor support to bridge expertise gaps while training staff, and CISA urges tracking each vendor's migration cost.",
    ],
  },
  {
    section: 'contracts',
    id: 'cloud-cdn-load-balancers-post-quantum-tls',
    question:
      "Does a cloud CDN or load balancer's post-quantum TLS claim cover backend origin connections?",
    answer: [
      'Often it covers only the edge connection, because content delivery networks (CDNs) and load balancers terminate Transport Layer Security (TLS) and open a separate origin connection.',
      "Microsoft documents that Azure Front Door's domain key exchange policy controls only the client-to-edge TLS connection and does not configure post-quantum key exchange to the origin.",
      'Google Cloud documents that its load balancers support post-quantum key exchange only for frontend TLS connections between the client and the load balancer.',
      'Cloudflare documents that it also supports post-quantum hybrid key agreements when connecting to origin servers, provided those origin servers also support post-quantum cryptography.',
    ],
  },
  {
    section: 'contracts',
    id: 'third-party-penetration-test-fips-140-3',
    question:
      'Is a third-party penetration test or a FIPS 140-3 certificate stronger evidence for cryptographic vendors?',
    answer: [
      'Neither replaces the other because a FIPS 140-3 certificate validates a cryptographic module against NIST standards, while a penetration test checks for exploitable system flaws.',
      'NIST explains that accredited laboratories test cryptographic modules against FIPS 140-3 and algorithm standards, and U.S. federal rules treat non-validated cryptography as providing no protection.',
      'NIST also notes that FIPS 140-3 validation gives no assurance that a larger product correctly uses an embedded validated cryptographic module, which falls outside its scope.',
      'By contrast, NIST defines penetration testing as security testing where evaluators mimic real-world attacks to find ways to circumvent security features of an application, system, or network.',
    ],
  },
  {
    section: 'fips-validation-tiers',
    id: 'nist-cavp-cmvp-certificates-trace-vendors-specific',
    question:
      "How do NIST CAVP and CMVP certificates trace to a vendor's specific binary or firmware version?",
    answer: [
      'Buyers trace them by matching the shipped version and environment to the Cryptographic Module Validation Program (CMVP) entry, its Security Policy, and its linked algorithm validations.',
      'NIST explains that approved cryptographic algorithms must first be validated under the Cryptographic Algorithm Validation Program (CAVP) before a vendor submits the cryptographic module to CMVP.',
      'NIST states that each CMVP entry lists the validated version, part number, or release and operational environment, which buyers verify against a signed vendor letter referencing the certificate.',
      "NIST SP 800-140Br1 specifies that the module's Security Policy defines its executable code components, exact cryptographic boundary, approved modes of operation, configuration rules, and CAVP-tested algorithm table.",
    ],
  },
  {
    section: 'fips-validation-tiers',
    id: 'fips-140-3-validation-work-post-quantum',
    question:
      'How does FIPS 140-3 validation work for post-quantum algorithms, and which certificate number should buyers request?',
    answer: [
      'NIST advises buyers checking FIPS 140 claims to request the module validation certificate number, which links to its underlying algorithm validation certificates.',
      'Before module submission, approved post-quantum algorithms in FIPS 203, FIPS 204, and FIPS 205 must pass Cryptographic Algorithm Validation Program (CAVP) testing through an accredited laboratory.',
      'An independent accredited laboratory tests the full module against FIPS 140-3 requirements and submits the report for Cryptographic Module Validation Program (CMVP) review.',
      'Buyers can check the CMVP certificate in the CMVP list of validated modules and verify linked CAVP algorithm certificates, which also appear in the module security policy.',
    ],
  },
  {
    section: 'fips-validation-tiers',
    id: 'fips-140-3-allow-hybrid-key-exchange',
    question:
      'Does FIPS 140-3 allow hybrid key exchange like X25519MLKEM768, and what does the validation backlog look like?',
    answer: [
      'Yes, NIST FIPS 140-3 guidance allows hybrid key exchange like X25519MLKEM768 in approved mode when combining an approved ML-KEM key encapsulation mechanism with an approved combiner.',
      'To qualify as an approved service, the module must restrict any non-approved part like X25519 solely to the predefined hybrid scheme.',
      'As of December 26, 2026, the NIST Modules in Process list shows 182 modules in active processing, with 167 displayed publicly and 15 not displayed.',
      'NIST says interim validations have sped up processing and automation will reduce the backlog, but it is not currently able to provide its usual program metrics.',
    ],
  },
  {
    section: 'fips-validation-tiers',
    id: 'buyers-catch-vendor-shipping-draft-kyber-768',
    question:
      'How can buyers catch a vendor shipping draft Kyber-768 or noncompliant parameters as FIPS 203 compliant?',
    answer: [
      'FIPS 203 approves only ML-KEM-512, ML-KEM-768, and ML-KEM-1024, and changes shared-secret derivation and key generation from draft Kyber so draft builds behave differently.',
      'In Transport Layer Security (TLS) 1.3 traffic, RFC 10024 assigns code point 0x11EC to final X25519MLKEM768 and obsoletes pre-standard Kyber768 code points 25497 and 25498.',
      'For keys and ciphertexts, NIST registers three distinct object identifiers (OIDs) for ML-KEM-512, ML-KEM-768, and ML-KEM-1024 without extra parameters.',
      'NIST lists lab-validated implementations on its Cryptographic Algorithm Validation Program (CAVP) site and provides a free demo test server that generates algorithm test vectors.',
    ],
  },
  {
    section: 'supply-chain',
    id: 'fourth-party-quantum-risk-far-down-supplier',
    question:
      'What is fourth-party quantum risk, and how far down the supplier chain should organizations assess?',
    answer: [
      'Fourth-party quantum risk comes from upstream providers that direct vendors depend on for critical inputs, cloud services, or cryptographic components during a post-quantum transition.',
      'NIST SP 800-161 sets no fixed tier limit, instead directing organizations to use a criticality analysis to identify mission-critical systems and critical fourth- and fifth-party suppliers.',
      'NIST SP 800-161 also advises enterprises to require prime contractors to pass relevant security controls down to their sub-tier contractors.',
      'NIST CSWP 39 adds that organizations should communicate cryptographic standards and requirements to supply chain vendors prioritized by how critical the protected data is.',
    ],
  },
  {
    section: 'readiness',
    id: 'organizations-manage-differing-nist-bsi-anssi-uk',
    question:
      'How can organizations manage differing NIST, BSI, ANSSI, and UK NCSC post-quantum rules across global vendors?',
    answer: [
      'NIST and the UK NCSC both set 2035 as the target for full migration, but agencies differ on hybrid modes that pair classical and post-quantum algorithms.',
      "The NIS Cooperation Group notes that France's ANSSI and Germany's BSI recommend standardised hybrid solutions, whereas NIST IR 8547 treats hybrid techniques as temporary transition measures.",
      'The same EU guidance notes that the UK NCSC accepts hybrid schemes as an interim measure within a flexible framework while recommending pure post-quantum schemes in general.',
      'NIST CSWP 39 describes mapping applicable regulations and communicating them by data criticality, while the UK NCSC notes flexible hybrid protocols help differing security policies interoperate.',
    ],
  },
  {
    section: 'contracts',
    id: 'us-far-clauses-omb-memos-already-require',
    question:
      'Do US FAR clauses or OMB memos already require post-quantum readiness in new federal bids?',
    answer: [
      'No binding Federal Acquisition Regulation (FAR) clause yet mandates post-quantum cryptography in civilian bids, though federal memos already urge agencies to add post-quantum product requirements.',
      'In June 2026, Executive Order 14412 directed the FAR Council to publish a proposed FAR rule requiring covered contractors to meet NIST post-quantum standards by December 31, 2030.',
      'Office of Management and Budget (OMB) Memorandum M-26-15 advises agencies to ensure product requirements in listed CISA categories include post-quantum integration.',
      'The Cybersecurity and Infrastructure Security Agency (CISA) states that organizations should acquire only post-quantum-capable products when planning acquisitions in those widely available categories.',
    ],
  },
  {
    section: 'supply-chain',
    id: 'hardware-iot-suppliers-harder-migrate-post-quantum',
    question:
      'Why are hardware and IoT suppliers harder to migrate to post-quantum cryptography than cloud software vendors?',
    answer: [
      'Cloud providers can roll out post-quantum cryptography through vendor-managed service updates, while hardware and Internet of Things (IoT) devices face tight resource limits and infrequent replacement cycles.',
      'The UK NCSC notes that major cloud providers have deployment roadmaps for their services, whereas industrial IoT devices can be resource-constrained, embedded, non-upgradeable, and hard to service.',
      'NIST CSWP 39 explains that embedded systems often fix minimal algorithms at compile time, and cryptographic functions built into integrated circuit chips cannot change without replacing the chip.',
      'NIST IR 8547 adds that cryptographic hardware modules must be upgraded or redesigned to handle the larger key sizes and different computational demands of post-quantum algorithms.',
    ],
  },
  {
    section: 'readiness',
    id: 'rsa-2048-firmware-signing-iot-hardware-urgent',
    question:
      'Why is RSA-2048 firmware signing on IoT hardware an urgent supply chain problem today?',
    answer: [
      'Some connected devices deployed today can stay in service for decades, possibly past the point when quantum computers can forge RSA-2048 signatures.',
      'NIST explains that constrained devices need a secure way to receive firmware updates, and changing their signature verification code after deployment may not be practical.',
      'NIST also notes that when a device fixes its RSA key size permanently without transition support, the device will need to be replaced.',
      'The UK National Cyber Security Centre adds that industrial connected devices may be resource-constrained, embedded in larger products, hard to service, and not upgradeable.',
    ],
  },
  {
    section: 'readiness',
    id: 'eu-pqc-roadmap-uk-ncsc-timelines-expect',
    question:
      'What do the EU PQC roadmap and UK NCSC timelines expect for third-party supplier readiness by 2028 and 2030?',
    answer: [
      "Both set recommended milestones rather than direct legal mandates, and the UK's first milestone is 2028 while the European Union sets one for the end of 2030.",
      'By 2028, the UK National Cyber Security Centre recommends finishing discovery, mapping supplier dependencies in an initial plan, and communicating needs to suppliers.',
      'Under the European Union roadmap, organizations covered by the NIS 2 cybersecurity directive should inventory cryptography, map dependencies, and start dialogue with suppliers.',
      'By the end of 2030, the European Union roadmap recommends migrating high-risk systems and enabling quantum-safe software and firmware upgrades by default.',
    ],
  },
]
