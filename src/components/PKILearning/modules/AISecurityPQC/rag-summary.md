---
module_id: ai-security-pqc
title: AI Security & PQC
track: Applications
difficulty: advanced
duration: 80 min
workshop_steps: 7
---

# AI Security & PQC

## Topics Covered

- Quantum threats to AI data pipelines (HNDL on training data, data poisoning via forged signatures)
- Model collapse from AI-generated training data contamination
- Cryptographic data provenance (C2PA content credentials, hash chains, watermark detection)
- Model weight protection (encryption at rest/transit/use, ML-DSA model signing)
- AI agent authentication (machine identity, delegation tokens, credential lifecycles)
- Agentic commerce (agent-to-agent transactions, signed purchase orders, delegation chain verification)
- Agent-to-agent communication protocols (mTLS with PQC, message signing, session KEM)
- Encryption at petabyte scale (hierarchical KMS, key counts, HNDL risk windows)
- Privacy-preserving ML (FHE, MPC, federated learning, differential privacy)

## Workshop

1. Data Protection Analyzer — Audit AI pipeline crypto operations for quantum vulnerabilities
2. Data Authenticity Verifier — Evaluate fictional tool observations; compare accuracy with recall and distinguish provenance claims from content truth and fictional model-collapse scores
3. Model Weight Vault — Compare complete wrapping envelopes, signatures and authored operation-time assumptions
4. Agent Auth Designer — Design delegation chains with PQC credentials
5. Agentic Commerce Simulator — Recompute sequential latency totals from visible authored per-step inputs
6. Agent-to-Agent Protocol — Compare separate primitive properties, authored byte/latency assumptions and a declared transport rubric
7. Scale Encryption Planner — Calculate workload key/operation counts; distinguish them from the fixed fictional migration schedule

## Key Standards

- FIPS 203 (ML-KEM) — key encapsulation for data and model encryption
- FIPS 204 (ML-DSA) — digital signatures for data provenance, model signing, agent credentials
- C2PA (Coalition for Content Provenance and Authenticity) — content credentials standard; version 2.4 allows only classical signatures, version 2.5 (October 2026) adds ML-DSA
- RFC 9964 (May 2026) — ML-DSA signatures in JOSE (used by JSON Web Tokens) and COSE
- RFC 9846 (TLS 1.3, obsoletes RFC 8446) and RFC 10024 (PQ/T hybrid ML-KEM key agreement for TLS 1.3, August 2026) — transport security for AI API endpoints
- NIST IR 8547 (final, October 2026) — deprecates quantum-vulnerable public-key algorithms after 2030 and disallows them after 2035; EO 14412 and OMB M-26-15 set earlier deadlines for US federal high value assets and high impact systems, not national security systems (31 Dec 2030 key establishment, 31 Dec 2031 digital signatures)
- NIST AI RMF — AI risk management framework
