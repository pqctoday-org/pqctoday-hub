// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'container-signing',
    id: 'containers-need-digital-signatures-makes-signature-quantum',
    question: 'Why do containers need digital signatures, and what makes a signature quantum-safe?',
    answer: [
      'Containers use digital signatures to verify who published an image and detect unauthorized tampering before deployment.',
      'NIST explains that digital signatures detect unauthorized modifications to data, authenticate the signatory, and support non-repudiation so signers cannot deny creating them.',
      "NIST states that classical schemes like RSA and ECDSA are vulnerable to Shor's algorithm running on a cryptanalytically relevant quantum computer.",
      'A signature is quantum-safe when it relies on quantum-resistant math, such as module lattices in ML-DSA (FIPS 204) or hash functions in SLH-DSA (FIPS 205).',
    ],
  },
  {
    section: 'container-signing',
    id: 'would-attacker-forge-container-image-signature-ten',
    question: 'Why would an attacker forge a container image signature ten years from now?',
    answer: [
      'Signature forgery is not a harvest-now-decrypt-later threat, but a future quantum computer could forge live releases or tamper with archived images if classical keys remain trusted.',
      'NIST explains that unlike encryption, authentication stays secure as long as the signing algorithms and keys are secure when verification occurs.',
      'The UK National Cyber Security Centre warns that an adversary with a cryptanalytically relevant quantum computer could forge signatures to impersonate legitimate private key owners.',
      'The UK National Cyber Security Centre adds that attackers could also tamper with signed information, making early planning important for long-lived trust anchors.',
    ],
  },
  {
    section: 'container-signing',
    id: 'sigstore-rekor-fulcio-handle-large-ml-dsa',
    question:
      'How do Sigstore Rekor and Fulcio handle large ML-DSA signatures and short-lived certificates?',
    answer: [
      'Sigstore is redesigning its post-quantum keyless flow so Rekor verifies identity tokens directly without Fulcio short-lived certificates or ephemeral signing keys.',
      'Sigstore explains that swapping directly to ML-DSA increases storage demands, egress costs, and bundle sizes because ML-DSA keys and signatures are drastically larger.',
      'To cut log entry size and improve privacy, Sigstore says Rekor will store user-provided data like emails and repository names as cryptographic hashes.',
      'Sigstore plans to launch post-quantum Sigstore as a separate infrastructure stack rooted in a new ML-DSA-signed trust root, targeted for mid-2027.',
    ],
  },
  {
    section: 'container-signing',
    id: 'cnsa-2-0-use-stateful-lms-xmss',
    question:
      'Why does CNSA 2.0 use stateful LMS and XMSS for firmware while container pipelines favor stateless ML-DSA or SLH-DSA?',
    answer: [
      'Stateful schemes like LMS and XMSS fit tightly controlled firmware signing hardware, whereas distributed container pipelines risk key compromise from state reuse and favor stateless schemes.',
      'IETF RFC 10033 explains that stateful hash-based schemes track used one-time signature keys because signing twice with the same key allows forgeries.',
      'NIST IR 8547 notes that tracking signature indices across distributed systems requires strict operational controls, so stateful schemes fit software and firmware signing rather than general use.',
      'IETF RFC 10033 adds that NSA CNSA 2.0 allows LMS and XMSS for firmware signing, while most applications should use stateless SLH-DSA or ML-DSA.',
    ],
  },
  {
    section: 'crypto-asset-discovery',
    id: 'cbom-ci-cd-differ-from-sbom',
    question: 'What is a CBOM in CI/CD, and how does it differ from an SBOM?',
    answer: [
      'A Cryptography Bill of Materials (CBOM) in CI/CD automatically inventories cryptographic assets across builds, whereas a Software Bill of Materials (SBOM) inventories software packages and components.',
      'OWASP CycloneDX states that a CBOM represents cryptographic assets inside a system, including algorithms, keys, certificates, and their relationships to software components.',
      'CISA defines an SBOM as a nested inventory, a list of ingredients that make up software components.',
      'The Post-Quantum Cryptography Alliance notes that CI/CD tools like cbomkit-action and cbomkit-theia scan code and container images to generate CBOMs automatically.',
    ],
  },
  {
    section: 'iac-crypto-config',
    id: 'managed-eks-gke-aks-clusters-handle-post',
    question:
      'Do managed EKS, GKE, or AKS clusters handle post-quantum cryptography automatically?',
    answer: [
      'No, managed Kubernetes services divide security duties under a shared responsibility model, leaving workload and cluster configuration to engineering teams.',
      'Amazon Web Services manages the EKS control plane and adds ML-KEM (a post-quantum key-exchange algorithm) to endpoints, while customers apply post-quantum load balancer policies and configure containers.',
      'Google Cloud documents that GKE customers maintain their workloads, container images, access policies, and cluster credential rotation.',
      'Microsoft states that AKS manages the control plane, while customers manage node configuration, workloads, networking configuration, and data.',
    ],
  },
  {
    section: 'iac-crypto-config',
    id: 'public-cas-like-lets-encrypt-issue-post',
    question:
      "When will public CAs like Let's Encrypt issue post-quantum certificates via ACME for cert-manager?",
    answer: [
      "Let's Encrypt aims to make post-quantum ML-DSA (Module-Lattice-Based Digital Signature Algorithm) Merkle Tree Certificates generally available in early February 2027, without announcing a fixed date.",
      "Let's Encrypt states that exact timing depends on both its own engineering progress and coordination with other ecosystem participants.",
      "Let's Encrypt recommends that ACME (Automated Certificate Management Environment) client developers add support for certificate profiles, ML-DSA, and landmark-relative certificates.",
      'cert-manager 1.22 currently limits its alpha ML-DSA support to the SelfSigned and CA issuers, so it does not yet cover ACME issuers.',
    ],
  },
  {
    section: 'iac-crypto-config',
    id: 'corporate-middleboxes-older-load-balancers-drop-tls',
    question:
      'Why do corporate middleboxes and older load balancers drop TLS connections after enabling hybrid ML-KEM?',
    answer: [
      'Enabling hybrid ML-KEM (a post-quantum key-exchange algorithm) expands the opening TLS ClientHello message across two network packets, which some legacy middleboxes and load balancers mishandle.',
      'Cloudflare explains that classical X25519 ClientHello messages almost always fit in one packet, while adding ML-KEM splits them across two packets.',
      'Cloudflare notes that although TLS 1.3 allows split ClientHello messages, routers, load balancers, and origin servers can fail due to protocol ossification.',
      'Cloudflare documents testing origin support with BoringSSL or OpenSSL s_client and using automatic key exchange to probe groups before preferring X25519MLKEM768.',
    ],
  },
  {
    section: 'migration-runway',
    id: 'enabling-ml-kem-ci-runners-envoy-proxies',
    question:
      'Will enabling ML-KEM in CI runners and Envoy proxies fail FIPS 140-3 audits before module validation?',
    answer: [
      'Yes, running unvalidated ML-KEM (a post-quantum key-exchange algorithm) inside FIPS 140-3 (the U.S. federal cryptographic module standard) audited workloads can fail compliance checks.',
      'NIST FIPS 140-3 Implementation Guidance D.S permits pure or hybrid ML-KEM in approved mode only when the module demonstrates FIPS 203 and SP 800-227 compliance.',
      'NIST Implementation Guidance D.S also requires that a non-approved algorithm like X25519 in a hybrid scheme be enforced by the module solely inside that approved hybrid.',
      'Envoy Proxy documents that building with its FIPS-compliant BoringSSL module alone is insufficient unless operators also restrict usage to approved algorithms.',
    ],
  },
  {
    section: 'migration-runway',
    id: 'beyond-hsms-kms-tiers-where-hidden-engineering',
    question:
      'Beyond HSMs and KMS tiers, where do hidden engineering costs appear in a DevOps PQC migration?',
    answer: [
      'Major engineering costs hide in cryptographic discovery, updating underlying libraries and applications, interoperability testing, and rollback planning rather than hardware alone.',
      'The UK National Cyber Security Centre notes that complex legacy estates make full cryptographic discovery difficult and require planning for technology research, testing, and rollback plans.',
      'NIST IR 8547 states that developers need to refactor code, update cryptographic implementations, adjust to larger key sizes, and conduct extensive testing.',
      'NIST IR 8547 adds that public key infrastructure components must be updated while maintaining backward compatibility and interoperability during the transition period.',
    ],
  },
  {
    section: 'migration-runway',
    id: 'nists-2030-deprecation-2035-disallowance-deadlines-apply',
    question:
      "Do NIST's 2030 deprecation and 2035 disallowance deadlines apply to internal Kubernetes certificates?",
    answer: [
      "NIST's 2030 deprecation and 2035 disallowance deadlines apply to internal Kubernetes certificates whenever those clusters fall under U.S. federal or NIST-aligned compliance scopes.",
      'NIST IR 8547 deprecates all quantum-vulnerable digital signature algorithms including RSA and ECDSA after 2030 and disallows their use under NIST standards after 2035.',
      'NIST IR 8547 notes that Executive Order 14412 and OMB Memorandum M-26-15 direct federal agencies to migrate, while informing technology providers and infrastructure operators.',
      'NIST IR 8547 explicitly covers PKI (public key infrastructure) components that issue, distribute, and manage digital certificates across networks.',
    ],
  },
  {
    section: 'monitoring-posture',
    id: 'teams-check-ingress-gateways-services-actually-negotiate',
    question: 'How can teams check which ingress gateways and services actually negotiate ML-KEM?',
    answer: [
      'Teams can verify ML-KEM (a post-quantum key-exchange algorithm) negotiation using Envoy Proxy TLS metrics, access log formatters, and active OpenSSL or BoringSSL handshake probes.',
      'Envoy Proxy documents listener.<address>.ssl.curves.<curve> counters to track successful connections per key exchange group such as X25519MLKEM768, alongside hello_retry_requests.<curve> counters.',
      'Envoy Proxy also provides the %DOWNSTREAM_TLS_GROUP% and %UPSTREAM_TLS_GROUP% access log formatters to record the negotiated key agreement group on each connection.',
      'For active probing, Cloudflare documents testing endpoints directly with OpenSSL 3.5 s_client or BoringSSL bssl to inspect the negotiated TLS group.',
    ],
  },
  {
    section: 'quantum-threats-platform',
    id: 'post-quantum-cryptography-actually-change-normal-devops',
    question: 'What does post-quantum cryptography actually change in a normal DevOps pipeline?',
    answer: [
      'Post-quantum cryptography replaces vulnerable public-key key exchanges and digital signatures across a DevOps pipeline while keeping strong symmetric encryption like AES-256.',
      'IETF RFC 10024 defines hybrid TLS 1.3 key agreements such as X25519MLKEM768 that combine post-quantum ML-KEM with classical elliptic curve key exchange.',
      'OpenSSL 3.5 adds native support for post-quantum algorithms including ML-KEM for key establishment and ML-DSA and SLH-DSA for digital signatures and certificates.',
      'The UK National Cyber Security Centre states that existing symmetric algorithms like AES can continue with suitable key sizes while custom software requires post-quantum updates.',
    ],
  },
  {
    section: 'quantum-threats-platform',
    id: 'east-west-mtls-inside-private-vpc-at',
    question:
      'Is east-west mTLS inside a private VPC at risk from quantum decryption, or only public ingress?',
    answer: [
      'East-west mutual TLS (mTLS, service-to-service encrypted traffic) inside a private network still carries quantum risk when it carries sensitive long-lived data.',
      'NIST SP 800-207 states that zero trust assumes no implicit trust based solely on network location, whether inside a local area network or on the internet.',
      'The Canadian Centre for Cyber Security recommends evaluating the sensitivity and lifespan of information during risk assessments to prioritize which systems transition first.',
      'The UK National Cyber Security Centre advises completing highest-priority migrations by 2031 and migrating all systems and services by 2035.',
    ],
  },
  {
    section: 'quantum-threats-platform',
    id: 'x25519mlkem768-mean-kubernetes-ingress-logs-already-post',
    question:
      'What does X25519MLKEM768 mean in Kubernetes ingress logs, and is it already post-quantum?',
    answer: [
      'X25519MLKEM768 means the connection negotiated hybrid post-quantum TLS 1.3 key exchange, protecting session confidentiality while server certificate authentication remains separate.',
      'IETF RFC 10024 defines X25519MLKEM768 as a hybrid TLS 1.3 key agreement combining classical X25519 elliptic curve exchange with post-quantum ML-KEM-768.',
      'IETF RFC 9954 explains that hybrid key exchange combines multiple algorithms so security holds even if all but one component algorithm are defeated.',
      'Cloudflare explains that web server authentication is handled separately by digital signatures in certificates signed by a certification authority (CA).',
    ],
  },
  {
    section: 'quantum-threats-platform',
    id: 'could-future-quantum-computer-break-trust-behind',
    question:
      'How could a future quantum computer break the trust behind container registries and CI/CD releases?',
    answer: [
      'A future quantum computer could break classical public-key signatures and forge trusted container images, software releases, or registry certificates.',
      "IETF RFC 9958 explains that Shor's algorithm can break widely used public-key schemes such as RSA and elliptic curve cryptography (ECC).",
      'The Canadian Centre for Cyber Security warns that threat actors with a powerful quantum computer could impersonate trusted vendors, deliver fake software updates, and forge website certificates.',
      'Sigstore and SLSA document that software supply chains rely on cryptographic signatures and build provenance to verify container images, release files, and unmodified packages.',
    ],
  },
  {
    section: 'quantum-threats-platform',
    id: 'care-about-harvest-now-decrypt-later-kubernetes',
    question:
      'Why care about harvest-now-decrypt-later if a Kubernetes cluster only handles short-lived microservices traffic?',
    answer: [
      'Short-lived connections still matter for harvest-now-decrypt-later attacks whenever those requests carry data that needs long-term confidentiality.',
      'The Canadian Centre for Cyber Security warns that encrypted information with a long lifespan is at risk from adversaries storing intercepted traffic for future decryption.',
      'The UK National Cyber Security Centre notes that storing old traffic is costly, so retroactive decryption is mainly worthwhile for very high-value information.',
      'To separate urgent workloads from truly short-lived payloads, the Canadian Centre for Cyber Security advises evaluating both information sensitivity and lifespan during risk assessments.',
    ],
  },
  {
    section: 'quantum-threats-platform',
    id: 'post-quantum-cryptography-still-matter-cert-manager',
    question:
      'Why does post-quantum cryptography still matter if cert-manager rotates pod certificates every 24 hours?',
    answer: [
      'Short pod certificate lifetimes do not prevent a future quantum computer from forging classical signatures or compromising the long-lived certificate authority (CA) issuing them.',
      'The UK National Cyber Security Centre warns that an adversary with a capable quantum computer could forge digital signatures to impersonate private key owners or tamper with data.',
      'The UK National Cyber Security Centre notes that this forgery risk should be considered before quantum computers exist when deploying long-lived root-level public keys.',
      'cert-manager documents that Certificate resources obtain certificates from a referenced issuer, so pod trust still depends on migrating the underlying issuing authority.',
    ],
  },
]
