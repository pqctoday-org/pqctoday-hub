// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'ca-hierarchy',
    id: 'scep-est-enrollment-tools-fail-ml-dsa',
    question: 'Why do SCEP and EST enrollment tools fail with ML-DSA certificate signing requests?',
    answer: [
      'SCEP and EST rely on PKCS #10 certificate requests and Cryptographic Message Syntax (CMS, formerly PKCS #7), so tools fail without ML-DSA object identifier support.',
      'Older CMS libraries also expect an external message digest before signing, whereas ML-DSA in CMS uses pure mode and signs the data directly.',
      'SCEP tools using HTTP GET can also truncate large CMS messages or trigger HTTP 414 errors, and signature-only keys such as ML-DSA cannot use its public-key encryption.',
      'Enrollment needs libraries updated for ML-DSA and HTTP POST in SCEP, while the updated Certificate Management Protocol (CMP, RFC 9810) adds support for Key Encapsulation Mechanism certificates.',
    ],
  },
  {
    section: 'ca-hierarchy',
    id: 'root-certificate-sit-at-top-pki-hierarchy',
    question: 'What is a root certificate, and why does it sit at the top of the PKI hierarchy?',
    answer: [
      'A root certificate is a self-signed certificate issued by a root certificate authority (CA) and installed on systems so they can verify other certificates.',
      'It sits at the top as a trust anchor, a key trusted directly in hardware or software because no higher authority vouches for it.',
      'Devices validate chains of certificates back to a limited set of assured CA public keys already installed on the system.',
      "Let's Encrypt keeps its root key material safely offline and issues end-entity certificates (certificates for websites and users) from intermediate authorities.",
    ],
  },
  {
    section: 'cert-structure',
    id: 'makes-x-509-certificate-post-quantum-subject',
    question:
      'What makes an X.509 certificate post-quantum: the subject public key, the CA signature, or both?',
    answer: [
      "An X.509 certificate carries two separate algorithm fields, namely the Subject Public Key Info (the holder's public key) and the certificate authority's signature algorithm.",
      'RFC 9794 classifies an individual certificate as post-quantum based on its Subject Public Key Info, such as a certificate carrying an ML-DSA public key.',
      'A full post-quantum certificate chain uses a post-quantum public key and a post-quantum digital signature on every certificate in the chain.',
      'During migration, a mixed chain can combine both types, such as a traditional end-entity certificate signed by a post-quantum intermediate authority.',
    ],
  },
  {
    section: 'classical-vs-pqc-algorithms',
    id: 'composite-certificate-would-one-certificate-carry-two',
    question:
      'What is a composite certificate, and why would one certificate carry two signature algorithms?',
    answer: [
      'A composite certificate combines a classical and a post-quantum signature algorithm into one public key and one signature that protocols treat as a single algorithm.',
      'Organizations use two algorithms together as a hedge so an attacker would need to break both at once, preserving some security if one algorithm fails.',
      'Composites can also make regulatory recertification easier during transition by adding a post-quantum algorithm without changing an already compliant classical component.',
    ],
  },
  {
    section: 'classical-vs-pqc-algorithms',
    id: 'difference-composite-x-509-certificate-catalyst-dual',
    question:
      'What is the difference between a composite X.509 certificate and a Catalyst dual-key extension certificate?',
    answer: [
      'A composite X.509 certificate merges classical and post-quantum keys into one algorithm under a single object identifier, so only upgraded systems can validate it.',
      'A Catalyst certificate keeps a standard classical certificate and places the post-quantum key and signature inside non-critical extensions, which are optional fields legacy clients can ignore.',
      'This extension design lets older software keep validating the classical certificate, while upgraded clients can also verify the embedded post-quantum material.',
      'However, RFC 9955 notes that backward compatibility means legacy systems may skip verifying the extra signature, whereas composite verification succeeds only if all component signatures verify.',
    ],
  },
  {
    section: 'classical-vs-pqc-algorithms',
    id: 'composite-certificates-separate-classical-ml-dsa-certificate',
    question:
      'Do composite certificates or separate classical and ML-DSA certificate chains via TLS negotiation cause less operational pain?',
    answer: [
      'Neither approach avoids operational pain because each shifts complexity to a different layer of a public key infrastructure, the system managing digital certificates.',
      'Serving separate classical and ML-DSA chains through Transport Layer Security negotiation, where clients advertise supported signature algorithms, preserves legacy compatibility while complicating paired certificate management.',
      'Composite certificates bundle both algorithms into one key and signature, so all component keys are revoked or retired together at the same time.',
      'However, RFC 10073 states that composite certificates provide no application backwards compatibility, so legacy clients cannot validate them without extra transition mechanisms.',
    ],
  },
  {
    section: 'classical-vs-pqc-algorithms',
    id: 'difference-hybrid-parallel-certificates-composite-certificat',
    question:
      'What is the difference between hybrid parallel certificates and composite certificates, and which is safer for an enterprise rollout?',
    answer: [
      'Parallel certificates use two separate classical and post-quantum certificate chains together, while composite certificates merge both algorithms into one single key and signature.',
      'Composite certificates provide stronger downgrade protection because verification succeeds only when both component signatures pass, whereas RFC 10073 notes they break legacy client compatibility.',
      'Parallel chains preserve legacy compatibility, but an IETF TLS draft warns that allowing a traditional fallback path can silently downgrade authentication security without strict client policies.',
      'UK National Cyber Security Centre guidance from 2024 noted no consensus yet on hybrid authentication and preferred a single migration to a fully post-quantum certificate hierarchy.',
    ],
  },
  {
    section: 'classical-vs-pqc-algorithms',
    id: 'happens-older-client-legacy-java-application-connects',
    question:
      'What happens when an older client or legacy Java application connects to a server using a composite or ML-DSA certificate?',
    answer: [
      'The Transport Layer Security handshake fails when a server has only a composite or ML-DSA certificate, because older clients and legacy Java applications do not recognize those algorithms.',
      'OpenJDK JEP 497 added ML-DSA in Java 24 without TLS support, and RFC 10073 states that only upgraded systems understand composite object identifiers, the codes naming algorithms.',
      'Under RFC 9846, when no supported signature algorithm overlaps, the server aborts with a handshake failure alert, which Java reports as an SSLHandshakeException connection error.',
      'NGINX documentation shows that servers avoid breaking legacy clients by loading multiple certificate types and letting TLS negotiation pick a chain the client supports.',
    ],
  },
  {
    section: 'pqc-pki',
    id: 'post-quantum-hsm-firmware-update-automatically-make',
    question:
      'Does a post-quantum HSM firmware update automatically make an existing PKI and key backups quantum-safe?',
    answer: [
      'No, because upgrading hardware security module firmware only adds algorithm support, while migrating a public key infrastructure requires a new post-quantum root and new certificates.',
      'The UK National Cyber Security Centre states that a system does not provide quantum-secure authentication until migration finishes and traditional certificates expire or are revoked.',
      'For key backups, NIST notes that symmetric key wrapping, which protects secret keys with symmetric-key algorithms, is less vulnerable to quantum attacks and needs no transition.',
      'However, NIST warns that data encrypted with quantum-vulnerable algorithms remains at risk because adversaries can collect it now and decrypt it once quantum technology matures.',
    ],
  },
  {
    section: 'pqc-pki',
    id: 'risk-shipping-industrial-devices-rsa-2048-root',
    question:
      'What is the risk of shipping industrial devices with RSA-2048 root CAs baked into firmware for 15 years?',
    answer: [
      'If a cryptanalytically relevant quantum computer arrives during the 15-year lifespan, an attacker could forge signatures to impersonate the trusted root or tamper with signed firmware.',
      'The UK National Cyber Security Centre says this threat should be considered before such a quantum computer exists, especially for high-value trust anchors with a long operational lifetime.',
      'NIST states that when signature verification cannot be updated after manufacture, devices that may remain in use should be designed to require quantum-resistant signatures on executable code.',
      'In addition, NIST plans to deprecate quantum-vulnerable public-key cryptography after 2030 and disallow its use under NIST standards after 2035.',
    ],
  },
  {
    section: 'pqc-pki',
    id: 'software-firmware-code-signing-pki-need-post',
    question:
      'Does software and firmware code-signing PKI need post-quantum roots sooner than web TLS certificates?',
    answer: [
      'Yes, especially for firmware and long-lived hardware trust anchors, because signature verification code built into devices often cannot be updated after manufacture.',
      'NIST states that such devices should be designed to require quantum-resistant signatures on executable code if they may still operate after cryptanalytically relevant quantum computers arrive.',
      'By contrast, NIST notes that authentication in protocols like Transport Layer Security can keep using quantum-vulnerable algorithms until quantum computers can break them.',
      'The UK National Cyber Security Centre adds that post-quantum secure boot solutions already exist, while the public web certificate ecosystem still lacks agreement on post-quantum signatures.',
    ],
  },
  {
    section: 'pqc-pki',
    id: 'issuing-20-year-classical-internal-root-ca',
    question:
      'Does issuing a 20-year classical internal root CA today create compliance or security problems later?',
    answer: [
      'Yes, because a 20-year classical root certificate authority issued in late 2026 runs far past major post-quantum cutoff dates and will likely need early replacement.',
      'NIST plans to deprecate quantum-vulnerable public-key cryptography after 2030 and disallow it under NIST standards after 2035, and UK guidance also targets full migration by 2035.',
      'On security, the UK National Cyber Security Centre warns that a quantum computer could forge classical signatures, leaving authentication vulnerable until traditional certificates expire or are revoked.',
      'Operationally, replacing that root early requires building a new post-quantum root of trust, issuing new certificates to every network entity, and physically updating some devices.',
      'NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline.',
    ],
  },
  {
    section: 'pqc-pki',
    id: 'nist-ir-8547-deprecate-disallow-rsa-ecdsa',
    question: 'When does NIST IR 8547 deprecate and disallow RSA and ECDSA certificates?',
    answer: [
      'NIST IR 8547 deprecates quantum-vulnerable RSA and ECDSA digital signatures after 2030 and disallows their use under NIST standards and guidelines after 2035.',
      'That schedule applies to RSA and ECDSA keys providing at least 112 bits of classical security strength, including RSA-2048 and 256-bit ECDSA keys.',
      'Under NIST definitions, deprecated means an algorithm carries some security risk if still used, while disallowed means it is no longer permitted.',
      'NIST IR 8547 sets transition guidance, while NIST will revise Special Publication 800-131A with more detailed federal transition guidelines and schedules.',
      'NIST said on 3 December 2026 that it will soon release a revised, more aggressive deprecation timeline.',
    ],
  },
  {
    section: 'pqc-pki',
    id: 'organization-build-parallel-post-quantum-pki-hierarchy',
    question:
      'Should an organization build a parallel post-quantum PKI hierarchy or cross-sign from an existing RSA root?',
    answer: [
      'The UK National Cyber Security Centre (NCSC) calls a parallel post-quantum public key infrastructure (PKI) running alongside a traditional PKI the simplest migration model.',
      'Operating both hierarchies together allows a staged migration when protocols like TLS and IKE can negotiate post-quantum certificates as endpoints upgrade.',
      'Another option is a new post-quantum root that cross-signs the old one so non-upgraded certificates still verify, though RFC 9794 says mixed chains need case-by-case security analysis.',
      'UK NCSC warns that a system does not provide quantum-secure authentication until PKI migration finishes and traditional certificates have expired or been revoked.',
    ],
  },
  {
    section: 'pqc-pki',
    id: 'organization-build-parallel-post-quantum-ca-hierarchy',
    question:
      'Should an organization build a parallel post-quantum CA hierarchy or upgrade existing issuing CAs in place?',
    answer: [
      'The UK National Cyber Security Centre (NCSC) states that migrating an enterprise public key infrastructure (PKI) requires a new post-quantum root of trust and new certificates.',
      'UK NCSC notes that changing an individual signature algorithm in isolation within a PKI is difficult, making a parallel post-quantum PKI the simplest migration model.',
      'NIST IR 8547 similarly expects PKIs using quantum-vulnerable signatures to run alongside quantum-resistant PKIs during transition while certificate authority components are updated.',
      'Operating both hierarchies simultaneously supports a staged migration, letting protocols such as TLS and IKE use post-quantum certificates once both parties upgrade.',
    ],
  },
  {
    section: 'pqc-pki',
    id: 'microsoft-active-directory-certificate-services-issue-ml',
    question:
      'Can Microsoft Active Directory Certificate Services issue ML-DSA certificates and sign OCSP responses?',
    answer: [
      'Microsoft states that Active Directory Certificate Services (AD CS) supports issuing Module-Lattice-Based Digital Signature Algorithm (ML-DSA) certificates and signing Online Certificate Status Protocol (OCSP) responses.',
      'Microsoft documents that AD CS supports all three pure ML-DSA parameter sets on Windows Server 2025 with the May 2026 security update KB5087539 or later.',
      'Microsoft states that administrators must newly install ML-DSA certification authorities in parallel because in-place migration of existing certification authorities is not supported.',
      'Microsoft also notes that composite ML-DSA certificates remain planned for a later phase and Network Device Enrollment Service (NDES) enrollment is not currently available.',
    ],
  },
  {
    section: 'pqc-pki',
    id: 'ejbca-support-issuing-pure-composite-ml-dsa',
    question:
      'Does EJBCA support issuing pure or composite ML-DSA certificates and post-quantum CRLs in production?',
    answer: [
      'Keyfactor states that EJBCA supports pure ML-DSA (a quantum-safe signature algorithm), composite certificates pairing a classical algorithm with ML-DSA, and post-quantum certificate revocation lists (CRLs).',
      'Keyfactor documents that multiple hardware security modules (HSMs), dedicated cryptographic devices, support ML-DSA and composite keys, though not every HSM supports every composite combination.',
      'Keyfactor explains that ML-DSA sends full data to the signing function, so large CRLs can hit HSM network limits unless the HSM supports Externalμ-ML-DSA, a large-payload mode.',
      'Keyfactor recommends early production-scale testing with the target HSM and firmware version to avoid failures if post-quantum CRLs grow larger than expected.',
    ],
  },
  {
    section: 'pqc-pki',
    id: 'chrome-mozilla-apple-accept-post-quantum-roots',
    question:
      'When will Chrome, Mozilla, and Apple accept post-quantum roots in their public trust stores?',
    answer: [
      'Chrome, Mozilla, and Apple all target 2027 to accept post-quantum web trust anchors using Merkle Tree Certificates (compact, batch-signed certificates) rather than traditional X.509 roots.',
      'Google Chrome has no immediate plan for traditional post-quantum X.509 roots, targeting Q1 2027 to bootstrap Merkle Tree Certificates and Q3 2027 to onboard additional authorities.',
      'Mozilla aims to support Merkle Tree Certificates in Firefox in Q1 2027 and plans community feedback on its draft Post-Quantum Root Store policy and onboarding plan.',
      'Apple expects to begin accepting Merkle Tree Certificate authority applications by late Summer 2027 for server authentication, while planning composite X.509 roots only for secure email.',
    ],
  },
  {
    section: 'pqc-pki',
    id: 'chromes-quantum-resistant-root-store-rules-cas',
    question:
      "What are Chrome's Quantum-resistant Root Store rules for CAs, and how does that affect renewing with a public CA?",
    answer: [
      "Google Chrome's Quantum-resistant Root Store relies entirely on Merkle Tree Certificates, which batch-sign certificates in public logs, instead of adding traditional post-quantum X.509 roots.",
      "Google's policy requires ACME, an automated certificate protocol, ACME Renewal Information, and public log mirroring, initially restricting eligibility to established Certificate Transparency log operators.",
      'Google states that inclusion in the regular Chrome Root Store neither guarantees nor serves as a prerequisite for admission into the Quantum-resistant Root Store.',
      'Microsoft advises organizations to engage certificate providers early to understand their post-quantum roadmaps and testing capabilities before future authentication requirements arrive.',
    ],
  },
  {
    section: 'pqc-pki',
    id: 'could-future-quantum-computer-forge-trusted-root',
    question:
      'Could a future quantum computer forge a trusted root signature and trick a laptop into installing malware?',
    answer: [
      'Yes, the UK National Cyber Security Centre warns that a future quantum computer strong enough to break cryptography could forge digital signatures and impersonate legitimate key owners.',
      "Windows verifies software and driver signatures by checking whether the issuing authority's root certificate is installed in the local Trusted Root Certification Authorities store.",
      'If a classical root remains trusted when such a quantum computer arrives, compromising that trust anchor could let attackers forge signatures on tampered or malicious software.',
      'An individual Internet-Draft therefore says relying systems must be reconfigured to reject legacy trust anchors, the root certificates devices trust, before those quantum computers become readily available.',
    ],
  },
  {
    section: 'pqc-pki',
    id: 'organization-swap-root-cas-rsa-key-ml',
    question:
      "Can an organization swap a root CA's RSA key for an ML-DSA key in place without re-deploying trust anchors?",
    answer: [
      "No, replacing a root certificate authority's RSA key with an ML-DSA key, a post-quantum signature algorithm, requires deploying a new root of trust to devices.",
      'IETF RFC 5914 defines a trust anchor, the root certificate a verifier trusts, by its specific public key and associated data used to verify signatures.',
      'The UK National Cyber Security Centre states that migrating an enterprise public key infrastructure requires creating a new post-quantum root of trust and issuing new certificates.',
      'The UK NCSC notes a new post-quantum root can cross-sign the old one during transition, but quantum-secure authentication arrives only after traditional certificates expire or are revoked.',
    ],
  },
  {
    section: 'pqc-pki',
    id: 'cleanest-way-push-new-post-quantum-root',
    question:
      'What is the cleanest way to push new post-quantum root CA certificates to managed Windows, Linux, and macOS endpoints?',
    answer: [
      "Large fleets receive new root certificates remotely through each platform's management tools before issuing end-entity certificates, which identify individual devices or services.",
      'Microsoft documents pushing trusted root certificates to Windows computers using Active Directory Group Policy or Microsoft Intune trusted certificate profiles before creating other certificate profiles.',
      'Apple documents deploying configuration profiles containing certificates to large numbers of managed devices over the air through a device management service.',
      'On Linux, Ubuntu documents updating the system trust store with update-ca-certificates, while Red Hat Enterprise Linux copies anchor files into /etc/pki/ca-trust/source/anchors/ and runs update-ca-trust.',
    ],
  },
  {
    section: 'pqc-pki',
    id: 'lms-xmss-roots-change-offline-hsm-key',
    question: 'How do LMS or XMSS roots change offline HSM key ceremonies and disaster recovery?',
    answer: [
      'NIST SP 800-208 forbids exporting private keys for stateful hash-based roots like LMS or XMSS, and RFC 10033 warns that cloning can easily cause state reuse.',
      'NIST SP 800-208 requires the hardware security module, a tamper-resistant signing device, to save each updated index to permanent nonvolatile storage before releasing a signature.',
      'For disaster recovery, RFC 10033 defines backup management as keeping keys available without ever rolling back to already used one-time keys.',
      'During initial key ceremonies, NIST SP 800-208 and RFC 10033 describe pre-generating subordinate trees to partition the signing space across multiple separate hardware modules.',
    ],
  },
  {
    section: 'pqc-pki',
    id: 'happens-restored-lms-xmss-root-ca-reuses',
    question: 'What happens if a restored LMS or XMSS root CA reuses a one-time signature index?',
    answer: [
      'Reusing a one-time signature index on two different messages destroys cryptographic security and lets an attacker forge valid signatures on arbitrary new messages.',
      'Both LMS and XMSS use Winternitz one-time signatures, which sign a hashed message using secret hash chains built from random private values.',
      'Because index reuse leaves the root open to forgery, NIST SP 800-208 says revocation procedures are arguably even more important for stateful hash-based signature schemes.',
    ],
  },
  {
    section: 'pqc-pki',
    id: 'post-quantum-pki-just-vendor-hype-no',
    question: 'Is post-quantum PKI just vendor hype when no quantum computer can break RSA yet?',
    answer: [
      'No, government agencies treat post-quantum public key infrastructure (PKI) preparation as necessary planning rather than hype, even though current quantum computers cannot break RSA.',
      'NIST IR 8547 states that past cryptographic migrations took over a decade, and this more complex transition will likely take at least as long.',
      'The UK National Cyber Security Centre notes that migrating an enterprise PKI requires creating a new post-quantum root and issuing new certificates to every network entity.',
      'That agency stresses preparatory planning and future system agility so organizations can migrate in stages once robust, post-quantum vendor products become available.',
    ],
  },
  {
    section: 'pqc-pki',
    id: 'migrate-tls-certificates-signing-roots-now-harvest',
    question:
      'Why migrate TLS certificates and signing roots now if harvest-now-decrypt-later only targets encryption?',
    answer: [
      'Harvest-now-decrypt-later, recording encrypted data for future quantum decryption, does not break past signatures, yet certificate and signing-root migration starts early because upgrades take years.',
      'NIST IR 8547 explains that authentication stays secure if its keys are secure when used, so TLS authentication can transition separately from encrypted key exchange.',
      'Even so, NIST IR 8547 notes that quantum-resistant authentication requires upgrading signers, verifiers, public key infrastructure, and hardware tokens, while NCSC highlights hard-to-sequence WebPKI coordination.',
      'Long-lived signing roots are more urgent than short-lived TLS certificates because NIST IR 8547 warns that some manufactured devices cannot update their signature verification code later.',
    ],
  },
  {
    section: 'classical-vs-pqc-algorithms',
    id: 'ml-dsa-versus-ml-kem-post-quantum',
    question:
      'What does ML-DSA do versus ML-KEM in a post-quantum PKI, and can ML-KEM sign a certificate?',
    answer: [
      'ML-KEM cannot sign certificates because it is a key encapsulation mechanism that establishes a shared secret key, whereas ML-DSA generates and verifies digital signatures.',
      'In a post-quantum public key infrastructure, RFC 9881 uses ML-DSA to sign and verify X.509 certificates and certificate revocation lists.',
      "By contrast, RFC 9935 restricts an ML-KEM certificate's key usage solely to key encipherment, so its public key establishes shared secrets instead of signing certificates.",
      "An ML-KEM public key can therefore appear only as a certificate's subject public key, while a signature algorithm such as ML-DSA signs the certificate itself.",
    ],
  },
  {
    section: 'classical-vs-pqc-algorithms',
    id: 'organizations-choose-ml-dsa-44-ml-dsa',
    question:
      'How should organizations choose between ML-DSA-44, ML-DSA-65, and ML-DSA-87 for issuing CAs and leaf certificates?',
    answer: [
      'The UK National Cyber Security Centre recommends ML-DSA-65 for most use cases, saying it provides appropriate levels of security and efficiency.',
      'ML-DSA-44, ML-DSA-65, and ML-DSA-87 match NIST categories 2, 3, and 5, with public keys of 1,312, 1,952, and 2,592 bytes and signatures of 2,420, 3,309, and 4,627.',
      'Larger parameter sets give higher security margins but need more processing power and bandwidth, while smaller sets fit size-constrained or performance-sensitive environments.',
      'NSA CNSA 2.0 rules require ML-DSA-87 for all certificates, while the UK NCSC says the highest level may also suit long-lived keys such as roots of trust.',
    ],
  },
  {
    section: 'classical-vs-pqc-algorithms',
    id: 'ml-dsa-slh-dsa-compare-signing-root',
    question:
      'How do ML-DSA and SLH-DSA compare for signing root and intermediate CAs, and when is SLH-DSA worth the extra size?',
    answer: [
      "SLH-DSA is mainly worth its extra size for long-lived offline root certificate authorities, whereas ML-DSA's smaller signatures and faster signing better suit active intermediate certificate authorities.",
      'NIST intends stateless hash-based SLH-DSA as a backup to lattice-based ML-DSA, and Cloudflare notes that its hash-only security assumptions are much better understood.',
      "SLH-DSA uses tiny public keys of 32 to 64 bytes, and TLS 1.3 allows omitting the root trust anchor's self-signed certificate from the handshake chain.",
      'The UK NCSC says hash-based signatures such as SLH-DSA are not suitable for general purpose use because signatures are large and the algorithms are much slower than ML-DSA.',
    ],
  },
  {
    section: 'classical-vs-pqc-algorithms',
    id: 'post-quantum-certificate-differ-from-normal-https',
    question:
      'What is a post-quantum certificate, and how does it differ from a normal HTTPS certificate?',
    answer: [
      "A post-quantum certificate uses the same X.509 version 3 format as today's HTTPS certificates, replacing classical RSA or ECDSA keys and signatures with post-quantum algorithms.",
      'Within that standard format, RFC 9881 stores the post-quantum algorithm identifier and signature in the same certificate fields already used for classical signatures.',
      'Compared with classical HTTPS certificates, post-quantum certificates are much larger, with Cloudflare calculating that standard ML-DSA adds 14.7 kilobytes to a TLS handshake.',
      'Browsers verify HTTPS certificates through root programs, and Cloudflare reports that web deployments using Merkle Tree Certificates, a fast post-quantum design, target 2027.',
    ],
  },
  {
    section: 'classical-vs-pqc-algorithms',
    id: 'could-classical-math-break-ml-dsa-before',
    question: 'Could classical math break ML-DSA before quantum computers arrive?',
    answer: [
      'Yes, a classical mathematical attack could still break a post-quantum signature algorithm like ML-DSA before large quantum computers arrive.',
      'NIST standardized SLH-DSA, a stateless hash-based signature algorithm using a different math approach, as a backup in case ML-DSA proves vulnerable.',
      'Organizations can also hedge with composite hybrid signatures, which pair ML-DSA with a classical algorithm so an attacker would need to break both.',
      'IETF RFC 9958 recommends cryptographic agility, designing systems to swap algorithms dynamically, so organizations can adapt to emerging classical or quantum attacks.',
    ],
  },
  {
    section: 'classical-vs-pqc-algorithms',
    id: 'switching-certificates-ml-dsa-protect-encrypted-traffic',
    question:
      'Does switching certificates to ML-DSA protect encrypted traffic and stored files from quantum computers?',
    answer: [
      'No, switching certificates to ML-DSA only protects identity verification and data integrity, not the secrecy of encrypted traffic or stored files.',
      'Protecting encrypted traffic in transit requires a separate post-quantum key encapsulation mechanism like ML-KEM to exchange symmetric keys over an insecure channel.',
      'Stored files are typically protected by symmetric encryption such as AES, which scrambles data with a shared secret key rather than a certificate signature.',
      'The UK National Cyber Security Centre notes that symmetric ciphers such as AES with at least 128-bit keys remain secure against quantum computers.',
    ],
  },
  {
    section: 'classical-vs-pqc-algorithms',
    id: 'much-slower-slh-dsa-signing-ml-dsa',
    question:
      'How much slower is SLH-DSA signing than ML-DSA for an offline root CA and monthly CRLs?',
    answer: [
      'Cloudflare benchmarks show SLH-DSA signing takes roughly 720 times longer than ML-DSA for fast variants and 14,000 times longer for small-signature variants.',
      'Cloudflare says offline certificate signatures are created ahead of time, so for them fast verification is much more important than fast signing.',
      'IETF RFC 9909 notes that small SLH-DSA parameter sets give smaller signatures and faster verification, while fast sets are optimized for key generation and signing speed.',
      'IETF RFC 9909 also warns that large certificate revocation lists can exceed hardware security module size limits under Pure SLH-DSA unless operators partition them.',
    ],
  },
  {
    section: 'digital-signatures-in-pki',
    id: 'client-validate-mixed-slh-dsa-ml-dsa',
    question: 'How does a client validate a mixed SLH-DSA, ML-DSA-65, and ECDSA certificate chain?',
    answer: [
      "A client validates each certificate in the chain using its issuer's public key and algorithm, not the subject's key, stepping down from the trusted root.",
      "Starting from the SLH-DSA root trust anchor, the client verifies the intermediate certificate with SLH-DSA, then switches to the intermediate's ML-DSA-65 key to verify the leaf.",
      "After verifying the chain, the client uses the leaf certificate's ECDSA public key to verify the endpoint's handshake signature, such as the TLS 1.3 CertificateVerify message.",
      'TLS 1.3 clients can advertise separate algorithms for certificates and handshakes, and RFC 9794 notes that mixed post-quantum and traditional chains need case-by-case security analysis.',
    ],
  },
  {
    section: 'lifecycle',
    id: 'certificate-requests-proof-possession-work-ml-kem',
    question:
      'How do certificate requests and proof of possession work for ML-KEM keys that cannot sign?',
    answer: [
      'An ML-KEM key cannot self-sign a standard PKCS#10 Certificate Signing Request, so enrollment uses decryption challenges, encrypted certificates, or a signed statement instead.',
      "PKCS#10 requires signing the request with the subject's private key, which a key encapsulation mechanism (KEM) like ML-KEM cannot perform.",
      'In RFC 9810, the Certificate Management Protocol proves possession of a KEM key through a random decryption challenge or by encrypting the issued certificate with the public key.',
      'Alternatively, RFC 9883 lets a certificate authority accept a statement of possession signed with a previously verified signing certificate, such as an ML-DSA certificate.',
    ],
  },
  {
    section: 'lifecycle',
    id: 'internal-ml-dsa-pki-keep-crls-ocsp',
    question:
      'Should an internal ML-DSA PKI keep CRLs and OCSP or move to short-lived automated certificates?',
    answer: [
      'Automated short-lived certificates can replace revocation checks for authentication, while Certificate Revocation Lists (CRLs) remain available for longer-lived certificates without running Online Certificate Status Protocol (OCSP) responders.',
      "Let's Encrypt ended OCSP support in 2025 because OCSP creates privacy risks and uses considerable operational resources, and Let's Encrypt recommends ending reliance on OCSP services.",
      'For short-lived certificates that expire before revocation information could be distributed, RFC 9608 defines the noRevAvail extension so that clients skip revocation checks.',
      'RFC 9881 specifies ML-DSA signatures for X.509 CRLs, and RFC 9608 notes that revocation still matters for long-lived signing certificates such as document or code signing.',
    ],
  },
  {
    section: 'lifecycle',
    id: 'ml-dsa-signing-ocsp-crls-raise-cdn',
    question:
      'Will ML-DSA signing for OCSP and CRLs raise CDN egress costs and lower HSM throughput?',
    answer: [
      'Yes, signing OCSP (Online Certificate Status Protocol) responses with post-quantum ML-DSA signatures raises CDN (content delivery network) traffic and lowers HSM (hardware security module) throughput.',
      "ML-DSA-44 signatures are about 2,420 bytes versus 64 bytes for ECDSA P-256, and Let's Encrypt's OCSP service once handled about 340 billion requests per month.",
      'Thales reports its Luna 8 Network HSM signs 1,100 to 18,000 ML-DSA-65 transactions per second, versus 12,200 to 164,000 for ECDSA P-256 and 9,700 to 145,000 for RSA-2048.',
      'Operators cut this load with short-lived certificates lacking revocation URLs, OCSP stapling during TLS handshakes, or partitioned CRLs (Certificate Revocation Lists) carrying one signature per shard.',
    ],
  },
  {
    section: 'lifecycle',
    id: 'large-post-quantum-signatures-affect-crls-ocsp',
    question:
      'How do large post-quantum signatures affect CRLs and OCSP responses during certificate revocation?',
    answer: [
      'Large post-quantum signatures expand individual OCSP (Online Certificate Status Protocol) responses much more than large CRLs (Certificate Revocation Lists).',
      'A CRL carries one Certificate Authority signature over the entire revoked list, whereas each OCSP response carries its own signature and optional responder certificates.',
      'For comparison, an ML-DSA-44 post-quantum signature is roughly 2,420 bytes, versus 64 bytes for ECDSA P-256 and 256 bytes for RSA-2048.',
      'To limit overhead, systems can use OCSP stapling in TLS handshakes, browser-compressed CRLs like Mozilla CRLite, or short-lived certificates that omit revocation URLs.',
    ],
  },
  {
    section: 'lifecycle',
    id: 'shorter-ca-browser-forum-tls-certificate-lifetimes',
    question:
      'Why do shorter CA/Browser Forum TLS certificate lifetimes of 200, 100, and 47 days matter for post-quantum PKI?',
    answer: [
      'The maximum public TLS certificate lifetime fell to 200 days in March 2026 and drops to 100 days in March 2027 and 47 days in March 2029.',
      'The CA/Browser Forum states that shorter lifetimes drive reliable automated renewal and support smooth, swift transitions between deployed cryptographic algorithms.',
      'Shorter validity periods also limit how long inaccurate or compromised certificates remain trusted, reducing dependence on CRL (Certificate Revocation List) and OCSP (Online Certificate Status Protocol) checks.',
      'Frequent automated renewal helps Certificate Authorities deploy post-quantum leaf certificates and Merkle Tree Certificates (batch-signed certificates verified with compact proofs), whose logs prune expired entries.',
    ],
  },
  {
    section: 'merkle-tree-certificates',
    id: 'merkle-tree-certificates-they-still-x-509',
    question: 'What are Merkle Tree Certificates, and are they still X.509 certificates?',
    answer: [
      'Merkle Tree Certificates are still X.509 certificates, the standard digital format for website identities, adapted to integrate public logging with certificate issuance.',
      'Instead of signing every certificate separately, a certificate authority signs one batch tree head, and each certificate carries a small proof of inclusion.',
      'Google Chrome is developing Merkle Tree Certificates with industry partners instead of adding traditional post-quantum X.509 certificates to its public root store.',
      "Let's Encrypt plans to support Merkle Tree Certificates for post-quantum web security and aims for general availability in early February 2027.",
    ],
  },
  {
    section: 'merkle-tree-certificates',
    id: 'certificate-revocation-work-merkle-tree-certificates-without',
    question:
      'How does certificate revocation work with Merkle Tree Certificates without CRLs or OCSP?',
    answer: [
      'The Merkle Tree Certificate specification lets traditional Certificate Revocation Lists and Online Certificate Status Protocol checks work unchanged while adding bulk revocation for serial number ranges.',
      'Where deployments replace legacy revocation lists, Google Chrome plans a modern status framework that streamlines revocation requirements around compromised private keys.',
      "Let's Encrypt also offers short-lived six-day certificates to shrink the time a stolen key stays valid, reducing reliance on revocation checks.",
      'Mozilla states that compressed browser-synced filters like CRLite can replace online status checks by delivering revocation data locally to browsers quickly and compactly.',
    ],
  },
  {
    section: 'merkle-tree-certificates',
    id: 'merkle-tree-certificates-compare-kemtls-post-quantum',
    question:
      'How do Merkle Tree Certificates compare to KEMTLS for post-quantum TLS server authentication?',
    answer: [
      'KEMTLS replaces the Transport Layer Security server handshake signature with a key encapsulation mechanism that wraps a shared secret using the server certificate key.',
      'Merkle Tree Certificates keep that server signature and instead shrink certificate chains using compact inclusion proofs backed by out-of-band tree updates.',
      'KEMTLS changes the TLS 1.3 handshake by replacing CertificateVerify with a key encapsulation message, and its AuthKEM specification remains an experimental draft.',
      'The AuthKEM authors note that KEMTLS savings alone are modest beside large certificate chains, so it complements Merkle Tree Certificates rather than replacing them.',
    ],
  },
  {
    section: 'merkle-tree-certificates',
    id: 'google-pushing-merkle-tree-certificates-instead-standard',
    question:
      'Why is Google pushing Merkle Tree Certificates instead of standard post-quantum X.509 certificates?',
    answer: [
      'Google Chrome is pushing Merkle Tree Certificates because standard post-quantum X.509 certificate chains add heavy bandwidth overhead to Transport Layer Security connections at web scale.',
      'Google Chrome states that Merkle Tree Certificates shrink handshake authentication data to a minimum, keeping post-quantum web connections fast even with stronger cryptographic algorithms.',
      'Google Chrome also notes that Merkle Tree Certificates build public logging directly into certificate issuance, providing Certificate Transparency protections without extra handshake signatures.',
      'Because of these scalability goals, Google Chrome has no immediate plan to add traditional post-quantum X.509 certificates to its public root store.',
    ],
  },
  {
    section: 'pqc-pki',
    id: 'acme-cert-manager-issue-both-classical-post',
    question:
      'Can ACME and cert-manager issue both classical and post-quantum certificates for Kubernetes ingress gateways?',
    answer: [
      'The cert-manager documentation states that ACME (Automated Certificate Management Environment) issuers do not support ML-DSA certificates, and several tested Kubernetes ingress gateways cannot load them yet.',
      'In cert-manager v1.22.0, ML-DSA is an alpha feature that requires enabling the MLDSAPrivateKeys feature gate on both the controller and the webhook.',
      'The cert-manager documentation describes issuing a parallel ML-DSA Certificate into a new Kubernetes Secret with a SelfSigned or CA issuer while keeping the classical Secret unchanged.',
      "However, cert-manager's compatibility tests found that ingress-nginx, Envoy Gateway, kgateway, and Istio could not load ML-DSA Secrets because those controllers were built with older Go versions.",
    ],
  },
  {
    section: 'pqc-pki',
    id: 'browser-trust-new-post-quantum-root-ca',
    question: 'How does a browser trust a new post-quantum root CA when older devices lack it?',
    answer: [
      'Modern browsers receive new root certificate authorities (CAs), the top trust anchors in a certificate chain, through automatic software or component updates.',
      'Older devices that no longer receive software updates cannot add new roots, so operators can use cross-signing from an older trusted root to maintain compatibility.',
      'During a transition, a CA can issue from classical and post-quantum roots concurrently, letting servers negotiate a newer or older chain based on client trust.',
      'However, every relying party in a trust chain must understand a pure post-quantum algorithm to validate signatures, so legacy devices without support cannot verify them.',
    ],
  },
  {
    section: 'pqc-pki',
    id: 'cross-signing-let-new-post-quantum-intermediate',
    question:
      'How does cross-signing let a new post-quantum intermediate CA chain to an existing classical root?',
    answer: [
      "In cross-signing, an existing trusted certificate authority (CA) issues a cross-certificate for another CA's signing public key, establishing a trust relationship between the two CAs.",
      'When a classical root cross-signs a post-quantum intermediate, the intermediate can chain to the classical root in what RFC 9794 calls a mixed certificate chain.',
      'A mixed certificate chain combines at least two certificate types, such as traditional and post-quantum certificates, inside a single trust path.',
      'Even with a classical root anchor, every relying party validating a pure post-quantum signature from that intermediate must understand the post-quantum algorithm.',
    ],
  },
  {
    section: 'pqc-pki',
    id: 'enterprise-ca-platforms-already-support-rfc-9881',
    question:
      'Which enterprise CA platforms already support RFC 9881 ML-DSA and RFC 10073 composite certificates?',
    answer: [
      'Keyfactor states that EJBCA supports both pure ML-DSA under RFC 9881 and composite ML-DSA certificates under RFC 10073, which combine classical and post-quantum signatures.',
      "HashiCorp documents that Vault's public key infrastructure (PKI) secrets engine supports ML-DSA keys with the ML-DSA-44, ML-DSA-65, and ML-DSA-87 parameter sets.",
      "HashiCorp's PKI API documentation lists rsa, ed25519, ec, and ml-dsa as supported key types, with no RFC 10073 composite key types listed.",
      'AWS states that AWS Private CA supports ML-DSA-44, ML-DSA-65, and ML-DSA-87 for CA keys and signing algorithms, and lists no composite algorithms.',
    ],
  },
  {
    section: 'pqc-pki',
    id: 'first-steps-prepare-internal-windows-pki-post',
    question:
      'What are the first steps to prepare an internal Windows PKI for post-quantum certificates?',
    answer: [
      'CISA, NSA, and NIST advise starting with an inventory of quantum-vulnerable systems and engaging vendors early to review their post-quantum roadmaps.',
      'Microsoft states that Active Directory Certificate Services, the Windows certificate authority role, requires Windows Server 2025 with update KB5087539 and newer CNG key storage providers.',
      'Microsoft states that administrators must newly install ML-DSA, a post-quantum signature algorithm, on a parallel certification authority because in-place migration is not supported.',
      'Microsoft adds that not all third-party applications or devices recognize ML-DSA certificates, so compatibility should be validated in a test environment before production rollout.',
    ],
  },
  {
    section: 'pqc-pki',
    id: 'bsi-anssi-mandate-composite-hybrid-certificates-during',
    question:
      'Do BSI and ANSSI mandate composite hybrid certificates during migration, or can organizations deploy pure ML-DSA?',
    answer: [
      'European agencies recommend hybrid signatures that pair a classical algorithm with a post-quantum algorithm rather than deploying pure ML-DSA, a post-quantum signature scheme, alone.',
      "Germany's BSI Technical Guideline TR-02102-1 recommends using quantum-safe signature schemes only alongside a classical signature scheme, though hash-based signatures can in principle be used alone.",
      "The European Union's NIS Cooperation Group states that its recommendation to use standardized hybrid solutions where feasible aligns with France's ANSSI and Germany's BSI.",
      'For European trust services, ETSI TS 119 312 advises against stand-alone ML-DSA and accepts either single composite certificates or separate protocol-level parallel signatures.',
    ],
  },
  {
    section: 'pqc-pki',
    id: 'eidas-rules-bsi-guidelines-force-hybrid-certificates',
    question:
      'Do eIDAS rules or BSI guidelines force hybrid certificates during transition, unlike the U.S. approach?',
    answer: [
      'European guidance recommends hybrid signatures combining classical and post-quantum algorithms during migration rather than forcing a single composite certificate format.',
      'ETSI TS 119 312 for eIDAS, the European trust framework, advises against stand-alone ML-DSA, a post-quantum signature algorithm, and permits composite certificates or parallel signatures.',
      "Germany's BSI Technical Guideline similarly recommends pairing quantum-safe signature schemes with classical ones, while the European Union roadmap recommends standardized hybrids wherever feasible.",
      'In contrast, U.S. NSA CNSA 2.0 omits hybrids from its mandatory algorithms for National Security Systems, while NIST IR 8547 accommodates hybrid signatures as optional transitional tools.',
    ],
  },
  {
    section: 'pqc-pki',
    id: 'existing-thales-entrust-hsms-add-ml-dsa',
    question:
      'Can existing Thales or Entrust HSMs add ML-DSA root keys via firmware updates, or do they need a hardware refresh?',
    answer: [
      'Whether existing Thales or Entrust hardware security modules (HSMs, dedicated key-protection appliances) take an ML-DSA firmware update or require hardware replacement depends on the model generation.',
      'Entrust states that ML-DSA, a post-quantum signature algorithm, requires firmware v13.8 or greater with the PostQuantum feature enabled, supplied in v13.9.9 for nShield 5 and XC models.',
      'Entrust documents that nShield Edge receives no v13.9 firmware update, and newer v14.3.2 firmware adding composite ML-DSA targets nShield 5s and 5c hardware.',
      'Thales states that Luna 7 Network HSMs include NIST-standardized post-quantum cryptography in core firmware, while Thales also offers next-generation Luna 8 hardware with a Luna 7 migration path.',
    ],
  },
]
