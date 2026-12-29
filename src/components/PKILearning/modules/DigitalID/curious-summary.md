### Digital ID: the core shift

The eIDAS 2.0 regulation mandates that all 27 EU member states provide citizens with a European Digital Identity (EUDI) Wallet by 2026. These wallets use formats like mdoc and SD-JWT to allow selective disclosure of attributes (e.g., proving age without revealing a birthplace) across a pan-European trust framework.

### Why Digital ID matters now

The OpenID4VP and OpenID4VCI specifications use classical ECDSA (P-256) signatures in most of their examples for issuing attestations and binding identities to devices. If an attacker leverages a quantum computer to forge these signatures, they could create counterfeit credentials that pass the signature check.

### What to remember from Digital ID

The text of eIDAS 2.0 and of the EUDI wallet Architecture and Reference Framework (ARF) that we checked does not mention quantum computing. FIPS 204 says ML-DSA is believed to be secure against adversaries with a large-scale quantum computer, and FIPS 205 says SLH-DSA is designed to resist attacks from one.

### How Digital ID is changing in practice

The eIDAS 2.0 framework requires all 27 EU member states to deploy EUDI Wallets by 2026. As of October 2026, quantum-safe signatures (ML-DSA and SLH-DSA) are not required. The December 2026 edition of ETSI's cryptographic suites specification (TS 119 312 V2.2.1) adds clauses on the EUDI Wallet: one on privacy-preserving techniques such as zero-knowledge proofs, one on secure elements in phones. Which proof system a credential format uses is left to the wallet's own technical specifications.
