// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { TrustBoundaryMap } from '@/components/grammar'

export const SecureBootChainMap: FC = () => (
  <TrustBoundaryMap
    title="Hardware-to-Kernel Secure Boot Chain of Trust"
    description="Each stage verifies the next stage's cryptographic signature before execution. Immutable silicon roots cannot easily be patched in the field — making firmware signing a top PQC priority."
    zones={[
      {
        id: 'immutable-root',
        title: 'Immutable Hardware Root of Trust',
        kind: 'protected',
        badge: 'Burned into silicon / OTP fuses',
        nodes: [
          {
            id: 'boot-rom',
            label: '1. Root of Trust (Boot ROM)',
            sublabel: 'OTP fuses or TPM NVRAM public key',
            tone: 'ok',
            detail:
              'Immutable hardware anchor. Public key burned into OTP fuses or stored in TPM NVRAM. If compromised or forged via a quantum-broken key, the entire chain collapses.',
          },
        ],
      },
      {
        id: 'updatable-stages',
        title: 'Verified Boot & Runtime Stages (Field-Updatable)',
        kind: 'untrusted',
        badge: 'Halts if any signature fails',
        nodes: [
          {
            id: 'uefi',
            label: '2. Bootloader (UEFI Secure Boot)',
            sublabel: 'Verified against Secure Boot DB',
            tone: 'info',
            detail:
              'UEFI firmware verifies the bootloader signature against keys in the Secure Boot database before allowing execution.',
          },
          {
            id: 'kernel',
            label: '3. OS Kernel & Drivers',
            sublabel: 'Signed drivers + TPM PCR measured boot',
            tone: 'info',
            detail:
              'Kernel signature verified; signed drivers loaded into protected memory. Measured boot extends TPM PCR registers for remote attestation.',
          },
          {
            id: 'runtime-fw',
            label: '4. Runtime Firmware (NIC, GPU, BMC)',
            sublabel: 'Re-verified before OTA flashing',
            tone: 'warn',
            detail:
              'Device firmware verified before execution. Over-the-air updates require re-verification against the trust chain before flashing; public keys are on-device, so no HNDL capture is needed to forge once a CRQC exists.',
          },
        ],
      },
    ]}
    crossings={[
      {
        id: 'sig-chain',
        from: 'Boot ROM (Immutable Root)',
        to: 'UEFI → Kernel → Device Firmware',
        label: 'Each link verifies the next stage signature (CNSA 2.0 lists LMS/XMSS for firmware)',
        tone: 'high',
      },
    ]}
    source="UEFI Secure Boot, NSA CNSA 2.0 Firmware Signing Guidance, NIST SP 800-208"
  />
)
