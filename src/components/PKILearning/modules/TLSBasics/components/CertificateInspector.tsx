// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useEffect } from 'react'
import { X, Search, Loader2, AlertTriangle, Info } from 'lucide-react'
import { Expander } from '@/components/grammar'
import { openSSLService } from '@/services/crypto/OpenSSLService'
import { Button } from '@/components/ui/button'
import { useFocusTrap } from '@/hooks/useFocusTrap'

interface CertificateInspectorProps {
  isOpen: boolean
  onClose: () => void
  pem: string
  title: string
}

// Security categories, key sizes and signature sizes come from FIPS 203 (Tables 2-3), FIPS 204
// (Table 2) and FIPS 205 (Table 2). Classical figures are rough size references only.
interface PqcAlgoInfo {
  sigSize?: string
  pubKeySize: string
  level: string
  classical: string
  classicalPubKey: string
}

const ECDSA_P256_REF = 'ECDSA P-256 sig: 70–72 B (DER), pub key: 65 B (SEC1; 64 B raw X||Y)'

// SLH-DSA public key = 2n bytes; the signature size depends on the parameter set (FIPS 205,
// Table 2). One row per parameter set: [name, OID suffix after 2.16.840.1.101.3.4.3,
// security category, public key, signature].
const SLH_DSA_SETS: Array<[string, number, number, string, string]> = [
  ['SLH-DSA-SHA2-128s', 20, 1, '32 B', '7,856 B'],
  ['SLH-DSA-SHA2-128f', 21, 1, '32 B', '17,088 B'],
  ['SLH-DSA-SHA2-192s', 22, 3, '48 B', '16,224 B'],
  ['SLH-DSA-SHA2-192f', 23, 3, '48 B', '35,664 B'],
  ['SLH-DSA-SHA2-256s', 24, 5, '64 B', '29,792 B'],
  ['SLH-DSA-SHA2-256f', 25, 5, '64 B', '49,856 B'],
  ['SLH-DSA-SHAKE-128s', 26, 1, '32 B', '7,856 B'],
  ['SLH-DSA-SHAKE-128f', 27, 1, '32 B', '17,088 B'],
  ['SLH-DSA-SHAKE-192s', 28, 3, '48 B', '16,224 B'],
  ['SLH-DSA-SHAKE-192f', 29, 3, '48 B', '35,664 B'],
  ['SLH-DSA-SHAKE-256s', 30, 5, '64 B', '29,792 B'],
  ['SLH-DSA-SHAKE-256f', 31, 5, '64 B', '49,856 B'],
]

const PQC_ALGO_INFO: Record<string, PqcAlgoInfo> = {
  'ML-DSA-44': {
    sigSize: '2,420 B',
    pubKeySize: '1,312 B',
    level: 'NIST category 2',
    classical: ECDSA_P256_REF,
    classicalPubKey: '65 B (SEC1)',
  },
  'ML-DSA-65': {
    sigSize: '3,309 B',
    pubKeySize: '1,952 B',
    level: 'NIST category 3',
    classical: 'ECDSA P-384 sig: 102–104 B (DER), pub key: 97 B (SEC1)',
    classicalPubKey: '97 B (SEC1)',
  },
  'ML-DSA-87': {
    sigSize: '4,627 B',
    pubKeySize: '2,592 B',
    level: 'NIST category 5',
    classical: 'ECDSA P-521 sig: 137–139 B (DER), pub key: 133 B (SEC1)',
    classicalPubKey: '133 B (SEC1)',
  },
  'ML-KEM-512': {
    pubKeySize: '800 B',
    level: 'NIST category 1',
    classical: 'X25519 key share: 32 B',
    classicalPubKey: '32 B',
  },
  'ML-KEM-768': {
    pubKeySize: '1,184 B',
    level: 'NIST category 3',
    classical: 'X25519 key share: 32 B',
    classicalPubKey: '32 B',
  },
  'ML-KEM-1024': {
    pubKeySize: '1,568 B',
    level: 'NIST category 5',
    classical: 'P-384 key share: 97 B',
    classicalPubKey: '97 B',
  },
  ...Object.fromEntries(
    SLH_DSA_SETS.map(([name, , category, pubKeySize, sigSize]): [string, PqcAlgoInfo] => [
      name,
      {
        sigSize,
        pubKeySize,
        level: `NIST category ${category}`,
        classical: ECDSA_P256_REF,
        classicalPubKey: '65 B (SEC1)',
      },
    ])
  ),
}

// Dotted object identifiers from the NIST computer security objects register, for builds that
// print the OID instead of the algorithm name.
const PQC_OID_TO_NAME = new Map<string, string>([
  ['2.16.840.1.101.3.4.4.1', 'ML-KEM-512'],
  ['2.16.840.1.101.3.4.4.2', 'ML-KEM-768'],
  ['2.16.840.1.101.3.4.4.3', 'ML-KEM-1024'],
  ['2.16.840.1.101.3.4.3.17', 'ML-DSA-44'],
  ['2.16.840.1.101.3.4.3.18', 'ML-DSA-65'],
  ['2.16.840.1.101.3.4.3.19', 'ML-DSA-87'],
  ...SLH_DSA_SETS.map(([name, oid]): [string, string] => [`2.16.840.1.101.3.4.3.${oid}`, name]),
])

const normalizeAlgoName = (name: string): string =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .replace(/^id/, '')

const PQC_NAME_LOOKUP = new Map<string, string>(
  Object.keys(PQC_ALGO_INFO).map((name): [string, string] => [normalizeAlgoName(name), name])
)

// Resolve one parsed identifier (OpenSSL name or dotted OID) to a known PQC parameter set.
const resolvePqcAlgo = (identifier: string | null): { name: string; info: PqcAlgoInfo } | null => {
  if (!identifier) return null
  const name = /^[0-9.]+$/.test(identifier)
    ? PQC_OID_TO_NAME.get(identifier)
    : PQC_NAME_LOOKUP.get(normalizeAlgoName(identifier))
  // eslint-disable-next-line security/detect-object-injection -- name comes from the fixed maps
  return name ? { name, info: PQC_ALGO_INFO[name] } : null
}

// Read the subject-key and signature algorithm identifiers from `openssl x509|req -text` output.
const describeCertificateAlgorithms = (output: string) => {
  const keyId = output.match(/^\s*Public Key Algorithm:\s*(\S+)/m)?.[1] ?? null
  const sigId = output.match(/^\s*Signature Algorithm:\s*(\S+)/m)?.[1] ?? null
  const key = resolvePqcAlgo(keyId)
  const signature = resolvePqcAlgo(sigId)
  const primary = key ?? signature
  return primary ? { key, signature, primary } : null
}

// Split a multi-certificate PEM bundle (e.g. Leaf + Intermediate CA) into individual blocks.
const extractPemBlocks = (pem: string): string[] => {
  const matches = pem.match(/-----BEGIN [^-]+-----[\s\S]+?-----END [^-]+-----/g)
  if (matches && matches.length > 0) return matches
  return pem.trim() ? [pem] : []
}

// Compute exact DER byte size of a single PEM block (base64 decoded), or null if unreadable.
const derByteLength = (block: string): number | null => {
  try {
    const b64 = block.replace(/-----BEGIN [^-]+-----|-----END [^-]+-----|\s+/g, '')
    if (!b64) return null
    return atob(b64).length
  } catch {
    return null
  }
}

const chainTabLabel = (idx: number, total: number): string => {
  if (idx === 0) return 'Cert 1 (Leaf)'
  if (idx === 1 && total === 2) return 'Cert 2 (Intermediate CA)'
  if (idx === total - 1 && total >= 3) return `Cert ${idx + 1} (Root CA)`
  return `Cert ${idx + 1} (Intermediate CA)`
}

export const CertificateInspector: React.FC<CertificateInspectorProps> = ({
  isOpen,
  onClose,
  pem,
  title,
}) => {
  const [viewMode, setViewMode] = useState<'tree' | 'raw'>('tree')
  const [selectedCertIdx, setSelectedCertIdx] = useState(0)
  const [parsedOutput, setParsedOutput] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const pemBlocks = React.useMemo(() => extractPemBlocks(pem), [pem])
  const safeIdx = selectedCertIdx < pemBlocks.length ? selectedCertIdx : 0
  // eslint-disable-next-line security/detect-object-injection
  const activePem = pemBlocks[safeIdx] ?? pem

  useEffect(() => {
    setSelectedCertIdx(0)
  }, [pem])

  useEffect(() => {
    if (isOpen && activePem) {
      parseCertificate(activePem)
    } else {
      setParsedOutput(null)
      setError(null)
    }
  }, [isOpen, activePem])

  const parseCertificate = async (certPem: string) => {
    setIsLoading(true)
    setError(null)
    try {
      const fileName = 'inspect.pem'
      const file = {
        name: fileName,
        data: new TextEncoder().encode(certPem),
      }

      // Quick check if it's a CSR or Cert
      const isCsr = certPem.includes('BEGIN CERTIFICATE REQUEST')
      const command = isCsr
        ? `openssl req -in ${fileName} -text -noout`
        : `openssl x509 -in ${fileName} -text -noout`

      const result = await openSSLService.execute(command, [file])

      if (result.error) {
        setError(result.stderr || result.error)
      } else {
        setParsedOutput(result.stdout)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse certificate')
    } finally {
      setIsLoading(false)
    }
  }

  // --- Tree View Components (Reused logic) ---

  const TreeNode: React.FC<{
    label: string
    value?: string
    children?: React.ReactNode
    defaultOpen?: boolean
  }> = ({ label, value, children, defaultOpen = false }) => {
    if (children) {
      return (
        <div className="text-xs">
          <Expander
            compact
            defaultOpen={defaultOpen}
            title={
              <>
                {label}:{value && <span className="text-foreground ml-1 break-all">{value}</span>}
              </>
            }
          >
            <div className="ml-4 border-l border-border pl-2">{children}</div>
          </Expander>
        </div>
      )
    }

    return (
      <div className="text-xs">
        <div className="flex items-start gap-1 py-0.5">
          <span className="w-[14px]" />
          <span className="text-primary font-medium">{label}:</span>
          {value && <span className="text-foreground ml-1 break-all">{value}</span>}
        </div>
      </div>
    )
  }

  type TreeNodeData =
    | { type: 'text'; content: string }
    | { type: 'leaf'; label: string; value: string }
    | { type: 'node'; label: string; value?: string; children: TreeNodeData[] }

  const ParsedTree: React.FC<{ output: string }> = ({ output }) => {
    const lines = output.split('\n')

    const parseLines = (
      lines: string[],
      startIdx: number = 0,
      baseIndent: number = 0
    ): { nodes: TreeNodeData[]; endIdx: number } => {
      const nodes: TreeNodeData[] = []
      let i = startIdx

      while (i < lines.length) {
        // eslint-disable-next-line security/detect-object-injection
        const line = lines[i]
        if (!line.trim()) {
          i++
          continue
        }

        const indent = line.search(/\S/)
        if (indent < baseIndent && i > startIdx) break

        const trimmed = line.trim()
        const match = trimmed.match(/^([^:]+):\s*(.*)$/)

        if (match) {
          const key = match[1].trim()
          const value = match[2].trim()

          let hasNested = false
          if (i + 1 < lines.length) {
            const nextLine = lines[i + 1]
            const nextIndent = nextLine.search(/\S/)
            hasNested = nextIndent > indent && !!nextLine.trim()
          }

          if (hasNested) {
            const { nodes: children, endIdx } = parseLines(lines, i + 1, indent + 1)
            nodes.push({ type: 'node', label: key, value: value || undefined, children })
            i = endIdx
          } else {
            nodes.push({ type: 'leaf', label: key, value: value || '(empty)' })
            i++
          }
        } else {
          nodes.push({ type: 'text', content: trimmed })
          i++
        }
      }
      return { nodes, endIdx: i }
    }

    const { nodes } = parseLines(lines)

    const renderNode = (node: TreeNodeData, idx: number, depth: number = 0): React.ReactNode => {
      if (node.type === 'text') {
        return (
          <div key={idx} className="text-muted-foreground py-0.5 ml-4">
            {node.content}
          </div>
        )
      }
      if (node.type === 'leaf') {
        return <TreeNode key={idx} label={node.label} value={node.value} />
      }
      if (node.type === 'node') {
        if (depth === 0) {
          return (
            <div key={idx} className="mb-2">
              <div className="text-xs py-0.5">
                <span className="text-primary font-bold">{node.label}:</span>
                {node.value && <span className="text-foreground ml-1">{node.value}</span>}
              </div>
              <div className="ml-4 border-l border-border pl-2">
                {node.children.map((child, childIdx) => renderNode(child, childIdx, depth + 1))}
              </div>
            </div>
          )
        }
        return (
          <TreeNode key={idx} label={node.label} value={node.value} defaultOpen={depth < 2}>
            {node.children.map((child, childIdx) => renderNode(child, childIdx, depth + 1))}
          </TreeNode>
        )
      }
      return null
    }

    return <div className="space-y-1">{nodes.map((node, idx) => renderNode(node, idx, 0))}</div>
  }

  // --- PQC Size Annotation ---
  //
  // The annotation is driven by the algorithm identifiers OpenSSL parsed from the uploaded
  // certificate or CSR: the "Public Key Algorithm" line (the subject key) and the first
  // "Signature Algorithm" line (the signature on the certificate). Name fragments elsewhere in
  // the text (subject, SAN, extensions) are never used.

  const pqcAlgos = parsedOutput ? describeCertificateAlgorithms(parsedOutput) : null
  const activeDerBytes = derByteLength(activePem)
  const totalChainDerBytes =
    pemBlocks.length > 1
      ? pemBlocks.reduce<number | null>((acc, block) => {
          const b = derByteLength(block)
          return acc !== null && b !== null ? acc + b : null
        }, 0)
      : activeDerBytes
  const dialogRef = useFocusTrap(isOpen, onClose)

  // --- Main Render ---

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 embed-backdrop z-50 flex items-center justify-center p-4 bg-scrim/60 backdrop-blur-sm">
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="bg-card w-full max-w-3xl h-[80vh] flex flex-col rounded-xl border border-border shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b bg-muted/30">
              <div className="flex items-center gap-3">
                <div className="bg-primary/20 p-2 rounded-full">
                  <Search size={20} className="text-primary" />
                </div>
                <div>
                  <h3 className="type-block-title">{title}</h3>
                  <p className="text-xs text-muted-foreground">OpenSSL Certificate Inspector</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {parsedOutput && (
                  <div className="flex bg-muted rounded p-1 mr-2">
                    <Button
                      variant="ghost"
                      onClick={() => setViewMode('tree')}
                      className={`px-3 py-1 text-xs font-medium rounded transition-colors max-md:min-h-touch ${
                        viewMode === 'tree'
                          ? 'bg-background shadow text-foreground'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      Tree View
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => setViewMode('raw')}
                      className={`px-3 py-1 text-xs font-medium rounded transition-colors max-md:min-h-touch ${
                        viewMode === 'raw'
                          ? 'bg-background shadow text-foreground'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      Raw Text
                    </Button>
                  </div>
                )}
                <Button
                  variant="ghost"
                  onClick={onClose}
                  className="p-2 hover:bg-muted rounded-full transition-colors text-muted-foreground hover:text-foreground max-md:min-h-touch max-md:min-w-touch"
                  aria-label="Close"
                >
                  <X size={20} aria-hidden="true" />
                </Button>
              </div>
            </div>

            {/* Chain Level Tabs (when inspecting a multi-certificate wire bundle) */}
            {pemBlocks.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5 px-4 py-2 border-b bg-muted/20">
                <span className="text-xs text-muted-foreground mr-1">
                  Chain ({pemBlocks.length} certificates):
                </span>
                {pemBlocks.map((_, idx) => (
                  <Button
                    key={idx}
                    variant="ghost"
                    onClick={() => setSelectedCertIdx(idx)}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors max-md:min-h-touch ${
                      safeIdx === idx
                        ? 'bg-primary/15 text-primary border border-primary/40 font-semibold'
                        : 'text-muted-foreground hover:text-foreground border border-transparent'
                    }`}
                  >
                    {chainTabLabel(idx, pemBlocks.length)}
                  </Button>
                ))}
              </div>
            )}

            {/* Content */}
            <div className="flex-grow overflow-hidden relative bg-muted/10">
              {isLoading ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground">
                  <Loader2 size={32} className="animate-spin mb-2 text-primary" />
                  <p className="text-sm">Parsing Certificate Structure...</p>
                </div>
              ) : error ? (
                <div className="absolute inset-0 flex items-center justify-center p-8">
                  <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-6 max-w-md text-center">
                    <AlertTriangle size={32} className="mx-auto mb-4 text-destructive" />
                    <h4 className="type-block-title text-destructive mb-2">Parsing Failed</h4>
                    <p className="text-sm text-destructive font-mono whitespace-pre-wrap">
                      {error}
                    </p>
                  </div>
                </div>
              ) : parsedOutput ? (
                <div className="h-full overflow-auto p-6 font-mono text-xs custom-scrollbar">
                  {pqcAlgos && (
                    <div className="mb-4 p-3 rounded-lg bg-primary/5 border border-primary/20 font-sans text-xs not-prose">
                      <div className="flex items-center gap-2 mb-2">
                        <Info size={14} className="text-primary shrink-0" />
                        <span className="font-semibold text-foreground">
                          {pqcAlgos.key
                            ? `PQC Certificate — ${pqcAlgos.key.name} (${pqcAlgos.key.info.level})`
                            : `Certificate signed with ${pqcAlgos.primary.name} (${pqcAlgos.primary.info.level})`}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1 type-small">
                        {pqcAlgos.key && (
                          <>
                            <div className="text-muted-foreground">Public Key Size</div>
                            <div className="font-mono text-foreground">
                              {pqcAlgos.key.info.pubKeySize}
                              <span className="text-muted-foreground ml-1">
                                (classical: {pqcAlgos.key.info.classicalPubKey})
                              </span>
                            </div>
                          </>
                        )}
                        {pqcAlgos.signature?.info.sigSize && (
                          <>
                            <div className="text-muted-foreground">Signature Size</div>
                            <div className="font-mono text-foreground">
                              {pqcAlgos.signature.name}: {pqcAlgos.signature.info.sigSize}
                            </div>
                          </>
                        )}
                        <div className="text-muted-foreground">Classical equivalent</div>
                        <div className="font-mono text-muted-foreground">
                          {pqcAlgos.primary.info.classical}
                        </div>
                      </div>
                    </div>
                  )}
                  {viewMode === 'tree' ? (
                    <ParsedTree output={parsedOutput} />
                  ) : (
                    <pre className="whitespace-pre-wrap break-all text-muted-foreground">
                      {parsedOutput}
                    </pre>
                  )}
                </div>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-muted-foreground opacity-50">
                  <p>No content to display</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-3 border-t bg-muted/30 type-small text-muted-foreground flex justify-between">
              <span>Powered by OpenSSL 3.6.3 (WASM)</span>
              <span className="font-mono">
                {activeDerBytes !== null
                  ? pemBlocks.length > 1 && totalChainDerBytes !== null
                    ? `${activeDerBytes.toLocaleString()} B DER · Chain (${pemBlocks.length} certs): ${totalChainDerBytes.toLocaleString()} B DER (${pem.length.toLocaleString()} B PEM)`
                    : `${activeDerBytes.toLocaleString()} B DER (${activePem.length.toLocaleString()} B PEM)`
                  : `${pem.length} B loaded`}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
