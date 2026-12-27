// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'how-to-act',
    id: 'belongs-cryptographic-bill-materials-cbom-differ-from',
    question:
      'What belongs in a Cryptographic Bill of Materials (CBOM), and how does it differ from an SBOM?',
    answer: [
      'A Cryptographic Bill of Materials (CBOM) catalogs the cryptographic assets inside a system, including algorithms, protocols, certificates, keys, tokens, secrets, and passwords.',
      'OWASP CycloneDX designs CBOMs to record exact algorithm variants, such as AES-128-GCM rather than generic AES encryption, plus whether components provide or use them.',
      'By contrast, a Software Bill of Materials (SBOM) lists software components, including first-party and third-party libraries, their versions, and their dependency relationships.',
      'In OWASP CycloneDX, CBOM extends the SBOM schema by adding cryptographic assets as a component type and detailing how software implements or uses them.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'mid-sized-company-start-manual-inventory-buy',
    question:
      'Should a mid-sized company start with a manual inventory or buy a cryptographic discovery scanner?',
    answer: [
      'Agency guidance points to starting by expanding existing system inventories first, then adding automated discovery scanners where deeper network or code visibility is needed.',
      'The UK National Cyber Security Centre advises understanding each system before cataloging individual items, noting that commodity software often updates through vendors.',
      'In its medium-sized business scenario, NIST describes starting immediately by expanding existing hardware and software inventories before evaluating commercial or open-source discovery tools.',
      'CISA also notes that automated scanners can miss embedded cryptography inside vendor software or custom applications, leaving manual tracking and vendor disclosures necessary.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'organizations-prioritize-pqc-internal-service-service-mtls',
    question:
      'Should organizations prioritize PQC on internal service-to-service mTLS traffic or only on internet-facing links?',
    answer: [
      'External links come first because outside access carries higher exposure, but internal systems handling sensitive or long-lived data also belong in migration plans.',
      'CISA, NSA, and NIST note that outside access to datasets is more exposed and advise prioritizing high-impact systems and data needing long-term secrecy.',
      'The Canadian Centre for Cyber Security includes internal and client-facing systems, while the UK National Cyber Security Centre prioritizes systems handling sensitive data or critical communications.',
      'CISA, NSA, and NIST add that a cryptographic inventory can help an organization prepare a transition to zero trust architecture.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'long-before-vendors-have-fips-140-3',
    question: 'How long before vendors have FIPS 140-3 validated ML-KEM and ML-DSA modules?',
    answer: [
      "Some vendors already offer FIPS 140-3 (the federal cryptographic module standard) support for ML-KEM key encapsulation and ML-DSA signing, while others remain in NIST's review queue.",
      'AWS states that its FIPS 140-3 validated AWS-LC library includes ML-KEM, and AWS CloudHSM offers ML-DSA in FIPS mode on hsm2m.medium clusters since September 1, 2026.',
      'Utimaco states that its ML-KEM and ML-DSA implementations passed NIST algorithm testing but are not on the approved algorithm list of its FIPS 140-3 module certificate.',
      'NIST directs buyers to contact vendors for specific module schedules, while revising its validation processes under Executive Order 14412 to accelerate post-quantum module reviews.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'thales-entrust-aws-kms-support-fips-203',
    question: 'Do Thales, Entrust, and AWS KMS support FIPS 203 and FIPS 204 in production?',
    answer: [
      'Yes, Thales Luna, Entrust nShield, and AWS Key Management Service all support ML-KEM key encapsulation (FIPS 203) and ML-DSA digital signatures (FIPS 204) in production.',
      'Thales states that Luna hardware security module (HSM) firmware v7.9 delivers production-ready, native support for ML-KEM and ML-DSA directly in firmware.',
      'Entrust documents that nShield Security World v14.3.2 supports ML-KEM and ML-DSA on HSMs running firmware v13.8 or greater with the PostQuantum feature enabled.',
      'AWS states that AWS KMS supports ML-DSA (44, 65, and 87) and ML-KEM (512, 768, and 1024) asymmetric keys inside FIPS 140-3 Level 3 hardware modules.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'hsms-cloud-kms-services-support-hardware-ml',
    question:
      'Which HSMs and cloud KMS services support hardware ML-DSA signing, and is PKCS#11 finalized?',
    answer: [
      'OASIS finalized PKCS #11 (the cryptographic hardware interface) Version 3.2 as an OASIS Standard on June 3, 2026, defining ML-DSA digital signature mechanisms following FIPS 204.',
      'Thales states that Luna HSMs support native ML-DSA, Entrust documents ML-DSA on nShield HSMs with firmware v13.8 or greater, and Utimaco offers ML-DSA on Se-Series HSMs.',
      'AWS states that AWS KMS protects ML-DSA keys in FIPS 140-3 Level 3 hardware modules and AWS CloudHSM supports ML-DSA on hsm2m.medium clusters.',
      'Google Cloud lists ML-DSA signing only under software protection levels in Cloud KMS, and Microsoft Azure Managed HSM lists only RSA, elliptic curve, and AES keys.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'breaks-x-509-certificates-jwt-headers-exceed',
    question:
      'What breaks when X.509 certificates or JWT headers exceed 4 KB or 8 KB buffer limits?',
    answer: [
      'Oversized JSON Web Tokens (JWTs) in HTTP headers trigger server rejections such as HTTP 431 Request Header Fields Too Large or HTTP 400 Bad Request errors.',
      'NGINX documentation states that a request header field exceeding its default 8 KB buffer causes NGINX to return a 400 Bad Request error to the client.',
      'Browsers only guarantee 4,096 bytes per cookie under RFC 6265, so larger post-quantum tokens stored in cookies exceed that limit and can fail to store.',
      'Cloudflare reports that adding more than 10 KB to X.509 certificate chains caused a steep rise in TLS handshake failures across clients and network middleboxes.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'major-organizations-already-deploying-post-quantum-cryptogra',
    question: 'Are major organizations already deploying post-quantum cryptography in production?',
    answer: [
      'Cloudflare reports that about 70% of browser traffic reaching its network already uses hybrid ML-KEM, a standardized post-quantum method for agreeing on encryption keys.',
      'Apple rolled out PQ3, its post-quantum messaging protocol, in iOS 17.4, iPadOS 17.4, macOS 14.4, and watchOS 10.4 to upgrade supported iMessage chats automatically.',
      'Signal upgraded its messaging protocol with PQXDH, adding a post-quantum key agreement layer alongside its existing classical encryption.',
      'Amazon Web Services deployed hybrid ML-KEM for Transport Layer Security, the protocol securing internet traffic, in AWS KMS, AWS Certificate Manager, and Secrets Manager.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'datacenter-links-use-qkd-hardware-software-post',
    question: 'Should datacenter links use QKD hardware or software post-quantum cryptography?',
    answer: [
      'The UK National Cyber Security Centre and NATO favor post-quantum cryptography over Quantum Key Distribution (QKD), a physics-based key exchange that needs specialized optical hardware.',
      'The UK National Cyber Security Centre states that post-quantum cryptography is the best defense and does not support QKD for government or military use.',
      'NATO notes that QKD needs costly specialized optical hardware, loses fiber signal after a few hundred kilometers, and loses end-to-end security when using intermediate trusted nodes.',
      'The NCSC notes that QKD provides no authentication, and NATO says that adding quantum-safe authentication or pre-shared keys makes QKD superfluous.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'architect-choose-slh-dsa-over-ml-dsa',
    question: 'When should an architect choose SLH-DSA over ML-DSA for code signing or roots?',
    answer: [
      'Architects choose SLH-DSA over ML-DSA for long-lived root certificates or hard-to-upgrade code signing when conservative security matters more than signing speed or signature size.',
      'NIST designates SLH-DSA as a backup built on different math in case lattice-based ML-DSA is ever weakened, and RFC 9958 notes it relies solely on hash functions.',
      'RFC 9958 explains that SLH-DSA is stateless, avoiding key-state tracking over long lifetimes, while trading smaller public keys for larger signatures and slower signing than ML-DSA.',
      'Cloudflare notes that SLH-DSA offers the strongest security guarantee when teams can absorb its performance cost for long-lasting signatures or deployments that cannot be upgraded.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'much-extra-tls-handshake-latency-cpu-load',
    question:
      'How much extra TLS handshake latency and CPU load does hybrid ML-KEM add on high-traffic load balancers?',
    answer: [
      'Amazon Web Services reports negligible overhead from moving to hybrid ML-KEM key exchange, which its Application and Network Load Balancers support.',
      'Compared with classical P-256, Amazon Web Services measured about 12 microseconds more per full connection setup for X25519 with ML-KEM-768, plus about 2.3 kilobytes of data.',
      'Cloudflare notes that ML-KEM itself is typically significantly faster on the CPU than X25519, although exact processing speed varies depending on the hardware platform.',
      'Cloudflare notes that a wrongly guessed key share triggers a HelloRetryRequest and a second round trip, which Amazon Web Services says usually takes under 50 milliseconds regionally.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'organizations-migrate-unpatchable-legacy-mainframes-iot-devi',
    question:
      'How can organizations migrate unpatchable legacy mainframes and IoT devices to post-quantum security?',
    answer: [
      'Legacy platforms and Internet of Things devices that cannot be patched can be protected by tunnelling their traffic through a post-quantum virtual private network.',
      'Where gateways cannot yet run post-quantum key exchange, IETF RFC 8784 mixes preshared keys (shared secret keys) into IKEv2, a VPN protocol, for quantum resistance.',
      'UK NCSC lists re-platforming to compatible systems, setting a retirement date, running hardware until end-of-life, or tolerating the risk as options for non-commodity systems.',
      'UK NCSC warns that internet-connected industrial devices can give attackers an entry point into control networks and enterprise zones, requiring careful migration planning.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'where-organizations-store-ml-dsa-private-keys',
    question:
      'Where can organizations store ML-DSA private keys if current HSMs lack post-quantum firmware?',
    answer: [
      'When existing hardware security modules (dedicated key-protection appliances) lack post-quantum firmware, organizations can manage ML-DSA (post-quantum digital signature) keys in cloud key services or new hardware.',
      'AWS states that AWS KMS supports ML-DSA signing key pairs and ensures the private key that generates signatures never leaves AWS KMS unencrypted.',
      'Google documents that Cloud KMS offers ML-DSA signing algorithms at its software protection level, where cryptographic operations are performed in software.',
      'In March 2025, UK NCSC expected hardware security modules using the new NIST standards to become available later that year.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'teams-safely-test-hybrid-pqc-handshakes-staging',
    question:
      'How can teams safely test hybrid PQC handshakes in staging and canary environments before full rollout?',
    answer: [
      'Teams can test hybrid post-quantum TLS (Transport Layer Security, the web encryption protocol) handshakes by ramping up connections gradually while monitoring for compatibility issues.',
      'Cloudflare explains that larger post-quantum key shares split the initial ClientHello handshake message across two network packets, which can trip buggy middleboxes or servers.',
      'In 2023, Cloudflare described advertising hybrid support while first sending only a traditional key share, and planned a dashboard toggle for enterprise customers to opt out.',
      'UK NCSC advises defining acceptable outage limits during migration and maintaining a rollback plan in case compatibility problems appear.',
    ],
  },
  {
    section: 'how-to-act',
    id: 'rfp-questions-check-whether-saas-vendor-quantum',
    question: 'What RFP questions check whether a SaaS vendor is quantum-ready?',
    answer: [
      'CISA, NSA, and NIST advise asking vendors for lists of embedded cryptography, which a Cryptography Bill of Materials can record as algorithms, keys, and certificates.',
      'Those agencies also recommend asking cloud providers for post-quantum cryptography (PQC) roadmaps detailing timelines for testing quantum-resistant algorithms and integrating them into cloud products.',
      'GSA advises checking compliance with NIST standards, requesting Cryptographic Module Validation Program (CMVP) testing proof, and verifying how vendors adapt when requirements change.',
      'NIST notes that cloud providers handle crypto agility for hardware security modules (key-protection hardware), key management, and secure communications, while UK NCSC targets 2035 for full migration.',
    ],
  },
  {
    section: 'system-design-standards',
    id: 'major-browsers-cdns-turn-hybrid-post-quantum',
    question: 'Which major browsers and CDNs turn on hybrid post-quantum TLS by default?',
    answer: [
      'Cloudflare reports that recent versions of all major browsers, including Chrome, Edge, Firefox, and Safari, enable hybrid post-quantum Transport Layer Security (TLS) key exchange X25519MLKEM768 by default.',
      'Apple states that iOS 26, iPadOS 26, macOS Tahoe 26, and visionOS 26 devices advertise X25519MLKEM768, which pairs classical and quantum-resistant algorithms, in their TLS handshakes.',
      'Cloudflare states that all websites and APIs served through its content delivery network (CDN) over TLS 1.3 support post-quantum hybrid key agreement.',
      'Amazon Web Services documents CloudFront support for X25519MLKEM768 and SecP256r1MLKEM768 over TLS 1.3, and Fastly documents X25519MLKEM768 under its default TLS 1.3 version.',
    ],
  },
  {
    section: 'system-design-standards',
    id: 'crypto-agility-mean-real-enterprise-system-architecture',
    question: 'What does crypto-agility mean in a real enterprise system architecture?',
    answer: [
      'NIST defines crypto agility as the capability to replace and adapt cryptographic algorithms across protocols, applications, libraries, software, hardware, firmware, and infrastructures without disrupting operations.',
      'In system architecture, NIST describes separating applications from algorithm code through a cryptographic application programming interface (crypto API) governed by administrator policies that block deprecated algorithms.',
      'In distributed enterprise systems, NIST highlights service meshes and sidecar proxies (dedicated network intermediaries) to centralize policy enforcement, update libraries, and manage key rotation with minimal disruption.',
      'At enterprise scale, NIST advises enhancing management tools with automated cryptographic discovery, risk assessment, and continuous monitoring across assets to support repeatable algorithm transitions.',
    ],
  },
  {
    section: 'system-design-standards',
    id: 'european-rules-differ-from-nist-guidance-hybrid',
    question: 'How do European rules differ from NIST guidance on hybrid modes?',
    answer: [
      'European cybersecurity agencies strongly recommend hybrid modes that pair classical and post-quantum algorithms for most uses, while NIST leaves hybrid adoption to each application.',
      "Germany's BSI currently recommends only hybrid combinations of classical and quantum-safe methods because post-quantum algorithms are newer and less tested for implementation security.",
      "In a joint statement, France's ANSSI, Germany's BSI, and other European partner agencies strongly recommend deploying post-quantum cryptography in hybrid solutions for most use cases.",
      'By contrast, NIST does not mandate hybrid modes, letting each application weigh their cost and complexity while still accommodating hybrid key establishment in FIPS 140 validation.',
    ],
  },
  {
    section: 'system-design-standards',
    id: 'x25519mlkem768-combine-classical-post-quantum-shared-secrets',
    question:
      'How does X25519MLKEM768 combine classical and post-quantum shared secrets in TLS 1.3?',
    answer: [
      'X25519MLKEM768 runs classical X25519 elliptic-curve key exchange alongside post-quantum ML-KEM-768 key encapsulation and joins both 32-byte shared secrets into one 64-byte value.',
      'TLS 1.3 feeds that concatenated secret into its HMAC-based Key Derivation Function, called HKDF, which mixes the combined material into the protocol key schedule.',
      'Because both secrets have fixed lengths and enter HKDF together, the derived session key stays secure as long as at least one component algorithm remains unbroken.',
      'RFC 10024 also notes that this security guarantee relies crucially on the TLS 1.3 handshake transcript, so the same concatenation cannot be assumed safe in other protocols.',
    ],
  },
  {
    section: 'system-design-standards',
    id: 'hybrid-tls-handshake-differ-from-composite-x',
    question: 'How does a hybrid TLS handshake differ from a composite X.509 certificate?',
    answer: [
      'A hybrid TLS handshake protects connection confidentiality by combining classical and post-quantum key exchange at the transport layer, whereas a composite X.509 certificate combines signatures for authentication.',
      'In a hybrid TLS 1.3 handshake, peers run two key exchange algorithms simultaneously to establish one shared session secret, leaving certificate authentication separate.',
      'By contrast, a composite X.509 certificate packages a traditional and a post-quantum public key and signature into a single digital certificate used to verify identity.',
    ],
  },
  {
    section: 'system-design-standards',
    id: 'ipsec-ikev2-carry-large-post-quantum-keys',
    question:
      'How does IPsec IKEv2 carry large post-quantum keys without UDP fragmentation failures?',
    answer: [
      'IPsec VPNs using IKEv2 (the tunnel setup protocol) move large post-quantum keys out of the opening handshake into encrypted intermediate messages that IKEv2 splits itself.',
      'RFC 9242 adds the IKE_INTERMEDIATE exchange right after the opening round so IKE fragmentation from RFC 7383 avoids IP-level packet splitting over UDP.',
      'RFC 9370 uses that intermediate exchange to run extra post-quantum key exchanges after a small initial exchange, preventing network devices from dropping IP fragments.',
      'When middleboxes block UDP altogether, RFC 9329 defines TCP encapsulation as a fallback to carry both IKE setup messages and encrypted IPsec packets over TCP.',
    ],
  },
  {
    section: 'system-design-standards',
    id: 'merkle-tree-certificates-web-pki-considering-them',
    question: 'What are Merkle Tree Certificates and why is the web PKI considering them?',
    answer: [
      'Merkle Tree Certificates are X.509 web certificates that prove a certificate sits in a Certificate Authority (CA) log using a compact hash-based inclusion proof.',
      'Each CA maintains public issuance logs and signs views of those logs with independent cosigners, rather than placing a separate signature on every certificate.',
      'The web Public Key Infrastructure (PKI) is studying them because post-quantum signatures like ML-DSA add thousands of bytes to handshakes and Certificate Transparency logs.',
      'With predistributed log checkpoints called landmarks, a landmark-relative proof takes about 736 bytes with no signatures, nearly ten times smaller than three ML-DSA-44 signatures.',
    ],
  },
  {
    section: 'system-design-standards',
    id: 'oauth-oidc-jwt-tokens-change-switching-ml',
    question: 'How do OAuth, OIDC, and JWT tokens change when switching to ML-DSA?',
    answer: [
      'Switching signed JSON Web Tokens to ML-DSA introduces the ML-DSA-44, ML-DSA-65, and ML-DSA-87 algorithm identifiers and a new Algorithm Key Pair key format.',
      'ML-DSA public keys and signatures take thousands of bytes, such as 1,312-byte keys and 2,420-byte signatures for ML-DSA-44, and grow larger after base64url text encoding.',
      'Those larger tokens can exceed the 4,096-byte browser minimum per cookie or trigger HTTP 431 errors when request headers grow too large for servers.',
      'Identity providers and client applications both need support for the new signing algorithms and JSON Web Key Set format so clients can verify tokens.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'merkle-tree-certificates-kemtls-reduce-post-quantum',
    question:
      'How do Merkle Tree Certificates and KEMTLS reduce post-quantum TLS certificate overhead?',
    answer: [
      'Merkle Tree Certificates and KEMTLS both cut post-quantum TLS handshake size by reducing the number of large post-quantum signatures sent over the connection.',
      'In Merkle Tree Certificates, a certificate authority logs certificates in a hash tree, letting servers send compact hash inclusion proofs instead of full signature chains.',
      'With predistributed log landmarks, a landmark-relative Merkle Tree Certificate avoids signatures altogether and needs only 736 bytes for an inclusion proof instead of multi-kilobyte ML-DSA signatures.',
      'KEMTLS instead authenticates servers with a key-encapsulation mechanism, a shared-secret exchange method, avoiding handshake signatures and cutting size-optimized bandwidth by more than half.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'lms-xmss-risky-backing-up-cloning-signing',
    question: 'Why are LMS and XMSS risky when backing up or cloning a signing server?',
    answer: [
      'Stateful hash-based schemes like LMS and XMSS are risky to back up or clone because restoring or copying a server can reuse a one-time signing key.',
      'Each private key holds a finite set of one-time signature keys tracked by a state counter that updates on every signature.',
      'If a restored backup or cloned virtual machine signs two different messages with the same one-time key, an attacker can forge signatures.',
    ],
  },
  {
    section: 'what-to-learn',
    id: 'practical-difference-stateful-lms-stateless-slh-dsa',
    question:
      'What is the practical difference between stateful LMS and stateless SLH-DSA signatures?',
    answer: [
      'Stateful hash-based signatures like LMS are smaller and faster, while stateless schemes like SLH-DSA avoid key tracking but produce larger, slower signatures.',
      'A stateful scheme tracks a counter for its finite set of one-time signing keys, because reusing a key lets an attacker forge signatures.',
      'Stateless SLH-DSA, standardized from SPHINCS+, needs no state tracking between signatures, though its smallest signatures start around 8 kilobytes and signing is slower than verification.',
      'RFC 10033 recommends stateless schemes for most applications with unlimited signing, reserving stateful schemes for tightly controlled environments where stateless size or speed is prohibitive.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'nist-pick-hqc-as-backup-ml-kem',
    question:
      'Why did NIST pick HQC as a backup to ML-KEM, and how does it compare to Classic McEliece?',
    answer: [
      'NIST chose HQC as a code-based backup to ML-KEM for mathematical diversity, and because its balanced key and ciphertext sizes fit general protocols better than Classic McEliece.',
      "Both are key-encapsulation mechanisms (KEMs) that establish shared encryption keys over public networks, but HQC uses error-correcting codes instead of ML-KEM's structured lattices.",
      'NIST notes that HQC keeps public keys and ciphertexts small enough for general applications, while Classic McEliece has very large public keys and slow key generation.',
      'Classic McEliece offers the smallest ciphertexts among NIST candidates, fitting niche protocols like file encryption or VPNs where a public key is sent once and reused.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'browser-root-store-policy-changes-matter-internal',
    question:
      'Why do browser root store policy changes matter for internal enterprise applications?',
    answer: [
      'Browser root store policies do not govern private enterprise certificate authorities, yet they still affect internal apps using public certificates or standard browsers.',
      'Google states that the Chrome Root Program Policy does not apply to locally trusted enterprise certificate authorities issuing certificates only for internal resources.',
      'However, Google notes that using publicly trusted certificate authorities for client authentication can also bind subscribers to CA/Browser Forum rules and browser root program policies.',
      "Chromium's post-quantum roadmap also describes a far-future stage when all servers must upgrade, with temporary administrative policies for enterprise deployments that need more time.",
    ],
  },
  {
    section: 'why-it-matters',
    id: 'nsa-cnsa-2-0-deadlines-still-affect',
    question: 'Do NSA CNSA 2.0 deadlines still affect non-defense enterprise roadmaps?',
    answer: [
      "Yes, indirectly: although NSA's Commercial National Security Algorithm Suite 2.0 (CNSA 2.0) targets US national security systems, its early deadlines shape commercial vendor product roadmaps.",
      'RFC 9958 notes that the NSA issued CNSA 2.0 to define future post-quantum algorithm requirements specifically for US national security systems.',
      'Microsoft says its quantum-safe program aligns with global government timelines and strives to meet the most forward-leaning CNSA 2.0 deadlines, accelerating post-quantum capabilities in commercial products.',
      'CISA adds that product manufacturers are updating commercial hardware and software to support post-quantum standards, and advises organizations to procure PQC-capable products once categories become widely available.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'composite-certificates-differ-from-parallel-certificate-chai',
    question:
      'How do composite certificates differ from parallel certificate chains in a PQC migration?',
    answer: [
      'Composite certificates combine classical and post-quantum algorithms into one certificate needing upgraded verifiers, while parallel chains run separate hierarchies negotiated for backward compatibility.',
      'RFC 10073 treats a composite signature as a single algorithm so existing certificate protocols need no hybrid awareness, simplifying protocol design.',
      'However, RFC 10073 states that composite certificates provide no application backward compatibility because only upgraded systems recognize their new algorithm identifiers.',
      'By contrast, RFC 9794 and the UK NCSC describe parallel hierarchies running separate traditional and post-quantum chains simultaneously, using protocols like TLS to negotiate certificates.',
    ],
  },
  {
    section: 'system-design-standards',
    id: 'much-more-cpu-ram-ml-dsa-signatures',
    question:
      'How much more CPU and RAM do ML-DSA signatures take on constrained edge routers and embedded controllers?',
    answer: [
      'On constrained embedded controllers, ML-DSA (the NIST post-quantum signature standard) needs much more memory and slower signing than elliptic curve signatures, while verification speed stays closer.',
      'wolfSSL reports that on an ARM Cortex-M4 controller, ML-DSA-44 signs in 60.3 ms and verifies in 21.9 ms, versus 9.4 ms and 16.9 ms for ECDSA P-256.',
      'wolfSSL also reports that default ML-DSA builds require 50 to 121 KB of peak heap (dynamic working memory) for signing and 30 to 82 KB for verification.',
      'wolfSSL mitigates this with low-memory builds that cut peak heap to 5.1 to 8.2 KB for signing and 2.7 KB for verification, roughly doubling signing time.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'upgrade-firmware-code-signing-roots-post-quantum',
    question: 'Why upgrade firmware and code-signing roots to post-quantum cryptography early?',
    answer: [
      'Harvest now, decrypt later does not affect authentication, but in some devices the code that verifies firmware signatures cannot be updated after manufacture.',
      'NIST states that unlike encryption, authentication stays secure while its keys remain secure at verification time, so live signatures cannot be broken retroactively.',
      'However, NIST warns that devices whose signature-verification code cannot be updated after manufacture need quantum-resistant code signatures if they may still run when quantum computers arrive.',
      "Germany's BSI adds that long-lived signature keys require a timely change, and IETF RFC 9708 notes that post-quantum signatures protect software updates deploying future cryptosystems.",
    ],
  },
  {
    section: 'how-to-act',
    id: 'teams-enable-hybrid-tls-key-exchange-at',
    question:
      'Should teams enable hybrid TLS key exchange at the edge now or finish inventory first?',
    answer: [
      'Organizations can enable hybrid TLS 1.3 key exchange (combining classical and post-quantum encryption setup) at public edge endpoints now while running internal cryptographic inventory in parallel.',
      'The UK NCSC advises aiming to move to standardized post-quantum TLS now because protecting data in transit is a high priority and well-studied libraries are available.',
      'AWS runs cryptographic inventory and public-endpoint PQC deployment as simultaneous workstreams, enabling ML-KEM key exchange on load balancers and CloudFront without replacing existing certificates.',
      'Cloudflare reports that earlier post-quantum rollouts saw some middleboxes (network inspection devices) drop connections with a split ClientHello (opening handshake message), making compatibility testing important.',
    ],
  },
  {
    section: 'system-design-standards',
    id: 'organizations-run-hybrid-post-quantum-cryptography-indefinit',
    question:
      'Should organizations run hybrid post-quantum cryptography indefinitely or move to pure post-quantum?',
    answer: [
      'Standards bodies generally treat hybrid mode (combining classical and post-quantum algorithms) as a temporary transition measure rather than a permanent replacement for pure post-quantum cryptography.',
      'The UK NCSC notes that hybrid schemes cost more, run less efficiently, and are harder to implement and maintain, so protocols should allow moving to a PQC-only future.',
      'NIST adds that hybrids can increase security risks and costs through added complexity, though it accommodates hybrid key establishment and dual signatures in FIPS 140 validation.',
      "Agency guidance still differs during transition, as Germany's BSI recommends using post-quantum schemes only in hybrid combination with classical schemes whenever possible.",
    ],
  },
  {
    section: 'why-it-matters',
    id: 'quics-anti-amplification-limit-delay-stall-post',
    question:
      "How does QUIC's anti-amplification limit delay or stall post-quantum certificate handshakes?",
    answer: [
      "Under RFC 9000, QUIC, a UDP-based transport protocol, bars servers from sending more than three times the bytes received before confirming the client's address.",
      'Post-quantum certificate chains are several times larger than classical chains, so they can overflow this initial budget and force extra network round trips.',
      'RFC 9000 warns that if an initial or handshake packet from the server is lost, the handshake can deadlock unless the client sends again on a timeout.',
      'Mitigations include padding client initial packets to raise the server budget, validating addresses with Retry packet tokens, compressing certificates under RFC 8879, or using Merkle Tree Certificates.',
    ],
  },
  {
    section: 'system-design-standards',
    id: 'attacker-silently-downgrade-hybrid-tls-vpn-connection',
    question: 'Can an attacker silently downgrade a hybrid TLS or VPN connection?',
    answer: [
      'No, an attacker cannot silently downgrade a hybrid TLS 1.3 or IPsec VPN handshake when both peers support hybrid mode and authenticate their negotiation.',
      'In TLS 1.3, the handshake signature and Finished message authentication code verify the full negotiation, preventing an on-path attacker from altering chosen key exchange groups.',
      'In IPsec VPNs using IKEv2, the Internet Key Exchange protocol, peers sign the initial negotiation messages and authenticate intermediate key exchanges inside the final authentication step.',
      'However, ETSI notes that backwards-compatible deployments still permitting legacy algorithms can expose downgrade risks unless policies strictly require hybrid protection.',
    ],
  },
  {
    section: 'system-design-standards',
    id: 'you-validate-mixed-certificate-chain-classical-root',
    question: 'How do you validate a mixed certificate chain with a classical root and ML-DSA?',
    answer: [
      "Standard X.509 path validation checks each certificate in a chain using its issuer's public key and signature algorithm, so a mixed chain follows the same procedure.",
      'Under RFC 5280, the validator starts with the trusted root Certificate Authority (CA) key and algorithm, such as RSA or ECDSA, to verify the first certificate.',
      "After each valid certificate, the validator updates its working key and algorithm to that certificate's subject key, switching to ML-DSA (a post-quantum signature scheme) for lower certificates.",
      'RFC 9794 calls this a mixed certificate chain and states that the security properties of mixing classical and post-quantum algorithms require case-by-case analysis.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'bsi-anssi-require-hybrid-post-quantum-cryptography',
    question:
      'Why do BSI and ANSSI require hybrid post-quantum cryptography while NSA CNSA 2.0 favors pure algorithms?',
    answer: [
      'European agencies prioritize hedging against flaws in newer post-quantum algorithms, while NSA prioritizes avoiding extra protocol complexity and implementation bugs.',
      "Germany's BSI explains that quantum-safe methods are less studied for implementation security, so BSI and France's ANSSI prioritize hybrid schemes combining classical and post-quantum methods.",
      'By contrast, NSA trusts its Commercial National Security Algorithm Suite 2.0 (CNSA 2.0) algorithms enough to skip mandatory hybrid products for security.',
      'NSA warns that hybrids add protocol complexity, software interface changes, and a second future migration, which can weaken security because implementation errors cause more failures.',
    ],
  },
  {
    section: 'why-it-matters',
    id: 'firmware-software-signing-keys-need-post-quantum',
    question:
      'Why do firmware and software signing keys need post-quantum protection years before web certificates do?',
    answer: [
      'Firmware and software signing keys are often locked into devices for their entire operational life, whereas web certificates expire and renew frequently.',
      'NSA explains that firmware validation algorithms are hard to update after deployment, so devices may need a quantum-resistant trusted starting key (root of trust) years earlier.',
      'NIST adds that when signature verification code cannot be updated after manufacturing, devices need quantum-resistant code signing if they may still run when quantum computers arrive.',
      'By contrast, the CA/Browser Forum is cutting maximum public web Transport Layer Security (TLS) certificate lifetimes from 398 days to 47 days by March 2029, supporting swift transitions.',
    ],
  },
]
