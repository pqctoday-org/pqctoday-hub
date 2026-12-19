// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Workshop step 3: one real ML-KEM-768 exchange and one real ML-DSA-65 signature, run in the
 * browser on sample data. The signature is verified, then verified again after one byte of the
 * message is changed. Sizes and parameter sets are the PQC algorithms lesson's subject.
 */
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { equalBytes } from '@noble/ciphers/utils.js'
import { ml_dsa65 } from '@noble/post-quantum/ml-dsa.js'
import { ml_kem768 } from '@noble/post-quantum/ml-kem.js'
import { ErrorAlert } from '@/components/ui/error-alert'
import { formatBytes } from '@/lib/format'
import { LESSON_TEXT } from '../data/lessonText'
import { RoleButton } from '@/components/grammar'

const TEXT = LESSON_TEXT.workshop.replacement

const SAMPLE_UPDATE = 'Sample update: release 1.0'
const hex = (bytes: Uint8Array, max = 16) =>
  Array.from(bytes.slice(0, max), (b) => b.toString(16).padStart(2, '0')).join('') +
  (bytes.length > max ? '…' : '')

interface KemState {
  keys?: { publicKey: Uint8Array; secretKey: Uint8Array }
  sent?: { cipherText: Uint8Array; sharedSecret: Uint8Array }
  received?: Uint8Array
}

interface SigState {
  publicKey: Uint8Array
  message: Uint8Array
  signature: Uint8Array
  verified: boolean
  tampered?: { message: Uint8Array; verified: boolean }
}

export const ReplacementStep = ({ onComplete }: { onComplete: () => void }) => {
  const [kem, setKem] = useState<KemState>({})
  const [sig, setSig] = useState<SigState | null>(null)
  const [error, setError] = useState('')

  const attempt = (work: () => void) => {
    setError('')
    try {
      work()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  const makeKeys = () => attempt(() => setKem({ keys: ml_kem768.keygen() }))
  const encapsulate = () =>
    attempt(() => {
      if (!kem.keys) return
      setKem({ keys: kem.keys, sent: ml_kem768.encapsulate(kem.keys.publicKey) })
    })
  const decapsulate = () =>
    attempt(() => {
      if (!kem.keys || !kem.sent) return
      setKem({ ...kem, received: ml_kem768.decapsulate(kem.sent.cipherText, kem.keys.secretKey) })
    })

  const signAndVerify = () =>
    attempt(() => {
      const publisher = ml_dsa65.keygen()
      const message = new TextEncoder().encode(SAMPLE_UPDATE)
      const signature = ml_dsa65.sign(message, publisher.secretKey)
      setSig({
        publicKey: publisher.publicKey,
        message,
        signature,
        verified: ml_dsa65.verify(signature, message, publisher.publicKey),
      })
    })
  const tamper = () =>
    attempt(() => {
      if (!sig) return
      const message = Uint8Array.from(sig.message)
      message[message.length - 1] ^= 0x01
      const verified = ml_dsa65.verify(sig.signature, message, sig.publicKey)
      setSig({ ...sig, tampered: { message, verified } })
    })

  const sameSecret =
    kem.sent && kem.received ? equalBytes(kem.sent.sharedSecret, kem.received) : undefined
  const tamperRejected = sig?.tampered !== undefined && !sig.tampered.verified

  useEffect(() => {
    if (sameSecret && tamperRejected) {
      onComplete()
    }
  }, [sameSecret, tamperRejected, onComplete])

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-card p-6 space-y-4">
        <h3 className="type-block-title">{TEXT.title}</h3>
        <p className="text-sm text-muted-foreground">{TEXT.intro}</p>
        <p className="text-xs text-muted-foreground" data-testid="parameter-note">
          {TEXT.parameterNote}
        </p>
        <p className="text-xs text-muted-foreground">
          Educational use only. Do not use keys generated here for any real purpose.
        </p>

        <ol className="space-y-3">
          {[
            { run: makeKeys, enabled: true, done: Boolean(kem.keys) },
            { run: encapsulate, enabled: Boolean(kem.keys), done: Boolean(kem.sent) },
            { run: decapsulate, enabled: Boolean(kem.sent), done: Boolean(kem.received) },
          ].map((step, index) => (
            <li
              // eslint-disable-next-line security/detect-object-injection -- index of a fixed three-item list
              key={TEXT.kemSteps[index].label}
              className="p-3 rounded-lg bg-muted/50 border border-border space-y-2"
            >
              {/* eslint-disable-next-line security/detect-object-injection -- index of a fixed three-item list */}
              <p className="text-sm text-foreground">{TEXT.kemSteps[index].text}</p>
              <RoleButton
                emphasis={step.enabled && !step.done ? 'primary' : 'secondary'}
                type="button"
                onClick={step.run}
                disabled={!step.enabled}
              >
                {/* eslint-disable-next-line security/detect-object-injection -- index of a fixed three-item list */}
                {index + 1}. {TEXT.kemSteps[index].label}
              </RoleButton>
            </li>
          ))}
        </ol>

        <dl className="grid gap-2 text-sm" aria-live="polite">
          {kem.keys ? (
            <div
              data-testid="kem-key-sizes"
              className="p-3 rounded-lg bg-muted/50 border border-border space-y-1"
            >
              <dt className="text-xs text-muted-foreground">
                Public (encapsulation) key ({formatBytes(kem.keys.publicKey.length)})
              </dt>
              <dd className="font-mono text-xs break-all text-foreground">
                {hex(kem.keys.publicKey)}
              </dd>
              <dt className="text-xs text-muted-foreground pt-1">
                Private (decapsulation) key ({formatBytes(kem.keys.secretKey.length)})
              </dt>
              <dd className="font-mono text-xs break-all text-foreground">
                {hex(kem.keys.secretKey)}
              </dd>
            </div>
          ) : null}
          {kem.sent ? (
            <div className="p-3 rounded-lg bg-muted/50 border border-border space-y-1">
              <dt className="text-xs text-muted-foreground">
                Ciphertext ({formatBytes(kem.sent.cipherText.length)})
              </dt>
              <dd className="font-mono text-xs break-all text-foreground">
                {hex(kem.sent.cipherText)}
              </dd>
              <dt className="text-xs text-muted-foreground pt-1">
                Sender&apos;s shared secret ({formatBytes(kem.sent.sharedSecret.length)})
              </dt>
              <dd className="font-mono text-xs break-all text-foreground">
                {hex(kem.sent.sharedSecret, 32)}
              </dd>
            </div>
          ) : null}
          {kem.received ? (
            <div className="p-3 rounded-lg bg-muted/50 border border-border">
              <dt className="text-xs text-muted-foreground">
                Recipient&apos;s shared secret ({formatBytes(kem.received.length)})
              </dt>
              <dd className="font-mono text-xs break-all text-foreground">
                {hex(kem.received, 32)}
              </dd>
            </div>
          ) : null}
        </dl>
        {sameSecret !== undefined ? (
          <p
            role="status"
            data-testid="kem-match"
            data-kem-match={sameSecret ? 'yes' : 'no'}
            className="text-sm text-foreground"
          >
            {sameSecret ? TEXT.kemResult : 'The two secrets differ. Run the three steps again.'}
          </p>
        ) : null}
      </section>

      <section className="rounded-2xl border border-border bg-card p-6 space-y-4">
        <p className="text-sm text-muted-foreground">{TEXT.sigIntro}</p>
        <div className="flex flex-wrap gap-2">
          <RoleButton
            emphasis={!sig ? 'primary' : 'secondary'}
            type="button"
            onClick={signAndVerify}
          >
            Sign the sample update and verify it
          </RoleButton>
          <RoleButton
            emphasis={sig && !sig.tampered ? 'primary' : 'secondary'}
            type="button"
            onClick={tamper}
            disabled={!sig}
          >
            {TEXT.tamperLabel}
          </RoleButton>
        </div>

        <dl className="grid gap-2 text-sm" aria-live="polite">
          {sig ? (
            <div
              data-testid="signature-original"
              data-verified={sig.verified ? 'yes' : 'no'}
              className="p-3 rounded-lg bg-muted/50 border border-border space-y-1"
            >
              <dt className="text-xs text-muted-foreground">
                Message ({formatBytes(sig.message.length)})
              </dt>
              <dd className="font-mono text-xs text-foreground">{SAMPLE_UPDATE}</dd>
              <dt className="text-xs text-muted-foreground pt-1">
                Publisher public key ({formatBytes(sig.publicKey.length)})
              </dt>
              <dd className="font-mono text-xs break-all text-foreground">{hex(sig.publicKey)}</dd>
              <dt className="text-xs text-muted-foreground pt-1">
                ML-DSA-65 signature ({formatBytes(sig.signature.length)})
              </dt>
              <dd className="font-mono text-xs break-all text-foreground">{hex(sig.signature)}</dd>
              <dd className="text-foreground pt-1">
                {sig.verified ? TEXT.sigVerified : 'Verification failed on the untouched message.'}
              </dd>
            </div>
          ) : null}
          {sig?.tampered ? (
            <div
              data-testid="signature-changed"
              data-verified={sig.tampered.verified ? 'yes' : 'no'}
              className="p-3 rounded-lg bg-muted/50 border border-border space-y-1"
            >
              <dt className="text-xs text-muted-foreground">Message with one byte changed</dt>
              <dd className="font-mono text-xs text-foreground">
                {new TextDecoder().decode(sig.tampered.message)}
              </dd>
              <dd className="text-foreground">
                {sig.tampered.verified
                  ? 'The changed message still verified. That should not happen; run it again.'
                  : TEXT.sigRejected}
              </dd>
            </div>
          ) : null}
        </dl>
        {error ? <ErrorAlert message={error} /> : null}
      </section>

      <p className="text-sm text-muted-foreground">
        {TEXT.takeaway}{' '}
        <Link to="/learn/pqc-algorithms" className="text-primary hover:underline">
          Open the PQC algorithms lesson
        </Link>
      </p>
    </div>
  )
}
