# Architect Quantum Impact

## Overview

Architect Quantum Impact connects six descriptive architecture scenarios to skill self-ratings, a phased action checklist and a nine-item exposure checklist. Separate linked tools support certificate-payload estimates, TLS configuration experiments and hybrid-certificate comparisons. The module also contains the Strangler Fig migration model and the source-attributed Trust Hardware Selector.

## Key Concepts

- **Migration Order and Deadlines** — key establishment comes first, because encrypted traffic recorded today can be decrypted later ("harvest now, decrypt later"); signatures are not exposed to that attack but take longer to migrate. NIST IR 8547 deprecates quantum-vulnerable public-key algorithms after 2030 and disallows them after 2035; for US federal civilian high value assets and high-impact systems, EO 14412 sets 31 December 2030 for key establishment and 31 December 2031 for signatures
- **KMS Migration Complexity** — key wrapping hierarchies must be redesigned to accommodate ML-KEM-768/1024 ciphertexts (1,088/1,568 B vs. RSA-OAEP 256 B); HSM firmware upgrades are required for hardware-backed PQC key generation — not all current HSM models have PQC firmware available; DEKs wrapped with RSA or elliptic-curve keys must be wrapped again under quantum-safe keys, while DEKs wrapped with AES-256 keys need no change for this
- **Certificate Chain Size Explosion** — measured in the Hub's own capture (OpenSSL 3.6.3, 9 Nov 2026; leaf plus intermediate, local root omitted): the Certificate handshake message is 1,642 B with RSA-2048 and 11,100 B with ML-DSA-65; a published two-certificate HTTPS comparison (IETF C509 draft, Figure 4) gives 1,644 B for an ECDSA chain and 11,862 B for an ML-DSA-65 chain; a hybrid key-exchange group does not change the certificate message size, and dual-algorithm certificate chains were not measured; constrained IoT/DTLS environments will need fragmentation or alternative certificate delivery for PQC chains; OCSP stapling must be sized for ML-DSA responses
- **Hybrid Architecture Design** — dual-algorithm code paths must handle independent failure modes (classical succeeds, PQC fails; PQC succeeds, classical fails); fallback logic must be deliberate, not silent; hybrid KEMs must combine their shared secrets with an approved key combiner (NIST SP 800-227), ideally binding the ciphertexts, encapsulation keys and a domain separator, so the hybrid stays secure if one part holds; downgrade attacks are a separate risk, to be stopped in protocol negotiation and policy; hybrid certificate formats: Composite X.509 (RFC 10073), Related Certificates (RFC 9763) dual-cert pairs, X.509 (2019) alternative-signature extensions, and the historical Chameleon Certificates design (draft-bonnell-lamps-chameleon-certs-07, an expired individual draft) each have different operational tradeoffs
- **Algorithm Selection Decision Tree** — constrained devices (IoT, smart cards, embedded): ML-DSA-44 for signing today; FN-DSA-512 (Falcon-512) is a candidate once FIPS 206 is final — compact signature (666 B), but requires Gaussian sampling (careful implementation); ML-KEM-512 for key exchange where ML-KEM-768 does not fit; general servers/cloud: ML-DSA-65 for signing, ML-KEM-768 for KEM; high-assurance/long-lived: ML-DSA-87, ML-KEM-1024, SLH-DSA-SHAKE-256s
- **TLS Handshake Size and Performance Budgets** — measured seven-message handshake totals: X25519 with RSA-2048 is 2,233 B; X25519MLKEM768 with RSA-2048 is 4,499 B (2,266 more, all in key exchange); ML-KEM-768 with ML-DSA-65 is 16,944 B (14,711 more); these are handshake-layer bytes from sample profiles, not estimates for every chain, and no handshake latency was measured in them; one lab study (arXiv 2603.11006) found about 1 ms more for X25519MLKEM768 than for X25519; architects must measure budgets and fallback behaviour on their own endpoints and audit SLA contracts, and CDN and load balancer session tickets that carry certificates or larger state can grow
- **Strangler Fig Migration Pattern** — legacy monolithic crypto services can be gradually migrated by deploying a PQC API Gateway to intercept traffic and routing specific endpoints to new PQC-enabled microservices over time.
- **Crypto-Agility Debt** — hardcoded algorithm identifiers (OID strings, JCA algorithm names, cipher suite constants) embedded in configuration files, database schema, or wire protocols create migration blockers; crypto-agile systems abstract algorithm selection behind a policy interface; CBOM (Cryptographic Bill of Materials) — machine-readable inventory of all cryptographic dependencies (analogous to SBOM); CycloneDX 1.6+ CBOM schema (ECMA-424) is the current standard
- **HSM PQC Maturity Tiers** — Tier 1 (PQC firmware shipping): Securosys Primus HSM CyberVault (ML-KEM, ML-DSA, SLH-DSA, HSS/LMS and XMSS, per its fact sheet), Thales Luna Network HSM 7 (firmware 7.9.0 or newer for ML-KEM and ML-DSA, 7.8.9 or newer for LMS/HSS; Thales's pages do not list SLH-DSA), Entrust nShield 5 (firmware v13.8+, ML-KEM v13.8.3+: ML-KEM, ML-DSA, SLH-DSA; its FIPS 140-3 certificate #5329 lists no PQC), Utimaco u.trust GP HSM Se-Series with Quantum Protect (ML-KEM, ML-DSA, LMS, XMSS; SLH-DSA on roadmap; no FIPS certificate is established for this product name here, and FIPS 140-2 certificate #3925, now Historical, is listed under CryptoServer Se-Series Gen2), Crypto4A QxHSM (FIPS 140-3 certificate #5497 lists ML-KEM, ML-DSA, SLH-DSA and LMS); Tier 2 (limited): AWS CloudHSM (ML-DSA only, through vendor-defined PKCS#11 mechanisms, in FIPS mode on hsm2m.medium from 1 Sep 2026, not yet on its CMVP certificate; no ML-KEM), Azure Dedicated HSM (Thales Luna 7 backend, Thales documents ML-DSA and ML-KEM from Luna firmware 7.9.0, while Microsoft names no post-quantum algorithm for the service and does not say it supports that firmware; retiring, no new customers); Tier 3 (not in the HSM yet): Google Cloud HSM (PQC keys at the Cloud KMS software protection level only), IBM 4769 (PQC key types not yet GA); architects must map their HSM tier against their migration timeline before committing to hardware-backed PQC key storage
- **DTLS 1.3 with ML-KEM** — IoT and UDP-based protocols (CoAP, QUIC, DTLS) face additional constraints: DTLS record size limits, handshake fragmentation, retransmit buffers for large PQC Certificate messages; ML-KEM-512 over DTLS 1.3 is an option to test where ML-KEM-768 does not fit (NIST's default is ML-KEM-768); QUIC with X25519MLKEM768 is available in Cloudflare, Chrome, and BoringSSL
- **Crypto-Agility CBOM** — architects should mandate CBOM generation in build pipelines; CycloneDX's cryptographic-asset component type can record the algorithm, its parameter set, and where it was found; CBOM enables automated policy enforcement (OPA/Kyverno) and accelerates future algorithm transitions by providing a machine-readable migration target list
- **Trust Hardware Selection** — eight kinds of hardware anchor trust or protect keys, and they differ in where they sit, who controls them, where long-term keys live, what they can attest, and their post-quantum status: TPM 2.0 (host root of trust; V1.85 adds ML-KEM and ML-DSA), Caliptra (open root-of-trust block inside a chip; ML-DSA firmware-signature checks from release 2.0, ML-KEM-1024 accelerator in 2.1), Tessera (specified open design for a workload-attached HSM; specification and code, no product or certificate yet; in its cache model keys arrive masked from an HSM service with a validity counter, and each partition is bound to its TEE through a TDISP device interface; its speed and FIPS 140-3 Level 3 certification are requirements, not measurements; Microsoft describes it as an evolution of the Azure Integrated HSM), hardware HSM (appliance you run), cloud HSM (provider-run HSM service; support varies by service), confidential computing (CPU mode that protects data in use; keys are fetched after attestation), DPU you buy (network card that encrypts inline; in NVIDIA's DOCA PSP sample the application can run on the DPU or the host and the receiver derives keys inside the device, and the sources read describe no standard way to load wrapped HSM keys into it), and cloud operator DPU (the provider's own cards, such as AWS Nitro, Azure Boost and Google Titanium). Where a source does not state a fact the grid says "Not published in the sources read"

## Workshop / Interactive Activities

The workshop has six steps:

1. **Why It Matters** — six expandable descriptive architecture impact/scenario cards, with links to separate tools. The cards do not compute certificate/OCSP sizes, scan vendors or calculate P99 feasibility.
2. **What to Learn** — self-rate design skills and follow linked learning modules.
3. **How to Act** — select phased action items and quick wins and export the checklist as Markdown. The selections do not establish that an architecture has been implemented or tested.
4. **Architecture Readiness** — a nine-item exposure checklist to identify design topics to revisit, not a measured readiness scan.
5. **Strangler Fig Architect** — model gradual migration of a legacy monolithic crypto service behind a PQC API gateway. The model illustrates routing choices; it does not demonstrate a no-downtime production migration.
6. **Trust Hardware Selector** — compare eight kinds of trust hardware using cards and the 10-row grid, then try **Pick the right one** and **How they combine**. Source attribution and the distinction between specification, shipping product and certificate remain explicit, including Tessera's specification/code status.

### Separate sample tools for the next decision

- [Cert Capacity Calculator](/playground/cert-capacity): adjust a three-level-chain model and leaf renewal cadence; compare estimated intermediate-plus-leaf TLS payload and annual leaf issuance storage. The root is excluded from TLS payload. Use these assumptions to plan PKI measurements; the model does not predict CPU capacity, P99 latency, OCSP response size or MTU fragmentation.
- [TLS 1.3 Simulator](/playground/tls-simulator): configure sample groups, cipher suites and identities and inspect the handshake interaction. Choose interoperability cases, then measure budgets and fallback behaviour with your own endpoints and workload.
- [Hybrid Certificates](/playground/hybrid-certs): generate sample certificates and compare parsed formats and verification results. Use the comparison to decide which formats need relying-party tests; sample verification does not establish client, vendor HSM or certification support.

## Related Standards

- FIPS 203 (ML-KEM — parameter sets: ML-KEM-512, ML-KEM-768, ML-KEM-1024)
- FIPS 204 (ML-DSA — parameter sets: ML-DSA-44, ML-DSA-65, ML-DSA-87)
- FIPS 205 (SLH-DSA — 12 parameter sets including SLH-DSA-SHAKE-128f, SLH-DSA-SHAKE-256s)
- NIST IR 8547 (Transition to Post-Quantum Cryptography Standards, final October 2026)
- NIST SP 800-227 (Recommendations for Key-Encapsulation Mechanisms — hybrid KEM combiners)
- NIST SP 800-208 (Recommendation for Stateful Hash-Based Signature Schemes — LMS/XMSS)
- RFC 10073 (Composite X.509 signatures, formerly draft-ietf-lamps-pq-composite-sigs)
- IETF draft-connolly-cfrg-xwing-kem (X-Wing hybrid KEM combiner)
- RFC 10024 (hybrid key agreement in TLS 1.3: X25519MLKEM768 and two other groups)
- CycloneDX CBOM (Cryptographic Bill of Materials schema, ECMA-424)
- NSA CNSA 2.0 (Commercial National Security Algorithm Suite 2.0, FAQ v2.2 for NSS)
- EO 14412 & OMB M-26-15 (US federal civilian PQC transition) and EU PQC Roadmap v1.1
- DTLS 1.3 (RFC 9147 — transport layer security for constrained environments)

## Cross-References

- `kms-pqc` — KMS provider PQC landscape, KMIP v2.1, envelope encryption patterns
- `hsm-pqc` — HSM PQC capability matrix, PKCS#11 v3.2 CKM_ML_DSA/CKM_ML_KEM, key hierarchy design
- `hybrid-crypto` — hybrid certificate formats (Composite, Alt-Sig, Related Certificates; Chameleon as a historical design), hybrid KEM combiners
- `tls-basics` — TLS handshake fundamentals, hybrid group negotiation, certificate chain delivery
- `iot-pqc` — DTLS 1.3 PQC for IoT, constrained device algorithm selection, CoAP + ML-KEM
- `ot-pqc` — operational technology and ICS PQC constraints, safety lifecycles, and deterministic control networks
- `secure-boot-pqc` — TPM and Caliptra roots of trust, firmware signing
- `pqc-hw-acceleration` — Caliptra Adams Bridge and other accelerators
- `confidential-computing` — TEEs, attestation and key release
- `network-security-pqc` — network protocols that DPUs can offload
- `crypto-agility` — crypto-agility frameworks, CBOM generation, algorithm abstraction layer patterns
- `pki-workshop` — PKI hierarchy design, sample certificate lifecycle and certificate-payload/renewal-storage estimates
- `migration-program` — phased migration planning, dependency mapping, rollback procedures
