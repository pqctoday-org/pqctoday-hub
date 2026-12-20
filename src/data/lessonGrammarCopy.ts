// SPDX-License-Identifier: AGPL-3.0-only
/**
 * R-Header + R-Next copy for every Learn module (Wave 4 visual grammar rollout).
 * Every entry is grounded in the module's actual curriculum, standards, and paired
 * Hub tools, with a concrete production own-tools step (never generic boilerplate).
 */
export interface LessonGrammarEntry {
  decision: string
  takeaway: string
  nextAction: {
    hubStep: { label: string; href: string }
    ownToolsStep: string
  }
}

export const LESSON_GRAMMAR_COPY: Record<string, LessonGrammarEntry> = {
  // ── Foundations (6) ────────────────────────────────────────────────────────
  'pqc-101': {
    decision:
      'Your decision: why post-quantum migration starts now rather than when a cryptographically relevant quantum computer arrives.',
    takeaway:
      'Harvest-now, decrypt-later exposes long-lived confidential data today; transition lead times (Mosca theorem) make planning urgent even before a quantum computer exists.',
    nextAction: {
      hubStep: { label: 'Run Hybrid KEM + ECDH in Playground', href: '/playground/hybrid-encrypt' },
      ownToolsStep:
        'List your top 3 long-lived data stores and public-key protocols, then check their data-retention window against your migration timeline.',
    },
  },
  'quantum-threats': {
    decision:
      'Your decision: which cryptographic algorithms in your estate face polynomial-time breaks from Shor’s algorithm versus modest security-margin reductions from Grover’s algorithm.',
    takeaway:
      'Shor’s algorithm breaks RSA, ECDSA, ECDH, and DH, whereas symmetric ciphers like AES-256 and SHA-256 retain strong margins; model HNDL and HNFL windows separately.',
    nextAction: {
      hubStep: { label: 'Inspect industry threat scenarios', href: '/threats' },
      ownToolsStep:
        'Classify each production system by confidentiality lifetime (HNDL exposure) versus authenticity/signing lifetime (HNFL exposure) in your risk register.',
    },
  },
  'pqc-algorithms': {
    decision:
      'Your decision: how to choose between ML-KEM, ML-DSA, SLH-DSA, and stateful hash-based signatures for each protocol and size budget.',
    takeaway:
      'FIPS 203 (ML-KEM) handles key establishment, FIPS 204 (ML-DSA) is the primary general-purpose signature, and FIPS 205 (SLH-DSA) provides conservative stateless hash-based signatures at larger sizes.',
    nextAction: {
      hubStep: { label: 'Compare algorithm parameters and sizes', href: '/algorithms' },
      ownToolsStep:
        'Map each public-key call site in your architecture to a target NIST parameter set and check packet, certificate, and storage budgets.',
    },
  },
  'pqc-candidates': {
    decision:
      'Your decision: when to adopt already-standardized FIPS 203/204/205 algorithms now versus tracking NIST on-ramp and international backup candidates.',
    takeaway:
      'Production roadmaps should build on finalized FIPS 203, 204, and 205 today while keeping crypto-agility for non-lattice backups under NIST IR 8610 and ISO/IEC tracks.',
    nextAction: {
      hubStep: { label: 'Browse standards and drafts in Library', href: '/library' },
      ownToolsStep:
        'Record which algorithms are approved for production versus restricted to lab evaluation in your internal cryptographic standards policy.',
    },
  },
  'entropy-randomness': {
    decision:
      'Your decision: how to evaluate entropy sources and DRBGs for post-quantum key generation without mistaking statistical output tests for entropy proofs.',
    takeaway:
      'NIST SP 800-90B validates raw noise sources, not post-processed output; both classical TRNGs and QRNGs must meet the same SP 800-90A/B/C rules to seed ML-KEM, ML-DSA, and SLH-DSA safely.',
    nextAction: {
      hubStep: { label: 'Run the Entropy Test playground', href: '/playground/entropy-test' },
      ownToolsStep:
        'Request SP 800-90B ESV certificates or entropy-assessment reports from your HSM, OS, and cloud KMS vendors before approving key-generation environments.',
    },
  },
  'ai-crypto-attacks': {
    decision:
      'Your decision: where AI genuinely raises cryptographic risk today (secret leakage, implementation bugs, side-channel trace analysis) versus unverified mathematical-break claims.',
    takeaway:
      'Demonstrated AI gains hit software secrets, flawed implementations, and side-channel traces first — not the underlying hardness of ML-KEM or ML-DSA.',
    nextAction: {
      hubStep: { label: 'Review threat scenarios in Threats', href: '/threats' },
      ownToolsStep:
        'Audit CI/CD secret scanning, constant-time library choices, and HSM key-policy controls before treating AI cryptanalysis as an algorithm-replacement trigger.',
    },
  },

  // ── Applications (7) ───────────────────────────────────────────────────────
  'ai-security-pqc': {
    decision:
      'Your decision: how to protect long-lived training corpora, model weights, and autonomous agent credentials against harvest-now-decrypt-later and forged attestations.',
    takeaway:
      'Model weights and regulated training datasets often outlive classical key lifetimes; pair hybrid transport and ML-KEM key wrapping with verifiable ML-DSA agent and artifact signing.',
    nextAction: {
      hubStep: { label: 'Compare PQC-ready libraries in Migrate', href: '/migrate' },
      ownToolsStep:
        'Inventory where training data, model checkpoints, and agent tokens are encrypted or signed in your ML pipeline and record their retention windows.',
    },
  },
  'code-signing': {
    decision:
      'Your decision: how to transition software, container, and firmware signing pipelines from RSA/ECDSA to ML-DSA or hash-based signatures without breaking deployed verifiers.',
    takeaway:
      'Verifiers ship long before signers cut over; deploy dual-signing, Sigstore/OIDC transparency, and PQ-capable verification roots before retiring classical keys.',
    nextAction: {
      hubStep: {
        label: 'Test Firmware Signing in Playground',
        href: '/playground/firmware-signing',
      },
      ownToolsStep:
        'Inventory every signing key, timestamp authority, and deployed verifier in your release pipeline and check which verifiers can validate ML-DSA or LMS.',
    },
  },
  'digital-id': {
    decision:
      'Your decision: how to plan post-quantum readiness for EUDI Wallet credentials, issuer certificates, and qualified electronic signatures under eIDAS.',
    takeaway:
      'Wallet issuance, PID/EAA attestations, and QES rely on multi-party trust chains whose signature size and verifier constraints must be planned ahead of eIDAS/ETSI PQ profiles.',
    nextAction: {
      hubStep: { label: 'Explore the Digital ID playground', href: '/playground/digital-id' },
      ownToolsStep:
        'Map your wallet issuer, verifier, and TSP trust anchors against ETSI TS 119 312 / eIDAS Architecture Reference Framework PQ updates.',
    },
  },
  'iam-pqc': {
    decision:
      'Your decision: how to sequence OIDC, SAML, JWT, and directory (AD/LDAP) PQC migration without exceeding HTTP header, cookie, or token size limits.',
    takeaway:
      'ML-DSA signatures enlarge JWTs and SAML assertions significantly; test header budgets, token lifetimes, and IdP vendor roadmaps (Okta, Entra, Ping, ForgeRock) before switching signing algorithms.',
    nextAction: {
      hubStep: {
        label: 'Inspect PQ JWT sizes in Playground',
        href: '/playground/api-security-jwt',
      },
      ownToolsStep:
        'Measure current JWT/SAML header sizes across your API gateways and reverse proxies, and verify your IdP vendor’s ML-DSA signing roadmap.',
    },
  },
  'iot-pqc': {
    decision:
      'Your decision: which post-quantum signature and key-exchange mechanisms fit constrained RAM, flash, and radio budgets across your embedded device classes.',
    takeaway:
      'Constrained devices often verify firmware far more often than they sign; match LMS/ML-DSA verification, SUIT/COSE manifests, and DTLS 1.3/EDHOC to each MCU class and regulatory mandate (EU CRA, RED).',
    nextAction: {
      hubStep: { label: 'Check compliance deadlines in Compliance', href: '/compliance' },
      ownToolsStep:
        'Benchmark ML-DSA and LMS verification flash/RAM overhead on your target MCU and confirm whether deployed bootloaders can accept larger signatures.',
    },
  },
  'ot-pqc': {
    decision:
      'Your decision: how to protect brownfield industrial control systems under IEC 62443, NERC CIP, and NIS2 without violating deterministic real-time safety timing.',
    takeaway:
      'Retrofit OT security at zone/conduit boundaries, remote-access gateways, and PLC firmware signing first rather than forcing heavy PQ handshakes onto real-time field buses.',
    nextAction: {
      hubStep: { label: 'Review OT sector threats in Threats', href: '/threats' },
      ownToolsStep:
        'Map every IT-to-OT conduit, remote maintenance VPN, and PLC engineering workstation in your IEC 62443 zone diagram for boundary PQ upgrades.',
    },
  },
  'platform-eng-pqc': {
    decision:
      'Your decision: how to embed cryptographic discovery, PQ-safe IaC defaults, and OPA/Kyverno policy gates directly into your CI/CD delivery platform.',
    takeaway:
      'Treating cryptography as platform infrastructure — with automated CBOM generation, container signing upgrades, and admission policy gates — prevents quantum-vulnerable defaults from re-entering production.',
    nextAction: {
      hubStep: { label: 'Browse PQC DevOps tools in Migrate', href: '/migrate' },
      ownToolsStep:
        'Add a CI check that flags deprecated RSA/ECDSA defaults in Terraform/Helm templates and emits a baseline CBOM for your core services.',
    },
  },

  // ── Governance & Risk (10) ─────────────────────────────────────────────────
  'compliance-strategy': {
    decision:
      'Your decision: which post-quantum regulatory deadlines actually bind your jurisdictions and sectors versus voluntary guidance.',
    takeaway:
      'Separate binding national/sector mandates (CNSA 2.0 for NSS, EU/ANSSI/BSI guidance, DORA/NIS2) by legal scope before committing audit evidence and cutover dates.',
    nextAction: {
      hubStep: { label: 'Filter applicable frameworks in Compliance', href: '/compliance' },
      ownToolsStep:
        'Build an applicability matrix mapping each legal entity and regulated service to its governing authority and documented milestone dates.',
    },
  },
  'crypto-mgmt-modernization': {
    decision:
      'Your decision: how to move from one-off certificate firefighting to an iterative cryptographic posture program backed by a defensible business case.',
    takeaway:
      'Modernizing certificate, key, library, and software inventory pays immediate outage-reduction value today while creating the control plane required for PQC cutover.',
    nextAction: {
      hubStep: { label: 'Run the PQC Risk Assessment', href: '/assess' },
      ownToolsStep:
        'Inventory your certificate authorities, automated renewal coverage, and manual key rotations to quantify baseline operational risk.',
    },
  },
  'migration-program': {
    decision:
      'Your decision: how to sequence discovery, hybrid pilot, production cutover, and governance KPIs against real regulatory and hardware refresh cycles.',
    takeaway:
      'Aligning PQC milestones with existing HSM, PKI, and OS refresh cycles cuts rework and gives leadership measurable progress gates.',
    nextAction: {
      hubStep: { label: 'Check national milestones in Timeline', href: '/timeline' },
      ownToolsStep:
        'Overlay your organization’s 3–5 year hardware, PKI, and vendor contract renewal calendar against your target regulatory deadlines.',
    },
  },
  'pqc-business-case': {
    decision:
      'Your decision: how to frame PQC investment for the board using explicit assumptions, breach-cost ranges, and avoided emergency-migration costs.',
    takeaway:
      'Boards fund PQC when the business case ties long-lived asset exposure and regulatory milestones to phased budgets rather than speculative quantum arrival dates.',
    nextAction: {
      hubStep: { label: 'Open Business Tools calculators', href: '/business/tools' },
      ownToolsStep:
        'Document your sensitivity assumptions (data lifetime, refresh budget, compliance penalties) and review them with Finance and Legal before board submission.',
    },
  },
  'pqc-governance': {
    decision:
      'Your decision: who owns cryptographic policy, exception sign-off, and board-level KPI reporting across Security, Engineering, Procurement, and Legal.',
    takeaway:
      'Clear RACI ownership and a formal cryptographic standard prevent PQC migration from stalling between security advisory teams and system owners.',
    nextAction: {
      hubStep: { label: 'Explore Command Center worksheets', href: '/business' },
      ownToolsStep:
        'Draft a one-page PQC RACI naming executive sponsor, policy owner, exception approver, and system-owner reporting cadence.',
    },
  },
  'pqc-grc': {
    decision:
      'Your decision: how to connect board-level Key Risk Indicators, time-bound deferral exceptions, and SOC detection rules into one closed GRC loop.',
    takeaway:
      'A deferral exception is only auditable when it carries an expiry date, compensating control, and documented handoff to SOC monitoring.',
    nextAction: {
      hubStep: { label: 'Review compliance obligations', href: '/compliance' },
      ownToolsStep:
        'Add cryptographic algorithm and expiry fields to your existing risk/exception register and define how expired exceptions escalate to Security Operations.',
    },
  },
  'pqc-risk-management': {
    decision:
      'Your decision: how to rank systems for PQC migration using explicit asset lifetimes, exposure paths, and migration lead times rather than guesswork.',
    takeaway:
      'Editable likelihood-by-impact worksheets expose which assumptions drive priority so teams can update rankings as standards and vendor readiness change.',
    nextAction: {
      hubStep: { label: 'Run the guided PQC Assessment', href: '/assess' },
      ownToolsStep:
        'Score your top 10 business services on confidentiality lifetime, external exposure, and migration complexity in your enterprise risk tool.',
    },
  },
  'skills-team-structure': {
    decision:
      'Your decision: how to size core PQC program staffing and build a federated Crypto Champion network across application and infrastructure teams.',
    takeaway:
      'A small central cryptography team paired with trained domain champions scales discovery and remediation far better than centralizing every code change.',
    nextAction: {
      hubStep: { label: 'Browse role paths in Learn', href: '/learn' },
      ownToolsStep:
        'Nominate one Crypto Champion per platform/product domain and assign each a concrete discovery or pilot deliverable for the next quarter.',
    },
  },
  'vendor-risk': {
    decision:
      'Your decision: which contractual PQC clauses and verifiable product evidence to require from vendors instead of accepting marketing claims.',
    takeaway:
      'Distinguish published standards-based roadmaps and validated builds from unverified "quantum-ready" claims, and tie PQC milestones into procurement renewals.',
    nextAction: {
      hubStep: { label: 'Check vendor readiness in Migrate', href: '/migrate' },
      ownToolsStep:
        'Send a structured PQC evidence questionnaire (FIPS 203/204/205 support, hybrid TLS/PKCS#11 dates, FIPS 140-3 scope) to your tier-1 vendors before renewal.',
    },
  },
  'verification-closure': {
    decision:
      'Your decision: what observed production evidence proves classical cryptography is truly retired and ready for business-as-usual handover.',
    takeaway:
      'Policy sign-off alone does not close a migration; pair active endpoint scans, handshake telemetry, and key-revocation logs before retiring classical algorithms.',
    nextAction: {
      hubStep: { label: 'Review your readiness Report', href: '/report' },
      ownToolsStep:
        'Define exit criteria (zero classical-only TLS handshakes on in-scope endpoints, legacy CA revocation, ongoing drift alerts) in your closure checklist.',
    },
  },

  // ── Hardware Infrastructure (13) ───────────────────────────────────────────
  'acvp-lab-workflow': {
    decision:
      'Your decision: how to plan ACVP capability registration, vector testing, and negative testing without overstating what an adapter test proves.',
    takeaway:
      'ACVP validates algorithm implementations via prompt/response vector sets; passing KATs or a PKCS#11 adapter check is not a CMVP module certificate.',
    nextAction: {
      hubStep: {
        label: 'Explore Algorithm validation in Algorithms',
        href: '/algorithms?tab=validation',
      },
      ownToolsStep:
        'Review your lab’s ACVP capability JSON and separate algorithm-validation evidence from full module-boundary CMVP testing.',
    },
  },
  'cc-eucc-certification': {
    decision:
      'Your decision: how Common Criteria (CC:2022), EUCC, and eIDAS Protection Profiles scope post-quantum claims for certified hardware and QSCDs.',
    takeaway:
      'A CC or EUCC certificate only covers the Security Target and Protection Profile evaluated; adding PQC requires checking whether PQ mechanisms are in scope or deferred.',
    nextAction: {
      hubStep: { label: 'Browse certification standards in Library', href: '/library' },
      ownToolsStep:
        'Read the Security Target (ST) of every certified HSM or smart card in your estate to verify whether PQC algorithms are inside the evaluated TOE.',
    },
  },
  'confidential-computing': {
    decision:
      'Your decision: how TEEs (SGX, TDX, SEV-SNP, CCA, Nitro) interact with post-quantum remote attestation, memory encryption, and HSM root keys.',
    takeaway:
      'Symmetric memory encryption in TEEs is relatively quantum-resilient, but remote attestation chains and key-provisioning protocols rely on public-key signatures that must migrate to PQC.',
    nextAction: {
      hubStep: { label: 'Run the TEE Channel playground', href: '/playground/tee-channel' },
      ownToolsStep:
        'Inspect your TEE attestation verification chain and confirm how hardware vendor root certificates will transition to PQ or hybrid signatures.',
    },
  },
  'crypto-product-certification': {
    decision:
      'Your decision: how to read FIPS 140-3, Common Criteria/EUCC, and PCI certificates by scope first rather than assuming a security level implies PQC coverage.',
    takeaway:
      'Certification scope defines which algorithms, firmware versions, and modes are actually validated; a Level 3 badge does not prove PQC is in approved mode.',
    nextAction: {
      hubStep: { label: 'Inspect certified products in Migrate', href: '/migrate' },
      ownToolsStep:
        'Pull the public Security Policy or Security Target for each validated cryptographic module you operate and verify exact firmware version and approved PQC algorithms.',
    },
  },
  'fips-140-3-certification': {
    decision:
      'Your decision: how to plan around CMVP validation queues, algorithm-vs-module boundaries, and approved-mode rules when adopting PQC modules.',
    takeaway:
      'CAVP/ACVP algorithm validation is only one input to a FIPS 140-3 CMVP certificate; check the module’s Security Policy and active CMVP queue status before committing compliance dates.',
    nextAction: {
      hubStep: { label: 'Check FIPS validation status in Migrate', href: '/migrate' },
      ownToolsStep:
        'Verify your target HSM or crypto library’s CMVP certificate number, module version, and FIPS 203/204/205 approved-mode listing on NIST CSRC.',
    },
  },
  'homomorphic-encryption': {
    decision:
      'Your decision: when homomorphic encryption (BFV, BGV, CKKS, TFHE) fits a privacy problem versus when TEEs, MPC, or standard PQC encryption is more practical.',
    takeaway:
      'FHE enables computation on encrypted data under lattice assumptions, but multiplicative depth, noise growth, and latency restrict it to targeted high-value workloads.',
    nextAction: {
      hubStep: { label: 'Compare PQC algorithms in Algorithms', href: '/algorithms' },
      ownToolsStep:
        'Benchmark circuit depth, precision tolerance, and acceptable latency on a representative workload before committing to FHE in production.',
    },
  },
  'hsm-pqc': {
    decision:
      'Your decision: how to plan HSM firmware upgrades, PKCS#11 v3.2 support, and key-ceremony procedures for ML-KEM, ML-DSA, and stateful/stateless hash signatures.',
    takeaway:
      'HSM PQC readiness depends on hardware generation, firmware branch, PKCS#11 v3.2 APIs, and FIPS 140-3 scope — not just a vendor roadmap slide.',
    nextAction: {
      hubStep: { label: 'Try the PKCS#11 HSM playground', href: '/playground/hsm' },
      ownToolsStep:
        'Check each production HSM’s hardware model, current firmware, PKCS#11 v3.2 support date, and FIPS 140-3 PQ validation timeline with your vendor.',
    },
  },
  'kms-pqc': {
    decision:
      'Your decision: how to adopt ML-KEM envelope encryption, hybrid key wrapping, and cross-provider key rotation across cloud and on-prem KMS.',
    takeaway:
      'Envelope encryption lets you upgrade key-wrapping protection to ML-KEM or hybrid KEMs without re-encrypting petabytes of symmetric AES-256 data keys at once.',
    nextAction: {
      hubStep: {
        label: 'Run Envelope Encryption in Playground',
        href: '/playground/envelope-encrypt',
      },
      ownToolsStep:
        'Map which KMS keys wrap long-lived data encryption keys (DEKs) and test your cloud KMS provider’s PQ/hybrid key-wrapping APIs in staging.',
    },
  },
  'pci-certification': {
    decision:
      'Your decision: what PCI PTS HSM approvals (including v5.0) and payment operating stacks (PIN, P2PE, KMO) currently require — and do not yet require — for PQC.',
    takeaway:
      'PCI PTS HSM approval validates physical and logical payment-device security rather than mandating PQC today. Start with Cryptographic Product Certification: Fundamentals for what every scheme shares; FIPS 140-3 is covered in FIPS 140-3 Certification.',
    nextAction: {
      hubStep: { label: 'Filter payment standards in Compliance', href: '/compliance' },
      ownToolsStep:
        'Verify your payment HSMs’ PCI PTS expiry dates and confirm with your acquirer/card schemes when PQC key-block or key-exchange milestones take effect.',
    },
  },
  'pqc-hw-acceleration': {
    decision:
      'Your decision: when CPU SIMD/crypto extensions already meet your PQC throughput budget versus when FPGA, GPU, or HSM acceleration is actually justified.',
    takeaway:
      'Modern CPU SIMD implementations of ML-KEM and ML-DSA are fast enough for most enterprise workloads; measure real bottleneck profiles before buying specialized PQC hardware.',
    nextAction: {
      hubStep: { label: 'Compare algorithm performance in Algorithms', href: '/algorithms' },
      ownToolsStep:
        'Benchmark ML-KEM and ML-DSA handshakes/signatures on your actual production CPU architecture with OpenSSL 3.5+ before scoping hardware offloads.',
    },
  },
  'pqc-implementation-security': {
    decision:
      'Your decision: what constant-time, Fujisaki-Okamoto implicit-rejection, masking, and TVLA evidence to require from a PQC implementation.',
    takeaway:
      'Lattice and hash-based schemes are still vulnerable to timing, power, and fault attacks if implemented carelessly; require verified constant-time code and side-channel testing.',
    nextAction: {
      hubStep: { label: 'Explore algorithm security notes in Algorithms', href: '/algorithms' },
      ownToolsStep:
        'Confirm your chosen PQC library enforces constant-time operations, implicit rejection for ML-KEM decapsulation, and independent side-channel review.',
    },
  },
  qkd: {
    decision:
      'Your decision: where Quantum Key Distribution (BB84 + hybrid KDF) makes narrow point-to-point sense versus where standardized PQC is required by national cyber authorities.',
    takeaway:
      'QKD requires dedicated optical channels, still needs authenticated classical/PQC channels to prevent MITM attacks, and is not a drop-in replacement for FIPS 203/204/205.',
    nextAction: {
      hubStep: { label: 'Review national authority guidance in Library', href: '/library' },
      ownToolsStep:
        'Check your national cyber authority’s published position (NSA, NCSC, ANSSI, BSI) before approving QKD spend over standardized PQC.',
    },
  },
  'secure-boot-pqc': {
    decision:
      'Your decision: how to migrate UEFI Secure Boot (PK/KEK/db), TPM 2.0 attestation, and DICE hardware roots of trust to ML-DSA or LMS.',
    takeaway:
      'Hardware roots of trust live for the lifetime of the board; verify silicon ROM support for ML-DSA/LMS and plan PK/KEK/db key-enrollment updates during hardware refresh.',
    nextAction: {
      hubStep: { label: 'Try the TPM 2.0 Playground', href: '/playground/tpm-playground' },
      ownToolsStep:
        'Audit server and endpoint firmware vendors for UEFI Secure Boot PQC support and TPM 2.0 ML-DSA/LMS roadmap commitments before next fleet refresh.',
    },
  },

  // ── Industries (15) ────────────────────────────────────────────────────────
  '5g-security': {
    decision:
      'Your decision: how to plan post-quantum upgrades for 3GPP SUCI concealment, 5G-AKA provisioning, and core-network TLS/IPsec interfaces.',
    takeaway:
      'SUCI protects subscriber identity over the air using ECIES today; track 3GPP SA3 PQ study items while upgrading core-network SBA TLS and roaming links first.',
    nextAction: {
      hubStep: { label: 'Run the 5G SUCI Flow playground', href: '/playground/suci-flow' },
      ownToolsStep:
        'Inventory 5G core SBA TLS endpoints, SIM/eSIM provisioning roots, and roaming IPX links to separate immediate core PQ upgrades from 3GPP Release-dependent air-interface changes.',
    },
  },
  'aerospace-pqc': {
    decision:
      'Your decision: how to balance multi-decade aircraft/satellite lifecycles, rad-hardened avionics, link budgets, and DO-326A/ITAR constraints in PQC planning.',
    takeaway:
      'Avionics and satellite buses cannot be swapped rapidly; prioritize ground-segment gateways, mission-data links, and certifiable crypto-agile software loads for next-gen platforms.',
    nextAction: {
      hubStep: { label: 'Review aerospace threat scenarios', href: '/threats' },
      ownToolsStep:
        'Map ground-to-air and satellite telemetry link MTU budgets and certification recertification gates (DO-326A/ED-202A) for each fleet program.',
    },
  },
  'automotive-pqc': {
    decision:
      'Your decision: how to plan V2X PKI, OTA firmware signing, in-vehicle HSMs, and digital car keys across 15–20 year vehicle lifecycles and ISO 26262 safety limits.',
    takeaway:
      'Vehicles built today will operate into the 2040s; prioritize PQ-capable OTA verification roots and crypto-agile HSM/gateway architectures on upcoming ECU platforms.',
    nextAction: {
      hubStep: { label: 'Inspect automotive standards in Compliance', href: '/compliance' },
      ownToolsStep:
        'Review ECU HSM flash/verify budgets and OTA root-key rotation capabilities with Tier-1 suppliers ahead of next vehicle platform freeze.',
    },
  },
  'custody-governance': {
    decision:
      'Your decision: how to evaluate digital-asset custody authority controls, jurisdiction rules, and what SOC 1/2, ISAE 3000, insurance, and proof-of-reserves reports actually establish.',
    takeaway:
      'Assurance reports and proof-of-reserves prove only their stated scope and point-in-time criteria — never complete signing-authority safety or PQ readiness.',
    nextAction: {
      hubStep: { label: 'Explore compliance frameworks', href: '/compliance' },
      ownToolsStep:
        'Check your custody provider’s SOC 1/2 or ISAE 3402 scope, exclusion carve-outs, and signing-authority quorum rules against your governance policy.',
    },
  },
  'custody-lifecycle-ops': {
    decision:
      'Your decision: how to run key ceremonies, DKG/share refresh, monitoring, disaster recovery, and safe decommissioning when on-chain keys cannot be revoked.',
    takeaway:
      'Because blockchain keys cannot be revoked like X.509 certificates, operational custody depends on airtight ceremony evidence, share-refresh discipline, and tested recovery drills.',
    nextAction: {
      hubStep: {
        label: 'Explore Digital Assets flow in Playground',
        href: '/playground/bitcoin-flow',
      },
      ownToolsStep:
        'Audit your key-ceremony runbooks, share-backup custody separation, and emergency sweep procedures for every production wallet tier.',
    },
  },
  'custody-pqc-migration': {
    decision:
      'Your decision: which parts of digital-asset custody you can upgrade to PQC now (platform TLS, KMS/HSM wrapping, enclave attestation) versus what depends on chain-level PQ signatures.',
    takeaway:
      'Separate platform-controlled cryptography (upgradable today) from chain-controlled transaction signatures (dependent on L1/L2 protocol upgrades and PQ smart accounts).',
    nextAction: {
      hubStep: { label: 'Try the Token Migration playground', href: '/playground/token-migration' },
      ownToolsStep:
        'Split your custody crypto inventory into platform-controlled layers and chain-controlled address/signature types, and avoid unnecessary public-key exposure on-chain.',
    },
  },
  'custody-threats-controls': {
    decision:
      'Your decision: which combinations of clear signing, policy engines, MPC, and HSM controls stop unauthorized signing across human and AI-agent workflows.',
    takeaway:
      'No single technology (HSM, MPC, or enclave) stops blind-signing compromise alone; combine independent policy enforcement, clear-signing verification, and hardware isolation.',
    nextAction: {
      hubStep: { label: 'Review threat models in Threats', href: '/threats' },
      ownToolsStep:
        'Walk your highest-value signing path end-to-end to verify where transaction payloads are parsed and whether any single compromised host can spoof clear-signing output.',
    },
  },
  'digital-assets': {
    decision:
      'Your decision: how elliptic-curve public-key exposure differs across Bitcoin, Ethereum, and Solana and what that means for institutional custody risk.',
    takeaway:
      'Address reuse and exposed public keys create distinct quantum exposure windows across chains; understand each chain’s signature scheme and custody architecture before setting migration policy.',
    nextAction: {
      hubStep: { label: 'Run the Bitcoin Flow playground', href: '/playground/bitcoin-flow' },
      ownToolsStep:
        'Audit institutional wallet policies for address reuse, public-key exposure, and chain-upgrade monitoring across every supported network.',
    },
  },
  'emv-payment-pqc': {
    decision:
      'Your decision: how to coordinate EMV card authentication, tokenization, acquiring, interbank rails, and bank key blocks as one unified migration plan.',
    takeaway:
      'Payment ecosystems span issuers, acquirers, schemes, and HSM key blocks; upgrade interbank transport and HSM key-management rails first while tracking EMVCo PQ specifications.',
    nextAction: {
      hubStep: { label: 'Filter financial mandates in Compliance', href: '/compliance' },
      ownToolsStep:
        'Map your card-issuing, acquiring, and interbank settlement interfaces to their governing scheme/network PQ roadmaps and HSM TR-31 key-block lifecycles.',
    },
  },
  'energy-utilities-pqc': {
    decision:
      'Your decision: how to migrate substations, SCADA control centers, AMI smart meters, and DER gateways under strict latency, MTU, and 15–25 year field lifecycles.',
    takeaway:
      'Field devices cannot be forklift-replaced overnight; protect control-center trunks, remote gateways, and firmware signing first while specifying PQ-ready hardware for new meter/IED tenders.',
    nextAction: {
      hubStep: { label: 'Review energy sector threats', href: '/threats' },
      ownToolsStep:
        'Insert PQC firmware-verification and gateway-upgrade requirements into upcoming AMI, IED, and substation procurement specifications.',
    },
  },
  'government-defense-pqc': {
    decision:
      'Your decision: how CNSA 2.0 mandates, CSfC, Federal PKI profiles, and CISA product categories apply to National Security Systems versus civilian/contractor environments.',
    takeaway:
      'CNSA 2.0 sets binding dates for National Security Systems while OMB/CISA guidance shapes civilian agencies and contractors — verify which authority governs each system before setting deadlines.',
    nextAction: {
      hubStep: { label: 'Check federal milestones in Timeline', href: '/timeline' },
      ownToolsStep:
        'Classify each government or contractor workload (NSS vs. federal civilian vs. commercial) and map its applicable CNSA 2.0 / OMB M-23-02 / CISA procurement date.',
    },
  },
  'healthcare-pqc': {
    decision:
      'Your decision: how to prioritize lifelong patient/biometric records, pharma IP, and long-lived medical devices for post-quantum protection.',
    takeaway:
      'Genomic, biometric, and clinical trial data have decades-long confidentiality needs (high HNDL exposure), while legacy medical devices require network-segmentation and gateway protection.',
    nextAction: {
      hubStep: { label: 'Review healthcare threat scenarios', href: '/threats' },
      ownToolsStep:
        'Identify clinical research, EHR archive, and partner-transfer pipelines carrying lifelong patient or IP data and prioritize hybrid TLS and ML-KEM archival wrapping.',
    },
  },
  'media-drm-pqc': {
    decision:
      'Your decision: how AACS, CI Plus, streaming DRM, and C2PA Content Credentials depend on public-key primitives and what NIST IR 8547 means for their transition.',
    takeaway:
      'Content provenance (C2PA) faces long-term signature verification needs, while streaming DRM relies on hardware root-of-trust and license-server transport upgrades.',
    nextAction: {
      hubStep: { label: 'Check standards references in Library', href: '/library' },
      ownToolsStep:
        'Separate license-delivery TLS (upgradable via CDN/origin gateways today) from device-bound DRM roots and C2PA signing certificates in your media roadmap.',
    },
  },
  'software-supply-chain-pqc': {
    decision:
      'Your decision: how to plan post-quantum upgrades across Sigstore, TUF/Uptane, SLSA v1.2, in-toto, X.509, OpenPGP, and SUIT when verifiers are already deployed.',
    takeaway:
      'Supply-chain security breaks if signers switch before verifiers; map every signature link from commit to runtime verifier and stage dual-signing where verifiers lag.',
    nextAction: {
      hubStep: {
        label: 'Try Supply Chain Signing in Playground',
        href: '/playground/sbx-supply-chain-signing',
      },
      ownToolsStep:
        'Trace one production artifact from source commit to deployed runtime and list every signature format and verifier version along that chain.',
    },
  },
  'trust-services-pqc': {
    decision:
      'Your decision: how to keep qualified and advanced signatures verifiable for 30+ years using ETSI PQ suites, timestamping, and long-term validation (LTV) re-timestamping.',
    takeaway:
      'Long-term signature validity depends on timely re-timestamping and archiving revocation evidence before the original signature algorithm is deprecated.',
    nextAction: {
      hubStep: { label: 'Review ETSI standards in Library', href: '/library' },
      ownToolsStep:
        'Verify your archive timestamping authority (TSA) policy and test re-timestamping workflows for long-lived signed contracts and regulatory records.',
    },
  },

  // ── Protocols (10) ─────────────────────────────────────────────────────────
  'api-security-jwt': {
    decision:
      'Your decision: how to adopt ML-DSA signing and ML-KEM key agreement in JWS/JWE and OAuth 2.0 tokens without breaking header-size or latency limits.',
    takeaway:
      'ML-DSA JWS signatures are kilobytes rather than dozens of bytes; test gateway header caps, use compact claims or reference tokens where needed, and stage hybrid key rollover.',
    nextAction: {
      hubStep: {
        label: 'Run API Security & JWT in Playground',
        href: '/playground/api-security-jwt',
      },
      ownToolsStep:
        'Measure max HTTP header limits across your CDN, WAF, and API gateways and test ML-DSA-44/65 JWT verification latency in a staging service.',
    },
  },
  'dnssec-pqc': {
    decision:
      'Your decision: how to evaluate DNSSEC ML-DSA-44 (algorithm 18) packet-size and fragmentation trade-offs while tracking resolver and registry readiness.',
    takeaway:
      'Larger PQ DNSSEC signatures push responses toward UDP/TCP fallback limits; test resolver behavior and track registry/IANA readiness before signing production zones.',
    nextAction: {
      hubStep: {
        label: 'Compare protocol support in Algorithms',
        href: '/algorithms?tab=protocol-support',
      },
      ownToolsStep:
        'Verify DNS over TCP support and EDNS0 buffer handling across your authoritative DNS and recursive resolvers before piloting PQ DNSSEC.',
    },
  },
  'email-signing': {
    decision:
      'Your decision: how to migrate S/MIME (CMS + RFC 9629 KEMRecipientInfo) and OpenPGP (RFC 9980) for confidential email and signed documents.',
    takeaway:
      'RFC 9629 adds KEM-based encryption to CMS/S/MIME and RFC 9980 defines OpenPGP PQC profiles; upgrade mail gateways and archive-key wrapping before client-wide rollout.',
    nextAction: {
      hubStep: { label: 'Run Email Signing in Playground', href: '/playground/email-signing' },
      ownToolsStep:
        'Inventory S/MIME and OpenPGP gateways, client versions, and encrypted mail archives to identify which systems support RFC 9629 / RFC 9980.',
    },
  },
  'mls-group-messaging': {
    decision:
      'Your decision: how Messaging Layer Security (RFC 9420) uses HPKE for scalable group key establishment and where PQ KEM/signature cipher suites fit.',
    takeaway:
      'MLS delivers forward secrecy and conditional post-compromise security at group scale; upgrading its HPKE KEM and leaf signature suites protects group messaging against HNDL.',
    nextAction: {
      hubStep: {
        label: 'Run MLS Group Messaging in Playground',
        href: '/playground/mls-group-messaging',
      },
      ownToolsStep:
        'Check your messaging client/server SDK’s RFC 9420 cipher-suite support and plan how leaf signature keys are stored (OS keystore or PKCS#11 token).',
    },
  },
  'network-security-pqc': {
    decision:
      'Your decision: how to prepare NGFWs, IDS/IPS, and TLS-inspection appliances for larger hybrid ML-KEM ClientHellos and PQ certificate chains.',
    takeaway:
      'Middleboxes that assume single-packet TLS ClientHellos or small RSA certificates can drop hybrid PQ handshakes; test inspection appliances before enabling hybrid TLS enterprise-wide.',
    nextAction: {
      hubStep: { label: 'Check appliance readiness in Migrate', href: '/migrate' },
      ownToolsStep:
        'Run a hybrid X25519MLKEM768 TLS handshake through your staging NGFW/proxy/DPI stack and log any fragmentation or inspection failures.',
    },
  },
  'pki-enrollment-protocols': {
    decision:
      'Your decision: how to configure EST (RFC 7030) and CMP (RFC 9810) for automated ML-DSA and KEM-key certificate enrollment.',
    takeaway:
      'CMP (RFC 9810) natively supports KEM proof-of-possession and automated enterprise CA enrollment; test enrollment flows in a lab CA before automating fleet cutover.',
    nextAction: {
      hubStep: { label: 'Run PKI Enrollment in Playground', href: '/playground/pki-enrollment' },
      ownToolsStep:
        'Verify whether your enterprise CA and ACME/EST/CMP clients support ML-DSA CSRs and larger certificate payloads in your staging PKI.',
    },
  },
  'pqc-testing-validation': {
    decision:
      'Your decision: how to combine passive crypto discovery, active endpoint scanning, interoperability testing, and benchmarking into a repeatable PQC test program.',
    takeaway:
      'Passive discovery finds undocumented traffic while active scanning verifies negotiated cipher suites; both are needed to confirm real hybrid/PQC behavior in production.',
    nextAction: {
      hubStep: { label: 'Browse PQC scanning tools in Migrate', href: '/migrate' },
      ownToolsStep:
        'Run an active TLS cipher-suite scan against your external endpoints and a passive capture in staging to establish your baseline before enabling hybrid key exchange.',
    },
  },
  'tls-basics': {
    decision:
      'Your decision: how TLS 1.3 key exchange, certificate authentication, and hybrid ML-KEM groups work together so you can deploy hybrid TLS safely.',
    takeaway:
      'Enabling hybrid X25519MLKEM768 key exchange in TLS 1.3 mitigates HNDL immediately without waiting for public WebPKI PQ certificates.',
    nextAction: {
      hubStep: { label: 'Run the TLS Simulator in Playground', href: '/playground/tls-simulator' },
      ownToolsStep:
        'Enable X25519MLKEM768 in a staging TLS 1.3 ingress/load balancer and verify handshake completion, packet count, and latency from real clients.',
    },
  },
  'vpn-pqc': {
    decision:
      'Your decision: how to enable hybrid ML-KEM key exchange in IKEv2 VPNs and WireGuard (Rosenpass) without breaking MTU or peer compatibility.',
    takeaway:
      'IKEv2 and WireGuard require verifying fragmentation/intermediate-exchange support on both peers.',
    nextAction: {
      hubStep: { label: 'Run the VPN/IPsec Simulator in Playground', href: '/playground/vpn-sim' },
      ownToolsStep: 'Test IKEv2 fragmentation/RFC 9370 support on your staging VPN concentrators.',
    },
  },
  'ssh-pqc': {
    decision:
      'Your decision: how to move SSH to hybrid ML-KEM key exchange (`mlkem768x25519-sha256`), and when to change host and user keys.',
    takeaway: 'OpenSSH already ships hybrid ML-KEM key exchange by default in recent releases.',
    nextAction: {
      hubStep: {
        label: 'Run the PQC SSH Simulator in Playground',
        href: '/playground/pqc-ssh-sim',
      },
      ownToolsStep: 'Check your OpenSSH server/client versions for `mlkem768x25519-sha256`.',
    },
  },
  'web-gateway-pqc': {
    decision:
      'Your decision: how to roll out hybrid TLS termination, certificate lifecycle automation, and origin-to-edge encryption across CDNs, WAFs, and load balancers.',
    takeaway:
      'Upgrading edge TLS termination protects user-to-edge traffic quickly, but end-to-end HNDL protection also requires hybrid TLS on the edge-to-origin leg.',
    nextAction: {
      hubStep: { label: 'Check CDN/WAF readiness in Migrate', href: '/migrate' },
      ownToolsStep:
        'Verify whether hybrid ML-KEM is enabled on both client-to-CDN and CDN-to-origin connections for your public web portals.',
    },
  },

  // ── Role Guides (7) ────────────────────────────────────────────────────────
  'arch-quantum-impact': {
    decision:
      'Your decision: which cross-cutting architecture choices (KMS, HSM, PKI, hybrid transport, crypto-agility) must be locked in before teams start individual migrations.',
    takeaway:
      'Architecture decisions made during routine platform refreshes determine whether PQC migration is a smooth configuration change or a costly multi-year rewrite.',
    nextAction: {
      hubStep: { label: 'Open the Architect Role Board', href: '/?persona=architect' },
      ownToolsStep:
        'Update your enterprise architecture standards to require crypto-agile abstractions and hybrid TLS/KEM support on all new platform designs.',
    },
  },
  'cert-quantum-impact': {
    decision:
      'Your decision: how FIPS 140-2 Historical retirement, CMVP/ACVP PQC testing, ESV entropy validation, EUCC, and PCI PTS v5.0 change your product certification roadmap.',
    takeaway:
      'Certification lead times often exceed engineering lead times; lock in lab slots, algorithm-vs-module scope, and entropy evidence early.',
    nextAction: {
      hubStep: { label: 'Open the Certification Role Board', href: '/?persona=cert-engineer' },
      ownToolsStep:
        'Build a certification dependency schedule mapping each module’s FIPS 140-3, ESV, and EUCC/PCI target dates against vendor firmware delivery.',
    },
  },
  'dev-quantum-impact': {
    decision:
      'Your decision: which cryptographic APIs, key/signature buffer sizes, and dependency upgrades in your codebase need changes for PQC.',
    takeaway:
      'Most application regressions come from hardcoded key/signature sizes, pinned legacy libraries, or unabstracted crypto calls rather than complex PQC math.',
    nextAction: {
      hubStep: { label: 'Try OpenSSL Studio', href: '/openssl' },
      ownToolsStep:
        'Scan your repositories for hardcoded RSA/ECDSA key-size assumptions and upgrade crypto dependencies to PQC-capable releases in a staging branch.',
    },
  },
  'exec-quantum-impact': {
    decision:
      'Your decision: how to set an executive mandate, fund phased PQC readiness, and oversee regulatory milestones without buying hype.',
    takeaway:
      'Executive oversight succeeds when it names an accountable owner, ties PQC milestones to real long-lived asset risk and procurement renewals, and demands verifiable evidence.',
    nextAction: {
      hubStep: { label: 'Open the Executive Role Board', href: '/?persona=executive' },
      ownToolsStep:
        'Approve a scoped discovery charter covering your top 3 business services (public portals, records archiving and retrieval, and software signing) with a 90-day readout.',
    },
  },
  'ops-quantum-impact': {
    decision:
      'Your decision: how to adapt certificate automation, fleet OS/SSH/VPN upgrades, and telemetry monitoring for larger PQ keys and hybrid handshakes.',
    takeaway:
      'Operational PQC migration is primarily a fleet-hygiene, automation, and observability challenge — test failover, packet sizes, and rollback playbooks before broad rollout.',
    nextAction: {
      hubStep: { label: 'Open the Ops Role Board', href: '/?persona=ops' },
      ownToolsStep:
        'Verify automated certificate rotation and SSH/TLS version inventory across your fleet, then add hybrid-handshake telemetry to your monitoring dashboards.',
    },
  },
  'research-quantum-impact': {
    decision:
      'Your decision: how to protect long-lived research datasets and publication integrity while tracking open PQC research frontiers.',
    takeaway:
      'Research datasets often require decades of confidentiality and verifiable provenance; apply standardized PQC to research infrastructure today while evaluating emerging schemes carefully.',
    nextAction: {
      hubStep: { label: 'Browse primary specs in Library', href: '/library' },
      ownToolsStep:
        'Review data-management plans for multi-decade research archives and ensure grant/institutional storage uses quantum-resilient key wrapping and signed checksums.',
    },
  },
  'talking-about-pqc': {
    decision:
      'Your decision: how to communicate PQC timelines, product claims, and certificate scope accurately across sales, marketing, procurement, policy, and press.',
    takeaway:
      'Avoid vague "quantum-proof" claims; state the exact standard (FIPS 203/204/205), deployment scope (hybrid vs. pure), and what a validation certificate actually covers.',
    nextAction: {
      hubStep: { label: 'Verify official milestones in Timeline', href: '/timeline' },
      ownToolsStep:
        'Audit your external PQC web copy, RFP responses, and customer briefings to replace "quantum-proof" language with exact standards and scope statements.',
    },
  },

  // ── Software Infrastructure (10) ───────────────────────────────────────────
  'cloud-pqc': {
    decision:
      'Your decision: where your cloud provider manages PQC (edge TLS, service endpoints) versus where you remain responsible (BYOK/HYOK, origin TLS, app-layer encryption).',
    takeaway:
      'Shared responsibility applies to PQC: verify provider-managed edge support separately from customer-managed KMS keys, SaaS integrations, and origin-to-edge links.',
    nextAction: {
      hubStep: { label: 'Compare cloud PQC support in Migrate', href: '/migrate' },
      ownToolsStep:
        'Draw a shared-responsibility table for AWS/Azure/GCP/SaaS workloads listing which cryptographic hops are provider-managed versus customer-configured.',
    },
  },
  'crypto-dev-apis': {
    decision:
      'Your decision: which cryptographic provider/API layer (JCA/JCE, OpenSSL EVP, PKCS#11, CNG, Bouncy Castle) gives your language stack clean PQC agility.',
    takeaway:
      'Using provider-based APIs (EVP, JCA, PKCS#11 v3.2) isolates business logic from algorithm changes so ML-KEM and ML-DSA can be enabled via configuration rather than rewrites.',
    nextAction: {
      hubStep: { label: 'Experiment in OpenSSL Studio', href: '/openssl' },
      ownToolsStep:
        'Audit your primary language runtimes to confirm minimum versions supporting FIPS 203/204/205 providers and wrap direct primitive calls behind an internal interface.',
    },
  },
  'web-crypto-pqc': {
    decision:
      'Your decision: when a web app can use the browser or runtime Web Cryptography API for ML-KEM and ML-DSA, and when it needs a pinned, test-vector-checked JavaScript fallback.',
    takeaway:
      'Native Web Crypto support for ML-KEM and ML-DSA is arriving runtime by runtime, so detect it at run time, fall back to a pinned library that passes the same known-answer tests, and keep keys and sizes inside your protocol budget.',
    nextAction: {
      hubStep: {
        label: 'Check your runtime in the workshop',
        href: '/learn/web-crypto-pqc?tab=workshop',
      },
      ownToolsStep:
        'List every browser and server runtime your web app supports, record which ones expose ML-KEM or ML-DSA natively, and pin the fallback library version for the rest.',
    },
  },
  'database-encryption-pqc': {
    decision:
      'Your decision: how to protect long-lived database backups and TDE key hierarchies with ML-KEM/hybrid key wrapping without disrupting live query performance.',
    takeaway:
      'Database TDE already uses symmetric AES-256 for data pages; focus PQC upgrades on KMS/HSM key-encryption keys (KEKs), backup archives, and client-to-DB TLS connections.',
    nextAction: {
      hubStep: {
        label: 'Run Envelope Encryption in Playground',
        href: '/playground/envelope-encrypt',
      },
      ownToolsStep:
        'Verify your database TDE key-wrapping chain (BYOK/HYOK), backup retention period, and client-to-DB TLS configuration across production clusters.',
    },
  },
  'merkle-tree-certs': {
    decision:
      'Your decision: how Merkle Tree Certificates (MTC) reduce post-quantum TLS handshake bloat compared to traditional X.509 certificate chains.',
    takeaway:
      'Replacing multiple multi-kilobyte PQ signatures in an X.509 chain with compact Merkle inclusion proofs sharply cuts handshake overhead for WebPKI at scale.',
    nextAction: {
      hubStep: {
        label: 'Build proofs in Merkle Proof playground',
        href: '/playground/merkle-proof',
      },
      ownToolsStep:
        'Track IETF PLANTS / browser-vendor MTC trials alongside your existing WebPKI certificate automation roadmap.',
    },
  },
  'os-pqc': {
    decision:
      'Your decision: how to manage OS-level crypto policies (OpenSSL, GnuTLS, SChannel), SSH host keys, package signing (RPM/DEB), and FIPS mode for PQC.',
    takeaway:
      'OS crypto-policy profiles control dozens of services at once; test PQC-enabled OS releases and FIPS-mode interactions in staging before fleet-wide upgrades.',
    nextAction: {
      hubStep: { label: 'Check OS crypto support in Migrate', href: '/migrate' },
      ownToolsStep:
        'Audit your fleet’s OS versions and crypto-policy settings (`update-crypto-policies`, OpenSSL config, SChannel) to identify EOL systems blocking hybrid TLS/SSH.',
    },
  },
  'pki-workshop': {
    decision:
      'Your decision: how to design and test post-quantum CA hierarchies, certificate profiles, and revocation/validity lifecycles before re-issuing enterprise certificates.',
    takeaway:
      'PQ certificates and CRLs/OCSP responses are substantially larger; test root/intermediate chain sizes, short-lived certificates, and client compatibility in a dedicated lab PKI first.',
    nextAction: {
      hubStep: {
        label: 'Build chains in the PKI Workshop playground',
        href: '/playground/pki-workshop',
      },
      ownToolsStep:
        'Stand up an isolated lab PKI issuing ML-DSA certificates and test your top internal clients, load balancers, and Java/Go/OpenSSL trust stores against it.',
    },
  },
  'secrets-management-pqc': {
    decision:
      'Your decision: how to evaluate secrets managers (Vault transit, Kubernetes secrets, CI/CD vaults) and where application-side ML-KEM envelopes add protection.',
    takeaway:
      'Secrets managers protect short-lived runtime credentials and transit wrapping keys; prioritize hybrid TLS to the vault, PQ seal/transit key upgrades, and automated rotation.',
    nextAction: {
      hubStep: { label: 'Compare secrets tools in Migrate', href: '/migrate' },
      ownToolsStep:
        'Review your secrets manager’s transport TLS, auto-unseal KMS key type, and transit-engine PQC roadmap, and test secret rotation automation in staging.',
    },
  },
  'slh-dsa': {
    decision:
      'Your decision: when to choose FIPS 205 SLH-DSA (stateless hash-based signatures) over ML-DSA and how to pick between `-s` (small) and `-f` (fast) parameter sets.',
    takeaway:
      'SLH-DSA relies solely on hash-function security with no state-management risk, trading larger signatures and slower signing for conservative long-term assurance (roots, firmware).',
    nextAction: {
      hubStep: { label: 'Run SLH-DSA in Playground', href: '/playground/slh-dsa' },
      ownToolsStep:
        'Evaluate SLH-DSA parameter sets (`128s`/`128f`/`256s`) for offline root CAs or long-lived firmware roots where signing is infrequent and lattice-independent assurance matters.',
    },
  },
  'soc-implementation-pqc': {
    decision:
      'Your decision: which five SOC detection use cases (hybrid downgrade, crypto drift, cert anomalies, signature integrity, HNDL indicators) to wire into your SIEM/SOAR first.',
    takeaway:
      'SOC PQC defense depends on an accurate cryptographic posture registry; without knowing expected cipher suites and cert lifetimes, downgrade and drift alerts create noise.',
    nextAction: {
      hubStep: { label: 'Explore threat scenarios in Threats', href: '/threats' },
      ownToolsStep:
        'Ingest TLS negotiated-group and certificate-algorithm fields from your edge proxies into your SIEM and pilot a hybrid-downgrade detection rule.',
    },
  },
  'stateful-signatures': {
    decision:
      'Your decision: when LMS/HSS or XMSS/XMSS^MT is appropriate (hardware-enforced firmware/root signing) and how to prevent catastrophic one-time-key state reuse.',
    takeaway:
      'Stateful hash-based signatures offer compact, fast verification for constrained bootloaders, but reusing a leaf index breaks security completely — state must live in hardened HSMs.',
    nextAction: {
      hubStep: { label: 'Run LMS/HSS in Playground', href: '/playground/lms-hss' },
      ownToolsStep:
        'Verify that any LMS/XMSS signing workflow enforces monotonic state counters inside a FIPS-validated HSM and never clones or restores signing-key state from backups.',
    },
  },

  // ── Strategy (7) ───────────────────────────────────────────────────────────
  cbom: {
    decision:
      'Your decision: how to build a machine-verifiable Cryptography Bill of Materials (CBOM) that captures keys, certificates, libraries, and undocumented crypto across your estate.',
    takeaway:
      'You cannot prioritize or prove PQC migration without an inventory; combine code/dependency scanning with runtime TLS and HSM/KMS discovery into a versioned CBOM.',
    nextAction: {
      hubStep: { label: 'Browse CBOM scanners in Migrate', href: '/migrate' },
      ownToolsStep:
        'Generate a CycloneDX CBOM for one critical service combining static dependency scan + live endpoint scan, and verify every discovered key has an owner.',
    },
  },
  'crypto-agility': {
    decision:
      'Your decision: how to design abstraction layers, policy-driven algorithm selection, and the 7-phase migration lifecycle so future algorithm swaps do not require rewrites.',
    takeaway:
      'Crypto-agility is an architectural property — separating algorithm configuration, key formats, and protocol negotiation from application code cuts both PQC and future-transition cost.',
    nextAction: {
      hubStep: { label: 'Run the guided PQC Assessment', href: '/assess' },
      ownToolsStep:
        'Identify where algorithm names or key sizes are hardcoded in your top applications and refactor them to configuration-driven provider calls.',
    },
  },
  'crypto-registry': {
    decision:
      'Your decision: how to normalize cryptographic algorithm names across HSMs, X.509 certificates, TLS/SSH protocols, and libraries using one canonical registry.',
    takeaway:
      'Different tools name the same primitive differently (OIDs, JCA strings, OpenSSL names, PKCS#11 mechanisms); a canonical registry prevents blind spots in CBOMs and policies.',
    nextAction: {
      hubStep: { label: 'Explore canonical algorithms in Algorithms', href: '/algorithms' },
      ownToolsStep:
        'Map your scanner outputs (TLS, Java, OpenSSL, HSM) to canonical OIDs/CycloneDX algorithm names in your asset inventory.',
    },
  },
  'data-asset-sensitivity': {
    decision:
      'Your decision: how to classify organizational data assets by confidentiality lifetime and regulatory obligation (GDPR, HIPAA, DORA, NIS2) to rank PQC migration order.',
    takeaway:
      'Not all data faces equal HNDL urgency — assets with multi-decade secrecy or statutory retention windows must move to hybrid/PQ protection first.',
    nextAction: {
      hubStep: { label: 'Run the PQC Risk Assessment', href: '/assess' },
      ownToolsStep:
        'Add a "secrecy lifetime (years)" attribute to your data-classification register and flag all external-facing stores exceeding your migration lead time.',
    },
  },
  'hybrid-crypto': {
    decision:
      'Your decision: where to deploy hybrid classical + PQC key exchange and composite signatures during the transition period versus pure PQC.',
    takeaway:
      'Hybrid KEMs (e.g. X25519MLKEM768) preserve classical security and FIPS compliance while adding immediate HNDL protection; check interoperability and certificate-size limits for composite signatures.',
    nextAction: {
      hubStep: { label: 'Compare Hybrid Certs in Playground', href: '/playground/hybrid-certs' },
      ownToolsStep:
        'Define your organization’s hybrid policy: hybrid KEMs for external TLS/VPN immediately, with clear criteria for when to adopt pure ML-KEM/ML-DSA.',
    },
  },
  sbom: {
    decision:
      'Your decision: how to scope Software Bills of Materials (SBOMs) as a repeatable input to vulnerability triage and cryptographic library discovery.',
    takeaway:
      'An SBOM reveals which crypto libraries (OpenSSL, Bouncy Castle, BoringSSL) ship inside your software, but must be paired with configuration and runtime scans to form a complete CBOM.',
    nextAction: {
      hubStep: { label: 'Check library PQC versions in Migrate', href: '/migrate' },
      ownToolsStep:
        'Export CycloneDX/SPDX SBOMs from your build pipeline and filter for cryptographic libraries to identify which services need version upgrades for PQC.',
    },
  },
  'standards-bodies': {
    decision:
      'Your decision: which bodies set technical PQC standards (NIST, IETF, ISO/IEC, ETSI), which certify products (CMVP, EUCC, PCI), and which mandate deadlines in your region.',
    takeaway:
      'Separating standards bodies from certification schemes and legal regulators prevents confusing a draft specification with a binding compliance deadline.',
    nextAction: {
      hubStep: { label: 'Track global mandates in Timeline', href: '/timeline' },
      ownToolsStep:
        'List the exact standards, certification schemes, and regulators that govern each of your operating regions in your PQC governance charter.',
    },
  },
}

export const QUIZ_GRAMMAR_COPY = {
  decision:
    'Your decision: which post-quantum topics you can apply confidently in your role and which lessons to review next.',
  takeaway:
    'Quiz scores check recall across algorithms, standards, compliance, and migration concepts — they measure study progress, not production readiness.',
} as const

export const SPONSOR_GRAMMAR_COPY = {
  decision:
    'Your decision: whether and at what tier to support independent PQC education while understanding what sponsorship does and does not include.',
  takeaway:
    'Sponsorship funds open educational resources and standards tracking; it never purchases catalogue placement, favorable assessments, or product validation.',
} as const
