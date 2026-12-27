// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The key takeaway of a Learn section: one sentence, shown at the end of the section with the line
 * "✓ Reviewed by PQC Today". Keyed by the section's record id in the knowledge file
 * (`LM-001/s:algorithms`: the lesson's id, then `/s:`, then the section id the lesson's manifest lists).
 * A section with no entry shows no takeaway; nothing here is generated at run time.
 */
export const LEARN_TAKEAWAYS: Readonly<Record<string, string>> = {
  'LM-001/s:algorithms':
    'PQC spans lattice-based, hash-based, and code-based families, with NIST standards replacing classical algorithms for either key establishment or digital signatures.',
  'LM-001/s:building-blocks':
    'Understanding keys, encryption, hash functions, digital signatures, and key establishment clarifies how cryptographic tools protect confidentiality, verify integrity, and establish shared keys.',
  'LM-001/s:quantum-threat':
    "If built, a sufficiently large, fault-tolerant quantum computer running Shor's algorithm could break RSA and elliptic-curve cryptography, allowing decryption of harvested data and forgery of digital signatures.",
  'LM-001/s:readiness':
    'All sectors using public-key cryptography face impact, with illustrative Critical to Medium urgency rankings reflecting data sensitivity and system lifecycles rather than regulatory classification.',
  'LM-001/s:timeline':
    "Migration dates depend on scope, including U.S. National Security Systems (2027–2031), federal high-value assets and high-impact systems (2030–2031), NIST deprecation after 2030 and disallowance after 2035, and other countries' timelines.",
  'LM-002/s:crqc':
    'Although CRQC arrival estimates remain open, agencies set migration milestones because transitions take years and Harvest Now, Decrypt Later threatens long-lived data.',
  'LM-002/s:hndl':
    "Adversaries may record quantum-vulnerable traffic to decrypt later, so Mosca's Theorem weighs data sensitivity and migration time against an estimated CRQC arrival.",
  'LM-002/s:security-levels':
    'Adversaries may collect public keys to forge signatures later with a CRQC, requiring ML-DSA or SLH-DSA migration before classical keys become recoverable.',
  'LM-003/s:drbg':
    'SP 800-90A defines CTR_DRBG, Hash_DRBG, and HMAC_DRBG from symmetric primitives whose quantum resistance depends on the chosen primitive and security strength.',
  'LM-003/s:entropy':
    'Predictable seeds, hardware failures, or duplicated state can break cryptographic security, so systems rely on unpredictable entropy sources and continuous health monitoring.',
  'LM-003/s:esv':
    'Accredited labs submit SP 800-90B evidence to CMVP for an Entropy Validation Certificate, separate from FIPS 140-3 module certificates, under specific reuse rules.',
  'LM-003/s:qrng':
    'Both TRNG and QRNG sources are judged by raw min-entropy estimates and health tests under SP 800-90B rather than a quantum label.',
  'LM-003/s:testing':
    'SP 800-90B pairs formal min-entropy estimators for worst-case predictability with continuous health tests that detect stuck sources or entropy loss during operation.',
  'LM-004/s:app-pages-guide':
    'The Compliance and Migrate pages connect tracked frameworks and product badges to the procurement pipeline from NIST standards through CMVP certification to mandates.',
  'LM-004/s:gov-vs-nongov':
    'Whether a standard or guideline binds depends on an instrument and its perimeter, not on whether a governmental or non-governmental body issued it.',
  'LM-004/s:three-roles':
    'The PQC ecosystem divides writing technical standards, certifying product implementations, and requiring certified products under regulatory mandates into three distinct roles.',
  'LM-005/s:classification':
    'Classifying protected assets and keys requires investigating trust lifetimes, cryptographic dependencies, and exposure rather than relying only on sensitivity tiers.',
  'LM-005/s:compliance':
    'Data protection laws such as GDPR and PIPL call for security measures such as encryption without naming a PQC algorithm, while dated PQC timelines come from government directives and roadmaps.',
  'LM-005/s:cyber-resiliency-goals':
    'Cyber resiliency focuses on continuing mission essential functions during disruptions, alongside recovery objectives and early, crypto-agile planning for cryptographic transitions.',
  'LM-005/s:methodology':
    'Organizations choose among NIST RMF, ISO 27005, FAIR, and DORA/NIS2 to assess PQC risk based on their regulatory scope and reporting needs.',
  'LM-005/s:stored-data-key-recovery':
    'Long-term confidentiality for stored data requires re-protecting aging encryption, isolating immutable recovery copies, and securely managing key backups and archives over time.',
  'LM-006/s:cert-formats':
    'X.509 certificate designs for PQC and hybrid keys trade off backward compatibility, standard maturity, and whether verifiers must support new algorithms.',
  'LM-006/s:composite':
    'Hybrid signature designs pair classical and PQC algorithms, differing in whether an attacker can strip one component or both must verify together.',
  'LM-006/s:crypto-apis':
    'Outside TLS, applications usually compose hybrids from separate primitives, risking combiner errors and HSM secret exposure when libraries or tokens lack single hybrid mechanisms.',
  'LM-006/s:hpke':
    'In HPKE, hybrid refers to composing a KEM, KDF, and AEAD for one-shot encryption, while a draft adds ML-KEM and PQ/T hybrid KEMs.',
  'LM-006/s:hybrid-risks':
    'Pure PQC risks cryptanalysis and new implementation bugs, while hybrids add complexity, downgrade risks, larger messages, and a second transition later.',
  'LM-006/s:kem':
    'Hybrid KEMs merge classical and ML-KEM shared secrets via an ordered KDF so the session key stays safe if either algorithm holds.',
  'LM-006/s:kem-implementation':
    'Secure ML-KEM use relies on input checks, implicit rejection, and side-channel protections, while FIPS 140-3 hybrid approval separately requires IG D.S Scenario 2 conditions.',
  'LM-006/s:kem-tls':
    'Hybrid KEMs in TLS 1.3 exchange much larger key shares, adding modest handshake latency driven mainly by network packet size rather than computation.',
  'LM-006/s:protocol-design-principles':
    'Post-quantum protocol design requires adapting Diffie-Hellman flows for KEMs, binding keys and transcripts, keeping lengths constant, and supporting crypto agility.',
  'LM-006/s:who-recommends':
    'Authorities disagree on requiring hybrid versus standalone PQC within their scopes, while Chrome, Cloudflare, and AWS deploy hybrid key exchange.',
  'LM-006/s:why-hybrid':
    'Hybrid cryptography pairs classical and PQC algorithms to hedge newer schemes against immediate harvesting threats, relying on sound combiners and strict verification.',
  'LM-007/s:abstraction':
    'To achieve crypto agility, organizations typically use provider APIs, infrastructure proxies for data in transit, or outsourced central cryptographic services.',
  'LM-007/s:cbom':
    "Using the CycloneDX standard, a Cryptographic Bill of Materials inventories an organization's cryptographic algorithms, usage locations, security levels, compliance requirements, and migration recommendations.",
  'LM-007/s:migration':
    "This module's seven-phase teaching model structures migration from inventory and risk prioritization through tooling, hybrid testing, full PQC deployment, and continuous monitoring.",
  'LM-007/s:systems-security-engineering':
    'Standards guidance links cryptographic agility to early engineering, modular architectures, minimal trust zones, simple replaceable interfaces, and planning for larger parameters and upgrades.',
  'LM-008/s:ciphers':
    'By separating key exchange and authentication from symmetric encryption and hashing, TLS 1.3 needs only five cipher suites covering standard, mobile, and constrained devices.',
  'LM-008/s:pqc-tls':
    'To counter harvest-now-decrypt-later threats, PQC integration into TLS uses ML-KEM in a hybrid key exchange with a classical algorithm, at the cost of larger keys and ciphertexts.',
  'LM-009/s:ikev2':
    "An IETF draft uses RFC 9370's multiple key exchanges framework to add ML-KEM to IKEv2, enabling hybrid key exchange alongside classical DH.",
  'LM-090/s:ssh':
    'OpenSSH adopted hybrid key exchange, defaulting to ML-KEM-768 with X25519 in 10.0 and deriving shared secrets from both classical and PQC parts.',
  'LM-009/s:wireguard':
    "WireGuard's fixed X25519 is quantum-vulnerable. Post-quantum protection can be added through the pre-shared key slot, as Rosenpass, Mullvad and IVPN do, or with an extra ML-KEM exchange in the handshake, as Tailscale does.",
  'LM-015/s:hardware-maintenance':
    'Hardware maintenance standards govern trusted facilities, authenticated firmware updates, key and media sanitisation, and how cryptographic changes affect validation status and agreements.',
  'LM-015/s:vendors':
    'On-prem HSM vendors provide varying PQC algorithm and API support across firmware versions, and availability alone does not establish FIPS or Common Criteria certification.',
  'LM-016/s:cloud-responsibility':
    "Cloud PQC capabilities depend on who holds the root of trust and each provider's wrapping boundary, not just quantum-safe TLS transport.",
  'LM-016/s:envelope':
    'Unlike single-step RSA-OAEP wrapping, ML-KEM envelope encryption pairs key encapsulation with HKDF-SHA-256 key derivation and AES-256-KW to wrap the DEK.',
  'LM-016/s:hybrid-wrap':
    'Hybrid key-wrap combiners feed classical and PQC shared secrets into a KDF to protect stored keys and differ from RFC 10024 TLS hybrid groups.',
  'LM-016/s:key-escrow-recovery':
    'Enterprise key recovery involves scope decisions, access, audit, and custody controls, expired-key and legacy-unwrapping rules, and post-quantum transition planning.',
  'LM-016/s:key-hierarchy':
    'Unlike dual-use RSA, ML-KEM only encapsulates and ML-DSA only signs, mandating separate key pairs and larger storage and network budgets for PQC key hierarchies.',
  'LM-016/s:rotation':
    'PQC rotation adds bandwidth and storage overhead, moving through inventory, hybrid, and full PQC phases aligned with CNSA 2.0 and NIST IR 8547.',
  'LM-020/s:cert-structure':
    'In X.509v3 certificates, a CA signs TBSCertificate fields like issuer, subject, validity, public key, and extensions, paired with the signature algorithm and signature.',
  'LM-020/s:fundamentals':
    'Under ITU-T X.509 and RFC 5280, PKI uses Certificate Authorities, policies, and systems to manage digital certificates that bind public keys to identities.',
  'LM-020/s:lifecycle':
    'X.509 certificates cycle from key generation, CSR creation, CA signing, and operational use to renewal or revocation checking via CRLs and OCSP.',
  'LM-020/s:pqc-pki':
    'Long-lived CAs face potential quantum signature forgery, prompting NIST and NSA migration guidance despite larger keys, constrained devices, and trust-chain transition challenges.',
  'LM-021/s:build-buy':
    'Open-source libraries are recommended for most use cases, commercial options suit regulated industries, and building custom cryptography is high risk and only narrowly justified.',
  'LM-021/s:cng':
    'Windows CNG separates algorithm and key storage providers, and its ML-KEM and ML-DSA identifiers require verifying actual provider, protocol, and FIPS support.',
  'LM-021/s:landscape':
    'Major cryptographic APIs evolved for distinct targets and security models, and understanding how they relate helps developers choose appropriately and design for crypto agility.',
  'LM-021/s:languages':
    'Programming languages provide PQC through specific libraries and runtime versions, with some languages also noting constraints around memory management, key zeroing, or constant-time review.',
  'LM-021/s:middleware-providers':
    'PKCS #11 and KMIP cover token interfaces and key management, while runtime providers like oqs-provider and OpenJDK APIs add post-quantum algorithms.',
  'LM-021/s:open-source-security':
    'Adopting open-source PQC libraries requires verifying provenance, tracking transitive dependencies with SBOMs, managing vulnerabilities, and confirming production auditing or FIPS 140-3 readiness.',
  'LM-021/s:openssl':
    "OpenSSL's EVP API keeps call patterns consistent across native OpenSSL 3.5+ or oqsprovider PQC, though identifiers, buffer sizes, encodings, and negotiation still change.",
  'LM-021/s:pkcs11':
    'This C API standard for hardware cryptographic tokens adds PQC mechanisms in v3.2, but requires sessions that your code must open and manage.',
  'LM-021/s:pqc-libs':
    'Open-source PQC libraries span C, C++, Rust, and Java/.NET, differing in target environments, maintenance status, and FIPS validation paths.',
  'LM-021/s:pqc-roadmap':
    'Production readiness varies across cryptographic libraries, with ML-KEM and ML-DSA stable in several ecosystems while SLH-DSA and some implementations remain experimental or third-party only.',
  'LM-021/s:principles':
    'Crypto APIs share five core abstractions: pluggable providers for crypto agility, key lifecycle management, initialization-time algorithm negotiation, opaque key handles, and operation contexts.',
  'LM-021/s:static-code-analysis':
    'Static code analysis locates cryptographic usage early for triage and reporting, while planning also accounts for runtime visibility and manual code review.',
  'LM-021/s:tailoring-code-analysis':
    'Tailoring queries and signatures helps CI/CD pipelines catch vulnerable cryptographic calls and hardcoded secrets while balancing detection accuracy against developer alert fatigue.',
  'LM-024/s:fips-mode':
    'Because current FIPS 140-3 modules predate ML-KEM and ML-DSA, regulated organizations may separate classical FIPS workloads from non-validated PQC services if assessors agree.',
  'LM-024/s:os-crypto-landscape':
    'Operating system PQC migration spans every cryptographic layer and requires checking where system defaults apply versus where bundled libraries or applications override them.',
  'LM-024/s:package-signing':
    'Package signing lags because signing servers, repository metadata, and client package managers must all support PQC together, though dual signatures can stage migration.',
  'LM-024/s:ssh-host-keys':
    'In SSH, post-quantum key exchange protects recorded sessions from Harvest Now, Decrypt Later, whereas replacing host keys addresses only future server impersonation.',
  'LM-024/s:system-tls':
    'Enabling hybrid TLS key exchange across an OS depends on the library, requires restarting applications, and works only when both peers negotiate it.',
  'LM-027/s:internals':
    'SLH-DSA combines WOTS+, FORS, and an XMSS hypertree, trading tree height against layer count to produce smaller slow signatures or faster large ones.',
  'LM-027/s:parameters':
    "FIPS 205's 12 parameter sets combine SHA-2 or SHAKE hashes with -s or -f variants trading signature size against signing speed by use case.",
  'LM-029/s:classical':
    'Moving from RSA and ECDSA to PQC replacements like ML-DSA and SLH-DSA brings substantially larger signatures that workflows may verify at several stages.',
  'LM-029/s:packages':
    'PQC adoption varies across package managers, as RPM supports hybrid signatures in RHEL 10.1 while npm and PyPI lack production PQC Sigstore support.',
  'LM-029/s:secure-boot':
    'Boot trust chains start at immutable roots, and because deployed verification is often hard to update, firmware signing is a critical PQC migration target.',
  'LM-029/s:sigstore':
    'Sigstore replaces long-term developer keys with identity-based ephemeral signing, yet PQC migration still requires coordinated updates across clients, the transparency log, the trust root and verifiers.',
  'LM-034/s:crqc':
    'PQC risk management provides a framework to identify exposed cryptographic assets, score risks, and prioritize migration before quantum computers could break public-key algorithms.',
  'LM-034/s:heatmap':
    'Regulatory transition timelines, HNDL capture risks, and business impacts including breach costs, supply chain trust, and audits make quantum risk management a current requirement.',
  'LM-034/s:register':
    'Building a PQC risk register relies on treating CRQC timelines as planning assumptions, evaluating specific HNDL exposure conditions, and scoring likelihood and impact.',
  'LM-034/s:threat-environment-assessment':
    'Assessing a threat environment combines mission-aligned threat framing, evaluating which high-value encrypted data faces retrospective decryption, and integrating shared threat intelligence.',
  'LM-035/s:audit':
    'Because national PQC deadlines differ, multi-jurisdiction organizations must plan for the earliest applicable date, including 2030 milestones recommended by ASD and the EU.',
  'LM-035/s:frameworks':
    'Government and industry PQC frameworks set differing timelines, algorithm choices, and hybrid or pure deployment rules depending on the authority and systems in scope.',
  'LM-035/s:jurisdiction':
    'As major PQC deadlines converge, combining regulatory milestones with risk-based prioritization helps organizations satisfy auditors without neglecting sensitive systems outside compliance scope.',
  'LM-036/s:board':
    'A five-step workshop walks through cost models, ROI scoring, breach impacts, and delayed-migration comparisons to assemble a board memo.',
  'LM-036/s:roi':
    'A PQC business case translates confidentiality and signature risks into financial terms, estimates asset costs using multiple models, and includes modernization benefits.',
  'LM-037/s:model':
    'Effective post-quantum cryptography governance relies on a formal migration charter, layered policies, and clear RACI accountability so programs have authority and consistency.',
  'LM-037/s:policy':
    'PQC programs operate through a chosen governance model, defined roles across three lines of defense, tiered escalation paths, KPIs, and board risk oversight.',
  'LM-038/s:cbom':
    "A CBOM reveals a product's cryptographic inventory, though organizations must verify its completeness alongside version support, independent testing, and contract commitments.",
  'LM-038/s:contracts':
    'Enforceable PQC contracts pair migration timelines, scoped version support, validation records, and regular CBOM delivery with change notices and audit rights.',
  'LM-038/s:readiness':
    "An organization's quantum readiness depends on every critical vendor in its supply chain, because one unprepared provider can block the entire PQC migration.",
  'LM-038/s:risk-matrix':
    'Consistent vendor assessment combines product inventory, CBOM requests, 6-dimension readiness scoring, contract migration clauses, and quarterly progress monitoring.',
  'LM-038/s:supply-chain':
    'Vendor scorecards weight algorithm support, FIPS 140-3 validation, roadmaps, crypto agility, SBOM or CBOM delivery, and hybrid mode to set risk tiers.',
  'LM-039/s:deployment':
    'Tailored to organizational requirements, PQC migration programs combine executive sponsorship, cross-functional teams, staged hybrid rollouts with rollback controls, and measurable progress KPIs.',
  'LM-039/s:roadmap':
    'Enterprise PQC migration is a multi-year organizational program requiring executive sponsorship, structured planning, and stakeholder alignment, organized here into seven recommended phases.',
  'LM-039/s:working-together':
    'Migration guidance recommends coordinating PQC transitions through cross-functional internal governance, early engagement with vendors, cloud providers, and peers, and ongoing stakeholder communication.',
  'LM-047/s:how-to-act':
    'Executives, CISOs, and board members use this 30-minute workshop to evaluate decision drivers, identify knowledge gaps, build an action plan, and scope evidence.',
  'LM-047/s:why-it-matters':
    'Executives and boards govern and fund a multi-year cryptographic transition, driven by oversight duties, regulatory milestones, and potential competitive advantages.',
  'LM-048/s:how-to-act':
    'A workshop helps you map quantum threats to your role, assess skill gaps for readiness, and follow a phased action plan.',
  'LM-048/s:what-to-learn':
    'The knowledge domains span PQC fundamentals, protocol migration for TLS and SSH, crypto-agile architecture patterns, and PQC signing for build pipelines and distribution.',
  'LM-048/s:why-it-matters':
    'Tracing dependencies and testing replacement keys against system limits prepares code for sufficiently large quantum computers that could break RSA and elliptic-curve operations.',
  'LM-049/s:how-to-act':
    'The workshop helps you assess role-specific quantum threats, score skill readiness, and follow a phased action plan with specialized tools.',
  'LM-049/s:system-design-standards':
    'These standards cover lifecycle security and assurance, distinguish TLS key establishment from attestation artifact authentication, and address cryptographic agility in interfaces and algorithm negotiation.',
  'LM-049/s:what-to-learn':
    'These knowledge domains cover crypto-agile system design, PQC-ready key and certificate infrastructure, algorithm trade-offs, and quantum-safe requirements for constrained environments.',
  'LM-049/s:why-it-matters':
    'Early choices in key management, certificate hierarchies, and protocols are costly to migrate later, making crypto-agile architecture essential for long-lived systems.',
  'LM-050/s:how-to-act':
    'This section walks through assessing role-specific quantum threats, rating skill readiness to find gaps, and following a phased action plan.',
  'LM-050/s:vpn-device-administration':
    'VPN administration combines policy and credential management with IKEv2 post-quantum key exchanges, while balancing interoperability, transition timelines, and downgrade attack risks.',
  'LM-050/s:what-to-learn':
    'The outlined domains cover PQC certificate and TLS operations, network protocol migration, KMS and HSM management, and phased migration execution.',
  'LM-050/s:why-it-matters':
    'PQC introduces larger certificates, new key exchanges, and different monitoring thresholds across core infrastructure, requiring updated operational playbooks before migration begins.',
  'LM-051/s:how-to-act':
    'This workshop guides you through assessing quantum threats to your role, identifying priority skill gaps, and building a phased action plan.',
  'LM-051/s:what-to-learn':
    'These knowledge domains cover PQC mathematical foundations, algorithm design and deployment, quantum key distribution, and PQC standards alongside sector applications.',
  'LM-051/s:why-it-matters':
    'Research institutions face Harvest Now, Decrypt Later risks to long-lived data, while PQC itself remains an active field with open research problems.',
  'LM-052/s:asset-classes':
    'Combining separate discovery methods for certificates, libraries, application code, and keys gives organizations one unified view of their cryptography.',
  'LM-052/s:cpm-defined':
    'This section separates Crypto-Agility as technical capability, CPM as the posture management program, and CryptoCOE as the ownership operating model.',
  'LM-052/s:dual-loop':
    'Cryptographic management pairs an annual strategic planning cycle with a continuous operational loop that discovers, scores, remediates, and verifies assets.',
  'LM-052/s:five-pillars':
    'CPM spans inventory, governance, lifecycle, observability, and assurance, requiring continuous tracking of validations, protocol and cipher deprecations, and crypto CVEs.',
  'LM-052/s:no-regret-roi':
    'Automating certificates, assurance, and vulnerability response can yield operational gains regardless of CRQC timing, depending on program scope and assumptions.',
  'LM-052/s:systems-engineering-practice':
    'Integrating security requirements, dependency analysis, change control, and end-of-life planning across the system life cycle supports structured cryptographic modernization.',
  'LM-052/s:why-now':
    'Shorter certificate lifetimes, unpredictable validation queues, regulatory inventory mandates, and CNSA 2.0 deadlines already compel modernization across all four asset classes.',
  'LM-053/s:families':
    "Third-round candidates span four math families with distinct hardness assumptions, strengths, and open concerns, though HAWK's withdrawal left the lattice family empty.",
  'LM-053/s:rolling-process':
    'PQC standardization is ongoing across NIST, national tracks, and international bodies, making how quickly your stack can adopt arriving algorithms the main operational question.',
  'LM-053/s:validation':
    'Public cryptanalysis and the evaluation criteria of NIST test candidates over time, sometimes leading authors to withdraw schemes or national bodies to advise against new use.',
  'LM-053/s:whats-next':
    'With no NIST standardization year set, our guess is that SQIsign, FAEST and MQOM are further along, HAWK was withdrawn, and multivariate schemes need another round.',
  'LM-053/s:worldwide':
    'Beyond NIST, national tracks, international standards bodies, and regional regulators issue separate algorithm selections, protocol bindings, and deployment guidance across jurisdictions.',
  'LM-058/s:appetite':
    'A quantum risk-appetite statement sets organization-specific tolerances for migration decisions, paired with quarterly regulatory reviews scoped to applicable rules.',
  'LM-058/s:assurance':
    'Auditable migration artifacts support oversight and insurance renewals, while pre-drafted crisis communications and an evidence dossier prepare GRC for quantum events.',
  'LM-058/s:cascade':
    'Quantum risk requires adapting existing enterprise risk management rather than creating a separate framework, using threshold-triggered KRIs across board, CISO, and operational levels.',
  'LM-058/s:handoff':
    'GRC supplies the SOC with posture data and exception lists for monitoring, while tiering vendors to manage third-party quantum readiness and concentration risk.',
  'LM-060/s:cbom-codify':
    'Cryptographic names diverge across layers and PQC algorithms, requiring canonical mapping onto the CycloneDX Cryptography Registry without collapsing parameters like mode, curve, or hash.',
  'LM-060/s:cbom-context':
    'Risk assessment and key correlation require pairing discovered keys with usage context, normalized identifier encodings, verified attestation evidence, and management locations.',
  'LM-060/s:cbom-discovery':
    'Because no single method finds all ghost crypto, discovery combines five layers and reuses existing tools before scanning net-new where blind.',
  'LM-060/s:cbom-estate':
    'Recording the 13 fields for each cryptographic instance supports risk scoring, and a starter record of six fields is enough to begin setting priorities.',
  'LM-060/s:cbom-formats':
    'CycloneDX v1.7 offers a released cryptographic asset model today while SPDX support is still evolving, and a PKI Consortium working group is mapping both.',
  'LM-060/s:cbom-verify':
    'Normalized CBOM entries enable automated policy checks for quantum status, while the inventory requires access control and integrity protection like any sensitive asset.',
  'LM-061/s:closure-handover':
    'Deliberate program closure pairs preset criteria, formal residual-risk acceptance, and archived evidence with permanent ownership of ongoing capabilities and PQC-capable procurement rules.',
  'LM-061/s:decommission':
    'Migration ends only after classical cryptography is deprecated, removed, observed to be gone, and logged under the timelines for each applicable regulatory scope.',
  'LM-061/s:verify-coverage':
    'Verifying a large estate means choosing proof per tier, checking business-critical systems fully and applying practitioner-guided wave sampling that widens on failure.',
  'LM-061/s:verify-evidence':
    'Under practitioner guidance, migration is proven by observed handshake behavior, not change tickets or vendor claims: a capture shows the ML-KEM key exchange, while the ML-DSA signature is read from the client’s own log.',
  'LM-065/s:agility-latency':
    'Cryptographic changes alter evaluated baselines, so agile releases must keep certified artifacts distinct and clearly show what is covered, under evaluation, or outside scope.',
  'LM-065/s:change-routes-detail':
    'Incremental evidence delivery differs from incremental scope, and each scheme classifies PQC changes under its own maintenance, re-evaluation, or full submission rules.',
  'LM-065/s:electronic-exchange':
    'NIST uses four distinct electronic mechanisms, and machine-readable evidence streamlines handling without proving sufficiency or replacing lab verification and evaluator judgement.',
  'LM-065/s:four-questions':
    'Certification schemes evaluate different objects against separate criteria, so reading a certificate requires checking its named scope and claims rather than assuming equivalence.',
  'LM-065/s:hybrid-scope':
    'A hybrid claim rests on five conditions checked through CAVP certificates, the Security Policy, and lab review rather than algorithm tests alone.',
  'LM-065/s:pqc-impact':
    'PQC keeps existing certification schemes intact while changing the algorithm, software, and hardware evidence that products must provide.',
  'LM-065/s:scope-before-level':
    'Security levels describe only the exact evaluated module or TOE, version, and configuration, so reading a certificate starts with its scope before its grade.',
  'LM-065/s:transition-deadlines':
    'Market and policy deadlines create urgency for starting PQC work, but they do not change certification routes or shortcut formal evaluation requirements.',
  'LM-066/s:algorithm-vs-module':
    'CAVP algorithm validation is a prerequisite for CMVP module validation, yet module labs must still confirm algorithm requirements that CAVP does not test.',
  'LM-066/s:capability-registration':
    'ACVP registrations commit an implementation to answer test groups for value combinations, so they must match what the test harness can drive.',
  'LM-066/s:contributing-tests':
    'Contributing vectors to the Hub requires an immutable primary source, license note, manifest entry, and two reviewers, while keeping ACVTS session data local.',
  'LM-066/s:cross-implementation-limits':
    'Engine agreement is not independent validation when code is shared, and results cover only the tested operational environment and confirmed execution path.',
  'LM-066/s:deterministic-randomized':
    'Hedged signing allows differing signatures that still verify, whereas deterministic variants and ACVP tests that supply the random value require byte-exact matches.',
  'LM-066/s:pkcs11-adapter-boundaries':
    'When standard interfaces lack required ACVP fields, the Hub uses labeled test inputs outside the standard and records answered, unsupported, or error outcomes.',
  'LM-066/s:prompt-response-lifecycle':
    'ACVP runs from capability registration through prompts, responses, disposition, and certification to validation retrieval, and a passed disposition is not itself validation.',
  'LM-067/s:fips-acvp-bridge':
    'Passing ACVP testing only validates algorithm outputs, while a FIPS 140-3 certificate requires lab testing, self-tests, CMVP review, and operating in approved mode.',
  'LM-067/s:fips-attack-evidence':
    'FIPS 140-3 lacks SP 800-140F metrics for side-channel and fault attacks, verifying only documented mitigations, while Common Criteria depends on Security Target scope.',
  'LM-067/s:fips-automation':
    'Algorithm and entropy testing are automated in production, while automated module submissions via AMVP remain in demonstration with accredited labs still testing and submitting.',
  'LM-067/s:fips-landscape':
    'FIPS 140-3 remains unchanged while some validated modules already approve PQC algorithms, and NIST is directed to accelerate CMVP validations.',
  'LM-067/s:fips-levels':
    'FIPS 140-3 Levels 1 to 4 reflect environments and threat models, summarize per-area ratings rather than software-only rules, and differ from PCI or EAL.',
  'LM-067/s:fips-lifecycle':
    'Modules follow seven lifecycle steps through CMVP queue states, and Modules-in-Process listing shows only pipeline status rather than guaranteeing validation or a security level.',
  'LM-067/s:fips-requirement-areas':
    'Security Policies rate each area 1 to 4 or N/A, showing profiles that an overall FIPS 140-3 level alone does not reveal.',
  'LM-067/s:fips-what-it-is':
    'FIPS 140-3 uses accredited lab testing and CMVP review to certify a specific module boundary, environment, and approved mode rather than an entire product.',
  'LM-068/s:cc-continuity':
    'CCDB-015 defines three continuity routes: maintenance for minor changes, re-evaluation for major changes, and re-assessment when threats shift, with certification bodies deciding the route.',
  'LM-068/s:cc-eal-decoding':
    'EALs measure evaluation rigour rather than cryptographic strength or quantum resistance, and an augmented claim requires its full component list and recognition scope.',
  'LM-068/s:cc-model':
    'A CC certificate covers only a specific TOE configuration and assurance level, so confirming an algorithm requires reading the ST and certification report.',
  'LM-068/s:cc-regional-reference':
    'Many regional and national schemes add recognition limits, cryptography validations, and post-quantum positions or timelines on top of Common Criteria, while others do not.',
  'LM-068/s:cc-regional-schemes':
    'Certificates come from national schemes or EUCC rather than Common Criteria itself, with mutual recognition limited and post-quantum rules added per scheme.',
  'LM-068/s:eidas-chain':
    'Under eIDAS, certifying a qualified signature creation device against a Protection Profile is separate from assessing the remote trust service managing it.',
  'LM-068/s:eucc-pqc-today':
    'EUCC cryptographic guidance now uses ACM v3, which recommends larger post-quantum parameters and combining lattice schemes with a classical mechanism rather than using them alone.',
  'LM-068/s:eucc-scheme':
    'EUCC is an EU legal scheme built on Common Criteria that replaces the national EU schemes it covers and adds assurance levels and change rules.',
  'LM-068/s:niap-pqc-route':
    'Eleven checked NIAP documents list post-quantum choices alongside classical algorithms, yet none requires them and several enforce CNSA 1.0 or 2.0 via Technical Decisions.',
  'LM-068/s:pp-en419221-5':
    'EN 419221-5 defines a generic HSM baseline and delegates algorithm approval, so adding PQC requires product re-evaluation rather than changing the profile.',
  'LM-068/s:pp-security-ic':
    'The Security IC Platform Protection Profile covers reusable chip platforms under CC:2022, where PQC accelerators require new iterations and physical vulnerability testing.',
  'LM-073/s:certificates':
    'Reading what a certificate covers prevents overstating claims, as FIPS 140-3 separates testing one algorithm, starting validation, and validating one version and configuration.',
  'LM-073/s:customer-questions':
    'A useful response about quantum protection details current coverage, dated plans, and checkable evidence like certificates or roadmaps, while openly noting any unknowns.',
  'LM-073/s:one-minute':
    "No quantum computer can undo online security yet, but copied data faces future decryption, and applying NIST's August 2024 replacement standards will take years.",
  'LM-073/s:real-dates':
    'Quoting any date requires naming its owner and scope, because standards, government or customer deadlines, and quantum computer estimates apply to different groups.',
  'LM-073/s:words':
    'A label like PQC-ready leaves the product’s capabilities unclear. Name the supported algorithms, product versions, and the stage of any certification.',
  'LM-079/s:how-to-act':
    'Testers, validation engineers, and scheme reviewers use this workshop to assess certification impacts, skill gaps, readiness plans, and missing evidence.',
  'LM-079/s:what-to-learn':
    'Long certification lead times and overlapping transition deadlines through 2035 mean teams cannot wait for customer mandates before starting validation across independent schemes.',
  'LM-079/s:why-it-matters':
    'Certifying PQC modules requires withstanding formal scrutiny across distinct scheme rules, active module validations, deterministic harnesses, self-tests, and entropy certificates.',
}
