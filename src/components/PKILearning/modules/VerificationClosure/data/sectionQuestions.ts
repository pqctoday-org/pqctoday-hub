// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'closure-handover',
    id: 'post-migration-cbom-contain-used-sign-off',
    question: 'What does a post-migration CBOM contain, and how is it used for sign-off?',
    answer: [
      'At migration close, an OWASP CycloneDX cryptographic bill of materials (CBOM) can list algorithms, key lengths, parameter sets, keys, protocols, certificates, and certification levels.',
      'Because OWASP notes that a component implementing an algorithm does not prove that implementation is in use, a CBOM alone does not confirm live runtime behavior.',
      'For formal sign-off, CycloneDX Attestations (CDXA) pair machine-readable compliance claims with substantiating evidence, supporting documentation, and records of any non-conformance or mitigations.',
    ],
  },
  {
    section: 'closure-handover',
    id: 'continuous-monitoring-catch-developer-update-re-enables',
    question:
      'How does continuous monitoring catch a developer or update that re-enables legacy cipher suites?',
    answer: [
      'Continuous monitoring catches re-enabled legacy cipher suites by pairing automated cryptographic discovery across networks, endpoints, and build pipelines with ongoing configuration verification and alerting.',
      'CISA, NSA, and NIST advise running cryptographic discovery tools on network protocols, end-user systems, servers, and continuous integration and continuous delivery (CI/CD) development pipelines.',
      'NIST SP 800-137 explains that automated monitoring tools verify technical settings on network endpoints and check that software stays up to date with organizational policy.',
      'Under NIST SP 800-53 Revision 5, automated configuration controls verify baselines and respond to unauthorized changes by alerting designated personnel or restoring approved settings.',
    ],
  },
  {
    section: 'verify-evidence',
    id: 'happens-leaf-certificate-uses-ml-dsa-while',
    question:
      'What happens if a leaf certificate uses ML-DSA while an RSA intermediate certificate remains in the chain?',
    answer: [
      'Mixing a post-quantum Module-Lattice-Based Digital Signature Algorithm (ML-DSA) leaf certificate with a traditional RSA intermediate creates a mixed certificate chain rather than a post-quantum chain.',
      'RFC 9794 defines a post-quantum certificate chain as one where every certificate holds a post-quantum public key and is signed with a post-quantum signature scheme.',
      'During X.509 certificate path validation under RFC 5280, clients must verify the signature on each certificate in the chain using its issuer public key.',
      'Because NIST IR 8547 classifies RSA as vulnerable to quantum computers and plans to deprecate and disallow it, the chain still depends on a quantum-vulnerable algorithm.',
    ],
  },
  {
    section: 'verify-evidence',
    id: 'you-test-full-x-509-certificate-chain',
    question:
      'How do you test a full X.509 certificate chain, including OCSP stapling and CRLs, when cutting over to ML-DSA signatures?',
    answer: [
      'RFC 9881 specifies ML-DSA signatures for X.509 certificates and Certificate Revocation Lists (CRLs), requiring conforming clients to recognize the ML-DSA object identifiers.',
      'OpenSSL verify validates full certificate chains with untrusted intermediates, displays the built chain, and checks valid CRLs for every certificate in the chain.',
      'OpenSSL crl processes revocation lists and verifies the signature on a CRL directly, exiting immediately when signature verification fails.',
      'For Online Certificate Status Protocol (OCSP) stapling, OpenSSL s_client sends a status request and prints any stapled server response, while OpenSSL ocsp queries responders directly.',
    ],
  },
  {
    section: 'verify-evidence',
    id: 'post-upgrade-testing-still-required-cloud-provider',
    question:
      'Why is post-upgrade testing still required when a cloud provider handles TLS termination?',
    answer: [
      'Cloud-managed Transport Layer Security termination still requires testing because policies, fallback settings, and backend connections can silently drop post-quantum protection.',
      'AWS documents that its post-quantum load balancer policies keep classical fallback, so clients without ML-KEM, a post-quantum key exchange, or on TLS 1.2 use classical groups.',
      'Cloudflare explains that its encryption modes manage two separate connections, and selecting Full instead of Full (strict) encrypts traffic to the origin server without verifying its certificate.',
      'UK NCSC states that organizations need to check after enabling post-quantum cipher suites that systems actually use them instead of falling back to traditional cryptography.',
    ],
  },
  {
    section: 'verify-evidence',
    id: 'pci-dss-dora-hipaa-auditors-already-requiring',
    question:
      'Are PCI DSS, DORA, or HIPAA auditors already requiring post-quantum migration test evidence?',
    answer: [
      'No, none of those three frameworks yet require post-quantum migration test evidence, though all three already expect cryptographic risk management or inventories.',
      'The PCI Security Standards Council said in December 2026 that it is not currently planning algorithm changes, while PCI DSS requires cipher inventories, trend monitoring, and response plans.',
      "Europe's Digital Operational Resilience Act requires monitoring cryptographic threats including quantum advances, while the EU roadmap targets critical infrastructure transition by the end of 2030.",
      'For healthcare, the U.S. Department of Health and Human Services encourages adding quantum-vulnerable inventories to existing HIPAA risk analyses rather than mandating post-quantum test evidence today.',
    ],
  },
  {
    section: 'verify-evidence',
    id: 'pci-dss-dora-fedramp-already-define-test',
    question:
      'Do PCI DSS, DORA, and FedRAMP already define test evidence for closing a post-quantum migration?',
    answer: [
      "No, PCI DSS, Europe's Digital Operational Resilience Act, and FedRAMP do not yet specify post-quantum closure test artifacts, relying on general cryptographic risk and module rules.",
      'Under PCI DSS, the PCI Security Standards Council is not currently planning algorithm changes and requires an up-to-date cipher inventory, trend monitoring, and a documented response plan.',
      'DORA requires financial entities to maintain a documented encryption policy and update cryptographic technology when cryptanalysis developments require it, without naming post-quantum closure tests.',
      "FedRAMP's 2026 rules require documenting whether cryptographic modules hold active NIST Cryptographic Module Validation Program validations and exclude newly added unvalidated algorithms from validated update streams.",
    ],
  },
  {
    section: 'verify-evidence',
    id: 'downgrade-resistance-matter-verifying-hybrid-post-quantum',
    question:
      'Why does downgrade resistance matter when verifying that a hybrid post-quantum deployment protects traffic?',
    answer: [
      'Downgrade resistance matters because hybrid deployments still allow classical fallback for older peers, so without it an attacker can quietly force quantum-vulnerable encryption.',
      'IETF RFC 9794 explains that a hybrid scheme combining classical and post-quantum algorithms cannot provide both interoperability and hybrid confidentiality unless the protocol adds downgrade protection.',
      'RFC 8446, the original Transport Layer Security 1.3 specification, defines downgrade protection so peers negotiate matching parameters despite attackers, with the Finished message authentication code preventing downgrades.',
      'Because IETF RFC 9954 allows hybrid-aware peers to fall back with older systems, UK NCSC states operators need to check that live traffic avoids traditional fallback.',
    ],
  },
  {
    section: 'verify-evidence',
    id: 'internal-scanner-testing-enough-accredited-third-party',
    question:
      'When is internal scanner testing enough, and when is an accredited third-party lab required to verify closure?',
    answer: [
      'Internal testing tools suffice for operational checks that live systems negotiate post-quantum cryptography, whereas formal cryptographic validations and regulated certifications require accredited third-party labs or assessors.',
      'UK NCSC notes that analysis tools help organizations confirm systems actually use post-quantum cipher suites instead of falling back to traditional cryptography.',
      'NIST states that its free demonstration server supports self-testing, while official algorithm certificates and FIPS 140-3 module validations require independent laboratories accredited under its laboratory program.',
      "For federal cloud certification, FedRAMP's 2026 rules require an accredited independent assessor to verify that implemented measures match what the provider documented.",
    ],
  },
  {
    section: 'verify-evidence',
    id: 'negative-testing-catch-silent-fallback-rsa-post',
    question:
      'How does negative testing catch silent fallback to RSA when post-quantum cryptography fails?',
    answer: [
      'Negative testing sends a Transport Layer Security (TLS) handshake restricted to classical algorithms and verifies that the server rejects it instead of falling back.',
      'The UK National Cyber Security Centre notes that misconfigured cryptography can weaken security without breaking service, so tests are needed to confirm systems avoid classical fallback.',
      'OpenSSL documents client options including -groups for key exchange groups, -sigalgs for signature algorithms, and -cipher for TLS 1.2 cipher suites such as RSA.',
      "Under RFC 9846, when the client's offered supported groups have no overlap with the server's groups, the server must abort with a handshake_failure or insufficient_security alert.",
    ],
  },
  {
    section: 'verify-evidence',
    id: 'gives-better-proof-rsa-gone-code-cbom',
    question:
      'Which gives better proof that RSA is gone: code and CBOM scanning or live network traffic?',
    answer: [
      'Neither method alone proves RSA, a classical public-key algorithm, is gone, because NIST combines active and passive discovery across codebases, systems, and network traffic.',
      'A Cryptography Bill of Materials (CBOM), a structured inventory of cryptographic assets, catalogs algorithms, keys, and certificates and how they relate to software components.',
      'Static source-code scanning misses third-party applications without available source code, which NIST notes requires scanning compiled binaries as well.',
      'Network discovery uses real-time traffic inspection and historical packet captures to observe protocols in transit, which complements code and file scans.',
    ],
  },
  {
    section: 'verify-evidence',
    id: 'auditors-require-live-network-telemetry-handshake-logs',
    question:
      'Why do auditors require live network telemetry and handshake logs instead of TLS config files?',
    answer: [
      'Configuration files show intended settings rather than live behavior, and the UK National Cyber Security Centre notes that misconfigured cryptography can weaken security without breaking service.',
      'Under RFC 9954, a hybrid post-quantum server that permits downgrade still negotiates a classical key exchange whenever a client lacks hybrid support.',
      'NIST SP 800-53A defines assessment testing as exercising mechanisms under specified conditions to compare their actual state against expected behavior, beyond reviewing documents.',
      'Amazon Web Services documents that connection logs record the Transport Layer Security (TLS) version and negotiated key exchange for actual load balancer requests.',
    ],
  },
  {
    section: 'verify-evidence',
    id: 'migration-closure-rely-synthetic-end-end-test',
    question:
      'Should migration closure rely on synthetic end-to-end test suites or continuous production telemetry, and where does each fall short?',
    answer: [
      'Proving migration closure combines active end-to-end testing with continuous production telemetry because each method covers gaps left by the other.',
      'The UK NCSC advises active tests to confirm systems use post-quantum suites instead of falling back, yet Cloudflare notes that heterogeneous real-world clients reveal issues limited tests miss.',
      'The UK NCSC also recommends production metrics quantifying which clients use post-quantum cryptography to judge when traditional algorithms can be turned off, matching NIST continuous monitoring guidance.',
      'However, NIST SP 1800-37 notes that TLS 1.3 forward secrecy may interfere with passive decryption, limiting what passive production monitoring can see inside encrypted traffic.',
    ],
  },
  {
    section: 'verify-evidence',
    id: 'browser-padlock-icon-tls-1-3-mean',
    question:
      'Does a browser padlock icon and TLS 1.3 mean a website finished its post-quantum migration?',
    answer: [
      'No, a browser padlock icon and TLS 1.3 (the web encryption protocol) do not prove that a website finished its post-quantum migration.',
      "Google Chrome's team explains that the lock icon only indicates an HTTPS network channel that third parties cannot tamper with or eavesdrop on.",
      'RFC 9954 notes that traditional key exchange algorithms include elliptic curve methods such as X25519 and secp256r1, which TLS 1.3 still supports.',
      'RFC 9846 and Cloudflare also show that TLS 1.3 websites can still authenticate with classical digital signature algorithms such as RSA and ECDSA.',
    ],
  },
  {
    section: 'verify-evidence',
    id: 'active-tls-scanning-passive-sniffing-endpoint-cbom',
    question:
      'Active TLS scanning, passive sniffing, or endpoint CBOM agents: which proves classical cryptography is gone?',
    answer: [
      'No single tool gives full proof, so NIST SP 1800-38B combines active network scanning, passive traffic capture, and endpoint host monitoring for complete cryptographic discovery.',
      'Active Transport Layer Security (TLS) scanners connect to endpoints to test supported key exchanges and application protocols, yet network assessments miss application code and stored keys.',
      'Passive network sniffing mirrors live switch traffic to observe real connections, but TLS 1.3 encrypts later handshake messages and protects server certificates from passive observers.',
      'Endpoint Cryptography Bill of Materials (CBOM) sensors scan local binaries, configurations, and key stores, though encrypted private keys can reduce accuracy and unchanged configurations can miss live changes.',
    ],
  },
  {
    section: 'decommission',
    id: 'practical-difference-deprecating-rsa-ecdsa-disallowing-them',
    question:
      'What is the practical difference between deprecating RSA and ECDSA and disallowing them?',
    answer: [
      'Under NIST IR 8547, deprecating RSA and ECDSA means they may still be used with some security risk, while disallowing them ends permitted use.',
      'During deprecation, the data owner must examine the security risk and decide whether to continue using the deprecated algorithm or key length.',
      'NIST IR 8547 deprecates RSA and ECDSA with at least 112 bits of classical security strength after 2030 and disallows them after 2035.',
      'Once an algorithm is disallowed for new protection, NIST defines legacy use as processing already protected data, such as decrypting data or verifying signatures.',
    ],
  },
  {
    section: 'decommission',
    id: 'organizations-find-remove-hardcoded-rsa-keys-vendor',
    question:
      'How can organizations find and remove hardcoded RSA keys in vendor SDKs, mobile apps, and partner integrations?',
    answer: [
      'Finding and removing embedded RSA keys requires combining code, binary, and network scanning with dependency inventories, vendor coordination, and mobile key rotation.',
      'NIST SP 1800-38B describes scanning source code, third-party binaries lacking source code, running hosts, and network traffic, then tracking dependencies in a cryptographic bill of materials.',
      "CISA, NSA, and Australia's cyber agency advise early structured vendor engagement using vendor-neutral questions to verify cryptographic transparency and transition readiness across third-party products.",
      'Google advises Android app developers to drop certificate pinning, which hardcodes trusted keys, rely on platform defaults, and use managed key rotation without breaking existing installs.',
    ],
  },
  {
    section: 'decommission',
    id: 'post-quantum-migration-finished-once-hybrid-x25519mlkem768',
    question:
      'Is a post-quantum migration finished once hybrid X25519MLKEM768 is enabled on the CDN and load balancers?',
    answer: [
      'No, enabling hybrid X25519MLKEM768 at a content delivery network or load balancer only covers edge key exchange and leaves major migration work unfinished.',
      'Cloudflare documents that key agreement and certificate digital signatures are separate Transport Layer Security migrations, and origin links still depend on origin servers supporting post-quantum cryptography.',
      'Cloudflare also documents that preventing downgrades requires limiting origins to TLS 1.3 hybrid groups and rejecting classical certificates, while application-level token signatures remain separate.',
      'NIST IR 8547 also covers signatures on email and documents, and NIST will disallow quantum-vulnerable public-key cryptography under its standards after 2035.',
    ],
  },
  {
    section: 'decommission',
    id: 'testing-signing-off-hybrid-x25519-ml-kem',
    question:
      'How does testing and signing off a hybrid X25519+ML-KEM deployment differ from closing out a pure post-quantum migration?',
    answer: [
      'Hybrid sign-off confirms classical X25519 and post-quantum ML-KEM negotiate together without downgrade, while pure post-quantum closure requires removing classical public-key algorithms completely.',
      'IETF RFC 10024 defines X25519MLKEM768 as combining ML-KEM with classical X25519 in Transport Layer Security 1.3 to protect against classical and quantum attackers while keeping compatibility.',
      'Cloudflare documents checking negotiated groups in request logs, verifying split handshake packets across middleboxes, and locking origins to TLS 1.3 hybrid groups to stop classical fallback.',
      'By contrast, NIST IR 8547 treats hybrids as temporary steps toward a second transition using only post-quantum tools, ending with classical public-key algorithms disallowed after 2035.',
    ],
  },
  {
    section: 'decommission',
    id: 'teams-prove-old-rsa-private-keys-wiped',
    question:
      'How can teams prove old RSA private keys are wiped from HSMs, backups, and disaster recovery sites?',
    answer: [
      'Proving old RSA private keys are wiped starts with NIST SP 800-57, which requires destroying every copy so no physical or electronic trace can be recovered.',
      'NIST SP 800-88 verifies sanitization, meaning permanent erasure, by checking tool completion status and errors, then documenting each sanitized medium with a certificate of sanitization.',
      'Amazon Web Services states that AWS KMS logs scheduled and completed deletions in CloudTrail, yet deleting a key does not erase key material from AWS CloudHSM cluster backups.',
      'Amazon Web Services directs operators to check the key creation date and delete every hardware security module (HSM) cluster backup that might still hold that key.',
    ],
  },
  {
    section: 'decommission',
    id: 'verify-re-encryption-cold-backups-hsm-archives',
    question:
      'Why verify re-encryption of cold backups and HSM archives before destroying old classical keys?',
    answer: [
      'Destroying a decryption key is permanent, so any cold backup or archive that was not properly re-encrypted under a new key becomes permanently unreadable.',
      'NIST SP 800-57 advises keeping archived decryption keys, including master and key-wrapping keys that encrypt other keys, until the unencrypted data is no longer needed.',
      'Amazon Web Services states that once a key is deleted, data encrypted under it can no longer be decrypted and becomes unrecoverable.',
      'NIST SP 800-53 notes that decrypting a random sample of backup files from alternate storage and comparing them to primary data verifies backup reliability and integrity.',
    ],
  },
  {
    section: 'decommission',
    id: 'teams-retire-legacy-rsa-root-intermediate-cas',
    question:
      'How do teams retire legacy RSA Root and Intermediate CAs without breaking old signed documents?',
    answer: [
      'NIST SP 800-57 states that retired private signing keys must be destroyed once unneeded, while public verification keys remain usable for signatures made before retirement.',
      'NIST SP 800-57 adds that when a verification key is revoked for administrative reasons rather than compromise, verifiers can still honor signatures created before the revocation date.',
      'RFC 5280 provides the invalidityDate extension on certificate revocation lists (CRLs), which records when a key was known or suspected compromised or its certificate otherwise became invalid.',
      'RFC 4998 explains that proving archived signed documents existed before certificates became invalid or algorithms weakened relies on cryptographic timestamps that are periodically renewed.',
    ],
  },
  {
    section: 'decommission',
    id: 'under-nist-ir-8547-must-shut-off',
    question: 'Under NIST IR 8547, what must be shut off by 2030 versus what can stay until 2035?',
    answer: [
      'Under NIST IR 8547, 112-bit symmetric algorithms are disallowed in 2030 and the SHA-1 hash function after 2030, while quantum-vulnerable public-key algorithms may stay until 2035.',
      'RSA, ECDSA, and EdDSA digital signatures and classical key-establishment schemes at 112-bit security or higher are deprecated after 2030 and disallowed after 2035.',
      'However, federal high value assets and high impact systems must adopt post-quantum key establishment by December 31, 2030, and digital signatures by December 31, 2031.',
      'NIST does not expect to replace approved symmetric algorithms with at least 128 bits of classical security, such as AES and SHA-256, during this migration.',
    ],
  },
  {
    section: 'decommission',
    id: 'old-git-commits-signed-containers-archived-pdfs',
    question:
      'Why do old Git commits, signed containers, and archived PDFs fail verification after disabling SHA-256-with-RSA in a trust store?',
    answer: [
      'Globally disabling a signature algorithm in a system cryptographic policy causes applications that follow it to reject both new signatures and verification of older historical artifacts.',
      'Red Hat documents that applications following a system-wide cryptographic policy deny restricted algorithms for creating and verifying signatures unless an explicit exception allows existing signatures.',
      'NIST IR 8547 addresses this through legacy use, a status that permits an older algorithm only to process already protected data such as verifying existing digital signatures.',
      'For long-term archives, RFC 4998 explains that cryptographic timestamps prove signed data existed before algorithms weakened, and renewing timestamps with newer mechanisms preserves verification over time.',
    ],
  },
  {
    section: 'decommission',
    id: 'practical-difference-banning-rsa-written-policy-disabling',
    question:
      'What is the practical difference between banning RSA in a written policy and disabling it in OS crypto policies?',
    answer: [
      'A written security policy banning RSA, a classical public-key algorithm, relies on people to comply, whereas operating system crypto policies technically block RSA at runtime.',
      'NIST defines a security policy as organizational rules and practices, while technical controls are safeguards executed directly by software, hardware, or firmware inside the information system.',
      'Red Hat notes that leaving administrators to disable legacy cryptographic features manually in individual applications is not very effective in practice.',
      'By contrast, Red Hat states that system-wide crypto policies govern core libraries like OpenSSL and GnuTLS, closing connections that attempt to negotiate forbidden algorithms automatically.',
    ],
  },
  {
    section: 'decommission',
    id: 'eu-pqc-roadmap-uk-ncsc-timelines-compare',
    question:
      'How do the EU PQC roadmap and UK NCSC timelines compare on when banks must prove legacy crypto is gone?',
    answer: [
      'Both roadmaps target 2035 for completion, yet neither European Union nor United Kingdom banking regulators currently set a binding deadline to prove legacy cryptography is gone.',
      'The European Union Post-Quantum Cryptography Roadmap recommends plans and pilots by 31 December 2026, high-risk transitions by 31 December 2030, and medium-risk completion by 31 December 2035.',
      'By comparison, the United Kingdom National Cyber Security Centre sets indicative targets of 2028 for discovery and planning, 2031 for highest-priority migrations, and 2035 for full migration.',
      'European Union Digital Operational Resilience Act (DORA) rules require flexible encryption policies covering quantum threats, while joint United Kingdom financial regulator quantum practices are not formal expectations.',
    ],
  },
  {
    section: 'decommission',
    id: 'switching-off-rsa-ecdhe-protect-previously-captured',
    question:
      'Does switching off RSA and ECDHE protect previously captured traffic and old backups?',
    answer: [
      'No, switching off RSA and Elliptic Curve Diffie-Hellman Ephemeral (ECDHE), classical public-key algorithms, protects only new connections and cannot safeguard previously captured network traffic or old backups.',
      'NIST IR 8547 warns that encrypted data faces harvest now, decrypt later attacks, where adversaries record encrypted traffic today to decrypt it once quantum computers mature.',
      'Google Cloud documents that rotating a key does not re-encrypt already encrypted data, so stored backups need re-encryption under new keys before disabling or destroying prior key versions.',
    ],
  },
  {
    section: 'decommission',
    id: 'teams-log-classical-cipher-suites-without-blocking',
    question:
      'How can teams log classical cipher suites without blocking traffic in staging and production before cutover?',
    answer: [
      'Operators can record negotiated TLS cipher suites and key exchange groups in proxy and load balancer logs without blocking client traffic.',
      'NGINX documents embedded variables including $ssl_cipher for the negotiated cipher, $ssl_ciphers for client offers, and $ssl_curve for the negotiated key exchange curve.',
      'AWS documents enabling Application Load Balancer connection logs to record each client IP address along with the negotiated TLS protocol version, cipher, and key exchange.',
      'Cloudflare documents logging ClientTLSKeyExchangeGroup on HTTP requests, recording the negotiated key exchange group such as X25519MLKEM768, or NONE for RSA key exchange or no TLS.',
    ],
  },
  {
    section: 'decommission',
    id: 'java-go-microservices-throw-handshake-failure-illegal',
    question:
      'Why do Java and Go microservices throw handshake_failure or illegal_parameter errors after removing X25519 fallback?',
    answer: [
      'Removing X25519 fallback breaks TLS handshakes when peers share no supported key exchange group or fail a HelloRetryRequest, a server message requesting a retried group.',
      'Under RFC 9846, servers must abort with handshake_failure when supported groups do not overlap, and clients must abort with illegal_parameter on invalid HelloRetryRequest retries.',
      'Go documents that hybrid post-quantum X25519MLKEM768 became default only in Go 1.24 and is disabled by explicit CurvePreferences or GODEBUG=tlsmlkem=0, leaving older or overridden peers incompatible.',
      'Oracle documents restricting JDK 25 groups with jdk.tls.namedGroups and tracing failing handshakes by setting javax.net.debug to ssl and handshake to print each handshake message.',
    ],
  },
  {
    section: 'decommission',
    id: 'openssl-boringssl-nginx-versions-enforce-ml-kem',
    question: 'Which OpenSSL, BoringSSL, and nginx versions enforce ML-KEM-only TLS?',
    answer: [
      'OpenSSL 3.5 adds pure ML-KEM, a post-quantum key encapsulation mechanism, for Transport Layer Security (TLS) 1.3 via MLKEM512, MLKEM768, and MLKEM1024 from FIPS 203.',
      'OpenSSL documents setting MinProtocol to TLSv1.3 and listing only chosen group names with SSL_CTX_set1_groups_list or Groups to restrict key exchange.',
      "Google's BoringSSL ships directly inside programs without stable releases and supports pure ML-KEM-1024 via SSL_GROUP_MLKEM1024 and SSL_CTX_set1_group_ids.",
      'NGINX supports TLS 1.3 via ssl_protocols from version 1.13.0 and passes OpenSSL 3.5 group lists directly through ssl_ecdh_curve.',
    ],
  },
  {
    section: 'decommission',
    id: 'vendor-post-quantum-updates-automatically-turn-off',
    question: 'Do vendor post-quantum updates automatically turn off RSA and ECC?',
    answer: [
      'No, vendor post-quantum updates usually keep classical RSA and elliptic curve cryptography (ECC), older public-key encryption methods, enabled by default so older endpoints can still connect.',
      'Amazon Web Services documents that its post-quantum load balancer policies keep classical key exchange for compatibility, and Transport Layer Security (TLS) 1.2 clients still use classical groups.',
      'OpenSSL 3.5 likewise places hybrid X25519MLKEM768 first in its default list alongside classical groups, while administrators can remove unwanted groups using a minus prefix.',
      'Amazon Web Services also documents checking connection logs such as the tls_keyexchange field to verify whether live handshakes negotiate post-quantum or classical key exchange.',
    ],
  },
  {
    section: 'decommission',
    id: 'retire-classical-algorithms-before-quantum-computers-break',
    question: 'Why retire classical algorithms before quantum computers can break RSA?',
    answer: [
      'No, retiring classical algorithms early addresses active data collection, downgrade risks, long upgrade timelines, and binding federal deadlines rather than security theater.',
      'NIST explains that attackers can collect encrypted data today and decrypt it later once quantum technology matures, putting long-lived sensitive information at risk now.',
      'Cloudflare explains that in IPsec, an on-path attacker can downgrade a connection back to classical algorithms so that a quantum computer can attack it.',
      'NIST also notes that moving from a standard to full integration can take 10 to 20 years, and it disallows quantum-vulnerable public-key algorithms after 2035.',
    ],
  },
  {
    section: 'verify-coverage',
    id: 'passing-edge-pqc-tls-scans-prove-internal',
    question: 'Do passing edge PQC TLS scans prove internal traffic is migrated?',
    answer: [
      'No, passing public edge scans for post-quantum Transport Layer Security (TLS) does not prove that internal east-west traffic between backend services has left classical cryptography.',
      'Amazon Web Services documents that load balancers terminate front-end TLS connections and decrypt client requests before forwarding traffic to backend targets over separate links.',
      'Cloudflare similarly documents that edge post-quantum status covers only client-to-edge TLS, while origin and internal service-to-service connections are separate and can still use classical groups.',
      'To verify internal links directly, NGINX documents logging the negotiated key exchange with the $ssl_curve variable, and Amazon Web Services documents checking the tls_keyexchange connection log field.',
    ],
  },
  {
    section: 'verify-evidence',
    id: 'acvp-test-vectors-verify-fips-203-fips',
    question:
      'How do ACVP test vectors verify FIPS 203 and FIPS 204 implementations, and what are their limits?',
    answer: [
      'Automated Cryptographic Validation Protocol (ACVP) test vectors check mathematical conformance to Federal Information Processing Standards (FIPS) 203 and 204 by comparing outputs against known answers.',
      'NIST ACVP tests check key generation from fixed seeds and invalid ciphertext rejection for Module-Lattice-Based Key-Encapsulation Mechanism (ML-KEM) under FIPS 203.',
      'For Module-Lattice-Based Digital Signature Algorithm (ML-DSA) under FIPS 204, NIST ACVP compares results with known signatures and includes tests that force long rejection loops.',
      'However, NIST states that ACVP testing is completely black-box without reviewing implementation code, and validation gives no assurance that a product uses a module correctly.',
    ],
  },
  {
    section: 'verify-evidence',
    id: 'you-verify-hsms-ml-dsa-firmware-has',
    question: "How can you verify that an HSM's ML-DSA firmware has active FIPS 140-3 validation?",
    answer: [
      "To verify a hardware security module (HSM) under Federal Information Processing Standard (FIPS) 140-3, NIST advises requesting the vendor's validation certificate number first.",
      'Next, search the NIST Cryptographic Module Validation Program (CMVP) Validated Modules database using Basic search, which checks only the active validation list.',
      'NIST notes that Modules In Process entries are still under review, and historical or revoked certificates are listed separately from the default active list.',
      'Finally, NIST states each entry lists the validated version, and buyers should read the Security Policy to confirm approved Module-Lattice-Based Digital Signature Algorithm (ML-DSA) features.',
    ],
  },
  {
    section: 'verify-evidence',
    id: 'nist-acvp-fips-140-3-testing-verify',
    question: 'How do NIST ACVP and FIPS 140-3 testing verify ML-KEM and ML-DSA library builds?',
    answer: [
      'NIST verifies mathematical correctness first through Automated Cryptographic Validation Protocol (ACVP) algorithm tests, followed by independent laboratory testing of the full FIPS 140-3 module.',
      "In ACVP testing, NIST's server generates test inputs for declared key-encapsulation (ML-KEM) and digital signature (ML-DSA) capabilities, then checks the outputs returned by the library.",
      'NIST states that approved algorithms must complete Cryptographic Algorithm Validation Program (CAVP) validation on the production server through an accredited laboratory before module submission.',
      'Accredited laboratories then test the complete module against Federal Information Processing Standard (FIPS) 140-3 requirements, including interfaces, software security, operating environment, key management, and self-tests.',
    ],
  },
]
