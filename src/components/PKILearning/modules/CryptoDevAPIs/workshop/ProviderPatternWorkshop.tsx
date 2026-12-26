// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useMemo } from 'react'
import { Code2, Loader2 } from 'lucide-react'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { CODE_EXAMPLES, OPERATION_LABELS, type CryptoOperation } from '../data/codeExamplesData'
import { CRYPTO_APIS } from '../data/apiData'
import { useHSM, type HsmKey } from '@/hooks/useHSM'
import { LiveHSMToggle } from '@/components/shared/LiveHSMToggle'
import { Pkcs11LogPanel } from '@/components/shared/Pkcs11LogPanel'
import { HsmKeyInspector } from '@/components/shared/HsmKeyInspector'
import { hsm_generateMLDSAKeyPair, hsm_extractKeyValue, hsm_getMechanismList } from '@/wasm/softhsm'
import { formatSessionTime } from '@/lib/format'
import { TagChip, RoleButton } from '@/components/grammar'

const PKCS11_LIVE_OPERATIONS = [
  'C_Initialize',
  'C_GetSlotList',
  'C_OpenSession',
  'C_Login',
  'C_GenerateKeyPair',
  'C_GetMechanismList',
]

const OPERATION_ITEMS: { id: string; label: string }[] = [
  { id: 'keygen', label: 'Key Generation' },
  { id: 'sign', label: 'Sign' },
  { id: 'verify', label: 'Verify' },
  { id: 'encrypt', label: 'Encrypt' },
  { id: 'kem-encapsulate', label: 'KEM Encapsulate' },
]

const API_ITEMS = [
  { id: 'All', label: 'All APIs' },
  ...CRYPTO_APIS.map((a) => ({ id: a.id, label: a.name })),
]

const PROVIDER_PATTERNS: Record<string, { pattern: string; description: string }> = {
  'jca-jce': {
    pattern: 'JDK 24+ default provider, or Security.addProvider(new BouncyCastleProvider())',
    description:
      'ML-KEM and ML-DSA are in the default JDK providers from JDK 24; third-party providers are registered once at startup. Algorithm selection by string name and optional provider ID.',
  },
  openssl: {
    pattern: 'Default provider (3.5+) — OSSL_PROVIDER_load(NULL, "oqsprovider") only before 3.5',
    description:
      'OpenSSL 3.5+ has ML-KEM, ML-DSA and SLH-DSA in the default provider. Extra providers are loaded by name; all subsequent EVP calls use the configured providers.',
  },
  pkcs11: {
    pattern: 'C_Initialize() → C_GetSlotList() → C_OpenSession()',
    description:
      'PKCS#11 initialized via shared library. Slot/token selected; session opened before any operations.',
  },
  'ksp-cng': {
    pattern: 'NCryptOpenStorageProvider(&hProvider, MS_KEY_STORAGE_PROVIDER, 0)',
    description:
      'CNG opens a named key storage provider. Provider handle used for all key operations.',
  },
  'bouncy-castle': {
    pattern: 'Direct class instantiation — no provider registration needed',
    description: 'Bouncy Castle standalone API uses concrete classes directly. No provider system.',
  },
  jcprov: {
    pattern:
      'Luna JSP (JCA): login (LunaSlotManager / Luna KeyStore) → Security.insertProviderAt(new LunaProvider(), n); JCPROV (PKCS#11 wrapper) has no provider registration',
    description:
      'Luna JSP is the JCA/JCE provider; JCPROV is a separate PKCS#11 wrapper and is not registered as a provider.',
  },
}

export const ProviderPatternWorkshop: React.FC = () => {
  const [operation, setOperation] = useState<CryptoOperation>('keygen')
  const [apiFilter, setApiFilter] = useState('All')

  // Live HSM mode — PKCS#11 session lifecycle demo
  const hsm = useHSM()
  const [liveLines, setLiveLines] = useState<string[]>([])
  const [liveRunning, setLiveRunning] = useState(false)
  const [liveError, setLiveError] = useState<string | null>(null)

  const runPkcs11Demo = async () => {
    if (!hsm.moduleRef.current) return
    setLiveRunning(true)
    setLiveLines([])
    setLiveError(null)
    hsm.clearLog()

    const addLine = (line: string) => setLiveLines((prev) => [...prev, line])

    try {
      const M = hsm.moduleRef.current
      const hSession = hsm.hSessionRef.current
      const slotId = hsm.slotRef.current

      // Session already open via useHSM lifecycle — show info
      addLine(
        `Session already open: hSession=0x${hSession.toString(16).padStart(8, '0')}, slot=${slotId}`
      )
      addLine(`(C_Initialize → C_GetSlotList → C_InitToken → C_OpenSession → C_Login already run)`)

      // Generate ML-DSA-65 key pair
      const { pubHandle, privHandle } = hsm_generateMLDSAKeyPair(M, hSession, 65)
      const pubKeyBytes = hsm_extractKeyValue(M, hSession, pubHandle)

      hsm.registerKey(M, hSession, {
        handle: pubHandle,
        family: 'ml-dsa',
        role: 'public',
        label: 'ML-DSA-65 Provider Root (Pub)',
        generatedAt: formatSessionTime(new Date()),
      })
      hsm.registerKey(M, hSession, {
        handle: privHandle,
        family: 'ml-dsa',
        role: 'private',
        label: 'ML-DSA-65 Provider Root (Priv)',
        generatedAt: formatSessionTime(new Date()),
      })

      addLine(
        `C_GenerateKeyPair(CKM_ML_DSA_KEY_PAIR_GEN, CKP_ML_DSA_65)` +
          ` → pub=0x${pubHandle.toString(16).padStart(8, '0')} (${pubKeyBytes.length} B), priv=0x${privHandle.toString(16).padStart(8, '0')}`
      )

      // Get mechanism list
      const mechList = hsm_getMechanismList(M, slotId)
      addLine(
        `C_GetMechanismList helper(slot=${slotId}) returned ${mechList.length} IDs; an empty result does not establish no support.`
      )

      // Show a few PQC mechanism hex values
      const PQC_MECHS = [0x0f, 0x17, 0x1c, 0x1d, 0x2d, 0x2e]
      const pqcFound = mechList.filter((m) => PQC_MECHS.includes(m))
      addLine(
        `Selected example mechanism IDs present (six-ID subset, not complete capability): ${pqcFound.map((m) => `0x${m.toString(16).padStart(4, '0')}`).join(', ') || '(none returned from this subset)'}`
      )
    } catch (e) {
      setLiveError(e instanceof Error ? e.message : String(e))
    } finally {
      setLiveRunning(false)
    }
  }

  const examples = useMemo(() => {
    return CODE_EXAMPLES.filter((ex) => {
      if (ex.operation !== operation) return false
      if (apiFilter !== 'All' && ex.apiId !== apiFilter) return false
      return true
    })
  }, [operation, apiFilter])

  return (
    <div className="space-y-6">
      <LiveHSMToggle hsm={hsm} operations={PKCS11_LIVE_OPERATIONS} />

      {/* Controls */}
      <div className="flex flex-wrap gap-3">
        <FilterDropdown
          label="Operation"
          items={OPERATION_ITEMS}
          selectedId={operation}
          onSelect={(id) => setOperation(id as CryptoOperation)}
        />
        <FilterDropdown
          label="API"
          items={API_ITEMS}
          selectedId={apiFilter}
          onSelect={setApiFilter}
        />
      </div>

      {/* Provider Pattern Explainer */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <h3 className="type-block-title mb-3 flex items-center gap-2">
          <Code2 size={18} className="text-primary" />
          Provider Registration Patterns
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {Object.entries(PROVIDER_PATTERNS)
            .filter(([id]) => apiFilter === 'All' || id === apiFilter)
            .map(([id, { pattern, description }]) => {
              const api = CRYPTO_APIS.find((a) => a.id === id)
              return (
                <div key={id} className="border border-border rounded-lg p-3">
                  <div className="font-semibold text-sm text-foreground mb-1">
                    {api?.name ?? id}
                  </div>
                  <code className="text-xs font-mono text-primary block bg-muted/50 rounded p-2 mb-2 break-all">
                    {pattern}
                  </code>
                  <p className="text-xs text-muted-foreground">{description}</p>
                </div>
              )
            })}
        </div>
      </div>

      {/* Live HSM Demo — shown when PKCS#11 API is selected */}
      {(apiFilter === 'All' || apiFilter === 'pkcs11') && hsm.isReady && (
        <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold">Run PKCS#11 Session Lifecycle Demo</p>
            <RoleButton
              emphasis="primary"
              onClick={runPkcs11Demo}
              disabled={liveRunning}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded transition-colors disabled:opacity-50"
            >
              {liveRunning ? (
                <>
                  <Loader2 size={11} className="animate-spin" /> Running…
                </>
              ) : (
                'Run session demo'
              )}
            </RoleButton>
          </div>

          <p className="text-xs text-muted-foreground">
            This run generates an ML-DSA-65 sample key pair and queries C_GetMechanismList. The
            printed IDs are a selected example subset, not the provider&apos;s complete PQC
            capabilities. It does not execute C_GetMechanismInfo or inspect key-size limits or
            operation flags. An empty helper result may mean no returned IDs, an unavailable query
            or a query failure; it does not establish that the provider has no support. In your own
            tools, query both list and mechanism information and test the intended algorithm,
            parameters and key permissions; list presence alone does not establish that an operation
            will succeed.
          </p>
          {liveError && <p className="text-xs text-status-error font-mono">{liveError}</p>}

          {liveLines.length > 0 && (
            <div className="bg-status-success/5 border border-status-success/20 rounded-lg p-3 space-y-1">
              {liveLines.map((line, i) => (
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

      {/* Code Examples */}
      <div className="space-y-4">
        <h3 className="type-block-title">
          {OPERATION_LABELS[operation]} — Code Examples
          <span className="ml-2 text-sm font-normal text-muted-foreground">
            ({examples.length} APIs)
          </span>
        </h3>
        {operation === 'kem-encapsulate' && (
          <p className="text-sm text-muted-foreground">
            A key encapsulation mechanism (KEM) does not encrypt your message. It gives both sides
            the same shared secret. To protect data, use that secret as a symmetric key, usually
            through a key-derivation function (KDF), with authenticated encryption (AEAD) such as
            AES-GCM.
          </p>
        )}
        {examples.length === 0 && (
          <div className="rounded-2xl border border-border bg-card p-8 text-center text-muted-foreground">
            No code examples for this combination. Try a different operation or API.
          </div>
        )}
        {examples.map((ex) => {
          const api = CRYPTO_APIS.find((a) => a.id === ex.apiId)
          return (
            // Bouncy Castle has a Java and a C# key generation example: the language keeps the key unique.
            <div
              key={`${ex.apiId}-${ex.operation}-${ex.language}`}
              className="rounded-2xl border border-border bg-card overflow-hidden"
            >
              <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-muted/30">
                <span className="font-semibold text-foreground">{api?.name ?? ex.apiId}</span>
                <TagChip className="px-2 py-0.5 rounded border border-border text-muted-foreground">
                  {ex.language}
                </TagChip>
                <span className="text-xs text-primary ml-auto font-mono">{ex.algorithm}</span>
              </div>
              <pre className="overflow-x-auto p-4 text-sm font-mono text-foreground leading-relaxed">
                <code>{ex.code}</code>
              </pre>
              {ex.notes && (
                <div className="px-4 py-2 border-t border-border bg-status-info/5 text-xs text-muted-foreground">
                  <span className="font-semibold text-status-info">Note: </span>
                  {ex.notes}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Key Insight */}
      <div className="rounded-2xl border border-border bg-card p-4 border-l-4 border-primary">
        <h4 className="type-block-title mb-2">
          Key Insight: Separate Business Intent from Algorithm Details
        </h4>
        <p className="text-sm text-muted-foreground">
          These examples illustrate separating a business operation, such as signing a buffer, from
          API-specific setup and algorithm details. Some APIs use registered providers; others
          instantiate algorithm classes directly. Moving from RSA to ML-DSA may require changes to
          parameters, key types and storage, signatures and wire formats, identifiers, and peer
          support — not just an algorithm-name substitution. In your own tools, check the exact
          API/provider version and test the intended configuration and interoperability. This
          separation supports crypto agility; these examples do not establish a drop-in migration.
        </p>
      </div>

      {hsm.isReady && (
        <div className="space-y-4">
          <Pkcs11LogPanel
            log={hsm.log}
            onClear={hsm.clearLog}
            defaultOpen={true}
            title="PKCS#11 Call Log — Full Session Lifecycle"
            emptyMessage="Click 'Run session demo' to run the PKCS#11 lifecycle demo."
            filterFns={PKCS11_LIVE_OPERATIONS}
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
