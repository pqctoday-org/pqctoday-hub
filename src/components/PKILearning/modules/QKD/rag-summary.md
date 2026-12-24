# Quantum Key Distribution (QKD) Module

This module explores Quantum Key Distribution, a method of distributing encryption keys using the laws of quantum physics rather than mathematical hardness assumptions. Unlike post-quantum cryptography (PQC), which relies on computationally hard problems, QKD derives its security from the no-cloning theorem and the principle that measuring a quantum state inevitably disturbs it, providing information-theoretic security. The module covers the BB84 protocol, practical limitations, satellite QKD initiatives, integration with PQC and HSMs, and the global deployment landscape.

## Key Concepts

- **QKD vs PQC**: QKD provides information-theoretic security from physics; PQC provides computational security from quantum-hard mathematical problems; QKD requires dedicated quantum channels while PQC runs on standard networks
- **BB84 protocol**: First QKD protocol (Bennett & Brassard, 1984); uses single photons encoded in two conjugate bases (rectilinear and diagonal); four steps: qubit preparation, measurement, basis reconciliation (sifted key ~50% of transmitted bits), and eavesdropper detection via QBER threshold (~11%); the classical channel must be authenticated, and error correction and privacy amplification follow
- **State of the art**: Fiber single link (~100 km typical, up to ~150 km, commercial), fiber with trusted nodes (>2,000 km, deployed), satellite (>7,000 km, demonstrated), free-space urban (~10 km, research)
- **Satellite QKD**: Two modes -- trusted-node satellite relay (Micius demonstrated China-Austria 7,600 km in 2017 and re-entered the atmosphere in January 2026) and entanglement-based (no key material on satellite, Micius over 1,120 km, 2020); key initiatives include Micius/QUESS (China), EAGLE-1/EuroQCI (EU), QEYSSat (Canada), SOCRATES (Japan), SpooQy-1 (Singapore), QKDSat (UK)
- **NSA and BSI/ANSSI positions**: NSA (CNSA 2.0 FAQ v2.2) does not generally consider QKD a practical security solution for protecting NSS and says NSS owners should not use or research QKD without consulting NSA; BSI and ANSSI say QKD can in practice only be considered for some niche use cases, with post-quantum cryptography and symmetric keying as the primary solutions
- **Limitations**: ~100 to 150 km fiber distance without trusted nodes, trusted node compromise risk, high cost (dedicated fiber, single-photon sources and detectors), side-channel vulnerabilities in real devices, low key rates, no built-in authentication
- **Post-processing illustration**: Copies one sample bit string after parity counting, hashes it with SHA-256, and combines that digest with random placeholder bytes using HKDF. It executes no ML-KEM operation and establishes neither reconciled QKD keys nor hybrid security
- **QKD + HSM integration**: PKCS#11 key import (C_UnwrapKey/C_CreateObject), HSM manages lifecycle including rotation and destruction; continuous fresh key generation
- **Global adoption**: 18 networks and projects listed (some are research, planned or completed), 27 EU states in EuroQCI, a 2,000 km QKD backbone (Beijing-Shanghai, China)

## Workshop Activities

1. **BB84 Protocol Simulator**: Visual simulation with configurable Eve interception slider and adjustable qubit count; observe basis matching, sifted key generation, and QBER calculation
2. **Post-Processing**: Illustrate parity counting, sample digest calculation and HKDF data flow; no error correction, QKD privacy-amplification proof or ML-KEM execution
3. **Global Deployments Explorer**: Interactive database of worldwide QKD deployments including satellite and terrestrial networks with adoption trends
4. **QKD + Classical Protocol Integration**: Integrate QKD keys into TLS 1.3 (RFC 9258 importer), IKEv2 (real SKEYSEED and SK_* with the QKD key as an RFC 8784 preshared key, with plain-IKEv2 fallback that is not quantum-safe), MACsec, and SSH
5. **HSM Key Derivation**: Use QKD secret as NIST SP 800-108 key material inside an HSM via PKCS#11

## Related Standards

- NIST IR 8547 (Transition to Post-Quantum Cryptography Standards, final, October 2026)
- FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), FIPS 205 (SLH-DSA)
- NIST SP 800-108 (KDF in Counter Mode)
- ETSI QKD standards (GS QKD series)
- EuroQCI initiative (pan-European quantum communication infrastructure)
- BB84 protocol (Bennett & Brassard, Quantum cryptography — Public key distribution and coin tossing, 1984)
