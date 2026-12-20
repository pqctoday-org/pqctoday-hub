// SPDX-License-Identifier: AGPL-3.0-only
import { TLSSimulatorCapabilities } from './components/TLSSimulatorCapabilities'
import { parseTLSSimulationResult } from './utils/parseTLSSimulationResult'
import { requireSampleTrustInputs } from './utils/sampleTrust'
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { Play, Loader2, Settings, Table, KeyRound, ShieldAlert } from 'lucide-react'
import { useTLSStore } from '@/store/tls-learning.store'
import { useModuleStore } from '@/store/useModuleStore'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { ModuleShell, type WorkshopFrame } from '@/components/PKILearning/common/ModuleShell'
import { workshopPartsFromManifest } from '@/components/PKILearning/common/workshopParts'
import { TLSClientPanel } from './TLSClientPanel'
import { TLSServerPanel } from './TLSServerPanel'
import { TLSNegotiationResults } from './components/TLSNegotiationResults'
import { TLSComparisonTable } from './components/TLSComparisonTable'
import { TLSIntroduction } from './components/TLSIntroduction'
import { TLSExercises } from './components/TLSExercises'
import { TLSConfigGenerator } from './components/TLSConfigGenerator'
import { TLSSummary } from './components/TLSSummary'
import { TLSDowngradeScenario } from './components/TLSDowngradeScenario'
import { openSSLService } from '@/services/crypto/OpenSSLService'
import { generateOpenSSLConfig } from './utils/configGenerator'

import { useHSM, type HsmKey } from '@/hooks/useHSM'
import { LiveHSMToggle } from '@/components/shared/LiveHSMToggle'
import { KeyEncodingSizingExercise } from '@/components/ui/KeyEncodingSizingExercise'
import { Pkcs11LogPanel } from '@/components/shared/Pkcs11LogPanel'
import { HsmKeyInspector } from '@/components/shared/HsmKeyInspector'
import { hsm_importMLDSAPublicKey } from '@/wasm/softhsm'
import {
  getCertificateVerifySample,
  certificateVerifyControls,
  certificateVerifyHex,
  verifyCapturedBytes,
} from './utils/certificateVerifySample'

const TLS_HSM_OPERATIONS = [
  'C_CreateObject',
  'C_GetAttributeValue',
  'C_MessageVerifyInit',
  'C_VerifyMessage',
  'C_MessageVerifyFinal',
]

import { useSampleTrustDefaults } from './utils/useSampleTrustDefaults'
import manifest from './manifest'
import { Expander, RoleButton, WorkshopSchematicView } from '@/components/grammar'

const MODULE_ID = 'tls-basics'
/** The Workshop step that holds the downgrade scenario (the last one in the manifest). */
const DOWNGRADE_STEP_INDEX = (manifest.workshopSteps ?? []).findIndex((s) => s.id === 'downgrade')

/** R-Frame text per workshop step. */
const TLS_FRAMES: Readonly<Record<string, WorkshopFrame>> = {
  simulate: {
    shows:
      'A real TLS 1.3 handshake between a client and a server, both running in the OpenSSL WASM engine, with the messages, the negotiated group, the signature algorithm and the handshake bytes.',
    limits:
      'Both ends run inside your browser tab on bundled sample certificates, so there is no network, no real certificate authority and no timing from a real path. It does not test any server you operate.',
    withYourTools:
      'Run openssl s_client -connect host:443 -groups X25519MLKEM768 against a test server and read the negotiated group in the output.',
  },
  config: {
    shows:
      'How the client and server settings, such as key exchange groups, signature schemes, cipher suites and client authentication, change what the two ends negotiate.',
    limits:
      'Only the groups and algorithms the simulator supports can be chosen, with its 11 sample RSA-2048/3072/4096, RSA-PSS 2048, ECDSA P-256/P-384/P-521, Ed25519 and ML-DSA-44/65/87 identities (in 3-tier or 2-tier chains) or your own PEM files and OpenSSL settings. Composite certificates, session resumption and 0-RTT are not exercised here.',
    withYourTools:
      'Set the key exchange group preference on a test server, for example ssl_ecdh_curve X25519MLKEM768:X25519 in nginx, then reconnect and check what was negotiated.',
  },
  comparison: {
    shows:
      'The handshake size and the algorithms of each run you made in this session, side by side, with the change against a baseline run.',
    limits:
      'Only your own runs appear, measured in this simulator with its sample certificates, so a table with one run has nothing to compare. Real sizes also depend on your certificate chain and extensions.',
    withYourTools:
      'Capture a handshake with a classical group and one with a hybrid group on your own server, and compare the total bytes in the two captures.',
  },
  'hsm-demo': {
    shows:
      'A retained TLS 1.3 server CertificateVerify rebuilt from its transcript hash and verified with the ML-DSA-65 public key from the leaf certificate, plus changed-transcript, wrong-role and wrong-key cases.',
    limits:
      'It verifies one captured sample signature in SoftHSM3 WASM and opens no connection. It does not check certificate chain trust, hostname, expiry or policy, nor that the engine implements all of RFC 9846.',
    withYourTools:
      'Run openssl s_client -connect host:443 -showcerts, then openssl x509 -noout -text on the leaf, and note which signature algorithm the key and the certificate use.',
  },
  downgrade: {
    shows:
      'Three scripted connections, normal, attacked and defended, showing how an attacker can block a hybrid handshake to force a classical retry, and how a client policy stops that.',
    limits:
      'The steps are written text shown for the mode you pick, with no cryptography or network behind them. The defences described depend on an earlier successful hybrid connection or a client that refuses classical retry.',
    withYourTools:
      'Point a client that offers only a classical group at your server with openssl s_client -connect host:443 -groups X25519, and check whether your policy accepts it.',
  },
}

/** One part per workshop step: the step's name comes from the manifest. */
const TLS_PARTS = workshopPartsFromManifest(
  manifest,
  {
    simulate: Play,
    config: Settings,
    comparison: Table,
    'hsm-demo': KeyRound,
    downgrade: ShieldAlert,
  },
  Play,
  TLS_FRAMES
)

export const TLSBasicsModule: React.FC = () => {
  const { markStepComplete } = useModuleStore()

  /* The TLS simulator's HSM mode (live softhsm keygen + cert-mint at session
   * start, with CertificateVerify signing through pkcs11-provider) was
   * removed: it never produced a successful handshake for end-users and the
   * "HSM ON" toggle was misleading. The C-side wiring is left in
   * tls_simulation_hsm.c (currently unreachable: no JS plumbing calls
   * tls_simulation_set_hsm_mode anymore) for a future, deliberate revival.
   * For now the workshop runs PEM-only — the bundled cert/key PEMs in
   * defaultCertificates.ts, OpenSSL native signing. That's how the
   * production build at origin/main behaves today. */

  const {
    clientConfig,
    serverConfig,
    isSimulating,
    setIsSimulating,
    runInputs,
    results,
    setResults,
    commands,
    runHistory,
    clearSession,
    clientMessage,
    serverMessage,
  } = useTLSStore()

  // --- Cleanup on unmount ---
  useEffect(() => {
    return () => clearSession()
  }, [clearSession])

  useSampleTrustDefaults()

  const completedSimulatorRuns = useMemo(
    () =>
      (runHistory ?? []).filter(
        (run) => run.success && run.handshakeBytes > 0 && Boolean(run.inputs)
      ).length,
    [runHistory]
  )

  useEffect(() => {
    if (completedSimulatorRuns >= 2) {
      markStepComplete(MODULE_ID, 'comparison')
    }
  }, [completedSimulatorRuns, markStepComplete])

  // --- Simulation ---
  const triggerSimulation = useCallback(async () => {
    setIsSimulating(true)
    setResults(null)

    const currentCommands = [
      `CLIENT_SEND: ${clientMessage}`,
      `SERVER_SEND: ${serverMessage}`,
      'CLIENT_DISCONNECT',
      'SERVER_DISCONNECT',
    ]

    try {
      requireSampleTrustInputs(clientConfig, serverConfig)
      markStepComplete(MODULE_ID, 'config')

      const encoder = new TextEncoder()
      const serverCertPem = serverConfig.certificates.certPem || ''
      const clientCertPem = clientConfig.certificates.certPem || ''

      const simFiles = [
        { name: 'ssl/server.crt', data: encoder.encode(serverCertPem) },
        { name: 'ssl/server.key', data: encoder.encode(serverConfig.certificates.keyPem || '') },
      ]

      const clientCaPem = clientConfig.certificates.caPem
      if (clientCaPem) {
        simFiles.push({ name: 'ssl/client-ca.crt', data: encoder.encode(clientCaPem) })
      }

      const serverCaPem = serverConfig.certificates.caPem
      if (serverCaPem && serverConfig.verifyClient) {
        simFiles.push({ name: 'ssl/server-ca.crt', data: encoder.encode(serverCaPem) })
      }

      if (clientCertPem) {
        simFiles.push(
          { name: 'ssl/client.crt', data: encoder.encode(clientCertPem) },
          { name: 'ssl/client.key', data: encoder.encode(clientConfig.certificates.keyPem || '') }
        )
      }

      const clientCfg = generateOpenSSLConfig(clientConfig, 'client')
      const serverCfg = generateOpenSSLConfig(serverConfig, 'server')

      const resultStr = await openSSLService.simulateTLS(
        clientCfg,
        serverCfg,
        simFiles,
        currentCommands
      )

      const result = parseTLSSimulationResult(resultStr)
      setResults(result)
      if (result.status === 'success') {
        markStepComplete(MODULE_ID, 'simulate')
      } else {
        console.error('[TLS Debug] Simulation Failed:', result.error)
      }
    } catch (error) {
      console.error('Simulation execution failed:', error)
      setResults({
        trace: [],
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown error',
      })
    } finally {
      setIsSimulating(false)
    }
  }, [
    clientConfig,
    serverConfig,
    clientMessage,
    serverMessage,
    setIsSimulating,
    setResults,
    markStepComplete,
  ])

  // Trigger simulation when commands change (Replay)
  useEffect(() => {
    if (commands.length > 0) {
      triggerSimulation()
    }
  }, [commands, triggerSimulation])

  // --- Live HSM demo — HSM-backed TLS server key operations ---
  const hsm = useHSM()
  const [hsmLines, setHsmLines] = useState<string[]>([])
  const [hsmRunning, setHsmRunning] = useState(false)
  const [hsmError, setHsmError] = useState<string | null>(null)
  const [hsmValidated, setHsmValidated] = useState(false)
  const hsmAttempt = useRef(0)
  useEffect(
    () => () => {
      hsmAttempt.current++
    },
    []
  )

  const runHsmServerDemo = useCallback(async () => {
    if (!hsm.moduleRef.current) return
    const attempt = ++hsmAttempt.current
    const current = () => attempt === hsmAttempt.current
    setHsmRunning(true)
    setHsmValidated(false)
    setHsmLines([])
    setHsmError(null)
    hsm.clearLog()

    const addLine = (line: string) => {
      if (current()) setHsmLines((prev) => [...prev, line])
    }

    try {
      const M = hsm.moduleRef.current
      const hSession = hsm.hSessionRef.current

      const sample = await getCertificateVerifySample()
      const controls = await certificateVerifyControls(sample)
      if (!current()) return
      const pubHandle = hsm_importMLDSAPublicKey(M, hSession, 65, sample.publicKey)
      hsm.registerKey(M, hSession, {
        handle: pubHandle,
        family: 'ml-dsa',
        role: 'public',
        label: 'Captured TLS leaf public key (ML-DSA-65)',
        generatedAt: new Date().toISOString(),
      })
      const wrongHandle = hsm_importMLDSAPublicKey(M, hSession, 65, controls.wrongKey)
      hsm.registerKey(M, hSession, {
        handle: wrongHandle,
        family: 'ml-dsa',
        role: 'public',
        label: 'Altered public key (negative control)',
        generatedAt: new Date().toISOString(),
      })
      addLine(
        '[Profile] Retained TLS 1.3 / TLS_AES_128_GCM_SHA256 / ML-DSA-65 server CertificateVerify'
      )
      addLine(
        `[Transcript] ClientHello + ServerHello + EncryptedExtensions + Certificate, including Handshake headers: ${sample.transcript.length} B`
      )
      addLine(`[SHA-256] ${certificateVerifyHex(sample.transcriptHash)}`)
      addLine(
        '[Signed input] 64 space bytes (0x20) + "TLS 1.3, server CertificateVerify" + 00 + transcript hash'
      )
      addLine(
        `[Complete signed input: ${sample.input.length} B] ${certificateVerifyHex(sample.input)}`
      )
      addLine(
        `[Certificate key] ML-DSA-65 raw public key: ${sample.publicKey.length} B extracted from the actual leaf SubjectPublicKeyInfo; not a 1952 B SPKI`
      )
      const verify = (input: Uint8Array, signature: Uint8Array, key = pubHandle) =>
        verifyCapturedBytes(M, hSession, key, input, signature)
      const valid = verify(sample.input, sample.signature)
      addLine(
        `[Actual verification] Captured ${sample.signature.length} B signature: ${valid ? 'VALID' : 'INVALID'}`
      )
      if (!valid) throw new Error('Captured CertificateVerify did not verify')
      for (const [label, input, signature, key] of [
        ['Changed transcript', controls.changedTranscriptInput, sample.signature, pubHandle],
        [
          'Client context instead of server',
          controls.clientContextInput,
          sample.signature,
          pubHandle,
        ],
        ['Changed signature', sample.input, controls.changedSignature, pubHandle],
        ['Truncated signature', sample.input, controls.truncatedSignature, pubHandle],
        ['Wrong public key', sample.input, sample.signature, wrongHandle],
      ] as const) {
        const accepted = verify(input, signature, key)
        addLine(`[Actual negative check] ${label}: ${accepted ? 'UNEXPECTED ACCEPT' : 'REJECTED'}`)
        if (accepted) throw new Error(`${label} was unexpectedly accepted`)
      }
      addLine(
        'Captured transcript authentication verified under its leaf key; CA trust, hostname, expiry and policy validation are separate checks. No new TLS connection was executed.'
      )
      setHsmValidated(true)
      markStepComplete(MODULE_ID, 'hsm-demo')
    } catch (e) {
      if (current()) setHsmError(e instanceof Error ? e.message : String(e))
    } finally {
      if (current()) setHsmRunning(false)
    }
  }, [hsm, markStepComplete])

  /** Start over: the shell asks first, then clears what the parts hold. */
  const resetWorkshopState = () => {
    setResults(null)
    clearSession()
    hsmAttempt.current++
    setHsmLines([])
    setHsmRunning(false)
    setHsmError(null)
    setHsmValidated(false)
  }

  // Run controls and results: the simulation step and the configuration step both show them, so a
  // learner who changes a setting can run it without leaving the step that holds the settings.
  const runControls = (
    <div className="flex justify-end gap-3">
      {results && (
        <RoleButton
          emphasis="secondary"
          onClick={() => {
            setResults(null)
            clearSession()
          }}
          className="flex items-center gap-2 px-4 py-3 max-md:min-h-touch"
        >
          Reset
        </RoleButton>
      )}
      <RoleButton
        emphasis="primary"
        onClick={triggerSimulation}
        disabled={isSimulating}
        className="flex items-center gap-2 px-6 py-3 text-lg max-md:min-h-touch"
      >
        {isSimulating ? (
          <span className="loading loading-spinner loading-sm" />
        ) : (
          <Play size={20} fill="currentColor" />
        )}
        {results ? 'Run Again' : 'Start Full Interaction'}
      </RoleButton>
    </div>
  )

  const runResults = (
    <>
      {/* Summary (appears after simulation) */}
      {results && (
        <TLSSummary
          events={results.trace || []}
          status={results.status === 'success' ? 'success' : 'failed'}
          mTLSEnabled={(runInputs?.serverConfig ?? serverConfig).verifyClient ?? false}
        />
      )}

      {/* Detailed Results */}
      <TLSNegotiationResults />
    </>
  )

  const clientGroupsLabel = (clientConfig?.groups ?? []).join(', ') || 'Default'
  const serverGroupsLabel = (serverConfig?.groups ?? []).join(', ') || 'Default'

  const renderWorkshopStep = (index: number, configKey: number) => {
    const stepId = TLS_PARTS[index]?.id
    switch (stepId) {
      case 'simulate':
        return (
          <div className="space-y-6" data-workshop-step="simulate" key={`simulate-${configKey}`}>
            <WorkshopSchematicView
              testId="tls-handshake-schematic-view"
              label="TLS 1.3 handshake workshop view"
              steps={[
                {
                  id: 'ch',
                  label: 'ClientHello + KeyShare',
                  standard: 'RFC 8446 · RFC 10024 (0x11EC)',
                  state: results ? 'done' : 'current',
                  detail: `Client offers ${clientGroupsLabel} (X25519MLKEM768 key_share = 1,216 B)`,
                },
                {
                  id: 'sh',
                  label: 'ServerHello + Encapsulation',
                  standard: 'TLS 1.3 Key Schedule',
                  state: results ? 'done' : 'next',
                  detail: `Server selects shared group from ${serverGroupsLabel} and returns ciphertext`,
                },
                {
                  id: 'cv',
                  label: 'Certificate + CertificateVerify + Finished',
                  standard: 'RFC 8446 §4.4.3 / RFC 9846',
                  state: results?.status === 'success' ? 'done' : results ? 'current' : 'next',
                  detail: 'Authenticates server leaf key over handshake transcript hash',
                },
              ]}
              terms={[
                {
                  plain: 'Opening greeting',
                  engineering: 'ClientHello + key_share ext',
                  note: 'Carries ML-KEM-768 + X25519 public key (~1.2 KB)',
                },
                {
                  plain: 'Agreed cipher & group',
                  engineering: 'ServerHello negotiated group',
                  note: 'Both sides derive the same TLS 1.3 traffic keys',
                },
                {
                  plain: 'Server identity proof',
                  engineering: 'CertificateVerify signature',
                  note: 'Signs the transcript hash with ECDSA, RSA, or ML-DSA',
                },
              ]}
            />
            <div className="rounded-[6px] border border-border bg-card p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>
                  <strong className="text-foreground">Client groups:</strong>{' '}
                  <code className="font-mono">{clientGroupsLabel}</code>
                </span>
                <span>
                  <strong className="text-foreground">Server groups:</strong>{' '}
                  <code className="font-mono">{serverGroupsLabel}</code>
                </span>
                <span>
                  <strong className="text-foreground">mTLS:</strong>{' '}
                  {serverConfig?.verifyClient ? 'Required' : 'Off'}
                </span>
              </div>
              <Expander
                title="Configure Client & Server Parameters (Groups, Certificates & Ciphers)"
                compact
              >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-3">
                  <TLSClientPanel />
                  <TLSServerPanel />
                </div>
              </Expander>
            </div>
            {runControls}
            {runResults}
          </div>
        )
      case 'config':
        return (
          <div className="space-y-6" data-workshop-step="config" key={`config-${configKey}`}>
            <TLSSimulatorCapabilities />
            {runControls}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <TLSClientPanel />
              <TLSServerPanel />
            </div>
            {runResults}
          </div>
        )
      case 'comparison':
        return (
          <div data-workshop-step="comparison" key={`comparison-${configKey}`}>
            <TLSComparisonTable />
          </div>
        )
      case 'hsm-demo':
        return (
          <div className="space-y-6" data-workshop-step="hsm-demo" key={`hsm-demo-${configKey}`}>
            {/* HSM-Backed Server — Live PKCS#11 Demo */}
            <div className="space-y-3">
              <h3 className="type-block-title">
                Captured TLS CertificateVerify — construct and verify
              </h3>
              <p className="text-xs text-muted-foreground">
                Reconstruct the server signed input from the retained TLS 1.3 / SHA-256 / ML-DSA-65
                sample, then verify its actual signature with the public key from its leaf
                certificate. Check changed transcript, role context, signature and key cases. This
                offline captured example is separate from the configurable live handshake on the
                Configure TLS Parameters step. CertificateVerify authenticates the transcript under
                the leaf key; it does not establish CA trust, hostname, expiry or certificate
                policy.
              </p>

              <p className="text-xs text-muted-foreground">
                Current construction reference:{' '}
                <a
                  className="text-primary underline"
                  href="https://datatracker.ietf.org/doc/html/rfc9846#section-4.5.2"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  RFC 9846 §4.5.2
                </a>
                . The captured profile uses the same construction originally specified in{' '}
                <a
                  className="text-primary underline"
                  href="https://www.rfc-editor.org/rfc/rfc8446.html#section-4.4.3"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  RFC 8446 §4.4.3
                </a>
                . This check does not establish that the engine implements all of RFC 9846.
              </p>

              <LiveHSMToggle hsm={hsm} operations={TLS_HSM_OPERATIONS} />
              <KeyEncodingSizingExercise />

              {hsm.isReady && (
                <div className="rounded-xl border border-border bg-card p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold">
                      Verify the retained server CertificateVerify
                    </p>
                    <RoleButton
                      emphasis="primary"
                      onClick={runHsmServerDemo}
                      disabled={hsmRunning}
                      className="flex max-w-full h-auto whitespace-normal items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded transition-colors disabled:opacity-50"
                    >
                      {hsmRunning ? (
                        <>
                          <Loader2 size={11} className="animate-spin" /> Running…
                        </>
                      ) : (
                        'Verify captured CertificateVerify (live WASM)'
                      )}
                    </RoleButton>
                  </div>

                  {hsmError && (
                    <p role="alert" className="text-xs text-status-error font-mono">
                      {hsmError}
                    </p>
                  )}

                  {hsmLines.length > 0 && (
                    <div className="bg-muted/30 border border-border rounded-lg p-3 space-y-1">
                      {hsmValidated && (
                        <p role="status">All captured CertificateVerify checks passed</p>
                      )}
                      {hsmLines.map((line, i) => (
                        <p key={i} className="text-xs font-mono text-foreground/80 break-all">
                          {line}
                        </p>
                      ))}
                      <p className="type-small text-muted-foreground pt-1 border-t border-border/30">
                        Real output from SoftHSM3 WASM · PKCS#11 v3.2
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
            {hsm.isReady && (
              <div className="space-y-4">
                <Pkcs11LogPanel
                  log={hsm.log}
                  onClear={hsm.clearLog}
                  defaultOpen={true}
                  title="PKCS#11 Call Log — Captured CertificateVerify Checks"
                  emptyMessage="Run the captured verification example to inspect its calls."
                  filterFns={TLS_HSM_OPERATIONS}
                />
                {hsm.keys.length > 0 && (
                  <HsmKeyInspector
                    title="Imported sample public keys"
                    timestampLabel="Imported"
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
      case 'downgrade':
        // Quantum downgrade attack: normal, attacked and defended connections
        return (
          <div data-workshop-step="downgrade" key={`downgrade-${configKey}`}>
            <TLSDowngradeScenario />
          </div>
        )
      default:
        return null
    }
  }

  return (
    <ModuleShell
      manifest={manifest}
      title="TLS 1.3 Basics"
      description="Learn about TLS 1.3, configure handshake parameters, and explore PQC migration trade-offs."
      learn={(api) => <TLSIntroduction onNavigateToSimulate={() => api.goToWorkshop()} />}
      visual={(api) => (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            The quantum downgrade attack scenario is now the last step of the Workshop.{' '}
            <RoleButton
              emphasis="quiet"
              dense
              onClick={() => api.goToWorkshop(DOWNGRADE_STEP_INDEX)}
            >
              Open the downgrade attack scenario
            </RoleButton>
          </p>
          <ModuleVisualTab moduleId={MODULE_ID} />
        </div>
      )}
      exercises={(api) => (
        <>
          <TLSExercises onNavigateToSimulate={() => api.goToWorkshop(0)} />
          <div className="mt-6">
            <TLSConfigGenerator />
          </div>
        </>
      )}
      workshopParts={TLS_PARTS}
      renderWorkshopStep={renderWorkshopStep}
      canAutoCompleteStep={(stepId) => stepId !== 'comparison' || completedSimulatorRuns >= 2}
      onReset={resetWorkshopState}
    />
  )
}
