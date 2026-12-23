// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState } from 'react'
import { ml_dsa65 } from '@noble/post-quantum/ml-dsa.js'
import { ml_kem768 } from '@noble/post-quantum/ml-kem.js'
import {
  OperationBar,
  SetupSheet,
  ToolOutput,
  verbLabel,
  type VerdictWord,
} from '@/components/grammar'
import { useToolOperation } from '@/components/Playground/toolFrame/toolSession'
import { StepSections } from '@/components/Playground/toolFrame/StepSections'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { useHSM, type UseHSMResult } from '@/hooks/useHSM'
import { LiveHSMToggle } from '@/components/shared/LiveHSMToggle'
import {
  hsm_generateMLDSAKeyPair,
  hsm_signBytesMLDSA,
  hsm_verifyBytes,
  hsm_extractKeyValue,
  hsm_destroyObject,
  hsm_generateMLKEMKeyPair,
  hsm_encapsulate,
  hsm_decapsulate,
  hsm_generateAESKey,
  hsm_aesEncrypt,
  hsm_aesDecrypt,
  Pkcs11Error,
} from '@/wasm/softhsm'

// ── helpers ──────────────────────────────────────────────────────────────────

const toHex = (b: Uint8Array) =>
  Array.from(b)
    .map((x) => x.toString(16).padStart(2, '0'))
    .join('')
const shortHex = (b: Uint8Array, n = 16) => `${toHex(b.subarray(0, n))}… (${b.length} B)`

type StepStatus = 'idle' | 'running' | 'ok' | 'error'

interface StepResult {
  status: StepStatus
  lines: string[]
  error?: string
}

function useStep(label: string) {
  const [result, setResult] = useState<StepResult>({ status: 'idle', lines: [] })
  // Inside a tool frame each run is one line of the frame's operation log.
  const runOperation = useToolOperation()
  const run = async (fn: () => Promise<string[]>) => {
    setResult({ status: 'running', lines: [] })
    try {
      const lines = await runOperation(label, fn)
      setResult({ status: 'ok', lines })
    } catch (e) {
      setResult({ status: 'error', lines: [], error: String(e) })
    }
  }
  return { result, run }
}

// ── Step panel ────────────────────────────────────────────────────────────────

/**
 * One step of the exercise, drawn when its stage is the current one (`StepSections` shows one at
 * a time and keeps the stage in `?step=`): what the step does, its setup, the one operation and
 * its output in the grammar's four states.
 */
function StepPanel({
  title,
  subtitle,
  result,
  onRun,
  outcome,
  setup,
}: {
  title: string
  subtitle: string
  result: StepResult
  onRun: () => void
  /** The word for a finished run; a failed run is Fail. */
  outcome?: VerdictWord
  /** The step's settings, when it has any (`SetupSheet` draws them). */
  setup?: React.ReactNode
}) {
  return (
    <div className="space-y-3">
      <p className="type-small text-muted-foreground">{subtitle}</p>
      {setup}
      <OperationBar
        runningId={result.status === 'running' ? 'run' : null}
        operations={[
          {
            id: 'run',
            label: verbLabel('runStep'),
            onRun,
            done: result.status === 'ok',
          },
        ]}
      />
      <ToolOutput
        state={
          result.status === 'idle'
            ? 'ready'
            : result.status === 'running'
              ? 'running'
              : result.status === 'error'
                ? 'error'
                : 'done'
        }
        label={`${title} output`}
        firstVerb={verbLabel('runStep')}
        readyLine={`Select ${verbLabel('runStep')} for ${title} to see its real-key output (ML-DSA-65, ML-KEM-768, or AES-128-GCM), plus softhsmv3 calls when HSM mode is on.`}
        error={result.error ? `Error: ${result.error}` : undefined}
        onRetry={onRun}
        verdicts={
          result.status === 'ok'
            ? [{ id: 'outcome', label: title, word: outcome ?? 'Pass' }]
            : undefined
        }
      >
        {result.status === 'ok' && (
          <pre
            aria-live="polite"
            className="rounded bg-muted/40 p-3 overflow-x-auto type-code whitespace-pre-wrap break-all"
          >
            {result.lines.join('\n')}
          </pre>
        )}
      </ToolOutput>
    </div>
  )
}

// ── Step 1 — Credential signing key (ML-DSA-65) ──────────────────────────────

function CredentialKeyStep({ hsm }: { hsm: UseHSMResult }) {
  const { result, run } = useStep('Credential signing key')

  const handleRun = () =>
    run(async () => {
      const msg = new TextEncoder().encode(
        'leaf_node_v1|alice@example.com|2026-05-17|MLS_192_MLKEM768_AES256GCM_SHA384_MLDSA65'
      )

      if (hsm.isReady && hsm.moduleRef.current) {
        const M = hsm.moduleRef.current
        const session = hsm.hSessionRef.current
        const { pubHandle, privHandle } = hsm_generateMLDSAKeyPair(M, session, 65)
        const pk = hsm_extractKeyValue(M, session, pubHandle)
        const sig = hsm_signBytesMLDSA(M, session, privHandle, msg)
        const ok = hsm_verifyBytes(M, session, pubHandle, msg, sig)
        if (!ok) throw new Error('verify returned false — should never happen')
        const tampered = new Uint8Array(msg)
        tampered[0] ^= 0xff
        const bad = hsm_verifyBytes(M, session, pubHandle, tampered, sig)
        if (bad) throw new Error('tampered msg verified — catastrophic')
        hsm_destroyObject(M, session, pubHandle)
        hsm_destroyObject(M, session, privHandle)
        return [
          `[HSM] pk  (${pk.length} B): ${shortHex(pk)}`,
          `[HSM] sig (${sig.length} B): ${shortHex(sig)}`,
          `C_MessageSignInit + C_SignMessage → verify(msg)      → ${ok}   ✓`,
          `C_MessageVerifyInit + C_VerifyMessage → verify(tampered) → ${bad}  ✓ (mutation rejected)`,
        ]
      }

      // noble (software) path
      const kp = ml_dsa65.keygen()
      const sig = ml_dsa65.sign(msg, kp.secretKey)
      const ok = ml_dsa65.verify(sig, msg, kp.publicKey)
      if (!ok) throw new Error('verify returned false — should never happen')
      const tampered = new Uint8Array(msg)
      tampered[0] ^= 0xff
      const bad = ml_dsa65.verify(sig, tampered, kp.publicKey)
      if (bad) throw new Error('tampered msg verified — catastrophic')
      return [
        `pk  (${kp.publicKey.length} B): ${shortHex(kp.publicKey)}`,
        `sk  (${kp.secretKey.length} B): ${shortHex(kp.secretKey)}`,
        `sig (${sig.length} B): ${shortHex(sig)}`,
        `verify(msg)      → ${ok}   ✓`,
        `verify(tampered) → ${bad}  ✓ (mutation rejected)`,
      ]
    })

  return (
    <StepPanel
      title="Credential signing key — ML-DSA-65"
      subtitle="Each MLS leaf node carries an identity credential and is signed. The cipher suite sets the algorithm: in a suite that uses ML-DSA-65, the leaf node is signed with it."
      result={result}
      onRun={handleRun}
    />
  )
}

// ── Step 2 — TreeKEM node update (ML-KEM-768 HPKE encapsulate/decapsulate) ───

function TreeKEMNodeStep({ hsm }: { hsm: UseHSMResult }) {
  const { result, run } = useStep('TreeKEM node update')

  const handleRun = () =>
    run(async () => {
      if (hsm.isReady && hsm.moduleRef.current) {
        const M = hsm.moduleRef.current
        const session = hsm.hSessionRef.current

        const alice = hsm_generateMLKEMKeyPair(M, session, 768)
        const alicePk = hsm_extractKeyValue(M, session, alice.pubHandle)

        const { ciphertextBytes, secretHandle: senderSH } = hsm_encapsulate(
          M,
          session,
          alice.pubHandle,
          768
        )
        const senderSS = hsm_extractKeyValue(M, session, senderSH)
        const receiverSH = hsm_decapsulate(M, session, alice.privHandle, ciphertextBytes, 768)
        const receiverSS = hsm_extractKeyValue(M, session, receiverSH)

        const match = toHex(senderSS) === toHex(receiverSS)
        if (!match) throw new Error('shared secrets diverged')

        const other = hsm_generateMLKEMKeyPair(M, session, 768)
        const wrongSH = hsm_decapsulate(M, session, other.privHandle, ciphertextBytes, 768)
        const wrongSS = hsm_extractKeyValue(M, session, wrongSH)
        const wrongMatch = toHex(wrongSS) === toHex(senderSS)

        for (const h of [
          alice.pubHandle,
          alice.privHandle,
          senderSH,
          receiverSH,
          other.pubHandle,
          other.privHandle,
          wrongSH,
        ]) {
          try {
            hsm_destroyObject(M, session, h)
          } catch {
            /* already freed */
          }
        }

        return [
          `[HSM] node pk   (${alicePk.length} B): ${shortHex(alicePk)}`,
          `[HSM] ciphertext(${ciphertextBytes.length} B): ${shortHex(ciphertextBytes)}`,
          `[HSM] sender  SS (${senderSS.length} B): ${toHex(senderSS)}`,
          `[HSM] receiver SS: ${toHex(receiverSS)}`,
          `C_EncapsulateKey + C_DecapsulateKey → secrets match       → ${match}      ✓`,
          `wrong-key SS match  → ${wrongMatch} ✓ (implicit rejection)`,
        ]
      }

      // noble (software) path
      const alice = ml_kem768.keygen()
      const { cipherText, sharedSecret: senderSS } = ml_kem768.encapsulate(alice.publicKey)
      const receiverSS = ml_kem768.decapsulate(cipherText, alice.secretKey)
      const match = toHex(senderSS) === toHex(receiverSS)
      if (!match) throw new Error('shared secrets diverged')
      const other = ml_kem768.keygen()
      const wrongSS = ml_kem768.decapsulate(cipherText, other.secretKey)
      const wrongMatch = toHex(wrongSS) === toHex(senderSS)
      return [
        `node pk   (${alice.publicKey.length} B): ${shortHex(alice.publicKey)}`,
        `ciphertext(${cipherText.length} B): ${shortHex(cipherText)}`,
        `sender  SS (${senderSS.length} B): ${toHex(senderSS)}`,
        `receiver SS: ${toHex(receiverSS)}`,
        `secrets match       → ${match}      ✓`,
        `wrong-key SS match  → ${wrongMatch} ✓ (implicit rejection)`,
      ]
    })

  return (
    <StepPanel
      title="TreeKEM node update — ML-KEM-768"
      subtitle="When a member commits, it sends an UpdatePath with encrypted path secrets for the nodes in the filtered direct path of its leaf. ML-KEM decapsulation with a wrong key returns an implicit-rejection value (FIPS 203)."
      result={result}
      onRun={handleRun}
    />
  )
}

// ── Step 3 — Application message encryption (AES-128-GCM) ────────────────────

const applicationContext = 'group:demo|epoch:1|content:application'
const receiverContexts = [
  { label: 'Matching context', id: applicationContext },
  { label: 'Different epoch', id: 'group:demo|epoch:2|content:application' },
  { label: 'Different group', id: 'group:other|epoch:1|content:application' },
  { label: 'Different content type', id: 'group:demo|epoch:1|content:proposal' },
]

async function checkApplicationContext(
  decrypt: () => Uint8Array | Promise<Uint8Array>,
  plaintext: string,
  receiverContext: string,
  isAuthenticationError: (error: unknown) => boolean
): Promise<string[]> {
  let decrypted: Uint8Array
  try {
    decrypted = await decrypt()
  } catch (error) {
    if (receiverContext === applicationContext || !isAuthenticationError(error)) throw error
    return ['Receiver rejected the message. Authentication failed and no plaintext was released.']
  }
  if (receiverContext !== applicationContext) {
    throw new Error('The receiver accepted a mismatched context.')
  }
  const recovered = new TextDecoder().decode(decrypted)
  if (recovered !== plaintext) throw new Error('The recovered message differs from the input.')
  return ['Receiver accepted the message.', `Recovered message: "${recovered}"`]
}

function AppMessageStep({ hsm }: { hsm: UseHSMResult }) {
  const [plaintext, setPlaintext] = useState('Hello, MLS group! 🔐')
  const [receiverContext, setReceiverContext] = useState(applicationContext)
  const [ranContext, setRanContext] = useState(applicationContext)
  const { result, run } = useStep('Application message encryption')

  const handleRun = () => {
    setRanContext(receiverContext)
    return run(async () => {
      const enc = new TextEncoder()
      const pt = enc.encode(plaintext)
      const aad = enc.encode(applicationContext)
      const receiverAad = enc.encode(receiverContext)
      const contexts = [
        `Sender context: ${applicationContext}`,
        `Receiver context: ${receiverContext}`,
      ]

      if (hsm.isReady && hsm.moduleRef.current) {
        const M = hsm.moduleRef.current
        const session = hsm.hSessionRef.current

        const keyHandle = hsm_generateAESKey(
          M,
          session,
          128,
          true,
          true,
          false,
          false,
          false,
          true,
          'mls-epoch-key'
        )
        try {
          const epochKeyBytes = hsm_extractKeyValue(M, session, keyHandle)
          const { ciphertext, iv } = hsm_aesEncrypt(
            M,
            session,
            keyHandle,
            pt,
            'gcm',
            undefined,
            aad
          )
          const outcome = await checkApplicationContext(
            () => hsm_aesDecrypt(M, session, keyHandle, ciphertext, iv, 'gcm', receiverAad),
            plaintext,
            receiverContext,
            (error) => error instanceof Pkcs11Error && error.rv === 0x40
          )
          return [
            ...contexts,
            `[HSM] Demo key (${epochKeyBytes.length} B): ${toHex(epochKeyBytes)}`,
            `[HSM] Nonce (${iv.length} B): ${toHex(iv)}`,
            `[HSM] Ciphertext: ${shortHex(ciphertext)}`,
            ...outcome,
          ]
        } finally {
          hsm_destroyObject(M, session, keyHandle)
        }
      }

      // Web Crypto (software) path
      const epochKey = crypto.getRandomValues(new Uint8Array(16))
      const iv = crypto.getRandomValues(new Uint8Array(12))
      const cryptoKey = await crypto.subtle.importKey('raw', epochKey, 'AES-GCM', false, [
        'encrypt',
        'decrypt',
      ])
      const ctBuf = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv, additionalData: aad },
        cryptoKey,
        pt
      )
      const outcome = await checkApplicationContext(
        async () =>
          new Uint8Array(
            await crypto.subtle.decrypt(
              { name: 'AES-GCM', iv, additionalData: receiverAad },
              cryptoKey,
              ctBuf
            )
          ),
        plaintext,
        receiverContext,
        (error) => error instanceof DOMException && error.name === 'OperationError'
      )

      return [
        ...contexts,
        `Demo key (${epochKey.length} B): ${toHex(epochKey)}`,
        `Nonce (${iv.length} B): ${toHex(iv)}`,
        `Ciphertext: ${shortHex(new Uint8Array(ctBuf))}`,
        ...outcome,
      ]
    })
  }

  return (
    <StepPanel
      title="Application message encryption — AES-128-GCM"
      subtitle="Choose the receiver context and run AES-GCM. In MLS, the content key and nonce come from the sender’s ratchet. This exercise uses a fresh demo key and a readable encoding of the authenticated group, epoch and content type."
      result={result}
      onRun={handleRun}
      outcome={ranContext === applicationContext ? 'Pass' : 'Rejected as expected'}
      setup={
        <SetupSheet
          count={2}
          current={receiverContexts.find((c) => c.id === receiverContext)?.label}
          className="space-y-3"
        >
          <div className="flex items-center gap-2 mt-1">
            <label htmlFor="mls-app-plaintext" className="text-xs text-muted-foreground shrink-0">
              Message:
            </label>
            <input
              id="mls-app-plaintext"
              type="text"
              value={plaintext}
              onChange={(e) => setPlaintext(e.target.value)}
              className="min-w-0 flex-1 bg-muted/30 border border-border rounded px-2 py-1 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary max-md:min-h-touch"
              maxLength={200}
            />
          </div>
          <FilterDropdown
            label="Receiver context"
            defaultLabel="Matching context"
            items={receiverContexts}
            selectedId={receiverContext}
            onSelect={setReceiverContext}
            hideDefaultOption
            noContainer
          />
        </SetupSheet>
      }
    />
  )
}

// ── Main export — single shared HSM instance for all three steps ──────────────

export const MLSCryptoOperations: React.FC = () => {
  const hsm = useHSM()

  return (
    <div className="rounded-xl border border-border bg-card p-6 space-y-4">
      <div>
        <h2 className="type-section-title">Live MLS crypto primitives</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Three in-browser operations of the kinds MLS uses: a signature, a key encapsulation and
          authenticated encryption. ML-DSA-65 and ML-KEM-768 appear only in draft post-quantum
          suites; the seven suites in RFC 9420 use elliptic-curve algorithms. Run each step to see
          real key material and verify the cryptographic invariants. Enable HSM mode below to route
          all steps through <code className="text-primary">softhsmv3</code> (PKCS#11 v3.2) —{' '}
          <code className="text-primary">C_SignMessage</code>,{' '}
          <code className="text-primary">C_EncapsulateKey</code>, and{' '}
          <code className="text-primary">C_EncryptInit</code>. All crypto executes client-side — no
          server contact.
        </p>
      </div>
      <LiveHSMToggle
        hsm={hsm}
        operations={[
          'C_GenerateKeyPair',
          'C_GenerateKey',
          'C_MessageSignInit',
          'C_SignMessage',
          'C_MessageVerifyInit',
          'C_VerifyMessage',
          'C_EncapsulateKey',
          'C_DecapsulateKey',
          'C_EncryptInit',
          'C_Encrypt',
          'C_DecryptInit',
          'C_Decrypt',
        ]}
      />
      <StepSections
        label="MLS crypto steps"
        sections={[
          {
            id: 'credential',
            title: 'Credential signing key — ML-DSA-65',
            render: () => <CredentialKeyStep hsm={hsm} />,
          },
          {
            id: 'treekem',
            title: 'TreeKEM node update — ML-KEM-768',
            render: () => <TreeKEMNodeStep hsm={hsm} />,
          },
          {
            id: 'application',
            title: 'Application message encryption — AES-128-GCM',
            render: () => <AppMessageStep hsm={hsm} />,
          },
        ]}
      />
    </div>
  )
}
