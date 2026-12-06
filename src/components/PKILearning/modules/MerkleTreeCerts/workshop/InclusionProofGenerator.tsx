// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useCallback, useMemo, useRef, useLayoutEffect } from 'react'
import { Search, TreePine, Loader2, Copy, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  buildMerkleTree,
  getInclusionProof,
  exportSubjectProof,
  type MerkleNode,
  type InclusionProof,
  type CertLeaf,
} from '../utils/merkleTree'
import { bindSubjectKeys } from '../utils/subjectKeys'
import { SAMPLE_CERTS, truncateHash, formatBytes } from '../data/mtcConstants'

type PathNodeType = 'selected' | 'computed' | 'provided' | 'root'

interface PathAnnotation {
  type: PathNodeType
  order: number
  label: string
}

interface InclusionProofGeneratorProps {
  /** If provided by Step 1, use this tree + cert list instead of building a fresh one. */
  sharedLevels?: MerkleNode[][] | null
  sharedCerts?: CertLeaf[] | null
}

export const InclusionProofGenerator: React.FC<InclusionProofGeneratorProps> = ({
  sharedLevels,
  sharedCerts,
}) => {
  const [levels, setLevels] = useState<MerkleNode[][] | null>(sharedLevels ?? null)
  const [isBuilding, setIsBuilding] = useState(false)
  const [selectedLeaf, setSelectedLeaf] = useState<number | null>(null)
  const [proof, setProof] = useState<InclusionProof | null>(null)
  const [copied, setCopied] = useState(false)
  const [boundCerts, setBoundCerts] = useState<CertLeaf[]>(() => SAMPLE_CERTS.slice(0, 8))
  const [error, setError] = useState<string | null>(null)
  const revision = useRef(0),
    mounted = useRef(true),
    busy = useRef(false)
  const [sharedSource, setSharedSource] = useState({ sharedLevels, sharedCerts })
  if (sharedSource.sharedLevels !== sharedLevels || sharedSource.sharedCerts !== sharedCerts) {
    setSharedSource({ sharedLevels, sharedCerts })
    setLevels(sharedLevels ?? null)
    setSelectedLeaf(null)
    setProof(null)
    setError(null)
  }
  useLayoutEffect(() => {
    revision.current += 1
  }, [sharedLevels, sharedCerts])
  useLayoutEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      revision.current += 1
    }
  }, [])

  // Use shared certs from Step 1 when available; fall back to 8 sample certs.
  const certs = sharedCerts && sharedCerts.length > 0 ? sharedCerts : boundCerts

  const handleBuildTree = useCallback(async () => {
    if (busy.current) return
    busy.current = true
    const attempt = ++revision.current
    setIsBuilding(true)
    setError(null)
    try {
      const bound = await bindSubjectKeys(certs)
      if (!mounted.current || revision.current !== attempt) return
      const result = await buildMerkleTree(bound)
      if (!mounted.current || revision.current !== attempt) return
      setBoundCerts(bound)
      setLevels(result.levels)
      setSelectedLeaf(null)
      setProof(null)
    } catch (e) {
      if (mounted.current && revision.current === attempt) {
        setLevels(null)
        setProof(null)
        setError(e instanceof Error ? e.message : String(e))
      }
    } finally {
      busy.current = false
      if (mounted.current) setIsBuilding(false)
    }
  }, [certs])

  const handleSelectLeaf = useCallback(
    (leafIndex: number) => {
      if (!levels) return
      revision.current += 1
      setCopied(false)
      setSelectedLeaf(leafIndex)
      const p = getInclusionProof(levels, leafIndex)
      setProof(p)
    },
    [levels]
  )

  // Compute the set of nodes that are part of the authentication path
  const authPathHashes = useMemo(() => {
    if (!proof || !levels) return new Set<string>()
    const hashes = new Set<string>()
    // Add the selected leaf
    // Keyed by position, not hash: a carried node shares its child's hash.
    hashes.add(`0-${proof.leafIndex}`)
    // Sibling nodes supplied by the proof
    for (const sibling of proof.siblings) hashes.add(`${sibling.level}-${sibling.index}`)
    // Nodes the verifier computes (or carries up) on the way to the root
    for (const node of proof.path.slice(1)) hashes.add(`${node.level}-${node.index}`)
    return hashes
  }, [proof, levels])

  // Path annotations: distinguish selected, computed, provided, and root nodes
  const pathAnnotations = useMemo(() => {
    if (!proof || !levels) return new Map<string, PathAnnotation>()
    const annotations = new Map<string, PathAnnotation>()

    // Selected leaf
    annotations.set(`0-${proof.leafIndex}`, {
      type: 'selected',
      order: 0,
      label: 'Start',
    })

    // Siblings are "provided" by the proof
    proof.siblings.forEach((sibling, i) => {
      annotations.set(`${sibling.level}-${sibling.index}`, {
        type: 'provided',
        order: i + 1,
        label: 'Provided',
      })
    })

    // Path nodes are "computed" (hash of current + sibling), or "carried" up
    // unchanged when the level below had no sibling (RFC 9162 trees)
    let step = 0
    for (const node of proof.path.slice(1)) {
      if (!node.carried) step++
      const isRoot = node.level === levels.length - 1
      annotations.set(`${node.level}-${node.index}`, {
        type: isRoot ? 'root' : 'computed',
        order: step,
        label: isRoot ? 'Root' : node.carried ? 'Carried up' : `Step ${step}`,
      })
    }

    return annotations
  }, [proof, levels])

  const handleCopyProof = useCallback(async () => {
    if (!proof) return
    const text = JSON.stringify(
      exportSubjectProof(certs[Math.min(proof.leafIndex, certs.length - 1)], proof),
      null,
      2
    )
    const attempt = revision.current
    try {
      await navigator.clipboard.writeText(text)
      if (mounted.current && revision.current === attempt) {
        setCopied(true)
        setTimeout(() => {
          if (mounted.current) setCopied(false)
        }, 2000)
      }
    } catch (e) {
      if (mounted.current && revision.current === attempt)
        setError(e instanceof Error ? e.message : String(e))
    }
  }, [proof, certs])

  const circledNumbers = ['\u2460', '\u2461', '\u2462', '\u2463', '\u2464', '\u2465']

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold text-foreground mb-2">Inclusion Proof Generator</h3>
        <p className="text-sm text-muted-foreground">
          {sharedLevels
            ? 'Your tree from Step 1 is loaded — click any leaf to generate its inclusion proof.'
            : 'Build a tree, then click any leaf to generate its inclusion proof.'}{' '}
          The authentication path highlights in the tree with numbered verification steps.
        </p>
      </div>

      <p className="text-xs text-muted-foreground">
        Copy exports a version 2 public-leaf/SPKI envelope, which carries the tree size. The
        receiver recomputes the exact SPKI digest and escaped leaf hash before checking its path.
        Old metadata-only proof JSON must be rebuilt.
      </p>
      {error && <p role="alert">Incomplete: {error}. Retry the operation.</p>}
      {/* Build tree */}
      {!levels ? (
        <div className="space-y-3">
          {sharedLevels == null && sharedCerts == null && (
            <div className="bg-muted/50 rounded-lg p-3 border border-border text-[10px] text-muted-foreground">
              <strong className="text-foreground">Tip:</strong> Build your own tree in Step 1 first
              — it will automatically load here so you can prove your own certificates.
            </div>
          )}
          <Button
            variant="gradient"
            onClick={handleBuildTree}
            disabled={isBuilding}
            className="flex items-center gap-2 font-bold text-sm"
          >
            {isBuilding ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Building...
              </>
            ) : (
              <>
                <TreePine size={16} />{' '}
                {sharedCerts && sharedCerts.length > 0
                  ? `Build Tree with ${sharedCerts.length} Certificate${sharedCerts.length !== 1 ? 's' : ''} from Step 1`
                  : 'Build Tree with 8 Sample Certificates'}
              </>
            )}
          </Button>
        </div>
      ) : (
        <>
          {/* Instruction */}
          <div className="bg-primary/5 rounded-lg p-3 border border-primary/20">
            <p className="text-xs text-foreground">
              <Search size={12} className="inline mr-1" />
              <strong>Click a leaf certificate</strong> below to generate its inclusion proof. The
              authentication path will highlight in the tree with numbered verification steps.
            </p>
          </div>

          {/* Legend */}
          {proof && (
            <div className="flex flex-wrap gap-3 text-[10px]">
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-primary/30 border-2 border-primary inline-block" />
                Selected leaf
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-warning/20 border-2 border-dashed border-warning inline-block" />
                Provided sibling
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-success/20 border-2 border-success inline-block" />
                Computed parent
              </span>
              <span className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-accent/20 border-2 border-double border-accent inline-block" />
                Verified root
              </span>
            </div>
          )}

          {/* Tree visualization with highlighting */}
          <div className="bg-muted/50 rounded-lg p-4 border border-border overflow-x-auto">
            <div className="space-y-3 min-w-fit">
              {[...levels].reverse().map((level, reversedIdx) => {
                const levelIdx = levels.length - 1 - reversedIdx
                const isRoot = levelIdx === levels.length - 1
                const isLeaf = levelIdx === 0
                return (
                  <div key={levelIdx}>
                    <div className="text-[10px] text-muted-foreground mb-1">
                      {isRoot ? 'Root' : isLeaf ? 'Leaves (click to select)' : `Level ${levelIdx}`}
                    </div>
                    <div className="flex justify-center gap-1 flex-wrap">
                      {level.map((node) => {
                        const isOnPath = authPathHashes.has(`${levelIdx}-${node.index}`)
                        const isSelected = isLeaf && selectedLeaf === node.index
                        const annotation = pathAnnotations.get(`${levelIdx}-${node.index}`)

                        // Determine border style based on annotation type
                        let borderClass = ''
                        if (annotation) {
                          switch (annotation.type) {
                            case 'selected':
                              borderClass =
                                'bg-primary/30 text-primary border-2 border-primary ring-2 ring-primary'
                              break
                            case 'provided':
                              borderClass =
                                'bg-warning/15 text-warning border-2 border-dashed border-warning shadow-md'
                              break
                            case 'computed':
                              borderClass =
                                'bg-success/20 text-success border-2 border-success shadow-md'
                              break
                            case 'root':
                              borderClass =
                                'bg-accent/20 text-accent border-[3px] border-double border-accent shadow-lg'
                              break
                          }
                        } else if (isSelected) {
                          borderClass =
                            'bg-primary/30 text-primary border-primary ring-2 ring-primary'
                        } else if (isOnPath) {
                          borderClass = 'bg-success/20 text-success border-success/50 shadow-md'
                        } else if (isRoot) {
                          borderClass = 'bg-accent/20 text-accent border-accent/50'
                        } else if (isLeaf) {
                          borderClass =
                            'bg-primary/10 text-primary border-primary/30 hover:bg-primary/20 cursor-pointer'
                        } else {
                          borderClass = 'bg-muted text-foreground border-border'
                        }

                        return (
                          <Button
                            key={`${levelIdx}-${node.index}`}
                            onClick={() => isLeaf && handleSelectLeaf(node.index)}
                            variant="ghost"
                            className={`relative px-2 py-1.5 h-auto rounded text-[10px] font-mono border transition-all ${borderClass}`}
                            disabled={!isLeaf}
                          >
                            {/* Annotation badge */}
                            {annotation && (
                              <span
                                className={`absolute -top-2 -right-2 w-4 h-4 rounded-full text-[8px] font-bold flex items-center justify-center ${
                                  annotation.type === 'selected'
                                    ? 'bg-primary text-primary-foreground'
                                    : annotation.type === 'provided'
                                      ? 'bg-warning text-warning-foreground'
                                      : annotation.type === 'root'
                                        ? 'bg-accent text-accent-foreground'
                                        : 'bg-success text-success-foreground'
                                }`}
                                title={annotation.label}
                              >
                                {annotation.order < circledNumbers.length
                                  ? circledNumbers[annotation.order]
                                  : annotation.order}
                              </span>
                            )}
                            <div className="text-[9px] text-muted-foreground mb-0.5">
                              {node.carried ? `${node.label} ↑` : node.label}
                            </div>
                            <div>{truncateHash(node.hash, 6)}</div>
                            {isLeaf && node.index < certs.length && (
                              <div className="text-[8px] mt-0.5 text-muted-foreground">
                                {certs[node.index].subject}
                              </div>
                            )}
                            {/* Type label for annotated nodes */}
                            {annotation && annotation.type !== 'selected' && (
                              <div
                                className={`text-[8px] mt-0.5 font-bold ${
                                  annotation.type === 'provided'
                                    ? 'text-warning'
                                    : annotation.type === 'root'
                                      ? 'text-accent'
                                      : 'text-success'
                                }`}
                              >
                                {annotation.label}
                              </div>
                            )}
                          </Button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Proof details */}
          {proof && (
            <div className="bg-muted/50 rounded-lg p-4 border border-border">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-bold text-foreground">
                  Inclusion Proof for Cert {selectedLeaf! + 1} ({certs[selectedLeaf!]?.subject})
                </h4>
                <Button
                  onClick={handleCopyProof}
                  variant="link"
                  className="flex items-center gap-1 text-xs h-auto p-0"
                >
                  {copied ? <Check size={12} /> : <Copy size={12} />}
                  {copied ? 'Copied' : 'Copy JSON'}
                </Button>
              </div>

              {/* Leaf hash */}
              <div className="mb-3">
                <div className="text-[10px] text-muted-foreground mb-1">Leaf Hash</div>
                <div className="font-mono text-[10px] text-foreground bg-background rounded p-2 border border-border break-all">
                  {proof.leafHash}
                </div>
              </div>

              {/* Sibling hashes (auth path) */}
              <div className="mb-3">
                <div className="text-[10px] text-muted-foreground mb-1">
                  Authentication Path ({proof.siblings.length} siblings)
                </div>
                <div className="space-y-1">
                  {proof.siblings.map((s, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 bg-background rounded p-2 border border-warning/30"
                    >
                      <span className="text-[10px] font-bold text-warning w-4 shrink-0">
                        {circledNumbers[i + 1] ?? i + 1}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          s.position === 'left'
                            ? 'bg-primary/20 text-primary'
                            : 'bg-warning/20 text-warning'
                        }`}
                      >
                        {s.position === 'left' ? 'L' : 'R'}
                      </span>
                      <span className="font-mono text-[10px] text-foreground break-all">
                        {s.hash}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Root hash */}
              <div className="mb-3">
                <div className="text-[10px] text-muted-foreground mb-1">Expected Root</div>
                <div className="font-mono text-[10px] text-accent bg-background rounded p-2 border border-accent/30 break-all">
                  {proof.root}
                </div>
              </div>

              {/* Size comparison */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-success/10 rounded-lg p-3 border border-success/20 text-center">
                  <div className="text-lg font-bold text-success">
                    {formatBytes(proof.proofSizeBytes)}
                  </div>
                  <div className="text-[10px] text-muted-foreground">MTC inclusion proof</div>
                </div>
                <div className="bg-destructive/10 rounded-lg p-3 border border-destructive/20 text-center">
                  <div className="text-lg font-bold text-destructive">{formatBytes(2420 * 2)}</div>
                  <div className="text-[10px] text-muted-foreground">
                    2&times; ML-DSA-44 certificate sigs it replaces (leaf + intermediate;
                    CertificateVerify is still sent)
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
