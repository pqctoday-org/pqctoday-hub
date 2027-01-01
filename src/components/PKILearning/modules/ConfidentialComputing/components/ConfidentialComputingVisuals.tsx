// SPDX-License-Identifier: AGPL-3.0-only
import { useMemo, type FC } from 'react'
import {
  ProtocolSequenceDiagram,
  TrustBoundaryMap,
  type ProtocolSequenceActor,
  type ProtocolSequenceMessage,
  type TrustBoundaryNode,
  type TrustBoundaryZone,
} from '@/components/grammar/infographics'
import { TEE_ARCHITECTURES } from '../data/teeArchitectureData'
import { ATTESTATION_FLOWS, MEMORY_ENCRYPTION_ENGINES } from '../data/attestationData'

function buildTeeTrustZones(): TrustBoundaryZone[] {
  const tdx = TEE_ARCHITECTURES.find((a) => a.id === 'intel-tdx')
  const cca = TEE_ARCHITECTURES.find((a) => a.id === 'arm-cca')
  const dcap = ATTESTATION_FLOWS.find((f) => f.id === 'intel-dcap')
  const engineCount = MEMORY_ENCRYPTION_ENGINES.length

  const untrustedNodes: TrustBoundaryNode[] = [
    {
      id: 'cc-host-os',
      label: 'Host OS, Hypervisor & Cloud Control Plane',
      sublabel: 'Schedules VMs/enclaves and forwards attestation quotes over untrusted networks',
      badge: 'Outside TCB',
      tone: 'warn',
      detail:
        'A confidential VM or enclave excludes the host OS and hypervisor from its confidentiality boundary. Host software can still stop scheduling or drop messages (availability is outside isolation).',
      risk: 'Do not trust host-reported measurements or host TLS termination; rely on cryptographically verified platform attestation.',
    },
  ]

  const tcbNodes: TrustBoundaryNode[] = [
    {
      id: 'cc-cpu-mem',
      label: 'CPU Silicon, Microcode & Memory Encryption Engine',
      sublabel: `${engineCount} compared engines (AES-XTS/XEX 128- or 256-bit by generation and config)`,
      badge: 'Silicon TCB',
      tone: 'ok',
      detail:
        'Hardware isolation (SGX EPC, TDX SEAM/SEPT, SEV-SNP RMP, ARM RME/GPT) and inline DRAM encryption protect enclave/CVM memory from host software.',
      risk: 'Access-control tables (like AMD RMP) are not cryptographic DRAM MACs; check your processor generation for AES key width and integrity mode.',
    },
    {
      id: 'cc-vendor-fw',
      label: 'Vendor Security Firmware & Platform Attestation Signer',
      sublabel: `${tdx?.name ?? 'Intel TDX'} SEAM / AMD ASP / ${cca?.name ?? 'ARM CCA'} RMM`,
      badge: 'Signs evidence',
      tone: 'info',
      detail: `The attestation signing key belongs to a platform component (such as ${dcap?.rootOfTrust ?? 'a quoting enclave / security processor'}), not to the application enclave itself.`,
      risk: 'Today’s documented DCAP, SEV-SNP, and Nitro attestation signatures use classical ECDSA P-256/P-384, creating a future CRQC forgery risk.',
    },
    {
      id: 'cc-enclave-cvm',
      label: 'Enclave / Confidential VM Workload',
      sublabel: 'Measured code, REPORTDATA binding, and sealing-key derivation',
      badge: 'Measured guest',
      tone: 'ok',
      detail:
        'Runs application code and generates ephemeral keys bound into attestation report data. Sealing-key behavior across updates depends on policy (MRENCLAVE vs MRSIGNER and SVN checks).',
      risk: 'Without remote attestation verified against vendor collateral and TCB appraisal policy, an enclave is an unverified opaque box.',
    },
  ]

  const physicalNodes: TrustBoundaryNode[] = [
    {
      id: 'cc-ddr-bus',
      label: 'Physical DRAM Bus Interposition (TEE.fail Class)',
      sublabel: 'Online DDR bus probing and physical interposer attacks',
      badge: 'Out of scope',
      tone: 'critical',
      detail:
        'Platforms such as AMD SEV-SNP explicitly scope out online physical DRAM bus integrity attacks while a VM runs, and hardware ownership checks do not replace cryptographic memory MACs.',
      risk: 'Physical data-center security and hardware-module custody (HSMs) remain complementary controls when physical bus threats are in scope.',
    },
  ]

  return [
    {
      id: 'cc-untrusted-host',
      label: 'Untrusted Host Stack',
      sublabel: 'Excluded from enclave/CVM confidentiality boundary',
      badge: `${untrustedNodes.length} host layer`,
      kind: 'untrusted',
      nodes: untrustedNodes,
    },
    {
      id: 'cc-hardware-tcb',
      label: 'Hardware TCB & Platform Attestation',
      sublabel: 'CPU/microcode, TDX/ASP/RMM firmware, platform signer & workload',
      badge: `${tcbNodes.length} TCB layers`,
      kind: 'protected',
      nodes: tcbNodes,
    },
    {
      id: 'cc-out-of-scope',
      label: 'Out-of-Scope Physical Bus Probes',
      sublabel: 'Online DDR bus interposition (TEE.fail class)',
      badge: `${physicalNodes.length} physical limit`,
      kind: 'boundary',
      nodes: physicalNodes,
    },
  ]
}

const TEE_HSM_ACTORS: ProtocolSequenceActor[] = [
  { id: 'tee', label: 'TEE Enclave', sublabel: 'Measured workload', tone: 'info' },
  {
    id: 'verifier',
    label: 'Attestation Verifier / HSM Policy',
    sublabel: 'Checks quote & collateral',
    tone: 'warn',
  },
  { id: 'hsm', label: 'HSM Key Store', sublabel: 'Releases wrapped secrets', tone: 'ok' },
]

function buildTeeHsmMessages(): ProtocolSequenceMessage[] {
  return [
    {
      id: 'th-challenge',
      from: 'verifier',
      to: 'tee',
      label: 'Issue fresh attestation nonce / challenge',
      sublabel: 'Prevents replay of stale attestation quotes across sessions',
      badge: 'Freshness nonce',
      tone: 'info',
      detail:
        'A fresh verifier-supplied nonce binds the subsequent quote and ephemeral key exchange to this specific key-release session.',
    },
    {
      id: 'th-keygen-report',
      from: 'tee',
      to: 'tee',
      label: 'Generate ephemeral ML-KEM keypair & bind hash(ek || nonce) in REPORTDATA',
      sublabel:
        'Cryptographically links the enclave’s post-quantum public key to platform measurements',
      badge: 'Channel binding',
      tone: 'ok',
      detail:
        'Hashing the enclave’s ephemeral ML-KEM encapsulation key together with the challenge into REPORTDATA prevents a MITM host from substituting its own key.',
    },
    {
      id: 'th-submit-quote',
      from: 'tee',
      to: 'verifier',
      label: 'Send platform-signed attestation quote + ephemeral ML-KEM public key',
      sublabel: 'Platform component (not enclave) signs quote; transmitted over hybrid TLS 1.3',
      badge: 'Attestation evidence',
      tone: 'warn',
      warning:
        'Today’s documented DCAP / SEV-SNP / Nitro quotes use classical ECDSA until ML-DSA silicon ships',
      detail:
        'The relying party receives the quote, certificate chain, and bound ephemeral public key, and fetches TCB Info / revocation collateral.',
    },
    {
      id: 'th-appraise',
      from: 'verifier',
      to: 'hsm',
      label: 'Verify signature chain, TCB collateral, measurement policy & REPORTDATA hash',
      sublabel: 'Authorize key release only if measurement, TCB level, and bound key match policy',
      phaseDivider: 'Authorized PQC key release',
      badge: 'Policy gate',
      tone: 'ok',
      detail:
        'Per NIST IR 8320E, an attestation/key-management service appraises the evidence against expected measurements and acceptable TCB status before instructing the HSM to release a key.',
    },
    {
      id: 'th-release-key',
      from: 'hsm',
      to: 'tee',
      label: 'ML-KEM.Encaps(bound ek) → AES-256-KWP wrapped secret delivered to enclave',
      sublabel:
        'Only the attested enclave holding the matching ML-KEM decapsulation key can unwrap it',
      badge: 'PQC key wrap',
      tone: 'ok',
      rfcRef: 'FIPS 203',
      detail:
        'Even if an adversary records the network link or compromises the host OS, binding the ML-KEM encapsulation key inside the verified attestation report keeps the released key out of reach.',
    },
  ]
}

export const TeeTrustBoundaryVisual: FC = () => {
  const zones = useMemo(() => buildTeeTrustZones(), [])
  return (
    <TrustBoundaryMap
      title="Confidential Computing TCB, Attestation & Physical Threat Boundaries"
      description={`Maps the trust boundary across ${TEE_ARCHITECTURES.length} compared TEE architectures: Untrusted Host Stack, Hardware TCB (where a platform component signs attestation evidence), and out-of-scope physical DDR bus probes.`}
      zones={zones}
      crossings={[
        {
          id: 'cc-cross-quote',
          from: 'cc-hardware-tcb',
          to: 'cc-untrusted-host',
          label: 'Platform-signed quote transits untrusted host & network to verifier',
          tone: 'info',
        },
        {
          id: 'cc-cross-dram',
          from: 'cc-hardware-tcb',
          to: 'cc-out-of-scope',
          label:
            'Encrypted DRAM traffic crosses physical DDR bus (integrity scope varies by platform)',
          tone: 'warn',
        },
      ]}
      note="Remote attestation verifies that a platform component signed the enclave’s measurement; check vendor collateral, TCB level, and whether the platform documents cryptographic DRAM integrity."
      source="ConfidentialComputing module data (TEE_ARCHITECTURES, ATTESTATION_FLOWS, MEMORY_ENCRYPTION_ENGINES)"
    />
  )
}

export const TeeHsmKeyReleaseSequenceVisual: FC = () => {
  const messages = useMemo(() => buildTeeHsmMessages(), [])
  return (
    <ProtocolSequenceDiagram
      title="Channel-Bound TEE-to-HSM Post-Quantum Key Release"
      description="Traces mutual attestation and REPORTDATA channel binding so an HSM wraps released keys specifically to the attested enclave’s ephemeral ML-KEM public key."
      actors={TEE_HSM_ACTORS}
      messages={messages}
      note="Combine hybrid TLS 1.3 transport (X25519MLKEM768) with attestation-bound ML-KEM wrapping; track silicon vendor roadmaps for post-quantum attestation signatures."
      source="NIST IR 8320E, FIPS 203, ConfidentialComputing TEE-HSM model"
    />
  )
}
