# PQC Network Testing & Validation — RAG Summary

## Module Overview

**Module ID**: `pqc-testing-validation`
**Track**: Protocols
**Duration**: 130 minutes
**Difficulty**: Advanced
**Prerequisites**: cbom, crypto-product-certification, pqc-101, tls-basics (recommended)

This module teaches how to design and execute testing strategies for post-quantum cryptography deployments. It covers the full PQC testing lifecycle from initial crypto discovery through production monitoring — distinct from protocol migration modules which cover _what_ to migrate.

---

## Why PQC Testing Is Different

PQC testing introduces challenges absent from classical cryptography assessments:

1. **Algorithm size explosion** — ML-KEM public keys (1,184 B), ciphertexts (1,088 B), and ML-DSA signatures (3,309 B) are tens of times larger than ECDH/ECDSA equivalents. This causes TCP fragmentation, ClientHello oversize, and certificate chain size issues that standard TLS testing tools miss.

2. **Hybrid scheme complexity** — Testing hybrid PQC (X25519+ML-KEM-768) requires validating that both the classical and PQC components complete successfully. Test practice: no silent downgrade — if either component fails, the shared secret is invalid. (RFC 9794 defines the hybrid terminology; it does not set this rule.)

3. **Side-channel failure modes are different** — A fixed-vs-random (non-specific) TVLA test alone is not enough for lattice-based PQC: it flags any input-dependent difference, including leakage of public data such as ciphertexts, so a failing result does not by itself show that a secret leaks, and a masked implementation can still pass it. Labs add specific tests on intermediate values in the operations that handle secrets: NTT/INTT, polynomial multiplication, and modular reduction.

4. **OT/ICS safety constraints** — Active scanning in OT environments can trigger safety system faults. Only passive-mode tools (CryptoNext COMPASS, pqc-flow in read-only mode) are appropriate for initial OT crypto inventory.

---

## Passive vs Active Discovery

**Passive discovery** inspects network traffic on SPAN ports or network taps without injecting packets. Tools observe:

- TLS ClientHello cipher suite extensions (hybrid KEM identifiers)
- Server certificate algorithm (RSA, ECDSA, or ML-DSA), only where the certificate crosses the wire in the clear (TLS 1.2 and earlier, SSH host keys); TLS 1.3 encrypts the Certificate message (RFC 9846, obsoleting RFC 8446), so a passive tap without endpoint secrets or endpoint telemetry cannot see the chain
- SSH key exchange algorithm negotiation
- IKEv2 Key Exchange payload algorithm identifiers

Key limitation: passive tools can only detect algorithms in _current_ flows. If no ML-KEM-capable connection is being made, ML-KEM support cannot be detected passively: report "hybrid not observed" and "support unknown", not "not supported". Confirming endpoint support needs an active probe, endpoint telemetry, or vendor documentation.

**Tools**: CryptoNext COMPASS (commercial, NCCoE PQC migration project collaborator; no CAVP certificate is stated for the probe itself), pqc-flow (open source, CipherIQ), VIAVI Observer Analyzer (commercial, no PQC detection described on the vendor's product page) (not sourced in the Library).

**Active scanning** initiates TLS/SSH/IKEv2 connections to probe which algorithms an endpoint supports. Shows support for the algorithms the probe offers, but generates detectable connection attempts — requires security operations coordination.

**Tools**: pqcscan (Anvil Secure, open source, Rust, BSD license), CryptoLyzer (community, multi-protocol), SSLyze (open source).

---

## PQC Performance Benchmarking Methodology

Key insight: **TCP-to-TLS overhead dominates, not crypto computation.** On a WAN link with 50ms RTT, the TCP handshake costs one round trip (50ms) and the TLS 1.3 handshake one more (RFC 9293 section 3.5; RFC 9846 section 2) before application data flows. In the module's model, key generation takes 0.4ms (hybrid) and 0.8ms (pure PQC), against 0.1ms classical. The real cost is message size.

### Illustrative benchmark model:

The table below is the module's stored illustrative performance model (the Performance Benchmark Designer's planning assumptions), not a benchmark run. It is separate from the named VIAVI TeraVM production KPIs further down.

| Metric (not sourced in the Library) | Classical | Hybrid PQC   | Pure PQC           |
| ----------------------------------- | --------- | ------------ | ------------------ |
| TLS handshake (WAN)                 | 68ms      | 82ms (+21%)  | 95ms (+40%)        |
| IKEv2 SA setup (WAN)                | 240ms     | 380ms (+58%) | 12,626ms (+5,161%) |
| Certificate size                    | 1.2KB     | 1.2KB        | 17.2KB             |
| ClientHello size                    | 320 B     | ~1,504 B     | 1,472 B            |
| Throughput (WAN)                    | 100%      | 87%          | 79%                |

In this model, IKEv2 SA setup on WAN rises from 240ms to 12,626ms for pure PQC (about 52.6×) and to 380ms for hybrid (about 1.6×); pure-PQC TLS is about 1.4× on WAN. These modeled ratios are a reason to benchmark hybrid and pure-PQC VPN configurations on your own gateways; they do not establish a general rule, and RFC 9794 defines hybrid terminology without mandating hybrid deployment.

**ClientHello size**: a hybrid ClientHello adds about 1.2 KB (the X25519MLKEM768 client key share is 1,216 B against 32 B for X25519 alone: a 1,184 B ML-KEM-768 encapsulation key plus 32 B of X25519, RFC 10024 §4.1; the 1,120 B figure is the server share). The ClientHello row above is the module's modeled baseline plus that increase, not a capture.

**ClientHello size and TCP segments**: A ClientHello of about 1,500 B spans two TCP segments at a 1,460 B MSS, which is inside the initial window of up to 10 segments (14,600 B) that RFC 6928 applies in the first round-trip time. A flight larger than that window, such as a 17 KB pure ML-DSA-65 certificate chain (a planning assumption), takes more than one round trip. Some middleboxes assume the ClientHello fits in one packet, so measure with your own load balancers. In the module's model, hybrid (~1,504 B) and pure PQC (1,472 B) ClientHellos both exceed one 1,460 B segment. Real sizes depend on what else the client sends: a hybrid ClientHello measured with OpenSSL 3.6.3 was 1,337 B and fits in one, so measure yours.

**Tools**: VIAVI TeraVM (commercial, VPN benchmarking), PQC-LEO (open source, all NIST algorithms, x86+ARM), Keysight CyPerf (freemium, TLS, Community Edition free).

---

## Enterprise Reality: Hidden Performance Costs

Lab benchmarks measure clean-path overhead, but enterprise networks amplify PQC costs through middlebox chains, hardware limitations, and bursty traffic patterns.

### NGFW/SGW Double-Handshake Overhead

Enterprise traffic flows through Next-Generation Firewalls (NGFWs) and Secure Web Gateways (SGWs) that decrypt, inspect, and re-encrypt every TLS session. Each inspection point completes a full PQC handshake with both the client and the destination server, **doubling** the cryptographic workload per hop. In an NGFW → SGW → DLP proxy chain where all three terminate TLS, one connection becomes four TLS legs, so it pays the PQC cost **four times**.

### Hardware Acceleration Gaps

Most network security appliances use dedicated silicon for RSA/ECC acceleration. These chips **cannot accelerate ML-KEM or PQ signature algorithms** — devices fall back to general-purpose CPUs. Under high connection rates, this reduces appliance capacity by **50–90%** vs hardware-accelerated classical crypto. Vendors acknowledge many deployments will require new hardware (not sourced in the Library).

### Bursty Traffic Amplification

PQC overhead hits hardest with short-lived, bursty connections: login storms, API spikes, microservice mTLS chatter. Each new connection pays the full PQC handshake cost. VIAVI testing showed web pages loading **48× slower** — driven by repeated short connections, not raw crypto speed.

### TLS Session Resumption Mitigation

TLS session resumption (PSK reuse) lets returning clients skip the certificate and signature. VIAVI's white paper says this eliminates **80–90%** of the PQC performance impact for returning users. With the usual `psk_dhe_ke` mode the key exchange, ML-KEM included, still runs (RFC 9846). Combined with hardware acceleration (AVX2/AVX-512, FPGA accelerators) and hybrid mode, organizations can reduce production impact to manageable levels.

### Production-Scale KPIs (VIAVI TeraVM on Dell R6625)

| KPI (not sourced in the Library) | Classical (X25519) | Hybrid (X25519+ML-KEM-768) | Delta           |
| -------------------------------- | ------------------ | -------------------------- | --------------- |
| Connection Rate                  | 51,520 CPS         | 32,320 CPS                 | 37% drop        |
| Client Throughput                | 7,312 Mbps         | 4,968 Mbps                 | 32% drop        |
| Client Gets/s                    | 51,520             | 32,960                     | 36% drop        |
| Client Get Time                  | 2.72ms             | 98.55ms                    | 3,523% increase |
| Time to First Byte               | 2.04ms             | 85.045ms                   | 4,069% increase |
| Time to Last Byte                | 2.72ms             | 98.553ms                   | 3,523% increase |
| VPN Tunnel Rate                  | 17,768 tunnels/s   | 4,471 tunnels/s            | 75% drop        |
| VPN Setup Time                   | 3.422ms            | 4.28ms                     | 25% increase    |

These numbers represent **clean-path** overhead. Enterprise middlebox chains (NGFW, SGW, DLP proxy) multiply them (this module's model uses 2× and 3×). Bursty traffic patterns (login storms, microservice chatter) compound the impact further.

**Environment simulation**: The workshop Performance Benchmark Designer supports three scenarios: Clean Path (1× baseline), NGFW Inspection (2× overhead), and Multi-Hop Proxy Chain (3× overhead), combined with traffic patterns: Steady State, Burst (Login Storm, 5× connection spike), and Microservice Chatter (10× multiplier).

---

## Interoperability Testing and Hybrid Terminology (RFC 9794)

RFC 9794 (IETF, June 2025, Informational) defines terminology for post-quantum/traditional hybrid schemes; it does not set protocol rules. This module tests against the following practice:

1. Both classical and PQC components must run to completion
2. The hybrid shared secret is the two component secrets concatenated, in the order the group defines
3. Both peers must enable the same key-exchange group; sharing one component inside a hybrid is not enough
4. Silent downgrade on failure is prohibited

The mechanism sits in the protocol document, not in RFC 9794. For TLS 1.3, the hybrid key exchange construction (draft-ietf-tls-hybrid-design, published as RFC 9954, Informational, July 2026, section 3.3) concatenates the two component shared secrets (for X25519MLKEM768 the ML-KEM secret comes first, RFC 10024 §4.3) and inserts the result into the TLS 1.3 key schedule in place of the (EC)DHE secret, so a session only gets a hybrid secret if both components completed. Section 1.4 describes a non-hybrid result with a non-hybrid-aware peer as expected only if the hybrid-aware endpoint is willing to downgrade, so a test should confirm that any fallback is a visible, intended outcome.

### Browser and endpoint support notes (checked 18 November 2026):

| Client                                               | OQS Server                                                              | Cloudflare                                                                                                   | Legacy TLS 1.2                                                                                          |
| ---------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| Chrome 131+ (hybrid default)                         | Documented browser support; exact server port/profile must be tested    | Cloudflare documents Chrome 131+ and X25519MLKEM768 for visitor TLS; not a captured pairwise test            | TLS 1.2-only cannot negotiate the TLS 1.3 hybrid group; fallback depends on peer and middlebox behavior |
| Firefox 132+ desktop / 145+ Android (hybrid default) | Documented browser support; exact server port/profile must be tested    | Cloudflare documents these Firefox versions and X25519MLKEM768; not a captured pairwise test                 | TLS 1.2-only cannot negotiate the TLS 1.3 hybrid group; fallback depends on peer and middlebox behavior |
| Pure ML-KEM-768 client                               | Depends on the selected OQS server port/configuration                   | Untested: Cloudflare visitor docs checked list X25519MLKEM768, not a pure ML-KEM profile or rejection policy | No shared group in this named TLS 1.2-only scenario                                                     |
| Classical-only client                                | Depends on the selected OQS server configuration; PQC is not negotiated | Classical group may be used if both sides permit it; capture the negotiated group                            | Classical TLS can work when versions/groups overlap, but is quantum-vulnerable                          |

The workshop matrix is illustrative scenario data, not test evidence. A vendor support page does not prove that a particular client/server pair negotiated a group. For AWS KMS, use a supported SDK configuration and verify CloudTrail `tlsDetails.keyExchange`; do not infer the result from an API call succeeding.

**Oversized ClientHello risk**: Large hybrid/PQC ClientHellos can expose middlebox assumptions about message size. Measure the actual ClientHello and test the path; do not treat one illustrative byte count as universal across profiles.

**Test infrastructure**: test.openquantumsafe.org (OQS Test Server, free public access, all NIST algorithm combinations available on separate ports).

---

## Side-Channel Testing & TVLA for Lattice Crypto

### Why TVLA is different for PQC

The non-specific fixed-vs-random TVLA test divides measurements into "fixed input" and "random input" groups and uses Welch's t-test to detect input-dependent power differences. It flags leakage of public data (such as ciphertexts) as well as secret data, so a failing result alone does not show a secret leaks. PQC labs therefore add specific tests on the operations that handle secrets: the NTT, sampling and, in ML-KEM, the Fujisaki–Okamoto re-encryption.

**Correct approach**: Target specific algorithmic stages:

- **NTT/INTT** (Number Theoretic Transform) — primary leakage point in both ML-KEM and ML-DSA
- **Polynomial multiplication** — coefficient-wise multiplication in the Zq ring; leaks nonce information in ML-DSA signing
- **Modular reduction** — conditional subtraction for q=3329 (ML-KEM); leaks in unmasked implementations

**TVLA threshold**: |t| > 4.5 (the common threshold from Goodwill et al., NIST NIAT workshop 2011) indicates statistically significant leakage; a lower threshold flags more points and makes false alarms more likely. A failure is leakage detected, not a demonstrated key recovery. The workshop tool shows illustrative scores typed into the page, not a test run on real traces.

### Implementation comparison:

Illustrative |t| scores typed into the workshop (not measurements), read against the 4.5 threshold:

| Stage                | ML-KEM (unmasked) | ML-KEM (1st-order masked) | ML-DSA (unmasked) | ML-DSA (1st-order masked) |
| -------------------- | ----------------- | ------------------------- | ----------------- | ------------------------- |
| NTT/INTT             | 12.7 (above 4.5)  | 3.4 (below 4.5)           | 14.8 (above 4.5)  | 3.1 (below 4.5)           |
| Poly. multiplication | 9.1 (above 4.5)   | 2.8 (below 4.5)           | 11.3 (above 4.5)  | 5.9 (above 4.5)           |
| Modular reduction    | 7.8 (above 4.5)   | 1.9 (below 4.5)           | 3.1 (below 4.5)   | 1.3 (below 4.5)           |

A score below 4.5 means no leakage was detected at that threshold in this sample; it is not proof of security, and first-order masking can still leak at higher orders. The masked ML-DSA polynomial-multiplication score of 5.9 crosses the threshold, which calls for a specific test on that stage's intermediate values; it does not by itself establish key recovery or select a particular countermeasure.

**ISO/IEC 17825 and FIPS 140-3**: ISO/IEC 17825 sets non-invasive attack mitigation test metrics for conformance with ISO/IEC 19790 at Security Levels 3 and 4.

**Tools**: Keysight Inspector (commercial; Keysight says it supports PQC validation through side-channel analysis and fault injection workflows, with ML-DSA supported as a ready-to-use module and a Crypto 3 framework of modular, reusable workflows; CMVP has no approved non-invasive test metrics yet, SP 800-140F section 6.2: "No additional requirements at this time"), ChipWhisperer (open source, NewAE Technology, power analysis + fault injection).

---

## Test Strategy by Phase & Environment

### Phase 1: Inventory

Focus: Discover and classify all crypto assets. Tools: passive discovery + CBOM generation.

### Phase 2: Lab Testing

Focus: Validate PQC performance overhead and interoperability before production exposure.

### Phase 3: Pilot Rollout

Focus: Limited production deployment (5–10% of traffic/devices) with continuous monitoring.

### Phase 4: Full Production

Focus: Enterprise-wide enforcement, continuous compliance scanning, policy automation.

### Environment-specific constraints:

- **Enterprise**: Full toolset available; start with passive network scan, then active endpoint scan
- **Cloud-native**: CBOM first (CBOMkit), then service mesh PQC validation (Keysight CyPerf)
- **OT/ICS**: Passive-only during inventory phase (active probing can trigger safety faults); 4–8 week isolated pilot
- **Embedded/IoT**: TVLA side-channel testing before firmware deployment; OTA update integrity via ML-DSA

---

## Tool Catalog (CSC-061)

| Tool (not sourced in the Library) | Category          | License     | PQC Support                                       |
| --------------------------------- | ----------------- | ----------- | ------------------------------------------------- |
| CryptoNext COMPASS                | Passive Discovery | Commercial  | Discovery only; no probe CAVP certificate stated  |
| pqc-flow                          | Passive Discovery | Open Source | PQC/hybrid key exchange in TLS, SSH, QUIC         |
| VIAVI Observer                    | Passive Discovery | Commercial  | None described by the vendor                      |
| pqcscan                           | Active Scanning   | Open Source | Detects PQC, hybrid KEMs                          |
| CryptoLyzer                       | Active Scanning   | Open Source | Experimental PQC OID detection                    |
| VIAVI TeraVM                      | Benchmarking      | Commercial  | PQC testing; exact algorithms not confirmed       |
| Keysight CyPerf                   | Benchmarking      | Freemium    | Hybrid and pure ML-KEM; ML-DSA certificates       |
| PQC-LEO                           | Benchmarking      | Open Source | All NIST PQC via OQS                              |
| OQS Test Server                   | Interop           | Open Source | All NIST KEMs + signatures                        |
| Keysight Inspector                | Side-Channel      | Commercial  | ML-DSA (prod), ML-KEM (pre-release)               |
| ChipWhisperer                     | Side-Channel      | Open Source | Community Kyber/Dilithium modules (ML-KEM/ML-DSA) |
| CBOMkit                           | Inventory         | Open Source | Crypto discovery in source code                   |

---

## Key Terms

- **TVLA** — Test Vector Leakage Assessment; Welch's t-test on power traces; |t| > 4.5 = leakage (common threshold, Goodwill et al. 2011)
- **CBOM** — Cryptography Bill of Materials; cryptoProperties entered the spec at CycloneDX 1.6, 1.7 is current; generated by CBOMkit
- **RFC 9794** — Informational terminology for post-quantum/traditional hybrid schemes (not protocol rules)
- **Passive Discovery** — SPAN/TAP probe; no packet injection; production-safe
- **Active Scanning** — Connection-initiating probes; detects full capability; requires coordination
- **Interoperability Matrix** — Client × server compatibility map for hybrid PQC algorithm combinations
- **Crypto Inventory** — Complete multi-layer catalog: network (passive) + endpoint (active) + code (CBOM)
- **Performance Baseline** — Classical metrics used as comparison: TLS 68ms WAN, IKEv2 240ms WAN

---

## Cross-References

- **acvp-lab-workflow & certification boundary** — NIST CAVP ACVP JSON test vectors verify mathematical algorithm conformance of an implementation under test (`IUT`). CMVP FIPS 140-3 validates a cryptographic module against its security requirements (module specification and boundary, interfaces, self-tests, key and SSP zeroization, physical security, with entropy sources validated separately under SP 800-90B); non-invasive (side-channel) requirements are currently N/A by default. Common Criteria/EUCC evaluates the product against its own Security Target, and only what the ST claims. When reading a production certificate, a useful check is: the certificate or module number and its status (active, historical or revoked); the exact module or product name and version; the tested operational environment or configuration (CMVP: Security Policy; CC: evaluated configuration in the certification report); the CAVP algorithm certificate numbers listed for the algorithms you rely on; and, for CC/EUCC, the Security Target and assurance level it claims. This is Hub practice guidance, not a certification-scheme requirement. A sample Hub exercise export or a vendor marketing datasheet is never certification evidence.
- **cc-eucc-certification** — Covers how a Common Criteria or EUCC evaluation looks at side-channel attacks on post-quantum code under AVA_VAN.5; the side-channel section here links to it
- **hybrid-crypto** — Covers hybrid cert formats and composite certificates (distinct from testing methodology)
- **network-security-pqc** — Covers NGFW cipher policy configuration (distinct from traffic scanning)
- **vpn-pqc** — Covers IPsec migration planning (distinct from performance benchmarking methodology)
- **platform-eng-pqc** — Covers CI/CD pipeline CBOM and OPA policy (complements test strategy builder)
- **Migrate catalog** — CSC-061 products auto-render in module's Tools & Products tab
