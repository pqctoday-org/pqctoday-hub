// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useRef, useEffect } from 'react'
import type { Step } from '../DigitalAssets/components/StepWizard'
import { StepWizard } from '../DigitalAssets/components/StepWizard'
import { useStepWizard } from '../DigitalAssets/hooks/useStepWizard'
import { WorkshopOperationLog } from '@/components/PKILearning/common/WorkshopOperationLog'
import { FIVE_G_CONSTANTS } from './constants'
import { FiveGDiagram } from './components/FiveGDiagram'
import { GsmaTestDataModal } from './components/GsmaTestDataModal'
import { ConfigureCard } from './components/ConfigureCard'
import { ScenarioIntroStrip, ScenarioViewSwitcher } from './components/ScenarioIntroStrip'
import type { ScenarioView } from './components/ScenarioIntroStrip'
import { AttackerSidecar } from './components/AttackerSidecar'
import { getSuciStepMeta, SUCI_PHASE_LABELS } from './suciUxMeta'
import { fiveGService } from './services/FiveGService'
import { psc1MacInputFromState } from './services/ops/SucOps'
import { hsmPsc1Receiver } from './services/hsmPsc1Receiver'
import { HOME_NETWORK } from './services/homeNetwork'
import { parsePsc1, PSC1_FORMAT_LABEL, recoverPsc1, type Psc1Refusal } from './services/pscEnvelope'
import { Shield, Radio, Info, ShieldCheck } from 'lucide-react'
import clsx from 'clsx'
import { useHSM, type HsmKey } from '@/hooks/useHSM'
import { LiveHSMToggle } from '@/components/shared/LiveHSMToggle'
import { Pkcs11LogPanel } from '@/components/shared/Pkcs11LogPanel'
import { HsmKeyInspector } from '@/components/shared/HsmKeyInspector'
import { KatValidationPanel } from '@/components/shared/KatValidationPanel'
import { TamperTest } from '@/components/grammar'

const PLAIN_ENGLISH_LS_KEY = 'suci.plainEnglish'
const SCENARIO_VIEW_SS_KEY = 'suci.scenarioView'

import type { KatTestSpec } from '@/utils/katRunner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const FIVEG_KAT_SPECS: KatTestSpec[] = [
  {
    id: '5g-suci-encap',
    useCase: 'SUCI subscriber concealment',
    standard: 'FIPS 203 (use case: 5G SUCI)',
    referenceUrl: 'https://csrc.nist.gov/pubs/fips/203/final',
    kind: { type: 'mlkem-encap-roundtrip', variant: 768 },
  },
  {
    id: '5g-gnb-decap',
    useCase: 'ML-KEM-768 decapsulate (algorithm test)',
    standard: 'FIPS 203 ACVP',
    referenceUrl:
      'https://github.com/usnistgov/ACVP-Server/tree/master/gen-val/json-files/ML-KEM-encapDecap-FIPS203',
    kind: { type: 'mlkem-decap', variant: 768 },
  },
  {
    id: '5g-nas-sigver',
    useCase: 'ML-DSA-65 signature verify (algorithm test)',
    standard: 'FIPS 204 ACVP',
    referenceUrl:
      'https://github.com/usnistgov/ACVP-Server/tree/master/gen-val/json-files/ML-DSA-sigGen-FIPS204',
    kind: { type: 'mldsa-sigver', variant: 65 },
  },
  {
    // Profile A uses X25519 — no ecdh-derive KAT runner support for X25519 yet
    id: '5g-suci-ecdh-b',
    useCase: 'SUCI Profile B ECIES key agreement (P-256)',
    standard: '3GPP TS 33.501 + NIST SP 800-56A',
    referenceUrl: 'https://csrc.nist.gov/pubs/sp/800/56/a/r3/final',
    kind: { type: 'ecdh-derive', curve: 'P-256' },
  },
]

const OFFICIAL_PROFILE_B_SPECS: KatTestSpec[] = [
  {
    id: '5g-suci-shared-key-b',
    useCase: 'Profile B published ECDH shared key',
    standard: '3GPP TS 33.501 Annex C.4.4.1',
    referenceUrl:
      'https://www.etsi.org/deliver/etsi_ts/133500_133599/133501/19.07.00_60/ts_133501v190700p.pdf',
    kind: { type: 'suci-profile-b', step: '3-ecdh' },
  },
  {
    // Until 2026-09-24 this ran the plain ECDH round-trip above under a KDF
    // label. It now derives Enc key ‖ ICB ‖ MAC key with the engine's X9.63
    // KDF and compares them with the values printed in Annex C.4.4.1.
    id: '5g-suci-kdf-b',
    useCase: 'SUCI Profile B key derivation (X9.63-KDF + SHA-256)',
    standard: '3GPP TS 33.501 Annex C.4.4.1',
    referenceUrl:
      'https://www.etsi.org/deliver/etsi_ts/133500_133599/133501/19.07.00_60/ts_133501v190700p.pdf',
    kind: { type: 'suci-profile-b', step: '4-kdf' },
  },
  {
    id: '5g-suci-ciphertext-b',
    useCase: 'Profile B published ciphertext',
    standard: '3GPP TS 33.501 Annex C.4.4.1',
    referenceUrl:
      'https://www.etsi.org/deliver/etsi_ts/133500_133599/133501/19.07.00_60/ts_133501v190700p.pdf',
    kind: { type: 'suci-profile-b', step: '5-encrypt' },
  },
  {
    id: '5g-suci-mac-b',
    useCase: 'Profile B published MAC tag',
    standard: '3GPP TS 33.501 Annex C.4.4.1',
    referenceUrl:
      'https://www.etsi.org/deliver/etsi_ts/133500_133599/133501/19.07.00_60/ts_133501v190700p.pdf',
    kind: { type: 'suci-profile-b', step: '6-mac' },
  },
  {
    id: '5g-suci-scheme-output-b',
    useCase: 'SUCI Profile B scheme output (ECDH → KDF → AES-CTR → HMAC)',
    standard: '3GPP TS 33.501 Annex C.4.4.1',
    referenceUrl:
      'https://www.etsi.org/deliver/etsi_ts/133500_133599/133501/19.07.00_60/ts_133501v190700p.pdf',
    kind: { type: 'suci-profile-b', step: '7-e2e' },
  },
]
import {
  hsm_generateECKeyPair,
  hsm_importAESKey,
  hsm_importHMACKey,
  hsm_generateMLKEMKeyPair,
  hsm_pqcEncap,
  hsm_aesEncrypt,
  hsm_aesDecrypt,
  hsm_hmac,
  hsm_digest,
  hsm_extractKeyValue,
  hsm_extractECPoint,
  hsm_ecdhDerive,
  CKM_SHA256,
  CKM_SHA3_256,
  CKM_SHA3_256_HMAC,
} from '@/wasm/softhsm'
import { hsmHoldsKey, hsmSessionOpen } from '@/utils/hsmKeyRouting'

// C_GetAttributeValue is intentionally excluded — it floods the log with internal
// attribute probes that make the actual crypto operations hard to read.
const SUCI_LIVE_OPERATIONS = [
  'C_GenerateKeyPair',
  'C_DeriveKey',
  'C_GenerateKey',
  'C_CreateObject', // hsm_importAESKey / hsm_importHMACKey
  'C_EncryptInit',
  'C_Encrypt',
  'C_DecryptInit',
  'C_Decrypt',
  'C_SignInit',
  'C_Sign',
  'C_DigestInit', // hsm_digest (SHA-256/SHA3-256 in KDF + hybrid combine)
  'C_Digest',
  'C_EncapsulateKey', // Profile C: ML-KEM encapsulation
  'C_DecapsulateKey', // Profile C: ML-KEM decapsulation (SIDF)
]

interface SuciFlowProps {
  onBack: () => void
  initialProfile?: 'A' | 'B' | 'C'
  initialPqcMode?: 'hybrid' | 'pure'
  onProfileChange?: (profile: 'A' | 'B' | 'C') => void
  onPqcModeChange?: (mode: 'hybrid' | 'pure') => void
  /** True when the user arrived without URL params — drives the Configure card default. */
  isFirstVisit?: boolean
}

type Profile = 'A' | 'B' | 'C'

export const SuciFlow: React.FC<SuciFlowProps> = ({
  onBack,
  initialProfile,
  initialPqcMode,
  onProfileChange,
  onPqcModeChange,
  isFirstVisit = false,
}) => {
  const [profile, setProfile] = useState<Profile>(initialProfile ?? 'A')
  const [pqcMode, setPqcMode] = useState<'hybrid' | 'pure'>(initialPqcMode ?? 'hybrid')

  // Plain-English rail: ON by default, persisted per-user in localStorage
  const [plainEnglish, setPlainEnglish] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem(PLAIN_ENGLISH_LS_KEY)
      return stored === null ? true : stored === '1'
    } catch {
      return true
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(PLAIN_ENGLISH_LS_KEY, plainEnglish ? '1' : '0')
    } catch {
      /* ignore */
    }
  }, [plainEnglish])

  // Scenario perspective (operator vs IMSI-catcher): session-scoped
  const [scenarioView, setScenarioView] = useState<ScenarioView>(() => {
    try {
      const stored = sessionStorage.getItem(SCENARIO_VIEW_SS_KEY)
      return stored === 'attacker' ? 'attacker' : 'operator'
    } catch {
      return 'operator'
    }
  })
  useEffect(() => {
    try {
      sessionStorage.setItem(SCENARIO_VIEW_SS_KEY, scenarioView)
    } catch {
      /* ignore */
    }
  }, [scenarioView])

  // Keep internal pqcMode in sync with the prop (driven by URL in Playground).
  // This fires when the same SuciFlow instance is reused across profile switches
  // where the key doesn't change (e.g. C-hybrid → A → C-hybrid reuses the instance).
  const prevInitialPqcModeRef = React.useRef(initialPqcMode)
  React.useEffect(() => {
    if (initialPqcMode !== prevInitialPqcModeRef.current) {
      prevInitialPqcModeRef.current = initialPqcMode
      setPqcMode(initialPqcMode ?? 'hybrid')
    }
  }, [initialPqcMode])
  const SUPI_REGEX = /^\d{15}$/
  const [customSupi, setCustomSupi] = useState('310260123456789')
  const [supiError, setSupiError] = useState<string | null>(null)

  const handleSupiChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 15)
    setCustomSupi(digits)
    if (digits && !SUPI_REGEX.test(digits)) {
      setSupiError('SUPI must be exactly 15 digits (MCC + MNC + MSIN). Example: 310260123456789')
    } else {
      setSupiError(null)
    }
  }
  // Profile C's receiver accepts only this sample home network's PLMN. The input is not blocked:
  // seeing the refusal is the teaching point.
  const supiForeignPlmnForC =
    profile === 'C' &&
    SUPI_REGEX.test(customSupi) &&
    (customSupi.slice(0, 3) !== HOME_NETWORK.mcc || customSupi.slice(3, 6) !== HOME_NETWORK.mnc)
  const [gsmaModalOpen, setGsmaModalOpen] = useState(false)
  const hsm = useHSM()

  // Track HSM key handles and derived key bytes across steps
  const hsmHandlesRef = useRef<{
    ciphertext?: Uint8Array // MSIN ciphertext (encrypt_msin output; MAC input)
    kemCiphertext?: Uint8Array // ML-KEM encapsulation output (Profile C only; SIDF input)
    hnPubHandle?: number
    hnPrivHandle?: number
    hnEccPubHandle?: number // Profile C hybrid: X25519 HN ECC public key handle
    hnEccPrivHandle?: number // Profile C hybrid: X25519 HN ECC private key handle
    combinedZBytes?: Uint8Array // Profile C hybrid: SHA256(Z_ecdh || Z_kem)
    ephPubHandle?: number
    ephPrivHandle?: number
    sharedSecretHandle?: number
    kEncBytes?: Uint8Array
    kMacBytes?: Uint8Array
  }>({})

  // Wrap setters to also clear crypto state when switching profiles/modes
  const changeProfile = (p: Profile) => {
    void fiveGService.cleanup()
    setArtifacts({})
    hsmHandlesRef.current = {}
    hsm.clearLog()
    hsm.clearKeys()
    setProfile(p)
    onProfileChange?.(p)
    // Profile C always enters hybrid mode internally; pqcMode URL reset is
    // handled atomically inside onProfileChange (handleProfileChange in SuciFlowRoute)
    // so we must NOT call onPqcModeChange here — that would fire a second
    // setSearchParams that races with the first and can revert the profile update.
    if (p === 'C') {
      setPqcMode('hybrid')
    }
  }
  const changePqcMode = (m: 'hybrid' | 'pure') => {
    void fiveGService.cleanup()
    setArtifacts({})
    hsmHandlesRef.current = {}
    hsm.clearLog()
    hsm.clearKeys()
    setPqcMode(m)
    onPqcModeChange?.(m)
  }

  // Select steps based on profile
  const rawSteps =
    profile === 'C'
      ? FIVE_G_CONSTANTS.SUCI_STEPS_C
      : profile === 'B'
        ? FIVE_G_CONSTANTS.SUCI_STEPS_B
        : FIVE_G_CONSTANTS.SUCI_STEPS_A

  // Pure PQC overrides — Profile C static steps default to hybrid; patch them here.
  const PURE_PQC_TITLES: Record<string, string> = {
    init_network_key: '1. Home Network Key Generation (Profile C — Pure PQC)',
    compute_shared_secret: '5. Compute Shared Secret (ML-KEM Encap only)',
  }
  const PURE_PQC_CODE: Record<string, string> = {
    init_network_key: `// SoftHSMv3 WASM: Generate ML-KEM-768 HN keypair (Pure PQC mode)
const { pubHandle, privHandle } = hsm_generateMLKEMKeyPair(
  hsmd, sessionHandle, 768, false, '5G HN Key (ML-KEM)'
)
// Pure PQC: no classical ECC keypair is generated`,
    compute_shared_secret: `// SoftHSMv3 WASM: Profile C Pure PQC — ML-KEM Encapsulation only
// Pure PQC: Z = Z_kem directly — no ECDH combiner. This matches Khan et
// al. 2025, whose Profile C is ML-KEM only; the hybrid variant below is
// this project's own addition.
// → C_EncapsulateKey(CKM_ML_KEM)
const { ciphertextBytes, secretHandle } = hsm_pqcEncap(M, hSession, hnPubHandle, 'ML-KEM-768')
const zKemBytes = hsm_extractKeyValue(M, hSession, secretHandle)

// Z = Z_kem directly (no ECDH component in pure PQC mode)
const Z = zKemBytes`,
  }

  // Map to Step interface (merges UX metadata: phase, plainEnglish, attacker sidecar, climax)
  const steps: Step[] = rawSteps.map((step, index) => {
    const meta = getSuciStepMeta(profile, step.id)
    const isClimax = meta?.isClimax ?? false
    const isDecryptClimax = isClimax
    return {
      id: step.id,
      title:
        profile === 'C' && pqcMode === 'pure' && PURE_PQC_TITLES[step.id]
          ? PURE_PQC_TITLES[step.id]
          : step.title,
      description: step.description,
      code:
        profile === 'C' && pqcMode === 'pure' && PURE_PQC_CODE[step.id]
          ? PURE_PQC_CODE[step.id]
          : step.code,
      language: 'bash',
      actionLabel: isDecryptClimax
        ? profile === 'C'
          ? 'Decrypt PSC1 envelope at SIDF'
          : 'Decrypt SUCI at SIDF'
        : 'Run step',
      explanationTable: step.explanationTable,
      diagram: <FiveGDiagram step={index} profile={profile} />,
      phase: meta?.phase,
      plainEnglish: meta?.plainEnglish,
      isClimax,
      climaxBanner: isDecryptClimax
        ? profile === 'C'
          ? 'Decryption point — the home network SIDF recovers the original SUPI from the received PSC1 bytes.'
          : 'Decryption point — the home network SIDF recovers the original SUPI from the SUCI.'
        : undefined,
      attackerSidecar:
        scenarioView === 'attacker' && meta?.attackerObserves ? (
          <AttackerSidecar observes={meta.attackerObserves} />
        ) : undefined,
    }
  })

  // State to hold generated artifacts (simulated persistence)
  const [artifacts, setArtifacts] = useState<{
    hnPubFile?: string
    hnPrivFile?: string
    ephPrivKey?: string
    ephPubKey?: string
  }>({})

  // The tamper test of the SIDF step (T8): the stored MAC tag against the ciphertext, a copy with
  // its last byte changed, and the original again. Kept with the profile it was run for.
  const [sidfTamper, setSidfTamper] = useState<{
    key: string
    before: boolean
    tampered: boolean
    restored: boolean
  } | null>(null)

  const buildDualEngineResult = (hsmRes: string, osslRes: string) => ({
    'SoftHSM3 output': hsmRes,
    'OpenSSL Engine': osslRes,
  })
  const executeStep = async () => {
    if (supiError) throw new Error(supiError)
    const stepData = rawSteps[wizard.currentStep]
    fiveGService.state.supi = customSupi || '310260123456789'
    fiveGService.state.profile = profile // ensure profile is always set before any step runs
    if (stepData.id === 'compute_shared_secret') {
      hsmHandlesRef.current.sharedSecretHandle = undefined
      hsmHandlesRef.current.combinedZBytes = undefined
      hsmHandlesRef.current.kemCiphertext = undefined
      hsmHandlesRef.current.kEncBytes = undefined
      hsmHandlesRef.current.kMacBytes = undefined
      hsmHandlesRef.current.ciphertext = undefined
    }
    let result: string | Record<string, string> = ''

    try {
      if (stepData.id === 'init_network_key') {
        const hsmActive = hsm.isReady && hsm.moduleRef.current && hsm.hSessionRef.current
        let hsmResult = ''
        if (hsmActive) {
          if (profile === 'C') {
            const M = hsm.moduleRef.current!
            const hSession = hsm.hSessionRef.current!
            const { pubHandle, privHandle } = hsm_generateMLKEMKeyPair(
              M,
              hSession,
              768,
              false,
              '5G HN Key (ML-KEM)'
            )
            hsmHandlesRef.current.hnPubHandle = pubHandle
            hsmHandlesRef.current.hnPrivHandle = privHandle
            hsm.registerKey(M, hSession, {
              handle: pubHandle,
              label: 'HN Key (ML-KEM-768)',
              family: 'ml-kem',
              role: 'public',
              generatedAt: new Date().toISOString(),
            })
            hsm.registerKey(M, hSession, {
              handle: privHandle,
              label: 'HN Key (ML-KEM-768)',
              family: 'ml-kem',
              role: 'private',
              generatedAt: new Date().toISOString(),
            })
            let hybridNote = ''
            if (pqcMode === 'hybrid') {
              // Hybrid Profile C also requires an X25519 HN keypair for the ECDH component
              // Z = SHA256(Z_ecdh || Z_kem) — this project's hybrid
              // combiner. No 3GPP document specifies one for SUCI.
              const eccResult = hsm_generateECKeyPair(
                M,
                hSession,
                'X25519',
                false,
                '5G HN ECC Key (X25519)'
              )
              hsmHandlesRef.current.hnEccPubHandle = eccResult.pubHandle
              hsmHandlesRef.current.hnEccPrivHandle = eccResult.privHandle
              hsm.registerKey(M, hSession, {
                handle: eccResult.pubHandle,
                label: 'HN ECC Key (X25519)',
                family: 'ecdh',
                role: 'public',
                generatedAt: new Date().toISOString(),
              })
              hsm.registerKey(M, hSession, {
                handle: eccResult.privHandle,
                label: 'HN ECC Key (X25519)',
                family: 'ecdh',
                role: 'private',
                generatedAt: new Date().toISOString(),
              })
              hybridNote = `\nX25519 HN ECC pub handle: ${eccResult.pubHandle}\nX25519 HN ECC priv handle: ${eccResult.privHandle}\n[Hybrid] Both ML-KEM + X25519 components ready (hybrid mode is this project's own)`
            }
            hsmResult = `ML-KEM-768 pub handle:  ${pubHandle}\nML-KEM-768 priv handle: ${privHandle}${hybridNote}\n\nHome Network key pair generated via SoftHSM3 WASM.\n\nDetailed C-level traces are captured in the PKCS#11 Call Log.`
          } else {
            const M = hsm.moduleRef.current!
            const hSession = hsm.hSessionRef.current!
            const curve = (profile === 'A' ? 'X25519' : 'P-256') as 'X25519' | 'P-256'
            const { pubHandle, privHandle } = hsm_generateECKeyPair(
              M,
              hSession,
              curve,
              false,
              '5G Home Network Key (Telecom)'
            )
            hsmHandlesRef.current.hnPubHandle = pubHandle
            hsmHandlesRef.current.hnPrivHandle = privHandle
            hsm.registerKey(M, hSession, {
              handle: pubHandle,
              label: `HN Key (${curve})`,
              family: 'ecdh',
              role: 'public',
              generatedAt: new Date().toISOString(),
            })
            hsm.registerKey(M, hSession, {
              handle: privHandle,
              label: `HN Key (${curve})`,
              family: 'ecdh',
              role: 'private',
              generatedAt: new Date().toISOString(),
            })
            hsmResult = `Public key handle:  ${pubHandle}\nPrivate key handle: ${privHandle}\n\nHome Network key pair generated via SoftHSM3 WASM.\n\nDetailed C-level traces are captured in the PKCS#11 Call Log.`
          }
        }

        const res = await fiveGService.generateNetworkKey(profile, pqcMode)
        setArtifacts((prev) => ({
          ...prev,
          hnPubFile: res.pubKeyFile,
          hnPrivFile: res.privKeyFile,
        }))

        if (hsmActive) {
          result = buildDualEngineResult(hsmResult, res.output)
        } else {
          result = res.output
        }
      } else if (stepData.id === 'encrypt_msin') {
        // The HSM encrypts only with the K_enc its own derive_keys step made. When K_enc came
        // from software (the HSM was not ready yet), the step stays in software: an HSM result
        // from another key would replace the software ciphertext.
        const kEncRaw = hsmHandlesRef.current.kEncBytes
        const hsmActive = hsmSessionOpen(hsm) && kEncRaw !== undefined
        let hsmResult = ''
        if (hsmActive) {
          const M = hsm.moduleRef.current!
          const hSession = hsm.hSessionRef.current!
          const keyBits = profile === 'C' ? 256 : 128
          const keyBytes = kEncRaw.slice(0, keyBits / 8)
          // encrypt=true, decrypt=true, wrap=false, unwrap=false, derive=false, extractable=true
          const aesHandle = hsm_importAESKey(
            M,
            hSession,
            keyBytes,
            true,
            true,
            false,
            false,
            false,
            true
          )
          hsm.registerKey(M, hSession, {
            handle: aesHandle,
            label: `MSIN Enc Key (AES-${keyBits})`,
            family: 'aes',
            role: 'secret',
            purpose: 'application',
            generatedAt: new Date().toISOString(),
          })
          const supiStr = customSupi || '310260123456789'
          const msinDigits = supiStr.length > 6 ? supiStr.slice(6) : supiStr
          // BCD-encode MSIN per 3GPP TS 23.003 (nibble-swapped, F-padded)
          const msinBcd = fiveGService.bcdEncode(msinDigits)
          const msinBcdHex = Array.from(msinBcd)
            .map((b) => b.toString(16).padStart(2, '0'))
            .join('')
            .toUpperCase()
          // TS 33.501 Annex C.3.4 profiles use AES-128 in CTR mode with the ICB taken from the KDF
          // output; this demo uses a zero IV instead
          const zeroIv = new Uint8Array(16)
          const ct = hsm_aesEncrypt(M, hSession, aesHandle, msinBcd, 'ctr', zeroIv)
          // Store ciphertext only (IV is zero/fixed; MAC is computed over ciphertext per spec)
          hsmHandlesRef.current.ciphertext = ct.ciphertext
          const ctHex = Array.from(ct.ciphertext)
            .map((b: number) => b.toString(16).padStart(2, '0'))
            .join('')
            .toUpperCase()
          const keySource = 'K_enc from ANSI X9.63-KDF'
          hsmResult = `MSIN digits:    ${msinDigits}
MSIN BCD:       ${msinBcdHex} (${msinBcd.length} B, nibble-swapped per TS 23.003)
Algorithm:      AES-${keyBits}-CTR | IV: ${Array.from(zeroIv)
            .map((b) => b.toString(16).padStart(2, '0'))
            .join('')
            .toUpperCase()} (zero in this demo; TS 33.501 Annex C.3.4 takes the ICB from the KDF output)
Key source:     ${keySource}

> C_Encrypt(CKM_AES_CTR)

Ciphertext: ${ctHex} (${ct.ciphertext.length} B)

MSIN encrypted via SoftHSM3 WASM. (Completed)

Detailed C-level traces are captured in the PKCS#11 Call Log.`
        }

        const osslResult = await fiveGService.encryptMSIN()

        if (hsmActive) {
          // HSM ciphertext is canonical — override OpenSSL's encryptedMSINHex in state.
          const ct = hsmHandlesRef.current.ciphertext
          if (ct) {
            fiveGService.state.encryptedMSINHex = Array.from(ct)
              .map((b) => b.toString(16).padStart(2, '0'))
              .join('')
          }
          result = buildDualEngineResult(hsmResult, osslResult)
        } else {
          result = osslResult
        }
      } else if (stepData.id === 'compute_mac') {
        // As in encrypt_msin: the HSM computes the MAC only with its own K_mac.
        const kMacRaw = hsmHandlesRef.current.kMacBytes
        const hsmActive = hsmSessionOpen(hsm) && kMacRaw !== undefined
        let hsmResult = ''
        let hsmMacBytes: Uint8Array | undefined
        if (hsmActive) {
          const M = hsm.moduleRef.current!
          const hSession = hsm.hSessionRef.current!
          const hmacHandle = hsm_importHMACKey(M, hSession, kMacRaw)
          hsm.registerKey(M, hSession, {
            handle: hmacHandle,
            label: profile === 'C' ? 'MAC Key (HMAC-SHA3-256)' : 'MAC Key (HMAC-SHA256)',
            family: 'hmac',
            role: 'secret',
            purpose: 'application',
            generatedAt: new Date().toISOString(),
          })
          // MAC input = ciphertext from encrypt_msin (or placeholder if not yet executed)
          // Profile C (PSC1 project sample): the MAC covers the whole message before the tag.
          const macInput =
            profile === 'C'
              ? psc1MacInputFromState(fiveGService).macInput
              : (hsmHandlesRef.current.ciphertext ??
                new TextEncoder().encode('suci-mac-input-data'))
          const hmacMech = profile === 'C' ? CKM_SHA3_256_HMAC : undefined
          const mac = hsm_hmac(M, hSession, hmacHandle, macInput, hmacMech)
          hsmMacBytes = mac
          const macHex = Array.from(mac)
            .map((b) => b.toString(16).padStart(2, '0'))
            .join('')
          const macKeySource =
            profile === 'C' ? 'K_mac from ANSI X9.63-KDF (SHA3-256)' : 'K_mac from ANSI X9.63-KDF'
          hsmResult = `Key source: ${macKeySource}\nMAC input: ${macInput.length} B\nMAC tag (hex): ${macHex}\n\nMAC computed via SoftHSM3 WASM. (Completed)\n\nDetailed C-level traces are captured in the PKCS#11 Call Log.`
        }

        const osslResult = await fiveGService.computeMAC()

        if (hsmActive) {
          // HSM MAC tag is canonical — override OpenSSL's macTagHex in state.
          // Truncate to 8 bytes (64 bits) per 3GPP TS 33.501 §C.3.4.
          if (hsmMacBytes) {
            fiveGService.state.macTagHex = Array.from(hsmMacBytes.slice(0, 8))
              .map((b) => b.toString(16).padStart(2, '0'))
              .join('')
          }
          result = buildDualEngineResult(hsmResult, osslResult)
        } else {
          result = osslResult
        }
      } else if (stepData.id === 'provision_usim') {
        const hsmActive =
          hsm.isReady &&
          hsm.moduleRef.current &&
          hsm.hSessionRef.current &&
          hsmHandlesRef.current.hnPubHandle
        let hsmResult = ''
        if (hsmActive) {
          const curve = profile === 'A' ? 'X25519' : profile === 'B' ? 'P-256' : 'ML-KEM-768'
          hsmResult = `HN Public Key Handle:  ${hsmHandlesRef.current.hnPubHandle}\nHN Private Key Handle: ${hsmHandlesRef.current.hnPrivHandle}\nKey type: ${curve}\n\nHome Network public key provisioned to USIM via PKCS#11 handle.\nKey available for ECDH/KEM operations in subsequent steps.`
        }

        const targetFile = artifacts.hnPubFile || 'sim_hn_pub.key'
        const osslResult = await fiveGService.provisionUSIM(targetFile)

        if (hsmActive) {
          result = buildDualEngineResult(hsmResult, osslResult)
        } else {
          result = osslResult
        }
      } else if (stepData.id === 'retrieve_key') {
        const hsmActive =
          hsm.isReady &&
          hsm.moduleRef.current &&
          hsm.hSessionRef.current &&
          hsmHandlesRef.current.hnPubHandle
        let hsmResult = ''
        if (hsmActive) {
          const curve = profile === 'A' ? 'X25519' : profile === 'B' ? 'P-256' : 'ML-KEM-768'
          hsmResult = `HN Public Key Handle: ${hsmHandlesRef.current.hnPubHandle}\nKey type: ${curve}\n\nUE retrieved HN public key from USIM (HSM-backed). Key ready for ${profile === 'C' ? 'ML-KEM encapsulation' : 'ECDH key agreement'}. (Completed)`
        }

        const targetFile = artifacts.hnPubFile || 'sim_hn_pub.key'
        const osslResult = await fiveGService.retrieveKey(targetFile, profile)

        if (hsmActive) {
          result = buildDualEngineResult(hsmResult, osslResult)
        } else {
          result = osslResult
        }
      } else if (stepData.id === 'gen_ephemeral_key') {
        // The HSM makes the ephemeral key only when it also holds the home-network key. If that
        // key was made in software before the HSM was ready, an HSM ephemeral key would replace
        // the public key the software path derives with (see hsmKeyRouting).
        const hsmActive = hsmHoldsKey(hsm, hsmHandlesRef.current.hnPubHandle)
        let hsmResult = ''
        if (hsmActive && profile === 'C' && pqcMode === 'pure') {
          hsmResult =
            'In Pure ML-KEM mode, ephemeral keys are generated dynamically during encapsulation.\n\n(Skipped)'
        } else if (hsmActive) {
          const M = hsm.moduleRef.current!
          const hSession = hsm.hSessionRef.current!
          // Profile B uses P-256; Profile A and Profile C hybrid both use X25519
          const curve = (profile === 'B' ? 'P-256' : 'X25519') as 'X25519' | 'P-256'
          const { pubHandle, privHandle } = hsm_generateECKeyPair(
            M,
            hSession,
            curve,
            false,
            '5G UE Ephemeral Key'
          )
          hsmHandlesRef.current.ephPubHandle = pubHandle
          hsmHandlesRef.current.ephPrivHandle = privHandle
          hsm.registerKey(M, hSession, {
            handle: pubHandle,
            label: `Eph Key (${curve})`,
            family: 'ecdh',
            role: 'public',
            purpose: 'tls',
            generatedAt: new Date().toISOString(),
          })
          hsm.registerKey(M, hSession, {
            handle: privHandle,
            label: `Eph Key (${curve})`,
            family: 'ecdh',
            role: 'private',
            purpose: 'tls',
            generatedAt: new Date().toISOString(),
          })
          hsmResult = `→ Ephemeral pub handle:  ${pubHandle}\n→ Ephemeral priv handle: ${privHandle}\nKey type: ${curve}\n\nEphemeral key pair generated via SoftHSM3 WASM.\nKey handles ready for ECDH in next step.\n\nDetailed C-level traces are captured in the PKCS#11 Call Log.`
        }

        const res = await fiveGService.generateEphemeralKey(profile, pqcMode)
        setArtifacts((prev) => ({
          ...prev,
          ephPrivKey: res.privKey,
          ephPubKey: res.pubKey,
        }))

        if (hsmActive) {
          // Gap 1: sync HSM-canonical ephemeral public key into fiveGService.state.
          // fiveGService.generateEphemeralKey() stores an OpenSSL SPKI hex there; override
          // with the raw EC point bytes from the HSM so that derive_keys (OpenSSL cross-check)
          // uses the same SharedInfo as the HSM KDF path.
          if (hsmHandlesRef.current.ephPubHandle !== undefined) {
            const M = hsm.moduleRef.current!
            const hSession = hsm.hSessionRef.current!
            const rawPubBytes = hsm_extractECPoint(M, hSession, hsmHandlesRef.current.ephPubHandle)
            fiveGService.state.ephemeralPubKeyHex = Array.from(rawPubBytes)
              .map((b) => b.toString(16).padStart(2, '0'))
              .join('')
          }
          result = buildDualEngineResult(hsmResult, res.output)
        } else {
          result = res.output
        }
      } else if (stepData.id === 'compute_shared_secret') {
        const hsmActive =
          hsm.isReady &&
          hsm.moduleRef.current &&
          hsm.hSessionRef.current &&
          hsmHandlesRef.current.hnPubHandle
        let hsmResult = ''
        if (hsmActive) {
          const M = hsm.moduleRef.current!
          const hSession = hsm.hSessionRef.current!
          if (profile === 'C') {
            const { ciphertextBytes, secretHandle } = hsm_pqcEncap(
              M,
              hSession,
              hsmHandlesRef.current.hnPubHandle!,
              'ML-KEM-768'
            )
            hsmHandlesRef.current.sharedSecretHandle = secretHandle
            hsmHandlesRef.current.kemCiphertext = ciphertextBytes
            hsm.registerKey(M, hSession, {
              handle: secretHandle,
              label: 'Z_kem (ML-KEM-768)',
              family: 'aes',
              role: 'secret',
              purpose: 'application',
              generatedAt: new Date().toISOString(),
            })
            const zKemBytes = hsm_extractKeyValue(M, hSession, secretHandle)
            const zKemHex = Array.from(zKemBytes)
              .map((b) => b.toString(16).padStart(2, '0'))
              .join('')

            if (pqcMode === 'hybrid' && hsmHandlesRef.current.hnEccPubHandle !== undefined) {
              // Hybrid combiner (this project's own): Z = SHA256(Z_ecdh || Z_kem)
              // Step 1: ECDH(eph_priv, hn_ecc_pub) → Z_ecdh
              const hnEccPubBytes = hsm_extractECPoint(
                M,
                hSession,
                hsmHandlesRef.current.hnEccPubHandle!
              )
              const zEcdhHandle = hsm_ecdhDerive(
                M,
                hSession,
                hsmHandlesRef.current.ephPrivHandle!,
                hnEccPubBytes,
                undefined,
                undefined,
                { keyLen: 32, derive: true, extractable: true }
              )
              const zEcdhBytes = hsm_extractKeyValue(M, hSession, zEcdhHandle)
              const zEcdhHex = Array.from(zEcdhBytes)
                .map((b) => b.toString(16).padStart(2, '0'))
                .join('')

              // Step 2: Z = SHA256(Z_ecdh || Z_kem) via C_Digest inside HSM
              const zConcat = new Uint8Array(zEcdhBytes.length + zKemBytes.length)
              zConcat.set(zEcdhBytes, 0)
              zConcat.set(zKemBytes, zEcdhBytes.length)
              const combinedZ = hsm_digest(M, hSession, zConcat, CKM_SHA256)
              hsmHandlesRef.current.combinedZBytes = combinedZ
              const combinedZHex = Array.from(combinedZ)
                .map((b) => b.toString(16).padStart(2, '0'))
                .join('')

              hsmResult = `ML-KEM encap:
  hnPub handle: ${hsmHandlesRef.current.hnPubHandle}
  → KEM Ciphertext: ${ciphertextBytes.length} B
  → Z_kem (hex): ${zKemHex.slice(0, 64)}...

X25519 ECDH:
  ephPriv handle: ${hsmHandlesRef.current.ephPrivHandle}
  hnEccPub bytes: ${hnEccPubBytes.length}
  → Z_ecdh (hex): ${zEcdhHex.slice(0, 64)}...

Hybrid Combine (this project's own construction):
  Z = SHA256(Z_ecdh ‖ Z_kem)
  → Z_combined (hex): ${combinedZHex.slice(0, 64)}...

ML-KEM + ECDH hybrid executed via SoftHSM3 WASM. (Encapsulated + Derived)`
            } else {
              // Pure PQC: Z = Z_kem directly
              hsmHandlesRef.current.combinedZBytes = undefined
              hsmResult = `hnPub handle: ${hsmHandlesRef.current.hnPubHandle}\n→ Ciphertext length: ${ciphertextBytes.length} B\n→ Shared secret handle: ${secretHandle}\n→ Z_kem (hex): ${zKemHex.slice(0, 64)}...\n\nML-KEM Encapsulation executed via SoftHSM3 WASM. (Pure PQC mode)`
            }
          } else {
            const M = hsm.moduleRef.current!
            const hSession = hsm.hSessionRef.current!
            const hnPubBytes = hsm_extractECPoint(M, hSession, hsmHandlesRef.current.hnPubHandle!)
            const derivedHandle = hsm_ecdhDerive(
              M,
              hSession,
              hsmHandlesRef.current.ephPrivHandle!,
              hnPubBytes,
              undefined,
              undefined,
              { keyLen: 32, derive: true, extractable: true }
            )
            hsmHandlesRef.current.sharedSecretHandle = derivedHandle
            hsm.registerKey(M, hSession, {
              handle: derivedHandle,
              label: 'Shared Secret (Z)',
              family: 'aes',
              role: 'secret',
              purpose: 'application',
              generatedAt: new Date().toISOString(),
            })
            const sharedBytes = hsm_extractKeyValue(M, hSession, derivedHandle)
            const sharedHex = Array.from(sharedBytes)
              .map((b: number) => b.toString(16).padStart(2, '0'))
              .join('')
            hsmResult = `ephPriv handle: ${hsmHandlesRef.current.ephPrivHandle}\nhnPub bytes: ${hnPubBytes.length}\n→ Shared secret handle: ${derivedHandle}\n→ Z (hex): ${sharedHex.slice(0, 64)}...\n\nECDH shared secret computed via SoftHSM3 WASM. (Derived)`
          }
        }

        const ephPriv = artifacts.ephPrivKey || 'sim_eph_priv.key'
        const hnPub = artifacts.hnPubFile || 'sim_hn_pub.key'
        const osslResult = await fiveGService.computeSharedSecret(profile, ephPriv, hnPub, pqcMode)

        if (hsmActive) {
          // Sync HSM-canonical values into fiveGService.state (HSM is the primary engine).
          // OpenSSL runs only for cross-check display; its state writes are overridden here.
          if (profile === 'A' || profile === 'B') {
            // Profiles A/B: override sharedSecretHex with HSM ECDH result so downstream
            // derive_keys (HSM path) and SIDF use the same Z that the HSM computed.
            const sharedHandle = hsmHandlesRef.current.sharedSecretHandle
            if (sharedHandle !== undefined) {
              const M = hsm.moduleRef.current!
              const hSession = hsm.hSessionRef.current!
              const zBytes = hsm_extractKeyValue(M, hSession, sharedHandle)
              fiveGService.state.sharedSecretHex = Array.from(zBytes)
                .map((b) => b.toString(16).padStart(2, '0'))
                .join('')
            }
          } else if (profile === 'C') {
            const ct = hsmHandlesRef.current.kemCiphertext
            if (ct) {
              fiveGService.state.ciphertextHex = Array.from(ct)
                .map((b) => b.toString(16).padStart(2, '0'))
                .join('')
            }
            const combinedZ = hsmHandlesRef.current.combinedZBytes
            if (combinedZ) {
              fiveGService.state.sharedSecretHex = Array.from(combinedZ)
                .map((b) => b.toString(16).padStart(2, '0'))
                .join('')
            }
          }
          result = buildDualEngineResult(hsmResult, osslResult)
        } else {
          result = osslResult
        }
      } else if (stepData.id === 'derive_keys') {
        const hsmActive =
          hsm.isReady &&
          hsm.moduleRef.current &&
          hsm.hSessionRef.current &&
          hsmHandlesRef.current.sharedSecretHandle
        let hsmResult = ''
        if (hsmActive) {
          const M = hsm.moduleRef.current!
          const hSession = hsm.hSessionRef.current!

          // Use explicit ArrayBuffer (not SharedArrayBuffer) so crypto.subtle.digest accepts the input
          const concatU8 = (...parts: Uint8Array[]): Uint8Array => {
            const out = new Uint8Array(new ArrayBuffer(parts.reduce((n, p) => n + p.length, 0)))
            let off = 0
            for (const p of parts) {
              out.set(p, off)
              off += p.length
            }
            return out
          }

          let kEnc: Uint8Array = new Uint8Array(0)
          let kMac: Uint8Array = new Uint8Array(0)

          if (profile !== 'C') {
            // Profiles A/B: ANSI X9.63-KDF per 3GPP TS 33.501 §C.3.4
            // This sample reads ECDH Z into JavaScript for its SubtleCrypto SHA-256 KDF.
            // PKCS#11 v3.2 has no CKM_ANSI_X9_63_KDF mechanism — SubtleCrypto is the correct bridge.
            const zBytes = hsm_extractKeyValue(
              M,
              hSession,
              hsmHandlesRef.current.sharedSecretHandle!
            )
            const ephSpkiHex = fiveGService.state.ephemeralPubKeyHex || ''
            const ephSpki = new Uint8Array(
              (ephSpkiHex.match(/.{1,2}/g) ?? []).map((h: string) => parseInt(h, 16))
            )
            // SharedInfo = raw ephemeral public key (SPKI wrapper stripped)
            // X25519 SPKI = 44 bytes → offset 12 (32-byte raw key)
            // P-256  SPKI = 91 bytes → offset 26 (65-byte uncompressed point incl. 04 prefix)
            const sharedInfo =
              profile === 'A' && ephSpki.length === 44
                ? ephSpki.slice(12)
                : profile === 'B' && ephSpki.length === 91
                  ? ephSpki.slice(26)
                  : ephSpki
            const block1 = new Uint8Array(
              await crypto.subtle.digest(
                'SHA-256',
                concatU8(zBytes, new Uint8Array([0, 0, 0, 1]), sharedInfo).buffer as ArrayBuffer
              )
            )
            const block2 = new Uint8Array(
              await crypto.subtle.digest(
                'SHA-256',
                concatU8(zBytes, new Uint8Array([0, 0, 0, 2]), sharedInfo).buffer as ArrayBuffer
              )
            )
            kEnc = block1.slice(0, 16)
            kMac = concatU8(block1.slice(16), block2.slice(0, 16))
            const kEncHandle = hsm_importAESKey(M, hSession, kEnc)
            const kMacHandle = hsm_importHMACKey(M, hSession, kMac)
            hsm.registerKey(M, hSession, {
              handle: kEncHandle,
              label: 'K_enc (AES-128)',
              family: 'aes',
              role: 'secret',
              purpose: 'application',
              generatedAt: new Date().toISOString(),
            })
            hsm.registerKey(M, hSession, {
              handle: kMacHandle,
              label: 'K_mac (HMAC-SHA256)',
              family: 'hmac',
              role: 'secret',
              purpose: 'application',
              generatedAt: new Date().toISOString(),
            })
            const kEncHex = Array.from(kEnc)
              .map((b) => b.toString(16).padStart(2, '0'))
              .join('')
              .toUpperCase()
            const kMacHex = Array.from(kMac)
              .map((b) => b.toString(16).padStart(2, '0'))
              .join('')
              .toUpperCase()
            const block1Hex = Array.from(block1)
              .map((b) => b.toString(16).padStart(2, '0'))
              .join('')
              .toUpperCase()
            hsmResult = `Base key handle: ${hsmHandlesRef.current.sharedSecretHandle}
KDF: ANSI X9.63-KDF (SHA-256) per 3GPP TS 33.501 §C.3.4
SharedInfo: raw ${profile === 'A' ? '32 B X25519' : '65 B P-256 (demo; the Annex C.4.4.1 vectors use the 33 B compressed key)'} ephemeral public key
Counter: 0x00000001 → block1, 0x00000002 → block2
block1 = SHA-256(Z ‖ 0x00000001 ‖ SharedInfo): ${block1Hex}
→ K_enc handle: ${kEncHandle} | K_enc (${kEnc.length} B): ${kEncHex}
→ K_mac handle: ${kMacHandle} | K_mac (${kMac.length} B): ${kMacHex}

Note: ECDH inside HSM; KDF via SubtleCrypto SHA-256 (no CKM_ANSI_X9_63_KDF in PKCS#11 v3.2). (Derived)`
          } else {
            // Profile C: ANSI X9.63-KDF with SHA3-256.
            //
            // WHERE EACH PIECE COMES FROM (checked against the documents
            // themselves, 2026-08-14 — the previous note here said this KDF was
            // "modelled on the direction of 3GPP TR 33.938", and that document
            // does not contain the word "quantum" even once):
            //
            //   - The NAME "Profile C" and its 0x3 identifier are Khan,
            //     Purification & Chang's, from "Post-Quantum Key Exchange and
            //     Subscriber Identity Encryption in 5G Using ML-KEM (Kyber)",
            //     Information 2025, 16, 617 (MDPI, open access, CC BY). Their
            //     words: "For our scheme, which we call Profile C, we use the
            //     same data field but assign different identifier encoding".
            //   - TS 33.501 Annex C is the SUCI framework: null-scheme 0x0,
            //     Profile A 0x1, Profile B 0x2, and nothing else. It caps a
            //     proprietary scheme's output at 3000 octets + input size,
            //     which is what leaves room for a KEM here.
            //   - TR 33.938 V19.2.0 is the "3GPP Cryptographic Inventory" — a
            //     list of where ECIES, ECDH and RSA sit in 5G today. It is the
            //     reason a PQC replacement is interesting; it specifies none of
            //     the construction below, and its own cover says it "shall not
            //     be implemented".
            //   - The concrete KDF (X9.63 with SHA3-256) and the hybrid
            //     combiner are THIS PROJECT'S. The paper leaves the KDF generic
            //     and proposes ML-KEM only, with no hybrid mode.
            //
            // Keep the visitor-facing strings below honest about all of that.
            // Hybrid: Z = SHA256(Z_ecdh || Z_kem) from compute_shared_secret step.
            // Pure PQC: Z = Z_kem directly from sharedSecretHandle.
            const zBytesC =
              pqcMode === 'hybrid' && hsmHandlesRef.current.combinedZBytes
                ? hsmHandlesRef.current.combinedZBytes
                : hsm_extractKeyValue(M, hSession, hsmHandlesRef.current.sharedSecretHandle!)
            // SharedInfo = raw X25519 ephemeral pub key (32 bytes) for hybrid; empty for pure PQC.
            // Use hsm_extractECPoint from the stored ephPubHandle (pure HSM path, no SPKI parsing).
            const sharedInfoC =
              hsmHandlesRef.current.ephPubHandle !== undefined
                ? hsm_extractECPoint(M, hSession, hsmHandlesRef.current.ephPubHandle!)
                : new Uint8Array(0)
            // block1 = SHA3-256(Z || 0x00000001 || SharedInfo) → K_enc (AES-256, 32 bytes)
            const block1C = hsm_digest(
              M,
              hSession,
              concatU8(zBytesC, new Uint8Array([0, 0, 0, 1]), sharedInfoC),
              CKM_SHA3_256
            )
            // block2 = SHA3-256(Z || 0x00000002 || SharedInfo) → K_mac (HMAC-SHA3-256, 32 bytes)
            const block2C = hsm_digest(
              M,
              hSession,
              concatU8(zBytesC, new Uint8Array([0, 0, 0, 2]), sharedInfoC),
              CKM_SHA3_256
            )
            kEnc = block1C
            kMac = block2C
            const kEncHandleC = hsm_importAESKey(M, hSession, kEnc)
            const kMacHandleC = hsm_importHMACKey(M, hSession, kMac)
            hsm.registerKey(M, hSession, {
              handle: kEncHandleC,
              label: 'K_enc (AES-256, Profile C)',
              family: 'aes',
              role: 'secret',
              purpose: 'application',
              generatedAt: new Date().toISOString(),
            })
            hsm.registerKey(M, hSession, {
              handle: kMacHandleC,
              label: 'K_mac (HMAC-SHA3-256)',
              family: 'hmac',
              role: 'secret',
              purpose: 'application',
              generatedAt: new Date().toISOString(),
            })
            const block1CHex = Array.from(block1C)
              .map((b) => b.toString(16).padStart(2, '0'))
              .join('')
              .toUpperCase()
            const block2CHex = Array.from(block2C)
              .map((b) => b.toString(16).padStart(2, '0'))
              .join('')
              .toUpperCase()
            const zSource =
              pqcMode === 'hybrid' && hsmHandlesRef.current.combinedZBytes
                ? 'Z = SHA256(Z_ecdh ‖ Z_kem) [hybrid, from compute_shared_secret]'
                : `Z_kem from handle ${hsmHandlesRef.current.sharedSecretHandle} [pure PQC]`
            hsmResult = `Z source: ${zSource}
KDF: ANSI X9.63-KDF (SHA3-256) — this project's choice, not a specified one.
     Profile C is NOT a ratified 3GPP profile. TS 33.501 Annex C defines
     null-scheme 0x0, Profile A 0x1 and Profile B 0x2, and stops there. The
     name "Profile C" and the 0x3 identifier come from Khan, Purification &
     Chang, Information 2025, 16, 617 (open access) — a research proposal.
     (C_Digest(CKM_SHA3_256) inside HSM; no CKM_ANSI_X9_63_KDF in PKCS#11 v3.2)
SharedInfo: ${sharedInfoC.length > 0 ? `raw X25519 ephemeral key (${sharedInfoC.length} B, C_GetAttributeValue CKA_EC_POINT)` : 'empty (Pure PQC mode)'}
block1 = SHA3-256(Z ‖ 0x00000001 ‖ SharedInfo): ${block1CHex}
block2 = SHA3-256(Z ‖ 0x00000002 ‖ SharedInfo): ${block2CHex}
→ K_enc handle: ${kEncHandleC} | K_enc (${kEnc.length} B, AES-256): ${block1CHex}
→ K_mac handle: ${kMacHandleC} | K_mac (${kMac.length} B, HMAC-SHA3-256): ${block2CHex}

(Derived. Profile C is a research proposal (Khan et al., Information 2025, 16, 617);
 the KDF and the hybrid combiner above are this project's own. Not a 3GPP profile.)`
          }

          hsmHandlesRef.current.kEncBytes = kEnc
          hsmHandlesRef.current.kMacBytes = kMac
        }

        const osslResult = await fiveGService.deriveKeys(profile)

        if (hsmActive) {
          // Override fiveGService.state with HSM-derived keys AFTER the OpenSSL call.
          // fiveGService.deriveKeys() runs from a separate OpenSSL Z value and would
          // produce a different K_enc/K_mac, causing MAC mismatch at SIDF decryption.
          // The HSM keys are the authoritative values for all subsequent encrypt/MAC/verify steps.
          const kEnc = hsmHandlesRef.current.kEncBytes!
          const kMac = hsmHandlesRef.current.kMacBytes!
          fiveGService.state.kEncHex = Array.from(kEnc)
            .map((b) => b.toString(16).padStart(2, '0'))
            .join('')
          fiveGService.state.kMacHex = Array.from(kMac)
            .map((b) => b.toString(16).padStart(2, '0'))
            .join('')
          result = buildDualEngineResult(hsmResult, osslResult)
        } else {
          result = osslResult
        }
      } else if (stepData.id === 'sidf_decryption') {
        const hsmActive =
          hsm.isReady &&
          hsm.moduleRef.current &&
          hsm.hSessionRef.current &&
          hsmHandlesRef.current.hnPrivHandle
        let hsmResult = ''
        if (hsmActive && profile === 'C') {
          const M = hsm.moduleRef.current!
          const hSession = hsm.hSessionRef.current!
          // The receiver reads ONLY the assembled PSC1 bytes and the home network's own HSM keys.
          // Nothing the sender derived (Z, K_enc, K_mac, plaintext, handles) is consulted.
          const wireHex = fiveGService.state.psc1WireHex
          if (!wireHex) {
            hsmResult =
              '[RESULT] SUPI Recovered: [REJECTED — no PSC1 envelope; run the assemble step first]'
          } else {
            const wire = new Uint8Array((wireHex.match(/../g) ?? []).map((h) => parseInt(h, 16)))
            const toHex = (b: Uint8Array) =>
              Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('')
            const receiverPrimitives = hsmPsc1Receiver(
              M,
              hSession,
              {
                mlKemPrivHandle: hsmHandlesRef.current.hnPrivHandle!,
                x25519PrivHandle: hsmHandlesRef.current.hnEccPrivHandle,
              },
              (handle, label) =>
                hsm.registerKey(M, hSession, {
                  handle,
                  label,
                  family: 'aes',
                  role: 'secret',
                  purpose: 'application',
                  generatedAt: new Date().toISOString(),
                })
            )
            // The home network's own configuration, not the sender's identifier.
            const home = { ...HOME_NETWORK }
            try {
              const recovery = await recoverPsc1(wire, receiverPrimitives, home)
              const t = recovery.trace
              const parsedWire = parsePsc1(wire)
              hsmResult = `1. Parsed ${wire.length} received bytes (PSC1, ${PSC1_FORMAT_LABEL.toLowerCase()})
   mode ${recovery.header.mode}, PLMN ${recovery.header.mcc}-${recovery.header.mnc}, key ID ${recovery.header.keyId}

2. ML-KEM-768 decapsulation of the received ciphertext (${parsedWire.kemCiphertext.length} B):
   → Z_kem (hex): ${toHex(t.kemSecret).slice(0, 64)}
${
  t.ecdhSecret
    ? `   X25519 ECDH with the TRANSMITTED ephemeral key (${parsedWire.ephemeralPublicKey.length} B):
   → Z_ecdh (hex): ${toHex(t.ecdhSecret).slice(0, 64)}
   Z = SHA256(Z_ecdh ‖ Z_kem) = ${toHex(t.z).slice(0, 48)}... [this project's own combiner, not specified by 3GPP]`
    : '   Z = Z_kem directly (Pure PQC mode)'
}

3. SHA3-256 counter KDF (SharedInfo: ${parsedWire.ephemeralPublicKey.length > 0 ? 'the transmitted 32 B ephemeral key' : 'empty'}):
   → K_enc (32 B, AES-256): ${toHex(t.kEnc)}
   → K_mac (32 B, HMAC-SHA3-256): ${toHex(t.kMac)}

4. Verifying MAC (HMAC-SHA3-256 over all ${parsedWire.macInput.length} B before the tag, cut to 8)...
   Recomputed tag: ${toHex(t.recomputedTag)}
   Received tag:   ${toHex(t.receivedTag)}
   Result: Valid — MAC verified

5. Decrypting MSIN (AES-256-CTR, zero IV) and BCD-decoding...
   BCD bytes: ${toHex(recovery.msinBcd)}
   MSIN: ${recovery.msinDigits}
   [SUCCESS] SUPI Recovered: ${recovery.header.mcc}${recovery.header.mnc}${recovery.msinDigits}

ML-KEM Decapsulation executed via SoftHSM3 WASM.`
            } catch (cause) {
              const refusal = cause as Psc1Refusal & {
                trace?: { recomputedTag: Uint8Array; receivedTag: Uint8Array }
              }
              hsmResult = `Parsed ${wire.length} received bytes.
${
  refusal.trace
    ? `4. Verifying MAC...
   Recomputed tag: ${toHex(refusal.trace.recomputedTag)}
   Received tag:   ${toHex(refusal.trace.receivedTag)}
   Result: Invalid — MAC mismatch; envelope rejected by SIDF
5. Decrypting MSIN...[ABORTED — MAC verification failed; envelope rejected by SIDF]
`
    : ''
}[RESULT] SUPI Recovered: [REJECTED — ${cause instanceof Error ? cause.message : String(cause)}]`
            }
          }
        } else if (hsmActive && hsmHandlesRef.current.ephPubHandle) {
          const M = hsm.moduleRef.current!
          const hSession = hsm.hSessionRef.current!
          // SIDF uses the HN private key + UE ephemeral public key to re-derive Z
          const ephPubBytes = hsm_extractECPoint(M, hSession, hsmHandlesRef.current.ephPubHandle!)
          const sidfSecretHandle = hsm_ecdhDerive(
            M,
            hSession,
            hsmHandlesRef.current.hnPrivHandle!,
            ephPubBytes,
            undefined,
            undefined,
            { keyLen: 32, derive: true, extractable: true }
          )
          hsm.registerKey(M, hSession, {
            handle: sidfSecretHandle,
            label: 'SIDF Z (ECDH)',
            family: 'aes',
            role: 'secret',
            purpose: 'application',
            generatedAt: new Date().toISOString(),
          })
          const sidfZBytes = hsm_extractKeyValue(M, hSession, sidfSecretHandle)
          const sidfZHex = Array.from(sidfZBytes)
            .map((b) => b.toString(16).padStart(2, '0'))
            .join('')

          // Re-derive K_enc + K_mac using ANSI X9.63-KDF (matches derive_keys step)
          const concatU8Sidf = (...parts: Uint8Array[]): Uint8Array => {
            const out = new Uint8Array(new ArrayBuffer(parts.reduce((n, p) => n + p.length, 0)))
            let off = 0
            for (const p of parts) {
              out.set(p, off)
              off += p.length
            }
            return out
          }
          // ephemeralPubKeyHex holds either:
          //   • SPKI-wrapped DER (44B X25519 / 91B P-256) when OpenSSL generated the key, OR
          //   • raw EC point bytes (32B X25519 / 65B P-256) when HSM generated the key
          //     (gen_ephemeral_key overrides with hsm_extractECPoint output).
          // The length checks below handle both: SPKI branch strips the header, raw-point
          // branch falls through to `ephSpkiSidf` directly (already the correct SharedInfo).
          const ephSpkiHexSidf = fiveGService.state.ephemeralPubKeyHex || ''
          const ephSpkiSidf = new Uint8Array(
            (ephSpkiHexSidf.match(/.{1,2}/g) ?? []).map((h: string) => parseInt(h, 16))
          )
          const sidfSharedInfo =
            profile === 'A' && ephSpkiSidf.length === 44
              ? ephSpkiSidf.slice(12)
              : profile === 'B' && ephSpkiSidf.length === 91
                ? ephSpkiSidf.slice(26)
                : ephSpkiSidf
          const sidfBlock1 = new Uint8Array(
            await crypto.subtle.digest(
              'SHA-256',
              concatU8Sidf(sidfZBytes, new Uint8Array([0, 0, 0, 1]), sidfSharedInfo)
                .buffer as ArrayBuffer
            )
          )
          const sidfBlock2 = new Uint8Array(
            await crypto.subtle.digest(
              'SHA-256',
              concatU8Sidf(sidfZBytes, new Uint8Array([0, 0, 0, 2]), sidfSharedInfo)
                .buffer as ArrayBuffer
            )
          )
          const sidfKEnc = sidfBlock1.slice(0, 16)
          const sidfKMac = concatU8Sidf(sidfBlock1.slice(16), sidfBlock2.slice(0, 16))
          const sidfKEncHex = Array.from(sidfKEnc)
            .map((b) => b.toString(16).padStart(2, '0'))
            .join('')
            .toUpperCase()
          const sidfKMacHex = Array.from(sidfKMac)
            .map((b) => b.toString(16).padStart(2, '0'))
            .join('')
            .toUpperCase()

          // MAC verification: HMAC-SHA256 over stored ciphertext (authenticate-then-decrypt)
          let macLine = '4. Verifying MAC...[SKIPPED — run encrypt_msin + compute_mac first]'
          let macOk = false
          const cipherHex = fiveGService.state.encryptedMSINHex
          if (cipherHex && sidfKMac.length > 0) {
            const cipherBytes = new Uint8Array(
              (cipherHex.match(/.{1,2}/g) ?? []).map((h) => parseInt(h, 16))
            )
            const sidfMacHandle = hsm_importHMACKey(M, hSession, sidfKMac)
            const macFull = hsm_hmac(M, hSession, sidfMacHandle, cipherBytes)
            const recomputedTag = Array.from(macFull.slice(0, 8))
              .map((b) => b.toString(16).padStart(2, '0'))
              .join('')
              .toUpperCase()
            const storedTag = (fiveGService.state.macTagHex || '').toUpperCase()
            macOk = !!(storedTag && recomputedTag === storedTag)
            if (storedTag) {
              const tagOf = (bytes: Uint8Array) =>
                Array.from(hsm_hmac(M, hSession, sidfMacHandle, bytes).slice(0, 8))
                  .map((b) => b.toString(16).padStart(2, '0'))
                  .join('')
                  .toUpperCase()
              const changedCipher = cipherBytes.slice()
              changedCipher[changedCipher.length - 1] ^= 0x01
              setSidfTamper({
                key: `${profile}-${pqcMode}`,
                before: macOk,
                tampered: tagOf(changedCipher) === storedTag,
                restored: tagOf(cipherBytes) === storedTag,
              })
            }
            macLine = `4. Verifying MAC (HMAC-SHA256)...
   Recomputed tag: ${recomputedTag}
   Stored tag:     ${storedTag || '(missing)'}
   Result: ${macOk ? 'Valid — MAC verified' : storedTag ? 'Invalid — MAC mismatch; SUCI rejected by SIDF' : 'Warning — no stored tag to compare'}`
          }

          // Decrypt only if MAC passed (authenticate-then-decrypt per 3GPP TS 33.501)
          let supiLine = '5. Decrypting MSIN...[SKIPPED — run encrypt_msin first]'
          if (!macOk && cipherHex) {
            supiLine =
              '5. Decrypting MSIN...[ABORTED — MAC verification failed; SUCI rejected by SIDF]'
          } else if (macOk && cipherHex && sidfKEnc.length > 0) {
            const cipherBytesForDec = new Uint8Array(
              (cipherHex.match(/.{1,2}/g) ?? []).map((h) => parseInt(h, 16))
            )
            const sidfKEncHandle = hsm_importAESKey(M, hSession, sidfKEnc)
            const zeroIvSidf = new Uint8Array(16)
            const decrypted = hsm_aesDecrypt(
              M,
              hSession,
              sidfKEncHandle,
              cipherBytesForDec,
              zeroIvSidf,
              'ctr'
            )
            const bcdDigits = fiveGService.bcdDecode(decrypted)
            const parsedSupi = fiveGService.state.supi || '310260123456789'
            const recoveredSupi = `${parsedSupi.slice(0, 6)}${bcdDigits}`
            const bcdHex = Array.from(decrypted)
              .map((b) => b.toString(16).padStart(2, '0'))
              .join('')
            supiLine = `5. Decrypting MSIN (AES-128-CTR, zero IV)...
   > C_Decrypt(CKM_AES_CTR)
   BCD bytes: ${bcdHex}
   MSIN: ${bcdDigits}
   [SUCCESS] SUPI Recovered: ${recoveredSupi}`
          }

          hsmResult = `hnPriv handle: ${hsmHandlesRef.current.hnPrivHandle}
ephPub bytes: ${ephPubBytes.length}
→ SIDF Shared Secret Handle: ${sidfSecretHandle}
→ Z (hex): ${sidfZHex.slice(0, 64)}...
KDF: ANSI X9.63-KDF (SHA-256) per 3GPP TS 33.501 §C.3.4
→ K_enc (${sidfKEnc.length} B): ${sidfKEncHex}
→ K_mac (${sidfKMac.length} B): ${sidfKMacHex}

${macLine}

${supiLine}

SIDF ECDH executed via SoftHSM3 WASM.
Detailed C-level traces are captured in the PKCS#11 Call Log.`
        }

        // Both Profile C receivers read the identical wire bytes. OpenSSL has
        // its own key from the key-generation step, providing a wrong-key control.
        const opensslReceipt = await fiveGService.sidfDecrypt(profile)
        const osslResult =
          hsmActive && profile === 'C'
            ? `Wrong-key control — OpenSSL uses its independently generated home-network key. The SoftHSM3 result uses the key addressed by this sample. Compare MAC verification before looking for a recovered SUPI.\n\n${opensslReceipt}`
            : opensslReceipt
        if (hsmActive) {
          result = buildDualEngineResult(hsmResult, osslResult)
        } else {
          result = osslResult
        }
      } else if (stepData.id === 'visualize_suci') {
        result = await fiveGService.visualizeStructure()
      } else if (stepData.id === 'assemble_suci') {
        result = await fiveGService.assembleSUCI(profile)
      } else {
        await new Promise((resolve) => setTimeout(resolve, 600))
        result = stepData.output
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      throw new Error(msg || 'Execution Failed')
    }

    return result
  }

  const wizard = useStepWizard({
    steps,
    onBack,
  })
  // One-line summary shown on the collapsed Configure card
  const configureSummary = (
    <span>
      <span className="font-mono text-foreground">
        Profile {profile}
        {profile === 'C' ? ` · ${pqcMode === 'pure' ? 'Pure PQC' : 'Hybrid'}` : ''}
      </span>
      <span className="text-muted-foreground">
        {' '}
        ·{' '}
        {profile === 'A'
          ? 'Curve25519 + AES-128'
          : profile === 'B'
            ? 'NIST P-256 + AES-128'
            : pqcMode === 'pure'
              ? 'ML-KEM-768 + AES-256'
              : 'X25519 + ML-KEM-768 + AES-256'}
      </span>
      <span className="text-muted-foreground"> · Live HSM {hsm.isReady ? 'on' : 'off'}</span>
      <span className="text-muted-foreground"> · SUPI {customSupi}</span>
    </span>
  )

  return (
    <div className="space-y-4">
      <ScenarioIntroStrip
        view={scenarioView}
        onViewChange={setScenarioView}
        plainEnglish={plainEnglish}
        onPlainEnglishChange={setPlainEnglish}
      />

      <GsmaTestDataModal open={gsmaModalOpen} onClose={() => setGsmaModalOpen(false)} />

      <ConfigureCard isFirstVisit={isFirstVisit} summary={configureSummary}>
        <div>
          <label className="flex flex-col gap-2">
            <span className="type-block-title text-foreground">
              Subscriber Permanent Identifier (SUPI)
            </span>
            <span className="text-xs text-muted-foreground">
              Adjust the 15-digit IMSI below to verify dynamic cryptography execution.
            </span>
            <span className="text-xs text-muted-foreground" data-testid="supi-home-network-note">
              This sample&apos;s home network is MCC {HOME_NETWORK.mcc} / MNC {HOME_NETWORK.mnc}.
            </span>
            <Input
              type="text"
              value={customSupi}
              className={`text-sm font-mono mt-1 max-w-sm ${supiError ? 'border-destructive focus-visible:ring-destructive' : ''}`}
              aria-invalid={supiError ? 'true' : undefined}
              aria-describedby={supiError ? 'supi-error' : undefined}
              placeholder="310260123456789"
              onChange={(e) => handleSupiChange(e.target.value)}
            />
            {supiError && (
              <p id="supi-error" className="text-xs text-destructive mt-1" role="alert">
                {supiError}
              </p>
            )}
            {supiForeignPlmnForC && (
              <p
                id="supi-plmn-notice"
                className="text-xs text-warning mt-1"
                data-testid="supi-plmn-notice"
              >
                This SUPI is for MCC {customSupi.slice(0, 3)} / MNC {customSupi.slice(3, 6)}, not
                this home network. Profile C&apos;s home network will refuse it at the SIDF step
                with &quot;PLMN is not this home network&quot;. That is the intended check, not a
                fault; Profile A and Profile B do not check the PLMN.
              </p>
            )}
          </label>
        </div>

        {/* Profile Selector */}
        <div className="border-t border-border pt-4">
          <div className="flex items-center justify-between mb-3">
            <div className="type-eyebrow flex items-center gap-2 text-muted-foreground">
              <Shield size={14} />
              Select Protection Scheme
            </div>
            <Button
              variant="ghost"
              onClick={() => setGsmaModalOpen(true)}
              className="text-xs text-muted-foreground hover:text-primary border border-border hover:border-primary/40 rounded px-2 py-1 transition-colors max-md:min-h-touch"
            >
              Reference Vectors
            </Button>
          </div>
          <div className="flex flex-col md:flex-row gap-4">
            <Button
              variant="ghost"
              data-testid="profile-a-btn"
              onClick={() => {
                wizard.reset()
                changeProfile('A')
              }}
              className={clsx(
                'max-md:min-h-touch flex-1 p-3 rounded border text-left transition-all hover:bg-muted h-auto whitespace-normal',
                profile === 'A'
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border text-muted-foreground'
              )}
            >
              <div className="font-bold flex items-center gap-2">
                <Radio size={16} className={profile === 'A' ? 'fill-primary' : ''} />
                Profile A
              </div>
              <div className="text-xs mt-1">Curve25519 (X25519) + AES-128</div>
              <div className="text-xs text-muted-foreground mt-1">
                Faster Montgomery-curve ECDH, 32 B keys
              </div>
            </Button>

            <Button
              variant="ghost"
              data-testid="profile-b-btn"
              onClick={() => {
                wizard.reset()
                changeProfile('B')
              }}
              className={clsx(
                'max-md:min-h-touch flex-1 p-3 rounded border text-left transition-all hover:bg-muted h-auto whitespace-normal',
                profile === 'B'
                  ? 'border-secondary bg-secondary/10 text-secondary'
                  : 'border-border text-muted-foreground'
              )}
            >
              <div className="font-bold flex items-center gap-2">
                <Radio size={16} className={profile === 'B' ? 'fill-secondary' : ''} />
                Profile B
              </div>
              <div className="text-xs mt-1">NIST P-256 + AES-128</div>
              <div className="text-xs text-muted-foreground mt-1">
                Wider HSM &amp; national standard support (NIST P-256)
              </div>
            </Button>

            <Button
              variant="ghost"
              data-testid="profile-c-btn"
              onClick={() => {
                wizard.reset()
                changeProfile('C')
              }}
              className={clsx(
                'max-md:min-h-touch flex-1 p-3 rounded border text-left transition-all hover:bg-muted h-auto whitespace-normal',
                profile === 'C'
                  ? 'border-tertiary bg-tertiary/10 text-tertiary'
                  : 'border-border text-muted-foreground'
              )}
            >
              <div className="font-bold flex items-center gap-2">
                <Radio size={16} className={profile === 'C' ? 'fill-tertiary' : ''} />
                Profile C (PQC)
              </div>
              <div className="text-xs text-foreground mt-1">ML-KEM (FIPS 203) + AES-256</div>
              <div className="text-xs italic text-muted-foreground mt-1">
                Research proposal (Khan et al. 2025) · not a 3GPP profile
              </div>
            </Button>
          </div>
        </div>

        {/* Profile C Mode Selector */}
        {profile === 'C' && (
          <div className="bg-tertiary/5 p-4 rounded-lg border border-tertiary/20">
            <div className="type-eyebrow flex items-center gap-2 mb-1 text-tertiary">
              <Shield size={14} />
              PQC Mode Configuration
            </div>
            <p className="text-xs italic text-muted-foreground mb-3">
              Educational preview of proposed Profile C (research proposal by Khan et al. 2025; 3GPP
              TS 33.501 Rel-19 ratifies Profiles A &amp; B only, while PQC SUCI options remain under
              Rel-20 TR 33.703 study). The envelope it builds, PSC1 (1,116 B pure, 1,148 B hybrid
              for a 9-digit MSIN), is a project sample format, not a standard; Profile A and Profile
              B encodings are unchanged.
            </p>
            <div className="flex gap-4">
              <Button
                variant="ghost"
                onClick={() => {
                  wizard.reset()
                  changePqcMode('hybrid')
                }}
                aria-pressed={pqcMode === 'hybrid'}
                className={clsx(
                  'max-md:min-h-touch flex-1 p-3 rounded border text-left transition-all h-auto whitespace-normal',
                  // Selected: the grammar's highlight (violet border, light violet fill, ink text).
                  pqcMode === 'hybrid'
                    ? 'border-highlight-border bg-highlight text-foreground'
                    : 'border-border text-foreground hover:bg-muted'
                )}
              >
                <div className="font-bold">Hybrid (Transition)</div>
                <div className="text-xs text-muted-foreground">X25519 + ML-KEM-768</div>
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  wizard.reset()
                  changePqcMode('pure')
                }}
                aria-pressed={pqcMode === 'pure'}
                className={clsx(
                  'max-md:min-h-touch flex-1 p-3 rounded border text-left transition-all h-auto whitespace-normal',
                  // Selected: the grammar's highlight (violet border, light violet fill, ink text).
                  pqcMode === 'pure'
                    ? 'border-highlight-border bg-highlight text-foreground'
                    : 'border-border text-foreground hover:bg-muted'
                )}
              >
                <div className="font-bold">Pure PQC (Target)</div>
                <div className="text-xs text-muted-foreground">ML-KEM-768 Only</div>
              </Button>
            </div>
          </div>
        )}

        <div className="border-t border-border pt-4">
          <div className="flex flex-col gap-1">
            <span className="type-eyebrow text-foreground flex items-center gap-2">
              <Shield size={14} /> Perspective
            </span>
            <p className="text-xs text-muted-foreground mb-1">
              Choose your viewpoint. "Attacker" shows what an eavesdropper observes at each step.
            </p>
            <ScenarioViewSwitcher view={scenarioView} onViewChange={setScenarioView} />
          </div>
        </div>

        <div className="flex items-center gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
          <Info size={13} className="shrink-0" />
          <span>
            All keys and identifiers generated here are for <strong>educational use only</strong> —
            not for production systems.
          </span>
        </div>
      </ConfigureCard>

      {/* Deliberately OUTSIDE ConfigureCard. That card renders its children as
          `{expanded && ...}`, so while collapsed they are UNMOUNTED, not
          hidden — and it starts collapsed for first-time visitors. With the
          toggle inside it, LiveHSMToggle's autoInit effect never ran, so
          hsm.initialize() never fired, hsm.isReady stayed false, and this
          entire tool ran in software mode with no PKCS#11 trace and no key
          inventory, despite importing a dozen real hsm_* helpers. The trace
          panel below is gated on hsm.isReady, so it was unreachable too.
          Whether the engine runs is not a setting to go hunting for. */}
      <LiveHSMToggle hsm={hsm} operations={SUCI_LIVE_OPERATIONS} />

      <div
        className={`flex items-center gap-1.5 text-xs px-2 py-1 rounded-md w-fit ${
          hsm.isReady
            ? 'bg-status-success/10 text-status-success border border-status-success/20'
            : 'bg-muted text-muted-foreground border border-border'
        }`}
      >
        {hsm.isReady ? (
          <>
            <ShieldCheck size={11} /> Running in PKCS#11 / softhsmv3 mode
          </>
        ) : (
          <>
            <Shield size={11} /> Running in OpenSSL software mode (HSM off)
          </>
        )}
      </div>

      <StepWizard
        key={`${profile}-${pqcMode}`} // Force re-mount on profile or mode change
        steps={steps}
        currentStepIndex={wizard.currentStep}
        onExecute={() => {
          if (rawSteps[wizard.currentStep].id === 'compute_shared_secret') {
            wizard.setIsStepComplete(false)
            wizard.setOutput(null)
          }
          return wizard.execute(executeStep)
        }}
        output={wizard.output}
        isExecuting={wizard.isExecuting}
        error={wizard.error}
        isStepComplete={wizard.isStepComplete}
        onNext={wizard.handleNext}
        onBack={wizard.handleBack}
        plainEnglishEnabled={
          plainEnglish &&
          (rawSteps[wizard.currentStep].id !== 'compute_shared_secret' || wizard.isStepComplete)
        }
        phaseLabels={SUCI_PHASE_LABELS}
        canonicalTabNames={['SoftHSM3', 'SoftHSMv3']}
        tabExplainer="These functional traces use the wizard’s generated inputs. The fixed Profile B reference below runs independently; it does not validate these generated keys or outputs."
        onComplete={() => {
          if (profile === 'A') {
            wizard.reset()
            changeProfile('B')
          } else if (profile === 'B') {
            wizard.reset()
            changeProfile('C') // also resets pqcMode → 'hybrid' internally
          } else if (profile === 'C' && pqcMode === 'hybrid') {
            wizard.reset()
            changePqcMode('pure')
          } else {
            onBack()
          }
        }}
        keepCompleteInLesson
        completeLabel={
          profile === 'A'
            ? 'Proceed to Profile B (P-256)'
            : profile === 'B'
              ? 'Proceed to Profile C — Hybrid (PQC + ECC)'
              : profile === 'C' && pqcMode === 'hybrid'
                ? 'Proceed to Profile C — Pure PQC'
                : 'Finish & View Dashboard'
        }
      />

      {wizard.logEntries.length > 0 && (
        <WorkshopOperationLog entries={wizard.logEntries} className="max-h-40" />
      )}

      {sidfTamper?.key === `${profile}-${pqcMode}` && (
        <TamperTest changed="the last byte of the ciphertext" result={sidfTamper} />
      )}

      {hsm.isReady && (
        <div className="space-y-4">
          <Pkcs11LogPanel
            log={hsm.log}
            onClear={hsm.clearLog}
            title="PKCS#11 Call Log — SUCI Construction"
            emptyMessage="Execute a step to see live PKCS#11 operations."
            filterFns={SUCI_LIVE_OPERATIONS}
            defaultOpen
            showBeginnerMode
          />
          {hsm.keys.length > 0 && (
            <HsmKeyInspector
              keys={hsm.keys}
              moduleRef={hsm.moduleRef}
              hSessionRef={hsm.hSessionRef}
              onRemoveKey={(key: HsmKey) => hsm.removeKey(key.handle)}
            />
          )}
        </div>
      )}

      <section aria-label="Profile B fixed-vector exercise instructions" className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Run the published Profile B sample: 3GPP TS 33.501 V19.7.0, Annex C.4.4.1, vector
          profile-b-imsi. Its fixed inputs use MCC|MNC 274012, MSIN 001002086 and plaintext block
          00012080F6, independently of the wizard selection above. The five checks compare ECDH Z,
          the entire Enc key || ICB || MAC key output, ciphertext, MAC tag and scheme output. The
          final check chains operations on engine-derived keys; the other rows check individual
          published outputs. This does not check a full SUCI routing string, Profile A or research
          Profile C.
        </p>
        <KatValidationPanel
          specs={[...OFFICIAL_PROFILE_B_SPECS, ...FIVEG_KAT_SPECS]}
          label="5G PQC Known Answer Tests"
          groups={[
            {
              id: 'published-profile-b',
              heading: 'Official Profile B fixed-vector comparison',
              specIds: OFFICIAL_PROFILE_B_SPECS.map((spec) => spec.id),
            },
            { id: 'algorithm-tests', specIds: FIVEG_KAT_SPECS.map((spec) => spec.id) },
          ]}
          authorityNote="Published 3GPP TS 33.501 V19.7.0 Annex C.4.4.1 sample — all five required checks must pass · NIST FIPS 203/204 · NIST SP 800-227 (hybrid combiner) · 3GPP TS 33.501 Annex C.4"
        />
      </section>
    </div>
  )
}
