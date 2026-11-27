// SPDX-License-Identifier: AGPL-3.0-only
import { readAlgorithmLaunch } from '@/data/algorithmLaunch'
//
// SshSimulationPanel — Playground tool PT-SSH-PQC.
//
// Runs real softhsmv3 PKCS#11 SSH handshakes (classical baseline + a user-
// selectable PQC config) directly in the browser — no Web Workers, no network,
// no container required.

import { useState, useCallback, useMemo, useRef } from 'react'
import { GateReason } from '@/components/shared/GateReason'
import { ErrorAlert } from '@/components/ui/error-alert'
import { translateCryptoError } from '@/utils/cryptoErrorHint'
import {
  Terminal,
  Play,
  RotateCcw,
  BookOpen,
  ShieldCheck,
  Code,
  ArrowLeftRight,
  List,
  Columns,
  ChevronRight,
  ExternalLink,
} from 'lucide-react'
import { Link } from 'react-router'
import { Chip, RoleButton, verbLabel } from '@/components/grammar'
import {
  readAlgAddress,
  readTabAddress,
  useAlgAddress,
  useTabAddress,
} from '../toolFrame/useToolAddress'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'

import { ChromiumGateBanner, useChromiumGate } from '@/components/shared/ChromiumGateBanner'
import { SshComparisonPanel } from './SshComparisonPanel'
import { SshLearnSection } from './SshLearnSection'
import {
  sshEngine,
  SSH_KEX_OPTIONS,
  SSH_HOST_KEY_OPTIONS,
  type SshHandshakeResult,
  type SshWirePacket,
  type SshKexAlg,
  type SshHostKeyAlg,
} from '@/wasm/openssh'
import {
  sshRealEngine,
  mapRealEventsToResult,
  mapPkcs11Event,
  buildSshConfigArtifacts,
  canBuildNativeSshRecipe,
  isRealCombo,
  REAL_KEX_ID,
  REAL_HOSTKEY_IDS,
  REAL_CLASSICAL,
  REAL_PQC,
} from '@/wasm/openssh-real'
import type { Pkcs11LogEntry } from '@/wasm/softhsm'
import { Pkcs11LogPanel } from '@/components/shared/Pkcs11LogPanel'
import { HsmKeyInspector } from '@/components/shared/HsmKeyInspector'
import { useHsmContext } from './HsmContext'

interface LogEntry {
  ts: string
  level: 'info' | 'error'
  text: string
}

function ts() {
  return new Date().toISOString().slice(11, 23)
}

const SSH_OUTPUT_TABS = ['run-log', 'pkcs11-calls', 'wire-packets', 'config'] as const
type SshOutputTab = (typeof SSH_OUTPUT_TABS)[number]

export function SshSimulationPanel() {
  const { moduleRef, hSessionRef, isReady, autoInit, hsmKeys, removeHsmKey, clearHsmKeys } =
    useHsmContext()

  const runGeneration = useRef(0)
  const [phase, setPhase] = useState<
    'idle' | 'initializing' | 'running-classical' | 'running-pqc' | 'done' | 'error'
  >('idle')
  const [pqcKex, setPqcKex] = useState<SshKexAlg>(
    () =>
      (readAlgorithmLaunch('pqc-ssh-sim')?.parameter as SshKexAlg) ??
      readAlgAddress(SSH_KEX_OPTIONS.filter((o) => o.family !== 'classical').map((o) => o.id)) ??
      'mlkem768-curve25519-sha256'
  )
  useAlgAddress(pqcKex)
  // The output tabs are in the address too (?tab=, the slug of the visible label; Run Log, the first, leaves it).
  const [outputTab, setOutputTab] = useState<SshOutputTab>(
    () => readTabAddress(SSH_OUTPUT_TABS) ?? 'run-log'
  )
  useTabAddress(outputTab, 'run-log')
  const [pqcHostKey, setPqcHostKey] = useState<SshHostKeyAlg>('ssh-mldsa-65')
  const [classicalResult, setClassicalResult] = useState<SshHandshakeResult | undefined>()
  const [pqcResult, setPqcResult] = useState<SshHandshakeResult | undefined>()
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [pkcs11Log, setPkcs11Log] = useState<Pkcs11LogEntry[]>([])
  const [errorMsg, setErrorMsg] = useState<string>()
  const [pkcs11BeginnerMode, setPkcs11BeginnerMode] = useState(true)
  const [wirePacketsView, setWirePacketsView] = useState<'list' | 'diagram' | 'compare'>('diagram')

  // PQC-family KEX options excluding the classical baseline (which is the
  // implicit comparison run).
  const pqcKexOptions = useMemo(() => SSH_KEX_OPTIONS.filter((o) => o.family !== 'classical'), [])
  // ML-DSA/SLH-DSA host-key options. Ed25519 stays on the classical baseline
  // run and is never paired with a PQC KEX in this simulator.
  const pqcHostKeyOptions = useMemo(
    () => SSH_HOST_KEY_OPTIONS.filter((o) => o.id !== 'ssh-ed25519'),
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
        // REAL_PQC.kex is the real binary's only wire-driven KEX; the host-key
        // wire name is identical to the modeled id for every real-capable
        // combo (see REAL_HOSTKEY_IDS), so the user's own selection passes
        // straight through instead of the old single hardcoded value.
        appendLog(`Starting REAL OpenSSH handshake (${REAL_PQC.kex} + ${pqcHostKey})…`)
        const pqc = await runRealLeg(REAL_PQC.kex, pqcHostKey)
        if (!current()) return
        setPqcResult(pqc)
        appendLog(
          `REAL PQC done: connection_ok=${pqc.connection_ok}, host C_Sign=${pqc.host_sig_bytes} B, user C_Sign=${pqc.client_sig_bytes} B, auth_ms=${pqc.auth_ms.toFixed(1)}ms`
        )
      } else {
        // Modeled combo — needs the shared softhsm.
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

  const runLabel =
    phase === 'initializing'
      ? 'Initializing softhsmv3…'
      : phase === 'running-classical'
        ? 'Running classical handshake…'
        : phase === 'running-pqc'
          ? 'Running PQC sample…'
          : 'Run comparison'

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
          <h2 className="text-lg font-bold text-gradient">PQC SSH Simulator</h2>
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

      {/* PQC algorithm selectors */}
      <div className="glass-panel p-3 space-y-3">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              PQC KEX Algorithm
            </span>
            <span className="text-[10px] text-muted-foreground">
              hybrid = classical ECDH ⊕ ML-KEM; pure = ML-KEM only (CNSA 2.0)
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {pqcKexOptions.map((opt) => (
              <Button
                key={opt.id}
                variant={pqcKex === opt.id ? 'default' : 'outline'}
                size="sm"
                disabled={isRunning}
                onClick={() => {
                  handleReset()
                  setPqcKex(opt.id)
                }}
                className="h-7 text-[11px] font-mono"
                aria-pressed={pqcKex === opt.id}
              >
                {opt.id}
                <RealityBadge real={opt.id === REAL_KEX_ID} />
              </Button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              PQC Host-Key Algorithm
            </span>
            <span className="text-[10px] text-muted-foreground">
              softhsmv3 generates and signs with the chosen ML-DSA or SLH-DSA parameter set
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {pqcHostKeyOptions.map((opt) => (
              <Button
                key={opt.id}
                variant={pqcHostKey === opt.id ? 'default' : 'outline'}
                size="sm"
                disabled={isRunning}
                onClick={() => {
                  handleReset()
                  setPqcHostKey(opt.id)
                }}
                className="h-7 text-[11px] font-mono"
                aria-pressed={pqcHostKey === opt.id}
              >
                {opt.id}
                <RealityBadge real={REAL_HOSTKEY_IDS.has(opt.id)} />
              </Button>
            ))}
          </div>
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
              integration to OpenSSH 10.x; it is not an unmodified stock build. This combo drives
              its handshake compiled to WASM — both the host-key and user-key signatures are
              produced by <span className="font-mono">C_Sign</span> inside the embedded softhsmv3
              token. The private keys never leave the HSM. (Client and server run in one WASM
              process over an in-memory transport; all crypto and wire formats are real.)
            </>
          ) : (
            <>
              <strong className="text-foreground">Modeled in TypeScript.</strong> The real OpenSSH
              binary currently runs <span className="font-mono">mlkem768x25519-sha256</span> paired
              with any ML-DSA host key (<span className="font-mono">ssh-mldsa-44</span>,{' '}
              <span className="font-mono">ssh-mldsa-65</span>, or{' '}
              <span className="font-mono">ssh-mldsa-87</span>) or any of the 8 real SLH-DSA host
              keys (SHA2/SHAKE × 128-/256-bit × small/fast, e.g.{' '}
              <span className="font-mono">ssh-slh-dsa-sha2-128s</span>) — select one of those to
              drive the genuine handshake. Other KEX combos are simulated for comparison.{' '}
              {/* The host-key names are pre-standard: they come from Internet-Drafts
                  (one with a competing proposal), and neither has an IANA assignment.
                  The VPN simulator already discloses the equivalent status for its own
                  ML-DSA draft; this tool presented the ML-DSA name as settled. */}
              The <span className="font-mono">ssh-mldsa-*</span> host-key names come from{' '}
              <a
                href="https://datatracker.ietf.org/doc/draft-rpe-ssh-mldsa/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline"
              >
                draft-rpe-ssh-mldsa
              </a>
              , an Internet-Draft — not a ratified standard. A competing proposal
              (draft-sfluhrer-ssh-mldsa) covers the same ground, and the name has no IANA assignment
              yet, so it may still change. The <span className="font-mono">ssh-slh-dsa-*</span>{' '}
              names come from a separate, also pre-standard draft,{' '}
              <a
                href="https://datatracker.ietf.org/doc/draft-josefsson-ssh-sphincs/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline"
              >
                draft-josefsson-ssh-sphincs
              </a>
              . That draft only names the 128-/256-bit SLH-DSA parameter sets — it defines no
              standalone wire name for 192-bit SLH-DSA, so this simulator can&apos;t offer it
              either.
            </>
          )}
        </p>
      </div>

      {/* Controls */}
      <GateReason when={!browserSupport.supported} className="mt-0">
        The handshakes need a Chromium-based browser (Chrome, Edge or Brave) for the live softhsmv3
        session.
      </GateReason>
      <div className="flex items-center gap-2 flex-wrap">
        <RoleButton
          emphasis="primary"
          onClick={runHandshakes}
          disabled={isRunning || !browserSupport.supported}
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
      {errorMsg && <ErrorAlert message={errorMsg} />}

      {/* Hybrid KEX rationale (shown for hybrid PQC runs only) */}
      {(phase === 'running-pqc' || phase === 'done') &&
        pqcKex.includes('-curve25519-') === false &&
        pqcKex.includes('-nistp256-') === false && (
          <div className="my-4 flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 px-4 py-3 text-sm">
            <ShieldCheck size={16} className="mt-0.5 shrink-0 text-primary" />
            <div className="space-y-1">
              <p className="font-medium text-foreground">
                Pure ML-KEM mode: no classical fallback.
              </p>
              <p className="text-muted-foreground text-xs">
                <strong className="text-foreground">{pqcKex}</strong> runs ML-KEM alone, with no
                classical Diffie-Hellman component. This matches the CNSA 2.0 SSH profile target
                end-state but offers no algorithmic defense in depth: if ML-KEM is broken, the
                session key is exposed.
              </p>
            </div>
          </div>
        )}
      {(phase === 'running-pqc' || phase === 'done') &&
        (pqcKex.includes('-curve25519-') || pqcKex.includes('-nistp256-')) && (
          <div className="my-4 flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 px-4 py-3 text-sm">
            <ShieldCheck size={16} className="mt-0.5 shrink-0 text-primary" />
            <div className="space-y-1">
              <p className="font-medium text-foreground">Why hybrid? Defense in depth.</p>
              <p className="text-muted-foreground text-xs">
                <strong className="text-foreground">{pqcKex}</strong> combines a classical ECDH
                exchange with ML-KEM in a single key exchange. Both algorithms must be broken for
                the session key to be compromised.
              </p>
              <p className="text-muted-foreground text-xs">
                The classical leg protects against classical adversaries today. The ML-KEM leg
                protects against &quot;harvest now, decrypt later&quot; (HNDL) attacks by quantum
                computers.
              </p>
              <a
                href="https://www.rfc-editor.org/rfc/rfc10042.html"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-primary underline hover:text-primary/80 flex items-center gap-0.5 w-fit"
              >
                RFC 10042 (Informational) <ExternalLink size={9} />
              </a>
            </div>
          </div>
        )}

      {/* Comparison */}
      <SshComparisonPanel classical={classicalResult} pqc={pqcResult} />

      {/* Tabs: logs + PKCS#11 + wire packets */}
      <Tabs value={outputTab} onValueChange={(v) => setOutputTab(v as SshOutputTab)}>
        <TabsList>
          <TabsTrigger value="run-log">Run Log</TabsTrigger>
          <TabsTrigger value="pkcs11-calls">PKCS#11 Calls</TabsTrigger>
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

        <TabsContent value="pkcs11-calls">
          <div className="flex items-center justify-between px-3 py-2 border-b border-border mb-2">
            <span className="text-xs font-medium text-muted-foreground">PKCS#11 CALLS</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPkcs11BeginnerMode((v) => !v)}
              className="h-6 text-[11px] gap-1 text-muted-foreground hover:text-foreground"
            >
              {pkcs11BeginnerMode ? (
                <>
                  <Code size={11} /> Show raw
                </>
              ) : (
                <>
                  <BookOpen size={11} /> Show descriptions
                </>
              )}
            </Button>
          </div>
          <Pkcs11LogPanel
            log={pkcs11Log}
            title="SSH Simulator — PKCS#11 trace"
            defaultOpen={true}
            showBeginnerMode={pkcs11BeginnerMode}
            emptyMessage="No PKCS#11 calls yet — run a handshake to see activity."
          />

          {/* The call log shows what happened; this shows what now EXISTS on
              the token as a result. The VPN simulator has had this for both
              peers while the SSH simulator had no key view at all, even though
              both generate keys through the same shared softhsmv3 module. */}
          <HsmKeyInspector
            keys={hsmKeys}
            moduleRef={moduleRef}
            hSessionRef={hSessionRef}
            onRemoveKey={removeHsmKey}
            onClear={() => clearHsmKeys({ sessionHandle: hSessionRef.current })}
            title="SSH Simulator — HSM Key Registry"
          />
        </TabsContent>

        <TabsContent value="wire-packets" className="flex flex-col gap-2">
          <p className="text-[10px] text-muted-foreground px-2 pt-1">
            Real runs: the message sequence is the genuine RFC 4253/4252 flow and the KEX-share /
            signature sizes are the handshake&apos;s actual values; framing bytes are nominal (the
            in-WASM loopback emits milestones, not captured byte streams).
          </p>
          <div className="flex gap-1 p-2 border-b border-border/50">
            <Button
              variant={wirePacketsView === 'diagram' ? 'default' : 'outline'}
              size="sm"
              className="h-7 text-xs gap-1"
              onClick={() => setWirePacketsView('diagram')}
            >
              <ArrowLeftRight size={11} /> Diagram
            </Button>
            <Button
              variant={wirePacketsView === 'list' ? 'default' : 'outline'}
              size="sm"
              className="h-7 text-xs gap-1"
              onClick={() => setWirePacketsView('list')}
            >
              <List size={11} /> List
            </Button>
            {classicalResult &&
              classicalResult.wire_packets.length > 0 &&
              pqcResult &&
              pqcResult.wire_packets.length > 0 && (
                <Button
                  variant={wirePacketsView === 'compare' ? 'default' : 'outline'}
                  size="sm"
                  className="h-7 text-xs gap-1"
                  onClick={() => setWirePacketsView('compare')}
                >
                  <Columns size={11} /> Compare
                </Button>
              )}
          </div>
          {pqcResult?.token_module === 'softhsmv3 (WASM)' && (
            <p className="text-xs text-muted-foreground mb-2">
              The retained PQC result is a modeled message-size sequence, not sent or authenticated
              protocol events. Its USERAUTH_SUCCESS entry is illustrative, not a verification
              result.
            </p>
          )}
          <div className="glass-panel h-64 overflow-y-auto">
            {allWirePackets.length === 0 ? (
              <div className="p-3 font-mono text-xs text-muted-foreground italic">
                Run the comparison to populate the sample packet sequence.
              </div>
            ) : wirePacketsView === 'diagram' ? (
              <div className="flex flex-col">
                {classicalResult && classicalResult.wire_packets.length > 0 && (
                  <div className="mb-4">
                    <div className="px-3 pt-3 text-xs font-semibold text-muted-foreground">
                      Classical Handshake
                    </div>
                    <WirePacketLadder packets={classicalResult.wire_packets} />
                  </div>
                )}
                {pqcResult && pqcResult.wire_packets.length > 0 && (
                  <div className="border-t border-border/30">
                    <div className="px-3 pt-3 text-xs font-semibold text-muted-foreground">
                      PQC Handshake
                    </div>
                    <WirePacketLadder packets={pqcResult.wire_packets} />
                  </div>
                )}
              </div>
            ) : wirePacketsView === 'compare' ? (
              <WirePacketCompare
                classical={classicalResult?.wire_packets || []}
                pqc={pqcResult?.wire_packets || []}
              />
            ) : (
              <div className="p-3 font-mono text-xs space-y-2">
                {allWirePackets.map((pkt, i) => (
                  <div key={i} className="flex gap-3 items-start border-b border-border/30 pb-1.5">
                    <span
                      className={`shrink-0 px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        pkt.direction === 'C→S'
                          ? 'bg-primary/20 text-primary'
                          : 'bg-accent/20 text-accent'
                      }`}
                    >
                      {pkt.direction}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-foreground font-semibold">{pkt.msgType}</span>
                        <span className="text-muted-foreground">
                          ({pkt.sizeBytes.toLocaleString()} B)
                        </span>
                      </div>
                      <p className="text-muted-foreground truncate">{pkt.hexPreview}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="config">
          <div className="glass-panel p-3 space-y-3">
            <p className="text-[10px] text-muted-foreground">
              Pinned native Linux Sandbox OpenSSH10.5p1 recipe for the retained REAL profile. The
              WASM driver does not parse these files. The native example uses fresh sample token
              identities and verifies the pinned host public key; it does not export the WASM
              private keys.
            </p>
            {!pqcResult && !classicalResult ? (
              <p className="text-xs text-muted-foreground italic">
                Run the comparison to generate the configuration.
              </p>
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
                return (
                  <div className="space-y-3">
                    {blocks.map(([title, text]) => (
                      <div key={title}>
                        <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
                          {title}
                        </div>
                        <pre className="bg-muted/40 rounded p-2 text-[11px] font-mono overflow-x-auto whitespace-pre-wrap">
                          {text}
                        </pre>
                      </div>
                    ))}
                  </div>
                )
              })()
            )}
          </div>
        </TabsContent>
      </Tabs>

      <p className="text-xs text-muted-foreground">
        Keys are generated for sample use. Reset clears run results; reset the sample token
        separately to remove keys generated by modeled runs.
      </p>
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
  <Chip family="category" word={real ? 'Real cryptography' : 'Protocol model'} className="ml-1" />
)

// a11y (WS14, 2026-08-21): the ladder can scroll horizontally and holds no
// focusable descendant. Verified 2026-08-21: axe does NOT currently flag it —
// the `flex-1`+`truncate` rows fit their box (286px content in 286px even at
// 320px wide), so the rule never matches. Defensive hardening, not a violation
// removed; `tabIndex={0}` + `role="region"` + label keep it keyboard-reachable
// if the content ever widens.
const WirePacketLadder: React.FC<{ packets: SshWirePacket[] }> = ({ packets }) => (
  <div
    className="p-3 space-y-1.5 font-mono text-xs overflow-x-auto"
    // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- required by WCAG: a scrollable region with no focusable content is unreachable by keyboard; making a scrollable region focusable is axe's documented fix for `scrollable-region-focusable` (same pattern as ui/ScrollFadeContainer.tsx). Applied defensively here — see the comment above for why the rule does not currently match.
    tabIndex={0}
    role="region"
    aria-label="SSH key exchange packet ladder — client and server message sequence"
    data-testid="ssh-wire-ladder"
  >
    <div className="flex justify-between text-[10px] text-muted-foreground mb-3 px-1">
      <span>Client</span>
      <span>Server</span>
    </div>
    {packets.map((pkt, i) => (
      <div
        key={i}
        className={`flex items-center gap-2 ${
          pkt.direction === 'C→S' ? 'flex-row' : 'flex-row-reverse'
        }`}
      >
        <span className="shrink-0 w-24 text-[10px] text-primary truncate" title={pkt.msgType}>
          {pkt.msgType}
        </span>
        <div className="flex-1 flex items-center gap-0 relative">
          <div className="flex-1 border-t border-dashed border-muted-foreground/40" />
          <ChevronRight
            size={10}
            className={`text-muted-foreground shrink-0 ${pkt.direction === 'S→C' ? 'rotate-180' : ''}`}
          />
        </div>
        <span className="shrink-0 w-12 text-right text-[10px] text-muted-foreground">
          {pkt.sizeBytes} B
        </span>
      </div>
    ))}
  </div>
)

const WirePacketCompare: React.FC<{
  classical: SshWirePacket[]
  pqc: SshWirePacket[]
}> = ({ classical, pqc }) => {
  const rows = []
  const maxLen = Math.max(classical.length, pqc.length)
  for (let i = 0; i < maxLen; i++) {
    const c = classical[i]
    const p = pqc[i]
    rows.push(
      <div key={i} className="flex gap-4 border-b border-border/30 py-1 text-[10px] font-mono">
        <div className="flex-1 flex justify-between pr-4">
          {c ? <span className="text-primary truncate max-w-[120px]">{c.msgType}</span> : <span />}
          {c && <span className="text-muted-foreground">{c.sizeBytes} B</span>}
        </div>
        <div className="flex-1 flex justify-between border-l border-border/50 pl-4">
          {p ? <span className="text-primary truncate max-w-[120px]">{p.msgType}</span> : <span />}
          {p && (
            <span
              className={
                c && p.sizeBytes > c.sizeBytes
                  ? 'text-status-warning font-bold'
                  : 'text-muted-foreground'
              }
            >
              {p.sizeBytes} B
              {c && p.sizeBytes !== c.sizeBytes && ` (+${p.sizeBytes - c.sizeBytes} B)`}
            </span>
          )}
        </div>
      </div>
    )
  }
  return (
    <div className="p-3">
      <div className="flex gap-4 border-b border-border text-[10px] text-muted-foreground font-semibold pb-2 mb-2">
        <div className="flex-1">Classical</div>
        <div className="flex-1 border-l border-border/50 pl-4">PQC</div>
      </div>
      {rows}
    </div>
  )
}
