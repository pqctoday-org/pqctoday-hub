// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  ClaimScopeLadder,
  TrustBoundaryMap,
  type ClaimLadderRung,
  type TrustBoundaryNode,
  type TrustBoundaryZone,
} from '@/components/grammar/infographics'
import { BOOT_CHAIN_STAGES, FIRMWARE_ALGO_SIZES, UEFI_KEY_TYPES } from '../data/secureBootConstants'
import { LAB_TESTS_SUMMARY_ROWS } from '../data/labTestsSummaryRows'

function buildSecureBootZones(): TrustBoundaryZone[] {
  const keyById = (id: string) => UEFI_KEY_TYPES.find((k) => k.id === id)
  const stageById = (id: string) => BOOT_CHAIN_STAGES.find((s) => s.id === id)
  const rsaSize = FIRMWARE_ALGO_SIZES.find((a) => a.algorithm === 'RSA-2048')
  const mlDsa65Size = FIRMWARE_ALGO_SIZES.find((a) => a.algorithm === 'ML-DSA-65')

  const pk = keyById('PK')
  const kek = keyById('KEK')
  const db = keyById('db')
  const dbx = keyById('dbx')
  const mok = keyById('MOK')
  const uefiFw = stageById('uefi-firmware')
  const bootloader = stageById('bootloader')
  const kernel = stageById('os-kernel')

  const updateAuthNodes: TrustBoundaryNode[] = [
    {
      id: 'sb-pk',
      label: `PK (${pk?.fullName ?? 'Platform Key'})`,
      sublabel: `${pk?.owner ?? 'OEM'} · ${pk?.currentAlgorithm ?? 'RSA-2048/4096'} → ${pk?.pqcAlgorithm ?? 'ML-DSA-65'}`,
      badge: 'Root of policy',
      tone: 'critical',
      detail:
        pk?.description ??
        'Single OEM root key authorizing KEK updates and Secure Boot state transitions.',
      risk: 'Controls KEK enrollment and db/dbx administrative updates — not used directly to verify OS bootloaders.',
    },
    {
      id: 'sb-kek',
      label: `KEK (${kek?.fullName ?? 'Key Exchange Key'})`,
      sublabel: `${kek?.owner ?? 'OS Vendor / OEM'} · Authorizes db & dbx variable updates`,
      badge: 'Updates db/dbx only',
      tone: 'critical',
      detail:
        kek?.description ??
        'Authorizes signed updates to db and dbx. KEK does not verify boot images.',
      risk: 'A KEK signs db/dbx updates, not bootloaders or kernels; migrate PK/KEK update authorization as a distinct surface from db image checks.',
    },
  ]

  const bootVerifyNodes: TrustBoundaryNode[] = [
    {
      id: 'sb-db-dbx',
      label: `db & dbx (${db?.fullName ?? 'Authorized'} / Forbidden Lists)`,
      sublabel: `Minimal self-signed cert: 809 B RSA-2048 vs 5,538 B ML-DSA-65 (OpenSSL 3.6.3)`,
      badge: 'Image verification',
      tone: 'warn',
      detail: `UEFI checks boot images against db (${db?.pqcAlgorithm ?? 'ML-DSA-65 X.509'}) and rejects entries in dbx (${dbx?.cnsaAlgorithm ?? 'SHA-384/SHA-512'}). Raw signature grows from ${rsaSize?.signatureBytes ?? 256} B to ${(mlDsa65Size?.signatureBytes ?? 3309).toLocaleString('en-US')} B.`,
      risk: 'Larger ML-DSA certificates can exhaust platform UEFI NVRAM variable storage; check QueryVariableInfo() before migration.',
    },
    {
      id: 'sb-mok-shim',
      label: `MOK & Bootloader (${bootloader?.name ?? 'shim / GRUB2'})`,
      sublabel: `${mok?.fullName ?? 'Machine Owner Key'} · shim verifies GRUB2; UEFI checks shim against db`,
      badge: 'Pre-OS chain',
      tone: 'info',
      detail:
        bootloader?.description ??
        'UEFI verifies shim against db; shim verifies GRUB2/kernel using distro keys and MOK.',
      risk: bootloader?.pqcStatus,
    },
    {
      id: 'sb-kernel',
      label: kernel?.name ?? 'OS Kernel & Modules',
      sublabel: `${kernel?.currentAlgorithm ?? 'RSA-4096'} → Linux 7.0+ ML-DSA module signing / 7.2+ IMA`,
      badge: 'OS handoff',
      tone: 'info',
      detail: kernel?.description ?? 'Bootloader verifies kernel image before execution.',
      risk: kernel?.pqcStatus,
    },
  ]

  const hardwareNodes: TrustBoundaryNode[] = [
    {
      id: 'sb-oem-fw',
      label: uefiFw?.name ?? 'UEFI Firmware (Hardware RoT)',
      sublabel: uefiFw?.signingKey ?? 'OEM Code Signing Key (public-key hash in hardware)',
      badge: 'Hardware boot',
      tone: 'critical',
      detail:
        uefiFw?.description ?? 'OEM-signed platform firmware verified before UEFI Secure Boot.',
      risk: 'Firmware verification anchors are often long-lived; NSS acquisitions from Jan 2027 forbid non-quantum-resistant burned-in roots.',
    },
    {
      id: 'sb-pcr7',
      label: 'TPM PCR[7] & Disk-Encryption Sealing',
      sublabel: 'Measures PK, KEK, db, dbx authority state on every boot',
      badge: 'Re-seal required',
      tone: 'warn',
      detail:
        'Enrolling new ML-DSA PK, KEK, or db certificates changes PCR[7] measurements. Any disk encryption (such as BitLocker TPM protectors) sealed to PCR[7] must be backed up and re-sealed.',
      risk: 'Updating Secure Boot keys without a recovery-key backup and PCR[7] re-seal workflow locks sealed volumes.',
    },
  ]

  return [
    {
      id: 'sb-update-auth',
      label: 'Variable-Update Authorization Boundary',
      sublabel: 'PK → KEK signs db/dbx administrative updates (NOT bootloaders)',
      badge: `${updateAuthNodes.length} policy keys`,
      kind: 'protected',
      nodes: updateAuthNodes,
    },
    {
      id: 'sb-boot-verify',
      label: 'Boot-Image Verification Boundary',
      sublabel: 'db / dbx / MOK verify shim → GRUB2 → OS Kernel',
      badge: `${bootVerifyNodes.length} verify stages`,
      kind: 'boundary',
      nodes: bootVerifyNodes,
    },
    {
      id: 'sb-hardware-rot',
      label: 'Hardware Firmware & PCR[7] Boundary',
      sublabel: 'OEM firmware verification + TPM Secure Boot authority measurement',
      badge: `${hardwareNodes.length} platform anchors`,
      kind: 'external',
      nodes: hardwareNodes,
    },
  ]
}

function buildSecureBootAssuranceRungs(): ClaimLadderRung[] {
  const verifierRow = LAB_TESTS_SUMMARY_ROWS.find((r) => r.id === 'verifier-only')
  const nssSignerRow = LAB_TESTS_SUMMARY_ROWS.find((r) => r.id === 'signer-nss')
  const niapRow = LAB_TESTS_SUMMARY_ROWS.find((r) => r.id === 'niap-verify-only')

  return [
    {
      id: 'sb-rung-cavp-verify',
      rungNumber: 1,
      label: 'Device Verifier CAVP sigVer',
      badge: 'Verification only',
      tone: 'info',
      proves: `${verifierRow?.who ?? 'Code that only verifies signatures'}: ${verifierRow?.expects ?? 'CAVP is all the NSA expects.'} For NIAP products that only verify: ${niapRow?.expects ?? 'CAVP, not CMVP, is expected.'}`,
      doesNotProve:
        'An algorithm validation on verification code does not validate the signing HSM, protect signing private keys, or constitute a FIPS 140-3 module certificate.',
      checkHow:
        'Confirm CAVP sigVer algorithm validation for the verifier code and separate it from the hardware validation required for NSS signers.',
    },
    {
      id: 'sb-rung-interim-hybrid',
      rungNumber: 2,
      label: 'Interim Hybrid RSA TPM AIK + Software ML-DSA',
      badge: 'Not quantum-safe attestation',
      tone: 'warn',
      proves:
        'Pairs an existing pre-v185 TPM RSA-2048 AIK quote with a software ML-DSA-65 signature over the same quote, PCR claims, and freshness nonce.',
      doesNotProve:
        'Does not deliver hardware-rooted post-quantum attestation: the software ML-DSA key lives outside the TPM with no hardware root of trust and unresolved key provenance.',
      checkHow:
        'Treat the software co-signature as an illustrative transitional sketch only; verify that any attestation claim ties the PQC signing key to a hardware root of trust.',
    },
    {
      id: 'sb-rung-hw-rot',
      rungNumber: 3,
      label: 'TPM 2.0 v185 / Caliptra 2.1–2.2 Hardware RoT',
      badge: 'Hardware PQC RoT',
      tone: 'ok',
      proves:
        'Hardware root-of-trust specifications defining native post-quantum attestation keys: TCG TPM 2.0 Library v185 (ML-DSA, HashML-DSA, ML-KEM) and Caliptra 2.1/2.2 SoC DICE RoT with Adams Bridge ML-DSA-87 PCR signing.',
      doesNotProve:
        'Specification publication does not prove a shipped motherboard TPM or SoC implements v185 or Caliptra 2.2.',
      checkHow:
        'Query shipping hardware with tpm2_getcap properties-fixed / algorithms (TPM_PT_REVISION and TPM_PT_ML_PARAMETER_SETS) and verify silicon release documentation.',
    },
    {
      id: 'sb-rung-nss-cmvp',
      rungNumber: 4,
      label: 'NSS Firmware Signer (SP 800-208 §8.1, CMVP FIPS 140-3 L3+)',
      badge: 'Signing assurance',
      tone: 'ok',
      proves: `${nssSignerRow?.who ?? 'A signer that is itself an NSS'}: ${nssSignerRow?.expects ?? 'Must follow SP 800-208, hardware validated by CMVP, waivers not granted.'} Enforces non-exportable keys, internal entropy, and physical Level 3+ hardware security.`,
      doesNotProve:
        'A signing HSM certificate covers only the module inside its cryptographic boundary — not downstream device verifiers or unsigned update flows.',
      checkHow:
        'Check the CMVP FIPS 140-3 Level 3+ certificate, Security Policy approved-algorithm scope, and accredited lab confirmation of SP 800-208 §8.1 / IG C.N controls.',
    },
  ]
}

export const SecureBootTrustBoundaryVisual: FC = () => {
  const zones = useMemo(() => buildSecureBootZones(), [])
  return (
    <TrustBoundaryMap
      title="UEFI Secure Boot Trust & Variable-Update Boundaries"
      description="Separates administrative variable-update authority (PK → KEK updating db/dbx) from boot-image signature verification (db/dbx/MOK → shim → GRUB2 → OS kernel) and PCR[7] sealing impact."
      zones={zones}
      crossings={[
        {
          id: 'sb-cross-kek-db',
          from: 'sb-update-auth',
          to: 'sb-boot-verify',
          label: 'KEK-signed updates enroll or revoke entries in db and dbx (not bootloaders)',
          tone: 'warn',
        },
        {
          id: 'sb-cross-fw-pcr7',
          from: 'sb-boot-verify',
          to: 'sb-hardware-rot',
          label: 'Active PK/KEK/db state extends TPM PCR[7] (triggers BitLocker re-seal)',
          tone: 'info',
        },
      ]}
      note="Minimal self-signed certificate sizes measured with OpenSSL 3.6.3: 809 B (RSA-2048) vs 5,538 B (ML-DSA-65); production certificates with full extensions are larger."
      source="UEFI Specification 2.11, SecureBootPQC constants, OpenSSL 3.6.3 measurements"
    />
  )
}

export const SecureBootAssuranceLadderVisual: FC = () => {
  const rungs = useMemo(() => buildSecureBootAssuranceRungs(), [])
  return (
    <ClaimScopeLadder
      title="Secure Boot & Hardware Attestation Assurance Ladder"
      description="Contrasts CAVP verifier validation and interim software co-signatures against hardware-rooted TPM 2.0 v185 / Caliptra RoT and CMVP FIPS 140-3 L3+ firmware signers."
      rungs={rungs}
      defaultSelectedId="sb-rung-hw-rot"
      note="Distinguish signature verification (CAVP) from hardware-protected signing (CMVP FIPS 140-3 L3+) and platform firmware resiliency design guidelines (SP 800-193)."
      source="NSA CNSA 2.0 FAQ v2.2, TCG TPM 2.0 v185, Caliptra 2.1/2.2, NIST SP 800-208 §8.1"
    />
  )
}
