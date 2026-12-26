### Secure Boot & Firmware PQC: the core shift

UEFI Secure Boot uses a cryptographic chain of trust (Platform Key, KEK, db) to protect the OS kernel. Currently, every link relies on quantum-vulnerable algorithms like RSA-2048 or ECDSA. The risk to a signature is forgery once a quantum computer exists, not recorded data being read later, so how soon matters depends on how long a device and its trust anchors stay in the field.

### Why Secure Boot & Firmware PQC matters now

This lesson uses ML-DSA-65 as its example. Microsoft's plan for Windows Secure Boot (updated 10 December 2026) needs a composite signature instead, MLDSA87-ECDSA-P384-SHA512, which joins ML-DSA-87 with ECDSA. Either way the signatures are much larger. ML-DSA signatures are roughly 13x larger than RSA-2048, which can strain the variable storage a platform sets aside for Secure Boot. That storage is platform-specific, and firmware reports it through QueryVariableInfo() (UEFI 2.11 section 8.2.4). TPM 2.0 Library v185 (published by the Trusted Computing Group in March 2026) adds ML-DSA and ML-KEM, but TPMs built to earlier versions lack them, and new chips reach the market some time after the specification.

A firmware signature has two sides that are checked differently. The device checks the signature with code that, for ML-DSA and LMS, can be tested through NIST's algorithm validation program (CAVP); no test specification is published yet for XMSS or HSS. The signer holds the private key: NIST SP 800-208 requires LMS and XMSS key generation and signing to happen inside a hardware module validated to FIPS 140 with Level 3 or higher physical security, and the NSA's CNSA 2.0 FAQ says signers that are National Security Systems must follow SP 800-208 (which means CMVP-validated hardware) or other NSA guidance, while a product that only verifies signatures needs only the CAVP test.

Two other integrity checks sit beside the signature, and they are different kinds of rule. NIST SP 800-193 is a design guideline for platform builders (protect, detect and recover firmware) and names no validation program. The FIPS 140-3 integrity test is a requirement on a cryptographic module: the module checks its own software and firmware before it is used, and the test is run by an accredited laboratory and validated by the CMVP. A TPM and Caliptra are both roots of trust that record measurements and sign reports about them, but a TPM sits on the host and reports what the platform's firmware and boot software loaded, while Caliptra is a block inside a chip that keeps its own measurements, including of the firmware loaded into it.

### What to remember from Secure Boot & Firmware PQC

Firmware vendors are at different stages of PQC: Insyde, Dell and HPE state that PQC firmware signing is available, AMI has announced a working implementation, and open-source EDK2 work is in progress. In the interim, organizations should plan for the move to post-quantum signatures (a dual RSA + ML-DSA Secure Boot stage is one possible pattern, which waits for specification and firmware support) and audit UEFI NVRAM capacity to accommodate the larger public keys and signatures.

### How Secure Boot & Firmware PQC is changing in practice

Firmware vendors are at different stages of PQC-capable UEFI implementations, while organizations are auditing their NVRAM capacity and considering dual-signature (RSA + ML-DSA) boot chains, once specification and firmware support allow, to keep older systems working during the transition.
