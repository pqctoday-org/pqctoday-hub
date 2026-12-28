// SPDX-License-Identifier: AGPL-3.0-only
import type { SectionQuestion } from '@/components/PKILearning/common/SectionQuestions'

/** Common questions of this lesson, by section. */
export const SECTION_QUESTIONS: readonly SectionQuestion[] = [
  {
    section: 'chain',
    id: 'container-digests-git-commits-still-need-post',
    question:
      'Why do container digests and Git commits still need post-quantum changes if SHA-256 resists quantum computers?',
    answer: [
      'SHA-256 digests stay practically resistant to quantum attacks, yet hashes alone cannot prove who produced a container or commit.',
      "NIST explains that approved hash functions are not subject to Shor's algorithm, facing only generic quantum search speedups like Grover's algorithm.",
      'However, proving who made a container or commit takes a digital signature, which NIST defines as verifying origin authentication, data integrity, and signatory non-repudiation.',
      'The UK National Cyber Security Centre warns that a future quantum computer could forge classical signatures, so signing algorithms need post-quantum replacements.',
    ],
  },
  {
    section: 'chain',
    id: 'could-future-quantum-computer-sneak-backdoor-into',
    question:
      'Could a future quantum computer sneak a backdoor into a trusted PyPI or npm package unnoticed?',
    answer: [
      'A future quantum computer could forge classical package signatures, though transparency logs and hash pinning can detect tampered releases if teams monitor them.',
      'The UK National Cyber Security Centre warns that a cryptanalytically relevant quantum computer could forge digital signatures and impersonate legitimate private key owners.',
      "Both PyPI attestations under PEP 740 and npm provenance log signatures in Sigstore's public, append-only transparency ledger and bind files to SHA-256 digests.",
      'Sigstore states that auditors and monitors can detect unauthorized certificates or log entries, yet misbehavior can go undetected if nobody monitors the logs.',
    ],
  },
  {
    section: 'chain',
    id: 'software-supply-chain-mean-signing-package-container',
    question:
      'What does software supply chain mean, and how does signing a package or container fit in?',
    answer: [
      'A software supply chain is the full process that takes source code through building, packaging, and distribution into running software systems.',
      'SLSA notes that unintended changes, insider threats, or compromised accounts can alter code at each link from source to build through packaging and distribution.',
      'Signing a package or container attaches a digital signature, a cryptographic proof that NIST defines as verifying origin authentication, data integrity, and signatory non-repudiation.',
      'For container images, Sigstore Cosign attaches signatures alongside the image using the OCI 1.1 referrer specification, a registry link, so consumers can verify them before deployment.',
    ],
  },
  {
    section: 'provenance',
    id: 'quantum-computer-still-threaten-historical-build-provenance',
    question:
      'Why does a quantum computer still threaten historical build provenance if Rekor uses SHA-256 Merkle trees?',
    answer: [
      "SHA-256 Merkle trees, which are hash trees, resist quantum hashing attacks, yet Rekor's checkpoints and Fulcio's short-lived certificates still rely on classical digital signatures.",
      "NIST notes that approved hash functions face only generic quantum search speedups like Grover's algorithm rather than dramatic breaks like Shor's algorithm.",
      'Sigstore explains that Rekor periodically signs the full Merkle tree with a timestamp, while Fulcio signs short-lived certificates bound to ephemeral signing keys.',
      'The UK National Cyber Security Centre warns that a future quantum computer could forge classical signatures, undermining trust in signed records without post-quantum signatures.',
    ],
  },
  {
    section: 'provenance',
    id: 'slsa-provenance-plain-english-differ-from-regular',
    question:
      'What is SLSA provenance in plain English, and how does it differ from a regular digital signature?',
    answer: [
      'SLSA provenance is a verifiable record of where, when, and how software was built, whereas a regular digital signature only confirms who signed an unaltered file.',
      'SLSA defines build provenance as verifiable information that tracks a build output back to the source code and build process used to produce it.',
      'By contrast, NIST defines a digital signature as verifying origin authentication, data integrity, and signatory non-repudiation, without describing build inputs or the build environment.',
      'Starting at SLSA Build Level 2, a hosted build platform generates and signs the provenance so consumers can verify both the build history and tamper protection.',
    ],
  },
  {
    section: 'status',
    id: 'cloud-kms-services-premise-hsms-currently-support',
    question:
      'Which cloud KMS services and on-premise HSMs currently support ML-DSA and LMS key generation for CI/CD code signing?',
    answer: [
      'AWS KMS and Google Cloud KMS support FIPS 204 ML-DSA key generation, while major on-premise hardware security modules (HSMs) support both ML-DSA and NIST SP 800-208 LMS.',
      'AWS states AWS KMS supports ML_DSA_44, ML_DSA_65, and ML_DSA_87 keys, Google Cloud KMS supports ML-DSA and SLH-DSA, and Azure Key Vault lists only RSA, EC, and symmetric keys.',
      'Thales documents ML-DSA starting in Luna HSM firmware 7.9.0 and NIST SP 800-208 LMS and HSS signatures, noting HSS private keys cannot be cloned or backed up.',
      'Utimaco offers ML-DSA and stateful LMS and XMSS on Se-Series HSMs via Quantum Protect, while Entrust supports ML-DSA in nShield firmware and LMS in its PQC Option Pack.',
    ],
  },
  {
    section: 'status',
    id: 'much-slower-ml-dsa-slh-dsa-ed25519',
    question:
      'How much slower are ML-DSA and SLH-DSA than Ed25519 when signing and verifying thousands of small packages in CI?',
    answer: [
      'ML-DSA signing is several times slower than Ed25519 while verifying slightly faster, whereas SLH-DSA signing is thousands to tens of thousands of times slower.',
      "Cloudflare's benchmark table puts Ed25519 at 0.15 for signing and 1.3 for verification relative to ML-DSA-44 at 1.0, making ML-DSA-44 verification faster than Ed25519.",
      "Cloudflare's same table lists SLH-DSA-128f at 720 for signing and 110 for verification, and SLH-DSA-128s at 14,000 for signing and 40 for verification.",
      'Red Hat likewise notes that ML-DSA signatures are fast, while SLH-DSA signatures take orders of magnitude more processing time to generate and verify.',
    ],
  },
  {
    section: 'status',
    id: 'sigstore-keyless-signing-still-vulnerable-quantum-computers',
    question: 'What is Sigstore, and why is keyless signing still vulnerable to quantum computers?',
    answer: [
      'Sigstore is an identity-based software signing system called keyless because signers do not manage long-lived private keys, yet it still uses classical public-key cryptography.',
      'In standard Sigstore keyless signing, a client like Cosign creates a short-lived key pair, gets a brief Fulcio certificate, signs the artifact, and discards the private key.',
      'The client then records the signature and certificate in Rekor, an append-only transparency log, so verifiers check the identity and log entry instead of static keys.',
      'Classical Sigstore relies on traditional public-key algorithms like ECDSA and RSA, which IETF RFC 10073 warns will become vulnerable to quantum attacks.',
    ],
  },
  {
    section: 'status',
    id: 'sigstore-keyless-signing-work-oidc-fulcio-rekor',
    question:
      'How does Sigstore keyless signing work with OIDC, Fulcio, and Rekor, and what changes for ML-DSA?',
    answer: [
      'Classical keyless signing links an OpenID Connect (OIDC) login token to a short-lived Fulcio certificate and logs it in Rekor, and Sigstore is redesigning this stack for ML-DSA.',
      'Today, Cosign generates a single-use key pair, sends the public key and OIDC token to Fulcio for a short-lived certificate, signs the artifact, and logs it in Rekor.',
      'For post-quantum ML-DSA, Sigstore plans a separate infrastructure stack rooted in a new ML-DSA-signed trust root, alongside updated clients and a new signature bundle format.',
      'In that public post-quantum keyless flow, Rekor will verify OIDC tokens directly and return a timestamped log proof without needing Fulcio certificates or ephemeral keys.',
    ],
  },
  {
    section: 'transition',
    id: 'eu-cyber-resilience-act-require-post-quantum',
    question:
      'Does the EU Cyber Resilience Act require post-quantum signatures on updates and SBOMs, or cryptographic agility?',
    answer: [
      'The EU Cyber Resilience Act does not mandate named post-quantum signature algorithms on updates or Software Bills of Materials (SBOMs), instead requiring state-of-the-art protection and updateability.',
      "As quoted in ENISA's guidance, the Act requires digital products to protect data confidentiality using state-of-the-art mechanisms and protect programs and data against unauthorized modification.",
      'The Act also requires manufacturers to ensure vulnerabilities can be addressed through security updates and to draw up a machine-readable SBOM covering at least top-level dependencies.',
      "Separately from the Act's legal text, EU Member States and the European Commission published a coordinated roadmap and timeline guiding the transition to post-quantum cryptography.",
    ],
  },
  {
    section: 'transition',
    id: 'difference-composite-hybrid-signatures-attaching-two-separat',
    question:
      'What is the difference between composite hybrid signatures and attaching two separate signatures to an OCI artifact?',
    answer: [
      'Composite hybrid signatures bind classical and post-quantum algorithms into one atomic algorithm to resist stripping, while two separate Open Container Initiative (OCI) signatures preserve legacy compatibility.',
      'IETF RFC 10073 defines composite ML-DSA signatures that achieve weak non-separability but explicitly do not provide application backwards compatibility, so only upgraded systems recognize their identifiers.',
      'By contrast, attaching two separate signatures to an OCI artifact stores independent referrer manifests linked to the image digest, allowing older verifiers to check only the classical signature.',
      'IETF RFC 9955 explains that allowing legacy receivers to verify only the traditional component helps transitions, though separable signatures risk stripping unless verifier policy enforces both.',
    ],
  },
  {
    section: 'transition',
    id: 'post-quantum-code-signing-mostly-vendor-hype',
    question:
      'Is post-quantum code signing mostly vendor hype when no quantum computer can break RSA-1024 yet?',
    answer: [
      'Government agencies treat post-quantum code signing preparation as long-term risk management rather than hype, even though no code-breaking quantum computer exists today.',
      'NIST explains that unlike encryption, authentication systems do not face harvest-now-decrypt-later attacks and stay secure while their algorithms remain unbroken at verification time.',
      'However, NIST warns that devices whose signature verification code cannot be updated after manufacture need quantum-resistant code signing early if they remain in service.',
      'NIST adds that moving from algorithm standardization to full integration into information systems can take 10 to 20 years.',
    ],
  },
  {
    section: 'transition',
    id: 'spend-effort-post-quantum-signing-real-world',
    question:
      'Why spend effort on post-quantum signing when real-world supply chain attacks steal tokens or compromise build scripts?',
    answer: [
      'Post-quantum planning is meant to focus on long-lived roots of trust and phased preparation rather than replacing basic build hardening and signing controls.',
      'The SLSA framework documents active build threats such as attackers compromising build workers or exfiltrating signing keys, recommending isolating builds from trusted control planes.',
      'NIST explains that authentication stays secure with classical algorithms until capable quantum computers exist, except where verification code cannot be updated after manufacture.',
      'CISA, NSA, and NIST advise building an inventory of signing systems so organizations can prioritize high-risk assets first across a multi-year transition.',
    ],
  },
  {
    section: 'transition',
    id: 'quantum-computers-break-encryption-would-let-someone',
    question:
      'If quantum computers break encryption, why would that let someone fake a software update or app download?',
    answer: [
      'Quantum computers threaten both public-key encryption and digital signatures because both rely on similar math that lets an attacker recover private signing keys.',
      "AWS explains that a sufficiently large quantum computer running Shor's algorithm could recover private keys from RSA or elliptic curve keys, breaking both confidentiality and authenticity.",
      "NIST explains that code signing uses digital signatures on executables and software packages to prove the publisher's identity and detect tampering.",
      'The UK National Cyber Security Centre warns that a quantum attacker could forge signatures to impersonate legitimate software owners or tamper with signed updates.',
    ],
  },
  {
    section: 'transition',
    id: 'would-future-quantum-computer-matter-software-signature',
    question:
      'Why would a future quantum computer matter for a software signature made today if harvest now, decrypt later targets encryption?',
    answer: [
      'A future quantum computer does not retroactively break a software signature verified today, unless the same classical public keys remain trusted when quantum computers arrive.',
      'NIST explains that unlike encryption facing harvest-now-decrypt-later recording attacks, authentication stays secure as long as the signing algorithms and keys are secure during verification.',
      'The UK National Cyber Security Centre warns that signature forgery should still be considered early when deploying long-lived, root-level public keys.',
      'NIST adds that devices whose signature verification code cannot be updated after manufacture need quantum-resistant code signing if they may stay in service.',
    ],
  },
  {
    section: 'transition',
    id: 'prepare-post-quantum-container-signing-now-instead',
    question:
      'Why prepare for post-quantum container signing now instead of waiting until 2030 if containers are rebuilt every week?',
    answer: [
      'Rebuilding containers weekly does not eliminate near-term work because signing roots, registries, verifiers, and vendor tooling take years to migrate before 2030.',
      'Sigstore states that introducing breaking cryptographic changes across package registries and enterprises is complex, and plans a tentative classical public instance turndown in 2029 or 2030.',
      'NIST notes that past cryptographic migrations took over a decade and that deprecating quantum-vulnerable digital signatures begins after 2030 under its transition plan.',
      'The UK National Cyber Security Centre adds that migrating enterprise systems spans multiple leadership cycles and requires early preparatory planning before full migration.',
    ],
  },
  {
    section: 'transition',
    id: 'firmware-os-package-root-trust-signing-more',
    question:
      'Why is firmware and OS package root-of-trust signing more urgent for post-quantum migration than everyday CI attestations?',
    answer: [
      'Firmware and operating system trust roots are more urgent because their verification code and root public keys often remain deployed for years and resist updates.',
      'IETF RFC 9019 recommends post-quantum signature schemes for unchangeable bootloader code in read-only memory because RSA and elliptic curve keys may face quantum key extraction.',
      'The UK National Cyber Security Centre warns that signature forgery should be considered before quantum computers arrive when deploying high-value, root-level public keys with long lifetimes.',
      'NIST notes that authentication stays secure while its keys and algorithms are unbroken at verification time, so short-lived attestations checked by updatable systems are less pressing.',
    ],
  },
  {
    section: 'transition',
    id: 'specific-questions-organizations-include-vendor-rfps-verify',
    question:
      "What specific questions should organizations include in vendor RFPs to verify a software supplier's post-quantum code-signing roadmap?",
    answer: [
      'Requests for proposals should ask suppliers for their post-quantum roadmap, supported NIST signature standards, hardware security module readiness, and dual-signing interoperability plans for deployed verifiers.',
      'CISA, NSA, and NIST advise engaging vendors on their quantum-readiness roadmaps covering digital signatures, including software and firmware updates.',
      'CISA emphasizes that products should implement post-quantum cryptography not only for core features but also for secondary functions like software updates.',
      'CISA adds that products may need non-PQC algorithms for a time for interoperability, and NIST says hardware modules must be upgraded or redesigned to support PQC.',
    ],
  },
]
