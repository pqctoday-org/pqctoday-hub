// SPDX-License-Identifier: AGPL-3.0-only
//
// LiveSshHandshakeRunner — runs the same softhsmv3-driven SSH handshake the
// playground tool uses (sshEngine), and overlays the live byte-counts on the
// static spec values shown in the parent simulator. Wraps itself in a local
// HsmProvider so the Learn module doesn't need to share the playground's
// provider tree.

import { useCallback, useEffect, useRef, useState } from 'react'
import { Play, RotateCcw, ShieldCheck, ShieldAlert, AlertCircle, ExternalLink } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { HsmProvider, useHsmContext } from '@/components/Playground/hsm/HsmContext'
import { sshEngine, type SshHandshakeResult, type SshHostKeyAlg } from '@/wasm/openssh'
import { SshOperationChecks } from '@/components/Playground/hsm/SshOperationChecks'
import { translateCryptoError } from '@/utils/cryptoErrorHint'
import {
  SSH_KEX_SIZES,
  type SSHAuthKeyType,
  type SSHKexAlgorithm,
} from '@/components/PKILearning/common/protocolHandshakes/sshConstants'
import { RoleButton } from '@/components/grammar'

interface Props {
  algorithm: SSHKexAlgorithm
  /** Host and user key type chosen in the parent simulator. */
  hostKey: SSHAuthKeyType
}

/** The key the token sample signs with, and why when it differs from the choice.
 *  The classical sample only has Ed25519, and the engine has no composite signature. */
function sampleSigningKey(
  algo: SSHKexAlgorithm,
  chosen: SSHAuthKeyType
): { key: SshHostKeyAlg; reason?: string } {
  if (algo === 'curve25519-sha256') {
    return chosen === 'ssh-ed25519'
      ? { key: chosen }
      : { key: 'ssh-ed25519', reason: 'The classical sample can only sign with ssh-ed25519.' }
  }
  if (chosen === 'ssh-mldsa44-ed25519') {
    return {
      key: 'ssh-mldsa-44',
      reason:
        'The sample cannot make the composite ssh-mldsa44-ed25519 signature, so it uses the same ML-DSA parameter set on its own.',
    }
  }
  return { key: chosen }
}

/** Share names as each spec writes them: RFC 8731 uses Q_C / Q_S; RFC 10042 and
 *  the ML-KEM-only draft use C_INIT / S_REPLY. */
function shareLabels(classical: boolean): { client: string; server: string } {
  return classical
    ? { client: 'Client share (Q_C)', server: 'Server share (Q_S)' }
    : { client: 'Client share (C_INIT)', server: 'Server share (S_REPLY)' }
}

function CompareCell({
  label,
  spec,
  live,
  unit = 'B',
}: {
  label: string
  /** Omitted for measurements the spec has no value for (wall-time). */
  spec?: number
  live: number | null
  unit?: string
}) {
  const matches = live !== null && live === spec
  return (
    <div className="rounded bg-muted/20 p-2.5 space-y-0.5">
      <p className="type-eyebrow text-muted-foreground">{label}</p>
      {spec !== undefined && (
        <p className="text-sm font-mono text-foreground">
          {spec.toLocaleString()} {unit}
          <span className="type-code text-muted-foreground"> spec</span>
        </p>
      )}
      {live !== null &&
        (spec === undefined ? (
          <p className="text-sm font-mono text-foreground">
            {live.toLocaleString()} {unit}
            <span className="type-code text-muted-foreground"> sample</span>
          </p>
        ) : (
          <p
            className={`text-xs font-mono ${matches ? 'text-status-success' : 'text-status-warning'}`}
          >
            {matches ? '✓' : '≠'} {live.toLocaleString()} {unit}
            <span className="type-code"> sample</span>
          </p>
        ))}
    </div>
  )
}

function RunnerInner({ algorithm, hostKey }: Props) {
  const { moduleRef, hSessionRef, isReady, autoInit } = useHsmContext()
  const [phase, setPhase] = useState<'idle' | 'initializing' | 'running' | 'done' | 'error'>('idle')
  const [result, setResult] = useState<SshHandshakeResult | null>(null)
  const [errorMsg, setErrorMsg] = useState<string>()

  const runGeneration = useRef(0)
  const signing = sampleSigningKey(algorithm, hostKey)
  const sizes = SSH_KEX_SIZES.find((s) => s.id === algorithm)

  // Reset live result whenever the user picks a different algorithm or key type.
  useEffect(() => {
    runGeneration.current++
    setResult(null)
    setErrorMsg(undefined)
    setPhase('idle')
  }, [algorithm, hostKey])

  const run = useCallback(async () => {
    // The token sample has no sntrup761 KEM.
    if (algorithm === 'sntrup761x25519-sha512') return
    const generation = ++runGeneration.current
    setResult(null)
    setErrorMsg(undefined)
    sshEngine.terminate()

    try {
      if (!isReady || !moduleRef.current || !hSessionRef.current) {
        setPhase('initializing')
        const ok = await autoInit('rust')
        if (!ok || !moduleRef.current || !hSessionRef.current) {
          throw new Error('softhsmv3 initialization failed')
        }
      }
      if (generation !== runGeneration.current) return
      sshEngine.bindHsm({ module: moduleRef.current, hSession: hSessionRef.current })
      setPhase('running')
      const r = await sshEngine.runHandshake({ kex: algorithm, hostKey: signing.key })
      if (generation !== runGeneration.current) return
      // The engine reports a failed handshake in the result, not by throwing.
      if (!r.connection_ok && !r.operation_checks)
        throw new Error(r.error ?? 'SSH handshake failed')
      setResult(r)
      setPhase('done')
    } catch (err) {
      if (generation !== runGeneration.current) return
      setErrorMsg(translateCryptoError(err instanceof Error ? err.message : String(err)))
      setPhase('error')
    }
  }, [algorithm, autoInit, hSessionRef, isReady, moduleRef, signing.key])

  const handleReset = useCallback(() => {
    runGeneration.current++
    sshEngine.terminate()
    setResult(null)
    setErrorMsg(undefined)
    setPhase('idle')
  }, [])

  if (!sizes) return null

  if (algorithm === 'sntrup761x25519-sha512') {
    return (
      <div className="rounded-lg border border-border/40 bg-muted/30 p-4 space-y-2">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-muted-foreground" />
          <h3 className="type-block-title">Live execution unavailable</h3>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          The byte sizes shown above come from{' '}
          <span className="font-mono text-foreground">{sizes.id}</span>&apos;s spec (RFC 9941). This
          step&apos;s token sample has no sntrup761 KEM, so it cannot run the method here. The PQC
          SSH Simulator in the Playground runs it in the real OpenSSH 10.6p2 program. Pick any other
          method above to run a token-operation sample.
        </p>
        <Link
          to="/playground/pqc-ssh-sim"
          className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
        >
          <ExternalLink className="w-3 h-3" /> Open the full playground tool
        </Link>
      </div>
    )
  }

  const isRunning = phase === 'initializing' || phase === 'running'
  const labels = shareLabels(algorithm === 'curve25519-sha256')
  const runLabel =
    phase === 'initializing'
      ? 'Initializing softhsmv3…'
      : phase === 'running'
        ? 'Running token operations…'
        : 'Run token-operation sample'

  return (
    <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 space-y-3">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-primary" />
          <div>
            <h3 className="type-block-title">Modeled SSH operation sample</h3>
            <p className="type-small text-muted-foreground mt-0.5">
              Same softhsmv3-driven engine the{' '}
              <Link
                to="/playground/pqc-ssh-sim"
                className="text-primary hover:underline inline-flex items-center gap-0.5"
              >
                playground tool
                <ExternalLink className="w-2.5 h-2.5" />
              </Link>{' '}
              uses for modeled runs. Its output combines actual token operations with modeled
              message-size accounting; it does not establish a network connection or full SSH
              authentication.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <RoleButton
            emphasis="primary"
            dense
            onClick={run}
            disabled={isRunning}
            aria-label="Run SSH token-operation sample"
          >
            <Play className="w-3 h-3 mr-1" /> {runLabel}
          </RoleButton>
          <Button
            className="max-md:min-w-touch"
            size="sm"
            variant="outline"
            onClick={handleReset}
            disabled={isRunning}
            aria-label="Reset the operation sample"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <p className="type-small text-muted-foreground">
        Signing key in this sample: <span className="font-mono text-foreground">{signing.key}</span>
        .{signing.reason ? ` ${signing.reason}` : null}
      </p>

      {(errorMsg || result?.error) && (
        <div className="flex items-start gap-2 px-2.5 py-1.5 rounded bg-status-error/10 border border-status-error/30 text-status-error text-xs">
          <AlertCircle className="w-3 h-3 shrink-0 mt-0.5" />
          <span className="font-mono">{errorMsg || result?.error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <CompareCell
          label={labels.client}
          spec={sizes.publicKeyBytes}
          live={result?.kex_share_bytes ?? null}
        />
        <CompareCell
          label={labels.server}
          spec={sizes.ciphertextOrShareBytes}
          live={result?.kex_reply_share_bytes ?? null}
        />
        <CompareCell
          label="Sample operation wall-time"
          live={result ? Math.round(result.auth_ms) : null}
          unit="ms"
        />
      </div>

      <SshOperationChecks checks={result?.operation_checks} />
      {result && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 type-small text-muted-foreground">
          <div className="rounded bg-muted/30 p-2">
            <p>keygen: {result.keygen_ms.toFixed(1)} ms</p>
          </div>
          <div className="rounded bg-muted/30 p-2">
            <p>kex: {result.kex_ms.toFixed(1)} ms</p>
          </div>
          <div className="rounded bg-muted/30 p-2">
            <p>host sig: {result.host_sig_ms.toFixed(1)} ms</p>
          </div>
          <div className="rounded bg-muted/30 p-2">
            <p>client sig: {result.client_sig_ms.toFixed(1)} ms</p>
          </div>
        </div>
      )}

      <p className="type-small text-muted-foreground italic">
        Spec sizes from{' '}
        <span className="font-mono text-foreground break-all">
          src/components/PKILearning/common/protocolHandshakes/sshConstants.ts
        </span>
        . Live values come from the shared <span className="font-mono">sshEngine</span> (
        <span className="font-mono">src/wasm/openssh.ts</span>) — the displayed values combine token
        output with modeled size and timing accounting. The executed checks compare peer secrets and
        verify the sample signatures; they do not establish a complete SSH transcript, network
        connection or user authorization.
      </p>
    </div>
  )
}

export function LiveSshHandshakeRunner(props: Props) {
  return (
    <HsmProvider>
      <RunnerInner {...props} />
    </HsmProvider>
  )
}
