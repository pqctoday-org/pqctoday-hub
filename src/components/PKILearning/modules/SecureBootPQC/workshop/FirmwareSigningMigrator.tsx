// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react'
import { buildFirmwareUploadManifest } from './firmwareManifest'
import {
  FileCode,
  Key,
  CheckCircle,
  AlertTriangle,
  RotateCcw,
  Info,
  Upload,
  Download,
  BookOpen,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { HsmFamily } from '@/components/Playground/hsm/HsmContext'
import { useHSM, type HsmKey } from '@/hooks/useHSM'
import { LiveHSMToggle } from '@/components/shared/LiveHSMToggle'
import { Pkcs11LogPanel } from '@/components/shared/Pkcs11LogPanel'
import {
  hsm_generateMLDSAKeyPair,
  hsm_extractKeyValue,
  hsm_digest,
  hsm_sign,
  hsm_verify,
  hsm_generateRSAKeyPair,
  hsm_rsaSign,
  hsm_rsaVerify,
  hsm_generateECKeyPair,
  hsm_ecdsaSign,
  hsm_ecdsaVerify,
  hsm_generateSLHDSAKeyPair,
  hsm_slhdsaSign,
  hsm_slhdsaVerify,
  CKM_SHA256,
  CKM_SHA256_RSA_PKCS,
  CKM_SHA384_RSA_PKCS,
  CKM_SHA512_RSA_PKCS,
  CKM_ECDSA_SHA256,
  CKM_ECDSA_SHA384,
  CKM_ECDSA_SHA512,
  CKP_SLH_DSA_SHA2_128S,
} from '@/wasm/softhsm'
import type { SoftHSMModule } from '@pqctoday/softhsm-wasm'
import { KatValidationPanel } from '@/components/shared/KatValidationPanel'
import type { KatTestSpec } from '@/utils/katRunner'
import { HsmKeyInspector } from '@/components/shared/HsmKeyInspector'
import { WasmModeIndicator } from '@/components/shared/WasmModeIndicator'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import {
  StepWizard,
  type Step,
} from '@/components/PKILearning/modules/DigitalAssets/components/StepWizard'
import { ErrorAlert } from '@/components/ui/error-alert'
import {
  WorkshopOperationLog,
  type LogEntry,
} from '@/components/PKILearning/common/WorkshopOperationLog'
import { translateCryptoError } from '@/utils/cryptoErrorHint'
import { formatRatio, formatSessionTime } from '@/lib/format'
import {
  DeltaTable,
  RoleButton,
  TamperTest,
  ValueCard,
  Verdict,
  verbLabel,
} from '@/components/grammar'
import {
  useSyncedToolParam,
  useSyncedToolStep,
} from '@/components/Playground/toolFrame/toolAddress'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type PqcAlgo = 'ML-DSA-44' | 'ML-DSA-65' | 'ML-DSA-87' | 'SLH-DSA-SHA2-128S'
type ClassicalAlgo = 'RSA-2048' | 'RSA-3072' | 'ECDSA-P256' | 'ECDSA-P384'
type HashAlgo = 'SHA-256' | 'SHA-384' | 'SHA-512'

// NIST SP 800-57 Part 1 Rev. 5, Table 2 (pp. 54–55): key-strength estimates.
const CLASSICAL_KEY_STRENGTH_BITS: Record<ClassicalAlgo, number> = {
  'RSA-2048': 112,
  'RSA-3072': 128,
  'ECDSA-P256': 128,
  'ECDSA-P384': 192,
}

// ---------------------------------------------------------------------------
// Algorithm config lookup tables
// ---------------------------------------------------------------------------

// A lazy function, not a top-level object literal: the production build wraps
// this module's softhsm import in vite-plugin-top-level-await, so a top-level
// literal here would capture the CKM_*_RSA_PKCS/CKM_ECDSA_SHA* mechanisms as
// `undefined` (they're only assigned once that chunk's own top-level await
// resolves, which happens AFTER this module's top-level runs). Dev/vitest don't
// use that plugin, so this bug is invisible outside a real production build. See
// pqctoday-priv/design/design_handoff_kmip_pkcs11_playground/GAPS-CLOSEOUT-PLAN-2026-09-02.md §2.1.
const classicalMech = (): Record<ClassicalAlgo, Record<HashAlgo, number>> => ({
  'RSA-2048': {
    'SHA-256': CKM_SHA256_RSA_PKCS,
    'SHA-384': CKM_SHA384_RSA_PKCS,
    'SHA-512': CKM_SHA512_RSA_PKCS,
  },
  'RSA-3072': {
    'SHA-256': CKM_SHA256_RSA_PKCS,
    'SHA-384': CKM_SHA384_RSA_PKCS,
    'SHA-512': CKM_SHA512_RSA_PKCS,
  },
  'ECDSA-P256': {
    'SHA-256': CKM_ECDSA_SHA256,
    'SHA-384': CKM_ECDSA_SHA384,
    'SHA-512': CKM_ECDSA_SHA512,
  },
  'ECDSA-P384': {
    'SHA-256': CKM_ECDSA_SHA256,
    'SHA-384': CKM_ECDSA_SHA384,
    'SHA-512': CKM_ECDSA_SHA512,
  },
})

const MLDSA_VARIANT: Record<string, number> = { 'ML-DSA-44': 44, 'ML-DSA-65': 65, 'ML-DSA-87': 87 }

// Expected key sizes. Public keys are raw key material: for RSA the modulus alone (no exponent, no
// encoding), for ECDSA the uncompressed point, for ML-DSA/SLH-DSA the FIPS 204/205 public key.
const CLASSICAL_PUBKEY_BYTES: Record<ClassicalAlgo, number> = {
  'RSA-2048': 256,
  'RSA-3072': 384,
  'ECDSA-P256': 65,
  'ECDSA-P384': 97,
}
// Private keys as they are stored: RSA as a PKCS#1 DER file that carries the CRT values (measured
// with OpenSSL 3.6.3, `openssl rsa -traditional -outform DER`; a given key varies by a few bytes),
// ECDSA as the raw scalar, ML-DSA/SLH-DSA as the raw FIPS 204/205 private key.
const CLASSICAL_PRIVKEY_BYTES: Record<ClassicalAlgo, number> = {
  'RSA-2048': 1192,
  'RSA-3072': 1768,
  'ECDSA-P256': 32,
  'ECDSA-P384': 48,
}
// Public keys as a certificate carries them (DER SubjectPublicKeyInfo), measured with OpenSSL 3.6.3
// (`openssl pkey -pubout -outform DER`): RSA-2048 294 B, ML-DSA-65 1,974 B.
const RSA2048_SPKI_BYTES = 294
const MLDSA65_SPKI_BYTES = 1974
// The key cards and the Migration Comparison table count raw key material, so their public-key ratio
// differs from the certificate-form ratio in the db callout; this one sentence says why, beside it.
const KEY_RATIO_NOTE =
  'The raw public-key sizes above, and in the Migration Comparison table, give a different ratio because they count the raw key (RSA: the modulus only), while a certificate adds the SubjectPublicKeyInfo wrapper around each key.'
// DER-encoded signature sizes: RSA sig = modulus size; ECDSA DER(r,s) adds up to 8 bytes overhead
const CLASSICAL_SIG_BYTES: Record<ClassicalAlgo, number> = {
  'RSA-2048': 256,
  'RSA-3072': 384,
  'ECDSA-P256': 72, // r(32) + s(32) + DER overhead ≤ 8 B
  'ECDSA-P384': 104, // r(48) + s(48) + DER overhead ≤ 8 B
}
const MLDSA_PUBKEY_BYTES: Record<string, number> = {
  'ML-DSA-44': 1312,
  'ML-DSA-65': 1952,
  'ML-DSA-87': 2592,
}
const MLDSA_PRIVKEY_BYTES: Record<string, number> = {
  'ML-DSA-44': 2560,
  'ML-DSA-65': 4032,
  'ML-DSA-87': 4896,
}
const MLDSA_SIG_BYTES: Record<string, number> = {
  'ML-DSA-44': 2420,
  'ML-DSA-65': 3309,
  'ML-DSA-87': 4627,
}
const MLDSA_NIST_LEVEL: Record<string, string> = {
  'ML-DSA-44': 'NIST Level 2',
  'ML-DSA-65': 'NIST Level 3',
  'ML-DSA-87': 'NIST Level 5',
}
// SLH-DSA-SHA2-128S: pubkey=32B, privkey=64B, sig=7,856B
const SLHDSA_PUBKEY_BYTES = 32
const SLHDSA_PRIVKEY_BYTES = 64
const SLHDSA_SIG_BYTES = 7856

// CMS OIDs (RFC 9882, RFC 9814, RFC 5652)
const OID_SIGNED_DATA = '1.2.840.113549.1.7.2'
const OID_DATA = '1.2.840.113549.1.7.1'
const OID_ML_DSA: Record<string, string> = {
  'ML-DSA-44': '2.16.840.1.101.3.4.3.17',
  'ML-DSA-65': '2.16.840.1.101.3.4.3.18',
  'ML-DSA-87': '2.16.840.1.101.3.4.3.19',
}
const OID_SLH_DSA_SHA2_128S = '2.16.840.1.101.3.4.3.20'
const OID_SHA: Record<HashAlgo, string> = {
  'SHA-256': '2.16.840.1.101.3.4.2.1',
  'SHA-384': '2.16.840.1.101.3.4.2.2',
  'SHA-512': '2.16.840.1.101.3.4.2.3',
}
const OID_RSA_SHA: Record<HashAlgo, string> = {
  'SHA-256': '1.2.840.113549.1.1.11', // sha256WithRSAEncryption
  'SHA-384': '1.2.840.113549.1.1.12', // sha384WithRSAEncryption
  'SHA-512': '1.2.840.113549.1.1.13', // sha512WithRSAEncryption
}
const OID_ECDSA_SHA: Record<HashAlgo, string> = {
  'SHA-256': '1.2.840.10045.4.3.2',
  'SHA-384': '1.2.840.10045.4.3.3',
  'SHA-512': '1.2.840.10045.4.3.4',
}

// ---------------------------------------------------------------------------
// CMS SignedData encoder (minimal, per RFC 5652, RFC 9882, RFC 9814)
// Hand-rolled DER using @peculiar/asn1-schema + low-level helpers.
// Pure mode only — no pre-hash (RFC 9882 §3.1, RFC 9814 §1).
// ---------------------------------------------------------------------------

function encodeDERLength(n: number): Uint8Array {
  if (n < 0x80) return new Uint8Array([n])
  if (n < 0x100) return new Uint8Array([0x81, n])
  if (n < 0x10000) return new Uint8Array([0x82, (n >> 8) & 0xff, n & 0xff])
  return new Uint8Array([0x83, (n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff])
}

function derSeq(items: Uint8Array[]): Uint8Array {
  const body = concat(items)
  const len = encodeDERLength(body.length)
  return concat([new Uint8Array([0x30]), len, body])
}

function derSet(items: Uint8Array[]): Uint8Array {
  const body = concat(items)
  const len = encodeDERLength(body.length)
  return concat([new Uint8Array([0x31]), len, body])
}

function derOctetString(data: Uint8Array): Uint8Array {
  const len = encodeDERLength(data.length)
  return concat([new Uint8Array([0x04]), len, data])
}

function derInteger(value: number): Uint8Array {
  return new Uint8Array([0x02, 0x01, value])
}

function derContextExplicit(tag: number, content: Uint8Array): Uint8Array {
  const len = encodeDERLength(content.length)
  return concat([new Uint8Array([0xa0 | tag]), len, content])
}

function derOID(oidStr: string): Uint8Array {
  // Encode OID string to DER bytes
  const parts = oidStr.split('.').map(Number)
  const values: number[] = [parts[0] * 40 + parts[1]]
  for (let i = 2; i < parts.length; i++) {
    let v = parts[i]
    const bytes: number[] = []
    bytes.push(v & 0x7f)
    v >>= 7
    while (v > 0) {
      bytes.unshift((v & 0x7f) | 0x80)
      v >>= 7
    }
    values.push(...bytes)
  }
  const body = new Uint8Array(values)
  const len = encodeDERLength(body.length)
  return concat([new Uint8Array([0x06]), len, body])
}

function derAlgId(oidStr: string): Uint8Array {
  // AlgorithmIdentifier ::= SEQUENCE { algorithm OID }
  // For PQC (ML-DSA, SLH-DSA): no parameters field per RFC 9882/9814
  return derSeq([derOID(oidStr)])
}

function derAlgIdWithNull(oidStr: string): Uint8Array {
  // AlgorithmIdentifier for classical algos: SEQUENCE { algorithm OID, parameters NULL }
  return derSeq([derOID(oidStr), new Uint8Array([0x05, 0x00])])
}

function concat(arrays: Uint8Array[]): Uint8Array {
  const total = arrays.reduce((s, a) => s + a.length, 0)
  const result = new Uint8Array(total)
  let offset = 0
  for (const a of arrays) {
    result.set(a, offset)
    offset += a.length
  }
  return result
}

interface CmsInput {
  sigAlgOid: string
  digestAlgOid: string
  isPqc: boolean // if true, omit NULL parameters from AlgIds
  content: Uint8Array
  sigBytes: Uint8Array
  signerLabel: string
}

/**
 * Build a minimal CMS SignedData DER blob (RFC 5652).
 * Pure mode only — no pre-hash (RFC 9882 §3.1, RFC 9814 §1).
 * Does not include a certificate — educational demo only.
 */
function buildCmsSignedData(input: CmsInput): Uint8Array {
  const { sigAlgOid, digestAlgOid, isPqc, content, sigBytes } = input

  // digestAlgorithm AlgorithmIdentifier
  const digestAlgIdDer = isPqc ? derAlgId(digestAlgOid) : derAlgIdWithNull(digestAlgOid)

  // signatureAlgorithm AlgorithmIdentifier
  const sigAlgIdDer = isPqc ? derAlgId(sigAlgOid) : derAlgIdWithNull(sigAlgOid)

  // EncapsulatedContentInfo ::= SEQUENCE { eContentType OID, eContent [0] EXPLICIT OCTET STRING }
  const eContentDer = derContextExplicit(0, derOctetString(content))
  const encapContentInfo = derSeq([derOID(OID_DATA), eContentDer])

  // IssuerAndSerialNumber (minimal placeholder): SEQUENCE { SEQUENCE { SET { SEQUENCE { OID CN, UTF8 "demo" } } }, INTEGER 1 }
  const cnOid = new Uint8Array([0x55, 0x04, 0x03]) // 2.5.4.3 CN
  const cnOidDer = concat([new Uint8Array([0x06, cnOid.length]), cnOid])
  const cnValDer = concat([new Uint8Array([0x0c, 0x04]), new TextEncoder().encode('demo')])
  const atav = derSeq([cnOidDer, cnValDer])
  const rdn = derSet([atav])
  const issuerName = derSeq([rdn])
  const serial = derInteger(1)
  const issuerAndSerial = derSeq([issuerName, serial])

  // SignerInfo ::= SEQUENCE { version, sid, digestAlgorithm, signatureAlgorithm, signature }
  const signerInfo = derSeq([
    derInteger(1), // version
    issuerAndSerial, // sid: IssuerAndSerialNumber
    digestAlgIdDer, // digestAlgorithm
    sigAlgIdDer, // signatureAlgorithm
    derOctetString(sigBytes), // signature OCTET STRING
  ])

  // SignedData ::= SEQUENCE { version, digestAlgorithms SET, encapContentInfo, signerInfos SET }
  const signedData = derSeq([
    derInteger(1), // version
    derSet([digestAlgIdDer]), // digestAlgorithms
    encapContentInfo, // encapContentInfo
    derSet([signerInfo]), // signerInfos
  ])

  // ContentInfo ::= SEQUENCE { contentType OID, content [0] EXPLICIT SignedData }
  const contentInfo = derSeq([derOID(OID_SIGNED_DATA), derContextExplicit(0, signedData)])

  return contentInfo
}

// ---------------------------------------------------------------------------
// Standards reference chips
// ---------------------------------------------------------------------------

const LibRef = ({ id, label }: { id: string; label: string }) => (
  <a
    href={`/library?ref=${id}`}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 transition-colors"
  >
    <BookOpen size={9} />
    {label}
  </a>
)

// ---------------------------------------------------------------------------
// KAT specs
// ---------------------------------------------------------------------------

const SECBOOT_KAT_SPECS: KatTestSpec[] = [
  {
    id: 'secboot-uefi-sigver',
    useCase: 'ML-DSA-87 verification of a NIST reference signature',
    standard: 'FIPS 204 ACVP',
    referenceUrl:
      'https://github.com/usnistgov/ACVP-Server/tree/master/gen-val/json-files/ML-DSA-sigGen-FIPS204',
    kind: { type: 'mldsa-sigver', variant: 87 },
  },
  {
    id: 'secboot-nist-sigver-valid',
    useCase: 'ML-DSA-87 sigVer: NIST case that must verify',
    standard: 'FIPS 204 ACVP sigVer',
    referenceUrl:
      'https://github.com/usnistgov/ACVP-Server/tree/master/gen-val/json-files/ML-DSA-sigVer-FIPS204',
    kind: { type: 'mldsa-sigver-nist', variant: 87, expect: 'valid' },
  },
  {
    id: 'secboot-nist-sigver-invalid',
    useCase: 'ML-DSA-87 sigVer: NIST case that must be rejected',
    standard: 'FIPS 204 ACVP sigVer',
    referenceUrl:
      'https://github.com/usnistgov/ACVP-Server/tree/master/gen-val/json-files/ML-DSA-sigVer-FIPS204',
    kind: { type: 'mldsa-sigver-nist', variant: 87, expect: 'invalid' },
  },
  {
    id: 'secboot-nist-sigver-valid-65',
    useCase: 'ML-DSA-65 sigVer: NIST case that must verify',
    standard: 'FIPS 204 ACVP sigVer',
    referenceUrl:
      'https://github.com/usnistgov/ACVP-Server/tree/master/gen-val/json-files/ML-DSA-sigVer-FIPS204',
    kind: { type: 'mldsa-sigver-nist', variant: 65, expect: 'valid' },
  },
  {
    id: 'secboot-nist-sigver-invalid-65',
    useCase: 'ML-DSA-65 sigVer: NIST case that must be rejected',
    standard: 'FIPS 204 ACVP sigVer',
    referenceUrl:
      'https://github.com/usnistgov/ACVP-Server/tree/master/gen-val/json-files/ML-DSA-sigVer-FIPS204',
    kind: { type: 'mldsa-sigver-nist', variant: 65, expect: 'invalid' },
  },
  {
    id: 'secboot-slhdsa-sigver',
    useCase: 'SLH-DSA-SHA2-128s verification of a NIST-generated signature',
    standard: 'FIPS 205',
    referenceUrl: 'https://csrc.nist.gov/pubs/fips/205/final',
    kind: { type: 'slhdsa-sigver', variant: 'SHA2-128s' },
  },
  {
    id: 'secboot-firmware-sign',
    useCase: 'ML-DSA-87 sign + verify round trip (functional check, no NIST expected value)',
    standard: 'FIPS 204',
    referenceUrl: 'https://csrc.nist.gov/pubs/fips/204/final',
    kind: { type: 'mldsa-functional', variant: 87 },
    message: 'UEFI Secure Boot db entry: CN=PQC-SecureBoot-2026,EKU=codeSigning',
  },
  {
    id: 'secboot-measurement-hash',
    useCase: 'PCR measurement hash (SHA-256)',
    standard: 'TPM 2.0 + FIPS 180-4 ACVP',
    referenceUrl: 'https://csrc.nist.gov/pubs/fips/180-4/upd1/final',
    kind: { type: 'sha256-hash', testIndex: 1 },
  },
  {
    id: 'secboot-firmware-digest',
    useCase: 'Firmware image digest (multi-part SHA-512)',
    standard: 'UEFI 2.11 + FIPS 180-4',
    referenceUrl: 'https://csrc.nist.gov/pubs/fips/180-4/upd1/final',
    kind: { type: 'digest-multipart', hashAlg: 'SHA-512' },
  },
]

// ---------------------------------------------------------------------------
// Mock data (used when Live HSM is off)
// ---------------------------------------------------------------------------

interface FirmwareManifest {
  firmwareName: string
  version: string
  vendor: string
  platform: string
  currentSigningKey: string
  currentAlgorithm: string
  currentSignatureSize: number
  currentKeySize: number
  components: { name: string; size: string; hash: string }[]
}

const SAMPLE_MANIFEST_SEQUENCE = 7

const MOCK_MANIFEST: FirmwareManifest = {
  firmwareName: 'APTIO_V_GenericServerPlatform',
  version: '5.27.1234',
  vendor: 'AMI',
  platform: 'Xeon Scalable 4th Gen Reference Platform',
  currentSigningKey: 'ami-firmware-sign-rsa2048-2023',
  currentAlgorithm: 'RSA-2048 with SHA-256',
  currentSignatureSize: 256,
  currentKeySize: 256,
  components: [
    { name: 'PEI Core', size: '512 KB', hash: 'a3f2c1d4e5b6a7f8...' },
    { name: 'DXE Core', size: '1.2 MB', hash: 'b4c3d2e1f0a9b8c7...' },
    { name: 'UEFI Shell', size: '256 KB', hash: 'c5d4e3f2a1b0c9d8...' },
    { name: 'Setup UI', size: '384 KB', hash: 'd6e5f4a3b2c1d0e9...' },
    { name: 'Network Stack', size: '192 KB', hash: 'e7f6a5b4c3d2e1f0...' },
  ],
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const toHex = (bytes: Uint8Array): string =>
  Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')

const buildManifestString = (
  fileBytes: Uint8Array | null,
  sequence = SAMPLE_MANIFEST_SEQUENCE
): string => {
  if (fileBytes) {
    return buildFirmwareUploadManifest(fileBytes)
  }
  const components = MOCK_MANIFEST.components.map((c) => `${c.name}:${c.size}:${c.hash}`)
  return [`manifest-sequence:${sequence}`, ...components].join('|')
}

const downloadBlob = (bytes: Uint8Array, filename: string) => {
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/octet-stream' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

const LIVE_OPERATIONS = [
  'C_GenerateKeyPair',
  'C_DigestInit',
  'C_Digest',
  'C_SignInit',
  'C_Sign',
  'C_VerifyInit',
  'C_Verify',
  'C_MessageSignInit',
  'C_SignMessage',
  'C_MessageSignFinal',
  'C_MessageVerifyInit',
  'C_VerifyMessage',
  'C_MessageVerifyFinal',
]

// Dropdown option lists
const PQC_ALGO_OPTIONS = ['ML-DSA-44', 'ML-DSA-65', 'ML-DSA-87', 'SLH-DSA-SHA2-128S']
const CLASSICAL_ALGO_OPTIONS = ['RSA-2048', 'RSA-3072', 'ECDSA-P256', 'ECDSA-P384']
const HASH_ALGO_OPTIONS = ['SHA-256', 'SHA-384', 'SHA-512']

// ---------------------------------------------------------------------------
// Key inspection row (inline, no full HsmKeyTable dependency)
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export const FirmwareSigningMigrator: React.FC<{ initialStep?: number }> = ({
  initialStep = 0,
}) => {
  const [isProcessing, setIsProcessing] = useState(false)
  const [signError, setSignError] = useState<string>('')
  const [logEntries, setLogEntries] = useState<LogEntry[]>([])

  // StepWizard state
  // Four wizard steps (0-3), matching handleWizardNext's `wizardStep < 3` bound.
  const [wizardStep, setWizardStep] = useSyncedToolStep(4, initialStep)
  const [isWizardExecuting, setIsWizardExecuting] = useState(false)
  const [wizardOutput, setWizardOutput] = useState<string | null>(null)
  const [wizardError, setWizardError] = useState<string | null>(null)

  const handleWizardNext = useCallback(() => {
    if (wizardStep < 3) setWizardStep((prev) => prev + 1)
  }, [wizardStep])

  const handleWizardBack = useCallback(() => {
    if (wizardStep > 0) setWizardStep((prev) => prev - 1)
  }, [wizardStep])

  // Algorithm selection
  const [pqcAlgo, setPqcAlgo] = useSyncedToolParam<PqcAlgo>(
    'alg',
    PQC_ALGO_OPTIONS as readonly PqcAlgo[],
    'ML-DSA-65'
  )
  const [classicalAlgo, setClassicalAlgo] = useState<ClassicalAlgo>('RSA-2048')
  const [hashAlgo, setHashAlgo] = useState<HashAlgo>('SHA-256')

  // File upload
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [fileBytes, setFileBytes] = useState<Uint8Array | null>(null)
  const [fileDigestHex, setFileDigestHex] = useState<string>('')
  const [isDragOver, setIsDragOver] = useState(false)

  // Live HSM state
  const hsm = useHSM()

  // PQC key handles
  const pqcKeyRef = useRef<{ pubHandle: number; privHandle: number }>({
    pubHandle: 0,
    privHandle: 0,
  })
  const [pqcPubKeyBytes, setPqcPubKeyBytes] = useState<number>(0)
  const [pqcKeysReady, setPqcKeysReady] = useState(false)
  const [isSimulationMode, setIsSimulationMode] = useState(false)

  // Classical key handles
  const classicalKeyRef = useRef<{ pubHandle: number; privHandle: number }>({
    pubHandle: 0,
    privHandle: 0,
  })
  const [classicalPubKeyBytes, setClassicalPubKeyBytes] = useState<number>(0)
  const [classicalKeysReady, setClassicalKeysReady] = useState(false)

  // PQC signature
  const pqcSigBytesRef = useRef<Uint8Array | null>(null)
  const [pqcSigHex, setPqcSigHex] = useState<string>('')
  const [pqcSigSize, setPqcSigSize] = useState<number>(0)
  const [pqcCmsDer, setPqcCmsDer] = useState<Uint8Array | null>(null)

  // Classical signature
  const classicalSigBytesRef = useRef<Uint8Array | null>(null)
  const [classicalSigHex, setClassicalSigHex] = useState<string>('')
  const [classicalSigSize, setClassicalSigSize] = useState<number>(0)
  const [classicalCmsDer, setClassicalCmsDer] = useState<Uint8Array | null>(null)

  // Verify results
  const [pqcVerified, setPqcVerified] = useState<boolean | null>(null)
  const [classicalVerified, setClassicalVerified] = useState<boolean | null>(null)
  const [changedManifest, setChangedManifest] = useState(false)
  // The tamper test's result (T8), for each signature; cleared whenever the signatures change.
  const [tamperResult, setTamperResult] = useState<{
    classical: { before: boolean; tampered: boolean; restored: boolean }
    pqc: { before: boolean; tampered: boolean; restored: boolean }
  } | null>(null)
  const [minimumSequence, setMinimumSequence] = useState(String(SAMPLE_MANIFEST_SEQUENCE))
  const minimumSequenceValue = Number(minimumSequence)
  const validSequence = /^\d+$/.test(minimumSequence) && Number.isSafeInteger(minimumSequenceValue)

  const isLive = hsm.isReady && !!hsm.moduleRef.current
  const keysGenerated = pqcKeysReady && classicalKeysReady
  const signaturesReady = pqcSigSize > 0 && classicalSigSize > 0

  // Reset PQC key state when algorithm changes — stale handles cause WASM errors.
  useEffect(() => {
    if (!pqcKeysReady) return
    pqcKeyRef.current = { pubHandle: 0, privHandle: 0 }
    pqcSigBytesRef.current = null

    setPqcKeysReady(false)
    setIsSimulationMode(false)
    setPqcPubKeyBytes(0)
    setPqcSigHex('')
    setPqcSigSize(0)
    setPqcCmsDer(null)
    setPqcVerified(null)
  }, [pqcAlgo]) // eslint-disable-line react-hooks/exhaustive-deps

  // Reset classical key state when algorithm changes — stale handles cause WASM errors.
  useEffect(() => {
    if (!classicalKeysReady) return
    classicalKeyRef.current = { pubHandle: 0, privHandle: 0 }
    classicalSigBytesRef.current = null

    setClassicalKeysReady(false)
    setIsSimulationMode(false)
    setClassicalPubKeyBytes(0)
    setClassicalSigHex('')
    setClassicalSigSize(0)
    setClassicalCmsDer(null)
    setClassicalVerified(null)
    setTamperResult(null)
  }, [classicalAlgo]) // eslint-disable-line react-hooks/exhaustive-deps

  // ---------------------------------------------------------------------------
  // File upload
  // ---------------------------------------------------------------------------

  const handleFileSelect = useCallback(
    async (file: File) => {
      setPqcVerified(null)
      setClassicalVerified(null)
      setTamperResult(null)
      setChangedManifest(false)
      setFileDigestHex('')
      setUploadedFile(file)
      const buf = await file.arrayBuffer()
      const bytes = new Uint8Array(buf)
      setFileBytes(bytes)
      // Compute SHA-256 of file for display
      if (isLive && hsm.moduleRef.current) {
        try {
          const M = hsm.moduleRef.current as unknown as SoftHSMModule
          const digest = hsm_digest(M, hsm.hSessionRef.current, bytes, CKM_SHA256)
          setFileDigestHex(toHex(digest))
        } catch {
          // fallback: SubtleCrypto
          const hashBuf = await crypto.subtle.digest('SHA-256', buf)
          setFileDigestHex(toHex(new Uint8Array(hashBuf)))
        }
      } else {
        const hashBuf = await crypto.subtle.digest('SHA-256', buf)
        setFileDigestHex(toHex(new Uint8Array(hashBuf)))
      }
    },
    [isLive, hsm]
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragOver(false)
      const file = e.dataTransfer.files[0]
      if (file) handleFileSelect(file)
    },
    [handleFileSelect]
  )

  // ---------------------------------------------------------------------------
  // Key generation
  // ---------------------------------------------------------------------------

  const handleGenerateBothKeys = useCallback(async () => {
    if (!hsm.isReady || !hsm.moduleRef.current) return
    setIsProcessing(true)
    try {
      const M = hsm.moduleRef.current as unknown as SoftHSMModule
      const hSession = hsm.hSessionRef.current

      // --- Classical keygen ---
      let classicalFamily = ''
      let classicalLabelSuffix = ''
      if (classicalAlgo.startsWith('RSA')) {
        const bits = classicalAlgo === 'RSA-2048' ? 2048 : 3072
        const { pubHandle, privHandle } = hsm_generateRSAKeyPair(M, hSession, bits, false, 'sign')
        classicalKeyRef.current = { pubHandle, privHandle }
        setClassicalPubKeyBytes(CLASSICAL_PUBKEY_BYTES[classicalAlgo])
        classicalFamily = 'rsa'
        classicalLabelSuffix = classicalAlgo
      } else {
        const curve = classicalAlgo === 'ECDSA-P256' ? 'P-256' : 'P-384'
        const { pubHandle, privHandle } = hsm_generateECKeyPair(M, hSession, curve, false, 'sign')
        classicalKeyRef.current = { pubHandle, privHandle }
        setClassicalPubKeyBytes(CLASSICAL_PUBKEY_BYTES[classicalAlgo])
        classicalFamily = 'ecdsa'
        classicalLabelSuffix = classicalAlgo
      }
      setClassicalKeysReady(true)

      hsm.registerKey(M, hSession, {
        handle: classicalKeyRef.current.pubHandle,
        family: classicalFamily as HsmFamily,
        role: 'public',
        label: `${classicalLabelSuffix} Public`,
        generatedAt: formatSessionTime(new Date()),
      })
      hsm.registerKey(M, hSession, {
        handle: classicalKeyRef.current.privHandle,
        family: classicalFamily as HsmFamily,
        role: 'private',
        label: `${classicalLabelSuffix} Private`,
        generatedAt: formatSessionTime(new Date()),
      })

      // --- PQC keygen ---
      let pqcFamily = ''
      let pqcLabelSuffix = ''
      if (pqcAlgo === 'SLH-DSA-SHA2-128S') {
        const { pubHandle, privHandle } = hsm_generateSLHDSAKeyPair(
          M,
          hSession,
          CKP_SLH_DSA_SHA2_128S
        )
        pqcKeyRef.current = { pubHandle, privHandle }
        setPqcPubKeyBytes(SLHDSA_PUBKEY_BYTES)
        pqcFamily = 'slh-dsa'
        pqcLabelSuffix = pqcAlgo
      } else {
        const variant = MLDSA_VARIANT[pqcAlgo] ?? 65
        const { pubHandle, privHandle } = hsm_generateMLDSAKeyPair(
          M,
          hSession,
          variant as 44 | 65 | 87
        )
        pqcKeyRef.current = { pubHandle, privHandle }
        const pubBytes = hsm_extractKeyValue(M, hSession, pubHandle)
        setPqcPubKeyBytes(pubBytes.length)
        pqcFamily = 'ml-dsa'
        pqcLabelSuffix = pqcAlgo
      }
      setPqcKeysReady(true)

      hsm.registerKey(M, hSession, {
        handle: pqcKeyRef.current.pubHandle,
        family: pqcFamily as HsmFamily,
        role: 'public',
        label: `${pqcLabelSuffix} Public`,
        generatedAt: formatSessionTime(new Date()),
      })
      hsm.registerKey(M, hSession, {
        handle: pqcKeyRef.current.privHandle,
        family: pqcFamily as HsmFamily,
        role: 'private',
        label: `${pqcLabelSuffix} Private`,
        generatedAt: formatSessionTime(new Date()),
      })
    } catch (err) {
      setIsSimulationMode(true)
      console.error('[FirmwareSigningMigrator] keygen error:', err)
    }
    setIsProcessing(false)
  }, [hsm, classicalAlgo, pqcAlgo])

  // ---------------------------------------------------------------------------
  // Signing
  // ---------------------------------------------------------------------------

  const handleSignBoth = useCallback(async () => {
    if (!hsm.isReady || !hsm.moduleRef.current) return
    if (!classicalKeyRef.current.privHandle || !pqcKeyRef.current.privHandle) {
      setSignError('Keys not ready — generate keys first (Step 2: Generate Keys)')
      return
    }
    setSignError('')
    setIsProcessing(true)
    setPqcVerified(null)
    setClassicalVerified(null)
    setTamperResult(null)
    setChangedManifest(false)

    const startedAt = performance.now()
    setLogEntries((prev) => [
      ...prev,
      {
        status: 'pending',
        message: `Dual-signing firmware: ${classicalAlgo} (classical) + ${pqcAlgo} (PQC)…`,
      },
    ])
    try {
      const M = hsm.moduleRef.current as unknown as SoftHSMModule
      const hSession = hsm.hSessionRef.current
      const content = buildManifestString(fileBytes)
      const contentBytes = new TextEncoder().encode(content)

      // --- Classical sign ---
      const mechType = classicalMech()[classicalAlgo][hashAlgo]
      let classicalSig: Uint8Array
      if (classicalAlgo.startsWith('RSA')) {
        classicalSig = hsm_rsaSign(
          M,
          hSession,
          classicalKeyRef.current.privHandle,
          content,
          mechType
        )
      } else {
        classicalSig = hsm_ecdsaSign(
          M,
          hSession,
          classicalKeyRef.current.privHandle,
          content,
          mechType
        )
      }
      classicalSigBytesRef.current = classicalSig
      setClassicalSigHex(toHex(classicalSig))
      setClassicalSigSize(classicalSig.length)

      // Build classical CMS SignedData
      const classicalSigAlgOid = classicalAlgo.startsWith('RSA')
        ? OID_RSA_SHA[hashAlgo]
        : OID_ECDSA_SHA[hashAlgo]
      const classicalCms = buildCmsSignedData({
        sigAlgOid: classicalSigAlgOid,
        digestAlgOid: OID_SHA[hashAlgo],
        isPqc: false,
        content: contentBytes,
        sigBytes: classicalSig,
        signerLabel: classicalAlgo,
      })
      setClassicalCmsDer(classicalCms)

      // --- PQC sign (pure mode — RFC 9882 §3.1 / RFC 9814 §1) ---
      let pqcSig: Uint8Array
      if (pqcAlgo === 'SLH-DSA-SHA2-128S') {
        pqcSig = hsm_slhdsaSign(M, hSession, pqcKeyRef.current.privHandle, content)
      } else {
        pqcSig = hsm_sign(M, hSession, pqcKeyRef.current.privHandle, content)
      }
      pqcSigBytesRef.current = pqcSig
      setPqcSigHex(toHex(pqcSig))
      setPqcSigSize(pqcSig.length)

      // Build PQC CMS SignedData
      const pqcSigAlgOid =
        pqcAlgo === 'SLH-DSA-SHA2-128S' ? OID_SLH_DSA_SHA2_128S : OID_ML_DSA[pqcAlgo]
      // No signed attributes are built, so SignerInfo.digestAlgorithm has no cryptographic meaning:
      // RFC 9882 §3.3 says ML-DSA implementations MUST specify SHA-512; RFC 9814 §4 says SLH-DSA
      // SHOULD match the hash inside the SLH-DSA tree (SHA-256 for SLH-DSA-SHA2-128s). The learner's
      // hash choice applies to the classical signature only.
      const pqcDigestAlgOid =
        pqcAlgo === 'SLH-DSA-SHA2-128S' ? OID_SHA['SHA-256'] : OID_SHA['SHA-512']
      const pqcCms = buildCmsSignedData({
        sigAlgOid: pqcSigAlgOid,
        digestAlgOid: pqcDigestAlgOid,
        isPqc: true,
        content: contentBytes,
        sigBytes: pqcSig,
        signerLabel: pqcAlgo,
      })
      setPqcCmsDer(pqcCms)
      setLogEntries((prev) => {
        const next = [...prev]
        next[next.length - 1] = {
          status: 'success',
          message: `Dual-signed firmware: ${classicalAlgo} + ${pqcAlgo}`,

          durationMs: Math.round(performance.now() - startedAt),
        }
        return next
      })
    } catch (err) {
      setIsSimulationMode(true)
      console.error('[FirmwareSigningMigrator] sign error:', err)
      const msg = err instanceof Error ? err.message : String(err)
      setSignError(`Sign failed: ${msg}`)
      setLogEntries((prev) => {
        const next = [...prev]
        next[next.length - 1] = {
          status: 'error',
          message: `Dual-sign ${classicalAlgo} + ${pqcAlgo} — ${msg}`,

          durationMs: Math.round(performance.now() - startedAt),
        }
        return next
      })
    }
    setIsProcessing(false)
  }, [hsm, classicalAlgo, pqcAlgo, hashAlgo, fileBytes])

  // ---------------------------------------------------------------------------
  // Verification
  // ---------------------------------------------------------------------------

  /** Verify both signatures against one message, in the HSM. */
  const verifyContent = useCallback(
    (content: string): { classical: boolean; pqc: boolean } => {
      const M = hsm.moduleRef.current as unknown as SoftHSMModule
      const hSession = hsm.hSessionRef.current
      const mechType = classicalMech()[classicalAlgo][hashAlgo]
      const classical = classicalAlgo.startsWith('RSA')
        ? hsm_rsaVerify(
            M,
            hSession,
            classicalKeyRef.current.pubHandle,
            content,
            classicalSigBytesRef.current!,
            mechType
          )
        : hsm_ecdsaVerify(
            M,
            hSession,
            classicalKeyRef.current.pubHandle,
            content,
            classicalSigBytesRef.current!,
            mechType
          )
      // PQC verify (pure mode)
      const pqc =
        pqcAlgo === 'SLH-DSA-SHA2-128S'
          ? hsm_slhdsaVerify(
              M,
              hSession,
              pqcKeyRef.current.pubHandle,
              content,
              pqcSigBytesRef.current!
            )
          : hsm_verify(M, hSession, pqcKeyRef.current.pubHandle, content, pqcSigBytesRef.current!)
      return { classical, pqc }
    },
    [hsm, classicalAlgo, pqcAlgo, hashAlgo]
  )

  /** The received manifest with one change: the sequence number, or the last character of an uploaded file's manifest. */
  const changedManifestContent = useCallback(() => {
    const original = buildManifestString(fileBytes)
    return fileBytes
      ? `${original.slice(0, -1)}${original.endsWith('0') ? '1' : '0'}`
      : buildManifestString(null, SAMPLE_MANIFEST_SEQUENCE + 1)
  }, [fileBytes])

  const handleVerifyBoth = useCallback(async () => {
    if (!hsm.isReady || !hsm.moduleRef.current) return null
    if (!classicalSigBytesRef.current || !pqcSigBytesRef.current) return null
    setIsProcessing(true)
    setSignError('')
    setClassicalVerified(null)
    setPqcVerified(null)
    try {
      const content = !changedManifest ? buildManifestString(fileBytes) : changedManifestContent()
      const verified = verifyContent(content)
      setClassicalVerified(verified.classical)
      setPqcVerified(verified.pqc)
      return verified
    } catch (err) {
      setSignError(`Verification failed: ${err instanceof Error ? err.message : String(err)}`)
      return null
    } finally {
      setIsProcessing(false)
    }
  }, [hsm, fileBytes, changedManifest, changedManifestContent, verifyContent])

  // The tamper test (T8): the original manifest, the same manifest with one change, then the
  // original again. Always three rows for each signature.
  // What the tamper test changes, named for its three rows.
  const tamperChanged = fileBytes
    ? 'the last character of the manifest'
    : `the manifest sequence from ${SAMPLE_MANIFEST_SEQUENCE} to ${SAMPLE_MANIFEST_SEQUENCE + 1}`
  const handleTamperTest = useCallback(async () => {
    if (!hsm.isReady || !hsm.moduleRef.current) return
    if (!classicalSigBytesRef.current || !pqcSigBytesRef.current) return
    setIsProcessing(true)
    setSignError('')
    try {
      const original = buildManifestString(fileBytes)
      const before = verifyContent(original)
      const tampered = verifyContent(changedManifestContent())
      const restored = verifyContent(original)
      setTamperResult({
        classical: {
          before: before.classical,
          tampered: tampered.classical,
          restored: restored.classical,
        },
        pqc: { before: before.pqc, tampered: tampered.pqc, restored: restored.pqc },
      })
    } catch (err) {
      setSignError(`Tamper test failed: ${err instanceof Error ? err.message : String(err)}`)
    } finally {
      setIsProcessing(false)
    }
  }, [hsm, fileBytes, verifyContent, changedManifestContent])

  const handleReset = () => {
    setWizardStep(0)
    setWizardOutput(null)
    setWizardError(null)
    setPqcKeysReady(false)
    setClassicalKeysReady(false)
    setIsSimulationMode(false)
    setPqcPubKeyBytes(0)
    setClassicalPubKeyBytes(0)
    setPqcSigHex('')
    setPqcSigSize(0)
    setClassicalSigHex('')
    setClassicalSigSize(0)
    setPqcVerified(null)
    setClassicalVerified(null)
    setTamperResult(null)
    setChangedManifest(false)
    setMinimumSequence(String(SAMPLE_MANIFEST_SEQUENCE))
    setPqcCmsDer(null)
    setClassicalCmsDer(null)
    pqcSigBytesRef.current = null
    classicalSigBytesRef.current = null
    pqcKeyRef.current = { pubHandle: 0, privHandle: 0 }
    classicalKeyRef.current = { pubHandle: 0, privHandle: 0 }
    setUploadedFile(null)
    setFileBytes(null)
    setFileDigestHex('')
    hsm.clearLog()
    hsm.clearKeys()
  }

  // Derived display values (fall back to expected sizes when not live)
  const pqcPubDisplay =
    pqcPubKeyBytes ||
    (pqcAlgo === 'SLH-DSA-SHA2-128S' ? SLHDSA_PUBKEY_BYTES : MLDSA_PUBKEY_BYTES[pqcAlgo])
  const pqcPrivDisplay =
    pqcAlgo === 'SLH-DSA-SHA2-128S' ? SLHDSA_PRIVKEY_BYTES : MLDSA_PRIVKEY_BYTES[pqcAlgo]
  const classicalPubDisplay = classicalPubKeyBytes || CLASSICAL_PUBKEY_BYTES[classicalAlgo]
  const classicalPrivDisplay = CLASSICAL_PRIVKEY_BYTES[classicalAlgo]
  const pqcExpectedSig =
    pqcAlgo === 'SLH-DSA-SHA2-128S' ? SLHDSA_SIG_BYTES : MLDSA_SIG_BYTES[pqcAlgo]
  const classicalExpectedSig = CLASSICAL_SIG_BYTES[classicalAlgo]

  const displayPqcSig = pqcSigSize || pqcExpectedSig
  const displayClassicalSig = classicalSigSize || classicalExpectedSig

  // Content string being signed (computed inline for display)
  const contentToSign = useMemo(() => buildManifestString(fileBytes), [fileBytes])

  // PKCS#11 mechanism name for display
  const classicalMechName = classicalAlgo.startsWith('RSA')
    ? hashAlgo === 'SHA-256'
      ? 'CKM_SHA256_RSA_PKCS'
      : hashAlgo === 'SHA-384'
        ? 'CKM_SHA384_RSA_PKCS'
        : 'CKM_SHA512_RSA_PKCS'
    : hashAlgo === 'SHA-256'
      ? 'CKM_ECDSA_SHA256'
      : hashAlgo === 'SHA-384'
        ? 'CKM_ECDSA_SHA384'
        : 'CKM_ECDSA_SHA512'

  const executeCurrentStep = useCallback(async (): Promise<void> => {
    if (!isLive && wizardStep > 0) {
      setWizardOutput(
        'Live HSM is disabled — enable the toggle above to execute live PKCS#11 operations.'
      )
      return
    }
    setIsWizardExecuting(true)
    setWizardError(null)
    try {
      switch (wizardStep) {
        case 0:
          setWizardOutput(
            `Configured: ${pqcAlgo} vs ${classicalAlgo} / hash: ${hashAlgo}\n` +
              `Firmware: ${uploadedFile?.name ?? 'Mock UEFI manifest (AMI APTIO V)'}\n` +
              `Signing mode: Pure (RFC 9882 §3.1 / RFC 9814 §1)`
          )
          break
        case 1:
          await handleGenerateBothKeys()
          setWizardOutput(
            `C_GenerateKeyPair × 2 via PKCS#11 v3.2:\n` +
              `  ${classicalAlgo}: pubkey ${CLASSICAL_PUBKEY_BYTES[classicalAlgo]} B | privkey ${CLASSICAL_PRIVKEY_BYTES[classicalAlgo]} B (FIPS 186-5)\n` +
              `  ${pqcAlgo}: pubkey ${pqcAlgo === 'SLH-DSA-SHA2-128S' ? SLHDSA_PUBKEY_BYTES : MLDSA_PUBKEY_BYTES[pqcAlgo]} B (${pqcAlgo.startsWith('ML-DSA') ? 'FIPS 204' : 'FIPS 205'})`
          )
          break
        case 2:
          await handleSignBoth()
          setWizardOutput(
            `Classical: ${classicalAlgo} ${classicalMechName} → ${CLASSICAL_SIG_BYTES[classicalAlgo]} B + CMS .p7s\n` +
              `PQC: ${pqcAlgo} C_SignMessage (pure, ${pqcAlgo.startsWith('ML-DSA') ? 'RFC 9882 §3.1' : 'RFC 9814 §1'}) → ${pqcAlgo === 'SLH-DSA-SHA2-128S' ? SLHDSA_SIG_BYTES : MLDSA_SIG_BYTES[pqcAlgo]} B + CMS .p7s`
          )
          break
        case 3: {
          const verification = await handleVerifyBoth()
          setWizardOutput(
            verification
              ? `Classical: ${verification.classical ? 'verified' : 'rejected'}\nPQC: ${verification.pqc ? 'verified' : 'rejected'}`
              : null
          )
          break
        }
      }
    } catch (err) {
      setIsSimulationMode(true)
      setWizardError(translateCryptoError(err instanceof Error ? err.message : String(err)))
    } finally {
      setIsWizardExecuting(false)
    }
  }, [
    wizardStep,
    isLive,
    pqcAlgo,
    classicalAlgo,
    hashAlgo,
    uploadedFile,
    handleGenerateBothKeys,
    handleSignBoth,
    handleVerifyBoth,
    classicalMechName,
  ])

  // isStepComplete: derived from actual crypto state so it persists across Back/Next
  const isCurrentStepComplete =
    wizardStep === 0
      ? true
      : wizardStep === 1
        ? keysGenerated
        : wizardStep === 2
          ? signaturesReady
          : pqcVerified === true && classicalVerified === true

  // ---------------------------------------------------------------------------
  // Wizard steps (defined inside component so customControls capture state)
  // ---------------------------------------------------------------------------

  const wizardSteps: Step[] = [
    {
      id: 'upload-configure',
      title: 'Upload & Configure',
      description:
        'Select algorithms, upload a firmware binary (or use the mock UEFI manifest), and review the pure-mode signing configuration.',
      code: `// Pure mode per RFC 9882 §3.1 / RFC 9814 §1\n// No caller pre-hashing — algorithm handles internally`,
      language: 'javascript',
      actionLabel: 'Confirm Configuration',
      customControls: (
        <div className="space-y-5">
          {/* Standard refs */}
          <div className="flex flex-wrap gap-1.5">
            <LibRef id="FIPS 204" label="FIPS 204" />
            <LibRef id="FIPS 205" label="FIPS 205" />
            <LibRef id="FIPS 186-5" label="FIPS 186-5" />
            <LibRef id="FIPS-180-4" label="FIPS 180-4" />
            <LibRef id="UEFI-SPEC-2.10-SecureBoot" label="UEFI 2.11" />
          </div>

          {/* Explanation */}
          <div className="bg-primary/5 rounded-lg p-3 border border-primary/20 text-xs space-y-1">
            <p className="font-semibold text-foreground">Why firmware signing matters</p>
            <ul className="text-muted-foreground space-y-0.5 list-disc list-inside">
              <li>
                UEFI Secure Boot verifies every firmware image against signed db certificates at
                boot
              </li>
              <li>
                TPM PCR measurements attest firmware integrity — signatures must survive quantum
                attacks
              </li>
              <li>
                Supply chain compromise via forged signatures is a critical threat — PQC eliminates
                Shor&apos;s algorithm risk
              </li>
            </ul>
          </div>

          {/* Pure mode callout */}
          <div className="bg-muted/60 rounded-lg p-3 border border-border text-xs space-y-2">
            <div className="flex items-center gap-2">
              <Info size={13} className="text-primary shrink-0" aria-hidden="true" />
              <span className="font-semibold text-foreground">
                Signing mode: Pure &nbsp;
                <span className="font-normal text-muted-foreground">
                  [Standard per <span className="font-mono">RFC 9882 §3.1</span> &amp;{' '}
                  <span className="font-mono">RFC 9814 §1</span>]
                </span>
              </span>
            </div>
            <p className="text-muted-foreground pl-5">
              ML-DSA uses SHAKE-256 and SHAKE-128 internally (
              <span className="font-mono">FIPS 204 §3.7</span>); SLH-DSA-SHA2-128S uses SHA-256
              internally (the &quot;SHA2&quot; in the name; SHA-512 appears only in the 192- and
              256-bit SHA2 sets, <span className="font-mono">FIPS 205 §11.2.2</span>). Both are
              called in pure mode: the signer is handed the message directly, with no separate
              pre-hash step. HashML-DSA (pre-hash) is not specified for CMS (
              <span className="font-mono">RFC 9882 §3.1</span>) and must not be used in X.509
              certificates (<span className="font-mono">RFC 9881 §8.3</span>). Your hash selection
              applies to: firmware digest display + classical signature mechanism (e.g.
              CKM_SHA256_RSA_PKCS).
            </p>
            <div className="pl-5 space-y-1 border-t border-border/50 pt-2">
              <p className="font-semibold text-foreground">
                Why HashML-DSA is not used in CMS (RFC 9882 §3.1)
              </p>
              <blockquote className="border-l-2 border-border pl-2 italic text-muted-foreground">
                &ldquo;&hellip; in most situations, CMS signatures are computed over a set of signed
                attributes that contain a hash of the content, rather than being computed over the
                message content itself. Since signed attributes are typically small, use of pre-hash
                modes in the CMS wouldn&apos;t significantly reduce the size of the data to be
                signed, and hence offers no benefit.&rdquo;
              </blockquote>
              <ul className="text-muted-foreground space-y-0.5 list-disc list-inside">
                <li>
                  <strong className="text-foreground">What ML-DSA is given</strong> (
                  <span className="font-mono">RFC 9882 §3.2</span>
                  ): with signedAttrs, the complete DER encoding of the signed attributes, which
                  must include a content-type attribute and a message-digest attribute (the hash of
                  the content). Without signedAttrs, the content itself. Signed attributes are the
                  preferred form, and an HSM then receives only that small attribute set (
                  <span className="font-mono">§5</span>).
                </li>
                <li>
                  <strong className="text-foreground">This demo</strong> builds SignedData without
                  signedAttrs and signs the short manifest text directly, so it shows the pure-mode
                  signing call but not the signed-attributes step. With no signed attributes the
                  SignerInfo digestAlgorithm carries no weight, and the PQC envelope names the value
                  the RFCs prescribe: SHA-512 for ML-DSA (
                  <span className="font-mono">RFC 9882 §3.3</span>, MUST) and the tree hash,
                  SHA-256, for SLH-DSA-SHA2-128S (<span className="font-mono">RFC 9814 §4</span>,
                  SHOULD), whatever hash you picked for the classical signature.
                </li>
                <li>
                  <strong className="text-foreground">X.509 is a separate rule.</strong>{' '}
                  <span className="font-mono">RFC 9881 §8.3</span> bars HashML-DSA from certificates
                  mainly for interoperability: a verifier would have to be told whether to run
                  ML-DSA.Verify or HashML-DSA.Verify.
                </li>
              </ul>
            </div>
          </div>

          {/* File upload zone */}
          <div
            role="button"
            tabIndex={0}
            aria-label="Drop firmware binary or click to browse"
            className={`rounded-lg border-2 border-dashed p-5 flex flex-col items-center gap-3 cursor-pointer transition-colors
              ${isDragOver ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50 hover:bg-muted/30'}`}
            onDragOver={(e) => {
              e.preventDefault()
              setIsDragOver(true)
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                fileInputRef.current?.click()
              }
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) handleFileSelect(file)
              }}
            />
            {uploadedFile ? (
              <div className="text-center space-y-1">
                <div className="flex items-center gap-2 justify-center text-status-success">
                  <CheckCircle size={16} />
                  <span className="text-sm font-medium">{uploadedFile.name}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {(uploadedFile.size / 1024).toFixed(1)} KiB
                </p>
                {fileDigestHex && (
                  <ValueCard
                    label="SHA-256"
                    value={fileDigestHex}
                    onCopy={(v) => void navigator.clipboard?.writeText(v)}
                  />
                )}
              </div>
            ) : (
              <>
                <Upload size={24} className="text-muted-foreground" aria-hidden="true" />
                <div className="text-center">
                  <p className="text-sm text-foreground font-medium">Drop firmware binary here</p>
                  <p className="text-xs text-muted-foreground">
                    or click to browse — any file format
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Mock manifest fallback */}
          <details className="group">
            <summary className="text-xs text-muted-foreground cursor-pointer hover:text-foreground select-none">
              {uploadedFile
                ? '▸ Mock UEFI manifest (not used)'
                : '▸ Using mock UEFI firmware manifest (no file uploaded)'}
            </summary>
            <div className="mt-2 bg-muted/50 rounded-lg p-4 border border-border">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs mb-3">
                <div>
                  <span className="text-muted-foreground">Firmware: </span>
                  <span className="font-mono">{MOCK_MANIFEST.firmwareName}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Version: </span>
                  <span className="font-mono">{MOCK_MANIFEST.version}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Vendor: </span>
                  <span>{MOCK_MANIFEST.vendor}</span>
                </div>
                <div>
                  <span className="text-muted-foreground">Platform: </span>
                  <span>{MOCK_MANIFEST.platform}</span>
                </div>
              </div>
              <div className="border-t border-border pt-3">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle size={13} className="text-status-error" aria-hidden="true" />
                  <span className="text-xs font-bold text-status-error">
                    Current signing: RSA-2048 (quantum-vulnerable)
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs mt-2">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-1 text-muted-foreground font-medium">
                          Component
                        </th>
                        <th className="text-right py-1 text-muted-foreground font-medium">Size</th>
                        <th className="text-right py-1 text-muted-foreground font-medium">Hash</th>
                      </tr>
                    </thead>
                    <tbody>
                      {MOCK_MANIFEST.components.map((c) => (
                        <tr key={c.name} className="border-b border-border/50">
                          <td className="py-1 text-foreground">{c.name}</td>
                          <td className="py-1 text-right font-mono text-muted-foreground">
                            {c.size}
                          </td>
                          <td className="py-1 text-right font-mono text-muted-foreground truncate max-w-[100px]">
                            {c.hash}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </details>

          {/* Algorithm selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label
                htmlFor="firmware-pqc-algo"
                className="block text-xs font-medium text-muted-foreground"
              >
                PQC Algorithm
              </label>
              <FilterDropdown
                items={PQC_ALGO_OPTIONS}
                selectedId={pqcAlgo}
                onSelect={(id) => setPqcAlgo(id as PqcAlgo)}
                label={pqcAlgo}
                triggerId="firmware-pqc-algo"
                ariaLabel="PQC Algorithm"
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="firmware-classical-algo"
                className="block text-xs font-medium text-muted-foreground"
              >
                Classical Algorithm
              </label>
              <FilterDropdown
                items={CLASSICAL_ALGO_OPTIONS}
                selectedId={classicalAlgo}
                onSelect={(id) => setClassicalAlgo(id as ClassicalAlgo)}
                label={classicalAlgo}
                triggerId="firmware-classical-algo"
                ariaLabel="Classical Algorithm"
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="firmware-hash-algo"
                className="block text-xs font-medium text-muted-foreground"
              >
                Hash Algorithm
              </label>
              <FilterDropdown
                items={HASH_ALGO_OPTIONS}
                selectedId={hashAlgo}
                onSelect={(id) => setHashAlgo(id as HashAlgo)}
                label={hashAlgo}
                triggerId="firmware-hash-algo"
                ariaLabel="Hash Algorithm"
              />
            </div>
          </div>

          {/* Algorithm selection guidance */}
          <div className="bg-muted/40 rounded-lg p-3 border border-border text-xs space-y-1">
            <p className="font-semibold text-foreground">Choosing an algorithm</p>
            <ul className="text-muted-foreground space-y-0.5 list-disc list-inside">
              <li>
                <span className="font-mono font-semibold text-foreground">ML-DSA-44</span> — NIST
                Level 2 · smallest ML-DSA keys/sigs · non-critical firmware where size matters
              </li>
              <li>
                <span className="font-mono font-semibold text-foreground">ML-DSA-65</span> — NIST
                Level 3 · balanced · recommended general-purpose firmware signing
              </li>
              <li>
                <span className="font-mono font-semibold text-foreground">ML-DSA-87</span> — NIST
                Level 5 · required by CNSA 2.0 for NSS; approved for firmware signing alongside the
                preferred single-tree LMS/XMSS (SP 800-208; multi-tree HSS and XMSS^MT are not
                allowed for NSS)
              </li>
              <li>
                <span className="font-mono font-semibold text-foreground">SLH-DSA-SHA2-128S</span> —
                NIST Level 1 · smallest pubkey (32 B) but very large signature (7,856 B) · This
                module's advice: use it only for root-of-trust and infrequent signing (e.g. UEFI
                PK/KEK), not per-image signing. Not part of CNSA and not approved for any use in NSS
                (NSA CNSA 2.0 FAQ v2.2, p. 11)
              </li>
            </ul>
          </div>

          <p className="text-xs text-muted-foreground">
            <span className="text-status-warning font-medium">Note:</span> Hash applies to classical
            signing mechanism ({classicalMechName}) and digest display. PQC algorithms ({pqcAlgo})
            use {pqcAlgo === 'SLH-DSA-SHA2-128S' ? 'SHA-256' : 'SHAKE-256 and SHAKE-128'} internally
            — pure mode per RFC 9882/9814.
          </p>
        </div>
      ),
    },
    {
      id: 'generate-keys',
      title: 'Generate Keys',
      description: `Generate both a ${classicalAlgo} keypair and a ${pqcAlgo} keypair via C_GenerateKeyPair (PKCS#11 v3.2). Key sizes are exact per FIPS 186-5 / FIPS 204 / FIPS 205.`,
      code: `// C_GenerateKeyPair × 2\n// Classical: ${classicalAlgo} (FIPS 186-5)\n// PQC: ${pqcAlgo} (${pqcAlgo.startsWith('ML-DSA') ? 'FIPS 204' : 'FIPS 205'})`,
      language: 'javascript',
      actionLabel: 'Generate Both Keys',
      customControls: (
        <div className="space-y-5">
          {/* Standard refs */}
          <div className="flex flex-wrap gap-1.5">
            <LibRef id="FIPS 204" label="FIPS 204" />
            <LibRef id="FIPS 205" label="FIPS 205" />
            <LibRef id="FIPS 186-5" label="FIPS 186-5" />
            <LibRef id="PKCS11-V32-OS-OASIS" label="PKCS#11 v3.2" />
          </div>

          {isLive && (
            <div className="flex items-center gap-3">
              <Button
                onClick={handleGenerateBothKeys}
                disabled={isProcessing}
                variant="outline"
                className="text-sm"
              >
                {isProcessing ? (
                  <>
                    <Key size={14} className="animate-pulse mr-1.5" />
                    Generating…
                  </>
                ) : (
                  <>
                    <Key size={14} className="mr-1.5" />
                    Generate Both Keys
                  </>
                )}
              </Button>
              {keysGenerated && (
                <span className="text-[11px] text-status-success font-semibold">
                  ✓ {classicalAlgo} + {pqcAlgo} keys generated via C_GenerateKeyPair
                </span>
              )}
            </div>
          )}

          {/* Side-by-side key comparison */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Classical */}
            <div className="bg-status-error/5 rounded-lg p-4 border border-status-error/20">
              <div className="text-xs font-bold text-status-error mb-3">
                Classical — {classicalAlgo}
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Algorithm:</span>
                  <span className="font-mono text-status-error">{classicalAlgo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Public key:</span>
                  <span className="font-mono">{classicalPubDisplay.toLocaleString()} B</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Private key:</span>
                  <span className="font-mono">{classicalPrivDisplay.toLocaleString()} B</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Quantum-safe:</span>
                  <span className="text-status-error font-bold">No</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Standard:</span>
                  <span className="font-mono">FIPS 186-5</span>
                </div>
              </div>
            </div>

            {/* PQC */}
            <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
              <div className="text-xs font-bold text-primary mb-3">PQC — {pqcAlgo}</div>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Algorithm:</span>
                  <span className="font-mono text-primary">{pqcAlgo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Public key:</span>
                  <span className="font-mono text-primary">{pqcPubDisplay.toLocaleString()} B</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Private key:</span>
                  <span className="font-mono text-primary">
                    {pqcPrivDisplay.toLocaleString()} B
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Quantum-safe:</span>
                  <span className="text-status-success font-bold">Yes</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">NIST level:</span>
                  <span className="font-mono text-primary">
                    {pqcAlgo === 'SLH-DSA-SHA2-128S' ? 'NIST Level 1' : MLDSA_NIST_LEVEL[pqcAlgo]}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Standard:</span>
                  <span className="font-mono">
                    {pqcAlgo.startsWith('ML-DSA') ? 'FIPS 204' : 'FIPS 205'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Key size callout */}
          <div className="bg-muted/40 rounded-lg p-3 border border-border text-xs">
            <p className="font-semibold text-foreground mb-1">
              Key size impact on UEFI Secure Boot db
            </p>
            <p className="text-muted-foreground">
              Each UEFI db entry stores an EFI_CERT_X509 containing the full public key.
              {pqcAlgo === 'SLH-DSA-SHA2-128S'
                ? ` SLH-DSA-SHA2-128S has the smallest PQC public key (${SLHDSA_PUBKEY_BYTES} B) but the largest signature (${SLHDSA_SIG_BYTES.toLocaleString()} B).`
                : ` As a certificate carries it (SubjectPublicKeyInfo), the ML-DSA-65 public key is ${(MLDSA65_SPKI_BYTES / RSA2048_SPKI_BYTES).toFixed(1)}× larger than RSA-2048 (${MLDSA65_SPKI_BYTES.toLocaleString()} B vs ${RSA2048_SPKI_BYTES} B). ${KEY_RATIO_NOTE}`}{' '}
              Secure Boot variable storage is platform-specific; firmware reports it through
              QueryVariableInfo() (UEFI 2.11 section 8.2.4), so check your platform before planning.
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'sign-firmware',
      title: 'Sign Firmware',
      description: `Sign the firmware manifest with both ${classicalAlgo} (${hashAlgo}) and ${pqcAlgo} (pure mode). Compare signature sizes and download CMS .p7s envelopes.`,
      code: `// C_Sign (classical) + C_SignMessage (PQC pure)\n// CMS SignedData per RFC 5652 / RFC 9882 / RFC 9814`,
      language: 'javascript',
      actionLabel: 'Sign Both',
      customControls: (
        <div className="space-y-5">
          {/* Standard refs */}
          <div className="flex flex-wrap gap-1.5">
            <LibRef id="RFC 9882" label="RFC 9882" />
            <LibRef id="RFC 9814" label="RFC 9814" />
            <LibRef id="RFC 5652" label="RFC 5652" />
            <LibRef id="FIPS 204" label="FIPS 204" />
            <LibRef id="FIPS 205" label="FIPS 205" />
            <LibRef id="FIPS 186-5" label="FIPS 186-5" />
          </div>

          {isLive && (
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <Button
                  onClick={handleSignBoth}
                  disabled={isProcessing || !keysGenerated}
                  variant="outline"
                  className="text-sm"
                >
                  {isProcessing ? (
                    <>
                      <FileCode size={14} className="animate-pulse mr-1.5" />
                      Signing…
                    </>
                  ) : (
                    'Sign Both (Classical + PQC)'
                  )}
                </Button>
                {signaturesReady && (
                  <span className="text-[11px] text-status-success font-semibold">
                    ✓ Both signatures produced + CMS envelopes built
                  </span>
                )}
              </div>
              {logEntries.length > 0 && (
                <WorkshopOperationLog entries={logEntries} className="max-h-32 mt-3" />
              )}
              {signError && (
                <ErrorAlert message={signError} onRetry={() => void handleSignBoth()} />
              )}
            </div>
          )}

          {/* Data-to-sign: content + PKCS#11 mechanism formatting per standard */}
          <div className="bg-muted/40 rounded-lg p-3 border border-border text-xs space-y-2">
            <div className="font-semibold text-foreground flex items-center gap-1.5">
              <Info size={12} className="text-primary shrink-0" aria-hidden="true" />
              Data to sign — PKCS#11 input formatting per standard
            </div>
            <div className="space-y-1">
              <div className="flex gap-2">
                <span className="text-muted-foreground shrink-0 w-20">Content:</span>
                <span className="font-mono text-foreground break-all text-[10px]">
                  {contentToSign.length > 90 ? `${contentToSign.slice(0, 90)}…` : contentToSign}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-border/50">
              {/* Classical formatting */}
              <div className="space-y-0.5">
                <div className="text-[10px] font-semibold text-status-error">{classicalAlgo}</div>
                <div className="text-[10px] text-muted-foreground">
                  Mechanism: <span className="font-mono text-foreground">{classicalMechName}</span>
                </div>
                {classicalAlgo.startsWith('RSA') ? (
                  <div className="text-[10px] text-muted-foreground">
                    Flow: <span className="font-mono">SHA-{hashAlgo.split('-')[1]}(msg)</span> →{' '}
                    <span className="font-mono">DigestInfo</span> → RSA-sign
                    <span className="ml-1 text-[9px]">(PKCS#1 v1.5, RFC 8017 §9.2)</span>
                  </div>
                ) : (
                  <div className="text-[10px] text-muted-foreground">
                    Flow: <span className="font-mono">SHA-{hashAlgo.split('-')[1]}(msg)</span> →
                    ECDSA-sign → <span className="font-mono">DER(r, s)</span>
                    <span className="ml-1 text-[9px]">(ANSI X9.62, FIPS 186-5)</span>
                  </div>
                )}
              </div>
              {/* PQC formatting */}
              <div className="space-y-0.5">
                <div className="text-[10px] font-semibold text-primary">{pqcAlgo}</div>
                <div className="text-[10px] text-muted-foreground">
                  Mechanism: <span className="font-mono text-foreground">C_SignMessage (pure)</span>
                </div>
                <div className="text-[10px] text-muted-foreground">
                  Flow: raw msg →{' '}
                  <span className="font-mono">
                    {pqcAlgo.startsWith('ML-DSA') ? 'SHAKE-256 / SHAKE-128' : 'SHA-256'} internal
                  </span>
                  <span className="ml-1 text-[9px]">
                    (no pre-hash, {pqcAlgo.startsWith('ML-DSA') ? 'RFC 9882 §3.1' : 'RFC 9814 §1'})
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Side-by-side signatures */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Classical */}
            <div className="bg-status-error/5 rounded-lg p-4 border border-status-error/20 space-y-2">
              <div className="text-xs font-bold text-status-error">
                {classicalAlgo} — {hashAlgo}
              </div>
              <div className="text-lg font-bold text-status-error text-center py-1">
                {displayClassicalSig.toLocaleString()} B
              </div>
              {classicalSigHex ? (
                <ValueCard
                  label="Signature"
                  value={classicalSigHex}
                  onCopy={(v) => void navigator.clipboard?.writeText(v)}
                />
              ) : (
                <p className="type-small text-muted-foreground">
                  {isLive ? '— click Sign Both to generate —' : '— waiting for simulation —'}
                </p>
              )}
              <p className="text-[10px] text-muted-foreground">Quantum-vulnerable · FIPS 186-5</p>
            </div>

            {/* PQC */}
            <div className="bg-primary/5 rounded-lg p-4 border border-primary/20 space-y-2">
              <div className="text-xs font-bold text-primary">
                {pqcAlgo} — Pure mode
                <span className="ml-1 text-[9px] font-normal text-muted-foreground">
                  ({pqcAlgo.startsWith('ML-DSA') ? 'RFC 9882 §3.1' : 'RFC 9814 §1'})
                </span>
              </div>
              <div className="text-lg font-bold text-primary text-center py-1">
                {displayPqcSig.toLocaleString()} B
              </div>
              {pqcSigHex ? (
                <ValueCard
                  label="Signature"
                  value={pqcSigHex}
                  onCopy={(v) => void navigator.clipboard?.writeText(v)}
                />
              ) : (
                <p className="type-small text-muted-foreground">
                  {isLive ? '— click Sign Both to generate —' : '— waiting for simulation —'}
                </p>
              )}
              <p className="text-[10px] text-muted-foreground">
                Quantum-safe · {pqcAlgo.startsWith('ML-DSA') ? 'FIPS 204' : 'FIPS 205'}
              </p>
            </div>
          </div>

          {/* Size ratio */}
          <div className="text-center">
            <span className="text-sm font-bold text-status-warning">
              {formatRatio(displayPqcSig, Math.max(displayClassicalSig, 1))}
            </span>
            <span className="text-xs text-muted-foreground ml-1">
              larger PQC signature — {displayPqcSig.toLocaleString()} B vs{' '}
              {displayClassicalSig.toLocaleString()} B
            </span>
          </div>

          {/* CMS SignedData output */}
          {(classicalCmsDer || pqcCmsDer) && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Info size={13} className="text-primary" aria-hidden="true" />
                <p className="text-xs font-semibold text-foreground">
                  CMS SignedData output (RFC 5652) — pure mode, no pre-hash
                </p>
              </div>
              {classicalCmsDer && (
                <div className="bg-muted/40 rounded p-3 border border-border space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-status-error">
                      {classicalAlgo} · {classicalCmsDer.length.toLocaleString()} B DER
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 text-[10px] gap-1 px-2"
                      onClick={() => downloadBlob(classicalCmsDer, 'classical-signed.p7s')}
                    >
                      <Download size={10} /> classical-signed.p7s
                    </Button>
                  </div>
                  <ValueCard
                    label="CMS SignedData"
                    value={classicalCmsDer}
                    onCopy={(v) => void navigator.clipboard?.writeText(v)}
                  />
                </div>
              )}
              {pqcCmsDer && (
                <div className="bg-primary/5 rounded p-3 border border-primary/20 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-primary">
                      {pqcAlgo} · {pqcCmsDer.length.toLocaleString()} B DER
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 text-[10px] gap-1 px-2"
                      onClick={() => downloadBlob(pqcCmsDer, 'pqc-signed.p7s')}
                    >
                      <Download size={10} /> pqc-signed.p7s
                    </Button>
                  </div>
                  <ValueCard
                    label="CMS SignedData"
                    value={pqcCmsDer}
                    onCopy={(v) => void navigator.clipboard?.writeText(v)}
                  />
                </div>
              )}
              <p className="text-[10px] text-muted-foreground">
                ContentInfo → SignedData (RFC 5652) · Pure ML-DSA/SLH-DSA mandated by RFC 9882/9814
                · In production: add X.509 certificate to certificates field
              </p>
            </div>
          )}

          {/* CMS cert placeholder note */}
          <div className="bg-muted/30 rounded p-3 border border-border text-xs space-y-1">
            <div className="flex items-center gap-1.5">
              <Info size={12} className="text-status-warning shrink-0" aria-hidden="true" />
              <span className="font-semibold text-foreground">
                Demo cert: IssuerAndSerialNumber is a placeholder
              </span>
            </div>
            <p className="text-muted-foreground pl-5">
              This demo uses a stub SignerInfo (issuer=&quot;demo&quot;, serial=1) with no
              certificate chain. In production the CMS{' '}
              <span className="font-mono">certificates</span> field carries an X.509 cert binding
              the PQC public key: <span className="font-mono">RFC 9881</span> for ML-DSA (
              <span className="font-mono">id-ML-DSA</span> AlgorithmIdentifier in
              SubjectPublicKeyInfo) or <span className="font-mono">RFC 9909</span> for SLH-DSA. The
              UEFI db stores that cert as an <span className="font-mono">EFI_CERT_X509</span>{' '}
              signature list entry.
            </p>
          </div>

          {/* Explanation */}
          <div className="bg-muted/40 rounded-lg p-3 border border-border text-xs">
            <p className="font-semibold text-foreground mb-1">Signature size impacts</p>
            <p className="text-muted-foreground">
              Secure Boot variable storage is platform-specific; firmware reports it through
              QueryVariableInfo() (UEFI 2.11 section 8.2.4), so check your platform before planning.
              OTA firmware update packages carry the signature in their manifest.
              {pqcAlgo === 'SLH-DSA-SHA2-128S'
                ? ' SLH-DSA-SHA2-128S has very large signatures (7,856 B) — suitable for low-frequency root key signing, not per-image signing.'
                : ' What db holds is the certificate: a minimal self-signed ML-DSA-65 certificate is about 5.5 KB against about 0.8 KB for RSA-2048 (measured with OpenSSL 3.6.3; real certificates are larger).'}
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'verify-compare',
      title: 'Verify & Compare',
      description: `Verify both signatures via C_MessageVerifyInit / C_VerifyMessage / C_MessageVerifyFinal. Review the full migration comparison table and NSA CNSA 2.0 requirements.`,
      code: `// C_MessageVerifyInit + C_VerifyMessage + C_MessageVerifyFinal × 2\n// Pure mode: no pre-hash per RFC 9882/9814`,
      language: 'javascript',
      actionLabel: 'Verify Both Signatures',
      customControls: (
        <div className="space-y-5">
          {/* Standard refs */}
          <div className="flex flex-wrap gap-1.5">
            <LibRef id="RFC 5652" label="RFC 5652" />
            <LibRef id="FIPS 204" label="FIPS 204" />
            <LibRef id="FIPS 205" label="FIPS 205" />
            <LibRef id="NSA CNSA 2.0" label="NSA CNSA 2.0" />
            <LibRef id="RFC 9019" label="RFC 9019 (SUIT)" />
          </div>

          {isLive && (
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={changedManifest}
                  disabled={isProcessing || !signaturesReady}
                  onChange={(event) => {
                    setChangedManifest(event.target.checked)
                    setClassicalVerified(null)
                    setPqcVerified(null)
                    setWizardOutput(null)
                    setSignError('')
                  }}
                />
                Change the received firmware manifest
              </label>
              <Button
                onClick={handleVerifyBoth}
                disabled={isProcessing || !signaturesReady}
                variant="outline"
                className="text-sm"
              >
                {isProcessing ? (
                  <>
                    <CheckCircle size={14} className="animate-pulse mr-1.5" />
                    Verifying…
                  </>
                ) : (
                  'Verify Both Signatures'
                )}
              </Button>
              <RoleButton
                onClick={() => void handleTamperTest()}
                disabled={isProcessing || !signaturesReady}
              >
                {verbLabel('runTamperTest')}
              </RoleButton>
            </div>
          )}

          {/* Verification results */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Classical */}
            <div
              className={`rounded-lg p-4 border-2 space-y-2 ${classicalVerified === null ? 'border-border bg-muted/30' : classicalVerified ? 'border-status-success/40 bg-status-success/5' : 'border-status-error/40 bg-status-error/5'}`}
            >
              <div className="flex items-center gap-2">
                {classicalVerified === null ? (
                  <Key size={16} className="text-muted-foreground" aria-hidden="true" />
                ) : classicalVerified ? (
                  <CheckCircle size={16} className="text-status-success" aria-label="Verified" />
                ) : (
                  <AlertTriangle size={16} className="text-status-error" aria-label="Failed" />
                )}
                <span className="text-xs font-bold text-foreground">{classicalAlgo}</span>
              </div>
              {classicalSigHex && (
                <ValueCard
                  label="Signature"
                  value={classicalSigHex}
                  note={classicalMechName}
                  onCopy={(v) => void navigator.clipboard?.writeText(v)}
                />
              )}
              {classicalVerified !== null && (
                <Verdict
                  word={classicalVerified ? 'Valid' : 'Invalid'}
                  detail="Signature verification"
                />
              )}
              {isLive && (
                <TamperTest changed={tamperChanged} result={tamperResult?.classical ?? null} />
              )}
              <p className="text-[10px] text-muted-foreground">Quantum-vulnerable · FIPS 186-5</p>
            </div>

            {/* PQC */}
            <div
              className={`rounded-lg p-4 border-2 space-y-2 ${pqcVerified === null ? 'border-border bg-muted/30' : pqcVerified ? 'border-status-success/40 bg-status-success/5' : 'border-status-error/40 bg-status-error/5'}`}
            >
              <div className="flex items-center gap-2">
                {pqcVerified === null ? (
                  <Key size={16} className="text-muted-foreground" aria-hidden="true" />
                ) : pqcVerified ? (
                  <CheckCircle size={16} className="text-status-success" aria-label="Verified" />
                ) : (
                  <AlertTriangle size={16} className="text-status-error" aria-label="Failed" />
                )}
                <span className="text-xs font-bold text-foreground">{pqcAlgo}</span>
              </div>
              {pqcSigHex && (
                <ValueCard
                  label="Signature"
                  value={pqcSigHex}
                  note={`pure mode · ${pqcAlgo.startsWith('ML-DSA') ? 'RFC 9882 §3.1' : 'RFC 9814 §1'}`}
                  onCopy={(v) => void navigator.clipboard?.writeText(v)}
                />
              )}
              {pqcVerified !== null && (
                <Verdict word={pqcVerified ? 'Valid' : 'Invalid'} detail="Signature verification" />
              )}
              {isLive && <TamperTest changed={tamperChanged} result={tamperResult?.pqc ?? null} />}
              <p className="text-[10px] text-muted-foreground">
                Quantum-safe · {pqcAlgo.startsWith('ML-DSA') ? 'FIPS 204' : 'FIPS 205'} · Pure mode
              </p>
            </div>
          </div>

          {isLive && (
            <section aria-label="Sample rollback policy" className="glass-panel p-3 space-y-2">
              <h4 className="text-sm font-semibold">Sample rollback policy</h4>
              {fileBytes ? (
                <p className="text-xs text-muted-foreground">
                  The uploaded-file exercise signs a content fingerprint. This sample has no
                  authenticated manifest sequence to compare with a device policy.
                </p>
              ) : (
                <>
                  <p className="text-xs text-muted-foreground">
                    The signed sample has manifest sequence {SAMPLE_MANIFEST_SEQUENCE}. The
                    changed-manifest toggle modifies that sequence. The minimum below represents the
                    fictional device’s stored sequence. This example uses the sequence rule
                    described in{' '}
                    <a
                      href="https://www.rfc-editor.org/rfc/rfc9124.html#section-4.3.1"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary underline"
                    >
                      RFC 9124 §4.3.1
                    </a>
                    . A manifest sequence is independent of the firmware version.
                  </p>
                  <label className="flex flex-wrap items-center gap-2 text-xs">
                    Minimum manifest sequence
                    <input
                      type="number"
                      min={0}
                      value={minimumSequence}
                      onChange={(event) => setMinimumSequence(event.target.value)}
                      className="min-h-[44px] w-24 rounded border border-border bg-background px-2"
                    />
                  </label>
                  <p role="status" aria-label="Sample rollback decision" className="text-xs">
                    {!validSequence
                      ? 'Enter a non-negative whole sequence number.'
                      : classicalVerified === null || pqcVerified === null
                        ? 'Verify both signatures to evaluate the sample.'
                        : !classicalVerified || !pqcVerified
                          ? 'Sample rejected because signature verification failed.'
                          : SAMPLE_MANIFEST_SEQUENCE < minimumSequenceValue
                            ? 'Sample rejected by the rollback policy. Both signatures still verify.'
                            : 'Sample meets the sequence policy and both signatures verify.'}
                  </p>
                </>
              )}
            </section>
          )}

          {/* Full comparison table */}
          <div className="bg-muted/50 rounded-lg p-4 border border-border">
            <div className="flex items-center gap-2 mb-3">
              <Info size={14} className="text-primary" aria-hidden="true" />
              <span className="text-xs font-bold text-foreground">
                Migration Comparison: {classicalAlgo} → {pqcAlgo}
              </span>
            </div>
            <div className="overflow-x-auto">
              <DeltaTable
                caption={`Migration comparison: ${classicalAlgo} to ${pqcAlgo}`}
                rowHeader="Metric"
                columns={[classicalAlgo, pqcAlgo]}
                rows={[
                  {
                    id: 'm0',
                    label: 'Public key (raw key material; RSA = modulus only)',
                    cells: [
                      `${classicalPubDisplay.toLocaleString()} B`,
                      `${pqcPubDisplay.toLocaleString()} B`,
                    ],
                    delta: formatRatio(pqcPubDisplay, classicalPubDisplay),
                  },
                  {
                    id: 'm1',
                    label:
                      'Private key (as stored: RSA PKCS#1 DER with CRT values; ECDSA and post-quantum raw)',
                    cells: [
                      `${classicalPrivDisplay.toLocaleString()} B`,
                      `${pqcPrivDisplay.toLocaleString()} B`,
                    ],
                    delta: formatRatio(pqcPrivDisplay, classicalPrivDisplay),
                  },
                  {
                    id: 'm2',
                    label: 'Signature',
                    cells: [
                      `${displayClassicalSig.toLocaleString()} B`,
                      `${displayPqcSig.toLocaleString()} B`,
                    ],
                    delta: formatRatio(displayPqcSig, Math.max(displayClassicalSig, 1)),
                  },
                  {
                    id: 'm3',
                    label: 'Hash (digest)',
                    cells: [
                      hashAlgo,
                      pqcAlgo.startsWith('ML-DSA')
                        ? 'SHAKE-256 and SHAKE-128 (internal, FIPS 204 §3.7)'
                        : 'SHA-256 (internal)',
                    ],
                  },
                  {
                    id: 'm4',
                    label: 'Signing mode',
                    cells: [`Hash+Sign (${hashAlgo})`, 'Pure (RFC 9882/9814)'],
                    delta: '✓',
                  },
                  {
                    id: 'm5',
                    label: 'Quantum-safe',
                    cells: ['No', 'Yes'],
                    delta: '✓',
                  },
                  {
                    id: 'm6',
                    label: 'Classical key estimate / PQC category',
                    cells: [
                      `~${CLASSICAL_KEY_STRENGTH_BITS[classicalAlgo]}-bit key estimate`,
                      pqcAlgo === 'SLH-DSA-SHA2-128S' ? 'NIST Level 1' : MLDSA_NIST_LEVEL[pqcAlgo],
                    ],
                    delta: 'Different measures',
                  },
                  {
                    id: 'm7',
                    label: 'Standard',
                    cells: ['FIPS 186-5', pqcAlgo.startsWith('ML-DSA') ? 'FIPS 204' : 'FIPS 205'],
                  },
                  {
                    id: 'm8',
                    label: 'CMS spec',
                    cells: ['RFC 5652', pqcAlgo.startsWith('ML-DSA') ? 'RFC 9882' : 'RFC 9814'],
                  },
                ]}
              />
              <p className="mt-2 text-xs text-muted-foreground">
                Classical key estimates follow{' '}
                <a
                  className="text-primary underline"
                  href="https://doi.org/10.6028/NIST.SP.800-57pt1r5"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  NIST SP 800-57 Part 1 Rev. 5, Table 2
                </a>
                . The complete signature scheme also depends on the selected hash and
                implementation. PQC categories are a different comparison measure, not bit-for-bit
                equivalents to these classical estimates.
              </p>
            </div>
          </div>

          {/* NSA CNSA 2.0 callout */}
          <div className="bg-muted/40 rounded-lg p-3 border border-border text-xs flex gap-2">
            <Info size={13} className="text-primary shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-muted-foreground">
              <strong className="text-foreground">NSA CNSA 2.0</strong> prefers single-tree LMS/XMSS
              (SP 800-208, stateful hash-based signatures; multi-tree HSS and XMSS^MT are not
              allowed for NSS) to start software/firmware signing now, with CNSA 2.0 algorithms
              mandated for national security systems by 31 December 2031 unless otherwise noted (NSA
              CNSA 2.0 FAQ, version 2.2). Validated ML-DSA-87 is also approved for software/firmware
              signing and may suit cases that need many signatures or distributed signing.{' '}
              <a
                href="/library?ref=NSA CNSA 2.0"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                → View requirements
              </a>{' '}
              · RFC 9019 (SUIT) defines a firmware update architecture for IoT devices and provides
              the motivation for a manifest format; the manifest format itself is in the separate
              draft-ietf-suit-manifest. SUIT manifests are COSE-signed (CBOR), a distinct format
              from the CMS (RFC 5652) SignedData this demo generates.
            </p>
          </div>

          {/* Migration impact */}
          <div className="bg-muted/40 rounded-lg p-3 border border-border text-xs">
            <p className="font-semibold text-foreground mb-1">Migration pipeline impact</p>
            <ul className="text-muted-foreground space-y-0.5 list-disc list-inside">
              <li>UEFI db entries must store larger X.509 certificates with PQC public keys</li>
              <li>OTA update packages will carry larger .p7s signature envelopes</li>
              <li>Legacy firmware images need re-signing with new PQC keys</li>
              <li>
                HSM provisioning tooling must support CKM_ML_DSA_KEY_PAIR_GEN and
                CKM_SLH_DSA_KEY_PAIR_GEN
              </li>
            </ul>
          </div>

          {/* UEFI Secure Boot db enrollment */}
          <div className="bg-muted/30 rounded-lg p-3 border border-border text-xs space-y-2">
            <p className="font-semibold text-foreground">UEFI Secure Boot db enrollment</p>

            <div className="bg-status-warning/10 rounded-lg p-2 border border-status-warning/30 text-muted-foreground">
              Lab recipe only. <LibRef id="UEFI-SPEC-2.10-SecureBoot" label="UEFI 2.11" /> never
              mentions ML-DSA or SLH-DSA; its required signature algorithms are SHA-256 and RSA
              (section 2.6.5), and the UEFI Forum’s April 2026 white paper describes post-quantum
              changes as proposed, not yet approved. A certificate with a PQC key can be written to
              db, but nothing here shows a firmware verifier will accept it. Ask your firmware
              vendor before enrolling.
            </div>

            {/* Step A: cert chain import */}
            <div className="space-y-1">
              <p className="font-medium text-foreground">
                Step A — Import PQC public key into an X.509 certificate (RFC 9881 / RFC 9909)
              </p>
              <p className="text-muted-foreground">
                Export the PQC public key from the HSM and wrap it in an X.509 certificate whose
                SubjectPublicKeyInfo carries the ML-DSA or SLH-DSA AlgorithmIdentifier. For
                production use a CA-issued cert; for lab/staging a self-signed cert suffices:
              </p>
              <ol className="text-muted-foreground list-decimal list-inside space-y-1 mt-1">
                <li>
                  Extract public key DER from HSM:{' '}
                  <span className="font-mono">
                    C_GetAttributeValue(hSession, pubHandle, CKA_VALUE) → pubkey.der
                  </span>
                </li>
                <li>
                  Generate a self-signed X.509 cert (OpenSSL ≥ 3.5, which added native ML-DSA
                  support):{' '}
                  <span className="font-mono">
                    openssl req -new -x509 -key privkey.pem -out cert.pem \<br />
                    &nbsp;&nbsp;-subj &quot;/CN=PQC-SecureBoot-2026/O=Org&quot; \<br />
                    &nbsp;&nbsp;-days 3650 -sha256
                  </span>
                  <br />
                  <span className="text-[10px]">
                    (ML-DSA AlgorithmIdentifier:{' '}
                    <span className="font-mono">
                      {pqcAlgo === 'SLH-DSA-SHA2-128S'
                        ? '2.16.840.1.101.3.4.3.20'
                        : OID_ML_DSA[pqcAlgo]}
                    </span>{' '}
                    per RFC 9881/9909)
                  </span>
                </li>
                <li>
                  Verify the cert contains the PQC public key:{' '}
                  <span className="font-mono">openssl x509 -in cert.pem -text -noout</span>
                </li>
              </ol>
            </div>

            {/* Step B: UEFI NVRAM enrollment */}
            <div className="space-y-1 border-t border-border/50 pt-2">
              <p className="font-medium text-foreground">
                Step B — Illustrative certificate-to-authenticated-update workflow
              </p>
              <p className="text-muted-foreground">
                The certificate, EFI signature list and authenticated update are different file
                types. The following efitools example prepares and applies an append update with
                matching attributes. It is not executed by the Hub and does not establish PQC
                support in a firmware or tool build.
              </p>
              <ol className="text-muted-foreground list-decimal list-inside space-y-0.5">
                <li>
                  Convert the certificate to an EFI signature list:{' '}
                  <span className="font-mono">cert-to-efi-sig-list cert.pem db.esl</span>
                </li>
                <li>
                  Sign an append update with the KEK:{' '}
                  <span className="font-mono">
                    sign-efi-sig-list -a -k kek.key -c kek.crt db db.esl db.auth
                  </span>
                </li>
                <li>
                  Write <span className="font-mono">db</span> variable:{' '}
                  <span className="font-mono">efi-updatevar -a -f db.auth db</span>
                </li>
                <li>
                  Match the variable name and append attributes when signing and applying the
                  update; changing attributes after signing invalidates that binding.
                </li>
                <li>
                  In a supported sample firmware lab, preserve required existing entries while
                  evaluating the migration. Firmware acceptance, algorithm support and all boot
                  paths need separate compatibility checks.
                </li>
              </ol>
            </div>
          </div>
        </div>
      ),
    },
  ]

  return (
    <div className="flex flex-col h-full relative">
      {/* Header */}
      <div className="mb-4 space-y-1">
        <h2 className="text-lg font-bold text-foreground">Firmware Signing Migrator</h2>
        <p className="text-sm text-muted-foreground">
          Sign firmware with both a classical algorithm and a post-quantum algorithm side-by-side.
          Compare keys, signatures, and CMS output. All PKCS#11 operations execute in SoftHSM3 WASM.
        </p>
      </div>

      {/* LiveHSMToggle — per hsm-ui-layout-pattern.md §2.1 */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-border bg-muted/10 mb-6 rounded-t-xl">
        <LiveHSMToggle hsm={hsm} operations={LIVE_OPERATIONS} />

        {hsm.isReady && (
          <WasmModeIndicator
            isLive={!isSimulationMode}
            simulationReason={
              isSimulationMode ? 'Firmware signing fell back to mock mode.' : undefined
            }
            className="mb-4"
          />
        )}
        <Button
          onClick={handleReset}
          variant="ghost"
          className="flex items-center gap-1.5 text-xs text-muted-foreground"
        >
          <RotateCcw size={13} />
          Reset
        </Button>
      </div>

      {/* StepWizard — per hsm-ui-layout-pattern.md §2.2 */}
      <StepWizard
        onComplete={handleReset}
        completeLabel={verbLabel('startOver')}
        steps={wizardSteps}
        currentStepIndex={wizardStep}
        onNext={handleWizardNext}
        onBack={handleWizardBack}
        onExecute={executeCurrentStep}
        isExecuting={isWizardExecuting}
        output={wizardOutput}
        error={wizardError || signError || null}
        isStepComplete={isCurrentStepComplete}
      />

      {/* Educational note */}
      <div className="bg-muted/50 rounded-lg p-4 border border-border mt-4">
        <p className="text-xs text-muted-foreground">
          <strong>Educational sandbox note:</strong>{' '}
          {isLive
            ? 'All cryptographic operations execute in SoftHSM3 WASM (PKCS#11 v3.2) in your browser. Key and signature sizes match FIPS 204/205 exactly, and CMS SignedData uses pure mode per RFC 9882/9814.'
            : 'Simulation mode active. Algorithm selection, comparison table, and CMS structure are always shown.'}{' '}
          Browser WASM is an educational sandbox, not a FIPS 140-3 / CMVP-validated production HSM.
          Passing this exercise does not verify a deployed UEFI firmware verifier or production
          signing pipeline — validate HSM firmware, certificate chains, and target boot-verifier
          acceptance in your own hardware environment.
        </p>
      </div>

      <p className="text-xs text-muted-foreground px-1">
        <span className="font-medium text-foreground">KAT note:</span> These checks do not follow
        the algorithm selected above; they run fixed parameter sets. Rows tagged &ldquo;NIST ACVP
        sample&rdquo; compare the engine with an answer NIST published: ML-DSA-87 verification of a
        NIST reference signature; for both ML-DSA-87 and ML-DSA-65 (the default above) one NIST
        sigVer case that must verify and one that must be rejected (FIPS 204); verification of a
        NIST-generated SLH-DSA-SHA2-128s signature (FIPS 205); and SHA-256 and SHA-512 digests (FIPS
        180-4). The other ML-DSA and SLH-DSA parameter sets are covered on the SLH-DSA page and in
        the Validation Workbench. The row tagged &ldquo;Functional&rdquo; (sign + verify round trip)
        generates a fresh key and only checks that the engine accepts its own signature, so it has
        no NIST expected value.
      </p>
      <KatValidationPanel
        specs={SECBOOT_KAT_SPECS}
        label="Secure Boot PQC Known Answer Tests"
        authorityNote="UEFI 2.11 · TPM 2.0 · FIPS 204 · FIPS 205 · FIPS 180-4"
      />

      {/* PKCS#11 Call Log & Key Inspector — per hsm-ui-layout-pattern.md §2.3-2.4 */}
      {hsm.isReady && (
        <div className="space-y-4 mt-4">
          <Pkcs11LogPanel
            log={hsm.log}
            onClear={hsm.clearLog}
            title="PKCS#11 Call Log"
            defaultOpen={true}
            filterFns={LIVE_OPERATIONS}
          />
          {hsm.keys.length > 0 && (
            <HsmKeyInspector
              keys={hsm.keys}
              moduleRef={hsm.moduleRef}
              hSessionRef={hsm.hSessionRef}
              onRemoveKey={(key: HsmKey) => hsm.removeKey(key.handle)}
              title="Generated Keys — PKCS#11 Objects"
            />
          )}
        </div>
      )}
    </div>
  )
}
