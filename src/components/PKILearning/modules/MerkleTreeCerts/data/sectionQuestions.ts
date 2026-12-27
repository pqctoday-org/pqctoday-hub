// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'adoption-tension',
    id: 'chrome-root-program',
    question:
      'Is the Chrome Quantum-Resistant Root Program replacing the regular Chrome Root Store?',
    answer: [
      'The Chrome Quantum-resistant Root Program will run alongside the existing Chrome Root Program during the transition rather than replacing it immediately.',
      'Admission into the regular Chrome Root Store neither guarantees nor is required for entry into the Chrome Quantum-resistant Root Store.',
      'Google says it remains committed to current CA partners in the classical Chrome Root Store, including root rotations for classical hierarchies.',
      "Chromium's roadmap notes that removing all classical options is only viable once the entire web supports post-quantum authentication.",
    ],
  },
  {
    section: 'adoption-tension',
    id: 'operator-migration-steps',
    question:
      'Do small website owners on standard hosting plans need to take action to switch to Merkle Tree Certificates?',
    answer: [
      "Site owners using Let's Encrypt do not need to change anything today because existing Let's Encrypt certificates continue to issue and renew normally.",
      "Let's Encrypt says most subscribers never need to pick a certificate profile manually because it automatically selects the best compliant profile.",
      'Cloudflare plans to support both classical certificates and Merkle Tree Certificates so it can default to the most secure method available.',
      "Let's Encrypt advises site operators who run their own ACME (Automatic Certificate Management Environment) client to upgrade to the latest version.",
    ],
  },
  {
    section: 'adoption-tension',
    id: 'acme-client-support',
    question:
      'Do Merkle Tree Certificates require automated ACME renewals, and do existing clients like Certbot work out of the box?',
    answer: [
      "Chrome's policy requires MTC CAs to support issuing and retrieving subscriber certificates through an ACME-based service and to support ACME Renewal Information (a protocol for early renewal signals).",
      "Standard unpatched clients like Certbot and lego can already request standalone MTCs from DigiCert's test server, though Certbot cannot yet fetch landmark-relative certificates.",
      'The IETF draft says MTC-capable ACME clients should send the application/pem-certificate-chain-with-properties Accept header and can follow an acme-optional-alternate URL for the landmark-relative certificate, which typically returns HTTP 202 initially until it is ready.',
      "For testing, Let's Encrypt offers a staging-only mtcshortlived profile that issues 6-day Merkle Tree Certificates exclusively for ML-DSA public keys.",
    ],
  },
  {
    section: 'adoption-tension',
    id: 'server-deployment-changes',
    question:
      'Do web servers need to run both a Merkle Tree Certificate and a regular X.509 certificate for older clients?',
    answer: [
      'MTC-capable servers need to keep a classic fallback certificate alongside an MTC for older clients that lack trust anchor negotiation, while stock OpenSSL-based servers cannot present MTCs yet.',
      'The TLS Trust Anchor Identifiers draft recommends configuring negotiated and fallback certificates separately so servers can send a fallback when no path matches.',
      'Servers can load multiple paths from one PEM credential list file and bind one key to classic, standalone MTC, and landmark MTC certificates.',
      'The IETF draft states that servers should prefer a landmark-relative MTC when both types are usable, and Cloudflare notes that servers should retain a standalone MTC fallback for newly installed, offline, or out-of-date clients.',
    ],
  },
  {
    section: 'adoption-tension',
    id: 'staging-and-testing',
    question: 'How can a team test Merkle Tree Certificates in staging before production rollout?',
    answer: [
      'Teams can test standalone and landmark-relative MTCs in Chrome Canary 152 or higher by enabling the #verify-mtcs, #tls-trust-anchor-ids, and #test-root-store flags in chrome://flags.',
      "For test certificates, Let's Encrypt provides a staging-only mtcshortlived profile for ML-DSA keys, and DigiCert runs an experimental ACME server at acme.mtc.digicert.dev.",
      'Browsers with experimental flags only request an MTC when the server supports MTC and trust-anchor negotiation extensions and the client holds matching log metadata.',
    ],
  },
  {
    section: 'adoption-tension',
    id: 'server-software-support',
    question:
      'Do OpenSSL, BoringSSL, NGINX, and Apache support serving Merkle Tree Certificates yet?',
    answer: [
      'Stock OpenSSL and standard web servers cannot present or verify Merkle Tree Certificates yet, so DigiCert Labs advises keeping a classic certificate as the default.',
      'Current OpenSSL can parse MTC fields without verifying them, while OpenSSL pull request #33014 adds draft MTC and Trust Anchor Identifier support on a feature branch.',
      'BoringSSL implements standalone MTC verification in its X509_STORE_CTX API when callers set the X509_V_FLAG_USE_MTC_DRAFT_PLANTS_05 flag; this checks certificates and does not serve them.',
      'Support for serving Merkle Tree Certificates in NGINX, Apache httpd, and HAProxy currently exists only as proof-of-concept patches.',
    ],
  },
  {
    section: 'adoption-tension',
    id: 'enterprise-appliances-support',
    question:
      'Will F5 appliances, hardware load balancers, and enterprise firewalls support Merkle Tree Certificates?',
    answer: [
      'F5 commits that every F5 data path across hardware, software, cloud, and edge will be post-quantum by the end of 2027, including MTC and ML-DSA support.',
      'However, F5 Labs explains that MTCs break the on-premises TLS inspection model because a firewall cannot dynamically generate a valid Merkle inclusion proof on the fly without running its own authenticated tree-logging engine.',
      'F5 Labs says automated private CAs issuing standard self-contained X.509 certificates remain the only practical operational choice for internal service-to-service traffic.',
    ],
  },
  {
    section: 'adoption-tension',
    id: 'tls-inspection-proxies',
    question:
      'What happens when a corporate TLS inspection firewall encounters websites using Merkle Tree Certificates?',
    answer: [
      'Under the IETF draft, servers should not send a landmark-relative MTC unless the client signals that it trusts the corresponding landmark subtree, and parties should use the TLS trust_anchors extension to determine whether a standalone MTC is acceptable.',
      "When no certificate matches the client's trust_anchors or certificate_authorities extensions, the server may send a fallback certificate or return a handshake_failure alert.",
      'F5 Labs notes that on-premises firewalls cannot dynamically generate valid Merkle inclusion proofs without running their own authenticated tree-logging engine.',
    ],
  },
  {
    section: 'adoption-tension',
    id: 'mtc-pricing',
    question:
      'Will Merkle Tree Certificates cost more than standard certificates, or will free options be available?',
    answer: [
      "Free Merkle Tree Certificates will be available from Cloudflare, and Let's Encrypt has committed to offering free, automated post-quantum certificates.",
      "Let's Encrypt confirms its post-quantum certificates will remain free, automated, and open to anyone running an ACME client.",
      'Cloudflare states it will offer standard MTC issuance at no cost and plans to issue its first free MTCs in early 2027.',
    ],
  },
  {
    section: 'adoption-tension',
    id: 'ca-operating-costs',
    question:
      'Does running public Merkle trees and mirroring cosigners make operating a Certificate Authority much more expensive?',
    answer: [
      "The IETF draft expects MTC issuance log costs to scale with a CA's own issuance because there are no public submission APIs for outside entries.",
      'A Merkle Tree CA only signs each tree checkpoint instead of every certificate, which lowers signature rates and can allow more economical key storage.',
      'Mirroring cosigners perform a role similar to Certificate Transparency logs while benefiting from smaller entries, fewer signatures, improved protocols, and partial log serving.',
      "However, Chrome's policy requires every mirror endpoint to keep at least a 99.9% request success rate over any 72-hour period.",
    ],
  },
  {
    section: 'adoption-tension',
    id: 'pki-centralization-governance',
    question:
      "Does Chrome's Quantum-resistant Root Program centralize Web PKI control or squeeze out smaller CAs?",
    answer: [
      "Google retains sole discretion over admission and removal in Chrome's Quantum-resistant Root Store, and initial applications are limited to established CT log operators.",
      "Chrome's policy also requires each MTC log endpoint to maintain at least a 99.9% request success rate over any 72-hour window.",
      'To prevent single points of failure, Chrome requires every participating operator to be completely distinct; a future policy update is also expected to establish requirements and open applications for additional MTC CA operators.',
      "Meanwhile, the IETF PLANTS Working Group is standardizing interoperable MTC mechanisms, and issuance log costs are expected to scale with each CA's own volume.",
    ],
  },
  {
    section: 'adoption-tension',
    id: 'chrome-rollout-details',
    question:
      'Which version of Chrome supports Merkle Tree Certificates right now, and is it enabled by default?',
    answer: [
      "Merkle Tree Certificates are not enabled by default yet; Chrome's testing root store works only in Chrome Canary 152 and higher behind experimental flags.",
      'Testers enable it by opening chrome://flags, turning on both the verify-mtcs and test-root-store flags, and relaunching Chrome Canary.',
    ],
  },
  {
    section: 'adoption-tension',
    id: 'offline-constrained-devices',
    question:
      'How do Merkle Tree Certificates work on air-gapped networks or embedded devices that cannot fetch landmark updates?',
    answer: [
      'Devices that cannot update landmarks need to handle standalone Merkle Tree Certificates on every connection instead of compact landmark-relative certificates.',
      "If a client's landmark data grows too stale, the IETF draft says it should stop advertising landmarks and advertise only the CA identifier.",
      'A device returning from a long offline period accumulates a landmark deficit and has to fetch those missing landmarks before validating certificates issued while offline.',
      'Constrained devices can also receive landmark updates through an out-of-band channel and check them against previously trusted landmark state.',
    ],
  },
  {
    section: 'adoption-tension',
    id: 'enterprise-private-pki',
    question:
      'Are Merkle Tree Certificates useful for internal enterprise PKI and service-to-service mTLS?',
    answer: [
      'MTCs can be used in private PKIs, including mutual TLS, because TLS certificate selection supports both server and client authentication (via ClientHello and CertificateRequest messages), and private PKIs can omit external cosignatures.',
      'A private PKI that does not need public certificate transparency can use a single CA signature over each landmark.',
      'However, pre-distributing landmarks has to happen faster than leaf certificate lifetimes, whereas pre-distributing intermediate certificates only needs to outpace intermediate lifetimes.',
    ],
  },
  {
    section: 'adoption-tension',
    id: 'hndl-vs-authentication',
    question:
      'Do website operators need to deploy Merkle Tree Certificates now to stop harvest-now, decrypt-later attacks?',
    answer: [
      'No, harvest-now, decrypt-later attacks target key exchange rather than certificates because a quantum computer has to forge authentication signatures in real time.',
      "Let's Encrypt calls post-quantum encryption the more urgent issue because any TLS connection without post-quantum key exchange can be recorded for later decryption.",
      'Mozilla says enabling X25519MLKEM768 (a hybrid post-quantum key exchange) is critical for protecting users against harvest-now, decrypt-later attacks.',
    ],
  },
  {
    section: 'cert-bloat',
    id: 'pq-auth-motivation',
    question:
      'If TLS 1.3 already uses post-quantum key exchange like ML-KEM, why does the web need post-quantum certificates now?',
    answer: [
      'Authentication is less urgent than key exchange because there is no store-now-decrypt-later attack on signatures, yet a future quantum computer could still impersonate servers.',
      "Let's Encrypt and the UK National Cyber Security Centre note that migrating PKI technology takes years, so post-quantum authentication work cannot wait until quantum computers arrive.",
      'Chromium and the UK NCSC note that authentication is not quantum-safe until classical CAs and certificates are retired, because a compromised classical CA could forge certificates.',
    ],
  },
  {
    section: 'cert-bloat',
    id: 'mobile-handshake-impact',
    question:
      'How much do full post-quantum certificate chains slow down handshakes on mobile networks compared with MTCs?',
    answer: [
      'In LTE QUIC tests, a three-certificate ML-DSA-44 chain overflowed the initial flight and took two round trips, reaching 126 ms versus 65 ms for ECDSA.',
      'On that LTE network, each lost first-flight packet added about 200 ms, and tail latency grew as handshakes carried more packets.',
      'In the same LTE tests, a landmark-relative Merkle Tree Certificate cut the mean handshake time from 159.6 ms to 82.6 ms and restored the ECDSA latency distribution.',
    ],
  },
  {
    section: 'cert-types',
    id: 'short-lived-certificates',
    question: 'How do Merkle Tree Certificates help with shorter certificate lifetimes?',
    answer: [
      'Merkle Tree Certificates reduce the signing rate a Certificate Authority needs for frequent renewals because it signs each log checkpoint rather than every certificate.',
      'CA/Browser Forum rules cap public TLS certificate validity at 200 days in March 2026, 100 days in March 2027, and 47 days in March 2029.',
      'Explicitly revoking old entries lets a long-lived log serve only recent entries, so its size scales with the retention window rather than total log lifetime.',
    ],
  },
  {
    section: 'cert-types',
    id: 'tls-cert-negotiation',
    question:
      'How does a server know which Merkle Tree Certificate or landmark a browser supports?',
    answer: [
      'A browser signals what it accepts in ClientHello, the opening TLS message, using the trust_anchors extension to list supported trust anchors or groups.',
      'A standalone Merkle Tree Certificate uses its Certificate Authority identifier in that extension, while a landmark-relative certificate uses the authority identifier, log number, and landmark number.',
      'Advertising the latest landmark group identifier signals support for both standalone certificates and all earlier supported landmarks from that log in one identifier.',
      'Without a signal that the client trusts the corresponding landmark subtree, the server should not send a landmark-relative certificate.',
    ],
  },
  {
    section: 'cert-types',
    id: 'revocation-comparison',
    question:
      'How do Merkle Tree Certificates compare to OCSP stapling and CRLite for privacy and revocation?',
    answer: [
      'Merkle Tree Certificates reuse existing revocation methods rather than replacing them, while adding a privacy risk if trusted-subtree updates reach users at different times.',
      'That timing variation across users can contribute to a fingerprinting attack that helps distinguish individual clients.',
      'Online OCSP checks periodically reveal visited HTTPS hosts to the Certificate Authority, whereas OCSP stapling sends certificate status during the TLS handshake to save roundtrips.',
      'Mozilla noted that CRLite can replace online OCSP checks by delivering all needed revocation data to browsers quickly, compactly, and accurately.',
    ],
  },
  {
    section: 'cert-types',
    id: 'mtc-cert-format',
    question: 'Is a Merkle Tree Certificate still an X.509 certificate or a new format?',
    answer: [
      'A Merkle Tree Certificate is still encoded as a standard X.509 certificate rather than a completely separate file format.',
      'Instead of a normal signature algorithm, its signature algorithm fields use a new object identifier named id-alg-mtcProof with no parameters.',
      'Its signatureValue field holds a binary MTCProof structure encoded in the TLS presentation language rather than a raw Certificate Authority signature.',
      'A verifier must decode signatureValue as an MTCProof and reject the certificate if decoding fails or extra trailing data appears.',
    ],
  },
  {
    section: 'cert-types',
    id: 'split-view-and-cosigners',
    question: 'Do Merkle Tree Certificates solve split-view attacks in Certificate Transparency?',
    answer: [
      'Merkle Tree Certificates defend against split-view attacks using cosigners rather than leaving detection to undefined gossip protocols, as Certificate Transparency version 2.0 did.',
      'Each cosigner follows only one append-only history of a log, and relying parties can require larger groups of cosigners to reduce trust in any single one.',
      'If a relying party accepts any one of several cosigners, monitors should check all of their checkpoints so a malicious authority cannot split views across them.',
    ],
  },
  {
    section: 'cert-types',
    id: 'cert-lifetime-limits',
    question:
      'Will Merkle Tree Certificates force 7-day lifetimes, or are 47-day and 90-day certificates allowed?',
    answer: [
      "Under Chrome's Quantum-resistant Root Program policy, Merkle Tree Certificates are capped at either 7 days or 47 days depending on what the issuing authority is authorized for.",
      'For certificates valid between 7 and 47 days, Chrome expects landmarks about every 4 hours and caps them at 370 landmarks per 47-day period.',
      'Chrome also advises authorities issuing certificates longer than 7 days to run operational ACME Renewal Information testing, and recommends that operators in general keep log entries for at least 35 days after expiration.',
    ],
  },
  {
    section: 'cert-types',
    id: 'cosigner-failure-compromise',
    question:
      'If a mirroring cosigner fails or is compromised, do websites using that Certificate Authority break?',
    answer: [
      'Websites do not automatically break when one mirroring cosigner fails, because Chrome requires Certificate Authority operators to attempt to submit log updates to all Chrome-recognized mirroring cosigners in Candidate, Qualified, and Usable states.',
      "If a cosigner is retired into Chrome's Frozen state without compromise, its earlier cosignatures stay valid until certificates relying on them expire.",
      "If a cosigner is moved to Chrome's Removed state after a compromise or critical failure, its cosignatures become invalid immediately, even inside otherwise valid standalone certificates.",
      'When a client cannot validate a newer landmark, the IETF Merkle Tree Certificates draft lets it discard that landmark and newer ones while still using older validated landmarks.',
    ],
  },
  {
    section: 'cert-types',
    id: 'stale-landmark-fallback',
    question:
      'Can serving a landmark-relative certificate to a client without that landmark cause TLS errors?',
    answer: [
      'Yes, sending a landmark-relative certificate to a client that lacks that landmark can cause a TLS error.',
      "If the client does not hold that subtree, verification requires the certificate's MTCProof to carry enough valid cosigner signatures to meet the client's cosigner rules.",
      "When the certificate is untrusted, the client checks the server's EncryptedExtensions handshake message for a trust anchor identifier that it trusts.",
      'If EncryptedExtensions has no trust_anchors extension or no matching identifier, the client returns the error to the application.',
    ],
  },
  {
    section: 'ietf-status',
    id: 'deployment-timeline',
    question: 'What is the timeline for Merkle Tree Certificates to reach broad web production?',
    answer: [
      'Google Chrome targets Q3 2027 to launch its Quantum-resistant Root Store and onboard prospective Merkle Tree Certificate Authority operators under its policy.',
      'Sectigo targets February 2027 for general availability subject to Google Chrome approval, and wolfSSL already supports verifying both standalone and landmark-relative certificates.',
      'The IETF PLANTS Working Group will not submit the specification for publication until two interoperable implementations are demonstrated.',
      "Let's Encrypt notes that standards, root program rules, and engineering work across browsers, libraries, and ACME clients must land before deployment matters at scale.",
    ],
  },
  {
    section: 'ietf-status',
    id: 'ietf-rfc-status',
    question: 'Are Merkle Tree Certificates an RFC yet, or is the specification still changing?',
    answer: [
      'No, draft-ietf-plants-merkle-tree-certs-09 is still formally a work in progress rather than a finalized RFC.',
      'The IETF PLANTS working group opened a Working Group Last Call for version 09 that runs until 18 January 2027.',
      'During this last call, working group participants review the draft and state whether they support or object to moving it toward publication.',
    ],
  },
  {
    section: 'landmark-certs',
    id: 'landmark-distribution',
    question:
      'How do browsers receive updated landmarks in the background, and how often do updates happen?',
    answer: [
      "The IETF Merkle Tree Certificates draft leaves landmark delivery to each browser and cites Chromium's Component Updater and Firefox Remote Settings as example update services.",
      "Chrome trusts a landmark-relative certificate only after Chrome's Landmark Service verifies the landmark and publishes its subtrees as trusted.",
      "Mozilla's Firefox Remote Settings syncs updates through push notifications and on a built-in timer every 24 hours.",
    ],
  },
  {
    section: 'landmark-certs',
    id: 'mtc-size-and-speed',
    question:
      'How much smaller and faster is a Merkle Tree Certificate handshake than a post-quantum X.509 chain?',
    answer: [
      'In a QUIC benchmark with ML-DSA-44 keys, a landmark-relative certificate is 2,367 bytes and a standalone one is 6,837 bytes, versus 12,307 bytes for an X.509 chain.',
      'The IETF draft notes a landmark proof is much smaller than one 2,420-byte ML-DSA-44 signature and nearly ten times smaller than the three ML-DSA-44 signatures needed to include post-quantum SCTs.',
      'On LTE, a three-certificate ML-DSA-44 chain needs two round trips taking 126 ms, compared to 65 ms for classical ECDSA.',
      'A landmark-relative certificate restores a single 65 ms round trip after a post-quantum ClientHello because its second datagram doubles the response budget, whereas the same certificate still stalls after an X25519 ClientHello.',
    ],
  },
  {
    section: 'landmark-certs',
    id: 'landmark-privacy-fingerprinting',
    question: 'Can websites fingerprint my browser or track me from the landmarks it has cached?',
    answer: [
      'Yes, because landmark updates reach different users at different times, advertising which trusted subtrees a browser holds can contribute to fingerprinting.',
      'Sending Merkle Tree CA trust anchors unconditionally in the TLS trust_anchors extension makes that variation passively visible, whereas sending them conditionally requires active probing by a server.',
      "The TLS Trust Anchor Identifiers draft says clients should avoid unconditionally advertising user-specific lists and can instead reveal anchors only in response to a server's list.",
      'To avoid leaking a tracking signal through list ordering across connections, clients should also serialize requested trust anchor IDs in a standard canonical order.',
    ],
  },
  {
    section: 'landmark-certs',
    id: 'landmark-cadence-retention',
    question: 'How often do CAs mint landmarks, and how many old landmarks does a browser keep?',
    answer: [
      "Chrome's Quantum-resistant Root Program policy says CAs issuing up to 7-day certificates should create landmarks about hourly and must not exceed 220 landmarks in any 7-day period.",
      "Each landmark's expiration time should be set to the current time plus the CA's maximum certificate lifetime.",
      'With a 7-day maximum lifetime and hourly landmarks, the IETF draft calculates a client holds at most 169 active landmarks, or 10,816 bytes using SHA-256 hashes.',
      'To cap local storage, a client should enforce a per-CA limit on active landmarks and drop the newest ones if a CA exceeds that limit.',
    ],
  },
  {
    section: 'landmark-certs',
    id: 'chrome-cosigner-policy',
    question:
      'Does Chrome require two independent mirroring cosigners for every MTC CA, and what are the audit rules?',
    answer: [
      "No, Chrome requires at least one independent Chrome-recognized Mirroring Cosigner rather than two, alongside the CA's own cosigner on standalone certificates.",
      "For a landmark to qualify, at least one unaffiliated Mirroring Cosigner recognized by Chrome must publish or cosign a valid checkpoint at or above the landmark's tree size.",
      'Chrome currently exempts MTC CAs from annual Baseline Requirements compliance audits, though key generation ceremonies must still have written evidence from a Qualified Auditor.',
      "Instead of annual third-party audits, Chrome's root program may require an MTC CA to supply operational artifacts or run directed compliance exercises.",
    ],
  },
  {
    section: 'mtc-architecture',
    id: 'cosigners-and-mirrors',
    question:
      "What is a mirroring cosigner in Chrome's root program, and how does it differ from a Certificate Transparency log?",
    answer: [
      "In Chrome's Quantum-resistant Root Program, a Mirroring Cosigner must verify strict append-only log consistency before cosigning and must keep the mirrored log data publicly available.",
      'Chrome requires Mirroring Cosigners to serve each cosigned checkpoint and its supporting log data within 10 minutes of cosigning, normally within 5 minutes.',
      "Unlike a Certificate Transparency log receiving already signed certificates, a Mirroring Cosigner checks and mirrors a CA's own log after the CA certifies entries by logging them.",
      'Before becoming usable in Chrome, every Mirroring Cosigner must pass at least 30 days of compliance monitoring and then a 70-day propagation period.',
    ],
  },
  {
    section: 'mtc-architecture',
    id: 'log-cosigner-failures',
    question:
      "What happens if a CA's log or an independent mirror goes offline or shows conflicting views?",
    answer: [
      'If a CA fails to publish log entries, mirrors cannot update and clients will reject certificates built from those undisclosed entries.',
      'If a mirror goes offline, monitors may be unable to check for unauthorized certificates unless another mirror holds the same log entries.',
      'If a CA shows conflicting views to different cosigners, clients might accept more than one view, but monitors will spot that the cosigners disagree.',
      "Chrome's Quantum-resistant Root Program policy treats a split-view or unverifiable issuance log as a catastrophic failure that must automatically stop subscriber certificate issuance.",
    ],
  },
  {
    section: 'mtc-architecture',
    id: 'not-blockchain',
    question:
      'Are Merkle Tree Certificates a blockchain or Web3 effort to replace Certificate Authorities?',
    answer: [
      'No, Merkle Tree Certificates are a form of X.509 web certificate that builds Certificate Transparency style public logging directly into Certificate Authorities rather than replacing them.',
      'Each CA still operates its own issuance logs and signs a tree head covering up to millions of certificates, while servers send browsers a small inclusion proof.',
      "Default browser trust remains governed by root programs such as Chrome's Quantum-resistant Root Program policy.",
    ],
  },
  {
    section: 'mtc-architecture',
    id: 'mtc-vs-ct-scts',
    question:
      'How does MTC transparency compare to Certificate Transparency, and are SCTs still needed?',
    answer: [
      'SCTs are no longer needed: Merkle Tree Certificates eliminate separate Signed Certificate Timestamps (SCTs) in the TLS handshake because transparency is built directly into certificate issuance.',
      'Instead of requesting SCTs per certificate from external logs, the CA logs certificates itself and submits its log to cosigners, collecting signatures that cover many certificates at once.',
      'The IETF draft states this gives security properties comparable to Certificate Transparency by ensuring every certificate is either rejected by clients or visible to monitors.',
    ],
  },
  {
    section: 'cert-bloat',
    id: 'mtc-alternatives',
    question:
      'Why use Merkle Tree Certificates instead of shorter-lived certificates or compression?',
    answer: [
      'Certificate compression cannot shrink post-quantum keys and signatures much, because random-looking cryptographic data has high entropy and resists compression.',
      'Where Certificate Transparency applies, a server with a traditional certificate must also present Signed Certificate Timestamps, so a shorter lifetime does not shrink what it sends.',
      'Google states that Merkle Tree Certificates instead replace serialized signature chains with compact inclusion proofs under one signed tree head that represents potentially millions of certificates.',
    ],
  },
  {
    section: 'cert-bloat',
    id: 'mtc-vs-smaller-sigs',
    question: 'How do Merkle Tree Certificates compare to Falcon or FN-DSA in X.509?',
    answer: [
      'Cloudflare lists 897-byte public keys and 666-byte signatures for Falcon 512, and says its numbers look much better than those of ML-DSA.',
      'Cloudflare notes that fast Falcon signing needs fast floating-point arithmetic, which is difficult to implement securely, so it calls Falcon ill-suited for online signatures.',
      'Google explains that Merkle Tree Certificates avoid repeating certificate authority signatures in each handshake by logging certificates in a tree and sending a compact inclusion proof.',
      'Cloudflare states that an updated client then needs only one server signature, one public key, and one inclusion proof, keeping handshakes small with current post-quantum algorithms.',
    ],
  },
  {
    section: 'cert-types',
    id: 'certificate-pinning',
    question:
      'Will Merkle Tree Certificates break intermediate CA certificate pinning in mobile apps?',
    answer: [
      'Receiving a Merkle Tree Certificate breaks intermediate pinning, which limits an app to certificates approved in advance, because Merkle Tree Certificates replace signature chains with inclusion proofs.',
      'Under an IETF draft for trust anchor negotiation, an app that tells the server which authorities it trusts can still receive a certificate from its pinned authority.',
      'Android documentation warns that certificate pinning is not recommended because server changes break connections, and advises backup pins with short expirations if apps still pin.',
    ],
  },
  {
    section: 'landmark-certs',
    id: 'clock-skew-impact',
    question: 'Does a wrong device clock break landmark verification more easily?',
    answer: [
      'Yes, a wrong device clock can break landmark verification sooner because Merkle Tree Certificates and landmarks have shorter validity windows than longer-lived X.509 certificates.',
      'The inclusion proof itself is just a sequence of cryptographic hashes proving a certificate sits in a tree, so that math does not check wall-clock time.',
      "Chrome's quantum-resistant root policy caps certificate lifetimes at 7 days or 47 days, and the IETF draft ties landmark expiration to that maximum lifetime.",
    ],
  },
]
