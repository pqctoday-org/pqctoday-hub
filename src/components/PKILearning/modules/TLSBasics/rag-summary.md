# TLS 1.3 Basics

## Overview

The TLS Basics module provides a comprehensive introduction to Transport Layer Security 1.3 (RFC 9846, which obsoleted RFC 8446 in July 2026) and its post-quantum cryptography integration. It covers the TLS 1.3 protocol improvements over TLS 1.2, the 1-RTT handshake process, cipher suite simplification, key exchange mechanisms (classical ECDH, pure PQC ML-KEM, and hybrid X25519MLKEM768), the HKDF-based key schedule, and the trade-offs of PQC migration in TLS. The module also covers active quantum downgrade attacks that threaten the transition period — where an adversary suppresses PQC negotiation entirely — and the layered mitigations developed by Bas Westerbaan (Cloudflare Research) and the IETF: maximum compatibility mode, PQ Lock/PQC HSTS, and PQC Continuity. The module includes a live TLS handshake simulator powered by OpenSSL WASM that demonstrates real handshake operations with configurable client and server parameters, including a downgrade attack scenario.

## Key Concepts

- **TLS 1.3 improvements**: removed RSA key exchange (no forward secrecy), CBC cipher modes, renegotiation, and compression; added forward secrecy from the ephemeral (EC)DHE or KEM key exchange (PSK-only resumption has none), 0-RTT early data, and encrypted handshake messages; simplified to 5 cipher suites and 1-RTT handshake
- **TLS 1.3 cipher suites** specify only symmetric encryption and hash (key exchange negotiated separately): TLS_AES_256_GCM_SHA384, TLS_AES_128_GCM_SHA256, TLS_CHACHA20_POLY1305_SHA256, TLS_AES_128_CCM_SHA256, TLS_AES_128_CCM_8_SHA256
- **Key exchange approaches**:
  - **Classical (ECDH)** — X25519, P-256, P-384; fast with small keys (X25519 32 B; P-256 65 B; P-384 97 B); quantum-vulnerable
  - **PQC (ML-KEM)** — ML-KEM-512/768/1024 (`draft-ietf-tls-mlkem-11`, in the RFC Editor queue); quantum-resistant; larger keys (~1,184 B for ML-KEM-768)
  - **Hybrid** — X25519MLKEM768 (RFC 10024, TLS NamedGroup codepoint `0x11EC`) combines X25519 and ML-KEM-768; broadly deployed across Chrome, Edge, Firefox, Safari (iOS 26 & macOS 26), OpenSSL 3.5+, Go 1.24+, Cloudflare, and AWS; secure even if one algorithm is broken
- **HelloRetryRequest (HRR)** — per RFC 9846 §4.2.4, the server sends an HRR when client and server share a supported group but the ClientHello carried no key_share for the group the server selects; the client retries with that key share (2-RTT). If no group is supported by both sides, no HRR is possible and the server aborts with a handshake_failure alert. A hybrid such as X25519MLKEM768 is its own NamedGroup codepoint (RFC 10024): a classical-only client matches only if the server also supports plain X25519 as a separate group, and that classical fallback needs a policy that prevents silent downgrade
- **HKDF key schedule**: derives all session keys through Extract and Expand operations — Early Secret (from PSK), Handshake Secret (from ECDHE/KEM shared secret, producing client and server handshake traffic secrets), and Main Secret (producing application traffic secrets)
- **Forward secrecy** — TLS 1.3 gets forward secrecy from the ephemeral (EC)DHE or KEM key exchange (PSK-only resumption has none); session keys cannot be recovered even if long-term keys are compromised
- **HNDL threat** — adversaries can record TLS-encrypted traffic today and decrypt it once quantum computers break the ECDH key exchange, recovering the symmetric session keys
- **PQC size trade-off** — ML-KEM-768 public keys are approximately 1,184 B versus 32 B for X25519, increasing handshake overhead; in the Hub's measured sample capture (seven handshake-layer messages, leaf and intermediate certificates) the handshake is 2,233 B for X25519 with RSA-2048, 4,499 B for X25519MLKEM768 with RSA-2048 and 16,944 B for ML-KEM-768 with ML-DSA-65; no handshake time was measured
- **Mutual TLS (mTLS)** — the simulator supports both standard TLS and mutual authentication where both client and server present certificates
- **PQC certificate support & Merkle Tree Certificates (MTC)** — the simulator includes pre-loaded ML-DSA-65 and ML-DSA-87 certificates for testing post-quantum authentication; for web-scale HTTPS, Google and Cloudflare concluded their Phase 1 MTC live-traffic experiment in August 2026, Chrome published Chrome Quantum-resistant Root Program (CQRP) Policy v1.0.0 in December 2026, and Let's Encrypt targets February 2027 General Availability for MTC issuance
- **Quantum downgrade attack** (Westerbaan/Cloudflare) — an active MITM adversary cannot silently remove the ML-KEM key_share from a TLS 1.3 ClientHello (the handshake transcript is signed and MACed, so tampering is detected); instead it makes PQC connection attempts fail so that a client configured for compatibility fallback retries with a classical-only ClientHello; distinct from passive HNDL harvesting because it actively prevents PQC even when both endpoints support it
- **Maximum compatibility mode** — the default server posture during transition: serve a classical certificate to any client, PQC only to capable clients; eliminates breakage but provides zero protection against downgrade attacks, and is fundamentally incompatible with PQC Continuity enforcement
- **PQ Lock / PQC HSTS** — an HTTP-layer signal where a server tells the browser it supports PQC key exchange; the browser caches this signal and refuses future connections that omit PQC (implemented in Chromium, analogous to HSTS); provides session-level downgrade protection once the first PQC connection succeeds
- **PQC Continuity** (`draft-sheffer-tls-pqc-continuity`, an individual Internet-Draft by Sheffer et al., not adopted by the TLS working group) — a TLS extension that allows a TLS client to cache a server's declared commitment to present PQC or composite certificates for a specified duration (draft-sheffer-tls-pqc-continuity-02); like PQ Lock it needs one prior successful PQC connection, so it cannot protect a first visit

## Workshop / Interactive Activities

The workshop is a live TLS handshake simulator with the following features:

- **Client Configuration Panel** — configure TLS version, cipher suites, key exchange groups, supported signature algorithms, and client certificates
- **Server Configuration Panel** — configure server certificates (classical RSA/ECDSA or PQC ML-DSA), cipher preferences, mutual TLS settings, and trust store management
- **Full Handshake Simulation** — runs a complete TLS 1.3 handshake via OpenSSL WASM, showing the ClientHello, ServerHello, key exchange, certificate verification, and Finished messages
- **TLS Negotiation Results** — displays the negotiated parameters including cipher suite, key exchange group, signature algorithm, and session keys
- **TLS Comparison Table** — compares classical, hybrid, and pure PQC handshake configurations showing sizes, round trips, and security properties
- **TLS Summary** — post-simulation analysis showing handshake trace events and success/failure status

## Workshop / Interactive Activities (Downgrade Scenario)

- **Downgrade Attack Scenario (last Workshop step)** — interactive walkthrough of a quantum downgrade attack: an attacker-in-the-middle makes the PQC attempt fail, the client retries in compatibility mode with a classical-only ClientHello, the server negotiates X25519, and compare the negotiated session against a non-attacked connection; then apply PQ Lock (and the proposed PQC Continuity) after a prior PQC visit and observe the fallback being refused

## Related Standards

- RFC 9846 (TLS 1.3; obsoletes RFC 8446)
- RFC 10024 (PQ/T hybrid key agreement for TLS 1.3)
- FIPS 203 (ML-KEM)
- FIPS 204 (ML-DSA)
- draft-ietf-tls-mlkem-11 (ML-KEM Post-Quantum Key Agreement for TLS 1.3; RFC Editor queue)
- RFC 8879 (TLS Certificate Compression)
- draft-ietf-plants-merkle-tree-certs (Merkle Tree Certificates)
- draft-sheffer-tls-pqc-continuity (PQC Continuity: Downgrade Protection for TLS)
