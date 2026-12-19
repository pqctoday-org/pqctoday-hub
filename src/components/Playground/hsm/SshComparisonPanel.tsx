// SPDX-License-Identifier: AGPL-3.0-only
//
// SshComparisonPanel — side-by-side classical vs PQC SSH handshake results.

import {
  CheckCircle,
  XCircle,
  ShieldCheck,
  ShieldAlert,
  Terminal,
  ExternalLink,
} from 'lucide-react'
import { SshOperationChecks } from './SshOperationChecks'
import { isClassicalHostKey } from '@/wasm/openssh-real'
import type { SshHandshakeResult } from '@/wasm/openssh'

interface Props {
  classical?: SshHandshakeResult
  pqc?: SshHandshakeResult
}

const SPEC_CITATIONS = [
  { label: 'RFC 4253 (SSH Transport)', href: 'https://www.rfc-editor.org/rfc/rfc4253' },
  { label: 'RFC 4252 (SSH Auth)', href: 'https://www.rfc-editor.org/rfc/rfc4252' },
  { label: 'RFC 8731 (curve25519-sha256)', href: 'https://www.rfc-editor.org/rfc/rfc8731' },
  {
    label: 'RFC 10042 (SSH PQ/T Hybrid KEX)',
    href: 'https://www.rfc-editor.org/rfc/rfc10042',
  },
  {
    label: 'RFC 9941 (sntrup761x25519-sha512)',
    href: 'https://www.rfc-editor.org/rfc/rfc9941',
  },
  {
    label: 'draft-sfluhrer-ssh-mldsa-08',
    href: 'https://datatracker.ietf.org/doc/draft-sfluhrer-ssh-mldsa/',
  },
  {
    label: 'draft-harrison-sshm-mlkem-04',
    href: 'https://datatracker.ietf.org/doc/draft-harrison-sshm-mlkem/',
  },
  {
    label: 'draft-ietf-sshm-composite-sigs-01',
    href: 'https://datatracker.ietf.org/doc/draft-ietf-sshm-composite-sigs/',
  },
  { label: 'FIPS 204 (ML-DSA)', href: 'https://doi.org/10.6028/NIST.FIPS.204' },
  { label: 'FIPS 186-5 (ECDSA)', href: 'https://doi.org/10.6028/NIST.FIPS.186-5' },
  { label: 'RFC 8032 (Ed25519)', href: 'https://www.rfc-editor.org/rfc/rfc8032' },
  {
    label: 'BSI TR-02102-4',
    href: 'https://www.bsi.bund.de/SharedDocs/Downloads/EN/BSI/Publications/TechGuidelines/TG02102/BSI-TR-02102-4.html',
  },
  {
    label: 'PKCS#11 v3.2 (OASIS)',
    href: 'https://docs.oasis-open.org/pkcs11/pkcs11-spec/v3.2/os/pkcs11-spec-v3.2-os.html',
  },
]

function SizeBar({ bytes, max, className }: { bytes: number; max: number; className?: string }) {
  const pct = max > 0 ? Math.min(100, (bytes / max) * 100) : 0
  return (
    <div className="flex items-center gap-2 text-xs font-mono">
      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${className ?? 'bg-primary'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-muted-foreground w-16 text-right">{bytes.toLocaleString()} B</span>
    </div>
  )
}

function Pill({ ok, label }: { ok?: boolean; label: string }) {
  if (ok === undefined)
    return (
      <span className="inline-flex items-center gap-1 type-code font-mono px-2 py-0.5 rounded border border-border bg-muted/40 text-muted-foreground">
        ? {label}
      </span>
    )
  return ok ? (
    <span className="inline-flex items-center gap-1 type-code font-mono px-2 py-0.5 rounded border border-status-success/30 bg-status-success/10 text-status-success">
      <CheckCircle className="h-3 w-3" /> {label}
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 type-code font-mono px-2 py-0.5 rounded border border-status-error/30 bg-status-error/10 text-status-error">
      <XCircle className="h-3 w-3" /> {label}
    </span>
  )
}

function LegCard({
  title,
  result,
  isPqc,
  maxPubBytes,
  maxSigBytes,
  maxKexBytes,
}: {
  title: string
  result?: SshHandshakeResult
  isPqc: boolean
  maxPubBytes: number
  maxSigBytes: number
  maxKexBytes: number
}) {
  const accent = isPqc
    ? {
        bar: 'from-primary to-accent',
        text: 'text-primary',
        ring: 'border-primary/20',
        bar2: 'bg-primary/80',
      }
    : {
        bar: 'from-destructive to-status-warning',
        text: 'text-destructive',
        ring: 'border-destructive/20',
        bar2: 'bg-destructive/60',
      }
  const Icon = isPqc ? ShieldCheck : ShieldAlert
  // Describe the retained run, never the currently selected controls.
  const realResult = result?.token_module === 'softhsmv3 (WASM, embedded — real OpenSSH)'
  const modeledResult = result?.token_module === 'softhsmv3 (WASM)'

  if (!result) {
    return (
      <div className={`glass-panel p-5 relative overflow-hidden ${accent.ring}`}>
        <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${accent.bar}`} />
        <div className="flex items-center gap-2 mb-3">
          <Icon className={`w-4 h-4 ${accent.text}`} />
          <h4 className={`type-block-title ${accent.text}`}>{title}</h4>
        </div>
        <p className="text-xs text-muted-foreground italic">
          Not executed — click the matching run button above.
        </p>
      </div>
    )
  }

  if (result.error && !result.connection_ok) {
    return (
      <div className="glass-panel p-5 relative overflow-hidden border-status-error/20">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-status-error to-status-warning" />
        <div className="flex items-center gap-2 mb-3">
          <XCircle className="w-4 h-4 text-status-error" />
          <h4 className="type-block-title text-status-error">{title}</h4>
        </div>
        <p className="text-xs text-status-error font-mono">{result.error}</p>
        <SshOperationChecks checks={result.operation_checks} />
      </div>
    )
  }

  return (
    <div className={`glass-panel p-5 relative overflow-hidden ${accent.ring}`}>
      <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${accent.bar}`} />
      <div className="flex items-center gap-2 mb-4">
        <Icon className={`w-4 h-4 ${accent.text}`} />
        <h4 className={`type-block-title ${accent.text}`}>{title}</h4>
        <div className="ml-auto flex flex-wrap gap-1">
          {realResult ? (
            <>
              <Pill ok={result.connection_ok} label="connected" />
              <Pill ok={result.pkcs11_host_backed} label="pkcs11 host" />
              <Pill ok={result.pkcs11_client_backed} label="pkcs11 client" />
              <Pill ok={result.quantum_safe} label="quantum-safe" />
            </>
          ) : (
            <span className="type-small text-muted-foreground">
              {modeledResult
                ? 'Modeled operation trace — connection/authentication not assessed'
                : 'Result origin unclassified — connection/authentication not assessed'}
            </span>
          )}
        </div>
      </div>

      {!realResult && (
        <p className="text-xs text-muted-foreground mb-3">
          {modeledResult
            ? 'Modeled packet names, including USERAUTH_SUCCESS, are illustrative sequence labels, not observed authentication results. Individual key and signature operations do not establish a connection.'
            : 'The origin of this retained result is not recognized. Its flags are not presented as a confirmed connection or authentication result.'}
          {modeledResult &&
            !result.operation_checks &&
            ' This retained result has no executed peer/check receipt.'}
        </p>
      )}
      <SshOperationChecks checks={result.operation_checks} />
      <dl className="space-y-2 text-xs">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">KEX</dt>
          <dd className="font-mono text-foreground text-right">{result.kex_algorithm}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Host key</dt>
          <dd className="font-mono text-foreground text-right">{result.host_key_algorithm}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">
            {realResult ? 'Client auth' : 'Client signing algorithm'}
          </dt>
          <dd className="font-mono text-foreground text-right">{result.client_auth_algorithm}</dd>
        </div>
      </dl>
      {/* Wave A (2026-09-18): the size bars are not name/value pairs, so they
          live outside the <dl> (axe `definition-list`). */}
      <div className="space-y-2 text-xs">
        <div className="pt-2 space-y-1.5">
          <p className="text-muted-foreground font-medium">Host pubkey</p>
          <SizeBar bytes={result.host_pubkey_bytes} max={maxPubBytes} className={accent.bar2} />
        </div>
        <div className="space-y-1.5">
          <p className="text-muted-foreground font-medium">Client pubkey</p>
          <SizeBar bytes={result.client_pubkey_bytes} max={maxPubBytes} className={accent.bar2} />
        </div>
        <div className="space-y-1.5">
          <p className="text-muted-foreground font-medium">Host signature</p>
          <SizeBar bytes={result.host_sig_bytes} max={maxSigBytes} className={accent.bar2} />
        </div>
        <div className="space-y-1.5">
          <p className="text-muted-foreground font-medium">Client signature</p>
          <SizeBar bytes={result.client_sig_bytes} max={maxSigBytes} className={accent.bar2} />
        </div>
        <div className="space-y-1.5">
          <p className="text-muted-foreground font-medium">KEX init share</p>
          <SizeBar bytes={result.kex_share_bytes} max={maxKexBytes} className={accent.bar2} />
        </div>
        <div className="space-y-1.5">
          <p className="text-muted-foreground font-medium">KEX reply share</p>
          <SizeBar bytes={result.kex_reply_share_bytes} max={maxKexBytes} className={accent.bar2} />
        </div>

        {result.token_module && (
          <div className="flex justify-between gap-4 pt-1">
            <span className="text-muted-foreground">Token</span>
            <span className="font-mono text-muted-foreground text-right truncate">
              {result.token_module}
            </span>
          </div>
        )}

        <div className="pt-2 border-t border-border/30 space-y-1">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground text-xs">
              {realResult ? 'Auth wall-time' : 'Sample operation wall-time'}
            </span>
            <span className="font-mono text-foreground text-xs">
              {result.auth_ms.toFixed(1)} ms
            </span>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 type-code text-muted-foreground font-mono">
            <span>keygen: {result.keygen_ms.toFixed(1)} ms</span>
            <span>kex: {result.kex_ms.toFixed(1)} ms</span>
            <span>host sig: {result.host_sig_ms.toFixed(1)} ms</span>
            <span>client sig: {result.client_sig_ms.toFixed(1)} ms</span>
          </div>
        </div>
      </div>
    </div>
  )
}

/** The key exchange of a run, in words. */
function describeKex(kex: string): string {
  if (kex.startsWith('sntrup761')) return 'a Streamlined NTRU Prime and X25519 hybrid (RFC 9941)'
  if (/^mlkem\d+-sha\d+$/.test(kex)) return 'ML-KEM alone (FIPS 203)'
  if (kex.startsWith('mlkem')) return 'an ML-KEM and elliptic-curve hybrid (RFC 10042)'
  return kex
}

/** What the post-quantum run changed against the classical one, from the two results. */
export function migrationSummary(classical: SshHandshakeResult, pqc: SshHandshakeResult): string {
  const host = pqc.host_key_algorithm
  const bytes = (n: number) => `${n.toLocaleString()} B`
  const kexPart = `This run replaces the classical key exchange with ${describeKex(pqc.kex_algorithm)}.`
  const tokenPart =
    'Host and client signatures are made by C_Sign in softhsmv3, so the private keys stay in the token.'
  if (isClassicalHostKey(host)) {
    return `${kexPart} The host and client keys are still classical (${host}), so recorded traffic is protected but sign-in is not: an attacker with a quantum computer could forge these signatures. ${tokenPart}`
  }
  const family = host.includes('slh-dsa')
    ? 'SLH-DSA (FIPS 205, hash-based)'
    : host === 'ssh-mldsa44-ed25519'
      ? 'ML-DSA-44 (FIPS 204, lattice-based) combined with Ed25519'
      : 'ML-DSA (FIPS 204, lattice-based)'
  const ratio = (pqc.host_sig_bytes / Math.max(classical.host_sig_bytes, 1)).toFixed(1)
  return `${kexPart} Signatures move from ${classical.host_key_algorithm} to ${host}, which is ${family}. Each public key goes from ${bytes(classical.host_pubkey_bytes)} to ${bytes(pqc.host_pubkey_bytes)}, and each host signature from ${bytes(classical.host_sig_bytes)} to ${bytes(pqc.host_sig_bytes)}, ${ratio} times the size. ${tokenPart}`
}

export function SshComparisonPanel({ classical, pqc }: Props) {
  const maxPubBytes = Math.max(
    classical?.host_pubkey_bytes ?? 0,
    classical?.client_pubkey_bytes ?? 0,
    pqc?.host_pubkey_bytes ?? 1952,
    pqc?.client_pubkey_bytes ?? 1952,
    32
  )
  const maxSigBytes = Math.max(
    classical?.host_sig_bytes ?? 0,
    classical?.client_sig_bytes ?? 0,
    pqc?.host_sig_bytes ?? 3309,
    pqc?.client_sig_bytes ?? 3309,
    64
  )
  const maxKexBytes = Math.max(
    classical?.kex_share_bytes ?? 0,
    classical?.kex_reply_share_bytes ?? 0,
    pqc?.kex_share_bytes ?? 1216,
    pqc?.kex_reply_share_bytes ?? 1120,
    36
  )

  // The PQC leg's host key can now be ML-DSA (2,420–4,627 B signatures) or
  // any of 8 SLH-DSA parameter sets (7,856–49,856 B) — reflect the actual
  // combo once a run exists instead of a hardcoded "ML-DSA-65" title that
  // would misdescribe an SLH-DSA run. Falls back to the pre-run default combo
  // shown in the idle placeholder card.
  const pqcTitle = pqc
    ? `PQC (${pqc.host_key_algorithm} + ${pqc.kex_algorithm})`
    : 'PQC (ML-DSA-65 + ML-KEM-768 × X25519)'

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Terminal className="w-4 h-4 text-muted-foreground" />
        <h3 className="type-block-title">SSH sample operations and handshake telemetry</h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <LegCard
          title="Classical (ecdsa-nistp256 + curve25519)"
          result={classical}
          isPqc={false}
          maxPubBytes={maxPubBytes}
          maxSigBytes={maxSigBytes}
          maxKexBytes={maxKexBytes}
        />
        <LegCard
          title={pqcTitle}
          result={pqc}
          isPqc={true}
          maxPubBytes={maxPubBytes}
          maxSigBytes={maxSigBytes}
          maxKexBytes={maxKexBytes}
        />
      </div>

      {/* Spec citations */}
      <div className="flex flex-wrap gap-2 pt-1">
        {SPEC_CITATIONS.map((c) => (
          <a
            key={c.href}
            href={c.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 type-code font-mono px-2 py-0.5 rounded border border-border bg-muted/30 text-muted-foreground hover:text-foreground hover:border-border/80 transition-colors"
          >
            <ExternalLink className="h-2.5 w-2.5" />
            {c.label}
          </a>
        ))}
      </div>

      {/* Migration analysis: once both legs have run it describes those two runs. */}
      {classical && pqc && !classical.error && !pqc.error ? (
        <p className="text-xs text-muted-foreground leading-relaxed">
          {migrationSummary(classical, pqc)}
        </p>
      ) : (
        <p className="text-xs text-muted-foreground leading-relaxed">
          Migrating SSH to post-quantum cryptography replaces classical key exchange (ECDH /
          Curve25519) with a hybrid or ML-KEM-only exchange, and classical signatures (ECDSA /
          Ed25519) with ML-DSA (FIPS 204) or SLH-DSA (FIPS 205) signatures — run the classical and
          PQC handshakes above to see the exact byte-size deltas for your selected combo. Both
          operations are delegated to softhsmv3 via PKCS#11 v3.2 C_Sign, ensuring private key
          material never leaves the token boundary.
        </p>
      )}
    </div>
  )
}
