// SPDX-License-Identifier: AGPL-3.0-only
import type { TEEArchitecture } from './ccConstants'

export const TEE_ARCHITECTURES: TEEArchitecture[] = [
  {
    id: 'intel-sgx',
    name: 'Intel SGX',
    vendor: 'Intel',
    scope: 'process',
    description:
      'Software Guard Extensions create hardware-isolated enclaves within user-space processes. Code and data inside an enclave are encrypted in memory and inaccessible to the OS, hypervisor, or other processes.',
    isolationMechanism: 'Enclave Page Cache (EPC) with hardware-enforced access control',
    memoryEncryption:
      'Memory Encryption Engine on earlier processors; multi-key total memory encryption on current server Xeons, without the replay-protection tree of the MEE',
    attestationType: 'both',
    attestationRoot: 'Intel DCAP PCK Certificate (ECDSA P-256)',
    maxEnclaveSize:
      '256 MB EPC on pre-third-generation Xeon; hundreds of GB per socket on recent Xeon platforms (Intel, June 2026, EPC by generation)',
    keyManagement:
      'Sealing key derived from MRENCLAVE or MRSIGNER (chosen by the key policy) + CPU SVN via EGETKEY instruction',
    sideChannelProtection: ['AEX-Notify (SGX2)', 'LFENCE serialization'],
    deploymentModel: 'both',
    cloudProviders: ['Azure DCsv3/DCdsv3', 'Alibaba Cloud', 'OVHcloud'],
    maturityLevel: 'mature',
    pqcReadiness: 'none',
    pqcNotes:
      'Intel says SGX will not move to post-quantum attestation: Diamond Rapids will be the last Xeon platform with SGX, and Intel points to TDX instead (Intel staff, Intel Community forum, October and November 2026). SGX keeps its ECDSA-based DCAP attestation, which is quantum-vulnerable. The module assumes SGX sealing uses AES-128 (Grover-halved to 64-bit effective).',
    strengths: [
      'Smallest TCB of any TEE (CPU, Intel-signed attestation enclaves and your enclave code)',
      'Process-level isolation — no hypervisor in trust boundary',
      'Mature SDK and attestation ecosystem (DCAP, Gramine, Occlum)',
      'Widest third-party tooling support',
    ],
    limitations: [
      'Legacy pre-3rd-Gen Xeon EPC cap (256 MB) causes paging overhead on large workloads (expanded to hundreds of GB on recent Xeon platforms)',
      'History of hardware vulnerabilities (Foreshadow, Plundervolt, ÆPIC)',
      'This module covers Xeon data center deployments only; consumer CPU support is not covered',
      'Complex programming model (must partition code into enclave/non-enclave)',
    ],
    radarScores: { isolation: 5, encryption: 4, attestation: 5, cloud: 4, pqc: 2, maturity: 5 },
  },
  {
    id: 'intel-tdx',
    name: 'Intel TDX',
    vendor: 'Intel',
    scope: 'vm',
    description:
      'Trust Domain Extensions provide VM-level isolation through a Secure Arbitration Mode (SEAM) module. Each Trust Domain (TD) runs as a fully isolated VM with encrypted memory, invisible to the hypervisor.',
    isolationMechanism:
      'Intel TDX module in Secure Arbitration Mode (SEAM) mediates all hypervisor-TD interactions; SEPT for address translation',
    memoryEncryption:
      'Total Memory Encryption Multi-Key (TME-MK), AES-XTS per TD (128- or 256-bit key by generation and selection)',
    attestationType: 'remote',
    attestationRoot:
      'Intel TDX Quote signed by a quoting enclave (ECDSA P-256 via DCAP infrastructure)',
    maxEnclaveSize: 'Full VM memory (no EPC limitation)',
    keyManagement:
      'Per-TD encryption key managed by TME-MK hardware; sealing via TD Report binding',
    sideChannelProtection: ['Interrupt filtering', 'MSR access control'],
    deploymentModel: 'both',
    cloudProviders: ['Azure DCesv5', 'GCP C3 (GA, Sep 2024)', 'Alibaba Cloud g8i'],
    maturityLevel: 'emerging',
    pqcReadiness: 'announced',
    pqcNotes:
      'Today TDX uses the same ECDSA-based DCAP attestation as SGX. Intel says post-quantum attestation, based on DICE and ML-DSA, will start with the Diamond Rapids Xeon, and that Sapphire, Emerald and Granite Rapids will not be upgraded (Intel staff, Intel Community forum, October and November 2026). TME-MK supports 128- or 256-bit AES-XTS keys depending on processor generation and selection (prefer 256-bit where enumerated). The module expects future CPUs to add ML-KEM-based memory sealing; we found no published Intel plan for it.',
    strengths: [
      'Full VM isolation — run unmodified OS and applications',
      'No EPC size limitation — full VM memory encrypted',
      'Simpler programming model than SGX (lift-and-shift VMs)',
      'Memory integrity through a TD Owner bit on each cache line and, by default, a MAC',
    ],
    limitations: [
      'Larger TCB than SGX (includes guest OS and the Intel TDX module)',
      'Requires 4th Gen+ Xeon Scalable (Sapphire Rapids)',
      'Cloud-only deployment in practice (limited on-prem availability)',
      'Attestation infrastructure still maturing',
    ],
    radarScores: { isolation: 4, encryption: 4, attestation: 4, cloud: 3, pqc: 2, maturity: 3 },
  },
  {
    id: 'arm-trustzone',
    name: 'ARM TrustZone',
    vendor: 'ARM',
    scope: 'hardware-partition',
    description:
      'TrustZone partitions the processor into Secure World and Normal World at the hardware level. The Secure World runs a trusted OS with exclusive access to secure peripherals, memory regions, and cryptographic accelerators.',
    isolationMechanism:
      'Hardware partition via NS-bit on AXI bus; Secure Monitor Call (SMC) interface',
    memoryEncryption:
      'None defined by TrustZone (the TZASC only controls access; some vendors add inline encryption)',
    attestationType: 'local',
    attestationRoot: 'Platform-specific (OP-TEE + Secure Boot chain, vendor root key)',
    maxEnclaveSize: 'Configurable secure memory region (typically 16–256 MB)',
    keyManagement:
      'Hardware Unique Key (HUK) fused per-chip; derived keys via Secure World key derivation service',
    sideChannelProtection: [
      'Speculative Store Bypass Safe (SSBS) control',
      'Cache partitioning (optional)',
    ],
    deploymentModel: 'on-prem',
    cloudProviders: [],
    maturityLevel: 'mature',
    pqcReadiness: 'community-only',
    pqcNotes:
      'We found no vendor-supplied PQC attestation. Unless a SoC documents post-quantum acceleration, PQC runs in software within the Secure World.',
    strengths: [
      'Widely available: optional on Arm A-profile processors, and on Cortex-M from Armv8-M',
      'Minimal hardware overhead (no memory encryption engine)',
      'Mature ecosystem (OP-TEE, Trusty, vendor TEE OS)',
      'Well-suited for IoT and mobile (power-efficient)',
    ],
    limitations: [
      'One Secure world (Armv8.4-A adds Secure Partitions inside it)',
      'No standardized remote attestation protocol',
      'Limited to local attestation without custom infrastructure',
      'Vendor fragmentation (each SoC vendor has custom Secure World implementation)',
    ],
    radarScores: { isolation: 3, encryption: 2, attestation: 2, cloud: 1, pqc: 1, maturity: 5 },
  },
  {
    id: 'arm-cca',
    name: 'ARM CCA',
    vendor: 'ARM',
    scope: 'vm',
    description:
      'Confidential Compute Architecture introduces Realms — isolated VM-like execution environments managed by a Realm Management Monitor (RMM). CCA separates the hypervisor from the trusted firmware, reducing TCB.',
    isolationMechanism:
      'Realm Management Extension (RME); Granule Protection Table (GPT) enforces memory isolation',
    memoryEncryption:
      'Realm memory encryption; separate keys per Realm need the optional Memory Encryption Contexts extension; the memory-protection mode and key size are implementation-specific, so check the SoC documentation',
    attestationType: 'remote',
    attestationRoot:
      'CCA Attestation Token (Platform token + Realm token; signing algorithm not mandated, ECDSA P-384 in Arm examples)',
    maxEnclaveSize: 'Full Realm memory (VM-sized)',
    keyManagement:
      'Per-Realm memory encryption context assigned by the RMM where the platform supports it; platform attestation key in root of trust',
    sideChannelProtection: ['RME hardware isolation', 'Speculation barriers', 'GPT access control'],
    deploymentModel: 'cloud',
    cloudProviders: [
      'Emerging availability: no cloud-provider GA dates are published in the sources we hold; verify current cloud announcements for ARM v9.2 CCA silicon availability',
    ],
    maturityLevel: 'emerging',
    pqcReadiness: 'module-estimate',
    pqcNotes:
      "We found no published Arm roadmap for PQC support in CCA attestation tokens. The module's own estimate is ML-DSA attestation around 2028, and it assumes initial CCA implementations use ECDSA P-384.",
    strengths: [
      'Designed from scratch for cloud confidential computing',
      'Hypervisor removed from TCB (smaller trust boundary than TrustZone)',
      'Standardized attestation token format (PSA-based)',
      'Multi-tenant Realm isolation',
    ],
    limitations: [
      'Limited production silicon so far; check current SoC availability',
      'Limited cloud provider support initially',
      'Tooling and SDK ecosystem still developing',
      'Requires new ARM v9.2 architecture — no retrofit to existing ARM chips',
    ],
    radarScores: { isolation: 4, encryption: 4, attestation: 4, cloud: 2, pqc: 2, maturity: 2 },
  },
  {
    id: 'amd-sev-snp',
    name: 'AMD SEV-SNP',
    vendor: 'AMD',
    scope: 'vm',
    description:
      'Secure Encrypted Virtualization with Secure Nested Paging provides VM-level memory encryption and integrity protection. SNP adds a Reverse Map Table (RMP) to prevent hypervisor-based memory remapping attacks.',
    isolationMechanism:
      'AMD Secure Processor (ASP) manages VM encryption keys; RMP enforces page ownership',
    memoryEncryption:
      'AES with a per-VM key (AMD documents AES-128 XEX and AES-256 XTS modes; check your EPYC generation)',
    attestationType: 'remote',
    attestationRoot:
      'AMD VCEK certificate (ECDSA P-384 key), signed by the AMD SEV Key under the AMD Root Key (RSA-PSS)',
    maxEnclaveSize: 'Full VM memory (limited only by platform memory)',
    keyManagement:
      'Versioned Chip Endorsement Key (VCEK) derived from CPU fuses; per-VM memory encryption key generated by ASP',
    sideChannelProtection: [
      'RMP integrity checks',
      'VMSA register encryption',
      'SNP firmware attestation',
    ],
    deploymentModel: 'both',
    cloudProviders: ['Azure DCasv5/ECasv5', 'GCP N2D', 'AWS (EPYC-based instances)'],
    maturityLevel: 'mature',
    pqcReadiness: 'module-estimate',
    pqcNotes:
      'AMD VCEK uses ECDSA P-384 (quantum-vulnerable). We found no published AMD date or plan for PQC attestation signing (ML-DSA). AMD documents AES-128 XEX and AES-256 XTS memory encryption modes (check your EPYC generation and guest policy for 256-bit support).',
    strengths: [
      'No application changes needed — encrypts full VM transparently',
      'Strong memory integrity via RMP (prevents hypervisor remapping)',
      'Wide cloud availability (Azure, GCP, AWS)',
      'Hardware-based key management via AMD Secure Processor',
    ],
    limitations: [
      'Larger TCB than SGX (includes full guest OS)',
      'AES-128 example memory key (about 2^64 ideal Grover queries)',
      'VCEK certificate chain tied to AMD root — centralized trust',
      'Performance overhead depends on the workload. Two data points from a 2024 measurement study (Misono et al., ACM Proc. Meas. Anal. Comput. Syst. 8(3), December 2024): 7.29% on average on a memory benchmark suite and 16% on one large-VM machine-learning inference test (Intel TDX: 4.06% and 18%). Other tests in the study were slower still: an HPC benchmark with passive thread waiting took 41% longer on SEV-SNP (73% on TDX)',
    ],
    radarScores: { isolation: 4, encryption: 4, attestation: 4, cloud: 5, pqc: 2, maturity: 4 },
  },
  {
    id: 'risc-v-keystone',
    name: 'RISC-V Keystone',
    vendor: 'RISC-V (Open Source)',
    scope: 'process',
    description:
      'Keystone is an open-source TEE framework for RISC-V processors using Physical Memory Protection (PMP) to create isolated enclaves. It provides a customizable security monitor that mediates all enclave-host interactions.',
    isolationMechanism:
      'Physical Memory Protection (PMP) registers configured by Security Monitor (SM)',
    memoryEncryption:
      'Optional hardware feature of the platform that needs a Security Monitor plug-in',
    attestationType: 'remote',
    attestationRoot: 'Security Monitor attestation key (Ed25519 or platform-specific)',
    maxEnclaveSize:
      'PMP-configurable (hardware-limited by PMP entry count, typically 8-16 regions)',
    keyManagement:
      'Platform root key provisioned at manufacturing; SM-derived enclave keys via KDF',
    sideChannelProtection: [
      'PMP isolation',
      'Cache partitioning (Sanctum variant)',
      'Fence.t instruction',
    ],
    deploymentModel: 'on-prem',
    cloudProviders: [],
    maturityLevel: 'experimental',
    pqcReadiness: 'community-only',
    pqcNotes:
      'Open-source nature allows custom PQC attestation key integration. No production silicon with Keystone TEE support yet. RISC-V Crypto Extension adds AES/SHA but no PQC-specific instructions.',
    strengths: [
      'Fully open-source — auditable security monitor and enclave runtime',
      'Customizable trust model (user-defined SM policies)',
      'No vendor lock-in — runs on any RISC-V processor with PMP',
      'Research platform for novel TEE designs',
    ],
    limitations: [
      'No production-grade silicon deployment',
      'No hardware memory encryption by default',
      'Limited tooling and SDK maturity',
      'PMP entry count limits number of concurrent enclaves',
    ],
    radarScores: { isolation: 3, encryption: 1, attestation: 2, cloud: 0, pqc: 1, maturity: 1 },
  },
  {
    id: 'aws-nitro',
    name: 'AWS Nitro Enclaves',
    vendor: 'AWS',
    scope: 'vm',
    description:
      'Nitro Enclaves are isolated VMs created by the Nitro Hypervisor, a purpose-built lightweight hypervisor. Enclaves have no persistent storage, no external networking, and no operator access — only a vsock channel to the parent instance.',
    isolationMechanism: 'Nitro Hypervisor partitions CPU and memory; no network/storage in enclave',
    memoryEncryption: 'None documented for enclaves (the Nitro Hypervisor isolates enclave memory)',
    attestationType: 'remote',
    attestationRoot: 'Nitro Attestation Document (ECDSA P-384, signed by AWS Nitro root CA)',
    maxEnclaveSize:
      'Set in the allocator (512 MiB by default), within the memory of the parent instance',
    keyManagement:
      'AWS KMS integration via attestation-based key policies; enclave-specific key derivation via Nitro attestation document',
    sideChannelProtection: [
      'Dedicated CPU cores',
      'No shared memory with parent',
      'No operator access',
    ],
    deploymentModel: 'cloud',
    cloudProviders: ['AWS (most Nitro-based instance types)'],
    maturityLevel: 'mature',
    pqcReadiness: 'none',
    pqcNotes:
      'AWS KMS offers ML-DSA signing keys (GA June 2025), ML-KEM key specs (ML_KEM_512, ML_KEM_768, ML_KEM_1024) and hybrid post-quantum TLS (ML-KEM key exchange). AWS pages differ on the China Regions: the AWS KMS hybrid post-quantum TLS page says all endpoints, including FIPS 140-3 validated endpoints, in the Regions where AWS KMS is available; the AWS PQ readiness page lists FIPS and non-FIPS endpoints in commercial and US GovCloud Regions as launched; and the Infrastructure security in AWS KMS page says hybrid post-quantum TLS is supported in all Regions except the China Regions, so check the endpoint and Region you use. Nitro attestation documents still use ECDSA P-384, and the attestation key migration timeline is not public.',
    strengths: [
      'Extremely simple trust model — no OS, no network, no storage in enclave',
      'Tight KMS integration for attestation-based key access',
      'Mature deployment tooling (Nitro CLI, ACM for Nitro)',
      'Same side-channel mitigations as other EC2 instances, with dedicated vCPUs and memory',
    ],
    limitations: [
      'AWS-only — no multi-cloud or on-prem deployment',
      'No persistent state — all data must flow through vsock',
      'Limited debugging capabilities (by design)',
      'Attestation tied to AWS Nitro root CA (vendor lock-in)',
    ],
    radarScores: { isolation: 5, encryption: 3, attestation: 4, cloud: 3, pqc: 1, maturity: 4 },
  },
]

export const TEE_COMPARISON_DIMENSIONS = [
  { key: 'scope', label: 'Isolation Scope' },
  { key: 'memoryEncryption', label: 'Memory Encryption' },
  { key: 'attestationType', label: 'Attestation' },
  { key: 'cloudProviders', label: 'Cloud Availability' },
  { key: 'pqcReadiness', label: 'PQC Readiness' },
  { key: 'maturityLevel', label: 'Maturity' },
] as const
