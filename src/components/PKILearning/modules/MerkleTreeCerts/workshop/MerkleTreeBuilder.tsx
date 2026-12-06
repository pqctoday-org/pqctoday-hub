// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useCallback, useMemo, useRef, useLayoutEffect } from 'react'
import { Plus, TreePine, Loader2, Trash2, Info } from 'lucide-react'
import { ToolOutput } from '@/components/grammar'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { buildMerkleTree, type MerkleNode, type CertLeaf } from '../utils/merkleTree'
import { bindSubjectKeys, generateSubjectKey } from '../utils/subjectKeys'
import { SAMPLE_CERTS, truncateHash, formatBytes } from '../data/mtcConstants'
import { KatValidationPanel } from '@/components/shared/KatValidationPanel'
import type { KatTestSpec } from '@/utils/katRunner'

const MERKLE_KAT_SPECS: KatTestSpec[] = [
  {
    id: 'merkle-leaf-hash',
    useCase: 'Merkle leaf node hash (SHA-256)',
    standard: 'FIPS 180-4 ACVP',
    referenceUrl: 'https://csrc.nist.gov/pubs/fips/180-4/upd1/final',
    kind: { type: 'sha256-hash', testIndex: 0 },
  },
  {
    id: 'merkle-internal-hash',
    useCase: 'Merkle internal node hash (SHA-256)',
    standard: 'FIPS 180-4 ACVP',
    referenceUrl: 'https://csrc.nist.gov/pubs/fips/180-4/upd1/final',
    kind: { type: 'sha256-hash', testIndex: 1 },
  },
  {
    id: 'merkle-root-hash',
    useCase: 'Merkle root computation (SHA-256)',
    standard: 'FIPS 180-4 ACVP',
    referenceUrl: 'https://csrc.nist.gov/pubs/fips/180-4/upd1/final',
    kind: { type: 'sha256-hash', testIndex: 2 },
  },
  {
    id: 'merkle-tree-sign',
    useCase: 'Tree root certificate signing (ML-DSA-44)',
    standard: 'FIPS 204',
    referenceUrl: 'https://csrc.nist.gov/pubs/fips/204/final',
    kind: { type: 'mldsa-functional', variant: 44 },
    message: 'Merkle tree root certificate hash for IETF PLANTS WG batch signing',
  },
]

const SPEED_OPTIONS = [
  { label: 'Slow', ms: 800 },
  { label: 'Normal', ms: 400 },
  { label: 'Fast', ms: 150 },
  { label: 'Instant', ms: 0 },
]

interface MerkleTreeBuilderProps {
  /** Called whenever a tree is successfully built, so Step 2 can use the same tree. */
  onTreeBuilt?: (levels: MerkleNode[][], certs: CertLeaf[]) => void
  onTreeInvalidated?: () => void
  initialCerts?: CertLeaf[] | null
}

export const MerkleTreeBuilder: React.FC<MerkleTreeBuilderProps> = ({
  onTreeBuilt,
  onTreeInvalidated,
  initialCerts,
}) => {
  const [certs, setCerts] = useState<CertLeaf[]>(initialCerts ?? SAMPLE_CERTS.slice(0, 4))
  const [levels, setLevels] = useState<MerkleNode[][] | null>(null)
  const [isBuilding, setIsBuilding] = useState(false)
  const [hoveredNode, setHoveredNode] = useState<string | null>(null)
  /** Tap/keyboard-pinned node — touch devices never fire hover, so the full
   *  hash was unreachable on mobile and by keyboard before this. */
  const [pinnedNode, setPinnedNode] = useState<string | null>(null)

  // Animation state
  const [animationLevel, setAnimationLevel] = useState<number | null>(null)
  const [speedIdx, setSpeedIdx] = useState(1) // default: Normal
  const abortRef = useRef(false)
  const buildRevision = useRef(0)
  const busy = useRef(false)
  const mounted = useRef(true)
  const [error, setError] = useState<{ message: string; leaf?: CertLeaf } | null>(null)
  useLayoutEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      buildRevision.current += 1
      abortRef.current = true
    }
  }, [])

  // Form state for adding a cert
  const [newSubject, setNewSubject] = useState('')
  const [newAlgo, setNewAlgo] = useState('ML-DSA-44')

  const algos = [
    { value: 'ML-DSA-44', keySize: 1312 },
    { value: 'ML-DSA-65', keySize: 1952 },
    { value: 'ML-DSA-87', keySize: 2592 },
  ]

  const handleAddCert = useCallback(() => {
    if (!newSubject.trim()) return
    const algoInfo = algos.find((a) => a.value === newAlgo) ?? algos[0]
    setError(null)
    const cert: CertLeaf = {
      id: Math.max(0, ...certs.map((c) => c.id)) + 1,
      subject: newSubject.trim(),
      issuer: 'MTC Authority',
      algorithm: newAlgo,
      publicKeySize: algoInfo.keySize,
      // Seven-day validity, as in the samples (draft §6.5 assumes short lifetimes)
      notBefore: '2026-12-01',
      notAfter: '2026-12-08',
    }
    setCerts((prev) => [...prev, cert])
    setNewSubject('')
    setLevels(null)
    setAnimationLevel(null)
    abortRef.current = true
    buildRevision.current += 1
    onTreeInvalidated?.()
  }, [newSubject, newAlgo, certs, onTreeInvalidated])

  const handleRemoveCert = useCallback(
    (id: number) => {
      setError(null)
      setCerts((prev) => prev.filter((c) => c.id !== id))
      setLevels(null)
      setAnimationLevel(null)
      abortRef.current = true
      buildRevision.current += 1
      onTreeInvalidated?.()
    },
    [onTreeInvalidated]
  )

  const handleLoadSample = useCallback(() => {
    setError(null)
    setCerts([...SAMPLE_CERTS])
    setLevels(null)
    setAnimationLevel(null)
    abortRef.current = true
    buildRevision.current += 1
    onTreeInvalidated?.()
  }, [onTreeInvalidated])

  const handleBuildTree = useCallback(async () => {
    if (certs.length < 2 || busy.current) return
    busy.current = true
    setError(null)
    setLevels(null)
    onTreeInvalidated?.()
    const revision = ++buildRevision.current
    abortRef.current = true // cancel any running animation
    setIsBuilding(true)
    setAnimationLevel(null)
    try {
      const bound = await bindSubjectKeys(certs)
      if (revision !== buildRevision.current || !mounted.current) return
      const result = await buildMerkleTree(bound)
      if (revision !== buildRevision.current) return
      setCerts(bound)
      setLevels(result.levels)

      const speed = SPEED_OPTIONS[speedIdx].ms
      if (speed > 0) {
        // Animated: reveal levels bottom-up
        abortRef.current = false
        for (let lvl = 0; lvl < result.levels.length; lvl++) {
          if (abortRef.current) break
          setAnimationLevel(lvl)
          await new Promise((resolve) => setTimeout(resolve, speed))
        }
        if (!abortRef.current) {
          setAnimationLevel(null) // show all
          onTreeBuilt?.(result.levels, bound)
        }
      } else {
        onTreeBuilt?.(result.levels, bound)
      }
    } catch (e) {
      if (mounted.current && revision === buildRevision.current) {
        setError({ message: e instanceof Error ? e.message : String(e) })
        setLevels(null)
      }
    } finally {
      busy.current = false
      if (mounted.current) setIsBuilding(false)
    }
  }, [certs, speedIdx, onTreeBuilt, onTreeInvalidated])

  const handleReplaceKey = useCallback(
    async (cert: CertLeaf) => {
      if (busy.current) return
      busy.current = true
      const revision = ++buildRevision.current
      abortRef.current = true
      setLevels(null)
      setAnimationLevel(null)
      setError(null)
      setIsBuilding(true)
      onTreeInvalidated?.()
      try {
        const replacement = await generateSubjectKey(cert)
        if (mounted.current && revision === buildRevision.current)
          setCerts((prev) => prev.map((c) => (c === cert ? replacement : c)))
      } catch (e) {
        if (mounted.current && revision === buildRevision.current)
          setError({ message: e instanceof Error ? e.message : String(e), leaf: cert })
      } finally {
        busy.current = false
        if (mounted.current) setIsBuilding(false)
      }
    },
    [onTreeInvalidated]
  )

  const treeHeight = levels ? levels.length - 1 : 0
  const isAnimating = animationLevel !== null

  // Live stats (#3) — computed from existing levels state
  const stats = useMemo(() => {
    if (!levels) return null
    const depth = levels.length - 1
    // Longest proof in this tree: leaves on a short right edge need fewer hashes.
    const proofBytes = depth * 32
    // The proof replaces the two certificate signatures (leaf and intermediate).
    // The server's CertificateVerify signature is still sent with an MTC.
    const chainSigBytes = 2420 * 2 // 2× ML-DSA-44 certificate signatures
    const reductionPercent = Math.round(((chainSigBytes - proofBytes) / chainSigBytes) * 100)
    return { depth, leafCount: levels[0].length, proofBytes, chainSigBytes, reductionPercent }
  }, [levels])

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold text-foreground mb-2">Interactive Merkle Tree Builder</h3>
        <p className="text-sm text-muted-foreground">
          Add certificate leaves, then build the tree to see SHA-256 hashes computed at each level.
          Tap (or hover, or focus with the keyboard and press Enter) on any node to see its full
          hash. Any number of leaves works: like an MTC issuance log (RFC 9162), the tree is not
          padded, so with an odd count the right edge is shorter.
        </p>
      </div>

      <p className="text-xs text-muted-foreground">
        Each leaf binds the exact generated subject public SPKI through its recomputed SHA-256
        digest, plus the displayed metadata in an escaped version1 tuple. Subject keys are separate
        from the CA signing key. This is an internal teaching encoding, not standard MTC wire format
        or proof of key possession.
      </p>
      {error && (
        <ToolOutput
          label="Merkle tree operation"
          state="error"
          error={`Incomplete: ${error.message}`}
          onRetry={() => (error.leaf ? handleReplaceKey(error.leaf) : handleBuildTree())}
        />
      )}
      {/* Certificate list */}
      <div className="bg-muted/50 rounded-lg p-4 border border-border">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-bold text-foreground">Certificate Leaves ({certs.length})</h4>
          <Button
            onClick={handleLoadSample}
            disabled={isBuilding}
            variant="link"
            className="text-xs h-auto p-0"
          >
            Load 8 sample certs
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 mb-3">
          {certs.map((cert) => (
            <div
              key={cert.id}
              className="bg-background rounded-lg p-2 border border-border flex items-center justify-between group"
            >
              <div className="min-w-0">
                <div className="text-xs font-medium text-foreground truncate">{cert.subject}</div>
                <div className="text-[10px] text-muted-foreground">{cert.algorithm}</div>
                {cert.publicKeyDigest && (
                  <div
                    className="text-[10px] break-all"
                    aria-label={`Subject key digest for ${cert.subject}`}
                  >
                    {cert.publicKeyDigest}
                  </div>
                )}
                <Button
                  variant="link"
                  className="h-auto p-0 text-xs whitespace-normal"
                  disabled={isBuilding}
                  onClick={() => handleReplaceKey(cert)}
                >
                  Replace public key for {cert.subject}
                </Button>
              </div>
              <Button
                onClick={() => handleRemoveCert(cert.id)}
                variant="ghost"
                className="h-auto p-0 text-muted-foreground hover:text-destructive shrink-0 ml-1 opacity-0 group-hover:opacity-100"
                aria-label={`Remove ${cert.subject}`}
              >
                <Trash2 size={12} />
              </Button>
            </div>
          ))}
        </div>

        {/* Add cert form */}
        <div className="flex flex-wrap items-end gap-2">
          <div className="flex-1 min-w-[160px]">
            <label
              htmlFor="mtc-subject-cn"
              className="text-[10px] text-muted-foreground block mb-1"
            >
              Subject CN
            </label>
            <Input
              id="mtc-subject-cn"
              type="text"
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
              placeholder="e.g. app.example.com"
              className="w-full px-2 py-1.5 text-xs h-auto"
              onKeyDown={(e) => e.key === 'Enter' && handleAddCert()}
            />
          </div>
          <div className="min-w-[120px]">
            <FilterDropdown
              label="Algorithm"
              items={algos.map((a) => ({ id: a.value, label: a.value }))}
              selectedId={newAlgo}
              onSelect={setNewAlgo}
              noContainer
              className="w-full"
            />
          </div>
          <Button
            onClick={handleAddCert}
            disabled={!newSubject.trim() || isBuilding}
            variant="outline"
            className="flex items-center gap-1 px-3 py-1.5 h-auto text-xs bg-primary/10 text-primary border-primary/30 hover:bg-primary/20"
          >
            <Plus size={12} /> Add
          </Button>
        </div>
      </div>

      {/* Build controls */}
      <div className="flex flex-wrap items-center gap-4">
        <Button
          variant="gradient"
          onClick={handleBuildTree}
          disabled={certs.length < 2 || isBuilding}
          className="flex items-center gap-2 font-bold text-sm"
        >
          {isBuilding ? (
            <>
              <Loader2 size={16} className="animate-spin" /> Building...
            </>
          ) : (
            <>
              <TreePine size={16} /> Build Merkle Tree
            </>
          )}
        </Button>
        {certs.length < 2 && (
          <span className="text-xs text-muted-foreground">Add at least 2 certificates</span>
        )}

        {/* Animation speed selector */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-muted-foreground">Build speed:</span>
          <div className="flex gap-1">
            {SPEED_OPTIONS.map((opt, idx) => (
              <Button
                key={opt.label}
                onClick={() => setSpeedIdx(idx)}
                variant="ghost"
                className={`px-2 py-1 h-auto rounded text-[10px] font-medium transition-colors ${
                  speedIdx === idx
                    ? 'bg-primary/20 text-primary border border-primary/50'
                    : 'bg-muted/50 text-muted-foreground border border-border hover:border-primary/30'
                }`}
              >
                {opt.label}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Tree visualization */}
      {levels && (
        <div className="bg-muted/50 rounded-lg p-4 border border-border overflow-x-auto">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-bold text-foreground">
              Merkle Tree (height {treeHeight}, {levels[0].length} leaves)
            </h4>
            <span className="text-[10px] text-muted-foreground">
              Hover for full hash &bull; SHA-256
            </span>
          </div>

          <div className="space-y-3 min-w-fit">
            {/* Render from root (top) to leaves (bottom) */}
            {[...levels].reverse().map((level, reversedIdx) => {
              const levelIdx = levels.length - 1 - reversedIdx
              const isRoot = levelIdx === levels.length - 1
              const isLeaf = levelIdx === 0
              // During animation, only show levels up to animationLevel
              const isVisible = !isAnimating || levelIdx <= animationLevel!
              return (
                <div
                  key={levelIdx}
                  className={`transition-all duration-300 ${isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                >
                  <div className="text-[10px] text-muted-foreground mb-1">
                    {isRoot ? 'Root' : isLeaf ? 'Leaves' : `Level ${levelIdx}`}
                  </div>
                  <div className="flex justify-center gap-1 flex-wrap">
                    {level.map((node) => {
                      const isHovered = hoveredNode === node.hash || pinnedNode === node.hash
                      return (
                        <div
                          key={`${levelIdx}-${node.index}`}
                          role="button"
                          tabIndex={0}
                          aria-expanded={isHovered}
                          aria-label={`${node.label}${node.carried ? ' (carried up)' : ''} — ${isHovered ? node.hash : 'show full hash'}`}
                          className={`relative px-2 py-1.5 rounded text-[10px] font-mono border transition-all cursor-pointer ${
                            isRoot
                              ? 'bg-accent/20 text-accent border-accent/50 font-bold'
                              : isLeaf
                                ? 'bg-primary/10 text-primary border-primary/30'
                                : 'bg-muted text-foreground border-border'
                          } ${isHovered ? 'ring-2 ring-primary shadow-lg' : ''}`}
                          onMouseEnter={() => setHoveredNode(node.hash)}
                          onMouseLeave={() => setHoveredNode(null)}
                          onClick={() => setPinnedNode((p) => (p === node.hash ? null : node.hash))}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault()
                              setPinnedNode((p) => (p === node.hash ? null : node.hash))
                            }
                          }}
                        >
                          <div className="text-[9px] text-muted-foreground mb-0.5">
                            {node.carried ? `${node.label} ↑` : node.label}
                          </div>
                          <div>{truncateHash(node.hash, 6)}</div>
                          {/* Tooltip showing full hash */}
                          {isHovered && (
                            <div className="absolute bottom-full left-1/2 z-10 mb-2 max-w-[70vw] -translate-x-1/2 whitespace-normal break-all rounded border border-border bg-background px-2 py-1 text-[9px] text-foreground shadow-lg sm:max-w-none sm:whitespace-nowrap">
                              {node.hash}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Root hash callout */}
          <div className="mt-4 bg-accent/10 rounded-lg p-3 border border-accent/30">
            <div className="text-xs font-bold text-foreground mb-1">
              Computed Root Hash — Unsigned
            </div>
            <div className="text-[10px] font-mono text-accent break-all">
              {levels[levels.length - 1][0].hash}
            </div>
            <p className="text-[10px] text-muted-foreground mt-1">
              This builder computes an unsigned root. In the MTC model, the root is signed by the CA
              &mdash; one PQ signature covers all {certs.length} certificates in the batch.
            </p>
          </div>

          {/* Uneven-tree notice — shown when a level had a node with no partner */}
          {levels.some((level) => level.some((node) => node.carried)) && (
            <div className="mt-3 bg-primary/5 rounded-lg p-3 border border-primary/20 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-primary">
                <Info size={12} className="shrink-0" />
                Uneven tree: {certs.length} leaves, no padding
              </div>
              <p className="text-[10px] text-muted-foreground">
                When a level has an odd number of nodes, the last one has no partner. It is carried
                up unchanged (marked &uarr;) instead of being hashed with a copy of itself. This is
                the Merkle tree of RFC 9162 that{' '}
                <span className="font-mono">draft-ietf-plants-merkle-tree-certs</span> uses for its
                issuance logs, so the root here is the one a real log would publish. Proofs for
                leaves on the short right edge need fewer sibling hashes.
              </p>
            </div>
          )}

          {/* E1 — Domain separation explanation */}
          <div className="mt-3 bg-primary/5 rounded-lg p-3 border border-primary/20 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
              <Info size={12} className="text-primary shrink-0" />
              Why two different hash prefixes?
            </div>
            <p className="text-[10px] text-muted-foreground">
              <strong className="text-foreground">Leaf nodes</strong> are hashed as{' '}
              <span className="font-mono">SHA-256(0x00 ‖ data)</span> and{' '}
              <strong className="text-foreground">internal nodes</strong> as{' '}
              <span className="font-mono">SHA-256(0x01 ‖ left ‖ right)</span>.
            </p>
            <p className="text-[10px] text-muted-foreground">
              Without these <strong className="text-foreground">domain-separation</strong> prefixes,
              a leaf containing the concatenated child hashes would use the same hash input as the
              internal node. The 0x00/0x01 prefixes distinguish those input encodings. They do not
              make the possible hash outputs disjoint: security still relies on the hash function.{' '}
              <a
                href="https://www.rfc-editor.org/rfc/rfc9162.html#section-2.1.1"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary underline"
              >
                RFC 9162 §2.1.1
              </a>{' '}
              requires this domain separation for second-preimage resistance.
            </p>
          </div>
        </div>
      )}

      {/* Live proof size stats (#3) */}
      {stats && !isAnimating && (
        <div className="bg-muted/50 rounded-lg p-4 border border-border">
          <div className="flex items-start gap-2 mb-3">
            <Info size={14} className="text-primary mt-0.5 shrink-0" />
            <h4 className="text-sm font-bold text-foreground">Tree Statistics</h4>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
            <div className="bg-background rounded-lg p-3 border border-border text-center">
              <div className="text-lg font-bold text-foreground">{stats.depth}</div>
              <div className="text-[10px] text-muted-foreground">Tree Height</div>
            </div>
            <div className="bg-background rounded-lg p-3 border border-border text-center">
              <div className="text-lg font-bold text-foreground">{stats.leafCount}</div>
              <div className="text-[10px] text-muted-foreground">Leaves</div>
            </div>
            <div className="bg-background rounded-lg p-3 border border-success/30 text-center">
              <div className="text-lg font-bold text-success">{formatBytes(stats.proofBytes)}</div>
              <div className="text-[10px] text-muted-foreground">Longest Inclusion Proof</div>
            </div>
            <div className="bg-background rounded-lg p-3 border border-destructive/30 text-center">
              <div className="text-lg font-bold text-destructive">
                {formatBytes(stats.chainSigBytes)}
              </div>
              <div className="text-[10px] text-muted-foreground">
                2&times; ML-DSA-44 certificate sigs
              </div>
            </div>
          </div>

          {/* Comparison bar */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-muted-foreground w-20 shrink-0">MTC Proof</span>
              <div className="flex-1 bg-muted rounded-full h-2.5 overflow-hidden">
                <div
                  className="h-full bg-success/60 rounded-full transition-all duration-500"
                  style={{ width: `${(stats.proofBytes / stats.chainSigBytes) * 100}%` }}
                />
              </div>
              <span className="text-[10px] font-mono text-muted-foreground w-12 text-right shrink-0">
                {formatBytes(stats.proofBytes)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-muted-foreground w-20 shrink-0">2&times; Sigs</span>
              <div className="flex-1 bg-muted rounded-full h-2.5 overflow-hidden">
                <div className="h-full bg-destructive/60 rounded-full" style={{ width: '100%' }} />
              </div>
              <span className="text-[10px] font-mono text-muted-foreground w-12 text-right shrink-0">
                {formatBytes(stats.chainSigBytes)}
              </span>
            </div>
          </div>

          <p className="text-[10px] text-muted-foreground mt-2">
            The proof stands in for the two certificate signatures of a leaf-plus-intermediate
            chain; the server&apos;s CertificateVerify signature is still sent either way. Public
            keys, SCTs and metadata are left out here &mdash; see Step 4 for the full breakdown.{' '}
            <strong className="text-success">{stats.reductionPercent}% smaller</strong> than those
            two ML-DSA-44 signatures.
          </p>
        </div>
      )}

      <KatValidationPanel
        specs={MERKLE_KAT_SPECS}
        label="Merkle Tree Certificates Known Answer Tests"
        authorityNote="FIPS 180-4 · FIPS 204"
      />
    </div>
  )
}
