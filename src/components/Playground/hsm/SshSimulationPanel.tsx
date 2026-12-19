// SPDX-License-Identifier: AGPL-3.0-only
import { readAlgorithmLaunch } from '@/data/algorithmLaunch'
//
// SshSimulationPanel — Playground tool PT-SSH-PQC.
//
// Runs real softhsmv3 PKCS#11 SSH handshakes (classical baseline + a user-
// selectable PQC config) directly in the browser — no Web Workers, no network,
// no container required.

import { useState, useCallback, useEffect, useMemo, useRef } from 'react'
import { GateReason } from '@/components/shared/GateReason'
import { translateCryptoError } from '@/utils/cryptoErrorHint'
import { Terminal, Play, RotateCcw, BookOpen, ShieldCheck, Code, ExternalLink } from 'lucide-react'
import { Link } from 'react-router'
import {
  Chip,
  DeltaTable,
  EmptyState,
  PickerField,
  RoleButton,
  TimelineLanes,
  ToolOutput,
  verbLabel,
} from '@/components/grammar'
import { sshCompareRows, sshSequenceLanes } from './sshWireSequence'
import { useSyncedToolParam } from '../toolFrame/toolAddress'
import { useToolSession } from '../toolFrame/toolSession'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'

import { ChromiumGateBanner, useChromiumGate } from '@/components/shared/ChromiumGateBanner'
import { SshComparisonPanel } from './SshComparisonPanel'
import { SshLearnSection } from './SshLearnSection'
import {
  sshEngine,
  SSH_KEX_OPTIONS,
  SSH_KEX_LEGACY_IDS,
  SSH_CNSA2_PRESET,
  SSH_HOST_KEY_OPTIONS,
  type SshHandshakeResult,
  type SshKexAlg,
  type SshHostKeyAlg,
} from '@/wasm/openssh'
import {
  sshRealEngine,
  mapRealEventsToResult,
  mapPkcs11Event,
  buildSshConfigArtifacts,
  buildStockSshConfig,
  canBuildNativeSshRecipe,
  isRealCombo,
  REAL_KEX_IDS,
  REAL_HOSTKEY_IDS,
  REAL_ONLY_KEX_OPTIONS,
  REAL_ONLY_HOSTKEY_OPTIONS,
  REAL_CLASSICAL,
} from '@/wasm/openssh-real'
import type { Pkcs11LogEntry } from '@/wasm/softhsm'
import { useHsmContext } from './HsmContext'

interface LogEntry {
  ts: string
  level: 'info' | 'error'
  text: string
}

function ts() {
  return new Date().toISOString().slice(11, 23)
}

// The panel's choices: the modeled engine's own, plus the ones only the real OpenSSH binary runs.
type SshPanelKex = SshKexAlg | (typeof REAL_ONLY_KEX_OPTIONS)[number]['id']
type SshPanelHostKey = SshHostKeyAlg | (typeof REAL_ONLY_HOSTKEY_OPTIONS)[number]['id']
const PANEL_KEX_OPTIONS: ReadonlyArray<{
  id: SshPanelKex
  family: 'classical' | 'hybrid' | 'pure'
  spec: string
}> = [
  ...SSH_KEX_OPTIONS.filter((o) => o.id === 'mlkem768x25519-sha256'),
  ...REAL_ONLY_KEX_OPTIONS,
  ...SSH_KEX_OPTIONS.filter((o) => o.family !== 'classical' && o.id !== 'mlkem768x25519-sha256'),
]
const isModeledKex = (id: string): id is SshKexAlg => SSH_KEX_OPTIONS.some((o) => o.id === id)
const isModeledHostKey = (id: string): id is SshHostKeyAlg =>
  SSH_HOST_KEY_OPTIONS.some((o) => o.id === id)

const SSH_OUTPUT_TABS = ['run-log', 'wire-packets', 'config'] as const
type SshOutputTab = (typeof SSH_OUTPUT_TABS)[number]

export function SshSimulationPanel() {
  const { moduleRef, hSessionRef, isReady, autoInit } = useHsmContext()

  const runGeneration = useRef(0)
  const [phase, setPhase] = useState<
    'idle' | 'initializing' | 'running-classical' | 'running-pqc' | 'done' | 'error'
  >('idle')
  const [pqcKex, setPqcKex] = useSyncedToolParam<SshPanelKex>(
    'alg',
    PANEL_KEX_OPTIONS.map((o) => o.id),
    'mlkem768x25519-sha256',
    {
      start: readAlgorithmLaunch('pqc-ssh-sim')?.parameter as SshPanelKex | undefined,
      aliases: SSH_KEX_LEGACY_IDS,
    }
  )
  // The output tabs are in the address too (?tab=, the slug of the visible label; Run Log, the first, leaves it).
  const [outputTab, setOutputTab] = useSyncedToolParam<SshOutputTab>(
    'tab',
    SSH_OUTPUT_TABS,
    'run-log'
  )
  const [pqcHostKey, setPqcHostKey] = useState<SshPanelHostKey>('ssh-mldsa-65')
  const [classicalResult, setClassicalResult] = useState<SshHandshakeResult | undefined>()
  const [pqcResult, setPqcResult] = useState<SshHandshakeResult | undefined>()
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [pkcs11Log, setPkcs11Log] = useState<Pkcs11LogEntry[]>([])
  const [errorMsg, setErrorMsg] = useState<string>()

  // The simulator keeps its own call trace; the frame's PKCS#11 panel (T9) lists it. The keys
  // reach the panel through the shared HSM context, so they are not sent twice.
  const toolSession = useToolSession()
  useEffect(() => {
    toolSession?.publishHsm('ssh-sim', {
      log: pkcs11Log,
      clearLog: () => setPkcs11Log([]),
      keys: [],
      phase: pkcs11Log.length ? 'session_open' : 'idle',
      engine: 'rust',
      error: null,
    })
  }, [toolSession, pkcs11Log])
  useEffect(() => () => toolSession?.removeHsm('ssh-sim'), [toolSession])

  // PQC-family KEX options excluding the classical baseline (which is the
  // implicit comparison run).
  const pqcKexOptions = PANEL_KEX_OPTIONS
  const pqcKexFamily = PANEL_KEX_OPTIONS.find((o) => o.id === pqcKex)?.family
  // ML-DSA and SLH-DSA host keys, OpenSSH 10.6's hybrid ML-DSA-44 + Ed25519 key, then the two
  // classical ones: stock OpenSSH pairs its post-quantum key exchange with a classical host key
  // by default, so that pairing is offered too (ECDSA in the real binary, Ed25519 modeled).
  const pqcHostKeyOptions = useMemo(
    () => [
      ...SSH_HOST_KEY_OPTIONS.filter((o) => o.id !== 'ssh-ed25519'),
      ...REAL_ONLY_HOSTKEY_OPTIONS,
      ...SSH_HOST_KEY_OPTIONS.filter((o) => o.id === 'ssh-ed25519'),
    ],
    []
  )

  const appendLog = useCallback((text: string, level: 'info' | 'error' = 'info') => {
    setLogs((prev) => [...prev.slice(-200), { ts: ts(), level, text }])
  }, [])

  const runHandshakes = useCallback(async () => {
    const generation = ++runGeneration.current
    const current = () => generation === runGeneration.current
    setPhase('idle')
    setClassicalResult(undefined)
    setPqcResult(undefined)
    setLogs([])
    setPkcs11Log([])
    setErrorMsg(undefined)
    sshEngine.terminate()
    sshRealEngine.terminate()

    // Route a real-engine event: genuine PKCS#11 calls → PKCS#11 panel; the
    // handshake milestones → log.
    const onRealEvent = (ev: { evType: string; payload: string }) => {
      if (!current()) return
      if (ev.evType === 'pkcs11') {
        setPkcs11Log((prev) => {
          const entry = mapPkcs11Event(ev.payload, prev.length)
          return entry ? [...prev.slice(-200), entry] : prev
        })
      } else {
        appendLog(`· ${ev.evType} ${ev.payload}`)
      }
    }
    const runRealLeg = async (kex: string, hostalg: string) => {
      const t0 = performance.now()
      const { rv, events } = await sshRealEngine.runHandshake({
        kex,
        hostalg,
        onEvent: onRealEvent,
        onLog: (l) => {
          if (current()) appendLog(l.text, l.level)
        },
      })
      return mapRealEventsToResult(events, rv, performance.now() - t0)
    }

    try {
      // ── Run 1: REAL classical baseline (curve25519 + ecdsa-nistp256, on token) ──
      setPhase('running-classical')
      appendLog(
        `Starting REAL classical handshake (${REAL_CLASSICAL.kex} + ${REAL_CLASSICAL.hostalg})…`
      )
      const classical = await runRealLeg(REAL_CLASSICAL.kex, REAL_CLASSICAL.hostalg)
      if (!current()) return
      setClassicalResult(classical)
      appendLog(
        `Classical done: connection_ok=${classical.connection_ok}, auth_ms=${classical.auth_ms.toFixed(1)}ms`
      )

      // ── Run 2: user-selected PQC config ───────────────────────────────────
      // The genuine combo (mlkem768x25519-sha256 + ssh-mldsa-65) drives the real
      // binary; every signature is a real token C_Sign. Other combos are modeled.
      setPhase('running-pqc')
      if (isRealCombo(pqcKex, pqcHostKey)) {
        // Both names are OpenSSH's own wire names (see REAL_KEX_IDS and
        // REAL_HOSTKEY_IDS), so the selection passes straight to the binary.
        appendLog(`Starting REAL OpenSSH handshake (${pqcKex} + ${pqcHostKey})…`)
        const pqc = await runRealLeg(pqcKex, pqcHostKey)
        if (!current()) return
        setPqcResult(pqc)
        appendLog(
          `REAL PQC done: connection_ok=${pqc.connection_ok}, host C_Sign=${pqc.host_sig_bytes} B, user C_Sign=${pqc.client_sig_bytes} B, auth_ms=${pqc.auth_ms.toFixed(1)}ms`
        )
      } else {
        // Modeled combo — needs the shared softhsm.
        if (!isModeledKex(pqcKex) || !isModeledHostKey(pqcHostKey)) {
          throw new Error(`${pqcKex} with ${pqcHostKey} is not available in this simulator`)
        }
        appendLog(`Starting MODELED PQC handshake (${pqcKex} + ${pqcHostKey})…`)
        if (!isReady || !moduleRef.current || !hSessionRef.current) {
          appendLog('Initializing softhsmv3…')
          const ok = await autoInit('rust')
          if (!ok || !moduleRef.current || !hSessionRef.current) {
            throw new Error('softhsmv3 init failed')
          }
        }
        if (!current()) return
        sshEngine.bindHsm({
          module: moduleRef.current,
          hSession: hSessionRef.current,
          onPkcs11: (e) => setPkcs11Log((prev) => [...prev.slice(-200), e]),
        })
        const pqc = await sshEngine.runHandshake({ kex: pqcKex, hostKey: pqcHostKey })
        if (!current()) return
        setPqcResult(pqc)
        appendLog(
          `Modeled operation trace finished; connection/authentication not assessed; operation_ms=${pqc.auth_ms.toFixed(1)}ms`
        )
      }

      setPhase('done')
    } catch (err) {
      if (!current()) return
      const msg = translateCryptoError(err instanceof Error ? err.message : String(err))
      setErrorMsg(msg)
      setPhase('error')
      appendLog(`Error: ${msg}`, 'error')
    }
  }, [appendLog, autoInit, hSessionRef, isReady, moduleRef, pqcKex, pqcHostKey])

  const handleReset = useCallback(() => {
    runGeneration.current++
    sshEngine.terminate()
    sshRealEngine.terminate()
    setPhase('idle')
    setClassicalResult(undefined)
    setPqcResult(undefined)
    setLogs([])
    setPkcs11Log([])
    setErrorMsg(undefined)
  }, [])

  const browserSupport = useChromiumGate()
  const isRunning =
    phase === 'initializing' || phase === 'running-classical' || phase === 'running-pqc'
  // True when the chosen PQC combo is the one the genuine OpenSSH binary runs.
  const realSelected = isRealCombo(pqcKex, pqcHostKey)
  // A choice only the real binary runs, paired with one only the model runs: nothing can run it.
  const pairingUnavailable =
    !realSelected && (!isModeledKex(pqcKex) || !isModeledHostKey(pqcHostKey))

  // The post-quantum half of the chosen hybrid, and the RFC that defines the method.
  const hybridPqPart = pqcKex.startsWith('sntrup761')
    ? {
        name: 'Streamlined NTRU Prime',
        rfc: 'RFC 9941',
        href: 'https://www.rfc-editor.org/rfc/rfc9941.html',
      }
    : {
        name: 'ML-KEM',
        rfc: 'RFC 10042',
        href: 'https://www.rfc-editor.org/rfc/rfc10042.html',
      }

  const runLabel =
    phase === 'initializing'
      ? 'Initializing softhsmv3…'
      : phase === 'running-classical'
        ? 'Running classical handshake…'
        : phase === 'running-pqc'
          ? 'Running PQC sample…'
          : 'Run comparison'

  const retainedResult = pqcResult ?? classicalResult
  const stockConfig = retainedResult ? buildStockSshConfig(retainedResult) : null

  const allWirePackets = [
    ...(classicalResult?.wire_packets ?? []),
    ...(pqcResult?.wire_packets ?? []),
  ]

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-lg bg-primary/10">
          <Terminal className="w-5 h-5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="type-section-title">PQC SSH Simulator</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Compare a genuine OpenSSH classical baseline with the selected PQC sample. Supported
            combinations run real OpenSSH; other combinations show modeled token operations and
            message sizes. The result panels identify the retained run type.
          </p>
        </div>
        <Link to="/learn/vpn-ssh-pqc">
          <Button variant="ghost" size="sm" className="shrink-0">
            <BookOpen className="w-4 h-4 mr-1" />
            Learn
          </Button>
        </Link>
      </div>

      {/* Learn section */}
      <SshLearnSection />

      {/* Browser gate */}
      <ChromiumGateBanner feature="PQC SSH handshake" />

      {/* PQC algorithm selectors: more than five options each, so each is a select; every option keeps its own real/model marker. */}
      <div className="glass-panel p-3 space-y-3">
        <div className="space-y-1.5">
          <PickerField
            id="ssh-kex"
            label="PQC KEX algorithm"
            options={pqcKexOptions.map((opt) => ({
              value: opt.id,
              label: `${opt.id} · ${opt.spec}`,
              marker: <RealityBadge real={REAL_KEX_IDS.has(opt.id)} />,
            }))}
            value={pqcKex}
            disabled={isRunning}
            onChange={(id) => {
              handleReset()
              setPqcKex(id as SshPanelKex)
            }}
          />
          <p className="type-small text-muted-foreground">
            Every name is the one in the IANA SSH registry. Hybrid (RFC 10042) = classical ECDH with
            ML-KEM; pure (draft-harrison-sshm-mlkem, an Internet-Draft) = ML-KEM only. OpenSSH
            10.6p2 implements three of these, and they run in the real OpenSSH program:
            mlkem768x25519-sha256 and sntrup761x25519-sha512 (RFC 9941, Streamlined NTRU Prime with
            X25519), both on by default, and mlkem768nistp256-sha256, which an administrator has to
            switch on. The others are modeled.
          </p>
          <RoleButton
            disabled={isRunning}
            onClick={() => {
              handleReset()
              setPqcKex(SSH_CNSA2_PRESET.kex)
              setPqcHostKey(SSH_CNSA2_PRESET.hostKey)
            }}
          >
            Use the CNSA 2.0 profile choices
          </RoleButton>
          <p className="type-small text-muted-foreground">
            The CNSA 2.0 profile for SSH (draft-becker-cnsa2-ssh-profile, with the RFC Editor)
            requires mlkem1024-sha384 as the only key exchange, ML-DSA-87 for host and user keys,
            and AES-256-GCM. This run is modeled and does not cover the session cipher.
          </p>
        </div>

        <div className="space-y-1.5">
          <PickerField
            id="ssh-host-key"
            label="PQC host-key algorithm"
            options={pqcHostKeyOptions.map((opt) => ({
              value: opt.id,
              label: opt.id,
              marker: <RealityBadge real={REAL_HOSTKEY_IDS.has(opt.id)} />,
            }))}
            value={pqcHostKey}
            disabled={isRunning}
            onChange={(id) => {
              handleReset()
              setPqcHostKey(id as SshPanelHostKey)
            }}
          />
          <p className="type-small text-muted-foreground">
            softhsmv3 generates and signs with the chosen ML-DSA or SLH-DSA parameter set.{' '}
            <span className="font-mono">ssh-mldsa44-ed25519</span> is the hybrid ML-DSA-44 and
            Ed25519 key that OpenSSH 10.6 enabled; here the token holds both keys and makes one
            signature with each. Choose <span className="font-mono">ecdsa-sha2-nistp256</span> (real
            run) or <span className="font-mono">ssh-ed25519</span> (modeled) to see a post-quantum
            key exchange with a classical host key. OpenSSH has used a hybrid post-quantum key
            exchange by default since 9.0 (sntrup761 with X25519, then mlkem768x25519-sha256 from
            10.0) while classical host keys stayed supported; its hybrid signature key was
            experimental in 10.4 and enabled only in 10.6. Key exchange and signatures migrate
            separately.
          </p>
        </div>
      </div>

      {/* Real-vs-modeled honesty banner */}
      <div
        className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
          realSelected
            ? 'border-status-success/30 bg-status-success/5 text-foreground'
            : 'border-border bg-muted/30 text-muted-foreground'
        }`}
      >
        {realSelected ? (
          <ShieldCheck size={14} className="mt-0.5 shrink-0 text-status-success" />
        ) : (
          <Code size={14} className="mt-0.5 shrink-0" />
        )}
        <p>
          {realSelected ? (
            <>
              <strong className="text-foreground">
                Runs the bundled, modified OpenSSH binary.
              </strong>{' '}
              This Hub build adds experimental post-quantum signature names and softhsmv3
              integration to OpenSSH 10.6p2; it is not an unmodified stock build. This combo drives
              its handshake compiled to WASM — both the host-key and user-key signatures are
              produced by <span className="font-mono">C_Sign</span> inside the embedded softhsmv3
              token. The private keys never leave the HSM. (Client and server run in one WASM
              process over an in-memory transport; all crypto and wire formats are real.)
            </>
          ) : (
            <>
              <strong className="text-foreground">Modeled in TypeScript.</strong> The real OpenSSH
              binary runs <span className="font-mono">mlkem768x25519-sha256</span>,{' '}
              <span className="font-mono">mlkem768nistp256-sha256</span> or{' '}
              <span className="font-mono">sntrup761x25519-sha512</span> paired with any ML-DSA host
              key, any of the 8 SLH-DSA host keys offered here, the hybrid{' '}
              <span className="font-mono">ssh-mldsa44-ed25519</span> key or the classical{' '}
              <span className="font-mono">ecdsa-sha2-nistp256</span> key. Select one of those
              pairings to drive the genuine handshake. Other combinations are simulated for
              comparison.
            </>
          )}
        </p>
      </div>

      {/* Status of the host-key names: shown for real and modeled runs alike. The ML-DSA names
          are registered but come from an individual Internet-Draft; the SLH-DSA names come from
          an expired one and are unofficial. */}
      <div className="rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
        <p>
          The <span className="font-mono">ssh-mldsa-*</span> host-key names come from{' '}
          <a
            href="https://datatracker.ietf.org/doc/draft-sfluhrer-ssh-mldsa/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline"
          >
            draft-sfluhrer-ssh-mldsa
          </a>
          , an individual Internet-Draft — not a ratified standard, though its three names are in
          the IANA SSH public key registry. An earlier proposal (draft-rpe-ssh-mldsa) has expired,
          and stock OpenSSH does not implement standalone ML-DSA keys. The{' '}
          <span className="font-mono">ssh-slh-dsa-*</span> names come from an expired Internet-Draft
          with no IANA registration, so they are unofficial:{' '}
          <a
            href="https://datatracker.ietf.org/doc/draft-josefsson-ssh-sphincs/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline"
          >
            draft-josefsson-ssh-sphincs
          </a>
          . That draft names the 128-/256-bit FIPS 205 parameter sets offered here; it has no name
          for the FIPS 205 192-bit sets (192s, 192f), so this simulator can&apos;t offer them.
        </p>
      </div>

      {/* Controls */}
      <GateReason when={!browserSupport.supported} className="mt-0">
        The handshakes need a Chromium-based browser (Chrome, Edge or Brave) for the live softhsmv3
        session.
      </GateReason>
      <GateReason when={pairingUnavailable} className="mt-0">
        {pqcKex} with {pqcHostKey} cannot run here. sntrup761x25519-sha512, ssh-mldsa44-ed25519 and
        ecdsa-sha2-nistp256 run only in the real OpenSSH program. Choose mlkem768x25519-sha256,
        mlkem768nistp256-sha256 or sntrup761x25519-sha512 as the key exchange, with
        ssh-mldsa44-ed25519, ecdsa-sha2-nistp256 or an ML-DSA or SLH-DSA host key.
      </GateReason>
      <div className="flex items-center gap-2 flex-wrap">
        <RoleButton
          emphasis="primary"
          onClick={runHandshakes}
          disabled={isRunning || !browserSupport.supported || pairingUnavailable}
          aria-label="Run SSH comparison"
          aria-busy={isRunning}
        >
          <Play className="w-4 h-4 mr-1" />
          {runLabel}
        </RoleButton>
        <RoleButton onClick={handleReset} disabled={isRunning}>
          <RotateCcw className="w-4 h-4 mr-1" />
          {verbLabel('startOver')}
        </RoleButton>
        {phase !== 'idle' && (
          <span className="text-xs text-muted-foreground ml-2">
            {phase === 'done' && 'Comparison runs finished'}
            {phase === 'error' && '✗ Error — see logs'}
            {isRunning && '⏳ Running…'}
          </span>
        )}
      </div>

      {/* Error banner */}
      {errorMsg && (
        <ToolOutput label="SSH comparison" state="error" error={errorMsg} onRetry={runHandshakes} />
      )}

      {/* Hybrid KEX rationale (shown for hybrid PQC runs only) */}
      {(phase === 'running-pqc' || phase === 'done') && pqcKexFamily === 'pure' && (
        <div className="my-4 flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 px-4 py-3 text-sm">
          <ShieldCheck size={16} className="mt-0.5 shrink-0 text-primary" />
          <div className="space-y-1">
            <p className="font-medium text-foreground">Pure ML-KEM mode: no classical fallback.</p>
            <p className="text-muted-foreground text-xs">
              <strong className="text-foreground">{pqcKex}</strong> runs ML-KEM alone, with no
              classical Diffie-Hellman component. The CNSA 2.0 SSH profile requires this form
              (mlkem1024-sha384), but it offers no algorithmic defense in depth: if ML-KEM is
              broken, the session key is exposed.
            </p>
          </div>
        </div>
      )}
      {(phase === 'running-pqc' || phase === 'done') && pqcKexFamily === 'hybrid' && (
        <div className="my-4 flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 px-4 py-3 text-sm">
          <ShieldCheck size={16} className="mt-0.5 shrink-0 text-primary" />
          <div className="space-y-1">
            <p className="font-medium text-foreground">Why hybrid? Defense in depth.</p>
            <p className="text-muted-foreground text-xs">
              <strong className="text-foreground">{pqcKex}</strong> combines a classical ECDH
              exchange with {hybridPqPart.name} in a single key exchange. Both algorithms must be
              broken for the session key to be compromised.
            </p>
            <p className="text-muted-foreground text-xs">
              The classical leg protects against classical adversaries today. The{' '}
              {hybridPqPart.name} leg protects against &quot;harvest now, decrypt later&quot; (HNDL)
              attacks by quantum computers.
            </p>
            <a
              href={hybridPqPart.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-primary underline hover:text-primary/80 flex items-center gap-0.5 w-fit"
            >
              {hybridPqPart.rfc} (Informational) <ExternalLink size={9} />
            </a>
          </div>
        </div>
      )}

      {/* Comparison */}
      <SshComparisonPanel classical={classicalResult} pqc={pqcResult} />

      {/* Tabs: log, wire packets and config. The PKCS#11 calls and keys are the frame's panel (T9). */}
      <Tabs value={outputTab} onValueChange={(v) => setOutputTab(v as SshOutputTab)}>
        <TabsList>
          <TabsTrigger value="run-log">Run Log</TabsTrigger>
          <TabsTrigger value="wire-packets">
            Wire Packets{allWirePackets.length > 0 ? ` (${allWirePackets.length})` : ''}
          </TabsTrigger>
          <TabsTrigger value="config">Config</TabsTrigger>
        </TabsList>

        <TabsContent value="run-log">
          <div className="glass-panel p-3 h-48 overflow-y-auto font-mono text-xs space-y-0.5">
            {logs.length === 0 ? (
              <p className="text-muted-foreground italic">
                Click &quot;Run comparison&quot; to start.
              </p>
            ) : (
              logs.map((entry, i) => (
                <div
                  key={i}
                  className={
                    entry.level === 'error' ? 'text-status-error' : 'text-muted-foreground'
                  }
                >
                  <span className="text-muted-foreground mr-2">{entry.ts}</span>
                  {entry.text}
                </div>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="wire-packets" className="flex flex-col gap-2">
          <p className="type-small text-muted-foreground px-2 pt-1">
            Real runs: the message sequence is the genuine RFC 4253/4252 flow and the KEX-share /
            signature sizes are the handshake&apos;s actual values; framing bytes are nominal (the
            in-WASM loopback emits milestones, not captured byte streams).
          </p>
          {pqcResult?.token_module === 'softhsmv3 (WASM)' && (
            <p className="text-xs text-muted-foreground mb-2">
              The retained PQC result is a modeled message-size sequence, not sent or authenticated
              protocol events. Its USERAUTH_SUCCESS entry is illustrative, not a verification
              result.
            </p>
          )}
          {allWirePackets.length === 0 ? (
            <EmptyState thing="messages" reason="not-recorded" />
          ) : (
            <div className="flex flex-col gap-4">
              {classicalResult && classicalResult.wire_packets.length > 0 && (
                <TimelineLanes
                  sequence
                  title="Classical handshake"
                  lanes={sshSequenceLanes(classicalResult.wire_packets, 'classical')}
                  emptyThing="messages"
                />
              )}
              {pqcResult && pqcResult.wire_packets.length > 0 && (
                <TimelineLanes
                  sequence
                  title="PQC handshake"
                  lanes={sshSequenceLanes(pqcResult.wire_packets, 'pqc')}
                  emptyThing="messages"
                />
              )}
              {classicalResult &&
                classicalResult.wire_packets.length > 0 &&
                pqcResult &&
                pqcResult.wire_packets.length > 0 && (
                  <DeltaTable
                    caption="Message sizes, classical against PQC"
                    rowHeader="Message"
                    columns={['Classical', 'PQC']}
                    rows={sshCompareRows(classicalResult.wire_packets, pqcResult.wire_packets)}
                  />
                )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="config">
          <div className="glass-panel p-3 space-y-3">
            {stockConfig ? (
              <p className="type-small text-muted-foreground">
                Configuration for an unmodified OpenSSH 10.6p2, which implements this pairing. The
                browser run does not read these files. Keys here are ordinary files, not token keys,
                and the keys of the browser run are not exported.
              </p>
            ) : (
              <p className="type-small text-muted-foreground">
                Pinned native Linux Sandbox OpenSSH10.5p1 recipe for the retained REAL profile. The
                WASM driver does not parse these files. The native example uses fresh sample token
                identities and verifies the pinned host public key; it does not export the WASM
                private keys.
              </p>
            )}
            {!pqcResult && !classicalResult ? (
              <p className="text-xs text-muted-foreground italic">
                Run the comparison to generate the configuration.
              </p>
            ) : stockConfig ? (
              <ConfigBlocks
                blocks={[
                  ['Commands', stockConfig.commands],
                  ['/etc/ssh/sshd_config', stockConfig.sshdConfig],
                  ['~/.ssh/config', stockConfig.sshConfig],
                ]}
              />
            ) : !canBuildNativeSshRecipe((pqcResult ?? classicalResult)!) ? (
              <p className="text-xs text-muted-foreground">
                This retained model or incomplete run has no pinned native recipe. Select an
                existing REAL profile and complete its sample to inspect the working HostKeyAgent
                example.
              </p>
            ) : (
              (() => {
                const a = buildSshConfigArtifacts((pqcResult ?? classicalResult)!)
                const blocks: ReadonlyArray<readonly [string, string]> = [
                  ['setup.sh — disposable-container example', a.setupScript],
                  ['sshd_config', a.sshdConfig],
                  ['ssh_config', a.sshConfig],
                  ['Public identity files', a.authorizedKeys],
                ]
                return <ConfigBlocks blocks={blocks} />
              })()
            )}
          </div>
        </TabsContent>
      </Tabs>

      <p className="text-xs text-muted-foreground">
        Keys are generated for sample use. Start over clears run results; reset the sample token
        separately to remove keys generated by modeled runs.
      </p>
    </div>
  )
}

function ConfigBlocks({ blocks }: { blocks: ReadonlyArray<readonly [string, string]> }) {
  return (
    <div className="space-y-3">
      {blocks.map(([title, text]) => (
        <div key={title}>
          <div className="type-eyebrow text-muted-foreground mb-1">{title}</div>
          <pre className="bg-muted/40 rounded p-2 type-code font-mono overflow-x-auto whitespace-pre-wrap">
            {text}
          </pre>
        </div>
      ))}
    </div>
  )
}

// Tiny inline badge marking whether a picker option drives the real binary or
// the TS model. "real" only takes effect when BOTH the real KEX and real host
// key are selected together (see the banner above the controls).
// The page carries the one How it runs chip; an option that runs differently from the page says so
// with a neutral category chip using the same registry word.
// Wave A (2026-09-18): the badge sits inside the SELECTED picker button, whose
// fill is bg-primary — a translucent success tint over teal gave green-on-teal
// text at 1.17:1. Opaque fill + its own foreground, so the host button's
// colour no longer leaks through.
const RealityBadge: React.FC<{ real: boolean }> = ({ real }) => (
  <Chip family="category" word={real ? 'Real cryptography' : 'Protocol model'} className="ml-2" />
)
