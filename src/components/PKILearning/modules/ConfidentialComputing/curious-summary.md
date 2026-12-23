### Confidential Computing & TEEs: the core shift

Confidential Computing uses hardware-based Trusted Execution Environments (TEEs) to protect Data-in-Use. Unlike standard volume encryption (Data-at-Rest) or TLS (Data-in-Transit), TEEs isolate that data in hardware, and most server TEEs also encrypt it in memory (TrustZone and AWS Nitro Enclaves rely on isolation). They are designed to keep out a compromised host operating system, hypervisor or cloud administrator, within the chip vendor's threat model. Side channels, firmware flaws and physical attacks can still break them.

### Why Confidential Computing & TEEs matters now

Quantum computers threaten the TEE trust model in two ways. Grover's algorithm roughly halves the effective strength of symmetric keys (a crude figure): in an idealized model, key search on a 128-bit AES memory key drops to about 2^64 steps. That is a thinner margin, not a break: AES-128 stays in NIST security Category 1. Shor's algorithm, run on a cryptographically relevant quantum computer, could break the public-key signatures that remote attestation relies on: an attestation report is signed by the TEE's attestation key, and Intel documents ECDSA-based attestation for its SGX processors. An attacker who could forge those signatures could impersonate an enclave and receive secrets provisioned from an HSM.

### What to remember from Confidential Computing & TEEs

The attestation signatures used today can be broken by a large quantum computer. Two things have to move: the key exchange that delivers secrets to an enclave, because recorded traffic could be opened later, and then the attestation signatures (to ML-DSA). For memory encryption, prefer 256-bit keys where the processor offers them and data must stay secret for a long time.

### How Confidential Computing & TEEs is changing in practice

Intel, AMD and AWS sign attestation evidence with ECDSA; Arm's token format leaves the algorithm open (its examples use ECDSA). Intel says TDX will get post-quantum attestation from its Diamond Rapids Xeon on, with no launch date, and that SGX will not. We found no published plan from AMD, Arm or AWS. Intel and AMD already document 256-bit memory encryption modes.
