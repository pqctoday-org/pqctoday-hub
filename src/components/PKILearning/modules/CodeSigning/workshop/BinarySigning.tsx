// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useCallback, useRef, useEffect } from 'react'
import { Key, PenLine, CheckCircle, Loader2, Copy, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CODE_SIGNING_ALGORITHMS } from '../constants'
import { useHSM, type HsmKey } from '@/hooks/useHSM'
import { LiveHSMToggle } from '@/components/shared/LiveHSMToggle'
import { Pkcs11LogPanel } from '@/components/shared/Pkcs11LogPanel'
import { KatValidationPanel } from '@/components/shared/KatValidationPanel'
import type { KatTestSpec } from '@/utils/katRunner'
import { HsmKeyInspector } from '@/components/shared/HsmKeyInspector'
import {
  hsm_generateMLDSAKeyPair,
  hsm_extractKeyValue,
  hsm_digest,
  hsm_sign,
  hsm_verify,
  CKM_SHA256,
} from '@/wasm/softhsm'
import type { SoftHSMModule } from '@pqctoday/softhsm-wasm'
import { formatSessionTime } from '@/lib/format'
import { RoleButton, WorkshopSchematicView } from '@/components/grammar'

const CODE_SIGNING_KAT_SPECS: KatTestSpec[] = [
  {
    id: 'cs-binary-sigver',
    useCase: 'ML-DSA-65 reference signature verification (artifact-signing primitive)',
    standard: 'FIPS 204 ML-DSA-65 · NIST reference sample',
    referenceUrl:
      'https://github.com/usnistgov/ACVP-Server/tree/master/gen-val/json-files/ML-DSA-sigGen-FIPS204',
    kind: { type: 'mldsa-sigver', variant: 65 },
  },
  {
    id: 'cs-pkg-sigver',
    useCase: 'ML-DSA-87 reference signature verification (package-signing primitive)',
    standard: 'FIPS 204 ML-DSA-87 · CNSA 2.0 parameter set · NIST reference sample',
    referenceUrl:
      'https://github.com/usnistgov/ACVP-Server/tree/master/gen-val/json-files/ML-DSA-sigGen-FIPS204',
    kind: { type: 'mldsa-sigver', variant: 87 },
  },
  {
    id: 'cs-sigstore-sigver',
    useCase: 'ML-DSA-65 reference signature verification (signing primitive, not Sigstore)',
    standard: 'FIPS 204 ML-DSA-65 · NIST reference sample',
    referenceUrl:
      'https://github.com/usnistgov/ACVP-Server/tree/master/gen-val/json-files/ML-DSA-sigGen-FIPS204',
    kind: { type: 'mldsa-sigver', variant: 65 },
  },
  {
    id: 'cs-digest-multipart',
    useCase: 'Large binary digest (multi-part SHA-256)',
    standard: 'FIPS 180-4',
    referenceUrl: 'https://csrc.nist.gov/pubs/fips/180-4/upd1/final',
    kind: { type: 'digest-multipart', hashAlg: 'SHA-256' },
  },
]

type AlgorithmName = 'ML-DSA-44' | 'ML-DSA-65' | 'ML-DSA-87'

interface KeyPair {
  publicKey: string
  privateKey: string
  algorithm: AlgorithmName
  isLive?: boolean
}

interface SignatureResult {
  hash: string
  signature: string
  sigBytes: number
  verified: boolean | null
  isLive: boolean
  algorithm: AlgorithmName
  message: string
  signatureBytes?: Uint8Array
}

/** Generate realistic-looking hex string of a given byte length */
function generateHex(bytes: number): string {
  const chars = '0123456789abcdef'
  let result = ''
  for (let i = 0; i < bytes * 2; i++) {
    result += chars[Math.floor(Math.random() * 16)]
  }
  return result
}

/** Simulate SHA-256 hash (always 32 bytes / 64 hex chars) */
function simulateSha256(input: string): string {
  let seed = 0
  for (let i = 0; i < input.length; i++) {
    seed = (seed * 31 + input.charCodeAt(i)) & 0xffffffff
  }
  const chars = '0123456789abcdef'
  let result = ''
  for (let i = 0; i < 64; i++) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff
    result += chars[seed % 16]
  }
  return result
}

const ALGORITHM_OPTIONS: { name: AlgorithmName; level: string }[] = [
  { name: 'ML-DSA-44', level: 'NIST Level 2' },
  { name: 'ML-DSA-65', level: 'NIST Level 3' },
  { name: 'ML-DSA-87', level: 'NIST Level 5' },
]

const LIVE_OPERATIONS = [
  'C_GenerateKeyPair',
  'C_GetAttributeValue',
  'C_DigestInit',
  'C_Digest',
  'C_MessageSignInit',
  'C_SignMessage',
  'C_MessageSignFinal',
  'C_MessageVerifyInit',
  'C_VerifyMessage',
  'C_MessageVerifyFinal',
]

export const BinarySigning: React.FC = () => {
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<AlgorithmName>('ML-DSA-65')
  const [keyPair, setKeyPair] = useState<KeyPair | null>(null)
  const [inputText, setInputText] = useState('Hello, Post-Quantum World!')
  const [signatureResult, setSignatureResult] = useState<SignatureResult | null>(null)
  const [receivedData, setReceivedData] = useState('')
  const [receivedVerified, setReceivedVerified] = useState<boolean | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSigning, setIsSigning] = useState(false)
  const [copiedField, setCopiedField] = useState<string | null>(null)
  const [operationError, setOperationError] = useState<string | null>(null)
  const operationEpoch = useRef(0)
  const busyRef = useRef(false)

  // ── Live HSM state ────────────────────────────────────────────────────────────
  const hsm = useHSM()
  const liveKeyRef = useRef<{ pubHandle: number; privHandle: number; algorithm: AlgorithmName }>({
    pubHandle: 0,
    privHandle: 0,
    algorithm: 'ML-DSA-65',
  })

  const session = hsm.hSessionRef.current
  useEffect(() => {
    operationEpoch.current++
    busyRef.current = false
    setKeyPair(null)
    setSignatureResult(null)
    setOperationError(null)
    setIsGenerating(false)
    setIsSigning(false)
    liveKeyRef.current = { pubHandle: 0, privHandle: 0, algorithm: 'ML-DSA-65' }
  }, [hsm.isReady, hsm.engine, session])

  const algInfo = CODE_SIGNING_ALGORITHMS.pqc.find((a) => a.name === selectedAlgorithm)

  const dsaVariant = (name: AlgorithmName): 44 | 65 | 87 =>
    name === 'ML-DSA-44' ? 44 : name === 'ML-DSA-87' ? 87 : 65

  const handleGenerateKeypair = useCallback(async () => {
    if (busyRef.current) return
    busyRef.current = true
    const epoch = ++operationEpoch.current
    setOperationError(null)
    setIsGenerating(true)
    setKeyPair(null)
    setSignatureResult(null)

    if (hsm.isReady) {
      // Live mode: real WASM key generation via C_GenerateKeyPair(CKM_ML_DSA_KEY_PAIR_GEN)
      try {
        if (!hsm.moduleRef.current)
          throw new Error(
            'The sample engine session is unavailable. Enable it and generate keys again.'
          )
        const M = hsm.moduleRef.current as unknown as SoftHSMModule
        const { pubHandle, privHandle } = hsm_generateMLDSAKeyPair(
          M,
          hsm.hSessionRef.current,
          dsaVariant(selectedAlgorithm)
        )
        liveKeyRef.current = { pubHandle, privHandle, algorithm: selectedAlgorithm }
        // Extract real public key bytes via C_GetAttributeValue(CKA_VALUE)
        const pubBytes = hsm_extractKeyValue(M, hsm.hSessionRef.current, pubHandle)
        const pubHex = Array.from(pubBytes)
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('')

        hsm.registerKey(M, hsm.hSessionRef.current, {
          handle: pubHandle,
          family: 'ml-dsa',
          role: 'public',
          label: `${selectedAlgorithm} Public`,
          generatedAt: formatSessionTime(new Date()),
        })
        hsm.registerKey(M, hsm.hSessionRef.current, {
          handle: privHandle,
          family: 'ml-dsa',
          role: 'private',
          label: `${selectedAlgorithm} Private`,
          generatedAt: formatSessionTime(new Date()),
        })

        setKeyPair({
          publicKey: pubHex,
          privateKey: `(HSM-protected — handle 0x${privHandle.toString(16).padStart(8, '0')})`,
          algorithm: selectedAlgorithm,
          isLive: true,
        })
      } catch (err) {
        setOperationError(err instanceof Error ? err.message : String(err))
      }
    } else {
      // Simulation mode
      await new Promise((resolve) => setTimeout(resolve, 800))
      if (epoch !== operationEpoch.current) return
      const keyBytes = algInfo?.keyBytes ?? 1952
      // FIPS 204 private key sizes (ML-DSA-44/65/87); SLH-DSA-128s private key is 64 B
      const privateKeyBytes: Record<string, number> = {
        'ML-DSA-44': 2560,
        'ML-DSA-65': 4032,
        'ML-DSA-87': 4896,
        'SLH-DSA-SHA2-128s': 64,
      }
      setKeyPair({
        publicKey: generateHex(keyBytes),
        privateKey: generateHex(privateKeyBytes[selectedAlgorithm] ?? keyBytes * 2),
        algorithm: selectedAlgorithm,
      })
    }
    if (epoch === operationEpoch.current) {
      busyRef.current = false
      setIsGenerating(false)
    }
  }, [selectedAlgorithm, algInfo, hsm])

  const handleSign = useCallback(async () => {
    if (!keyPair || !inputText.trim() || busyRef.current) return
    busyRef.current = true
    const epoch = ++operationEpoch.current
    setOperationError(null)
    setIsSigning(true)
    setSignatureResult(null)

    if (hsm.isReady || keyPair.isLive) {
      // Live mode: real WASM hash + sign + verify
      try {
        if (!hsm.isReady || !hsm.moduleRef.current || !keyPair.isLive)
          throw new Error('Generate sample keys in the current engine session before signing.')
        const M = hsm.moduleRef.current as unknown as SoftHSMModule
        const hSession = hsm.hSessionRef.current
        const { pubHandle, privHandle } = liveKeyRef.current
        // C_DigestInit + C_Digest with CKM_SHA256
        const msgBytes = new TextEncoder().encode(inputText)
        const hashBytes = hsm_digest(M, hSession, msgBytes, CKM_SHA256)
        const hashHex = Array.from(hashBytes)
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('')
        // C_MessageSignInit + C_SignMessage + C_MessageSignFinal with CKM_ML_DSA
        const sig = hsm_sign(M, hSession, privHandle, inputText)
        const sigHex = Array.from(sig)
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('')
        // C_MessageVerifyInit + C_VerifyMessage + C_MessageVerifyFinal
        const verified = hsm_verify(M, hSession, pubHandle, inputText, sig)
        setSignatureResult({
          hash: hashHex,
          signature: sigHex,
          sigBytes: sig.length,
          verified,
          isLive: true,
          algorithm: keyPair.algorithm,
          message: inputText,
          signatureBytes: sig,
        })
        setReceivedData(inputText)
        setReceivedVerified(null)
      } catch (err) {
        setOperationError(err instanceof Error ? err.message : String(err))
      }
    } else {
      // Simulation mode
      await new Promise((resolve) => setTimeout(resolve, 600))
      if (epoch !== operationEpoch.current) return
      const sigBytes = algInfo?.sigBytes ?? 3309
      const hash = simulateSha256(inputText)
      const signature = generateHex(sigBytes)
      setSignatureResult({
        hash,
        signature,
        sigBytes,
        verified: null,
        isLive: false,
        algorithm: keyPair.algorithm,
        message: inputText,
      })
    }
    if (epoch === operationEpoch.current) {
      busyRef.current = false
      setIsSigning(false)
    }
  }, [keyPair, inputText, algInfo, hsm])

  const checkReceivedData = () => {
    if (!signatureResult?.signatureBytes || !hsm.isReady || !hsm.moduleRef.current) return
    setOperationError(null)
    setReceivedVerified(null)
    try {
      const verified = hsm_verify(
        hsm.moduleRef.current,
        hsm.hSessionRef.current,
        liveKeyRef.current.pubHandle,
        receivedData,
        signatureResult.signatureBytes
      )
      setReceivedVerified(verified)
    } catch (error) {
      setOperationError(error instanceof Error ? error.message : String(error))
    }
  }

  const handleReset = () => {
    if (busyRef.current) return
    operationEpoch.current++
    setOperationError(null)
    setKeyPair(null)
    setSignatureResult(null)
    setInputText('Hello, Post-Quantum World!')
    liveKeyRef.current = { pubHandle: 0, privHandle: 0, algorithm: 'ML-DSA-65' }
    hsm.clearLog()
    hsm.clearKeys()
  }

  const handleCopy = useCallback((text: string, field: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedField(field)
      setTimeout(() => setCopiedField(null), 1500)
    })
  }, [])

  const truncateHex = (hex: string, maxChars: number = 80): string => {
    if (hex.length <= maxChars) return hex
    return `${hex.slice(0, maxChars / 2)}...${hex.slice(-maxChars / 2)}`
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="type-section-title mb-2">Binary Signing with ML-DSA</h3>
        <p className="text-sm text-muted-foreground">
          Explore the signing sequence and example output sizes in the illustrative walkthrough, or
          generate sample keys, hash the sample message, then sign and check its signature using the
          browser engine in live mode.
        </p>
      </div>

      {/* Live HSM Toggle */}
      <LiveHSMToggle hsm={hsm} operations={LIVE_OPERATIONS} autoInit={false} />

      {operationError && (
        <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-3">
          <p className="text-sm font-semibold">Sample operation could not complete</p>
          <p className="text-xs">{operationError}</p>
        </div>
      )}
      {!hsm.isReady && (
        <p className="text-xs text-muted-foreground">
          Illustrative walkthrough: displayed bytes are placeholders, not usable cryptographic keys,
          hashes or signatures.
        </p>
      )}

      {/* Dual Plain-Language / Engineering schematic switch */}
      <WorkshopSchematicView
        testId="code-signing-schematic-view"
        label="Code signing workshop view"
        steps={[
          {
            id: 'select',
            label: `Parameter Set (${selectedAlgorithm})`,
            standard: 'FIPS 204 ML-DSA',
            state: 'done',
            detail: algInfo
              ? `pk ${algInfo.keyBytes.toLocaleString()} B · sig ${algInfo.sigBytes.toLocaleString()} B`
              : 'Select NIST security category',
          },
          {
            id: 'keygen',
            label: 'Generate Signing Keypair',
            standard: 'CKM_ML_DSA_KEY_PAIR_GEN',
            state: keyPair ? 'done' : 'current',
            detail: 'Private signing key stays in signer/HSM; public key ships to verifiers',
          },
          {
            id: 'sign',
            label: 'Digest & Sign Artifact',
            standard: 'SHA-256 + ML-DSA Sign',
            state: signatureResult ? 'done' : keyPair ? 'current' : 'next',
            detail: 'Detached signature binds release binary to signer identity',
          },
          {
            id: 'verify',
            label: 'Verifier Check on Target',
            standard: 'ML-DSA Verify (FIPS 204)',
            state:
              signatureResult?.verified === true ? 'done' : signatureResult ? 'current' : 'next',
            detail: 'Verifiers must accept ML-DSA before signers retire RSA/ECDSA',
          },
        ]}
        terms={[
          {
            plain: 'Tamper-evident seal',
            engineering: `${selectedAlgorithm} detached signature`,
            note: 'Detects any bit flip in the release binary',
          },
          {
            plain: 'Fingerprint of the file',
            engineering: 'SHA-256 digest (32 B)',
            note: 'Condensed input hashed before or alongside signing',
          },
          {
            plain: 'Trusted verifier root',
            engineering: 'Pinned ML-DSA public key / cert',
            note: 'Deployed to endpoints before signer cutover',
          },
        ]}
      />

      {/* Algorithm Selection */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <h4 className="type-block-title mb-3">1. Select Algorithm</h4>
        <div className="flex flex-wrap gap-2">
          {ALGORITHM_OPTIONS.map((alg) => (
            <Button
              variant="ghost"
              key={alg.name}
              disabled={isGenerating || isSigning}
              onClick={() => {
                operationEpoch.current++
                setOperationError(null)
                setSelectedAlgorithm(alg.name)
                setKeyPair(null)
                setSignatureResult(null)
              }}
              className={`max-md:min-h-touch h-auto whitespace-normal px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedAlgorithm === alg.name
                  ? 'bg-primary/20 text-primary border border-primary/50'
                  : 'bg-muted/50 text-muted-foreground border border-border hover:border-primary/30'
              }`}
            >
              <div>{alg.name}</div>
              <div className="type-small">{alg.level}</div>
            </Button>
          ))}
        </div>
        {algInfo && (
          <div className="mt-3 text-xs text-muted-foreground">
            Public key: <span className="font-mono">{algInfo.keyBytes.toLocaleString()}</span> bytes
            &middot; Signature:{' '}
            <span className="font-mono">{algInfo.sigBytes.toLocaleString()}</span> bytes
          </div>
        )}
      </div>

      {/* Key Generation */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="flex items-center justify-between mb-3">
          <h4 className="type-block-title">2. Generate Keypair</h4>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleGenerateKeypair}
              disabled={isGenerating || isSigning}
              className="text-sm"
            >
              {isGenerating ? (
                <>
                  <Loader2 size={14} className="animate-spin mr-1" /> Generating...
                </>
              ) : (
                <>
                  <Key size={14} className="mr-1" />
                  {'Generate key pair'}
                </>
              )}
            </Button>
            {keyPair && (
              <Button
                variant="ghost"
                onClick={handleReset}
                disabled={isGenerating || isSigning}
                className="text-sm max-md:min-h-touch"
              >
                <RotateCcw size={14} className="mr-1" /> Reset
              </Button>
            )}
          </div>
        </div>

        {keyPair && (
          <div className="space-y-3">
            {keyPair.isLive && (
              <p className="type-small text-status-success font-semibold">
                Real key generated in SoftHSM3 WASM via C_GenerateKeyPair(CKM_ML_DSA_KEY_PAIR_GEN,
                CKP_{selectedAlgorithm.replace(/-/g, '_')})
              </p>
            )}
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-foreground">
                  {keyPair.isLive ? 'Public Key' : 'Example public-key display'} (
                  {keyPair.algorithm})
                </span>
                <Button
                  variant="ghost"
                  onClick={() => handleCopy(keyPair.publicKey, 'pubkey')}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors max-md:min-h-touch max-md:min-w-touch"
                >
                  {copiedField === 'pubkey' ? (
                    <CheckCircle size={12} className="text-success" />
                  ) : (
                    <Copy size={12} />
                  )}
                </Button>
              </div>
              <p className="font-mono type-code text-muted-foreground break-all leading-relaxed">
                {truncateHex(keyPair.publicKey)}
              </p>
              <p className="type-small text-muted-foreground mt-1">
                {keyPair.isLive
                  ? `${(keyPair.publicKey.length / 2).toLocaleString()} B — CKA_VALUE extracted via C_GetAttributeValue`
                  : `${(keyPair.publicKey.length / 2).toLocaleString()} B`}
              </p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-foreground">
                  {keyPair.isLive ? 'Private Key' : 'Example private-key display (placeholder)'}
                </span>
                {!keyPair.isLive && (
                  <Button
                    variant="ghost"
                    onClick={() => handleCopy(keyPair.privateKey, 'privkey')}
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors max-md:min-h-touch max-md:min-w-touch"
                  >
                    {copiedField === 'privkey' ? (
                      <CheckCircle size={12} className="text-success" />
                    ) : (
                      <Copy size={12} />
                    )}
                  </Button>
                )}
              </div>
              <p className="font-mono type-code text-muted-foreground break-all leading-relaxed">
                {keyPair.isLive ? keyPair.privateKey : truncateHex(keyPair.privateKey)}
              </p>
              <p className="type-small text-muted-foreground mt-1">
                {keyPair.isLive
                  ? 'CKA_EXTRACTABLE=FALSE — private key stays inside HSM boundary'
                  : `${(keyPair.privateKey.length / 2).toLocaleString()} B`}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Sign Input */}
      {keyPair && (
        <div className="rounded-2xl border border-border bg-card p-4">
          <h4 className="type-block-title mb-3">3. Sign Data</h4>
          <div className="space-y-3">
            <div>
              <label
                htmlFor="sign-input"
                className="text-xs font-medium text-muted-foreground mb-1 block"
              >
                Data to sign
              </label>
              <textarea
                id="sign-input"
                value={inputText}
                disabled={isSigning || isGenerating}
                onChange={(e) => {
                  operationEpoch.current++
                  setOperationError(null)
                  setInputText(e.target.value)
                  setSignatureResult(null)
                }}
                className="w-full rounded-lg bg-muted/50 border border-border p-3 text-sm text-foreground font-mono resize-none focus:outline-none focus:border-primary/50 max-md:min-h-touch"
                rows={3}
                placeholder="Enter text to sign..."
              />
            </div>
            <RoleButton
              emphasis="primary"
              onClick={handleSign}
              disabled={isSigning || isGenerating || !inputText.trim()}
              className="text-sm"
            >
              {isSigning ? (
                <>
                  <Loader2 size={14} className="animate-spin mr-1" /> Signing...
                </>
              ) : (
                <>
                  <PenLine size={14} className="mr-1" />
                  {hsm.isReady && keyPair.isLive
                    ? 'Sign and check sample'
                    : 'Show example signing output'}
                </>
              )}
            </RoleButton>
          </div>
        </div>
      )}

      {/* Signature Result */}
      {signatureResult && (
        <div className="rounded-2xl border border-border bg-card p-4">
          <h4 className="type-block-title mb-3">4. Result</h4>
          {signatureResult.isLive && (
            <p className="type-small text-status-success font-semibold mb-3">
              Real output from SoftHSM3 WASM — PKCS#11 v3.2 · FIPS 204 ML-DSA
            </p>
          )}
          <div className="space-y-3">
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <span className="text-xs font-bold text-foreground">
                {signatureResult.isLive
                  ? 'SHA-256 of the sample message'
                  : 'Illustrative digest — placeholder'}
                {signatureResult.isLive && (
                  <span className="ml-2 type-small text-status-success font-normal">
                    (C_DigestInit + C_Digest, CKM_SHA256)
                  </span>
                )}
              </span>
              <p className="font-mono type-code text-muted-foreground break-all mt-1">
                {signatureResult.hash}
              </p>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-foreground">
                  {signatureResult.isLive ? 'Signature' : 'Example signature display'} (
                  {signatureResult.algorithm})
                  {signatureResult.isLive && (
                    <span className="ml-2 type-small text-status-success font-normal">
                      (C_MessageSignInit + C_SignMessage)
                    </span>
                  )}
                </span>
                <Button
                  variant="ghost"
                  onClick={() => handleCopy(signatureResult.signature, 'sig')}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors max-md:min-h-touch max-md:min-w-touch"
                >
                  {copiedField === 'sig' ? (
                    <CheckCircle size={12} className="text-success" />
                  ) : (
                    <Copy size={12} />
                  )}
                </Button>
              </div>
              <p className="font-mono type-code text-muted-foreground break-all leading-relaxed">
                {truncateHex(signatureResult.signature, 120)}
              </p>
              <p className="type-small text-muted-foreground mt-1">
                {signatureResult.sigBytes.toLocaleString()} B
              </p>
            </div>
            <div
              className={`rounded-lg p-3 border ${
                !signatureResult.isLive
                  ? 'bg-muted/50 border-border'
                  : signatureResult.verified
                    ? 'bg-success/10 border-success/30'
                    : 'bg-destructive/10 border-destructive/30'
              }`}
            >
              <div className="flex items-center gap-2">
                <CheckCircle
                  size={16}
                  className={
                    !signatureResult.isLive
                      ? 'text-muted-foreground'
                      : signatureResult.verified
                        ? 'text-success'
                        : 'text-destructive'
                  }
                />
                <span
                  className={`text-sm font-bold ${!signatureResult.isLive ? 'text-foreground' : signatureResult.verified ? 'text-success' : 'text-destructive'}`}
                >
                  {!signatureResult.isLive
                    ? 'Signing walkthrough completed'
                    : signatureResult.verified
                      ? 'Sample signature check passed'
                      : 'Sample signature check did not pass'}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {signatureResult.isLive
                  ? `Signature check executed on the sample message via C_MessageVerifyInit + C_VerifyMessage (CKM_ML_DSA, PKCS#11 v3.2). Inspect the operation log for returned errors if the check did not pass.`
                  : 'No cryptographic signature check was executed.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {signatureResult?.isLive && (
        <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
          <h4 className="type-block-title">5. Verify the received data</h4>
          <p className="text-xs text-muted-foreground">
            Change one character in the received data and run verification again. Each check uses
            the original signature and the same public key.
          </p>
          <label
            htmlFor="received-signed-data"
            className="block text-xs font-medium text-muted-foreground"
          >
            Received data
          </label>
          <textarea
            id="received-signed-data"
            value={receivedData}
            onChange={(event) => {
              setReceivedData(event.target.value)
              setReceivedVerified(null)
              setOperationError(null)
            }}
            className="w-full rounded-lg bg-muted/50 border border-border p-3 text-sm font-mono text-foreground focus:outline-none focus:border-primary/50 max-md:min-h-touch"
            rows={3}
          />
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={checkReceivedData}>
              Verify against original signature
            </Button>
            <Button
              className="max-md:min-h-touch"
              variant="ghost"
              onClick={() => {
                setReceivedData(signatureResult.message)
                setReceivedVerified(null)
                setOperationError(null)
              }}
            >
              Restore signed data
            </Button>
          </div>
          <p role="status" aria-label="Received data result" className="text-sm">
            {receivedVerified === null
              ? 'Ready to check the received data.'
              : receivedVerified
                ? 'Received data matches the signed message.'
                : 'Received data failed signature verification.'}
          </p>
        </div>
      )}

      {signatureResult?.isLive && (
        <p className="text-xs text-muted-foreground">
          The SHA-256 display is a separate message fingerprint. This exercise signs and checks the
          message, not a standardized prehash-signature profile. A passing sample does not establish
          publisher identity, trusted release policy, timestamp validity or safe installation. Look
          for those additional capabilities in production signing and verification tools.
        </p>
      )}

      {/* Side-by-side Size Comparison */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <h4 className="type-block-title mb-3">Signature Size Comparison Across Algorithms</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left p-2 text-muted-foreground font-medium">Algorithm</th>
                <th className="text-right p-2 text-muted-foreground font-medium">Signature</th>
                <th className="text-right p-2 text-muted-foreground font-medium">Public Key</th>
                <th className="text-center p-2 text-muted-foreground font-medium">Quantum Safe</th>
              </tr>
            </thead>
            <tbody>
              {[...CODE_SIGNING_ALGORITHMS.classical, ...CODE_SIGNING_ALGORITHMS.pqc]
                .filter((a) =>
                  [
                    'ECDSA P-256',
                    'Ed25519',
                    'RSA-4096',
                    'ML-DSA-44',
                    'ML-DSA-65',
                    'ML-DSA-87',
                  ].includes(a.name)
                )
                .map((alg) => (
                  <tr
                    key={alg.name}
                    className={`border-b border-border/50 ${alg.name === selectedAlgorithm ? 'bg-primary/5' : ''}`}
                  >
                    <td className="p-2 font-mono text-xs text-foreground">
                      {alg.name}
                      {alg.name === selectedAlgorithm && (
                        <span className="ml-2 type-code text-primary font-bold">(selected)</span>
                      )}
                    </td>
                    <td className="p-2 text-right font-mono text-xs text-foreground">
                      {alg.sigBytes.toLocaleString()} B
                    </td>
                    <td className="p-2 text-right font-mono text-xs text-foreground">
                      {alg.keyBytes.toLocaleString()} B
                    </td>
                    <td className="p-2 text-center">
                      {alg.broken ? (
                        <span className="text-destructive font-bold text-xs">No</span>
                      ) : (
                        <span className="text-success font-bold text-xs">Yes</span>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Supply chain context */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <h4 className="type-block-title mb-3">Why Code Signing Matters for PQC Migration</h4>
        <div className="space-y-2 text-xs text-muted-foreground">
          <p>
            Code signing is a critical supply chain security control. A quantum adversary who breaks
            classical signing keys (RSA, ECDSA) could forge signatures on malicious binaries,
            compromising software update channels, package registries, and container images.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <span className="font-bold text-foreground block mb-1">Sigstore / Rekor</span>
              Transparency logs provide tamper-evident records of signing events. Raw ML-DSA-44 and
              ML-DSA-87 signatures are 2,420 and 4,627 B: about 4.7&ndash;9 times an RSA-4096
              signature and 38&ndash;72 times a 64 B raw ECDSA P-256 signature. These sizes can
              affect log-entry storage and transfer; Merkle hash sizes do not grow with signature
              size.
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <span className="font-bold text-foreground block mb-1">SBOM Signing</span>
              Software Bill of Materials (SPDX, CycloneDX) must be signed for provenance. Larger
              ML-DSA signatures increase SBOM bundle sizes and CI/CD artifact storage.
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border">
              <span className="font-bold text-foreground block mb-1">Container Images</span>
              OCI image signatures (cosign, Notary v2) embed in registry metadata. ML-DSA-65
              signatures (3,309 B) vs ECDSA (64 B) affect manifest sizes and pull latency.
            </div>
          </div>
        </div>
      </div>

      {/* Educational note */}
      <div className="bg-muted/50 rounded-lg p-4 border border-border">
        <p className="text-xs text-muted-foreground">
          <strong>Note:</strong> In live mode, all cryptographic operations execute in SoftHSM3 WASM
          — a reference PKCS#11 v3.2 implementation. Key sizes and signature sizes match the actual
          FIPS 204 (ML-DSA) specification. In illustrative mode, the displayed bytes are
          placeholders and no cryptographic signature check is executed. Generated keys are for
          educational purposes only.
        </p>
      </div>

      <KatValidationPanel
        specs={CODE_SIGNING_KAT_SPECS}
        label="Binary signing primitive checks"
        authorityNote="ML-DSA-65/87 reference signature verification and a SHA-256 digest check. ML-DSA-65 is not the CNSA 2.0 signature parameter set. These checks do not verify package formats, Sigstore identity, log inclusion or bundles; evaluate those separately with your signing tools."
      />

      {/* PKCS#11 Call Log & Key Inspector */}
      {hsm.isReady && (
        <div className="space-y-4">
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
            />
          )}
        </div>
      )}
    </div>
  )
}
