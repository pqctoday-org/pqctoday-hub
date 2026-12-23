// SPDX-License-Identifier: AGPL-3.0-only
/** Browser CMS sample: inspect the produced container and recipient parameters.
 * GCM and CBC demonstrate different content-protection properties.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CheckCircle2,
  Lock,
  Unlock,
  ShieldCheck,
  Key as KeyIcon,
  Mail,
  RefreshCw,
} from 'lucide-react'
import { Expander, ToolOutput, Verdict } from '@/components/grammar'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import {
  WorkshopOperationLog,
  type LogEntry,
} from '@/components/PKILearning/common/WorkshopOperationLog'
import {
  CMSSigningService,
  isKemOnlyAlg,
  type CmsAlg,
  type CmsCipher,
} from '../services/CMSSigningService'
import { inspectCmsEnvelope, type CmsEnvelopeInspection } from '../services/cmsEnvelopeInspection'
import { smimeEnvelopeEncrypted } from '../services/smimeMultipart'

type Stage =
  'idle' | 'ca-key' | 'ca-cert' | 'genkey' | 'mkcert' | 'encrypt' | 'decrypt' | 'done' | 'error'

interface RunInputs {
  alg: CmsAlg
  cipher: CmsCipher
  payload: string
  useHsm: boolean
}

interface StageResult {
  inputs?: RunInputs
  inspection?: CmsEnvelopeInspection
  caKeyPem?: string
  caCertPem?: string
  keyPem?: string
  certPem?: string
  enveloped?: Uint8Array
  decryptOk?: boolean
  decryptPayload?: Uint8Array
  decryptStderr?: string
}

const DEFAULT_PAYLOAD =
  'Fictional workshop message. Inspect the generated CMS container and recipient parameters.\n' +
  'Encryption and successful decryption do not establish sender identity.\n'

const KEM_ALG_CHOICES: CmsAlg[] = ['ML-KEM-768', 'ML-KEM-512', 'ML-KEM-1024', 'RSA', 'X25519']
const CIPHER_CHOICES: CmsCipher[] = [
  'aes-256-gcm',
  'aes-128-gcm',
  'aes-256-cbc',
  'chacha20-poly1305',
]

// The CA used to issue Bob's KEM cert. ML-DSA-65 is the educational
// default — pure PQ signature anchoring a pure PQ KEM cert.
const CA_ALG: CmsAlg = 'ML-DSA-65'

interface MLKEMEncryptDemoProps {
  /** True when pqctoday_cms_init has completed successfully; gates HSM toggle. */
  providerReady: boolean
}

export function MLKEMEncryptDemo({ providerReady }: MLKEMEncryptDemoProps) {
  const runningRef = useRef(false)
  const serviceRef = useRef<CMSSigningService | null>(null)
  const [alg, setAlg] = useState<CmsAlg>('ML-KEM-768')
  const [cipher, setCipher] = useState<CmsCipher>('aes-256-gcm')
  const [payload, setPayload] = useState<string>(DEFAULT_PAYLOAD)
  const [useHsmIntent, setUseHsmIntent] = useState<boolean>(true)
  const useHsm = providerReady && useHsmIntent
  const [stage, setStage] = useState<Stage>('idle')
  const [error, setError] = useState<string>('')
  const [result, setResult] = useState<StageResult>({})
  const [logEntries, setLogEntries] = useState<LogEntry[]>([])

  const beginOp = (message: string) => {
    const startedAt = performance.now()
    setLogEntries((prev) => [...prev, { status: 'pending', message }])
    return {
      done: (label?: string) =>
        setLogEntries((prev) => {
          const next = [...prev]
          const idx = next.length - 1
          next[idx] = {
            status: 'success',
            message: label ?? message,
            durationMs: Math.round(performance.now() - startedAt),
          }
          return next
        }),
      fail: (err: unknown) =>
        setLogEntries((prev) => {
          const next = [...prev]
          const idx = next.length - 1
          next[idx] = {
            status: 'error',
            message: `${message} — ${err instanceof Error ? err.message : String(err)}`,
            durationMs: Math.round(performance.now() - startedAt),
          }
          return next
        }),
    }
  }

  useEffect(() => {
    const svc = new CMSSigningService()
    serviceRef.current = svc
    return () => {
      svc.dispose()
      serviceRef.current = null
    }
  }, [])

  const reset = () => {
    setStage('idle')
    setError('')
    setResult({})
    setLogEntries([])
  }

  const needsCa = isKemOnlyAlg(alg)

  const run = async () => {
    const svc = serviceRef.current
    if (!svc || runningRef.current) return
    runningRef.current = true
    const inputs = { alg, cipher, payload, useHsm }
    // Fresh labels isolate each sample run from older token objects. Reuse the
    // existing key/certificate API; do not select a previous algorithm by label.
    const runId = crypto.randomUUID()
    const keyId = `bob-${runId}`
    const certId = keyId
    const caKeyId = `bob-ca-${runId}`
    const caCertId = caKeyId
    setError('')
    setResult({})
    setResult({ inputs })
    setLogEntries([])
    let op = beginOp('Starting…')
    try {
      if (cipher === 'chacha20-poly1305')
        throw new Error(
          'ChaCha20-Poly1305 CMS encryption is unavailable in this bundled build. Choose AES-GCM or AES-CBC; no sample was encrypted.'
        )
      // KEM-only keys (ML-KEM-*, X25519) can't self-sign a cert, so we
      // mint an ML-DSA-65 CA first and issue Bob's KEM cert against it.
      // RSA can self-sign; transport padding is set explicitly below. Skip
      // the CA dance in that case.
      if (needsCa) {
        op = beginOp(`Generating CA key (${CA_ALG})…`)
        setStage('ca-key')
        const caK = await svc.genKey(CA_ALG, caKeyId, useHsm)
        setResult((prev) => ({ ...prev, caKeyPem: caK.keyPem }))
        op.done()

        op = beginOp('Issuing CA certificate…')
        setStage('ca-cert')
        const caC = await svc.mkCert({
          keyId: caKeyId,
          certId: caCertId,
          subject: '/CN=PQC Workshop CA/O=PQC Workshop/C=US',
          days: 730,
          useHsm,
        })
        setResult((prev) => ({ ...prev, caCertPem: caC.certPem }))
        op.done()
      } else {
        op.done('Skipped CA — alg self-signs')
      }

      op = beginOp(`Generating recipient key (${alg})…`)
      setStage('genkey')
      const k = await svc.genKey(alg, keyId, useHsm)
      setResult((prev) => ({ ...prev, keyPem: k.keyPem }))
      op.done()

      op = beginOp(needsCa ? 'Issuing CA-signed recipient cert…' : 'Issuing self-signed cert…')
      setStage('mkcert')
      const c = await svc.mkCert({
        keyId: keyId,
        certId: certId,
        subject: '/CN=Bob/O=PQC Workshop/C=US',
        days: 365,
        useHsm,
        // Bob's KEM cert is issued by the CA when the alg can't self-sign;
        // RSA falls back to self-signed.
        issuerKeyId: needsCa ? caKeyId : undefined,
      })
      setResult((prev) => ({ ...prev, certPem: c.certPem }))
      op.done()

      op = beginOp(`Encrypting payload (${payload.length} B) with ${cipher}…`)
      setStage('encrypt')
      // RFC 9936: ML-KEM-768 and ML-KEM-1024 pair with AES-256 key wrap, whatever
      // the content cipher. ML-KEM-512 may use AES-128 wrap with AES-128 content.
      const aes256Wrap = alg === 'ML-KEM-768' || alg === 'ML-KEM-1024'
      const e = await svc.encrypt({
        recipientCertId: certId,
        payload: new TextEncoder().encode(payload),
        cipher,
        rsaOaep: alg === 'RSA',
        keyWrap: aes256Wrap ? 'aes256' : undefined,
      })
      const inspection = inspectCmsEnvelope(e.enveloped)
      const expectedCipher = {
        'aes-256-gcm': '2.16.840.1.101.3.4.1.46',
        'aes-128-gcm': '2.16.840.1.101.3.4.1.6',
        'aes-256-cbc': '2.16.840.1.101.3.4.1.42',
      }[cipher]
      if (
        inspection.cipherOid !== expectedCipher ||
        inspection.contentType !==
          (cipher === 'aes-256-cbc' ? 'EnvelopedData' : 'AuthEnvelopedData')
      ) {
        throw new Error('CMS output does not match the selected content-encryption profile')
      }
      if (
        alg === 'RSA' &&
        (inspection.recipient !== 'RSA-OAEP' ||
          inspection.oaepHashOid !== '2.16.840.1.101.3.4.2.1' ||
          inspection.mgfHashOid !== '2.16.840.1.101.3.4.2.1' ||
          inspection.oaepLabelHex !== '')
      ) {
        throw new Error(
          'CMS output does not match the explicit OAEP SHA-256/MGF1-SHA-256 sample profile'
        )
      }
      const kemOids: Partial<Record<CmsAlg, string>> = {
        'ML-KEM-512': '2.16.840.1.101.3.4.4.1',
        'ML-KEM-768': '2.16.840.1.101.3.4.4.2',
        'ML-KEM-1024': '2.16.840.1.101.3.4.4.3',
      }
      if (
        alg.startsWith('ML-KEM') &&
        (inspection.recipientOid !== kemOids[alg] ||
          inspection.kdfOid !== '1.2.840.113549.1.9.16.3.28' ||
          inspection.wrapOid !==
            (cipher === 'aes-128-gcm' && !aes256Wrap
              ? '2.16.840.1.101.3.4.1.5'
              : '2.16.840.1.101.3.4.1.45'))
      ) {
        throw new Error(
          'CMS recipient does not match the selected ML-KEM / HKDF-SHA256 / AES-wrap sample profile'
        )
      }
      setResult((prev) => ({ ...prev, enveloped: e.enveloped, inspection }))
      op.done(`Enveloped — ${e.enveloped.length} B (.p7m)`)

      op = beginOp('Decrypting via recipient key…')
      setStage('decrypt')
      const d = await svc.decrypt({
        enveloped: e.enveloped,
        recipientCertId: certId,
        recipientKeyId: keyId,
        useHsm,
      })
      setResult((prev) => ({
        ...prev,
        decryptOk: d.ok,
        decryptPayload: d.payload,
        decryptStderr: d.stderrTail,
      }))
      if (!d.ok) throw new Error(d.stderrTail || 'Sample decryption failed')
      const expected = new TextEncoder().encode(payload)
      if (
        !d.payload ||
        d.payload.length !== expected.length ||
        d.payload.some((byte, i) => byte !== expected[i])
      ) {
        setResult((prev) => ({ ...prev, decryptOk: false }))
        throw new Error('Recovered sample bytes do not match the original payload')
      }
      op.done('Sample plaintext recovered and matched')

      setStage('done')
    } catch (err) {
      op.fail(err)
      setError(err instanceof Error ? err.message : String(err))
      setStage('error')
    } finally {
      runningRef.current = false
    }
  }

  const decryptedText = useMemo(() => {
    if (!result.decryptPayload) return ''
    try {
      return new TextDecoder().decode(result.decryptPayload)
    } catch {
      return '<binary>'
    }
  }, [result.decryptPayload])

  const sizes = {
    keyBytes: result.keyPem?.length ?? 0,
    certBytes: result.certPem?.length ?? 0,
    envBytes: result.enveloped?.length ?? 0,
  }

  const displayed = result.inputs ?? { alg, cipher, payload, useHsm }
  const displayedNeedsCa = isKemOnlyAlg(displayed.alg)
  const stale = Boolean(
    result.inputs &&
    (alg !== displayed.alg ||
      cipher !== displayed.cipher ||
      payload !== displayed.payload ||
      useHsm !== displayed.useHsm)
  )
  const busy = stage !== 'idle' && stage !== 'done' && stage !== 'error'

  return (
    <div className="space-y-4">
      <header className="space-y-1">
        <h2 className="type-section-title flex items-center gap-2">
          <Lock size={18} className="text-primary" />
          ML-KEM CMS encrypt + decrypt (end-to-end)
        </h2>
        <p className="text-sm text-muted-foreground">
          Runs the full <code className="rounded bg-muted px-1 py-0.5 text-xs">genpkey</code> →{' '}
          <code className="rounded bg-muted px-1 py-0.5 text-xs">req -x509</code> →{' '}
          <code className="rounded bg-muted px-1 py-0.5 text-xs">cms -encrypt</code> →{' '}
          <code className="rounded bg-muted px-1 py-0.5 text-xs">cms -decrypt</code> pipeline. With
          AES-GCM, inspect AuthEnvelopedData; with AES-CBC, inspect EnvelopedData. ML-KEM recipients
          use KEMRecipientInfo (RFC 9629 / RFC 9936). GCM checks authenticated encryption; CBC alone
          does not. Neither identifies the sender. The RSA sample uses OAEP SHA-256 and MGF1-SHA-256
          with an empty label.
        </p>
      </header>

      <div className="rounded-xl border border-border bg-card space-y-3 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">Recipient algorithm</span>
            <fieldset disabled={busy}>
              <FilterDropdown
                items={KEM_ALG_CHOICES}
                selectedId={alg}
                onSelect={(id) => {
                  if (!runningRef.current && KEM_ALG_CHOICES.includes(id as CmsAlg))
                    setAlg(id as CmsAlg)
                }}
                size="sm"
              />
            </fieldset>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">CEK cipher</span>
            <fieldset disabled={busy}>
              <FilterDropdown
                items={CIPHER_CHOICES}
                selectedId={cipher}
                onSelect={(id) => {
                  if (!runningRef.current && CIPHER_CHOICES.includes(id as CmsCipher))
                    setCipher(id as CmsCipher)
                }}
                size="sm"
              />
            </fieldset>
          </div>
          <label
            className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium transition-colors max-md:min-h-touch ${
              providerReady
                ? useHsm
                  ? 'border-status-success/40 bg-status-success/10 text-status-success cursor-pointer'
                  : 'border-border bg-card cursor-pointer hover:bg-muted/40'
                : 'border-border bg-muted/30 text-muted-foreground cursor-not-allowed opacity-60'
            }`}
          >
            <input
              type="checkbox"
              checked={useHsm}
              disabled={!providerReady || busy}
              onChange={(e) => setUseHsmIntent(e.target.checked)}
              className="h-3 w-3"
            />
            <Lock size={12} />
            Use HSM key
          </label>
          <span className="type-small text-muted-foreground">
            {providerReady
              ? 'Recipient key stays inside softhsmv3; decapsulate routed via pkcs11-provider'
              : 'HSM provider not initialised; initialise it in the Live HSM Provider step first'}
          </span>
          <Button onClick={run} disabled={busy} variant="default" size="sm" className="gap-1.5">
            {busy ? (
              <>
                <RefreshCw size={14} className="animate-spin" />
                Running {stage}…
              </>
            ) : (
              <>
                <Lock size={14} />
                Encrypt + Decrypt
              </>
            )}
          </Button>
          {(stage === 'done' || stage === 'error') && (
            <Button className="max-md:min-h-touch" onClick={reset} variant="ghost" size="sm">
              Clear
            </Button>
          )}
        </div>

        <label htmlFor="mlkem-encrypt-payload" className="flex flex-col gap-1">
          <span className="text-xs font-medium text-muted-foreground">Payload</span>
          <Textarea
            id="mlkem-encrypt-payload"
            value={payload}
            onChange={(e) => setPayload(e.target.value)}
            disabled={busy}
            rows={4}
            className="font-mono text-xs"
          />
        </label>

        {stale && (
          <p role="status" className="text-sm text-status-warning">
            Inputs changed—run again. Retained outputs below belong to the original inputs.
          </p>
        )}
        {logEntries.length > 0 && <WorkshopOperationLog entries={logEntries} />}

        {error && <ToolOutput label="Email encryption" state="error" error={error} onRetry={run} />}
      </div>

      {(stage !== 'idle' || result.keyPem || result.caKeyPem) && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {displayedNeedsCa && (
            <>
              <StageCard
                icon={<KeyIcon size={14} />}
                title="Issuer CA key (ML-DSA-65)"
                done={Boolean(result.caKeyPem)}
                running={stage === 'ca-key'}
              >
                <p className="type-small italic">
                  {displayed.alg} can't self-sign — a PQ signing CA issues Bob's cert (RFC 9935
                  path).
                </p>
              </StageCard>
              <StageCard
                icon={<ShieldCheck size={14} />}
                title="Issuer CA cert (self-signed)"
                done={Boolean(result.caCertPem)}
                running={stage === 'ca-cert'}
              >
                {result.caCertPem ? <KVRow label="Subject" value="/CN=PQC Workshop CA" /> : null}
                {result.caCertPem ? <KVRow label="Validity" value="730 days" /> : null}
              </StageCard>
            </>
          )}
          <StageCard
            icon={<KeyIcon size={14} />}
            title="Recipient key pair"
            done={Boolean(result.keyPem)}
            running={stage === 'genkey'}
          >
            {result.keyPem ? <KVRow label="Algorithm" value={displayed.alg} /> : null}
            {result.keyPem ? (
              <KVRow label="Mode" value={displayed.useHsm ? 'HSM (pkcs11:)' : 'Software (PEM)'} />
            ) : null}
            {result.keyPem ? (
              <KVRow
                label="Private key"
                value={displayed.useHsm ? 'resident in softhsmv3' : `${sizes.keyBytes} chars (PEM)`}
              />
            ) : null}
          </StageCard>

          <StageCard
            icon={<ShieldCheck size={14} />}
            title={displayedNeedsCa ? "Bob's KEM cert (CA-issued)" : "Bob's self-signed cert"}
            done={Boolean(result.certPem)}
            running={stage === 'mkcert'}
          >
            {result.certPem ? <KVRow label="Subject" value="/CN=Bob/O=PQC Workshop/C=US" /> : null}
            {result.certPem ? (
              <KVRow label="Issuer" value={displayedNeedsCa ? '/CN=PQC Workshop CA' : 'self'} />
            ) : null}
            {result.certPem ? <KVRow label="Validity" value="365 days" /> : null}
            {result.certPem ? (
              <KVRow label="Size" value={`${sizes.certBytes} chars (PEM)`} />
            ) : null}
          </StageCard>

          <StageCard
            icon={<Lock size={14} />}
            title={`CMS ${result.inspection?.contentType ?? 'container (not inspected)'} (.p7m)`}
            done={Boolean(result.enveloped)}
            running={stage === 'encrypt'}
          >
            {result.enveloped ? <KVRow label="Recipient" value={displayed.alg} /> : null}
            {result.enveloped ? <KVRow label="CEK cipher" value={displayed.cipher} /> : null}
            {result.inspection ? (
              <>
                <KVRow label="Content type OID" value={result.inspection.contentTypeOid} />
                <KVRow label="Cipher OID" value={result.inspection.cipherOid} />
                <KVRow label="Recipient format" value={result.inspection.recipient} />
                <KVRow label="Recipient algorithm OID" value={result.inspection.recipientOid} />
                {result.inspection.oaepHashOid && (
                  <KVRow label="OAEP hash OID" value={result.inspection.oaepHashOid} />
                )}
                {result.inspection.mgfHashOid && (
                  <KVRow label="MGF1 hash OID" value={result.inspection.mgfHashOid} />
                )}
                {result.inspection.kdfOid && (
                  <KVRow label="KDF OID" value={result.inspection.kdfOid} />
                )}
                {result.inspection.wrapOid && (
                  <KVRow label="Key wrap OID" value={result.inspection.wrapOid} />
                )}
              </>
            ) : null}
            {result.enveloped ? <KVRow label="Size" value={`${sizes.envBytes} B`} /> : null}
            {result.enveloped && (
              <Expander compact title="Show S/MIME envelope (.eml)" className="mt-2">
                <pre className="mt-1 max-h-48 max-w-full overflow-auto whitespace-pre-wrap break-all rounded bg-muted/30 p-1.5 font-mono type-code leading-tight">
                  {smimeEnvelopeEncrypted(
                    result.enveloped,
                    {
                      subject: 'PQC workshop encrypted message',
                    },
                    result.inspection?.contentType
                  )}
                </pre>
              </Expander>
            )}
          </StageCard>

          <StageCard
            icon={<Unlock size={14} />}
            title="Decrypt"
            done={stage === 'done' && result.decryptOk === true}
            running={stage === 'decrypt'}
          >
            {result.decryptOk === true && (
              <>
                <Verdict
                  word="Pass"
                  detail={`Plaintext recovered via ${displayed.useHsm ? 'HSM' : 'software'} key`}
                />
                <KVRow
                  label="Payload"
                  value={`${result.decryptPayload?.length ?? 0} B recovered`}
                />
                {decryptedText && (
                  <Expander compact title="Show recovered plaintext" className="mt-2">
                    <pre className="mt-1 max-h-40 max-w-full overflow-auto whitespace-pre-wrap break-words rounded bg-muted/30 p-1.5 font-mono type-code leading-tight">
                      {decryptedText}
                    </pre>
                  </Expander>
                )}
              </>
            )}
            {result.decryptOk === false && (
              <>
                <Verdict word="Fail" detail="Decryption failed" />
                {result.decryptStderr && (
                  <pre className="mt-1 max-h-32 max-w-full overflow-auto whitespace-pre-wrap break-words rounded bg-muted/30 p-1.5 font-mono type-code leading-tight">
                    {result.decryptStderr}
                  </pre>
                )}
              </>
            )}
            {result.decryptOk === undefined && stage !== 'decrypt' && (
              <div className="text-xs text-muted-foreground">Pending — encrypt first.</div>
            )}
          </StageCard>
        </div>
      )}

      <p className="type-small text-muted-foreground">
        <Mail size={11} className="mr-1 inline" />
        This sample MIME wrapper uses the inspected CMS content type (RFC 8551). Compatibility
        depends on the recipient client's exact CMS algorithms and version; passing this workshop
        does not establish mail-client support or sender identity.
      </p>
    </div>
  )
}

function StageCard({
  icon,
  title,
  done,
  running,
  children,
}: {
  icon: React.ReactNode
  title: string
  done: boolean
  running: boolean
  children: React.ReactNode
}) {
  const tone = done
    ? 'border-status-success/30 bg-status-success/5'
    : running
      ? 'border-primary/40 bg-primary/5'
      : 'border-border bg-card/50'
  const statusIcon = done ? (
    <CheckCircle2 size={12} className="text-status-success" />
  ) : running ? (
    <RefreshCw size={12} className="animate-spin text-primary" />
  ) : null
  return (
    <div className={`min-w-0 space-y-1.5 rounded-md border p-3 ${tone}`}>
      <div className="flex items-center justify-between text-xs font-semibold text-foreground">
        <span className="flex items-center gap-1.5">
          {icon}
          {title}
        </span>
        {statusIcon}
      </div>
      <div className="space-y-1 type-small text-muted-foreground">{children}</div>
    </div>
  )
}

function KVRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 justify-between gap-2">
      <span className="text-muted-foreground">{label}</span>
      <span className="min-w-0 break-all text-right font-mono text-foreground">{value}</span>
    </div>
  )
}
