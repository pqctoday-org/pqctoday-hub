// SPDX-License-Identifier: AGPL-3.0-only

export type UEFIKeyType = 'PK' | 'KEK' | 'db' | 'dbx' | 'MOK'
export type FirmwareVendor = 'AMI' | 'Insyde' | 'Tianocore' | 'Dell' | 'HPE' | 'Intel'
export type TPMVersion = '1.2' | '2.0'
export type AttestationType = 'measured-boot' | 'tpm-quote' | 'dice' | 'fido-onboard' | 'remote-tls'
export type SecureBootState = 'disabled' | 'setup' | 'enabled' | 'deployed'
export type PQCMigrationStatus = 'available' | 'announced' | 'in-progress'

export interface UEFIKeyTypeInfo {
  id: UEFIKeyType
  name: string
  fullName: string
  description: string
  currentAlgorithm: string
  typicalSize: string
  pqcAlgorithm: string
  /** Algorithm for National Security Systems per the NSA CNSA 2.0 FAQ v2.2 (algorithm table p.7-8; LMS/XMSS only, no HSS/XMSS^MT, p.11). */
  cnsaAlgorithm: string
  pqcSize: string
  quantumVulnerable: boolean
  owner: string
  migrationPriority: 'critical' | 'high' | 'medium' | 'low'
}

export interface TPMPCREntry {
  index: number
  name: string
  description: string
  measuredBy: string
  pqcRelevance: string
}

/**
 * forgeryUrgency is the module's migration-priority rubric for a signature or
 * attestation key. A signature protects no secret, so it is not a
 * harvest-now-decrypt-later exposure: the risk is forgery once a CRQC exists,
 * and the urgency follows how long the device and its trust anchors stay in
 * the field (NSA CNSA 2.0 FAQ v2.2 p.13: firmware-signing algorithms are
 * "frequently locked in for the life of a system").
 */
export interface BootChainStage {
  id: string
  name: string
  order: number
  description: string
  signingKey: string
  currentAlgorithm: string
  pqcStatus: string
  forgeryUrgency: 'critical' | 'high' | 'medium' | 'low' | 'none'
}

export interface AttestationTypeInfo {
  id: AttestationType
  name: string
  description: string
  currentCrypto: string
  forgeryUrgency: 'critical' | 'high' | 'medium' | 'low'
  pqcMigrationPath: string
  tpmNative: boolean
  standardsBody: string
}

export interface AlgorithmSizeRecord {
  algorithm: string
  type: 'classical' | 'pqc'
  publicKeyBytes: number
  privateKeyBytes: number
  signatureBytes: number
  /** PQC rows: the NIST security category (FIPS 204 / 205). Classical rows: the comparable security
   *  strength in bits (SP 800-57 Part 1 Rev. 5 Table 2), which is a different measure. */
  nistLevel: string
  quantumSafe: boolean
}

// ── UEFI Key Types ────────────────────────────────────────────────────────────

export const UEFI_KEY_TYPES: UEFIKeyTypeInfo[] = [
  {
    id: 'PK',
    name: 'PK',
    fullName: 'Platform Key',
    description:
      'Root of trust for UEFI Secure Boot. Owned by the platform manufacturer (OEM). Controls the key exchange keys (KEKs). Only one PK may be enrolled. Compromise of the PK invalidates the entire Secure Boot chain.',
    currentAlgorithm: 'RSA-2048 or RSA-4096',
    typicalSize: '256–512 B public key',
    pqcAlgorithm: 'ML-DSA-65 (FIPS 204)',
    cnsaAlgorithm: 'ML-DSA-87; LMS or XMSS (SP 800-208) where the key signs firmware or software',
    pqcSize: '1,952 B public key, 3,309 B signature',
    quantumVulnerable: true,
    owner: 'OEM / Platform Manufacturer',
    migrationPriority: 'critical',
  },
  {
    id: 'KEK',
    name: 'KEK',
    fullName: 'Key Exchange Key',
    description:
      'Authorizes updates to the Signature Database (db) and Forbidden Signatures Database (dbx): an update must be signed by an enrolled KEK (or by the PK). It is not what boot images are checked against; that is db. Each operating system (and some third-party applications) can enroll a KEK, and multiple KEKs may be enrolled. Compromise allows unauthorized db updates.',
    currentAlgorithm: 'RSA-2048',
    typicalSize: '256 B public key',
    pqcAlgorithm: 'ML-DSA-65 (FIPS 204)',
    cnsaAlgorithm: 'ML-DSA-87; LMS or XMSS (SP 800-208) where the key signs firmware or software',
    pqcSize: '1,952 B public key, 3,309 B signature',
    quantumVulnerable: true,
    owner: 'OS Vendor / OEM',
    migrationPriority: 'critical',
  },
  {
    id: 'db',
    name: 'db',
    fullName: 'Authorized Signature Database',
    description:
      'Contains allowed signatures, certificate hashes, and image hashes. UEFI firmware checks bootloaders and drivers against db before executing. Larger with PQC certificates due to ML-DSA certificate size (a minimal self-signed ML-DSA-65 certificate is about 5.5 KB vs about 0.8 KB for RSA-2048, measured with OpenSSL 3.6.3).',
    currentAlgorithm: 'RSA-2048 certificates',
    typicalSize: '0.8 KB per minimal certificate (809 B, measured)',
    pqcAlgorithm: 'ML-DSA-65 X.509 certificates',
    cnsaAlgorithm:
      'ML-DSA-87 certificates; LMS or XMSS (SP 800-208) for firmware or software signatures',

    pqcSize: '5.5 KB per minimal certificate (5,538 B, measured)',
    quantumVulnerable: true,
    owner: 'OS Vendor / Software Publisher',
    migrationPriority: 'high',
  },
  {
    id: 'dbx',
    name: 'dbx',
    fullName: 'Forbidden Signatures Database',
    description:
      'Contains forbidden image digests and certificate revocation entries. Certificate digest records can carry a revocation time. Keep the list current under the platform’s update policy.',
    currentAlgorithm: 'Image digests and certificate revocation records',
    typicalSize: 'Variable (grows over time)',
    pqcAlgorithm: 'Keep the revocation records that still apply',
    cnsaAlgorithm: 'SHA-384 or SHA-512 (CNSA 2.0 hash algorithms)',

    pqcSize: 'Depends on the record type and the number of entries',
    quantumVulnerable: false,
    owner: 'UEFI Forum / OEM / OS Vendor',
    migrationPriority: 'low',
  },
  {
    id: 'MOK',
    name: 'MOK',
    fullName: 'Machine Owner Key',
    description:
      'User-managed Secure Boot extension maintained by shim (RHEL/Ubuntu). Allows enrollment of custom signing keys without modifying db. MOKManager runs before the OS. Used for kernel modules, custom bootloaders.',
    currentAlgorithm: 'RSA-2048 or RSA-4096',
    typicalSize: '256–512 B',
    pqcAlgorithm: 'ML-DSA-65 (when shim supports FIPS 204)',
    cnsaAlgorithm: 'ML-DSA-87 (when shim supports FIPS 204)',

    pqcSize: '1,952 B public key',
    quantumVulnerable: true,
    owner: 'Machine Owner / Admin',
    migrationPriority: 'medium',
  },
]

// ── TPM PCR Banks ─────────────────────────────────────────────────────────────

export const TPM_PCR_BANKS: TPMPCREntry[] = [
  {
    index: 0,
    name: 'PCR[0]',
    description: 'Core System Firmware executable code (BIOS/UEFI code)',
    measuredBy: 'Firmware (pre-OS)',
    pqcRelevance: 'Captures UEFI firmware integrity; changes when PQC firmware is flashed',
  },
  {
    index: 1,
    name: 'PCR[1]',
    description: 'Core System Firmware data (BIOS/UEFI configuration)',
    measuredBy: 'Firmware (pre-OS)',
    pqcRelevance: 'UEFI Secure Boot variable changes (db/KEK/PK updates) extend this PCR',
  },
  {
    index: 2,
    name: 'PCR[2]',
    description: 'Extended or plugin firmware code (Option ROMs)',
    measuredBy: 'Firmware (pre-OS)',
    pqcRelevance: 'PCI device firmware with PQC signing will affect this measurement',
  },
  {
    index: 3,
    name: 'PCR[3]',
    description: 'Extended or plugin firmware data',
    measuredBy: 'Firmware (pre-OS)',
    pqcRelevance: 'Option ROM configuration data',
  },
  {
    index: 4,
    name: 'PCR[4]',
    description: 'IPL code (bootloader) including address of code, e.g., MBR, EFI load option',
    measuredBy: 'Firmware (pre-OS)',
    pqcRelevance:
      'Bootloader (GRUB2, systemd-boot) measurement; changes when bootloader is re-signed with ML-DSA',
  },
  {
    index: 5,
    name: 'PCR[5]',
    description: 'IPL code data (bootloader configuration)',
    measuredBy: 'Firmware (pre-OS)',
    pqcRelevance: 'Bootloader config files; may change during PQC migration',
  },
  {
    index: 7,
    name: 'PCR[7]',
    description: 'Secure Boot state: variables, policy, and authority',
    measuredBy: 'Firmware (pre-OS)',
    pqcRelevance:
      'CRITICAL: All Secure Boot key changes (PK/KEK/db enrollment) extend PCR[7]. Migrating to ML-DSA will change this PCR — BitLocker and disk encryption must re-seal against new PCR[7] value.',
  },
  {
    index: 8,
    name: 'PCR[8]',
    description: 'Commands and scripts passed to the bootloader',
    measuredBy: 'Bootloader (OS pre-boot)',
    pqcRelevance: 'GRUB2 command lines; used in remote attestation policies',
  },
  {
    index: 9,
    name: 'PCR[9]',
    description: 'Files loaded by the bootloader (kernel image, initrd)',
    measuredBy: 'Bootloader (OS pre-boot)',
    pqcRelevance: 'Kernel image hash; changes when PQC-signed kernel is loaded',
  },
  {
    index: 10,
    name: 'PCR[10]',
    description: 'Linux IMA aggregate of runtime file measurements (kernel default)',
    measuredBy: 'Linux IMA',
    // Linux security/integrity/ima/Kconfig: IMA_MEASURE_PCR_IDX defaults to 10,
    // with an expert configuration range of 8–14 (source checked 11 November 2026).
    // https://github.com/torvalds/linux/blob/master/security/integrity/ima/Kconfig
    pqcRelevance:
      'Check CONFIG_IMA_MEASURE_PCR_IDX and the measurement log before selecting PCRs for a quote. The default is PCR[10]; an explicit configuration of 12 requires PCR[12] in the verifier policy. A PCR index does not establish signature or PQC algorithm support.',
  },
  {
    index: 11,
    name: 'PCR[11]',
    description: 'BitLocker boot-time access control (Windows) / systemd-boot (Linux) measurements',
    measuredBy: 'OS Boot Manager',
    pqcRelevance: 'Used by BitLocker sealing; critical to re-seal after PK/KEK/db migration',
  },
  {
    index: 14,
    name: 'PCR[14]',
    description: 'MOK certificates and MOK state (shim)',
    measuredBy: 'shim + MOKManager',
    pqcRelevance:
      'MOK list changes when ML-DSA MOK keys are enrolled; affects Linux remote attestation',
  },
  {
    index: 15,
    name: 'PCR[15]',
    description: 'Platform- or application-specific measurements; not the Linux IMA default',
    measuredBy: 'OS / Applications (platform profile)',
    pqcRelevance:
      'Select this PCR only when the platform measurement profile assigns it. Do not substitute it for the Linux IMA aggregate, which defaults to PCR[10].',
  },
]

// ── Boot Chain Stages ─────────────────────────────────────────────────────────

export const BOOT_CHAIN_STAGES: BootChainStage[] = [
  {
    id: 'uefi-firmware',
    name: 'UEFI Firmware',
    order: 0,
    description:
      'The UEFI firmware itself (AMI APTIO, Insyde H2O, etc.) is the first code to run after power-on. The OEM signs it, and on platforms that use Intel Boot Guard or the AMD Platform Security Processor, that hardware can verify the signature before UEFI Secure Boot validation begins.',
    signingKey: 'OEM Code Signing Key (its public-key hash is provisioned in hardware)',
    currentAlgorithm: 'RSA-2048 with SHA-256',
    pqcStatus:
      'Vendor statements differ: see the Firmware Vendor Matrix (Intel Boot Guard, AMI, Insyde)',
    forgeryUrgency: 'critical',
  },
  {
    id: 'uefi-db-check',
    name: 'UEFI Secure Boot Validation',
    order: 1,
    description:
      'UEFI checks the bootloader against the Authorized Signature Database (db): db must hold the image hash or a certificate that verifies the image signature, and dbx must not forbid it (UEFI Specification 2.11, Sec. 32.5). Who may change db is a separate question: updates to db and dbx must be signed by an enrolled KEK (or the PK), and updates to the KEK list by the PK. The image-signing trust in db and the update-authorizing PK and KEK are two different PQC migration surfaces.',
    signingKey: 'Bootloader Code Signing Certificate (in db)',
    currentAlgorithm: 'RSA-2048 or RSA-4096 EFI signature list',
    pqcStatus:
      'Image checks need firmware that supports the algorithm and db entries that use it; PK and KEK (update authorization) are migrated as a separate step. The UEFI Specification 2.11 Secure Boot section read here names no post-quantum signature type, so check the current specification and your firmware vendor.',
    forgeryUrgency: 'critical',
  },
  {
    id: 'bootloader',
    name: 'Bootloader (GRUB2 / systemd-boot / shim)',
    order: 2,
    description:
      'The bootloader is loaded and executed after UEFI signature verification. Shim (on RHEL/Ubuntu) is verified against db like any other image, so the certificate that signed it must be in db; a KEK does not sign images, it authorizes updates to db and dbx. GRUB2 or systemd-boot is then signature-checked by shim. Each layer must independently verify PQC signatures.',
    signingKey: 'Microsoft UEFI CA (for shim) / Distro signing key (for GRUB2)',
    currentAlgorithm: 'RSA-2048 (shim)',
    pqcStatus:
      'Shim: the pre-release 17.0-rc1 (18 December 2026) adds ML-DSA verification, but the release notes of the latest stable version, 16.1 (13 August 2025), do not mention post-quantum signatures; check the shim and GRUB2 projects for current status',
    forgeryUrgency: 'high',
  },
  {
    id: 'os-kernel',
    name: 'OS Kernel',
    order: 3,
    description:
      'The OS kernel image is verified by the bootloader before execution. Linux uses IMA (Integrity Measurement Architecture) for runtime file integrity. Windows uses Code Integrity (CI.dll). Both must support ML-DSA verification for PQC-signed kernels.',
    signingKey: 'Kernel Build Signing Key (stored in distro HSM)',
    currentAlgorithm: 'RSA-4096 (Linux kernel signing)',
    pqcStatus:
      'ML-DSA kernel module signing is in mainline Linux from 7.0 (X.509 and PKCS#7); IMA/EVM ML-DSA signature verification from 7.2.',
    forgeryUrgency: 'high',
  },
  {
    id: 'drivers',
    name: 'Kernel Modules & Drivers',
    order: 4,
    description:
      'Kernel modules (device drivers, security modules) must be signed to load on systems with Secure Boot enabled. On Linux, modules have their own signing key; by default the kernel build generates it. On Windows 10 version 1607 and later, new kernel-mode drivers must be signed through Microsoft’s Dev Portal; older cross-signed drivers are still accepted in some cases.',
    signingKey: 'Module signing key (generated during the kernel build by default)',
    currentAlgorithm: 'RSA-2048 or RSA-4096',
    pqcStatus: 'Dependent on kernel signing migration; follows OS kernel timeline',
    forgeryUrgency: 'medium',
  },
]

// ── Attestation Types ─────────────────────────────────────────────────────────

export const ATTESTATION_TYPES: AttestationTypeInfo[] = [
  {
    id: 'measured-boot',
    name: 'Measured Boot',
    description:
      'TPM PCR banks record measurements of each boot stage. Values are deterministic for identical configurations. No signature operations during boot — every measurement digest is extended to a PCR bank using the matching algorithm.',
    currentCrypto: 'SHA-256 hash extends (no signatures in measurement itself)',
    forgeryUrgency: 'low',
    pqcMigrationPath:
      'PCR hash operations (SHA-256/SHA-384) are quantum-safe. Migration needed only for TPM Quote signatures used during attestation verification.',
    tpmNative: true,
    standardsBody: 'TCG (Trusted Computing Group)',
  },
  {
    id: 'tpm-quote',
    name: 'TPM Quote',
    description:
      'TPM uses an Attestation Identity Key (AIK) to sign a snapshot of selected PCR values plus a nonce. The relying party verifies the AIK certificate chain and the PCR values match expected golden values.',
    currentCrypto: 'RSA-2048 or ECDSA P-256 (AIK signing key)',
    forgeryUrgency: 'high',
    pqcMigrationPath:
      'TPM 2.0 Library v185 (TCG, March 2026) introduces support for ML-DSA, HashML-DSA, and ML-KEM. A TPM built to an earlier library version can only add a software ML-DSA signature next to the TPM’s RSA quote; that sketch has limits (the signature must cover the quote and PCR claims and the nonce, and a software key has no hardware root of trust), so it is not by itself quantum-safe attestation. Product availability depends on the TPM vendor.',
    tpmNative: true,
    standardsBody: 'TCG (Trusted Computing Group)',
  },
  {
    id: 'dice',
    name: 'DICE (Device Identifier Composition Engine)',
    description:
      "Layered identity derived from immutable hardware secrets. Each software layer derives its identity from the previous layer's measurement. Used in IoT and constrained devices as a TPM alternative.",
    currentCrypto: 'ECDSA P-256 or Ed25519 (layer-derived keys)',
    forgeryUrgency: 'high',
    pqcMigrationPath:
      'TCG DICE Hardware Requirements describe deriving an identity value from a Unique Device Secret and the identity of the first mutable code, and name no signature algorithm. As one open-silicon DICE example in the Hub Library, the CHIPS Alliance Caliptra 2.1 specification implements TCG DICE attestation: its hardware specification describes PCR signing as following the ECC sign flow, while its Adams Bridge ML-DSA documentation lists a separate hardware control for ML-DSA-87 key generation and PCR signing (Caliptra 2.2, released 15 December 2026, is the version the Tessera Chip Requirements call for). Migration feasibility on any specific DICE device depends on whether its immutable boot layer and attestation keys are fixed in silicon or updatable under the vendor’s hardware specification.',
    tpmNative: false,
    standardsBody: 'TCG DICE Working Group / IETF RATS',
  },
  {
    id: 'fido-onboard',
    name: 'FIDO Device Onboard (FDO)',
    description:
      'Automated device onboarding protocol using device attestation certificates. Device proves identity to rendezvous server during first boot. OEM transfers ownership securely. Used in cloud and edge deployments.',
    currentCrypto: 'ECDSA P-256 or P-384 (device attestation; FDO 1.1 also allows Intel EPID)',
    forgeryUrgency: 'high',
    pqcMigrationPath:
      'No post-quantum path is specified yet. FDO 2.0 (Proposed Standard, 2 April 2026) says post-quantum support is “highly recommended, but not mandated” and is not present in that version; the FIDO Alliance anticipates adding it later. Device attestation certificates are issued at manufacture, so plan for the OEM supply chain to change first.',
    tpmNative: false,
    standardsBody: 'FIDO Alliance',
  },
  {
    id: 'remote-tls',
    name: 'Remote Attestation via TLS',
    description:
      'Device presents attestation evidence (TPM quote, DICE certificate chain) embedded in a TLS connection. Relying party validates via RA-TLS or a custom attestation extension. Common in confidential computing.',
    currentCrypto: 'TLS 1.3 (ECDH + ECDSA) + embedded attestation signature',
    forgeryUrgency: 'critical',
    pqcMigrationPath:
      'TLS layer: migrate to ML-KEM-768 + ML-DSA-65 hybrid (existing TLS 1.3 PQC migration path). Attestation layer: replace embedded RSA/ECDSA signatures with ML-DSA-65. The TLS key exchange is exposed to harvest-now-decrypt-later (a recorded session can be decrypted later), so migrate it first. The embedded attestation signatures are a forgery risk once a CRQC exists, so their urgency follows how long the device and its trust anchors stay in service.',
    tpmNative: false,
    standardsBody: 'IETF RATS WG / Confidential Computing Consortium',
  },
]

// ── Algorithm Size Reference ──────────────────────────────────────────────────

export const FIRMWARE_ALGO_SIZES: AlgorithmSizeRecord[] = [
  {
    algorithm: 'RSA-2048',
    type: 'classical',
    publicKeyBytes: 256,
    privateKeyBytes: 1192,
    signatureBytes: 256,
    nistLevel: '112-bit (classical)',
    quantumSafe: false,
  },
  {
    algorithm: 'RSA-4096',
    type: 'classical',
    publicKeyBytes: 512,
    privateKeyBytes: 2350,
    signatureBytes: 512,
    nistLevel: '128–192-bit (classical)',
    quantumSafe: false,
  },
  {
    algorithm: 'ECDSA P-256',
    type: 'classical',
    publicKeyBytes: 65,
    privateKeyBytes: 32,
    signatureBytes: 72,
    nistLevel: '128-bit (classical)',
    quantumSafe: false,
  },
  {
    algorithm: 'ECDSA P-384',
    type: 'classical',
    publicKeyBytes: 97,
    privateKeyBytes: 48,
    signatureBytes: 104,
    nistLevel: '192-bit (classical)',
    quantumSafe: false,
  },
  {
    algorithm: 'ML-DSA-44',
    type: 'pqc',
    publicKeyBytes: 1312,
    privateKeyBytes: 2560,
    signatureBytes: 2420,
    nistLevel: 'NIST Level 2',
    quantumSafe: true,
  },
  {
    algorithm: 'ML-DSA-65',
    type: 'pqc',
    publicKeyBytes: 1952,
    privateKeyBytes: 4032,
    signatureBytes: 3309,
    nistLevel: 'NIST Level 3',
    quantumSafe: true,
  },
  {
    algorithm: 'ML-DSA-87',
    type: 'pqc',
    publicKeyBytes: 2592,
    privateKeyBytes: 4896,
    signatureBytes: 4627,
    nistLevel: 'NIST Level 5',
    quantumSafe: true,
  },
  {
    algorithm: 'SLH-DSA-SHA2-128s',
    type: 'pqc',
    publicKeyBytes: 32,
    privateKeyBytes: 64,
    signatureBytes: 7856,
    nistLevel: 'NIST Level 1',
    quantumSafe: true,
  },
]
