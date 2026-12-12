// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Data-driven transfer-check follow-ups offered by RemediationCheck when a learner misses a quiz
 * question. Each item tests the same core decision in a fresh, concrete scenario without changing
 * the recorded quiz score.
 */

export interface RemediationFollowUp {
  prompt: string
  options: [string, string]
  correctIndex: 0 | 1
  explanation: string
}

export const REMEDIATION_CHECKS: ReadonlyMap<string, RemediationFollowUp> = new Map<
  string,
  RemediationFollowUp
>([
  // ── Fundamentals (8) ──
  [
    'fund-001',
    {
      prompt:
        'A legacy portal uses RSA-2048 for key exchange and AES-256-GCM for session traffic. Which primitive is directly broken by Shor’s algorithm?',
      options: ['RSA-2048 key exchange', 'AES-256-GCM session encryption'],
      correctIndex: 0,
      explanation:
        'Shor’s algorithm breaks integer factorization (RSA) and discrete logarithms (ECC). AES-256 is symmetric and is not broken by Shor’s algorithm.',
    },
  ],
  [
    'fund-002',
    {
      prompt:
        'A recording must stay confidential for 20 years. Why protect it before a capable quantum computer exists?',
      options: [
        'Someone can store the ciphertext now and decrypt it later.',
        'The recording becomes vulnerable only if it is captured after that computer exists.',
      ],
      correctIndex: 0,
      explanation:
        'A captured copy can outlive the original system. Use the time the recording must stay secret when deciding when to migrate.',
    },
  ],
  [
    'fund-003',
    {
      prompt:
        'A team wants to spend its entire PQC budget replacing AES-256 disk encryption before touching RSA-2048 TLS. What should you advise?',
      options: [
        'Prioritize replacing RSA-2048/ECC public-key systems first; AES-256 already resists known quantum attacks.',
        'Replace AES-256 first because Grover’s algorithm breaks symmetric ciphers exponentially faster.',
      ],
      correctIndex: 0,
      explanation:
        'Public-key algorithms (RSA/ECC) face an exponential break under Shor’s algorithm, whereas AES-256 remains strong against Grover’s quadratic search bound.',
    },
  ],
  [
    'fund-005',
    {
      prompt:
        'Why run X25519 + ML-KEM-768 together during transition instead of switching immediately to ML-KEM-768 alone?',
      options: [
        'Hybrid key exchange preserves classical security if a flaw is found in the newer PQC scheme while adding quantum resistance.',
        'Hybrid key exchange makes TLS handshakes smaller than classical X25519 alone.',
      ],
      correctIndex: 0,
      explanation:
        'Hybrid modes hedge against both quantum threats and unforeseen cryptanalytic breaks in newer PQC algorithms, at the cost of slightly larger handshakes.',
    },
  ],
  [
    'fund-006',
    {
      prompt:
        'Which architectural change best demonstrates cryptographic agility in an enterprise service?',
      options: [
        'Externalizing algorithm selection into configuration/policy backed by a live CBOM so primitives can rotate without code rewrites.',
        'Hardcoding ML-KEM-768 constants directly into every microservice to avoid configuration drift.',
      ],
      correctIndex: 0,
      explanation:
        'Hardcoding a new algorithm simply creates the next legacy lock-in. Crypto-agility means discovering and swapping primitives cleanly as standards evolve.',
    },
  ],
  [
    'fund-010',
    {
      prompt:
        'A procurement deadline passes without any demonstrated break of a widely used public-key algorithm. Has that deadline itself established Q-Day?',
      options: [
        'Yes, the deadline establishes Q-Day.',
        'No, Q-Day refers to the hypothetical cryptographic break.',
      ],
      correctIndex: 1,
      explanation:
        'A migration deadline can require action ahead of a possible break. It does not establish when a break will occur.',
    },
  ],
  [
    'fund-011',
    {
      prompt:
        'A colleague enters the survey’s upper estimate as the chance that your organization will suffer a breach within ten years. What should you correct?',
      options: [
        'Use it as an expert estimate about CRQC arrival.',
        'Keep it as the probability of a breach at our organization.',
      ],
      correctIndex: 0,
      explanation:
        'The survey concerns a quantum computing capability. A breach estimate also depends on your assets, exposure and controls.',
    },
  ],
  [
    'fund-013',
    {
      prompt:
        'A vendor pitches QKD as a drop-in software replacement for HTTPS across public cloud workloads. What is wrong with that claim?',
      options: [
        'QKD requires dedicated quantum optical channels and does not replace PQC software algorithms over the public internet.',
        'QKD only works for digital signatures and cannot distribute symmetric keys.',
      ],
      correctIndex: 0,
      explanation:
        'PQC runs in software/hardware over existing IP networks; QKD requires specialized physical optical links and still needs authentication.',
    },
  ],

  // ── NIST Standards & Validation (8) ──
  [
    'nist-001',
    {
      prompt:
        'A procurement RFP asks for “FIPS 203 digital signatures for firmware signing.” What should you flag?',
      options: [
        'FIPS 203 defines ML-KEM (key encapsulation); firmware signing requires FIPS 204 (ML-DSA), FIPS 205 (SLH-DSA), or SP 800-208 (LMS/XMSS).',
        'FIPS 203 covers both key encapsulation and digital signatures.',
      ],
      correctIndex: 0,
      explanation:
        'Matching the right FIPS number to the right primitive prevents invalid RFP specifications: 203 = ML-KEM, 204 = ML-DSA, 205 = SLH-DSA.',
    },
  ],
  [
    'nist-004',
    {
      prompt:
        'Under NIST IR 8547 (final, October 2026), what happens to RSA-2048 and ECDSA P-256 after 2035 in federal systems?',
      options: [
        'They are disallowed under NIST standards.',
        'They remain approved indefinitely as long as keys are rotated annually.',
      ],
      correctIndex: 0,
      explanation:
        'NIST IR 8547 deprecates quantum-vulnerable public-key algorithms after 2030 and disallows them after 2035.',
    },
  ],
  [
    'nist-005',
    {
      prompt:
        'A team plans to ship a regulated product next quarter relying on finalized FIPS 206 (FN-DSA) validation. What risk must you highlight?',
      options: [
        'FIPS 206 is still in development without a published final standard, so regulated deployments today should target FIPS 204 or FIPS 205.',
        'FIPS 206 was published in August 2024 alongside FIPS 203–205.',
      ],
      correctIndex: 0,
      explanation:
        'Only FIPS 203, 204, and 205 were published in August 2024; FN-DSA (FIPS 206) remains in development.',
    },
  ],
  [
    'nist-007',
    {
      prompt:
        'Your team needs implementation rules for combining a KEM shared secret with a KDF and avoiding key-reuse pitfalls. Which NIST publication covers this?',
      options: [
        'NIST SP 800-227 (KEM recommendations)',
        'NIST SP 800-208 (stateful hash signatures)',
      ],
      correctIndex: 0,
      explanation:
        'SP 800-227 provides guidance on deploying and combining Key Encapsulation Mechanisms safely in protocols.',
    },
  ],
  [
    'nist-010',
    {
      prompt:
        'In NIST transition terminology, if an algorithm is marked “deprecated” (after 2030) rather than “disallowed” (after 2035), what does that mean?',
      options: [
        'Its use is discouraged and acceptable only with explicit risk acceptance while migrating away; “disallowed” prohibits new protection use.',
        '“Deprecated” immediately bans verifying legacy archived signatures.',
      ],
      correctIndex: 0,
      explanation:
        'Deprecation signals active phase-out with risk acceptance; disallowance ends approved use for applying new cryptographic protection.',
    },
  ],
  [
    'nist-012',
    {
      prompt:
        'A supplier adds ML-KEM-768 to an HSM via firmware update and claims its existing FIPS 140-3 certificate automatically covers ML-KEM. Is that valid?',
      options: [
        'No — adding new cryptographic algorithms requires CMVP revalidation (or a new validation) before the certificate covers them.',
        'Yes — any firmware update on an already-validated HSM inherits FIPS 140-3 coverage automatically.',
      ],
      correctIndex: 0,
      explanation:
        'Check the CMVP certificate’s algorithm list and firmware version; unvalidated firmware additions are not covered by an older certificate.',
    },
  ],
  [
    'nist-022',
    {
      prompt: 'Should an organization pause its ML-KEM rollout to wait for NIST’s HQC standard?',
      options: [
        'No — HQC is a code-based backup KEM; organizations should proceed with ML-KEM (FIPS 203) while keeping crypto-agility.',
        'Yes — HQC replaces ML-KEM because ML-KEM has been deprecated.',
      ],
      correctIndex: 0,
      explanation:
        'NIST selected HQC as algorithmic diversity backup, not as a replacement for ML-KEM.',
    },
  ],
  [
    'nist-029',
    {
      prompt:
        'An LMS signing appliance crashes right after exporting a signature before committing the incremented leaf index to non-volatile storage. What is the consequence?',
      options: [
        'Reusing the same one-time-signature leaf index on restart can compromise the private key; state must be committed before exporting the signature.',
        'Nothing serious — LMS is stateless, so repeating a leaf index is harmless.',
      ],
      correctIndex: 0,
      explanation:
        'SP 800-208 requires updating and persisting the stateful index before releasing the signature so a crash never causes one-time-key reuse.',
    },
  ],

  // ── Algorithm Families & Mechanics (8) ──
  [
    'algo-003',
    {
      prompt: 'Why did NIST select a code-based KEM (HQC) after already standardizing ML-KEM?',
      options: [
        'To provide a non-lattice backup KEM in case an unforeseen cryptanalytic advance weakens structured lattices.',
        'Because HQC has smaller keys and ciphertexts than ML-KEM.',
      ],
      correctIndex: 0,
      explanation:
        'HQC provides mathematical diversity (error-correcting codes vs. lattices), though its keys and ciphertexts are larger than ML-KEM.',
    },
  ],
  [
    'algo-006',
    {
      prompt:
        'A device update needs proof of who signed it. Which primitive should verify that signature?',
      options: ['ML-KEM', 'ML-DSA'],
      correctIndex: 1,
      explanation: 'ML-DSA verifies signatures. ML-KEM lets peers establish a shared secret.',
    },
  ],
  [
    'algo-009',
    {
      prompt:
        'A firmware-signing pipeline signs once a week but verifies on bandwidth-constrained devices. Should it choose SLH-DSA-128s or SLH-DSA-128f?',
      options: [
        'SLH-DSA-128s (smaller 7,856-byte signatures, slower signing is acceptable for weekly builds).',
        'SLH-DSA-128f (larger 17,088-byte signatures, faster signing).',
      ],
      correctIndex: 0,
      explanation:
        'The -s variants optimize for smaller signatures at the cost of slower signing; -f variants optimize for faster signing with larger signatures.',
    },
  ],
  [
    'algo-013',
    {
      prompt:
        'When budgeting TLS 1.3 key-share size for ML-KEM-768 vs. X25519, roughly how much larger is the ML-KEM-768 public key?',
      options: [
        'About 37x larger (1,184 bytes vs. 32 bytes).',
        'About 2x larger (64 bytes vs. 32 bytes).',
      ],
      correctIndex: 0,
      explanation:
        'ML-KEM-768 encapsulation keys are exactly 1,184 bytes (compared with 32 bytes for X25519), which affects handshake packet sizing.',
    },
  ],
  [
    'algo-017',
    {
      prompt:
        'An application upgrades from ML-KEM-512 to ML-KEM-1024. Must it resize the buffer holding the derived shared secret?',
      options: [
        'No — all three ML-KEM parameter sets output a fixed 32-byte shared secret (though public key and ciphertext buffers must grow).',
        'Yes — the shared secret doubles from 32 bytes to 64 bytes.',
      ],
      correctIndex: 0,
      explanation:
        'FIPS 203 fixes the ML-KEM shared secret at 32 bytes across ML-KEM-512, 768, and 1024.',
    },
  ],
  [
    'algo-024',
    {
      prompt: 'How should an architect factor HQC into a 2026–2028 migration roadmap?',
      options: [
        'Deploy ML-KEM now and maintain crypto-agility so HQC can be added later as an optional fallback once finalized.',
        'Defer all TLS and VPN migrations until HQC FIPS validation completes.',
      ],
      correctIndex: 0,
      explanation:
        'Waiting for a backup standard increases HNDL exposure; deploy standardized ML-KEM today with agile interfaces.',
    },
  ],
  [
    'algo-035',
    {
      prompt:
        'During ML-KEM decapsulation, a corrupted ciphertext fails re-encryption verification. What does FIPS 203 require the implementation to return?',
      options: [
        'An implicit-rejection pseudorandom key derived from the secret seed and ciphertext (never a clear error oracle).',
        'A plain-text padding error code immediately aborting decapsulation.',
      ],
      correctIndex: 0,
      explanation:
        'Implicit rejection prevents chosen-ciphertext oracle attacks by returning a deterministic, indistinguishable pseudorandom key on invalid ciphertexts.',
    },
  ],
  [
    'algo-036',
    {
      prompt:
        'A verifier uses standard FIPS 204 ML-DSA. Does it need separate verification code for hedged vs. deterministic ML-DSA signatures?',
      options: [
        'No — hedged and deterministic ML-DSA produce identical signature formats verified by the same Verify algorithm.',
        'Yes — hedged signatures carry an extra nonce field that breaks standard ML-DSA verifiers.',
      ],
      correctIndex: 0,
      explanation:
        'Hedging adds fresh randomness during signing for side-channel/fault defense without changing the wire format or verification procedure.',
    },
  ],

  // ── Hybrid & TLS (8) ──
  [
    'hc-001',
    {
      prompt:
        'In a hybrid KEM combining X25519 and ML-KEM-768, what happens if an attacker breaks X25519 with a quantum computer?',
      options: [
        'The combined session key remains secure as long as the ML-KEM-768 component holds and the combiner is sound.',
        'Breaking either component immediately reveals the combined shared secret.',
      ],
      correctIndex: 0,
      explanation:
        'A properly constructed hybrid KEM remains secure as long as at least one constituent key-exchange mechanism remains unbroken.',
    },
  ],
  [
    'hc-002',
    {
      prompt:
        'You see `X25519MLKEM768` negotiated in a browser TLS 1.3 handshake. What does that confirm — and what does it NOT confirm?',
      options: [
        'It confirms hybrid post-quantum key exchange (HNDL protection), but server authentication may still use classical RSA/ECDSA certificates.',
        'It confirms that both key exchange and the entire X.509 certificate chain use ML-DSA.',
      ],
      correctIndex: 0,
      explanation:
        'Key exchange (KEM) and certificate authentication (signatures) migrate independently in TLS 1.3.',
    },
  ],
  [
    'hc-003',
    {
      prompt:
        'A regulator requires FIPS-validated cryptography today while an enterprise also wants immediate HNDL protection. Why does hybrid TLS help?',
      options: [
        'The classical component maintains FIPS/legacy interoperability while the PQC component protects traffic against future quantum decryption.',
        'Hybrid TLS removes the need for any FIPS validation on either component.',
      ],
      correctIndex: 0,
      explanation:
        'Hybrid key exchange bridges the gap between existing compliance requirements and immediate HNDL defense.',
    },
  ],
  [
    'hc-012',
    {
      prompt:
        'An enterprise must issue hybrid certificates that legacy X.509 validators can still verify without crashing. Which format is designed for that backward compatibility?',
      options: [
        'Catalyst (Alt-Sig extensions) or Chameleon certificates, where legacy parsers verify the classical fields and ignore non-critical PQC extensions.',
        'Pure ML-DSA-87 certificates with no classical fallback.',
      ],
      correctIndex: 0,
      explanation:
        'Non-critical extensions let legacy verifiers validate the classical signature while PQC-aware verifiers validate both.',
    },
  ],
  [
    'tls-002',
    {
      prompt: 'Why does TLS 1.3 prohibit static RSA key exchange?',
      options: [
        'Static RSA key exchange lacks forward secrecy — compromising the server private key later decrypts all recorded past sessions.',
        'Static RSA key exchange is incompatible with X.509 certificates.',
      ],
      correctIndex: 0,
      explanation:
        'TLS 1.3 requires ephemeral key exchange (ECDHE or hybrid ML-KEM) so past traffic stays protected even if the server signing key is compromised.',
    },
  ],
  [
    'tls-010',
    {
      prompt:
        'Which key derivation function drives the TLS 1.3 key schedule (Early Secret -> Handshake Secret -> Master Secret)?',
      options: ['HKDF (RFC 5869)', 'PBKDF2'],
      correctIndex: 0,
      explanation:
        'TLS 1.3 uses HKDF-Extract and HKDF-Expand-Label throughout its key schedule; PBKDF2 is a password-stretching KDF.',
    },
  ],
  [
    'tls-014',
    {
      prompt:
        'After enabling `X25519MLKEM768` on an internet-facing load balancer, some corporate users report TLS timeouts. What should operations inspect first?',
      options: [
        'Middleboxes or firewalls dropping fragmented/oversized ~1.2 KB ClientHello packets.',
        'AES-256-GCM record decryption bugs in modern browsers.',
      ],
      correctIndex: 0,
      explanation:
        'Larger hybrid ClientHello messages commonly trigger legacy middlebox inspection bugs or TCP/MTU fragmentation drops.',
    },
  ],
  [
    'tls-017',
    {
      prompt:
        'In TLS 1.3, you change a server’s cipher suite list (`TLS_AES_256_GCM_SHA384`). Does that enable ML-KEM key exchange?',
      options: [
        'No — TLS 1.3 decouples key exchange from cipher suites; hybrid PQC key exchange is configured via `supported_groups`.',
        'Yes — TLS 1.3 cipher suites include both the key exchange and symmetric cipher.',
      ],
      correctIndex: 0,
      explanation:
        'In TLS 1.3, cipher suites specify only the AEAD cipher and hash; key exchange groups (`X25519MLKEM768`) are negotiated separately.',
    },
  ],

  // ── PKI, Signatures, HSM & KMS (8) ──
  [
    'pki-010',
    {
      prompt:
        'An architect wants a Root CA signature algorithm whose security does not depend on lattice hardness assumptions. Which standardized option fits?',
      options: ['SLH-DSA (FIPS 205)', 'ML-DSA (FIPS 204)'],
      correctIndex: 0,
      explanation:
        'SLH-DSA relies solely on cryptographic hash-function properties rather than lattice problems.',
    },
  ],
  [
    'pke-002',
    {
      prompt:
        'Why can a requester enrolling an ML-KEM certificate in CMP (RFC 9810) NOT use the traditional `signature` proof-of-possession mode?',
      options: [
        'ML-KEM is a key encapsulation mechanism and cannot sign requests; CMP uses `encrCert` challenge-response decapsulation instead.',
        'CMP forbids all proof-of-possession checks for post-quantum keys.',
      ],
      correctIndex: 0,
      explanation:
        'Because KEM keys cannot sign, RFC 9810 proves possession by having the CA encapsulate a challenge that only the private-key holder can decapsulate.',
    },
  ],
  [
    'slh-001',
    {
      prompt:
        'When is SLH-DSA’s larger signature size and slower signing speed an acceptable trade-off?',
      options: [
        'Low-frequency, high-value trust anchors (such as Root CAs or infrequent firmware releases) where hash-only conservative assumptions are prized.',
        'High-frequency east-west microservice mTLS handshakes running thousands of times per second.',
      ],
      correctIndex: 0,
      explanation:
        'SLH-DSA shines on long-lived, low-frequency trust anchors; high-frequency TLS favors smaller, faster ML-DSA.',
    },
  ],
  [
    'ss-016',
    {
      prompt:
        'Why does RFC 9858 introduce 192-bit (24-byte) truncated-hash LMS parameter sets alongside 256-bit sets?',
      options: [
        'They cut LMS signature size by roughly 35–40% (e.g., 1,776 B to 1,144 B for h=20, w=8) while retaining strong post-quantum security.',
        'They eliminate the requirement to track stateful one-time-signature indices.',
      ],
      correctIndex: 0,
      explanation:
        'Truncating hash outputs to 192 bits shrinks every hash node in the authentication path, significantly reducing LMS signature size.',
    },
  ],
  [
    'km-006',
    {
      prompt: 'Why does automated key rotation become more critical during a PQC transition?',
      options: [
        'Shorter key lifetimes limit blast radius during algorithm transitions and ensure legacy keys are systematically retired rather than lingering indefinitely.',
        'ML-KEM keys degrade mathematically after 24 hours of use.',
      ],
      correctIndex: 0,
      explanation:
        'Automated rotation proves crypto-agility in practice and prevents forgotten classical keys from surviving past decommissioning deadlines.',
    },
  ],
  [
    'km-023',
    {
      prompt:
        'Before scheduling a production HSM PQC cutover for a regulated bank, what vendor milestone must be verified beyond firmware release notes?',
      options: [
        'CMVP FIPS 140-3 validation status covering the exact PQC-enabled firmware version and algorithms.',
        'Whether the vendor’s marketing brochure calls the HSM “quantum-ready.”',
      ],
      correctIndex: 0,
      explanation:
        'Firmware availability does not equal FIPS 140-3 validation; CMVP validation lead time must be built into migration schedules.',
    },
  ],
  [
    'km-026',
    {
      prompt:
        'An HSM currently stores 50,000 ECDSA P-256 keys near 80% memory utilization. What risk arises if you migrate those keys in place to ML-DSA-65?',
      options: [
        'ML-DSA-65 key objects are substantially larger than ECDSA P-256 keys, risking HSM key-slot/memory exhaustion during dual-key transition.',
        'ML-DSA-65 keys are smaller than ECDSA P-256 keys, freeing half the HSM memory.',
      ],
      correctIndex: 0,
      explanation:
        'Capacity planning must account for larger PQC key objects plus temporary classical+PQC coexistence during migration.',
    },
  ],
  [
    'smp-001',
    {
      prompt:
        'A team migrates all secrets stored inside a vault to PQC-encrypted storage, but leaves the vault’s initial bootstrap credential as an unrotated static RSA key. What gap remains?',
      options: [
        'The “Secret Zero” bootstrap path remains quantum-vulnerable and compromises access to every secret in the vault.',
        'No gap remains once the vault’s internal storage encryption is upgraded.',
      ],
      correctIndex: 0,
      explanation:
        'Securing secrets at rest is undermined if the initial authentication credential (“Secret Zero”) remains exposed to quantum or credential theft.',
    },
  ],

  // ── Compliance, Governance, Migration, SOC & Validation (12) ──
  [
    'comp-002',
    {
      prompt:
        'A commercial retail company asks whether it must meet NSA CNSA 2.0 deadlines by law. How should you answer?',
      options: [
        'CNSA 2.0 governs U.S. National Security Systems (NSS), not commercial retailers directly — though commercial vendors selling into NSS must support it.',
        'Yes — CNSA 2.0 legally binds every private-sector company worldwide.',
      ],
      correctIndex: 0,
      explanation:
        'Distinguishing NSS mandates (CNSA 2.0) from civilian federal (OMB/EO/NIST) and sector rules prevents misallocated compliance effort.',
    },
  ],
  [
    'comp-019',
    {
      prompt:
        'Which first-step governance actions align with national cyber-authority PQC readiness alerts (such as Israel NCD Alert 1855)?',
      options: [
        'Appoint an organizational lead, inventory affected systems, build a prioritized roadmap, and require crypto-agility in procurement.',
        'Wait for every vendor to ship pure PQC before starting cryptographic discovery.',
      ],
      correctIndex: 0,
      explanation:
        'Discovery, ownership, prioritization, and procurement agility can start immediately without waiting for every standard or vendor.',
    },
  ],
  [
    'gdp-005',
    {
      prompt:
        'A U.S. federal civilian agency operates a High Value Asset (HVA) that is NOT a National Security System. Which framework governs its PQC transition?',
      options: [
        'QCCPA, OMB M-23-02 / M-26-15, and EO 14412 civilian HVA timelines rather than NSA CNSSP 15.',
        'NSA CNSSP 15 CNSA 2.0 exclusively.',
      ],
      correctIndex: 0,
      explanation:
        'Federal civilian HVAs follow OMB/EO/NIST civilian mandates, whereas NSS follows NSA CNSSP 15 / CNSA 2.0.',
    },
  ],
  [
    'gdp-006',
    {
      prompt:
        'A defense supplier quotes the old 2022 CNSA 2.0 schedule ending in 2033 for a new NSS bid. Which CNSA 2.0 FAQ v2.2 dates actually apply?',
      options: [
        'Compliant new acquisitions from 1 Jan 2027, phase-out of non-compliant equipment by 31 Dec 2030, and general mandate by 31 Dec 2031.',
        'Optional adoption through 2035 with no 2027 acquisition gate.',
      ],
      correctIndex: 0,
      explanation:
        'CNSA 2.0 FAQ v2.2 (October 2026) supersedes the older 2022 per-category schedule with the 2027/2030/2031 NSS milestones.',
    },
  ],
  [
    'migr-001',
    {
      prompt:
        'Why should a CBOM be generated automatically from CI/CD, PKI, and network telemetry rather than maintained in a static annual spreadsheet?',
      options: [
        'Cryptographic libraries, certificates, and endpoints change continuously; static spreadsheets go stale and miss shadow crypto.',
        'Static spreadsheets are prohibited by FIPS 203.',
      ],
      correctIndex: 0,
      explanation:
        'Continuous, machine-readable CBOMs keep inventory accurate for both planned migration waves and emergency rotations.',
    },
  ],
  [
    'ca-002',
    {
      prompt:
        'If a newly deployed algorithm is unexpectedly weakened, what lets an engineering team locate every affected service in hours rather than months?',
      options: [
        'A continuously updated CBOM linked to service ownership and deployment pipelines.',
        'Manual questionnaires emailed to application owners after the incident.',
      ],
      correctIndex: 0,
      explanation:
        'Crypto-agility starts with visibility: you cannot rapidly rotate an algorithm you cannot locate.',
    },
  ],
  [
    'cbom-001',
    {
      prompt:
        'Your software team already generates an SBOM listing open-source packages. Why do you still need a CBOM?',
      options: [
        'An SBOM lists package versions, while a CBOM captures actual algorithms, key sizes, certificates, protocols, and configurations in use.',
        'A CBOM replaces the SBOM by listing software licenses instead of packages.',
      ],
      correctIndex: 0,
      explanation:
        'Knowing OpenSSL 3.5 is installed does not tell you whether a service negotiated RSA-2048 or X25519MLKEM768; a CBOM captures the active cryptographic posture.',
    },
  ],
  [
    'vclo-007',
    {
      prompt:
        'A team enables hybrid ML-KEM on a gateway but leaves classical RSA-2048 fallback enabled indefinitely. Is classical decommissioning complete?',
      options: [
        'No — decommissioning requires deprecating, removing, verifying removal with evidence, and logging closure.',
        'Yes — enabling PQC alongside classical algorithms completes decommissioning.',
      ],
      correctIndex: 0,
      explanation:
        'Migration closes only when quantum-vulnerable classical algorithms are verified removed (or explicitly tracked as time-bound exceptions).',
    },
  ],
  [
    'grc-004',
    {
      prompt:
        'Over three consecutive quarters, a bank’s HNDL Residual Exposure KRI stays flat at 62%. What should the board conclude?',
      options: [
        'High-sensitivity, long-lived systems are not migrating off vulnerable key exchange as planned, warranting executive intervention.',
        'The migration is on track because residual exposure did not increase.',
      ],
      correctIndex: 0,
      explanation:
        'An effective HNDL Residual Exposure KRI must trend downward quarter over quarter as long-secrecy assets move to PQC/hybrid protection.',
    },
  ],
  [
    'soc-001',
    {
      prompt:
        'Once an enterprise finishes deploying hybrid PQC TLS, why does the SOC still need ongoing cryptographic posture monitoring?',
      options: [
        'To catch silent downgrades, misconfigurations that drift back to classical-only, and future algorithm transitions.',
        'It does not — once deployment ends, cryptographic posture cannot regress.',
      ],
      correctIndex: 0,
      explanation:
        'Config drift, middlebox changes, and new deployments routinely reintroduce legacy cipher suites unless continuously monitored.',
    },
  ],
  [
    'nsp-008',
    {
      prompt:
        'When moving high-frequency east-west microservice mTLS from ECDSA P-256 to ML-DSA-65, what operational metric should engineers test first?',
      options: [
        'Handshake bandwidth, certificate-chain/OCSP payload sizes, and MTU fragmentation under load.',
        'Whether ML-DSA-65 is incompatible with TLS 1.3.',
      ],
      correctIndex: 0,
      explanation:
        'ML-DSA-65 signatures (3,309 B) and public keys (1,952 B) substantially increase handshake and OCSP payload sizes compared with ECDSA P-256.',
    },
  ],
  [
    'ptv-012',
    {
      prompt:
        'A hardware implementer skips side-channel masking on ML-KEM’s CBD noise sampling (`SamplePolyCBD`), assuming noise sampling is non-sensitive. What is the flaw?',
      options: [
        'In FIPS 203 Algorithm 13 (KeyGen), noise sampling produces the secret vector s and error vector e — leaking it can expose the private key.',
        'Noise sampling only runs on public keys, so side-channel leakage cannot affect secret recovery.',
      ],
      correctIndex: 0,
      explanation:
        'Secret and error polynomial sampling directly generates private key material and must be protected against power/EM side-channel leakage.',
    },
  ],
])
