import { useState, useCallback, useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Expander,
  KnownAnswerTable,
  OperationBar,
  PageTabBar,
  SetupSheet,
  ToolOutput,
  verbLabel,
} from '@/components/grammar'
import { useToolParam } from '@/components/Playground/toolFrame/toolAddress'
import { Info, ShieldCheck, ShieldAlert } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ErrorAlert } from '@/components/ui/error-alert'
import {
  WorkshopOperationLog,
  type LogEntry,
} from '@/components/PKILearning/common/WorkshopOperationLog'
import { useHSM, type HsmKey } from '@/hooks/useHSM'
import { Pkcs11LogPanel } from '@/components/shared/Pkcs11LogPanel'
import { HsmKeyInspector } from '@/components/shared/HsmKeyInspector'
import { LiveHSMToggle } from '@/components/shared/LiveHSMToggle'
import hssKatData from '@/data/kat/lms_hss_rfc8554.json'
import xmssKatData from '@/data/kat/xmss_sha2_10_256_keygen_selfcheck.json'
import {
  CKK_HSS,
  CKM_HSS,
  CKM_XMSS_KEY_PAIR_GEN,
  CKK_XMSS,
  CKP_XMSS_SHA2_10_256,
  CKM_XMSS,
} from '@/wasm/softhsm/constants'
import { hsm_generateStatefulKeyPair, hsm_statefulSignBytes } from '@/wasm/softhsm/pqc'
import {
  hsm_importStatefulPublicKey,
  hsm_statefulVerifyBytes,
  hsm_setKatSeed,
  hsm_extractKeyValue,
} from '@/wasm/softhsm'
import { StateManagementVisualizer } from './StateManagementVisualizer'
import { tamperSampleMessage } from './tamperSampleMessage'
import { XMSSKeyGenDemo } from './XMSSKeyGenDemo'
import { formatSessionTime } from '@/lib/format'

function hexToBytes(hex: string): Uint8Array {
  const cleaned = hex.replace(/\s+/g, '')
  if (cleaned.length === 0 || cleaned.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(cleaned)) {
    throw new Error(
      'Invalid signature hex — enter an even number of hexadecimal characters (0–9, a–f).'
    )
  }
  return Uint8Array.from(cleaned.match(/.{2}/g)!.map((b) => parseInt(b, 16)))
}
function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

type KatRow = {
  label: string
  hex: string
  type?: 'data' | 'header' | 'pass' | 'fail' | 'warn'
}

const LIVE_OPERATIONS = ['C_GenerateKeyPair', 'C_SignInit', 'C_Sign']
const VERIFY_OPERATIONS = [
  'C_GenerateKeyPair',
  'C_SignInit',
  'C_Sign',
  'C_VerifyInit',
  'C_Verify',
  'C_GetAttributeValue',
]

type TabId = 'hss' | 'xmss' | 'comparison' | 'kat'

/** The four sections, with the slug of each visible label for ?tab=. */
const TAB_SLUGS: { id: TabId; slug: string; label: string }[] = [
  { id: 'hss', slug: 'hss-lms-explorer', label: 'HSS / LMS Explorer' },
  { id: 'xmss', slug: 'xmss-mt-explorer', label: 'XMSS / MT Explorer' },
  { id: 'comparison', slug: 'architecture-comparison', label: 'Architecture Comparison' },
  { id: 'kat', slug: 'kat-vectors', label: 'KAT Vectors' },
]

export function StatefulSignaturesDemo() {
  const hsm = useHSM('rust') // signing engine
  const hsmCpp = useHSM('cpp') // verification engine
  // ?tab= keeps the section in the address (P3); the first section has no parameter.
  const [tabParam, setTabParam] = useToolParam('tab', {
    allowed: TAB_SLUGS.map((t) => t.slug),
    initial: TAB_SLUGS[0].slug,
  })
  const activeTab: TabId = TAB_SLUGS.find((t) => t.slug === tabParam)?.id ?? 'hss'
  const [katScheme, setKatScheme] = useState<'hss' | 'xmss'>('hss')
  const [hssKatStatus, setHssKatStatus] = useState<string | null>(null)
  const [xmssKatStatus, setXmssKatStatus] = useState<string | null>(null)

  const [hssHexRows, setHssHexRows] = useState<KatRow[]>([])
  const [xmssHexRows, setXmssHexRows] = useState<KatRow[]>([])

  // Auto-initialize the C++ verification engine on mount.
  // The Rust engine is already handled by LiveHSMToggle — do NOT call hsm.initialize() here
  // or it races with LiveHSMToggle's effect, corrupts the WASM session, and permanently
  // sets isExhausted=true (signBackend returns false → setIsExhausted(true)).
  useEffect(() => {
    if (hsmCpp.phase === 'idle') hsmCpp.initialize()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Cross-engine verify state ─────────────────────────────────────────────
  const [selectedPubHandle, setSelectedPubHandle] = useState<number | null>(null)
  const [verifyMessage, setVerifyMessage] = useState('Hello, world!')
  const [verifySignatureHex, setVerifySignatureHex] = useState('')
  const [verifyResult, setVerifyResult] = useState<boolean | null>(null)
  const [tamperMessage, setTamperMessage] = useState(false)
  const [tamperSignature, setTamperSignature] = useState(false)
  const [isVerifying, setIsVerifying] = useState(false)
  const [verifyError, setVerifyError] = useState<string | null>(null)
  const [logEntries, setLogEntries] = useState<LogEntry[]>([])

  // Rust pubHandle → C++ pubHandle
  const importedRustHandles = useRef(new Set<number>())
  const [cppHandleMap, setCppHandleMap] = useState<Record<number, number>>({})
  const [importError, setImportError] = useState<string | null>(null)

  // Selecting a key just updates state — the useEffect below does the actual import
  // so it retries automatically if C++ isn't ready yet at click time.
  const handleSelectKey = useCallback((rustHandle: number) => {
    setSelectedPubHandle(rustHandle)
    setVerifyResult(null)
    setImportError(null)
  }, [])

  // Import effect: runs whenever selectedPubHandle or hsmCpp.isReady changes.
  // Uses key.rawBytes (cached at generation time) — no C_GetAttributeValue call needed.
  // Retries automatically once hsmCpp.isReady flips to true if C++ wasn't ready at click time.
  useEffect(() => {
    if (selectedPubHandle === null || !hsmCpp.isReady) return
    if (importedRustHandles.current.has(selectedPubHandle)) return

    const M_cpp = hsmCpp.moduleRef.current
    if (!M_cpp) return
    const hSession_cpp = hsmCpp.hSessionRef.current

    const key = hsm.keys.find((k) => k.handle === selectedPubHandle)
    if (!key?.rawBytes) {
      setImportError('Public key bytes not cached — regenerate the key pair.')
      return
    }

    try {
      const keyType = key.family === 'xmss' ? CKK_XMSS : CKK_HSS
      const cppHandle = hsm_importStatefulPublicKey(
        M_cpp,
        hSession_cpp,
        keyType,
        key.rawBytes,
        key.paramSet
      )
      hsmCpp.registerKey(M_cpp, hSession_cpp, {
        handle: cppHandle,
        family: key.family,
        role: 'public',
        label: key.label,
        generatedAt: key.generatedAt,
      })
      importedRustHandles.current.add(selectedPubHandle)
      setCppHandleMap((prev) => ({ ...prev, [selectedPubHandle]: cppHandle }))
      setImportError(null)
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      console.warn('[StatefulSignaturesDemo] C_CreateObject failed:', msg)
      setImportError(`C_CreateObject (C++) failed: ${msg}`)
    }
  }, [selectedPubHandle, hsmCpp.isReady]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleHssKAT = useCallback(() => {
    if (!hsm.isReady || !hsm.hSessionRef.current || !hsm.moduleRef.current) return
    setHssKatStatus(null)
    setHssHexRows([])
    const M = hsm.moduleRef.current
    const session = hsm.hSessionRef.current
    try {
      const tc = hssKatData.test_cases[0]
      const msgBytes = hexToBytes(tc.message_hex)
      const sigBytes = hexToBytes(tc.signature_hex)
      const pubKeyBytes = hexToBytes(tc.pub_key_hex)
      const rows: KatRow[] = []

      rows.push({ label: 'Source', hex: 'RFC 8554 Appendix F · Test Case 1', type: 'header' })
      rows.push({
        label: 'Algorithm',
        hex: `HSS L=${tc.levels} · ${tc.lms_type} (h=5) · ${tc.lmots_type}`,
      })
      rows.push({ label: 'Public key', hex: `${tc.pub_key_len} B — ${tc.pub_key_hex}` })
      rows.push({ label: 'Message', hex: `${msgBytes.length} B — ${tc.message_hex}` })
      rows.push({
        label: 'Signature',
        hex: `${tc.signature_len} B — Nspk=${parseInt(tc.signature_hex.slice(0, 8), 16)} — ${tc.signature_hex.slice(0, 64)}…`,
      })

      rows.push({
        label: 'C_CreateObject',
        hex: 'CKO_PUBLIC_KEY + CKK_HSS + CKA_VALUE + CKA_VERIFY=true',
        type: 'header',
      })
      const pubHandle = hsm_importStatefulPublicKey(M, session, CKK_HSS, pubKeyBytes)
      hsm.registerKey(M, session, {
        handle: pubHandle,
        family: 'hss',
        role: 'public',
        label: 'HSS Pubkey (RFC 8554 App. F)',
        generatedAt: formatSessionTime(new Date()),
      })
      const importedPubBytes = hsm_extractKeyValue(M, session, pubHandle)
      const importedPubHex = bytesToHex(importedPubBytes)
      const pubMatch = importedPubHex === tc.pub_key_hex
      rows.push({ label: '→ handle', hex: `0x${pubHandle.toString(16).padStart(8, '0')}` })
      rows.push({ label: 'RFC pubkey (60 B)', hex: tc.pub_key_hex })
      rows.push({
        label: 'Read-back pubkey',
        hex: `${importedPubHex} ${pubMatch ? '✓ matches RFC' : '✗ mismatch'}`,
        type: pubMatch ? 'pass' : 'fail',
      })

      rows.push({
        label: 'C_VerifyInit + C_Verify',
        hex: `CKM_HSS · msg=${msgBytes.length} B · sig=${sigBytes.length} B`,
        type: 'header',
      })
      const ckrCode = hsm_statefulVerifyBytes(M, session, CKM_HSS, pubHandle, msgBytes, sigBytes)
      const passed = ckrCode === 0
      rows.push({
        label: '→ C_Verify result',
        hex: `0x${ckrCode.toString(16).padStart(8, '0')} — ${passed ? 'CKR_OK ✓' : 'INVALID ✗'}`,
        type: passed ? 'pass' : 'fail',
      })

      rows.push({
        label: 'VERDICT',
        hex: passed ? 'PASS ✓' : 'FAIL ✗',
        type: passed ? 'pass' : 'fail',
      })
      setHssHexRows(rows)

      setHssKatStatus(
        passed
          ? `PASS — C_Verify CKR_OK · RFC 8554 Appendix F Test Case 1 (HSS L=2, LMS_SHA256_M32_H5, LMOTS_SHA256_N32_W8)`
          : `FAIL — C_Verify returned 0x${ckrCode.toString(16).padStart(8, '0')} (expected CKR_OK = 0x00000000)`
      )
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e)
      setHssHexRows([{ label: 'EXCEPTION', hex: msg, type: 'fail' }])
      setHssKatStatus(`FAIL: ${msg}`)
    }
  }, [hsm])

  const handleXmssKAT = useCallback(() => {
    if (!hsm.isReady || !hsm.hSessionRef.current || !hsm.moduleRef.current) return
    setXmssKatStatus(null)
    setXmssHexRows([])
    const M = hsm.moduleRef.current
    const session = hsm.hSessionRef.current
    try {
      const tc = xmssKatData.test_cases[0]
      const msgBytes = hexToBytes(tc.message_hex)
      const expectedPubHex = tc.expected_pub_key_hex
      const rows: KatRow[] = []

      rows.push({
        label: 'Source',
        hex: 'NIST SP 800-208 §5 · RFC 8391 §4.1 (no published KAT vectors)',
        type: 'header',
      })
      rows.push({
        label: 'Parameter set',
        hex: `${xmssKatData.parameter_set} · h=10 · n=32 · w=16 · sig=2500 B`,
      })
      rows.push({
        label: 'Validation method',
        hex: 'Known-seed → deterministic keygen → golden pubkey comparison + round-trip sign/verify',
      })
      rows.push({ label: 'Message', hex: `${msgBytes.length} B — ${tc.message_hex}` })

      rows.push({
        label: '_set_kat_seed',
        hex: `96 B seed: SK_SEED(32×00) ∥ SK_PRF(32×00) ∥ PUB_SEED(32×00)`,
        type: 'header',
      })
      rows.push({ label: 'Seed (96 B)', hex: xmssKatData.kat_seed_hex })
      hsm_setKatSeed(M, xmssKatData.kat_seed_hex)

      rows.push({
        label: 'C_GenerateKeyPair',
        hex: 'CKM_XMSS_KEY_PAIR_GEN · CKP_XMSS_SHA2_10_256',
        type: 'header',
      })
      const { pubHandle, privHandle } = hsm_generateStatefulKeyPair(
        M,
        session,
        CKM_XMSS_KEY_PAIR_GEN,
        CKK_XMSS,
        CKP_XMSS_SHA2_10_256
      )
      hsm.registerKey(M, session, {
        handle: privHandle,
        family: 'xmss',
        role: 'private',
        label: 'XMSS Privkey (zero seed)',
        generatedAt: formatSessionTime(new Date()),
      })
      rows.push({ label: '→ privHandle', hex: `0x${privHandle.toString(16).padStart(8, '0')}` })
      rows.push({ label: '→ pubHandle', hex: `0x${pubHandle.toString(16).padStart(8, '0')}` })

      rows.push({
        label: 'Pubkey comparison',
        hex: `Expected (golden) vs. Derived (zero seed) — ${tc.expected_pub_key_len} B each`,
        type: 'header',
      })
      const actualPubBytes = hsm_extractKeyValue(M, session, pubHandle)
      const actualPubHex = bytesToHex(actualPubBytes)
      const pubkeyMatch = actualPubHex === expectedPubHex
      // Find first differing byte for diagnostics
      const firstDiff = pubkeyMatch
        ? -1
        : [...Array(Math.min(expectedPubHex.length, actualPubHex.length) / 2)].findIndex(
            (_, i) =>
              expectedPubHex.slice(i * 2, i * 2 + 2) !== actualPubHex.slice(i * 2, i * 2 + 2)
          )
      rows.push({ label: 'Expected pubkey (68 B)', hex: expectedPubHex })
      rows.push({
        label: 'Derived pubkey  (68 B)',
        hex: `${actualPubHex}`,
        type: pubkeyMatch ? 'pass' : 'fail',
      })
      rows.push({
        label: 'Pubkey match',
        hex: pubkeyMatch
          ? `✓ MATCH — all ${tc.expected_pub_key_len} B identical`
          : `✗ MISMATCH — first difference at byte ${firstDiff}`,
        type: pubkeyMatch ? 'pass' : 'fail',
      })

      rows.push({
        label: 'C_SignInit + C_Sign',
        hex: `CKM_XMSS · privHandle=0x${privHandle.toString(16)} · msg=${msgBytes.length} B`,
        type: 'header',
      })
      const sig = hsm_statefulSignBytes(M, session, CKM_XMSS, privHandle, msgBytes)
      const sigLenOk = sig.length === tc.expected_sig_len
      rows.push({
        label: `→ sig length`,
        hex: `${sig.length} B ${sigLenOk ? `✓ (expected ${tc.expected_sig_len} B)` : `✗ (expected ${tc.expected_sig_len} B)`}`,
        type: sigLenOk ? 'pass' : 'fail',
      })
      rows.push({ label: 'Signature (2500 B)', hex: bytesToHex(sig) })

      rows.push({
        label: 'C_VerifyInit + C_Verify',
        hex: `CKM_XMSS · pubHandle=0x${pubHandle.toString(16)} · sig=${sig.length} B`,
        type: 'header',
      })
      const ckrCode = hsm_statefulVerifyBytes(M, session, CKM_XMSS, pubHandle, msgBytes, sig)
      const verifyOk = ckrCode === 0
      rows.push({
        label: '→ C_Verify result',
        hex: `0x${ckrCode.toString(16).padStart(8, '0')} — ${verifyOk ? 'CKR_OK ✓' : 'INVALID ✗'}`,
        type: verifyOk ? 'pass' : 'fail',
      })

      const allPass = pubkeyMatch && verifyOk && sigLenOk
      rows.push({
        label: 'VERDICT',
        hex: allPass ? 'PASS ✓' : 'FAIL ✗',
        type: allPass ? 'pass' : 'fail',
      })
      setXmssHexRows(rows)

      if (allPass) {
        setXmssKatStatus(
          `PASS — Pubkey matches golden · C_Verify CKR_OK · sig ${sig.length} B (NIST SP 800-208 XMSS-SHA2_10_256)`
        )
      } else if (!pubkeyMatch) {
        setXmssKatStatus(
          `FAIL — Pubkey mismatch at byte ${firstDiff}: seed injection did not produce expected key`
        )
      } else if (!verifyOk) {
        setXmssKatStatus(`FAIL — C_Verify returned 0x${ckrCode.toString(16).padStart(8, '0')}`)
      } else {
        setXmssKatStatus(
          `WARN — Sig length mismatch: got ${sig.length} B, expected ${tc.expected_sig_len} B`
        )
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e)
      setXmssHexRows([{ label: 'EXCEPTION', hex: msg, type: 'fail' }])
      setXmssKatStatus(`FAIL: ${msg}`)
    }
  }, [hsm])

  // ── Cross-engine verify handler ───────────────────────────────────────────

  const handleVerify = useCallback(() => {
    if (selectedPubHandle === null || !verifySignatureHex) return
    const cppHandle = cppHandleMap[selectedPubHandle]
    if (cppHandle === undefined || !hsmCpp.isReady || !hsmCpp.moduleRef.current) return
    setIsVerifying(true)
    setVerifyError(null)
    const selectedPubKey = hsm.keys.find((k) => k.handle === selectedPubHandle)
    const M = hsmCpp.moduleRef.current
    const session = hsmCpp.hSessionRef.current
    const opLabel = `Cross-engine verify (${selectedPubKey?.family ?? 'stateful'} signature, C++ engine)…`

    const startedAt = performance.now()
    setLogEntries((prev) => [...prev, { status: 'pending', message: opLabel }])
    try {
      let msgBytes = new TextEncoder().encode(verifyMessage)
      let sigBytes = hexToBytes(verifySignatureHex)
      if (tamperMessage) {
        msgBytes = tamperSampleMessage(msgBytes)
      }
      if (tamperSignature) {
        const tmp = new Uint8Array(sigBytes)
        tmp[8] ^= 0xff
        sigBytes = tmp
      }
      const mechType = selectedPubKey?.family === 'xmss' ? CKM_XMSS : CKM_HSS
      const schemeNote =
        selectedPubKey?.family === 'xmss'
          ? 'XMSS: WOTS+ chain reconstruction + bitmask XOR path'
          : 'HSS: walking LMS Merkle tree(s)'
      hsmCpp.addStepLog(`[C++] C_VerifyInit + C_Verify (${schemeNote})`)
      const ckrCode = hsm_statefulVerifyBytes(M, session, mechType, cppHandle, msgBytes, sigBytes)
      const ok = ckrCode === 0
      setVerifyResult(ok)
      hsmCpp.addStepLog(
        ok
          ? '[C++] Result: CKR_OK (0x00000000) — Rust signature validated by C++ engine ✓'
          : `[C++] Result: 0x${ckrCode.toString(16).padStart(8, '0')} — signature invalid`
      )
      setLogEntries((prev) => {
        const next = [...prev]
        next[next.length - 1] = {
          status: ok ? 'success' : 'error',
          message: ok
            ? `Cross-engine verify — signature valid (CKR_OK)`
            : `Cross-engine verify — signature invalid (0x${ckrCode.toString(16).padStart(8, '0')})`,

          durationMs: Math.round(performance.now() - startedAt),
        }
        return next
      })
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      setVerifyError(msg)
      setLogEntries((prev) => {
        const next = [...prev]
        next[next.length - 1] = {
          status: 'error',
          message: `Cross-engine verify — ${msg}`,

          durationMs: Math.round(performance.now() - startedAt),
        }
        return next
      })
    } finally {
      setIsVerifying(false)
    }
  }, [
    hsmCpp,
    hsm.keys,
    selectedPubHandle,
    cppHandleMap,
    verifyMessage,
    verifySignatureHex,
    tamperMessage,
    tamperSignature,
  ])

  // Why the cross-engine Verify button is disabled, in the order the reader fixes it (null = ready).
  const verifyBlockedReason: string | null =
    selectedPubHandle === null
      ? 'select a key pair in step 1.'
      : !verifySignatureHex
        ? 'paste the signature hex in step 2 (use Copy on a signature in the signing log above).'
        : !hsmCpp.isReady
          ? 'the C++ verification engine is still loading.'
          : cppHandleMap[selectedPubHandle] === undefined
            ? 'the public key is still being imported into the C++ engine.'
            : isVerifying
              ? 'a verification is already running.'
              : null

  return (
    <div className="space-y-6">
      <LiveHSMToggle hsm={hsm} operations={LIVE_OPERATIONS} />

      <Card className="border border-input overflow-hidden">
        <CardHeader className="bg-muted/30 border-b border-border/50 pb-4">
          <CardTitle as="h2" className="type-block-title">
            Stateful Hash Signatures
          </CardTitle>
          <CardDescription>
            Strictly operating under PKCS#11 v3.2: <code>CKM_HSS</code> and <code>CKM_XMSS</code>.
          </CardDescription>
        </CardHeader>

        <CardContent className="p-0">
          <p className="px-4 pt-2 type-small font-medium text-muted-foreground sm:hidden">
            Scroll sideways to see all sections →
          </p>
          <PageTabBar
            label="Stateful signature sections"
            tabs={TAB_SLUGS.map((t) => ({ slug: t.slug, label: t.label }))}
            value={TAB_SLUGS.find((t) => t.id === activeTab)!.slug}
            onChange={(slug) => setTabParam(slug)}
          />

          <div className="p-4 space-y-3">
            {activeTab === 'hss' && (
              <div className="space-y-3">
                <Expander title="PKCS#11 v3.2 compliance & state exhaustion notes" compact>
                  <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 border border-status-info/30 rounded-md bg-status-info/10 text-status-info">
                      <h3 className="type-block-title text-status-info flex items-center gap-2 mb-1">
                        <Info className="h-4 w-4" /> Strict PKCS#11 v3.2 Compliance
                      </h3>
                      <p className="text-xs">
                        Under PKCS#11 v3.2, <strong>LMS</strong> does not have a standalone
                        capability. It is mapped as an <strong>HSS</strong> tree with exactly 1
                        level (<i>L=1</i>).
                      </p>
                    </div>
                    <div className="p-4 border border-status-error/30 rounded-md bg-status-error/10 text-status-error">
                      <h3 className="type-block-title text-status-error flex items-center gap-2 mb-1">
                        <Info className="h-4 w-4" /> State Exhaustion Handling
                      </h3>
                      <p className="text-xs">
                        State exhaustion is managed by the WASM boundary natively returning{' '}
                        <code>CKR_KEY_EXHAUSTED</code> when the Final Node is consumed. Note: this
                        browser WASM engine is an educational sandbox with volatile memory, not a
                        CMVP-validated production HSM with non-volatile monotonic state storage (SP
                        800-208 §8.1).
                      </p>
                    </div>
                  </div>
                </Expander>

                <div className="pt-2 border-t border-border">
                  <StateManagementVisualizer hsm={hsm} />
                </div>

                {/* ── Cross-Engine Verification (HSS) ── */}
                <div className="pt-4 border-t border-border space-y-5">
                  <h3 className="type-block-title flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-primary" />
                    Cross-Engine Verification — Rust Signs · C++ Verifies
                  </h3>
                  {hsmCpp.phase === 'loading' && (
                    <p className="text-xs text-muted-foreground">
                      C++ verification engine initializing…
                    </p>
                  )}
                  {hsmCpp.phase === 'error' && (
                    <ErrorAlert
                      message={`C++ engine failed: ${hsmCpp.error}`}
                      onRetry={() => hsmCpp.initialize()}
                    />
                  )}
                  {logEntries.length > 0 && (
                    <WorkshopOperationLog entries={logEntries} className="max-h-40" />
                  )}
                  {verifyError && <ErrorAlert message={verifyError} onRetry={handleVerify} />}
                  {importError && <ErrorAlert message={importError} />}

                  <SetupSheet
                    count={3}
                    current={hsm.keys.find((k) => k.handle === selectedPubHandle)?.label}
                    className="space-y-5"
                  >
                    {/* Step 1 — Select key pair */}
                    <div className="rounded-xl border border-border bg-card p-4 space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-primary/20 text-primary type-small font-bold flex items-center justify-center shrink-0">
                          1
                        </span>
                        <span className="text-sm font-semibold">Select Key Pair</span>
                        <span className="ml-auto type-small text-muted-foreground">
                          generated above · public key imported into C++ on selection
                        </span>
                      </div>
                      {hsm.keys.filter((k) => k.role === 'public').length === 0 ? (
                        <p className="text-xs text-muted-foreground">
                          No keys yet — generate a key pair in the HSS / LMS Explorer above first.
                        </p>
                      ) : (
                        <fieldset>
                          <legend className="sr-only">
                            Select public key for HSS verification
                          </legend>
                          <div className="space-y-1">
                            {hsm.keys
                              .filter((k) => k.role === 'public')
                              .map((k) => {
                                const cppHandle = cppHandleMap[k.handle]
                                return (
                                  <label
                                    key={k.handle}
                                    className="max-md:min-h-touch flex items-center gap-2 text-xs cursor-pointer"
                                  >
                                    <input
                                      type="radio"
                                      name="hss-verify-pubkey"
                                      checked={selectedPubHandle === k.handle}
                                      onChange={() => handleSelectKey(k.handle)}
                                      className="accent-primary w-3 h-3"
                                    />
                                    <span className="font-mono">{k.label}</span>
                                    <span className="text-muted-foreground font-mono">
                                      [Rust h=0x{k.handle.toString(16).padStart(2, '0')}]
                                    </span>
                                    {cppHandle !== undefined ? (
                                      <span className="text-status-success font-mono type-code">
                                        [C++ h=0x{cppHandle.toString(16).padStart(2, '0')} ✓]
                                      </span>
                                    ) : selectedPubHandle === k.handle ? (
                                      <span className="text-status-warning type-small">
                                        importing into C++…
                                      </span>
                                    ) : null}
                                  </label>
                                )
                              })}
                          </div>
                        </fieldset>
                      )}
                    </div>

                    {/* Step 2 — Message + paste signature hex */}
                    <div
                      className={`rounded-xl border border-border bg-card p-4 space-y-3 ${selectedPubHandle === null ? 'pointer-events-none border-dashed opacity-90' : ''}`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-primary/20 text-primary type-small font-bold flex items-center justify-center shrink-0">
                          2
                        </span>
                        <span className="text-sm font-semibold">Message &amp; Signature</span>
                        <span className="ml-auto type-small text-muted-foreground">
                          copy signature hex from signing log above
                        </span>
                      </div>
                      <div className="space-y-1">
                        <label
                          htmlFor="hss-verify-message"
                          className="block type-small font-medium text-muted-foreground"
                        >
                          Signed message
                        </label>
                        <Input
                          id="hss-verify-message"
                          value={verifyMessage}
                          onChange={(e) => {
                            setVerifyMessage(e.target.value)
                            setVerifyResult(null)
                          }}
                          placeholder="Message that was signed"
                          className="font-mono text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label
                          htmlFor="hss-verify-signature"
                          className="block type-small font-medium text-muted-foreground"
                        >
                          Signature hex
                        </label>
                        <Textarea
                          id="hss-verify-signature"
                          value={verifySignatureHex}
                          onChange={(e) => {
                            setVerifySignatureHex(e.target.value.trim())
                            setVerifyResult(null)
                          }}
                          placeholder="Paste signature hex here (copy from signature log above)"
                          className="font-mono type-code h-20"
                        />
                      </div>
                      {verifySignatureHex && (
                        <p className="type-small text-muted-foreground">
                          {verifySignatureHex.length / 2} B
                        </p>
                      )}
                    </div>
                  </SetupSheet>

                  {/* Step 3 — Tamper controls + Verify */}
                  <div
                    className={`rounded-xl border border-border bg-card p-4 space-y-3 ${selectedPubHandle === null || !verifySignatureHex ? 'pointer-events-none border-dashed opacity-90' : ''}`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-primary/20 text-primary type-small font-bold flex items-center justify-center shrink-0">
                        3
                      </span>
                      <span className="text-sm font-semibold">Verify Signature</span>
                      <span className="ml-auto font-mono type-code bg-highlight text-heading px-1.5 py-0.5 rounded">
                        C_VerifyInit + C_Verify · C++
                      </span>
                    </div>
                    <fieldset>
                      <legend className="sr-only">Tamper Controls</legend>
                      <div className="p-3 border border-status-warning/30 bg-status-warning/5 rounded-md space-y-2">
                        <div className="flex items-center gap-1.5">
                          <ShieldAlert
                            size={13}
                            className="text-status-warning shrink-0"
                            aria-hidden="true"
                          />
                          <span className="type-small font-semibold text-status-warning">
                            Tamper Controls
                          </span>
                        </div>
                        <label className="max-md:min-h-touch flex items-center gap-2 text-xs cursor-pointer">
                          <input
                            type="checkbox"
                            checked={tamperMessage}
                            onChange={(e) => {
                              setTamperMessage(e.target.checked)
                              setVerifyResult(null)
                            }}
                            className="accent-primary w-3 h-3"
                          />
                          Tamper with message — flip first byte (add 0x01 if empty)
                        </label>
                        <label className="max-md:min-h-touch flex items-center gap-2 text-xs cursor-pointer">
                          <input
                            type="checkbox"
                            checked={tamperSignature}
                            onChange={(e) => {
                              setTamperSignature(e.target.checked)
                              setVerifyResult(null)
                            }}
                            className="accent-primary w-3 h-3"
                          />
                          Tamper with signature — flip byte[8] before C_Verify
                        </label>
                        {(tamperMessage || tamperSignature) && (
                          <p className="type-code text-status-warning font-mono">
                            Expected result: CKR_SIGNATURE_INVALID (0x000000C0)
                          </p>
                        )}
                      </div>
                    </fieldset>
                    <OperationBar
                      runningId={isVerifying ? 'verify' : null}
                      operations={[
                        {
                          id: 'verify',
                          label: verbLabel('verify'),
                          onRun: handleVerify,
                          done: verifyResult !== null,
                          disabled: verifyBlockedReason !== null,
                        },
                      ]}
                    />
                    <p
                      id="cross-engine-verify-reason"
                      className="type-small text-muted-foreground"
                      hidden={verifyBlockedReason === null}
                    >
                      {verifyBlockedReason ? `Verify is waiting: ${verifyBlockedReason}` : ''}
                    </p>
                    <ToolOutput
                      state={isVerifying ? 'running' : verifyResult !== null ? 'done' : 'ready'}
                      label="Cross-engine verification output"
                      firstVerb={verbLabel('verify')}
                      verdicts={
                        verifyResult === null
                          ? undefined
                          : [
                              {
                                id: 'cross-engine',
                                label: 'Cross-engine verification',
                                word: verifyResult
                                  ? 'Valid'
                                  : tamperMessage || tamperSignature
                                    ? 'Rejected as expected'
                                    : 'Invalid',
                                detail: verifyResult
                                  ? 'Cross-Engine Parity: Rust signature verified by C++ — CKR_OK'
                                  : 'Signature Invalid — CKR_SIGNATURE_INVALID — tampered data detected',
                              },
                            ]
                      }
                    />
                  </div>

                  {/* Dual PKCS#11 logs + key inspectors */}
                  {(hsm.isReady || hsmCpp.isReady) && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <Pkcs11LogPanel
                        log={hsm.log}
                        onClear={hsm.clearLog}
                        title="Rust Engine · PKCS#11 Log"
                        filterFns={VERIFY_OPERATIONS}
                      />
                      <Pkcs11LogPanel
                        log={hsmCpp.log}
                        onClear={hsmCpp.clearLog}
                        title="C++ Engine · PKCS#11 Log"
                        filterFns={VERIFY_OPERATIONS}
                      />
                    </div>
                  )}
                  {(hsm.isReady || hsmCpp.isReady) && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <HsmKeyInspector
                        keys={hsm.keys}
                        moduleRef={hsm.moduleRef}
                        hSessionRef={hsm.hSessionRef}
                        onRemoveKey={(key: HsmKey) => hsm.removeKey(key.handle)}
                      />
                      <HsmKeyInspector
                        keys={hsmCpp.keys}
                        moduleRef={hsmCpp.moduleRef}
                        hSessionRef={hsmCpp.hSessionRef}
                        onRemoveKey={(key: HsmKey) => hsmCpp.removeKey(key.handle)}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'xmss' && (
              <div className="space-y-6">
                <div className="p-4 border rounded-md bg-muted/50 text-foreground">
                  <h3 className="type-block-title flex items-center gap-2 mb-1">
                    <Info className="h-4 w-4" /> XMSS (eXtended Merkle Signature Scheme)
                  </h3>
                  <p className="text-sm">
                    XMSS applies bitmasks via pseudo-randomly generated tree hashes, removing the
                    requirement for collision resistance. It uses standard <code>CKM_XMSS</code>{' '}
                    keys.
                  </p>
                </div>
                <div className="pt-2 border-t border-border">
                  <XMSSKeyGenDemo hsm={hsm} />
                </div>

                {/* ── Cross-Engine Verification (XMSS) ── */}
                <div className="pt-4 border-t border-border space-y-5">
                  <h3 className="type-block-title flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-primary" />
                    Cross-Engine Verification — Rust Signs · C++ Verifies
                  </h3>
                  {hsmCpp.phase === 'loading' && (
                    <p className="text-xs text-muted-foreground">
                      C++ verification engine initializing…
                    </p>
                  )}
                  {hsmCpp.phase === 'error' && (
                    <ErrorAlert
                      message={`C++ engine failed: ${hsmCpp.error}`}
                      onRetry={() => hsmCpp.initialize()}
                    />
                  )}
                  {logEntries.length > 0 && (
                    <WorkshopOperationLog entries={logEntries} className="max-h-40" />
                  )}
                  {verifyError && <ErrorAlert message={verifyError} onRetry={handleVerify} />}
                  {importError && <ErrorAlert message={importError} />}

                  <SetupSheet
                    count={3}
                    current={hsm.keys.find((k) => k.handle === selectedPubHandle)?.label}
                    className="space-y-5"
                  >
                    {/* Step 1 — Select key pair */}
                    <div className="rounded-xl border border-border bg-card p-4 space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-primary/20 text-primary type-small font-bold flex items-center justify-center shrink-0">
                          1
                        </span>
                        <span className="text-sm font-semibold">Select Key Pair</span>
                        <span className="ml-auto type-small text-muted-foreground">
                          generated above · public key imported into C++ on selection
                        </span>
                      </div>
                      {hsm.keys.filter((k) => k.role === 'public').length === 0 ? (
                        <p className="text-xs text-muted-foreground">
                          No keys yet — generate a key pair in the XMSS / MT Explorer above first.
                        </p>
                      ) : (
                        <fieldset>
                          <legend className="sr-only">
                            Select public key for XMSS verification
                          </legend>
                          <div className="space-y-1">
                            {hsm.keys
                              .filter((k) => k.role === 'public')
                              .map((k) => {
                                const cppHandle = cppHandleMap[k.handle]
                                return (
                                  <label
                                    key={k.handle}
                                    className="max-md:min-h-touch flex items-center gap-2 text-xs cursor-pointer"
                                  >
                                    <input
                                      type="radio"
                                      name="xmss-verify-pubkey"
                                      checked={selectedPubHandle === k.handle}
                                      onChange={() => handleSelectKey(k.handle)}
                                      className="accent-primary w-3 h-3"
                                    />
                                    <span className="font-mono">{k.label}</span>
                                    <span className="text-muted-foreground font-mono">
                                      [Rust h=0x{k.handle.toString(16).padStart(2, '0')}]
                                    </span>
                                    {cppHandle !== undefined ? (
                                      <span className="text-status-success font-mono type-code">
                                        [C++ h=0x{cppHandle.toString(16).padStart(2, '0')} ✓]
                                      </span>
                                    ) : selectedPubHandle === k.handle ? (
                                      <span className="text-status-warning type-small">
                                        importing into C++…
                                      </span>
                                    ) : null}
                                  </label>
                                )
                              })}
                          </div>
                        </fieldset>
                      )}
                    </div>

                    {/* Step 2 — Message + paste signature hex */}
                    <div
                      className={`rounded-xl border border-border bg-card p-4 space-y-3 ${selectedPubHandle === null ? 'pointer-events-none border-dashed opacity-90' : ''}`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-primary/20 text-primary type-small font-bold flex items-center justify-center shrink-0">
                          2
                        </span>
                        <span className="text-sm font-semibold">Message &amp; Signature</span>
                        <span className="ml-auto type-small text-muted-foreground">
                          copy signature hex from signing log above
                        </span>
                      </div>
                      <div className="space-y-1">
                        <label
                          htmlFor="hss-verify-message"
                          className="block type-small font-medium text-muted-foreground"
                        >
                          Signed message
                        </label>
                        <Input
                          id="hss-verify-message"
                          value={verifyMessage}
                          onChange={(e) => {
                            setVerifyMessage(e.target.value)
                            setVerifyResult(null)
                          }}
                          placeholder="Message that was signed"
                          className="font-mono text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label
                          htmlFor="hss-verify-signature"
                          className="block type-small font-medium text-muted-foreground"
                        >
                          Signature hex
                        </label>
                        <Textarea
                          id="hss-verify-signature"
                          value={verifySignatureHex}
                          onChange={(e) => {
                            setVerifySignatureHex(e.target.value.trim())
                            setVerifyResult(null)
                          }}
                          placeholder="Paste signature hex here (copy from signature log above)"
                          className="font-mono type-code h-20"
                        />
                      </div>
                      {verifySignatureHex && (
                        <p className="type-small text-muted-foreground">
                          {verifySignatureHex.length / 2} B
                        </p>
                      )}
                    </div>
                  </SetupSheet>

                  {/* Step 3 — Tamper controls + Verify */}
                  <div
                    className={`rounded-xl border border-border bg-card p-4 space-y-3 ${selectedPubHandle === null || !verifySignatureHex ? 'pointer-events-none border-dashed opacity-90' : ''}`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-primary/20 text-primary type-small font-bold flex items-center justify-center shrink-0">
                        3
                      </span>
                      <span className="text-sm font-semibold">Verify Signature</span>
                      <span className="ml-auto font-mono type-code bg-highlight text-heading px-1.5 py-0.5 rounded">
                        C_VerifyInit + C_Verify · C++
                      </span>
                    </div>
                    <fieldset>
                      <legend className="sr-only">Tamper Controls</legend>
                      <div className="p-3 border border-status-warning/30 bg-status-warning/5 rounded-md space-y-2">
                        <div className="flex items-center gap-1.5">
                          <ShieldAlert
                            size={13}
                            className="text-status-warning shrink-0"
                            aria-hidden="true"
                          />
                          <span className="type-small font-semibold text-status-warning">
                            Tamper Controls
                          </span>
                        </div>
                        <label className="max-md:min-h-touch flex items-center gap-2 text-xs cursor-pointer">
                          <input
                            type="checkbox"
                            checked={tamperMessage}
                            onChange={(e) => {
                              setTamperMessage(e.target.checked)
                              setVerifyResult(null)
                            }}
                            className="accent-primary w-3 h-3"
                          />
                          Tamper with message — flip first byte (add 0x01 if empty)
                        </label>
                        <label className="max-md:min-h-touch flex items-center gap-2 text-xs cursor-pointer">
                          <input
                            type="checkbox"
                            checked={tamperSignature}
                            onChange={(e) => {
                              setTamperSignature(e.target.checked)
                              setVerifyResult(null)
                            }}
                            className="accent-primary w-3 h-3"
                          />
                          Tamper with signature — flip byte[8] before C_Verify
                        </label>
                        {(tamperMessage || tamperSignature) && (
                          <p className="type-code text-status-warning font-mono">
                            Expected result: CKR_SIGNATURE_INVALID (0x000000C0)
                          </p>
                        )}
                      </div>
                    </fieldset>
                    <OperationBar
                      runningId={isVerifying ? 'verify' : null}
                      operations={[
                        {
                          id: 'verify',
                          label: verbLabel('verify'),
                          onRun: handleVerify,
                          done: verifyResult !== null,
                          disabled: verifyBlockedReason !== null,
                        },
                      ]}
                    />
                    <p
                      id="cross-engine-verify-reason"
                      className="type-small text-muted-foreground"
                      hidden={verifyBlockedReason === null}
                    >
                      {verifyBlockedReason ? `Verify is waiting: ${verifyBlockedReason}` : ''}
                    </p>
                    <ToolOutput
                      state={isVerifying ? 'running' : verifyResult !== null ? 'done' : 'ready'}
                      label="Cross-engine verification output"
                      firstVerb={verbLabel('verify')}
                      verdicts={
                        verifyResult === null
                          ? undefined
                          : [
                              {
                                id: 'cross-engine',
                                label: 'Cross-engine verification',
                                word: verifyResult
                                  ? 'Valid'
                                  : tamperMessage || tamperSignature
                                    ? 'Rejected as expected'
                                    : 'Invalid',
                                detail: verifyResult
                                  ? 'Cross-Engine Parity: Rust signature verified by C++ — CKR_OK'
                                  : 'Signature Invalid — CKR_SIGNATURE_INVALID — tampered data detected',
                              },
                            ]
                      }
                    />
                  </div>

                  {/* Dual PKCS#11 logs + key inspectors */}
                  {(hsm.isReady || hsmCpp.isReady) && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <Pkcs11LogPanel
                        log={hsm.log}
                        onClear={hsm.clearLog}
                        title="Rust Engine · PKCS#11 Log"
                        filterFns={VERIFY_OPERATIONS}
                      />
                      <Pkcs11LogPanel
                        log={hsmCpp.log}
                        onClear={hsmCpp.clearLog}
                        title="C++ Engine · PKCS#11 Log"
                        filterFns={VERIFY_OPERATIONS}
                      />
                    </div>
                  )}
                  {(hsm.isReady || hsmCpp.isReady) && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <HsmKeyInspector
                        keys={hsm.keys}
                        moduleRef={hsm.moduleRef}
                        hSessionRef={hsm.hSessionRef}
                        onRemoveKey={(key: HsmKey) => hsm.removeKey(key.handle)}
                      />
                      <HsmKeyInspector
                        keys={hsmCpp.keys}
                        moduleRef={hsmCpp.moduleRef}
                        hSessionRef={hsmCpp.hSessionRef}
                        onRemoveKey={(key: HsmKey) => hsmCpp.removeKey(key.handle)}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'comparison' && (
              <div className="space-y-6">
                <div>
                  <h2 className="type-section-title mb-2">Stateful Signature Architectures</h2>
                  <p className="text-sm text-muted-foreground">
                    LMS (RFC 8554) and XMSS (RFC 8391) are stateful hash-based signature schemes; SP
                    800-208 &quot;approves the use of some but not all of the parameter sets&quot;
                    defined for them. Both build Merkle trees over one-time signatures of the
                    Winternitz type: LMS uses the Leighton-Micali one-time signature (LM-OTS), and
                    XMSS uses WOTS+ (&quot;Both XMSS and XMSS^MT use WOTS+ as a main building
                    block&quot;).
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-5 border border-border rounded-lg bg-card">
                    <div className="flex items-center gap-2 mb-4 pb-2 border-b border-border/50">
                      <div className="p-1.5 bg-primary/20 rounded text-primary">
                        <ShieldCheck size={18} />
                      </div>
                      <h3 className="type-block-title">LMS / HSS</h3>
                    </div>
                    <ul className="space-y-3 text-sm">
                      <li>
                        <strong>RFC Specification:</strong>{' '}
                        <Link to="/library?ref=RFC%208554" className="text-primary hover:underline">
                          RFC 8554
                        </Link>
                      </li>
                      <li>
                        <strong>Cryptographic Base:</strong> Relies on{' '}
                        <em>Second-Preimage Resistance</em> of the underlying hash function (e.g.,
                        SHA-256).
                      </li>
                      <li>
                        <strong>Hashing Design:</strong> Domain-separated Merkle tree
                        concatenations:{' '}
                        <code>H(I || u32str(r) || u16str(D_INTR) || Left || Right)</code>.
                      </li>
                      <li>
                        <strong>Multi-Tree:</strong> Called <strong>HSS</strong> (Hierarchical
                        Signature System). HSS is formally just a layered set of standard LMS trees.
                      </li>
                      <li>
                        <strong>Performance:</strong> Generally faster key generation times compared
                        to XMSS because there are no complex bitmasking iterations during the tree
                        build process.
                      </li>
                    </ul>
                  </div>

                  <div className="p-5 border border-border rounded-lg bg-card text-card-foreground">
                    <div className="flex items-center gap-2 mb-4 pb-2 border-b border-border/50">
                      <div className="p-1.5 bg-secondary/20 rounded text-secondary">
                        <ShieldCheck size={18} />
                      </div>
                      <h3 className="type-block-title">XMSS / XMSS^MT</h3>
                    </div>
                    <ul className="space-y-3 text-sm">
                      <li>
                        <strong>RFC Specification:</strong>{' '}
                        <Link to="/library?ref=RFC%208391" className="text-primary hover:underline">
                          RFC 8391
                        </Link>
                      </li>
                      <li>
                        <strong>Cryptographic Base:</strong> Does not rely on the collision
                        resistance of the hash functions, but on weaker properties such as{' '}
                        <em>multi-target second-preimage resistance</em> (RFC 8391).
                      </li>
                      <li>
                        <strong>Hashing Design:</strong> Applies pseudo-randomly generated{' '}
                        <strong>Bitmasks</strong> via XOR before hashing nodes:{' '}
                        <code>H(KEY, (Left ⊕ BM_0) || (Right ⊕ BM_1))</code>.
                      </li>
                      <li>
                        <strong>Multi-Tree:</strong> Called <strong>XMSS^MT</strong>.
                      </li>
                      <li>
                        <strong>Performance:</strong> Key generation is more computationally
                        expensive because every hash call is randomized: each step of a WOTS+ chain
                        runs PRF twice, for a key and for a bitmask, XORs the bitmask into the
                        intermediate value and then applies F (RFC 8391 section 3.1.2), where an
                        LM-OTS chain step makes one call to H (RFC 8554 section 4.3).
                      </li>
                    </ul>
                  </div>
                </div>

                {/* Multi-tree variants comparison */}
                <div className="p-4 border border-border rounded-lg bg-muted/20">
                  <h3 className="type-block-title mb-3">Multi-Tree Variants: HSS vs XMSS^MT</h3>
                  <p className="text-xs text-muted-foreground mb-3">
                    Multi-tree variants (HSS, XMSS^MT) raise the number of signatures per key
                    without long key generation. NSA CNSA 2.0 approves only the single-tree LMS and
                    XMSS for National Security Systems; HSS and XMSS^MT are not allowed (FAQ v2.2,
                    p. 11).
                  </p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-1.5 pr-4 text-muted-foreground font-medium">
                            Property
                          </th>
                          <th className="text-left py-1.5 pr-4 text-primary font-medium">
                            HSS (multi-level LMS)
                          </th>
                          <th className="text-left py-1.5 text-secondary font-medium">XMSS^MT</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/40">
                        {[
                          ['Spec', 'RFC 8554 §6', 'RFC 8391 §4'],
                          [
                            'Structure',
                            'L independently generated LMS trees; each tree uses its own random seed',
                            'All sub-trees derived from a single master seed via a PRF',
                          ],
                          [
                            'PKCS#11 v3.2',
                            'CKM_HSS — single mechanism covers L=1..8',
                            'CKM_XMSSMT — separate from single-tree CKM_XMSS',
                          ],
                          [
                            'Key generation',
                            'Generate only the top tree upfront; lower trees are generated on-demand',
                            'Must pre-generate the full top-layer tree; lower layers on-demand',
                          ],
                          [
                            'State storage',
                            '4 B (current index) per level = 4×L bytes total',
                            '⌈h/8⌉ B for the global leaf index (RFC 8391): 3 B at h=20, 5 B at h=40, 8 B at h=60',
                          ],
                        ].map(([prop, hss, xmssmt]) => (
                          <tr key={prop}>
                            <td className="py-1.5 pr-4 text-muted-foreground">{prop}</td>
                            <td className="py-1.5 pr-4 text-foreground">
                              {prop === 'Spec' ? (
                                <Link
                                  to="/library?ref=RFC%208554"
                                  className="text-primary hover:underline"
                                >
                                  {hss}
                                </Link>
                              ) : (
                                hss
                              )}
                            </td>
                            <td className="py-1.5 text-foreground">
                              {prop === 'Spec' ? (
                                <Link
                                  to="/library?ref=RFC%208391"
                                  className="text-primary hover:underline"
                                >
                                  {xmssmt}
                                </Link>
                              ) : (
                                xmssmt
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Stateful vs Stateless trade-off */}
                <div className="p-4 border border-border rounded-lg bg-muted/20">
                  <h3 className="type-block-title mb-1">
                    Stateful vs Stateless: The Core Trade-off
                  </h3>
                  <p className="text-xs text-muted-foreground mb-3">
                    LMS and XMSS are <strong>stateful</strong> — each key can sign a bounded number
                    of messages (2<sup>H</sup>). Once exhausted, the key is retired.{' '}
                    <strong>SLH-DSA</strong> (FIPS 205 / SPHINCS+) is <strong>stateless</strong> —
                    no persistent leaf counter, and FIPS 205 designs its parameter sets to meet
                    their security categories when each key pair signs at most 2^64 messages — at
                    the cost of significantly larger signatures. Use this tab&apos;s Workshop Step 4
                    to generate and compare real SLH-DSA keys.
                  </p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-1.5 pr-4 text-muted-foreground font-medium">
                            Property
                          </th>
                          <th className="text-left py-1.5 pr-4 text-primary font-medium">
                            Stateful (LMS / XMSS)
                          </th>
                          <th className="text-left py-1.5 text-secondary font-medium">
                            Stateless (SLH-DSA / SPHINCS+)
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/40">
                        {[
                          [
                            'Signatures per key',
                            '2^H (e.g., 2^20 ≈ 1M for H=20)',
                            'At most 2^64 messages/key in the FIPS 205 §11 security analysis; no leaf counter',
                          ],
                          [
                            'Signature size',
                            '1.3–1.9 KB (LMS_SHA256_M32, W8, H5–H25; RFC 8554 Table 1 and section 5.4) · 2,500 B (XMSS-SHA2_10_256, RFC 8391)',
                            '7,856 to 49,856 B depending on parameter set (FIPS 205 Table 2)',
                          ],
                          [
                            'State management',
                            'Required — leaf index, atomic persistence, HSM recommended',
                            'None — any HSM or software key store',
                          ],
                          [
                            'Catastrophic failure mode',
                            'State rollback → OTS key reuse → partial chain exposure and forgery risk (SP 800-208 §1.2); treat the key as compromised and retire it',
                            'No counter to roll back. A FORS key can be selected again, and its security degrades gradually as signatures accumulate (FIPS 205 section 8).',
                          ],
                          [
                            'Key generation',
                            'O(2^H) — seconds to hours depending on height',
                            'Milliseconds — no tree precomputation needed',
                          ],
                          [
                            'NIST approval',
                            'SP 800-208 (LMS + XMSS) · PKCS#11 v3.1+ (HSS/LMS), v3.2 (XMSS)',
                            'FIPS 205 (final, Aug 2024) · PKCS#11 v3.2',
                          ],
                          [
                            'NSA CNSA 2.0',
                            'Single-tree LMS and XMSS approved for firmware and software signing; HSS and XMSS^MT not allowed',
                            'Not approved for any use in NSS (CNSA 2.0 FAQ v2.2); ML-DSA-87 is the allowed general-purpose signature',
                          ],
                          [
                            'Best use case',
                            'Firmware signing, secure boot, IoT with bounded update counts',
                            'General-purpose signing, certificates, CMS, archival',
                          ],
                        ].map(([prop, stateful, stateless]) => (
                          <tr key={prop}>
                            <td className="py-1.5 pr-4 text-muted-foreground">{prop}</td>
                            <td className="py-1.5 pr-4 text-foreground">{stateful}</td>
                            <td className="py-1.5 text-foreground">{stateless}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'kat' && (
              <div className="space-y-6">
                <div>
                  <h2 className="type-section-title mb-1">Known Answer Tests</h2>
                  <p className="text-sm text-muted-foreground">
                    Verify the WASM PKCS#11 engine against known answers. Select a scheme, then run
                    the KAT. The PKCS#11 call trace appears below.
                  </p>
                </div>

                {/* Scheme selector */}
                <fieldset>
                  <legend className="sr-only">KAT scheme selection</legend>
                  <div className="flex items-center gap-6">
                    {(['hss', 'xmss'] as const).map((s) => (
                      <label
                        key={s}
                        className="max-md:min-h-touch flex items-center gap-2 cursor-pointer"
                      >
                        <input
                          type="radio"
                          name="kat-scheme"
                          value={s}
                          checked={katScheme === s}
                          onChange={() => setKatScheme(s)}
                          className="accent-primary w-3.5 h-3.5"
                        />
                        <span
                          className={`text-sm font-medium ${katScheme === s ? 'text-primary' : 'text-muted-foreground'}`}
                        >
                          {s === 'hss' ? 'HSS / LMS — RFC 8554' : 'XMSS — RFC 8391'}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                {/* HSS panel */}
                {katScheme === 'hss' && (
                  <div className="space-y-3 p-4 border border-border rounded-lg bg-card">
                    <div>
                      <p className="text-sm font-semibold">HSS/LMS · C_CreateObject + CKM_HSS</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        RFC 8554 Appendix F Test Case 1 · LMS_SHA256_M32_H5 · L=2 · imports RFC
                        pubkey → C_VerifyInit + C_Verify with RFC signature
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <Button onClick={handleHssKAT} disabled={!hsm.isReady} variant="default">
                        Run HSS KAT
                      </Button>
                    </div>
                    {hssKatStatus && (
                      <KnownAnswerTable
                        rows={[
                          {
                            id: 'hss-rfc8554-tc1',
                            status: hssKatStatus.startsWith('PASS') ? 'Pass' : 'Fail',
                            check: 'HSS/LMS signature verification, Test Case 1',
                            algorithm: 'LMS_SHA256_M32_H5, L=2',
                            source: 'RFC 8554 Appendix F',
                            sourceHref: 'https://www.rfc-editor.org/rfc/rfc8554#appendix-F',
                            detail: hssKatStatus,
                          },
                        ]}
                      />
                    )}
                    {hssHexRows.length > 0 && (
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs font-mono border-collapse mt-1">
                          <tbody>
                            {hssHexRows.map((row, i) =>
                              row.type === 'header' ? (
                                <tr key={i} className="border-t-2 border-border bg-muted/30">
                                  <td
                                    colSpan={2}
                                    className="py-1.5 px-2 text-xs font-semibold text-muted-foreground tracking-wide"
                                  >
                                    {row.label}
                                    {row.hex ? ` — ${row.hex}` : ''}
                                  </td>
                                </tr>
                              ) : (
                                <tr key={i} className="border-t border-border/40">
                                  <td className="py-1 pr-3 text-muted-foreground whitespace-nowrap w-48 align-top">
                                    {row.label}
                                  </td>
                                  <td
                                    className={`py-1 break-all align-top ${
                                      row.type === 'pass'
                                        ? 'text-status-success font-semibold'
                                        : row.type === 'fail'
                                          ? 'text-status-error font-semibold'
                                          : 'text-foreground'
                                    }`}
                                  >
                                    {row.hex}
                                  </td>
                                </tr>
                              )
                            )}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* XMSS panel */}
                {katScheme === 'xmss' && (
                  <div className="space-y-3 p-4 border border-border rounded-lg bg-card">
                    <div>
                      <p className="text-sm font-semibold">
                        XMSS · _set_kat_seed + CKM_XMSS_KEY_PAIR_GEN + CKM_XMSS
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        NIST SP 800-208 / RFC 8391 XMSS-SHA2_10_256 · h=10 · deterministic keygen
                        via known seed → pubkey comparison → C_VerifyInit + C_Verify
                      </p>
                      <p className="text-xs text-status-info mt-1">
                        Note: This test injects a known seed via the softhsmv3{' '}
                        <code>_set_kat_seed</code> hook, derives the public key deterministically,
                        and compares it against a pre-computed golden value.
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <Button onClick={handleXmssKAT} disabled={!hsm.isReady} variant="default">
                        Run XMSS KAT
                      </Button>
                    </div>
                    {xmssKatStatus && (
                      <KnownAnswerTable
                        rows={[
                          {
                            id: 'xmss-sha2-10-256',
                            status: xmssKatStatus.startsWith('PASS')
                              ? 'Pass'
                              : xmssKatStatus.startsWith('WARN')
                                ? 'Warning'
                                : 'Fail',
                            check: 'XMSS key generation from a known seed, then verify',
                            algorithm: 'XMSS-SHA2_10_256',
                            source:
                              'Zero-seed golden public-key self-check (parameter set: RFC 8391)',
                            sourceHref: 'https://www.rfc-editor.org/rfc/rfc8391',
                            detail: xmssKatStatus,
                          },
                        ]}
                      />
                    )}
                    {xmssHexRows.length > 0 && (
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs font-mono border-collapse mt-1">
                          <tbody>
                            {xmssHexRows.map((row, i) =>
                              row.type === 'header' ? (
                                <tr key={i} className="border-t-2 border-border bg-muted/30">
                                  <td
                                    colSpan={2}
                                    className="py-1.5 px-2 text-xs font-semibold text-muted-foreground tracking-wide"
                                  >
                                    {row.label}
                                    {row.hex ? ` — ${row.hex}` : ''}
                                  </td>
                                </tr>
                              ) : (
                                <tr key={i} className="border-t border-border/40">
                                  <td className="py-1 pr-3 text-muted-foreground whitespace-nowrap w-48 align-top">
                                    {row.label}
                                  </td>
                                  <td
                                    className={`py-1 break-all align-top ${
                                      row.type === 'pass'
                                        ? 'text-status-success font-semibold'
                                        : row.type === 'fail'
                                          ? 'text-status-error font-semibold'
                                          : 'text-foreground'
                                    }`}
                                  >
                                    {row.hex}
                                  </td>
                                </tr>
                              )
                            )}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* PKCS#11 call trace */}
                {hsm.isReady && (
                  <Pkcs11LogPanel
                    log={hsm.log}
                    onClear={hsm.clearLog}
                    title="PKCS#11 Call Log — KAT Execution"
                    filterFns={LIVE_OPERATIONS}
                  />
                )}
                {hsm.isReady && (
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
        </CardContent>
      </Card>
    </div>
  )
}
