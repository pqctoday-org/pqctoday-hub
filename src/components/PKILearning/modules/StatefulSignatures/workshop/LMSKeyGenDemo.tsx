import React, { useState, useMemo, useCallback } from 'react'
import { Link, useInRouterContext } from 'react-router'
import { Info, Key, PenLine } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Expander } from '@/components/grammar'
import { CNSA_2_0 } from '@/data/regulatoryTimelines'
import { Pkcs11LogPanel } from '@/components/shared/Pkcs11LogPanel'
import { HsmKeyInspector } from '@/components/shared/HsmKeyInspector'
import {
  LMS_PARAMETER_SETS,
  WORKSHOP_DISPLAY_PARAMS,
  formatSignatureCount,
  formatBytes,
  type LMSParameterSet,
} from '../data/statefulSigsConstants'
import { CKM_HSS_KEY_PAIR_GEN, CKK_HSS, CKM_HSS } from '@/wasm/softhsm/constants'
import { hsm_generateStatefulKeyPair, hsm_statefulSignBytes } from '@/wasm/softhsm/pqc'
import { useHSM, type HsmKey } from '@/hooks/useHSM'
import { LiveHSMToggle } from '@/components/shared/LiveHSMToggle'
import {
  WorkshopOperationLog,
  type LogEntry,
} from '@/components/PKILearning/common/WorkshopOperationLog'
import { ErrorAlert } from '@/components/ui/error-alert'
import { translateCryptoError } from '@/utils/cryptoErrorHint'

import { decodeHssSignature, type DecodedHssSignature } from './hssSignatureDecode'
import { HssSignatureLayout } from './HssSignatureLayout'
import { formatSessionTime } from '@/lib/format'

const LibraryRefLink: React.FC<{ to: string; children: React.ReactNode }> = ({ to, children }) => {
  const inRouter = useInRouterContext()
  return inRouter ? (
    <Link to={to} className="text-primary underline hover:text-foreground">
      {children}
    </Link>
  ) : (
    <a href={to} className="text-primary underline hover:text-foreground">
      {children}
    </a>
  )
}

const LIVE_OPERATIONS = ['C_GenerateKeyPair', 'C_SignInit', 'C_Sign']

const toHex = (bytes: Uint8Array): string =>
  Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')

interface LMSKeyGenDemoProps {
  initialParamId?: string
}

export const LMSKeyGenDemo: React.FC<LMSKeyGenDemoProps> = ({
  initialParamId = WORKSHOP_DISPLAY_PARAMS.lms[0],
}) => {
  const hsm = useHSM('rust')
  const [selectedParamId, setSelectedParamId] = useState<string>(initialParamId)
  const [showAllParams, setShowAllParams] = useState(false)

  // Interactive State
  const [isGenerating, setIsGenerating] = useState(false)
  const [activeKeyHandle, setActiveKeyHandle] = useState<number | null>(null)
  const [opError, setOpError] = useState<string | null>(null)
  const [logEntries, setLogEntries] = useState<LogEntry[]>([])

  // Signing State
  const [messageToSign, setMessageToSign] = useState<string>('Hello PQC World')
  const [signatureHex, setSignatureHex] = useState<string | null>(null)
  const [signatureBreakdown, setSignatureBreakdown] = useState<DecodedHssSignature | null>(null)

  const [decodeError, setDecodeError] = useState<string | null>(null)

  const recommendedParams = useMemo(
    () =>
      LMS_PARAMETER_SETS.filter((p) =>
        (WORKSHOP_DISPLAY_PARAMS.lms as readonly string[]).includes(p.id)
      ),
    []
  )
  const extraParams = useMemo(
    () => LMS_PARAMETER_SETS.filter((p) => !recommendedParams.includes(p)),
    [recommendedParams]
  )
  const renderParams = (params: LMSParameterSet[]) =>
    params.map((param) => {
      const isProductionOnly = Math.max(...param.levelHeights) > 15
      return (
        <div key={param.id}>
          <Button
            variant="ghost"
            onClick={() => {
              setSelectedParamId(param.id)
              setActiveKeyHandle(null)
              setSignatureHex(null)
            }}
            className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors max-md:min-h-touch ${
              isProductionOnly
                ? selectedParamId === param.id
                  ? 'bg-muted/30 text-muted-foreground border border-border/50'
                  : 'bg-muted/20 text-muted-foreground border border-border/30'
                : selectedParamId === param.id
                  ? 'bg-primary/20 text-primary border border-primary/50'
                  : 'bg-muted/50 text-muted-foreground border border-border hover:border-primary/30'
            }`}
          >
            {param.name}
            {isProductionOnly && (
              <span className="ml-1 type-small text-muted-foreground">prod</span>
            )}
            {/* Which document defines this set. RFC 8554 is the original
                      LMS/HSS; RFC 9858 added the 192-bit and SHAKE256 families
                      in 2025. SP 800-208 approves both but assigns numeric
                      identifiers to neither — those come from IANA. */}
            <span className="ml-1.5 type-small font-normal text-muted-foreground">
              {param.provenance}
            </span>
          </Button>
        </div>
      )
    })

  const selected: LMSParameterSet =
    LMS_PARAMETER_SETS.find((p) => p.id === selectedParamId) || LMS_PARAMETER_SETS[0]

  const treeDepth = Math.min(selected.treeHeight, 5)
  const totalLeaves = Math.pow(2, treeDepth)

  const handleGenerateKey = useCallback(async () => {
    if (!hsm.isReady || !hsm.hSessionRef.current || !hsm.moduleRef.current) return
    setIsGenerating(true)
    setOpError(null)
    setSignatureHex(null)
    setSignatureBreakdown(null)
    setDecodeError(null)
    const opLabel = `Generating LMS keypair (${selected.name}, tree height ${selected.treeHeight})…`
    const startedAt = performance.now()
    setLogEntries([{ status: 'pending', message: opLabel }])
    try {
      // Defer execution slightly to allow UI to show "Generating..."
      await new Promise((r) => setTimeout(r, 100))

      // The parameter set carries its own per-level ordinals — do NOT derive
      // them from treeHeight here. That derivation is exactly what collapsed
      // HSS-L2 (H10x2) into a single height-20 tree: 2^20 leaves instead of
      // 2^10, ~1000x the work, while the UI drew "L=2". Both arrays must be
      // passed and must match the level count, or rust/src/crypto/lms.rs
      // rejects the call (it requires lms_params.len() == levels ==
      // lmots_params.len()).
      const M = hsm.moduleRef.current
      const hSession = hsm.hSessionRef.current
      const { privHandle } = hsm_generateStatefulKeyPair(
        M,
        hSession,
        CKM_HSS_KEY_PAIR_GEN,
        CKK_HSS,
        selected.lmsParams[0],
        selected.lmotsParams[0],
        selected.lmsParams,
        selected.lmotsParams
      )

      setActiveKeyHandle(privHandle)
      hsm.registerKey(M, hSession, {
        handle: privHandle,
        family: 'hss',
        role: 'private',
        label: `HSS Key (${selected.name})`,
        generatedAt: formatSessionTime(new Date()),
      })
      setLogEntries([
        {
          status: 'success',
          message: `${opLabel.replace('Generating', 'Generated').replace('…', '')} — handle ${privHandle}`,
          durationMs: Math.round(performance.now() - startedAt),
        },
      ])
    } catch (e: unknown) {
      const msg = translateCryptoError(e instanceof Error ? e.message : String(e))
      setOpError(msg)
      setLogEntries([
        {
          status: 'error',
          message: `${opLabel} — ${msg}`,
          durationMs: Math.round(performance.now() - startedAt),
        },
      ])
    } finally {
      setIsGenerating(false)
    }
  }, [hsm, selected])

  const handleSign = useCallback(() => {
    if (!hsm.isReady || !activeKeyHandle || !hsm.moduleRef.current || !hsm.hSessionRef.current)
      return
    try {
      const msgBytes = new TextEncoder().encode(messageToSign)

      const sig = hsm_statefulSignBytes(
        hsm.moduleRef.current,
        hsm.hSessionRef.current,
        CKM_HSS,
        activeKeyHandle,
        msgBytes
      )

      setSignatureHex(toHex(sig))
      setSignatureBreakdown(null)
      setDecodeError(null)
      setOpError(null)
      try {
        setSignatureBreakdown(decodeHssSignature(sig))
      } catch (error) {
        setDecodeError(error instanceof Error ? error.message : String(error))
      }
    } catch (e: unknown) {
      setSignatureHex(null)
      setSignatureBreakdown(null)
      setDecodeError(null)
      setOpError(translateCryptoError(e instanceof Error ? e.message : String(e)))
    }
  }, [hsm, activeKeyHandle, messageToSign])

  return (
    <div className="space-y-6">
      <LiveHSMToggle hsm={hsm} operations={LIVE_OPERATIONS} />
      <div>
        <h3 className="type-section-title mb-2">LMS Key Generation</h3>
        <p className="text-sm text-muted-foreground">
          Select an LMS parameter set to visualize the Merkle tree structure, key sizes, and signing
          capacity. The tree height determines how many one-time signatures are available. Parameter
          formats are described in{' '}
          <LibraryRefLink to="/library?ref=RFC%208554">RFC 8554</LibraryRefLink>, with additional
          n=24 and SHAKE typecodes in{' '}
          <LibraryRefLink to="/library?ref=RFC%209858">RFC 9858</LibraryRefLink>.
        </p>
        <p className="text-xs text-status-warning mt-2 flex items-center gap-1.5">
          <span className="font-bold">NSA CNSA 2.0:</span> single-tree LMS and XMSS are approved for
          firmware and software signing (ML-DSA-87 is also allowed), and LMS with SHA-256/192 is
          recommended. NSA&apos;s CNSA 2.0 FAQ (version 2.2) mandates CNSA 2.0 algorithms for
          national security systems by 31 December {CNSA_2_0.fullEnforcement}, unless otherwise
          noted.
        </p>
      </div>

      {/* Parameter selector */}
      <div>
        <div className="mb-2">
          <span className="text-sm font-bold text-foreground">Parameter Set</span>
        </div>
        <div className="flex flex-wrap gap-2">{renderParams(recommendedParams)}</div>
        {extraParams.length > 0 && (
          <div className="mt-2">
            <Expander
              title="Show all params"
              open={showAllParams}
              onOpenChange={setShowAllParams}
              compact
            >
              <div className="flex flex-wrap gap-2">{renderParams(extraParams)}</div>
            </Expander>
          </div>
        )}
        {Math.max(...selected.levelHeights) > 15 && (
          <p className="type-small text-muted-foreground">
            H{selected.treeHeight}: 2^{selected.treeHeight} signatures — keygen takes minutes.
            Production deployments only.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Merkle tree visualization */}
        <div className="bg-muted/50 rounded-lg p-4 border border-border">
          <h4 className="type-block-title mb-3">
            {selected.variant === 'multi-tree'
              ? 'HSS Multi-Tree Structure (L=2)'
              : 'LMS Single-Tree Structure (L=1)'}
          </h4>

          <div className="space-y-6 overflow-x-auto">
            {/* Top Tree (always rendered) */}
            <div className="space-y-2">
              {selected.variant === 'multi-tree' && (
                <div className="text-center font-bold type-small text-primary mb-2 border-b border-primary/20 pb-1">
                  Top Tree (Layer 1) - Root is the Public Key
                </div>
              )}

              <div className="flex justify-center">
                <div className="px-3 py-1.5 rounded bg-primary/20 text-primary type-small font-bold border border-primary/30">
                  {selected.variant === 'multi-tree' ? 'HSS Root (PK)' : 'Root (PK)'}
                </div>
              </div>

              {Array.from({ length: treeDepth - 1 }, (_, level) => {
                const nodes = Math.pow(2, level + 1)
                const max = Math.min(nodes, 8)
                return (
                  <div key={level} className="flex justify-center gap-1 flex-wrap mt-2">
                    {Array.from({ length: max }, (__, i) => (
                      <div
                        key={i}
                        className="px-1.5 py-1 rounded bg-muted text-muted-foreground type-small font-medium border border-border"
                      >
                        L{level + 1}:{i}
                      </div>
                    ))}
                    {nodes > max && (
                      <div className="px-1.5 py-1 text-muted-foreground type-small">
                        ...+{nodes - max}
                      </div>
                    )}
                  </div>
                )
              })}

              <div className="flex justify-center gap-1 flex-wrap mt-2">
                {Array.from({ length: Math.min(totalLeaves, 8) }, (_, i) => (
                  <div
                    key={i}
                    className={`px-1.5 py-1 rounded type-small font-bold border ${i === 0 ? 'bg-success/10 text-success border-success/30' : 'bg-muted/50 text-muted-foreground border-border'}`}
                  >
                    {selected.variant === 'multi-tree' ? `OTS (Signs Root ${i})` : `OTS-${i}`}
                  </div>
                ))}
                {totalLeaves > 8 && (
                  <div className="px-1.5 py-1 text-muted-foreground type-small">
                    ...+{totalLeaves - 8}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Tree Mapping (only for multi-tree) */}
            {selected.variant === 'multi-tree' && (
              <>
                <div className="flex justify-center mb-[-0.5rem] mt-4">
                  <div className="type-small text-muted-foreground bg-background px-2 py-0.5 rounded border border-border z-10">
                    Each Top OTS signs a new Sub-Tree Root
                  </div>
                </div>

                {/* Visualizing the "Mini Trees" distribution */}
                <div className="flex justify-center gap-2 items-center flex-wrap pt-2 px-4 mb-4">
                  {Array.from({ length: Math.min(totalLeaves, 4) }, (_, i) => (
                    <div
                      key={i}
                      className={`flex flex-col items-center p-2 rounded border border-dashed ${i === 0 ? 'bg-success/5 border-success/40' : 'bg-muted/30 border-border opacity-50'}`}
                    >
                      <div
                        className={`type-small font-bold ${i === 0 ? 'text-success' : 'text-muted-foreground'} mb-1`}
                      >
                        {i === 0 ? 'Active' : 'Pending...'}
                      </div>
                      <div
                        className={`w-8 h-8 rounded shrink-0 flex items-center justify-center type-small ${i === 0 ? 'bg-success/20 text-success' : 'bg-muted text-muted-foreground'}`}
                      >
                        T{i}
                      </div>
                      <div className="type-small text-muted-foreground mt-1">
                        Leaves: {Math.pow(2, selected.levelHeights[0]).toLocaleString()}
                      </div>
                    </div>
                  ))}
                  {totalLeaves > 4 && (
                    <div className="type-small text-muted-foreground px-2">
                      ... {totalLeaves - 4} more sub-trees
                    </div>
                  )}
                </div>

                <div className="space-y-2 pt-2 bg-success/5 rounded-lg border border-success/20 p-2 relative">
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-success/10 text-success type-small font-bold px-2 py-0.5 rounded border border-success/30">
                    Zooming into Sub-Tree T0
                  </div>

                  <div className="flex justify-center mt-3">
                    <div className="px-3 py-1.5 rounded bg-success/20 text-success type-small font-bold border border-success/30">
                      Sub-Tree Root 0
                    </div>
                  </div>

                  {Array.from({ length: treeDepth - 1 }, (_, level) => {
                    const nodes = Math.pow(2, level + 1)
                    const max = Math.min(nodes, 8)
                    return (
                      <div key={level} className="flex justify-center gap-1 flex-wrap mt-2">
                        {Array.from({ length: max }, (__, i) => (
                          <div
                            key={i}
                            className="px-1.5 py-1 rounded bg-success/10 text-success/80 type-small font-medium border border-success/20"
                          >
                            L{level + 1}:{i}
                          </div>
                        ))}
                        {nodes > max && (
                          <div className="px-1.5 py-1 text-success/60 type-small">
                            ...+{nodes - max}
                          </div>
                        )}
                      </div>
                    )
                  })}

                  <div className="flex justify-center gap-1 flex-wrap mt-2">
                    {Array.from({ length: Math.min(totalLeaves, 8) }, (_, i) => (
                      <div
                        key={i}
                        className={`px-1.5 py-1 rounded type-small font-bold border ${i === 0 ? 'bg-primary/10 text-primary border-primary/30' : 'bg-success/5 text-success/60 border-success/20'}`}
                      >
                        Actual OTS-{i}
                      </div>
                    ))}
                    {totalLeaves > 8 && (
                      <div className="px-1.5 py-1 text-success/60 type-small">
                        ...+{totalLeaves - 8}
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-border">
            <p className="type-small text-status-warning mb-3 leading-relaxed">
              <span className="font-bold">Stateful scheme:</span> each signature consumes one OTS
              key. Once all 2^H signatures are used, this key is permanently exhausted and cannot
              sign again.
            </p>
            <Button
              variant="default"
              onClick={handleGenerateKey}
              disabled={!hsm.isReady || isGenerating}
              className="w-full font-bold"
            >
              <Key className="mr-2 h-4 w-4" />
              {isGenerating
                ? 'Generating Merkle Tree...'
                : `Generate ${selected.variant === 'multi-tree' ? 'HSS' : 'LMS'} Key`}
            </Button>
          </div>
        </div>

        {/* Right: Parameter details and Tradeoffs */}
        <div id="lms-keygen-section" className="space-y-4">
          <div className="bg-muted/50 rounded-lg p-4 border border-border">
            <h4 className="type-eyebrow mb-3 flex items-center gap-2">
              Key Parameters & Impact
              <Info size={14} className="text-primary" />
            </h4>
            <div className="space-y-3">
              {[
                {
                  label: 'Scheme / Variant',
                  value:
                    selected.variant === 'multi-tree' ? 'Multi-tree (HSS)' : 'Single tree (LMS)',
                },
                {
                  label: 'Tree Height (H)',
                  value: String(selected.treeHeight),
                  helper:
                    Math.max(...selected.levelHeights) > 10
                      ? 'Long generation time: the engine builds every leaf of the tree.'
                      : `Yields ${formatSignatureCount(selected.maxSignatures)} signatures. Key generation handles 2^${selected.treeHeight} leaves.`,
                },
                {
                  label: 'Winternitz (W)',
                  value: String(selected.winternitzParam),
                  helper:
                    selected.winternitzParam === 8
                      ? 'W=8: Tiny signatures, extremely slow signing/verification.'
                      : selected.winternitzParam === 1
                        ? 'W=1: Massive signatures, highly optimized speed.'
                        : `W=${selected.winternitzParam}: Balanced signature size vs compute speed tradeoff.`,
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="border-b border-border/50 pb-2 last:border-0 last:pb-0"
                >
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted-foreground">{row.label}</span>
                    <span className="font-bold text-foreground">{row.value}</span>
                  </div>
                  {row.helper && (
                    <div className="type-small text-foreground bg-primary/5 p-1 rounded">
                      {row.helper}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="bg-muted/50 rounded-lg p-4 border border-border">
            <h4 className="type-eyebrow mb-3 flex items-center gap-2">Performance Matrix</h4>
            <div className="flex justify-between text-xs items-center mb-2">
              <span className="text-muted-foreground">Signature Size</span>
              <span className="font-bold text-foreground block">
                {formatBytes(selected.signatureSize)}
              </span>
            </div>
            <div className="flex justify-between text-xs items-center mb-2">
              <span className="text-muted-foreground">Public Key</span>
              <span className="font-bold text-foreground block">
                {`${selected.publicKeySize} B (HSS; ${selected.publicKeySize - 4} B bare LMS)`}
              </span>
            </div>
            <div className="flex justify-between text-xs items-center">
              <span className="text-muted-foreground">Max Signatures</span>
              <span className="font-bold text-foreground block">
                {formatSignatureCount(selected.maxSignatures)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {activeKeyHandle && (
        <div className="p-6 border border-primary/30 bg-primary/5 rounded-lg space-y-6 mt-6">
          <h3 className="type-block-title flex items-center gap-2">
            <PenLine className="h-5 w-5" /> Interactive Signature Dashboard
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <label
                  htmlFor="lms-sign-input"
                  className="text-xs font-bold text-muted-foreground max-md:min-h-touch"
                >
                  Input Data (String)
                </label>
                <input
                  id="lms-sign-input"
                  type="text"
                  value={messageToSign}
                  onChange={(e) => setMessageToSign(e.target.value)}
                  className="w-full bg-background border border-input rounded px-3 py-2 text-sm max-md:min-h-touch"
                />
              </div>
              <div className="space-y-2">
                <span className="text-xs font-bold text-muted-foreground">
                  Pre-Signature Breakdown (Hex)
                </span>
                <pre className="type-code font-mono bg-muted/60 text-muted-foreground p-3 rounded border border-border/50 break-all whitespace-pre-wrap">
                  {toHex(new TextEncoder().encode(messageToSign))}
                </pre>
              </div>
              <Button variant="ghost" onClick={handleSign} className="w-full max-md:min-h-touch">
                <PenLine className="mr-2 h-4 w-4" /> Sign with CKM_HSS
              </Button>
            </div>

            {signatureHex !== null && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <span className="text-xs font-bold text-foreground">
                    Signature Payload ({signatureHex.length / 2} B)
                  </span>
                  <pre className="type-code font-mono bg-muted/60 text-muted-foreground p-3 rounded border border-border break-all whitespace-pre-wrap h-32 overflow-y-auto">
                    {signatureHex}
                  </pre>
                </div>
                <p className="text-xs text-muted-foreground">
                  Selected UI parameters: {selected.name}; {selected.levelHeights.length} level(s).
                  These settings are separate from the hierarchy and typecodes decoded from the
                  returned bytes.
                </p>
                {decodeError && (
                  <div role="alert" className="text-xs text-destructive">
                    Unable to structurally decode signature: {decodeError}
                  </div>
                )}
                {signatureBreakdown && <HssSignatureLayout decoded={signatureBreakdown} />}
              </div>
            )}
          </div>
        </div>
      )}

      {logEntries.length > 0 && <WorkshopOperationLog entries={logEntries} />}

      {opError && <ErrorAlert message={opError} onRetry={() => void handleGenerateKey()} />}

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
