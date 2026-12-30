// SPDX-License-Identifier: AGPL-3.0-only
import { HsmCapabilityEvidence } from '@/components/PKILearning/common/HsmCapabilityEvidence'
import React, { useState, useMemo, useCallback, useEffect, useId } from 'react'
import { Link } from 'react-router'
import {
  Shield,
  ArrowRight,
  ArrowLeftRight,
  CheckCircle,
  XCircle,
  RotateCcw,
  ChevronRight,
  ChevronLeft,
  Lock,
  Key,
  Server,
  Cpu,
  AppWindow,
  Globe,
  ShieldCheck,
  Info,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Expander, OperationBar, SetupSheet, type VerdictRowData } from '@/components/grammar'
import {
  PlaygroundToolOutput,
  logLinesToOperations,
} from '@/components/Playground/toolFrame/PlaygroundToolOutput'
import { useSyncedToolStep, useToolParam } from '@/components/Playground/toolFrame/toolAddress'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { ScopeTransparencyBanner } from '@/components/ui/ScopeTransparencyBanner'
import type { LogEntry } from '@/components/PKILearning/common/WorkshopOperationLog'
import {
  TEE_HSM_INTEGRATIONS,
  QUANTUM_THREAT_VECTORS,
  MEMORY_ENCRYPTION_ENGINES,
} from '../data/attestationData'
import { TEE_ARCHITECTURES } from '../data/teeArchitectureData'
import type { TEEVendor } from '../data/ccConstants'
import { useHSM, type HsmKey } from '@/hooks/useHSM'
import { LiveHSMToggle } from '@/components/shared/LiveHSMToggle'
import { Pkcs11LogPanel } from '@/components/shared/Pkcs11LogPanel'
import { HsmKeyInspector } from '@/components/shared/HsmKeyInspector'
import type { HsmKeyPurpose } from '@/components/Playground/hsm/HsmContext'
import { translateCryptoError } from '@/utils/cryptoErrorHint'
import {
  hsm_generateMLDSAKeyPair,
  hsm_generateMLKEMKeyPair,
  hsm_generateAESKey,
  hsm_encapsulate,
  hsm_decapsulate,
  hsm_aesWrapKey,
  hsm_unwrapKeyMech,
  hsm_sign,
  hsm_verify,
  hsm_destroyObject,
  hsm_ecdsaSign,
  hsm_ecdsaVerify,
  hsm_extractKeyValue,
  hsm_generateECKeyPair,
  hsm_importGenericSecret,
  hsm_hkdf,
  hsm_importAESKey,
  CKM_SHA256,
  CKM_AES_KEY_WRAP,
  CKA_CLASS,
  CKA_KEY_TYPE,
  CKO_SECRET_KEY,
  CKK_AES,
  CKA_TOKEN,
  CKA_ENCRYPT,
  CKA_DECRYPT,
  type AttrDef,
} from '@/wasm/softhsm'
import { EstimateNote } from '@/components/ui/EstimateNote'
import { ChallengeLedger } from './amdSnpVerifier'
import {
  CHALLENGE_BYTES,
  SIMULATED_LABEL,
  bindingDigest,
  channelStatement,
  checkChannelBinding,
} from './channelBinding'
import { bytesToHex } from '@noble/hashes/utils.js'
import { sha256 } from '@noble/hashes/sha2.js'
import { clampStep } from '@/utils/clampStep'
import { formatSessionTime } from '@/lib/format'

const TEE_LIVE_OPERATIONS = [
  'C_GenerateKeyPair',
  'C_EncapsulateKey',
  'C_DecapsulateKey',
  'C_WrapKey',
  'C_UnwrapKey',
  'C_DeriveKey',
  'C_MessageSignInit',
  'C_SignMessage',
  'C_MessageSignFinal',
  'C_MessageVerifyInit',
  'C_VerifyMessage',
  'C_GenerateKey',
  'C_CreateObject',
]

/** Context string mixed into the sample channel binding. */
const TEE_CHANNEL_CONTEXT = 'tee-hsm-kek-v1'

type ChannelFault = 'none' | 'swap-ciphertext' | 'wrong-recipient-key' | 'replayed-challenge'

// Preserve the local sample failure; generic crypto hints may describe an unrelated workflow.
class SampleProvisioningCheckError extends Error {}

interface ProvisioningResult {
  step: number
  purpose: HsmKeyPurpose
  title: string
  pkcs11Call: string
  detail: string
  note: string
}

const PURPOSE_ICON: Record<HsmKeyPurpose, React.ReactNode> = {
  attestation: <ShieldCheck size={12} className="text-status-warning shrink-0" />,
  tls: <Globe size={12} className="text-status-info shrink-0" />,
  kek: <Key size={12} className="text-status-success shrink-0" />,
  application: <AppWindow size={12} className="text-primary shrink-0" />,
  general: <Key size={12} className="text-muted-foreground shrink-0" />,
}

const PURPOSE_LABEL_CLASS: Record<HsmKeyPurpose, string> = {
  attestation: 'text-status-warning bg-status-warning/10',
  tls: 'text-status-info bg-status-info/10',
  kek: 'text-status-success bg-status-success/10',
  application: 'text-primary bg-primary/10',
  general: 'text-muted-foreground bg-muted',
}

const PURPOSE_DISPLAY: Record<HsmKeyPurpose, string> = {
  attestation: 'Attestation Key (AK)',
  tls: 'TLS / KEM Key',
  kek: 'Wrapping Key (KEK)',
  application: 'Application Key',
  general: 'General',
}

// ── Helpers ──────────────────────────────────────────────────────────────

const uniqueTeeVendors = Array.from(new Set(TEE_HSM_INTEGRATIONS.map((i) => i.teeVendor)))
const uniqueHsmVendors = Array.from(new Set(TEE_HSM_INTEGRATIONS.map((i) => i.hsmVendor)))

const teeVendorItems = uniqueTeeVendors.map((v) => {
  const arch = TEE_ARCHITECTURES.find((a) => a.id === v)
  return { id: v, label: arch?.name ?? v }
})

const hsmVendorItems = uniqueHsmVendors.map((v) => ({ id: v, label: v }))

const CHANNEL_TYPE_LABELS: Record<string, string> = {
  pkcs11: 'PKCS#11',
  kmip: 'KMIP',
  'rest-api': 'REST API',
  proprietary: 'Proprietary',
}

const COMPLEXITY_CONFIG: Record<string, { label: string; className: string }> = {
  low: { label: 'Low', className: 'bg-status-success/20 text-status-success' },
  medium: { label: 'Medium', className: 'bg-status-warning/20 text-status-warning' },
  high: { label: 'High', className: 'bg-status-error/20 text-status-error' },
}

interface ProvisioningStep {
  title: string
  description: string
  whyItMatters: string
  crypto: string
  dataSize: string
}

// Raw key/exchange-value byte sizes, keyed by the exact algorithm strings used
// in attestationData.ts (currentSigningAlgo/currentKEM/pqcSigningAlgo/pqcKEM).
// The "Key size comparison" panel below previously hardcoded the intel-sgx
// pairing's sizes (ML-DSA-65/ML-KEM-768, ECDSA/ECDH P-256) for every vendor
// pairing, including ones that use ML-DSA-87/ML-KEM-1024 or P-384.
const CAPABILITY_PRODUCT_BY_INTEGRATION: Readonly<Record<string, string>> = {
  'sgx-luna-pkcs11': 'Thales Luna HSM',
  'sev-snp-nshield': 'Entrust nShield',
  'nitro-cloudhsm': 'AWS CloudHSM',
}

const KEY_SIZE_BYTES: Record<string, number> = {
  'ECDSA P-256': 64, // raw X||Y, no 0x04 prefix
  'ECDSA P-384': 96,
  'ECDH P-256 (TLS 1.3 key exchange)': 65, // point with 0x04 prefix, as sent on the wire
  'ECDH P-384 (TLS 1.3 key exchange)': 97,
  'ECDH P-256 (TLS 1.3)': 65,
  'ML-DSA-65': 1952, // FIPS 204 Table 2, public key
  'ML-DSA-87': 2592,
  'ML-KEM-768': 1088, // FIPS 203 Table 2, ciphertext
  'ML-KEM-1024': 1568,
}
const formatKeySize = (bytes: number | undefined) =>
  bytes === undefined ? 'N/A' : `~${bytes.toLocaleString()} B`

// FIPS 204 Table 2: ML-DSA public key, private key and signature sizes in bytes, per parameter set.
// The provisioning steps below read these for the signing algorithm of the chosen
// integration (ML-DSA-65 for some vendors, ML-DSA-87 for others) instead of printing
// one fixed size for every pairing.
const ML_DSA_KEY_BYTES = new Map<
  string,
  { publicKey: number; privateKey: number; signature: number }
>([
  ['ML-DSA-44', { publicKey: 1312, privateKey: 2560, signature: 2420 }],
  ['ML-DSA-65', { publicKey: 1952, privateKey: 4032, signature: 3309 }],
  ['ML-DSA-87', { publicKey: 2592, privateKey: 4896, signature: 4627 }],
])
// AES-256-GCM wrapping adds a 12-byte IV and a 16-byte authentication tag (NIST SP 800-38D).
const GCM_WRAP_OVERHEAD_BYTES = 12 + 16

function buildProvisioningSteps(
  integration: (typeof TEE_HSM_INTEGRATIONS)[number],
  pqcMode: boolean
): ProvisioningStep[] {
  const signingAlgo = pqcMode
    ? (integration.pqcSigningAlgo ?? 'Not available')
    : integration.currentSigningAlgo
  const kem = pqcMode ? (integration.pqcKEM ?? 'Not available') : integration.currentKEM
  // Same fallback as the "keypair generation" label below when an integration names no ML-DSA set.
  const mlDsaSet = integration.pqcSigningAlgo ?? 'ML-DSA-65'
  const mlDsaBytes = ML_DSA_KEY_BYTES.get(mlDsaSet) ?? {
    publicKey: 1952,
    privateKey: 4032,
    signature: 3309,
  }
  const kemCiphertextBytes = KEY_SIZE_BYTES[integration.pqcKEM ?? 'ML-KEM-768']
  // A certificate carries at least a public key and the issuer's signature.
  const certBytes = mlDsaBytes.publicKey + mlDsaBytes.signature

  return [
    {
      title: 'HSM generates keypair',
      description: `The HSM generates an asymmetric keypair using the configured algorithm and prepares it for export.`,
      whyItMatters: pqcMode
        ? 'Generating the key inside the HSM means it never leaves the HSM unwrapped. After the enclave unwraps it, it is in plaintext inside the enclave, protected by the TEE rather than by the HSM. ML-DSA private keys are larger than classical keys — the HSM must support the PKCS#11 v3.2 ML-DSA mechanisms.'
        : "Key generation inside the HSM ensures the private key is protected by hardware tamper controls. If generated outside (e.g., in software), an OS-level attacker could extract it before it reaches the TEE. Shor's algorithm can later break ECDSA — plan migration to ML-DSA.",
      crypto: pqcMode
        ? `${integration.pqcSigningAlgo ?? 'ML-DSA-65'} keypair generation`
        : `${integration.currentSigningAlgo} keypair generation`,
      dataSize: pqcMode
        ? `${mlDsaBytes.publicKey.toLocaleString()} B ${mlDsaSet} public key (FIPS 204)`
        : `${formatKeySize(KEY_SIZE_BYTES[integration.currentSigningAlgo])} (${integration.currentSigningAlgo} public key)`,
    },
    {
      title: 'TLS transport to enclave',
      description: `A TLS 1.3 channel is established between the HSM and the TEE using key exchange and mutual authentication.`,
      whyItMatters: pqcMode
        ? "ML-KEM replaces the ECDH key exchange vulnerable to Shor's algorithm. An adversary recording this TLS session today cannot retroactively decrypt it once a CRQC is available (harvest-now-decrypt-later is mitigated). Forward secrecy is preserved per TLS 1.3."
        : 'The classical ECDH key exchange is quantum-vulnerable. An adversary recording this session can retroactively decrypt the wrapped key material when a cryptographically-relevant quantum computer (CRQC) is available — a harvest-now-decrypt-later (HNDL) attack.',
      crypto: `Key exchange: ${kem} | Auth: ${signingAlgo}`,
      dataSize: pqcMode
        ? `More than ${(kemCiphertextBytes + certBytes).toLocaleString()} B (${kemCiphertextBytes.toLocaleString()} B ML-KEM ciphertext + an ${mlDsaSet} certificate of over ${certBytes.toLocaleString()} B)`
        : '~200 B (ECDH ephemeral + cert)',
    },
    {
      title: 'Enclave receives wrapped key',
      description: `The wrapped private key material is transmitted over the established channel. The wrapping key is derived from the TLS session.`,
      whyItMatters:
        'Wrapping ensures the key is never in plaintext during transit — even if the TLS channel is compromised at the application layer. The wrapping key is derived from the session so only the intended receiver can unwrap it. Without this step, the key is exposed to any process that can intercept the TLS payload. This design step shows AES-256-GCM; the live demo uses AES Key Wrap (NIST SP 800-38F).',
      crypto: `AES-256-GCM key wrapping over ${kem} session`,
      dataSize: pqcMode
        ? `${(mlDsaBytes.privateKey + GCM_WRAP_OVERHEAD_BYTES).toLocaleString()} B (${mlDsaBytes.privateKey.toLocaleString()} B ${mlDsaSet} private key, FIPS 204, plus ${GCM_WRAP_OVERHEAD_BYTES} B of AES-256-GCM wrapping)`
        : '~100 B (wrapped ECDSA private key)',
    },
    {
      title: 'Enclave unwraps the key',
      description: `The enclave unwraps the private key with the session-derived wrapping key${pqcMode ? ' (from the ML-KEM shared secret)' : ''} and loads it into protected memory. It may then seal the key with its sealing key to store it.`,
      whyItMatters:
        "Only the two ends of the session can derive the wrapping key. To keep the unwrapped key across restarts, the enclave seals it: the sealing key is derived from the enclave identity (MRENCLAVE/MRSIGNER) and CPU secrets and is never given to the HSM. The key size depends on the platform (SGX's sgx_get_key returns a 128-bit key); a 128-bit key (NIST Category 1) is about 2^64 iterations in the idealized Grover model, a thinner model margin than AES-256 (Category 5) and not a demonstrated break.",
      crypto:
        'Unwrap with the session-derived key; optional AES-GCM sealing (hardware-derived key; key size per platform)',
      dataSize: pqcMode
        ? `${mlDsaBytes.privateKey.toLocaleString()} B ${mlDsaSet} private key (FIPS 204)`
        : `~${integration.currentSigningAlgo.includes('P-384') ? 48 : 32} B (unwrapped ${integration.currentSigningAlgo} private key)`,
    },
  ]
}

// ── Component ────────────────────────────────────────────────────────────

export const TEEHSMTrustedChannel: React.FC<{ initialStep?: number }> = ({ initialStep = 0 }) => {
  // Computed inside the component (not as a module-level literal): the production
  // build wraps this module's softhsm import in vite-plugin-top-level-await, so a
  // top-level literal here would capture CKA_*/CKK_AES/CKO_SECRET_KEY as `undefined`
  // (assigned only after that chunk's own top-level await resolves, which happens
  // AFTER this module's top-level runs). Dev/vitest don't use that plugin, so this
  // bug is invisible outside a real production build. See
  // pqctoday-priv/design/design_handoff_kmip_pkcs11_playground/GAPS-CLOSEOUT-PLAN-2026-09-02.md §2.1.
  /** Unwrap template for the recovered AES-256 provisioning key.
   *  NOTE: CKA_VALUE_LEN must NOT be included — length is derived from the unwrapped bytes. */
  const AES_UNWRAP_TEMPLATE = useMemo<AttrDef[]>(
    () => [
      { type: CKA_CLASS, ulongVal: CKO_SECRET_KEY },
      { type: CKA_KEY_TYPE, ulongVal: CKK_AES },
      { type: CKA_TOKEN, boolVal: false },
      { type: CKA_ENCRYPT, boolVal: true },
      { type: CKA_DECRYPT, boolVal: true },
    ],
    []
  )

  const [selectedTeeVendor, setSelectedTeeVendor] = useState<string>('All')
  const [selectedHsmVendor, setSelectedHsmVendor] = useState<string>('All')
  // ?alg= is the protocol mode (classical is the first, so it has no parameter) and ?step= the
  // provisioning step: both are kept in the address (P3).
  const [modeParam, setModeParam] = useToolParam('alg', {
    allowed: ['classical', 'pqc'],
    initial: 'classical',
  })
  const pqcMode = modeParam === 'pqc'
  const setPqcMode = (on: boolean) => setModeParam(on ? 'pqc' : 'classical')
  const [currentStep, setCurrentStep] = useSyncedToolStep(32, initialStep)
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set())

  // Find matching integration
  const integration = useMemo(() => {
    if (selectedTeeVendor === 'All' || selectedHsmVendor === 'All') return null
    return (
      TEE_HSM_INTEGRATIONS.find(
        (i) => i.teeVendor === selectedTeeVendor && i.hsmVendor === selectedHsmVendor
      ) ?? null
    )
  }, [selectedTeeVendor, selectedHsmVendor])

  // TEE architecture for the selected vendor
  const teeArch = useMemo(() => {
    if (selectedTeeVendor === 'All') return null
    return TEE_ARCHITECTURES.find((a) => a.id === (selectedTeeVendor as TEEVendor)) ?? null
  }, [selectedTeeVendor])

  // Key provisioning steps
  const provisioningSteps = useMemo(() => {
    if (!integration) return []
    return buildProvisioningSteps(integration, pqcMode)
  }, [integration, pqcMode])

  // A ?step=N link (or a simulation embed) can ask for a step past the end of
  // this integration's provisioning list; pull it back to the last real step.
  useEffect(() => {
    if (provisioningSteps.length > 0 && currentStep > provisioningSteps.length - 1) {
      setCurrentStep(clampStep(currentStep, provisioningSteps.length))
    }
  }, [provisioningSteps.length, currentStep])

  const handleReset = () => {
    setCurrentStep(0)
    setCompletedSteps(new Set())
  }

  // Live HSM demo — TEE-HSM key provisioning flow
  const hsm = useHSM()
  const [liveResults, setLiveResults] = useState<ProvisioningResult[]>([])
  const [liveRunning, setLiveRunning] = useState(false)
  const [liveError, setLiveError] = useState<string | null>(null)
  // True only when the run stopped at one of the sample's own checks (SampleProvisioningCheckError).
  const [liveErrorIsCheck, setLiveErrorIsCheck] = useState(false)
  const [logEntries, setLogEntries] = useState<LogEntry[]>([])
  const [channelFault, setChannelFault] = useState<ChannelFault>('none')
  const signerHintId = useId()
  const [expectedSigner, setExpectedSigner] = useState<'provisioning' | 'staging'>('provisioning')

  const clearLiveOutcome = () => {
    setLiveResults([])
    setLiveError(null)
    setLiveErrorIsCheck(false)
    setLogEntries([])
  }

  // A rejection the learner asked for (a fault injected, or a signer other than the expected one)
  // is the expected result; any other failure is an error.
  const rejectionExpected = pqcMode && (channelFault !== 'none' || expectedSigner === 'staging')
  // Only a check that refused the run counts as the expected rejection; an HSM or other failure
  // during the same run is an error, not a demonstration of the check.
  const expectedRejection = liveError !== null && liveErrorIsCheck && rejectionExpected
  const provisioningVerdicts: VerdictRowData[] = liveError
    ? expectedRejection
      ? [
          {
            id: 'provisioning',
            label: 'Provisioning',
            word: 'Rejected as expected',
            detail: liveError,
          },
        ]
      : []
    : liveResults.length > 0
      ? [{ id: 'provisioning', label: 'Provisioning', word: 'Pass' }]
      : []

  const runLiveDemo = useCallback(async () => {
    if (!hsm.moduleRef.current) return
    setLiveRunning(true)
    setLiveResults([])
    setCompletedSteps(new Set())
    setLiveError(null)
    setLiveErrorIsCheck(false)
    hsm.clearLog()
    hsm.clearKeys()

    const overallLabel = `Running TEE↔HSM provisioning (${pqcMode ? 'PQC' : 'classical'} flow)…`

    const overallStartedAt = performance.now()
    setLogEntries([{ status: 'pending', message: overallLabel }])

    const now = () => formatSessionTime(new Date())
    const addResult = (r: ProvisioningResult) => {
      setLiveResults((prev) => [...prev, r])
      setCompletedSteps((prev) => new Set([...prev, r.step - 1]))
      setLogEntries((prev) => {
        // Insert a per-step success entry just before the overall pending entry.
        const next = [...prev]
        const overallIdx = next.findIndex((e) => e.status === 'pending')
        const stepEntry: LogEntry = {
          status: 'success',
          message: `Step ${r.step} — ${r.title}`,
        }
        if (overallIdx >= 0) next.splice(overallIdx, 0, stepEntry)
        else next.push(stepEntry)
        return next
      })
    }

    try {
      const M = hsm.moduleRef.current
      const hSession = hsm.hSessionRef.current

      if (pqcMode) {
        // ── PQC flow ──────────────────────────────────────────────────────────

        // Step 1: Attestation key (ML-DSA-65)
        const dsaKeys = hsm_generateMLDSAKeyPair(M, hSession, 65)
        const dsaPubBytes = hsm_extractKeyValue(M, hSession, dsaKeys.pubHandle)
        hsm.registerKey(M, hSession, {
          handle: dsaKeys.pubHandle,
          family: 'ml-dsa',
          role: 'public',
          label: 'ML-DSA-65 Attestation Key (Public)',
          purpose: 'attestation',
          generatedAt: now(),
        })
        hsm.registerKey(M, hSession, {
          handle: dsaKeys.privHandle,
          family: 'ml-dsa',
          role: 'private',
          label: 'ML-DSA-65 Attestation Key (Private)',
          purpose: 'attestation',
          generatedAt: now(),
        })
        addResult({
          step: 1,
          purpose: 'attestation',
          title: 'Attestation Key Generated (ML-DSA-65)',
          pkcs11Call: 'C_GenerateKeyPair(CKM_ML_DSA_KEY_PAIR_GEN, CKP_ML_DSA_65)',
          detail: `pub = ${dsaPubBytes.length} B (1952 B) · priv = 4032 B`,
          note: 'Sample key generated in this session; step 4 signs a channel statement with it. It is not a vendor attestation key and says nothing about real hardware. The private key stays in the HSM.',
        })

        // Step 2: Provisioning key agreement via ML-KEM-768
        const kemKeys = hsm_generateMLKEMKeyPair(M, hSession, 768)
        const kemPubBytes = hsm_extractKeyValue(M, hSession, kemKeys.pubHandle)
        hsm.registerKey(M, hSession, {
          handle: kemKeys.pubHandle,
          family: 'ml-kem',
          role: 'public',
          label: 'ML-KEM-768 Recipient Key (Public)',
          purpose: 'tls',
          generatedAt: now(),
        })
        hsm.registerKey(M, hSession, {
          handle: kemKeys.privHandle,
          family: 'ml-kem',
          role: 'private',
          label: 'ML-KEM-768 Recipient Key (Private)',
          purpose: 'tls',
          generatedAt: now(),
        })
        const { ciphertextBytes, secretHandle } = hsm_encapsulate(
          M,
          hSession,
          kemKeys.pubHandle,
          768
        )
        addResult({
          step: 2,
          purpose: 'tls',
          title: 'TLS Transport Key (ML-KEM-768) + Encapsulation',
          pkcs11Call: `C_GenerateKeyPair(CKM_ML_KEM_KEY_PAIR_GEN) → pub=${kemPubBytes.length} B\nC_EncapsulateKey(CKM_ML_KEM) → ct=${ciphertextBytes.length} B`,
          detail: `pub = ${kemPubBytes.length} B (1184 B) · ciphertext = ${ciphertextBytes.length} B · shared secret handle = 0x${secretHandle.toString(16)}`,
          note: 'The sample uses ML-KEM to establish a shared secret for the wrapping key. This operation runs directly through PKCS #11.',
        })

        // Derive KEK from ML-KEM shared secret via HKDF-SHA256 (RFC 5869)
        const teeKekInfo = new TextEncoder().encode('tee-hsm-kek-v1')
        const sharedSecretBytes = hsm_extractKeyValue(M, hSession, secretHandle)
        const derivableHandle = hsm_importGenericSecret(M, hSession, sharedSecretBytes)
        const kekBytes = hsm_hkdf(
          M,
          hSession,
          derivableHandle,
          CKM_SHA256,
          true,
          true,
          undefined,
          teeKekInfo,
          32
        )
        // wrapKeyHandle is KEK: wrap=true, unwrap=true, encrypt/decrypt=false, extractable=true (needed for HKDF re-derivation check)
        const wrapKeyHandle = hsm_importAESKey(
          M,
          hSession,
          kekBytes,
          false,
          false,
          true,
          true,
          false,
          true
        )
        // provKeyHandle is a DEK: encrypt=true, decrypt=true, wrap/unwrap=false,
        // extractable=true (C_WrapKey requires the wrapped key itself to be
        // extractable — this was false, which made every Execute run fail
        // with CKR_KEY_UNEXTRACTABLE at the wrap step below)
        const provKeyHandle = hsm_generateAESKey(
          M,
          hSession,
          256,
          true,
          true,
          false,
          false,
          false,
          true
        )
        hsm.registerKey(M, hSession, {
          handle: wrapKeyHandle,
          family: 'aes',
          role: 'secret',
          label: 'AES-256 KEK (HKDF from ML-KEM secret)',
          purpose: 'kek',
          generatedAt: now(),
        })
        hsm.registerKey(M, hSession, {
          handle: provKeyHandle,
          family: 'aes',
          role: 'secret',
          label: 'AES-256 Provisioning Key',
          purpose: 'application',
          generatedAt: now(),
        })
        const wrappedKey = hsm_aesWrapKey(M, hSession, wrapKeyHandle, provKeyHandle)
        addResult({
          step: 3,
          purpose: 'kek',
          title: 'KEK from ML-KEM Secret (HKDF) Wraps Provisioning Key',
          pkcs11Call: `C_CreateObject(CKK_GENERIC_SECRET) → derivable handle\nC_DeriveKey(CKM_HKDF_DERIVE, info="tee-hsm-kek-v1") → 32 B KEK\nC_GenerateKey(CKM_AES_KEY_GEN, 256) → prov key\nC_WrapKey(CKM_AES_KEY_WRAP) → ${wrappedKey.length} B`,
          detail: `shared secret = ${sharedSecretBytes.length} B → HKDF → KEK = 32 B · wrapped blob = ${wrappedKey.length} B`,
          note: 'The receiver derives the KEK from the recovered ML-KEM shared secret. This browser sample reads shared-secret and HKDF output bytes into JavaScript for the derivation and import steps.',
        })

        // Step 4: Sign the channel statement. The statement commits to report_data (a SHA-512 over
        // the recipient ML-KEM key, a single-use challenge and the context) and to the SHA-256 of the
        // complete ciphertext. It does not use the ciphertext length or a local handle.
        const challengeLedger = new ChallengeLedger()
        const challenge = crypto.getRandomValues(new Uint8Array(CHALLENGE_BYTES))
        challengeLedger.issue(challenge)
        const reportData = bindingDigest(kemPubBytes, challenge, TEE_CHANNEL_CONTEXT)
        const teeReport = channelStatement(reportData, ciphertextBytes)
        const sigBytes = hsm_sign(M, hSession, dsaKeys.privHandle, teeReport)
        addResult({
          step: 4,
          purpose: 'attestation',
          title: 'Channel Statement Signed (ML-DSA-65, sample key)',
          pkcs11Call: `C_MessageSignInit(CKM_ML_DSA) + C_SignMessage("${teeReport.slice(0, 40)}…")`,
          detail: `report_data = SHA-512(ML-KEM key || challenge || context) = ${bytesToHex(reportData).slice(0, 24)}… · ciphertext SHA-256 = ${bytesToHex(sha256(ciphertextBytes)).slice(0, 16)}… · signature = ${sigBytes.length} B`,
          note: `${SIMULATED_LABEL}. This is not an SGX, TDX or SEV-SNP quote: the signing key is a sample key generated in this session, so it proves nothing about real hardware. What it shows is what a signed statement must commit to so that a different recipient key or a different ciphertext, even of the same length, is detected before unwrap. For a real AMD SEV-SNP report verified step by step, open the Attestation workshop.`,
        })

        // Step 5: Receiver side - verify the signature over the committed statement, check the
        // challenge was issued and unused, recompute the binding from the key and ciphertext
        // actually in use, then decapsulate and unwrap.
        // Optional fault injection shows each failure on its own before any unwrap.
        let receivedCiphertext = ciphertextBytes
        let recipientKeyUsed = kemPubBytes
        if (channelFault === 'swap-ciphertext') {
          receivedCiphertext = hsm_encapsulate(M, hSession, kemKeys.pubHandle, 768).ciphertextBytes
        } else if (channelFault === 'wrong-recipient-key') {
          const otherKem = hsm_generateMLKEMKeyPair(M, hSession, 768)
          recipientKeyUsed = hsm_extractKeyValue(M, hSession, otherKem.pubHandle)
        }
        if (channelFault === 'replayed-challenge') {
          // Simulated earlier use of the same challenge, so the receiver sees a replay.
          challengeLedger.consume(challenge)
        }
        const stagingSigner =
          expectedSigner === 'staging' ? hsm_generateMLDSAKeyPair(M, hSession, 65) : null
        let verifyOk: boolean
        try {
          const expectedPublicKey = stagingSigner?.pubHandle ?? dsaKeys.pubHandle
          verifyOk = hsm_verify(M, hSession, expectedPublicKey, teeReport, sigBytes)
        } finally {
          if (stagingSigner) {
            hsm_destroyObject(M, hSession, stagingSigner.privHandle)
            hsm_destroyObject(M, hSession, stagingSigner.pubHandle)
          }
        }
        if (!verifyOk) {
          throw new SampleProvisioningCheckError(
            'The statement did not verify with the expected sample signer. No provisioning key was unwrapped.'
          )
        }
        if (challengeLedger.consume(challenge) !== 'fresh') {
          throw new SampleProvisioningCheckError(
            'Sample challenge was not fresh; provisioning stopped.'
          )
        }
        const binding = checkChannelBinding({
          reportData,
          recipientEk: recipientKeyUsed,
          challenge,
          context: TEE_CHANNEL_CONTEXT,
          ciphertext: receivedCiphertext,
          committedStatement: teeReport,
        })
        if (!binding.passed) {
          throw new SampleProvisioningCheckError(
            `Channel binding failed (${binding.checks
              .filter((c) => !c.passed)
              .map((c) => c.id)
              .join(', ')}); provisioning stopped.`
          )
        }
        const recoveredSecretHandle = hsm_decapsulate(
          M,
          hSession,
          kemKeys.privHandle,
          receivedCiphertext,
          768
        )
        const recoveredSecretBytes = hsm_extractKeyValue(M, hSession, recoveredSecretHandle)
        if (
          recoveredSecretBytes.length !== sharedSecretBytes.length ||
          !recoveredSecretBytes.every((b, i) => b === sharedSecretBytes[i])
        ) {
          throw new SampleProvisioningCheckError(
            'Recovered sample secret does not match; key unwrap stopped.'
          )
        }
        const derivableHandle2 = hsm_importGenericSecret(M, hSession, recoveredSecretBytes)
        const kekBytes2 = hsm_hkdf(
          M,
          hSession,
          derivableHandle2,
          CKM_SHA256,
          true,
          true,
          undefined,
          teeKekInfo,
          32
        )
        const unwrapKeyHandle = hsm_importAESKey(
          M,
          hSession,
          kekBytes2,
          false,
          false,
          true,
          true,
          false,
          false
        )
        const recoveredProvHandle = hsm_unwrapKeyMech(
          M,
          hSession,
          CKM_AES_KEY_WRAP,
          unwrapKeyHandle,
          wrappedKey,
          AES_UNWRAP_TEMPLATE
        )
        hsm.registerKey(M, hSession, {
          handle: recoveredProvHandle,
          family: 'aes',
          role: 'secret',
          label: 'AES-256 Recovered Provisioning Key (Enclave)',
          purpose: 'application',
          generatedAt: now(),
        })
        addResult({
          step: 5,
          purpose: 'application',
          title: 'Enclave: Verify + Decap + Re-derive KEK + Unwrap',
          pkcs11Call: `C_MessageVerifyInit(CKM_ML_DSA) → C_VerifyMessage → ${verifyOk ? '✓ PASS' : '✗ FAIL'}\nC_DecapsulateKey(CKM_ML_KEM) → shared secret = ${recoveredSecretBytes.length} B\nC_DeriveKey(CKM_HKDF_DERIVE) → KEK (same derivation)\nC_UnwrapKey(CKM_AES_KEY_WRAP) → prov key handle`,
          // eslint-disable-next-line security/detect-object-injection
          detail: `sig verify = ${verifyOk ? 'PASS ✓' : 'FAIL ✗'} · channel binding (simulated) = ${binding.passed ? 'PASS ✓' : 'FAIL ✗'} · recovered secret match = ${recoveredSecretBytes.every((b, i) => b === sharedSecretBytes[i]) ? 'YES ✓' : 'NO ✗'} · prov key handle = 0x${recoveredProvHandle.toString(16)}`,
          note: 'The sample receiver verified the statement with its expected signing key, checked freshness and channel binding, derived the KEK and unwrapped the provisioning key. Both roles run in the same browser and the sample uses extractable secrets during derivation.',
        })
      } else {
        // ── Classical flow ────────────────────────────────────────────────────

        // Step 1: Attestation key (ECDSA P-256)
        const dsaKeys = hsm_generateECKeyPair(M, hSession, 'P-256', false, 'ecdsa-attestation')
        hsm.registerKey(M, hSession, {
          handle: dsaKeys.pubHandle,
          family: 'ecdsa',
          role: 'public',
          label: 'ECDSA P-256 Attestation Key (Public)',
          purpose: 'attestation',
          generatedAt: now(),
        })
        hsm.registerKey(M, hSession, {
          handle: dsaKeys.privHandle,
          family: 'ecdsa',
          role: 'private',
          label: 'ECDSA P-256 Attestation Key (Private)',
          purpose: 'attestation',
          generatedAt: now(),
        })
        addResult({
          step: 1,
          purpose: 'attestation',
          title: 'Attestation Key Generated (ECDSA P-256)',
          pkcs11Call: 'C_GenerateKeyPair(CKM_EC_KEY_PAIR_GEN, P-256)',
          detail: 'pub ≈ 65 B (uncompressed) · priv ≈ 32 B',
          note: "Classical ECDSA P-256 attestation key. Vulnerable to Shor's algorithm on a cryptographically-relevant quantum computer — migrate to ML-DSA.",
        })

        // Step 2: TLS transport via ECDH P-256
        const kemKeys = hsm_generateECKeyPair(M, hSession, 'P-256', false, 'ecdh-transport')
        hsm.registerKey(M, hSession, {
          handle: kemKeys.pubHandle,
          family: 'ecdh',
          role: 'public',
          label: 'ECDH P-256 TLS Ephemeral Key (Public)',
          purpose: 'tls',
          generatedAt: now(),
        })
        hsm.registerKey(M, hSession, {
          handle: kemKeys.privHandle,
          family: 'ecdh',
          role: 'private',
          label: 'ECDH P-256 TLS Ephemeral Key (Private)',
          purpose: 'tls',
          generatedAt: now(),
        })
        addResult({
          step: 2,
          purpose: 'tls',
          title: 'TLS Ephemeral Key (ECDH P-256)',
          pkcs11Call: 'C_GenerateKeyPair(CKM_EC_KEY_PAIR_GEN, P-256) — ephemeral',
          detail:
            'pub ≈ 65 B · priv ≈ 32 B · no peer exchange or shared-secret derivation executed here',
          note: 'This branch generates an ECDH key pair but does not execute peer key agreement or derive its KEK from ECDH. The wrapping KEK below is generated independently. Production tools need peer key agreement and an appropriately bound key derivation.',
        })

        // wrapKeyHandle is a KEK, so wrap=true, unwrap=true, encrypt/decrypt=false, extractable=false
        const wrapKeyHandle = hsm_generateAESKey(
          M,
          hSession,
          256,
          false,
          false,
          true,
          true,
          false,
          false
        )
        // provKeyHandle is a DEK, so encrypt=true, decrypt=true, wrap/unwrap=false,
        // extractable=true (same C_WrapKey requirement as the PQC path above —
        // this was false, which made every Execute run fail with
        // CKR_KEY_UNEXTRACTABLE at the wrap step below)
        const provKeyHandle = hsm_generateAESKey(
          M,
          hSession,
          256,
          true,
          true,
          false,
          false,
          false,
          true
        )
        hsm.registerKey(M, hSession, {
          handle: wrapKeyHandle,
          family: 'aes',
          role: 'secret',
          label: 'AES-256 Key Encryption Key (KEK)',
          purpose: 'kek',
          generatedAt: now(),
        })
        hsm.registerKey(M, hSession, {
          handle: provKeyHandle,
          family: 'aes',
          role: 'secret',
          label: 'AES-256 Provisioning Key',
          purpose: 'application',
          generatedAt: now(),
        })
        const wrappedKey = hsm_aesWrapKey(M, hSession, wrapKeyHandle, provKeyHandle)
        addResult({
          step: 3,
          purpose: 'kek',
          title: 'KEK Wraps Provisioning Key (AES-256)',
          pkcs11Call: `C_GenerateKey(CKM_AES_KEY_GEN, 256) × 2\nC_WrapKey(CKM_AES_KEY_WRAP) → ${wrappedKey.length} B`,
          detail: `KEK = 32 B · provisioning key = 32 B · wrapped blob = ${wrappedKey.length} B`,
          note: "The Key Encryption Key wraps the provisioning key for secure transmission. AES-256 keeps a large margin against Grover's algorithm (about 2^128 idealized iterations).",
        })

        // Step 4: Sign a statement over a single-use challenge and the SHA-256 of the wrapped blob.
        // This branch has no key agreement, so there is no recipient key to bind here.
        const classicalLedger = new ChallengeLedger()
        const classicalChallenge = crypto.getRandomValues(new Uint8Array(CHALLENGE_BYTES))
        classicalLedger.issue(classicalChallenge)
        const classicalStatement = (blob: Uint8Array) =>
          `tee-hsm-channel-v1|classical|challenge=${bytesToHex(classicalChallenge)}|wrapped_sha256=${bytesToHex(sha256(blob))}`
        const teeReport = classicalStatement(wrappedKey)
        const sigBytes = hsm_ecdsaSign(M, hSession, dsaKeys.privHandle, teeReport)
        addResult({
          step: 4,
          purpose: 'attestation',
          title: 'Channel Statement Signed (ECDSA P-256, sample key)',
          pkcs11Call: `C_SignInit(CKM_ECDSA_SHA256) + C_Sign("${teeReport.slice(0, 35)}…")`,
          detail: `message = "${teeReport.slice(0, 50)}…" · signature ≈ ${sigBytes.length} B`,
          note: 'Sample statement over a single-use challenge and the SHA-256 of the wrapped blob, signed with a key generated in this session. It is not an SGX, TDX or SEV-SNP quote and proves nothing about real hardware. Real vendor reports carry an ECDSA signature too (AMD SEV-SNP: P-384). In PQC mode this uses ML-DSA-65 (3,309 B signature per FIPS 204 Table 2, about 3.3 KB, vs ~72 B here).',
        })

        // Step 5: Receiver side - verify the signature over the recomputed statement, check the
        // challenge was issued and unused, then unwrap the provisioning key
        const verifyOk = hsm_ecdsaVerify(
          M,
          hSession,
          dsaKeys.pubHandle,
          classicalStatement(wrappedKey),
          sigBytes
        )
        if (!verifyOk) {
          throw new SampleProvisioningCheckError(
            'Sample ECDSA attestation signature verification failed; provisioning stopped.'
          )
        }
        if (classicalLedger.consume(classicalChallenge) !== 'fresh') {
          throw new SampleProvisioningCheckError(
            'Sample challenge was not fresh; provisioning stopped.'
          )
        }
        const recoveredProvHandle = hsm_unwrapKeyMech(
          M,
          hSession,
          CKM_AES_KEY_WRAP,
          wrapKeyHandle,
          wrappedKey,
          AES_UNWRAP_TEMPLATE
        )
        hsm.registerKey(M, hSession, {
          handle: recoveredProvHandle,
          family: 'aes',
          role: 'secret',
          label: 'AES-256 Recovered Provisioning Key (Enclave)',
          purpose: 'application',
          generatedAt: now(),
        })
        addResult({
          step: 5,
          purpose: 'application',
          title: 'Enclave: Verify ECDSA + Unwrap Provisioning Key',
          pkcs11Call: `C_Verify(CKM_ECDSA_SHA256) → ${verifyOk ? '✓ PASS' : '✗ FAIL'}\nC_UnwrapKey(CKM_AES_KEY_WRAP) → prov key handle`,
          detail: `sig verify = ${verifyOk ? 'PASS ✓' : 'FAIL ✗'} · recovered prov key handle = 0x${recoveredProvHandle.toString(16)}`,
          note: 'Sample sequence complete (classical). The signature over the sample statement and its single-use challenge were checked before key unwrap. This sample uses an independently generated AES KEK, not an ECDH-derived session key, and has no recipient key to bind. Production tools also need peer key agreement, KDF context binding and a trusted vendor quote with certificate chain and measurement-policy checks.',
        })
      }
      // Resolve the overall pending entry to success.
      setLogEntries((prev) => {
        const next = [...prev]
        const idx = next.findIndex((e) => e.status === 'pending' && e.message === overallLabel)
        if (idx >= 0) {
          next[idx] = {
            status: 'success',
            message: `Provisioning complete (${pqcMode ? 'PQC' : 'classical'})`,

            durationMs: Math.round(performance.now() - overallStartedAt),
          }
        }
        return next
      })
    } catch (e) {
      const msg =
        e instanceof SampleProvisioningCheckError
          ? e.message
          : translateCryptoError(e instanceof Error ? e.message : String(e))
      setLiveError(msg)
      setLiveErrorIsCheck(e instanceof SampleProvisioningCheckError)
      setLogEntries((prev) => {
        const next = [...prev]
        const idx = next.findIndex((e2) => e2.status === 'pending' && e2.message === overallLabel)
        if (idx >= 0) {
          next[idx] = {
            status: 'error',
            message: `${overallLabel} — ${msg}`,

            durationMs: Math.round(performance.now() - overallStartedAt),
          }
        }
        return next
      })
    } finally {
      setLiveRunning(false)
    }
  }, [hsm, pqcMode, channelFault, expectedSigner, AES_UNWRAP_TEMPLATE])

  const bothSelected = selectedTeeVendor !== 'All' && selectedHsmVendor !== 'All'

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Design and explore TEE-HSM integration architectures with mutual authentication and PQC key
        provisioning. Select a TEE vendor and HSM vendor to visualize the trusted channel.
      </p>

      {/* Live HSM TEE-HSM Key Provisioning Demo */}
      <LiveHSMToggle hsm={hsm} operations={TEE_LIVE_OPERATIONS} />

      <ScopeTransparencyBanner
        realOps={[
          pqcMode
            ? 'ML-DSA-65 signing of a sample channel statement (report_data and ciphertext digest) via softhsmv3 C_Sign'
            : 'ECDSA P-256 signing of a sample channel statement via softhsmv3 C_Sign',
          pqcMode
            ? 'ML-KEM-768 encapsulation via softhsmv3 C_EncapsulateKey'
            : 'EC key-pair generation; peer ECDH exchange and KEK derivation are not executed',
          'AES-256 key wrap / unwrap via softhsmv3 CKM_AES_KEY_WRAP',
          'Signature verification, single-use challenge check and channel-binding recomputation on the sample statement',
        ]}
        simulatedOps={[
          'TEE measurement digest generation (simulated enclave boundary)',
          `The report_data binding value and the sample signer (${SIMULATED_LABEL}); no SGX, TDX or SEV-SNP quote is parsed here. A recorded AMD SEV-SNP report is verified in the Attestation workshop`,
          'HSM provisioning channel framing (topology diagram only)',
        ]}
      />

      {/* ── Scenario Selector ─────────────────────────────────────── */}
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="text-sm font-bold text-foreground mb-3">Scenario Selector</div>
        {!integration && (
          <>
            <div className="flex items-start gap-2 rounded-lg p-3 bg-muted/40 border border-border mb-3 text-sm">
              <Info
                size={14}
                className="text-muted-foreground mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <p className="text-muted-foreground">
                Select a TEE vendor and HSM vendor below. The tool will load the documented
                integration architecture and live provisioning demo for that combination. Not all
                pairings are supported — try using a preset below.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 mb-3">
              {[
                // Must match TEE_HSM_INTEGRATIONS' teeVendor/hsmVendor exactly
                // (attestationData.ts) — the previous ids ('intel'/'thales' etc.)
                // matched no real integration, so every preset produced
                // "Integration not available."
                { label: 'Intel SGX + Thales Luna', tee: 'intel-sgx', hsm: 'Thales Luna HSM 7' },
                {
                  label: 'AMD SEV-SNP + Entrust nShield',
                  tee: 'amd-sev-snp',
                  hsm: 'Entrust nShield',
                },
                {
                  label: 'Intel TDX + Marvell LiquidSecurity',
                  tee: 'intel-tdx',
                  hsm: 'Marvell LiquidSecurity HSM',
                },
              ].map((preset) => (
                <Button
                  key={preset.label}
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSelectedTeeVendor(preset.tee)
                    setSelectedHsmVendor(preset.hsm)
                    setCurrentStep(0)
                  }}
                  className="text-xs font-semibold tracking-wide px-3 py-1.5 rounded-full border border-border bg-muted/30 text-muted-foreground hover:bg-muted/60 hover:text-foreground transition-colors max-md:min-h-touch"
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          </>
        )}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <FilterDropdown
              items={teeVendorItems}
              selectedId={selectedTeeVendor}
              onSelect={(id) => {
                setSelectedTeeVendor(id)
                setCurrentStep(0)
                setCompletedSteps(new Set())
              }}
              label="TEE Vendor"
              ariaLabel="TEE Vendor"
              defaultLabel="Select TEE"
              defaultIcon={<Cpu size={16} className="text-primary" />}
              noContainer
            />
          </div>
          <div className="flex-1">
            <FilterDropdown
              items={hsmVendorItems}
              selectedId={selectedHsmVendor}
              onSelect={(id) => {
                setSelectedHsmVendor(id)
                setCurrentStep(0)
                setCompletedSteps(new Set())
              }}
              label="HSM Vendor"
              ariaLabel="HSM Vendor"
              defaultLabel="Select HSM"
              defaultIcon={<Server size={16} className="text-primary" />}
              noContainer
            />
          </div>
        </div>
      </div>

      {/* ── No match message ──────────────────────────────────────── */}
      {bothSelected && !integration && (
        <div className="rounded-xl border border-border bg-card p-6 text-center">
          <XCircle size={32} className="text-muted-foreground mx-auto mb-2" aria-hidden="true" />
          <p className="text-sm font-medium text-foreground">Integration not available</p>
          <p className="text-xs text-muted-foreground mt-1">
            No documented integration exists between{' '}
            {teeVendorItems.find((t) => t.id === selectedTeeVendor)?.label ?? selectedTeeVendor} and{' '}
            {selectedHsmVendor}. Try a different combination.
          </p>
        </div>
      )}

      {/* ── Architecture Diagram ──────────────────────────────────── */}
      {integration && teeArch && (
        <>
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="text-sm font-bold text-foreground mb-4">Architecture Diagram</div>

            {/* Diagram */}
            <div className="flex items-center justify-center gap-2 sm:gap-4">
              {/* TEE Box */}
              <div className="flex-1 max-w-[200px] border-2 border-primary rounded-lg p-3 bg-primary/5">
                <div className="flex items-center gap-1.5 mb-1">
                  <Cpu size={14} className="text-primary" />
                  <span className="text-xs font-bold text-primary">{teeArch.name}</span>
                </div>
                <span className="type-small text-muted-foreground block">
                  Scope:{' '}
                  {teeArch.scope === 'vm'
                    ? 'VM-Level'
                    : teeArch.scope === 'process'
                      ? 'Process-Level'
                      : 'Hardware Partition'}
                </span>
              </div>

              {/* Channel */}
              <div className="flex flex-col items-center gap-1 min-w-[120px]">
                <div className="flex items-center gap-1 type-small text-muted-foreground">
                  <ArrowLeftRight size={10} />
                  <span>
                    {integration.mutualAttestation
                      ? 'Attestation + certificate check'
                      : 'No attestation check'}
                  </span>
                </div>
                <div className="flex items-center gap-1 w-full">
                  <div className="flex-1 border-t-2 border-dashed border-primary/50" />
                  <Lock size={12} className="text-primary shrink-0" />
                  <div className="flex-1 border-t-2 border-dashed border-primary/50" />
                </div>
                <span className="type-small font-medium text-foreground">
                  {integration.tlsChannelBinding
                    ? 'TLS 1.3 Channel'
                    : 'Channel (no TLS attestation binding)'}
                </span>
                <span className="text-xs font-semibold tracking-wide px-2 py-0.5 rounded bg-muted text-muted-foreground border border-border">
                  {CHANNEL_TYPE_LABELS[integration.channelType] ?? integration.channelType}
                </span>
              </div>

              {/* HSM Box */}
              <div className="flex-1 max-w-[200px] border-2 border-secondary rounded-lg p-3 bg-secondary/5">
                <div className="flex items-center gap-1.5 mb-1">
                  <Server size={14} className="text-secondary" />
                  <span className="text-xs font-bold text-secondary">{integration.hsmVendor}</span>
                </div>
                <span className="type-small text-muted-foreground block">
                  Channel: {CHANNEL_TYPE_LABELS[integration.channelType] ?? integration.channelType}
                </span>
              </div>
            </div>
          </div>

          {/* ── Protocol Mode Toggle ──────────────────────────────── */}
          <div className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-bold text-foreground">Protocol Mode</div>
              <div
                role="group"
                aria-label="Protocol mode"
                className="flex rounded-lg overflow-hidden border border-border"
              >
                <Button
                  variant={!pqcMode ? 'default' : 'ghost'}
                  size="sm"
                  aria-pressed={!pqcMode}
                  onClick={() => {
                    setPqcMode(false)
                    clearLiveOutcome()
                    setCurrentStep(0)
                    setCompletedSteps(new Set())
                  }}
                  className="rounded-none max-md:min-h-touch"
                >
                  Classical
                </Button>
                <Button
                  variant={pqcMode ? 'default' : 'ghost'}
                  size="sm"
                  aria-pressed={pqcMode}
                  onClick={() => {
                    setPqcMode(true)
                    clearLiveOutcome()
                    setCurrentStep(0)
                    setCompletedSteps(new Set())
                  }}
                  className="rounded-none max-md:min-h-touch"
                >
                  PQC
                </Button>
              </div>
            </div>

            {/* Crypto comparison */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-muted/30 rounded-lg p-3 border border-border">
                <div className="type-eyebrow text-muted-foreground mb-1">Signing Algorithm</div>
                <div className="text-sm font-medium text-foreground">
                  {pqcMode
                    ? (integration.pqcSigningAlgo ?? (
                        <span className="text-status-warning">Not available</span>
                      ))
                    : integration.currentSigningAlgo}
                </div>
              </div>
              <div className="bg-muted/30 rounded-lg p-3 border border-border">
                <div className="type-eyebrow text-muted-foreground mb-1">Key Encapsulation</div>
                <div className="text-sm font-medium text-foreground">
                  {pqcMode
                    ? (integration.pqcKEM ?? (
                        <span className="text-status-warning">Not available</span>
                      ))
                    : integration.currentKEM}
                </div>
              </div>
            </div>

            {/* Key size comparison */}
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="text-center p-2 bg-muted/20 rounded border border-border">
                <div className="type-small text-muted-foreground mb-0.5">
                  {pqcMode ? 'PQC Public Key' : 'Classical Public Key'}
                </div>
                <div className="text-sm font-mono font-bold text-foreground">
                  {formatKeySize(
                    KEY_SIZE_BYTES[
                      pqcMode ? (integration.pqcSigningAlgo ?? '') : integration.currentSigningAlgo
                    ]
                  )}
                </div>
              </div>
              <div className="text-center p-2 bg-muted/20 rounded border border-border">
                <div className="type-small text-muted-foreground mb-0.5">
                  {pqcMode ? 'PQC Ciphertext' : 'Classical Key Share'}
                </div>
                <div className="text-sm font-mono font-bold text-foreground">
                  {formatKeySize(
                    KEY_SIZE_BYTES[pqcMode ? (integration.pqcKEM ?? '') : integration.currentKEM]
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ── Key Provisioning Simulation ────────────────────────── */}
          <div className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-bold text-foreground">Key Provisioning Simulation</div>
              <div className="flex items-center gap-1 type-small text-muted-foreground">
                <Key size={12} />
                <span>
                  Step {currentStep + 1} of {provisioningSteps.length}
                </span>
              </div>
            </div>

            {/* Step indicators */}
            <div className="flex items-center gap-1 mb-4">
              {provisioningSteps.map((_, idx) => (
                <div key={idx} className="flex items-center gap-1 flex-1">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      completedSteps.has(idx)
                        ? 'bg-status-success text-primary-foreground'
                        : idx === currentStep
                          ? 'bg-primary text-primary-foreground ring-2 ring-primary/50'
                          : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {completedSteps.has(idx) ? <CheckCircle size={14} /> : idx + 1}
                  </div>
                  {idx < provisioningSteps.length - 1 && (
                    <div
                      className={`flex-1 h-0.5 ${
                        idx < currentStep ? 'bg-status-success/50' : 'bg-muted'
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>

            {/* Current step detail */}
            {provisioningSteps.length > 0 &&
              (() => {
                const activeStep =
                  provisioningSteps[clampStep(currentStep, provisioningSteps.length)]
                return (
                  <div className="bg-muted/30 rounded-lg p-4 border border-border space-y-3">
                    <div className="text-sm font-bold text-foreground">{activeStep.title}</div>
                    <p className="text-xs text-muted-foreground">{activeStep.description}</p>
                    <div className="rounded bg-primary/5 border border-primary/20 px-3 py-2">
                      <div className="type-eyebrow text-primary mb-0.5">Why this step matters</div>
                      <p className="type-small text-muted-foreground">{activeStep.whyItMatters}</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="flex items-start gap-2">
                        <Shield size={12} className="text-primary shrink-0 mt-0.5" />
                        <div>
                          <div className="type-small text-muted-foreground">Crypto Used</div>
                          <div className="text-xs text-foreground font-medium">
                            {activeStep.crypto}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <ArrowRight size={12} className="text-primary shrink-0 mt-0.5" />
                        <div>
                          <div className="type-small text-muted-foreground">Data Size</div>
                          <div className="text-xs text-foreground font-medium">
                            {activeStep.dataSize}
                          </div>
                          <EstimateNote
                            className="mt-1"
                            what="the per-step payload sizes, rounded: an ML-KEM ciphertext plus certificate, and a wrapped or unsealed ML-DSA private key."
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })()}

            {/* Navigation buttons */}
            <div className="flex items-center justify-between mt-3">
              <Button
                variant="outline"
                size="sm"
                disabled={currentStep === 0}
                onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
              >
                <ChevronLeft size={14} className="mr-1" />
                Previous
              </Button>
              <Button
                className="max-md:min-h-touch"
                variant="ghost"
                size="sm"
                onClick={handleReset}
              >
                <RotateCcw size={14} className="mr-1" />
                Reset
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={currentStep >= provisioningSteps.length - 1}
                onClick={() => setCurrentStep((s) => Math.min(provisioningSteps.length - 1, s + 1))}
              >
                Next
                <ChevronRight size={14} className="ml-1" />
              </Button>
            </div>
          </div>

          {/* ── Attestation architecture considerations ──────────────────────── */}
          <div className="rounded-xl border border-border bg-card p-4">
            <div className="text-sm font-bold text-foreground mb-1">
              Attestation architecture considerations
            </div>
            <p className="type-small text-muted-foreground mb-3">
              These markers describe the selected architecture example, not checks executed by this
              workshop. Evaluate evidence appraisal, device identity and channel binding in the
              production tools used for the intended deployment.
            </p>
            <div className="space-y-3">
              {/* TEE attests to HSM */}
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 text-xs">
                  {integration.mutualAttestation ? (
                    <CheckCircle size={14} className="text-status-success shrink-0" />
                  ) : (
                    <XCircle size={14} className="text-status-error shrink-0" />
                  )}
                  <span className="text-foreground font-medium">
                    TEE evidence appraisal (architecture example)
                  </span>
                </div>
                <p className="type-small text-muted-foreground pl-5">
                  Production verification needs an appropriate trust anchor, reference values,
                  freshness checks and an appraisal policy. This workshop verifies a generated
                  sample message; it does not validate a vendor hardware quote or establish an
                  enclave’s state.
                </p>
              </div>

              {/* HSM attests to TEE */}
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 text-xs">
                  {integration.mutualAttestation ? (
                    <CheckCircle size={14} className="text-status-success shrink-0" />
                  ) : (
                    <XCircle size={14} className="text-status-error shrink-0" />
                  )}
                  <span className="text-foreground font-medium">
                    HSM identity authentication (architecture example)
                  </span>
                </div>
                <p className="type-small text-muted-foreground pl-5">
                  Evaluate authentication of the intended HSM and its allowed provisioning role.
                  This workshop does not validate a vendor device certificate chain or establish
                  physical tamper resistance.
                </p>
              </div>

              {/* TLS channel binding */}
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 text-xs">
                  {integration.tlsChannelBinding ? (
                    <CheckCircle size={14} className="text-status-success shrink-0" />
                  ) : (
                    <XCircle size={14} className="text-status-error shrink-0" />
                  )}
                  <span className="text-foreground font-medium">
                    TLS channel binding (architecture example)
                  </span>
                </div>
                <p className="type-small text-muted-foreground pl-5">
                  Evaluate how the chosen protocol binds attestation evidence to the intended peer
                  and session and rejects replay. A nonce alone is a freshness mechanism, not proof
                  of TLS-session binding. This workshop does not execute a TLS channel-binding
                  check.
                </p>
              </div>

              {/* Migration complexity */}
              <div className="flex items-center gap-2 text-xs pt-1 border-t border-border">
                <span className="text-muted-foreground">PQC migration complexity:</span>
                <span
                  className={`text-xs font-semibold tracking-wide rounded px-1.5 py-0.5 ${COMPLEXITY_CONFIG[integration.migrationComplexity]?.className ?? 'bg-muted text-muted-foreground'}`}
                >
                  {COMPLEXITY_CONFIG[integration.migrationComplexity]?.label ??
                    integration.migrationComplexity}
                </span>
              </div>
            </div>

            {/* Notes */}
            <HsmCapabilityEvidence
              softwareName={CAPABILITY_PRODUCT_BY_INTEGRATION[integration.id]}
            />
            {integration.notes && (
              <p className="type-small text-muted-foreground mt-3 border-t border-border pt-2">
                Integration scenario, not deployment evidence: {integration.notes}
              </p>
            )}
          </div>
        </>
      )}

      <div className="rounded-xl border border-border bg-card p-4">
        <Expander title="Quantum Threat Analysis" defaultOpen className="border-b-0">
          <div className="mt-4 space-y-6">
            {/* ── Quantum Threat Analysis ──────────────────────────────── */}
            <div className="rounded-xl border border-border bg-card p-4 space-y-3">
              <div className="text-sm font-bold text-foreground flex items-center gap-2">
                <Shield size={14} className="text-status-error" />
                Quantum Threat Analysis — TEE &amp; HSM Components
              </div>
              <p className="text-xs text-muted-foreground">
                Each component of a TEE-HSM deployment faces distinct quantum risks. Vectors marked{' '}
                <span className="font-semibold text-status-warning">HNDL</span> are subject to
                harvest-now-decrypt-later attacks — adversaries recording traffic today can decrypt
                it once a cryptographically-relevant quantum computer (CRQC) is available.
              </p>
              <div className="space-y-2">
                {QUANTUM_THREAT_VECTORS.map((threat) => (
                  <div
                    key={threat.id}
                    className="rounded-lg border border-border bg-muted/20 p-3 space-y-1.5"
                  >
                    <div className="flex items-start gap-2 flex-wrap">
                      <span
                        className={`text-xs font-semibold tracking-wide px-1.5 py-0.5 rounded border-[1.5px] shrink-0 ${
                          threat.severity === 'critical'
                            ? 'bg-chip-critical-bg text-chip-critical-fg border-chip-critical-border'
                            : threat.severity === 'high'
                              ? 'bg-chip-high-bg text-chip-high-fg border-chip-high-border'
                              : 'bg-chip-medium-bg text-chip-medium-fg border-chip-medium-border'
                        }`}
                      >
                        {threat.severity.toUpperCase()}
                      </span>
                      {threat.hndlExposure && (
                        <span className="text-xs font-semibold tracking-wide px-1.5 py-0.5 rounded bg-primary/20 text-primary shrink-0">
                          HNDL
                        </span>
                      )}
                      <span className="text-xs font-semibold text-foreground">{threat.name}</span>
                      <span className="type-small text-muted-foreground ml-auto">
                        {threat.component}
                      </span>
                    </div>
                    <p className="type-small text-muted-foreground">{threat.vulnerability}</p>
                    <div className="flex items-start gap-1 type-small">
                      <span className="text-status-success font-medium shrink-0">PQC fix:</span>
                      <span className="text-muted-foreground">{threat.pqcSolution}</span>
                    </div>
                    <div className="flex items-center gap-2 type-small text-muted-foreground border-t border-border/30 pt-1">
                      <span>Timeline: {threat.vendorTimeline}</span>
                      <span>· Effort: {threat.migrationEffort}/5</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Memory Encryption Quantum Impact ─────────────────────── */}
            <div className="rounded-xl border border-border bg-card p-4 space-y-3">
              <div className="text-sm font-bold text-foreground flex items-center gap-2">
                <Cpu size={14} className="text-status-warning" />
                Memory Encryption Engines — Quantum Impact
              </div>
              <p className="text-xs text-muted-foreground">
                This lesson&apos;s sample uses a 128-bit key (NIST Category 1); in the idealized
                Grover model that is about 2^64 iterations, a thinner model margin than AES-256
                (Category 5) and not a demonstrated break.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {MEMORY_ENCRYPTION_ENGINES.map((eng) => (
                  <div
                    key={eng.id}
                    className="rounded-lg border border-border bg-muted/20 p-3 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-foreground">{eng.name}</span>
                      <span
                        className={`text-xs font-semibold tracking-wide px-1.5 py-0.5 rounded ${
                          eng.quantumImpact === 'grover-halved'
                            ? 'bg-status-warning/20 text-status-warning'
                            : eng.quantumImpact === 'none'
                              ? 'bg-muted text-muted-foreground'
                              : 'bg-status-success/20 text-status-success'
                        }`}
                      >
                        {eng.quantumImpact === 'grover-halved'
                          ? 'Idealized key search'
                          : eng.quantumImpact === 'none'
                            ? 'No AES key documented'
                            : 'Quantum Safe'}
                      </span>
                    </div>
                    <div className="type-code font-mono text-muted-foreground">
                      {eng.algorithm} ·{' '}
                      {eng.quantumImpact === 'none'
                        ? 'key size not documented'
                        : `${eng.keyWidth}-bit key`}
                    </div>
                    <p className="type-small text-muted-foreground">{eng.quantumNotes}</p>
                    <div className="type-small text-muted-foreground border-t border-border/30 pt-1">
                      <span className="font-medium">Sealing:</span> {eng.sealingKeyDerivation}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Expander>
      </div>

      {hsm.isReady && (
        <div className="rounded-xl border border-border bg-card p-4 space-y-3">
          <p className="text-sm font-semibold">
            Run TEE-HSM Key Provisioning ({pqcMode ? 'PQC' : 'Classical'})
          </p>

          {pqcMode && (
            <SetupSheet
              count={2}
              current={
                expectedSigner === 'staging'
                  ? 'Fictional staging HSM'
                  : 'Fictional provisioning HSM'
              }
            >
              <div className="space-y-1 text-xs">
                <div className="block space-y-1">
                  <span className="block font-semibold">Expected sample signer</span>
                  <FilterDropdown
                    noContainer
                    hideDefaultOption
                    ariaLabel="Expected sample signer"
                    selectedId={expectedSigner}
                    disabled={liveRunning}
                    items={[
                      { id: 'provisioning', label: 'Fictional provisioning HSM' },
                      { id: 'staging', label: 'Fictional staging HSM' },
                    ]}
                    onSelect={(value) => {
                      setExpectedSigner(value === 'staging' ? 'staging' : 'provisioning')
                      clearLiveOutcome()
                    }}
                  />
                </div>
                <p id={signerHintId} className="text-muted-foreground">
                  The receiver checks the signed statement with the public key selected here before
                  it can unwrap a key. Both sample identities are local software keys.
                </p>
              </div>

              <fieldset
                className="text-xs space-y-1"
                data-testid="channel-fault"
                disabled={liveRunning}
              >
                <legend className="font-semibold text-foreground">
                  Channel check (simulated fault injection)
                </legend>
                {(
                  [
                    ['none', 'No fault: right recipient key, committed ciphertext'],
                    ['swap-ciphertext', 'Receiver gets a different ciphertext of the same length'],
                    ['wrong-recipient-key', 'Statement names a different recipient ML-KEM key'],
                    ['replayed-challenge', 'The challenge was already used once (replay)'],
                  ] as const
                ).map(([id, label]) => (
                  <label
                    key={id}
                    className="flex items-center gap-2 text-muted-foreground max-md:min-h-touch"
                  >
                    <input
                      type="radio"
                      name="channel-fault"
                      checked={channelFault === id}
                      onChange={() => {
                        setChannelFault(id)
                        clearLiveOutcome()
                      }}
                    />
                    {label}
                  </label>
                ))}
              </fieldset>
            </SetupSheet>
          )}

          <OperationBar
            runningId={liveRunning ? 'provision' : null}
            operations={[
              {
                id: 'provision',
                label: 'Run provisioning',
                onRun: () => void runLiveDemo(),
                done: liveResults.length > 0,
              },
            ]}
          />

          <PlaygroundToolOutput
            state={
              liveRunning
                ? 'running'
                : liveError && !expectedRejection
                  ? 'error'
                  : liveResults.length > 0 || liveError
                    ? 'done'
                    : 'ready'
            }
            label="Provisioning output"
            firstVerb="Run provisioning"
            error={liveError ?? undefined}
            onRetry={() => void runLiveDemo()}
            operations={logLinesToOperations(logEntries)}
            verdicts={provisioningVerdicts}
          >
            {liveResults.length > 0 && (
              <div className="space-y-2">
                {liveResults.map((r) => (
                  <div
                    key={r.step}
                    className="rounded-lg border border-border bg-muted/20 p-3 space-y-1.5"
                  >
                    {/* Step header */}
                    <div className="flex items-center gap-2">
                      <CheckCircle size={13} className="text-status-success shrink-0" />
                      <span className="text-xs font-semibold text-foreground">{r.title}</span>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold tracking-wide px-1.5 py-0.5 rounded ml-auto ${PURPOSE_LABEL_CLASS[r.purpose]}`}
                      >
                        {PURPOSE_ICON[r.purpose]}
                        {PURPOSE_DISPLAY[r.purpose]}
                      </span>
                    </div>

                    {/* PKCS#11 call */}
                    <div className="bg-muted/50 rounded px-2 py-1.5 border border-border/50">
                      {r.pkcs11Call.split('\n').map((line, i) => (
                        <p key={i} className="type-code font-mono text-muted-foreground break-all">
                          {line}
                        </p>
                      ))}
                    </div>

                    {/* Detail + note */}
                    <p className="type-code font-mono text-muted-foreground">{r.detail}</p>
                    <p className="type-small text-muted-foreground italic border-t border-border/30 pt-1">
                      {r.note}
                    </p>
                  </div>
                ))}
                <p className="type-small text-muted-foreground">
                  Real output from SoftHSM3 WASM · PKCS#11 v3.2 ·{' '}
                  {pqcMode
                    ? 'Live demo uses ML-DSA-65 + ML-KEM-768; select a vendor above to see algorithm differences.'
                    : 'Switch to PQC mode to run ML-DSA-65 + ML-KEM-768 + HKDF.'}
                </p>
              </div>
            )}

            {/* Vendor-specific notes when scenario is selected */}
            {liveResults.length > 0 && integration && (
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 space-y-1">
                <p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                  <Server size={12} className="text-primary" />
                  {selectedHsmVendor} + {teeArch?.name ?? selectedTeeVendor} — Integration Notes
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 type-small">
                  <div>
                    <span className="text-muted-foreground">Channel type: </span>
                    <span className="text-foreground font-medium">
                      {CHANNEL_TYPE_LABELS[integration.channelType] ?? integration.channelType}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Mutual authentication: </span>
                    <span
                      className={
                        integration.mutualAttestation
                          ? 'text-status-success font-medium'
                          : 'text-status-error font-medium'
                      }
                    >
                      {integration.mutualAttestation ? 'Yes' : 'No'}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">TLS channel binding: </span>
                    <span
                      className={
                        integration.tlsChannelBinding
                          ? 'text-status-success font-medium'
                          : 'text-muted-foreground font-medium'
                      }
                    >
                      {integration.tlsChannelBinding ? 'Yes' : 'No'}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Migration complexity: </span>
                    <span
                      className={`text-xs font-semibold tracking-wide rounded px-1 py-0.5 ${COMPLEXITY_CONFIG[integration.migrationComplexity]?.className ?? ''}`}
                    >
                      {COMPLEXITY_CONFIG[integration.migrationComplexity]?.label ??
                        integration.migrationComplexity}
                    </span>
                  </div>
                </div>
                <HsmCapabilityEvidence
                  softwareName={CAPABILITY_PRODUCT_BY_INTEGRATION[integration.id]}
                />
                {integration.notes && (
                  <p className="type-small text-muted-foreground border-t border-border/30 pt-1">
                    Integration scenario, not deployment evidence: {integration.notes}
                  </p>
                )}
              </div>
            )}
          </PlaygroundToolOutput>
        </div>
      )}

      {/* ── Standards Referenced ──────────────────────────────────── */}
      <div className="rounded-xl border border-border bg-card p-4 space-y-2">
        <div className="text-sm font-bold text-foreground">Standards Referenced</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {[
            {
              ref: 'FIPS 203',
              label: 'FIPS 203 — ML-KEM (Kyber)',
              note: 'Key encapsulation for TLS transport',
            },
            {
              ref: 'FIPS 204',
              label: 'FIPS 204 — ML-DSA (Dilithium)',
              note: 'Attestation key signing',
            },
            {
              ref: 'NIST SP 800-227',
              label: 'NIST SP 800-227 — KEM Guidance',
              note: 'Security and validation guidance for KEMs',
            },
            {
              ref: 'ETSI TS 103 744',
              label: 'ETSI TS 103 744 — Hybrid KEM',
              note: 'Hybrid ECDH + ML-KEM framework',
            },
          ].map(({ ref, label, note }) => (
            <Link
              key={ref}
              to={`/library?ref=${encodeURIComponent(ref)}`}
              className="flex items-start gap-2 rounded-lg border border-border bg-muted/20 p-2.5 hover:border-primary/40 hover:bg-primary/5 transition-colors group"
            >
              <Shield size={12} className="text-primary shrink-0 mt-0.5" />
              <div>
                <div className="type-small font-medium text-foreground group-hover:text-primary">
                  {label}
                </div>
                <div className="type-small text-muted-foreground">{note}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* ── Cross-reference callout ───────────────────────────────── */}
      <div className="bg-muted/50 rounded-lg p-3 border border-border text-xs text-muted-foreground space-y-1">
        <p>
          <strong>Educational sandbox note:</strong> The in-browser SoftHSM3 WASM session is an
          educational sandbox, not a FIPS 140-3 / CMVP-validated production HSM or hardware TEE.
          Production deployments must validate vendor hardware quotes, certificate chains,
          measurement policies, and HSM validation status in their target environment.
        </p>
        <p>
          <strong>Related module:</strong> HSM PQC firmware details and vendor comparison are
          covered in the{' '}
          <Link to="/learn/hsm-pqc" className="text-primary underline">
            HSM &amp; PQC Operations module
          </Link>
          . Use the{' '}
          <Link to="/learn/hsm-pqc?tab=workshop&step=0" className="text-primary underline">
            PKCS#11 Simulator
          </Link>{' '}
          to explore the HSM side of this integration.
        </p>
      </div>

      {hsm.isReady && (
        <div className="space-y-4">
          <Pkcs11LogPanel
            log={hsm.log}
            onClear={hsm.clearLog}
            defaultOpen={false}
            title="PKCS#11 Call Log — TEE-HSM Channel"
            emptyMessage="Click 'Run provisioning' to run the TEE-HSM key provisioning flow."
            filterFns={TEE_LIVE_OPERATIONS}
          />

          {hsm.keys.length > 0 && (
            <HsmKeyInspector
              keys={hsm.keys}
              moduleRef={hsm.moduleRef}
              hSessionRef={hsm.hSessionRef}
              onRemoveKey={(key: HsmKey) => hsm.removeKey(key.handle)}
              title="Generated Keys — TEE-HSM Provisioning"
            />
          )}
        </div>
      )}
    </div>
  )
}
