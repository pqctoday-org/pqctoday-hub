// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Issuance Log Simulator — an MTC issuance log (draft-ietf-plants-merkle-tree-certs-09)
 * with SoftHSMv3 ML-DSA signing. (File name kept for stable imports and the
 * `ct-log` step id in existing links.)
 *
 * Panel 1: Issuance — the CA appends certificates to its issuance log, signs a
 *          timestamped checkpoint and the two subtrees covering the new entries
 *          (§6.3), each as a CosignedSubtree (§5.3.1). An external cosigner checks
 *          the log only grew, then cosigns. The relying party in this sample
 *          requires both signatures.
 * Panel 2: Consistency Proof — freeze a snapshot, add more certs, prove the
 *          log grew append-only (RFC 9162 §2.1.4).
 * Panel 3: Misissuance Audit — edit any cert in-place, re-audit; the recomputed
 *          root no longer matches the signed checkpoint.
 */
import React, { useState, useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import {
  Plus,
  Camera,
  ShieldCheck,
  ShieldX,
  AlertTriangle,
  Loader2,
  TreePine,
  Clock,
  RefreshCw,
  Pencil,
  Check,
  X,
  Key,
  Info,
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { AccordionGroup } from '@/components/grammar'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { LiveHSMToggle } from '@/components/shared/LiveHSMToggle'
import { Pkcs11LogPanel } from '@/components/shared/Pkcs11LogPanel'
import { HsmKeyInspector } from '@/components/shared/HsmKeyInspector'
import { useHSM, type HsmKey } from '@/hooks/useHSM'
import {
  hsm_generateMLDSAKeyPair,
  hsm_signBytesMLDSA,
  hsm_verifyBytes,
  hsm_extractKeyValue,
} from '@/wasm/softhsm'
import {
  buildMerkleTree,
  getInclusionProof,
  getConsistencyProof,
  getConsistencyProofRFC9162,
  verifyConsistencyProofRFC9162,
  buildLevelsFromLeaves,
  merkleTreeHash,
  verifyConsistencyProofSteps,
  type ConsistencyStep,
  type Rfc9162ConsistencyProof,
  type MerkleNode,
  type ConsistencyProof,
  type CertLeaf,
} from '../utils/merkleTree'
import { verifySampleBatch, type BatchVerificationResult } from '../utils/batchVerification'
import {
  encodeCosignedSubtree,
  findSubtrees,
  mtcSerialNumber,
  EXAMPLE_CA_COSIGNER_ID,
  EXAMPLE_EXTERNAL_COSIGNER_ID,
  EXAMPLE_LOG_ID,
} from '../utils/mtcLog'
import { SignedMembershipCheck } from './SignedMembershipCheck'
import { bindSubjectKeys } from '../utils/subjectKeys'
import { SAMPLE_CERTS, truncateHash } from '../data/mtcConstants'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface IssuedCert extends CertLeaf {
  serialNumber: string
  /** Inclusion proof for this cert in the current batch tree */
  leafHash: string
}

/** One subtree covering entries added since the previous checkpoint (§4.5, §6.3). */
interface SignedSubtree {
  start: number
  end: number
  hash: string
  /** CosignedSubtree bytes with the CA as cosigner_name (timestamp 0). */
  caPayload: Uint8Array
  caSig: Uint8Array
  /** CosignedSubtree bytes with the external cosigner's name (timestamp 0). */
  cosignerPayload: Uint8Array
  cosignerSig: Uint8Array
}

interface SignedBatch {
  signatureStatus: 'signed' | 'unsigned'
  root: string
  treeSize: number
  /**
   * The CA's checkpoint: a CosignedSubtree (§5.3.1) over [0, treeSize) with a
   * non-zero timestamp, the exact bytes the CA signs.
   */
  signedPayload: Uint8Array
  /** ML-DSA signature from the CA over signedPayload */
  caSig: Uint8Array
  /** CA public key bytes for display */
  caPubKey: Uint8Array
  /** The external cosigner's checkpoint bytes and signature. */
  cosignerPayload: Uint8Array
  cosignerSig: Uint8Array
  /**
   * What the cosigner decided: it cosigns only after checking the new
   * checkpoint is an append-only extension of the last one it signed.
   */
  cosignerStatus: 'cosigned' | 'refused' | 'unsigned'
  /** Subtrees covering the entries added since the previous checkpoint. */
  subtrees: SignedSubtree[]
  /** Tree size of the previous checkpoint (0 for the first). */
  previousTreeSize: number
  timestamp: number
  /** Algorithm used by the CA key (e.g. 'ML-DSA-65') */
  caAlgo: string
}

type Panel = 'submission' | 'consistency' | 'audit'

/** Byte sizes by CA algorithm: { pubKey, sig, level } */
const CA_ALGO_SIZES: Record<string, { pubKey: number; sig: number; level: number }> = {
  'ML-DSA-44': { pubKey: 1312, sig: 2420, level: 44 },
  'ML-DSA-65': { pubKey: 1952, sig: 3309, level: 65 },
  'ML-DSA-87': { pubKey: 2592, sig: 4627, level: 87 },
}

const CA_ALGO_OPTIONS = [
  { id: 'ML-DSA-44', label: 'ML-DSA-44 (Category 2)' },
  { id: 'ML-DSA-65', label: 'ML-DSA-65 (Category 3)' },
  { id: 'ML-DSA-87', label: 'ML-DSA-87 (Category 5)' },
]

const ALGO_OPTIONS = [
  { id: 'ML-DSA-44', label: 'ML-DSA-44' },
  { id: 'ML-DSA-65', label: 'ML-DSA-65' },
  { id: 'ML-DSA-87', label: 'ML-DSA-87' },
  { id: 'SLH-DSA-128s', label: 'SLH-DSA-128s' },
]

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatTs(ts: number): string {
  return new Date(ts).toISOString().replace('T', ' ').slice(0, 19) + ' UTC'
}

/** Short-lived certificates: the draft's size estimates assume 7-day lifetimes (§6.5). */
const CERT_LIFETIME_DAYS = 7

function validityFromToday(): { notBefore: string; notAfter: string } {
  const now = Date.now()
  return {
    notBefore: new Date(now).toISOString().slice(0, 10),
    notAfter: new Date(now + CERT_LIFETIME_DAYS * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
  }
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

// ---------------------------------------------------------------------------
// Sub-panel 1: Log Submission
// ---------------------------------------------------------------------------

interface SubmissionPanelProps {
  issuedCerts: IssuedCert[]
  signedBatch: SignedBatch | null
  logLevels: MerkleNode[][] | null
  caKeyReady: boolean
  isSigning: boolean
  hsmReady: boolean
  caAlgo: string
  onCaAlgoChange: (algo: string) => void
  onAddCert: (subject: string, algorithm: string) => void
  onLoadSamples: () => void
  onGenerateCAKey: () => void
}

const SubmissionPanel: React.FC<SubmissionPanelProps> = ({
  issuedCerts,
  signedBatch,
  logLevels,
  caKeyReady,
  isSigning,
  hsmReady,
  caAlgo,
  onCaAlgoChange,
  onAddCert,
  onLoadSamples,
  onGenerateCAKey,
}) => {
  const caSize = CA_ALGO_SIZES[caAlgo] ?? CA_ALGO_SIZES['ML-DSA-65']
  const [newSubject, setNewSubject] = useState('')
  const [newAlgo, setNewAlgo] = useState('ML-DSA-44')
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null)

  const handleAdd = () => {
    if (!newSubject.trim()) return
    onAddCert(newSubject.trim(), newAlgo)
    setNewSubject('')
  }

  return (
    <div className="space-y-5">
      {/* Educational context */}
      <div className="bg-muted/50 rounded-lg p-3 border border-border text-xs text-muted-foreground space-y-2">
        <p>
          <strong className="text-foreground">Bringing it together:</strong> In Steps 1–3 you built
          a Merkle tree, generated inclusion proofs, and verified them. In Step 4 you saw how that
          proof replaces large PQC signatures. Now watch the CA run an issuance log with {caAlgo}{' '}
          via SoftHSMv3.
        </p>
        <p>
          <strong className="text-foreground">What gets signed:</strong> In traditional PKI the CA
          signs every certificate — with {caAlgo} that&apos;s{' '}
          <span className="text-destructive font-mono">{caSize.sig.toLocaleString()} B × N</span>.
          Under the MTC draft (§6.3), each time the CA adds entries it signs a{' '}
          <strong className="text-success">checkpoint</strong> (the whole log, timestamped) and the{' '}
          <strong className="text-success">two subtrees</strong> that cover the new entries. A
          handful of signatures covers every new certificate, however many there are. External{' '}
          <strong className="text-foreground">cosigners</strong> then sign the same subtrees once
          they have checked the log only grew; relying parties decide which cosigners they require.
        </p>
        <p className="type-small border-t border-border/50 pt-1.5">
          <strong className="text-foreground">Signed bytes:</strong> every signature here covers a
          real <span className="font-mono">CosignedSubtree</span> (draft §5.3.1, TLS presentation
          language): the label <span className="font-mono">subtree/v1</span>, the signer&apos;s
          name, a timestamp (non-zero only for a checkpoint), the log&apos;s name, the{' '}
          <span className="font-mono">[start, end)</span> interval and the subtree hash. The example
          IDs use the documentation enterprise number 32473.
        </p>
      </div>

      {/* CA Key state */}
      {hsmReady && !caKeyReady && (
        <div className="bg-primary/5 rounded-lg p-3 border border-primary/20">
          <div className="flex items-center gap-2 mb-2">
            <Key size={14} className="text-primary" />
            <span className="text-xs font-bold text-foreground">Generate CA and Cosigner Keys</span>
          </div>
          <p className="type-small text-muted-foreground mb-2">
            Generate two key pairs via SoftHSMv3: the CA&apos;s, which signs checkpoints and
            subtrees, and an external cosigner&apos;s, which signs only after checking the log grew
            append-only. In a real deployment the cosigner is a different organisation with its own
            key. This sample starts with ML-DSA-65 (NIST Category 3). Choose the parameter set for
            the applicable certificate profile, security policy and relying-party support; this
            starting selection is not a universal CA recommendation.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <div className="min-w-[180px]">
              <FilterDropdown
                label="CA signing algorithm"
                items={CA_ALGO_OPTIONS}
                selectedId={caAlgo}
                onSelect={onCaAlgoChange}
                noContainer
                className="w-full"
              />
            </div>
            <Button
              onClick={onGenerateCAKey}
              variant="outline"
              className="text-xs h-auto py-1.5 max-md:min-h-touch"
            >
              <Key size={12} className="mr-1" /> Generate {caAlgo} CA + Cosigner Keys
            </Button>
          </div>
        </div>
      )}

      {caKeyReady && (
        <div className="flex items-center gap-2 type-small text-success">
          <ShieldCheck size={12} />
          {caAlgo} CA and cosigner keys ready (SoftHSMv3 · FIPS 204 ·{' '}
          {caSize.pubKey.toLocaleString()} B public keys)
        </div>
      )}

      {/* Add cert form */}
      <div className="bg-muted/50 rounded-lg p-4 border border-border">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold text-foreground">
            {hsmReady && caKeyReady
              ? 'Issue Certificate (append to the log)'
              : 'Add Certificate (simulation)'}
          </span>
          {issuedCerts.length === 0 && (
            <Button
              variant="ghost"
              onClick={onLoadSamples}
              className="text-xs text-primary hover:text-primary-hover max-md:min-h-touch"
            >
              Load 5 samples
            </Button>
          )}
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <div className="flex-1 min-w-[160px]">
            <label htmlFor="ct-subject" className="type-small text-muted-foreground block mb-1">
              Domain / Subject CN
            </label>
            <Input
              id="ct-subject"
              type="text"
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              placeholder="e.g. secure.bank.example"
              className="text-xs h-auto py-1.5 max-md:min-h-touch"
            />
          </div>
          <div className="min-w-[140px]">
            <p className="type-small text-muted-foreground block mb-1">Cert subject key algo</p>
            <FilterDropdown
              label="Subject key"
              items={ALGO_OPTIONS}
              selectedId={newAlgo}
              onSelect={setNewAlgo}
              noContainer
              className="w-full"
            />
            <p className="type-small text-muted-foreground mt-0.5">CA signs with {caAlgo}</p>
          </div>
          <Button
            variant="ghost"
            onClick={handleAdd}
            disabled={!newSubject.trim() || isSigning}
            className="flex items-center gap-1 px-3 py-1.5 text-xs bg-primary/10 text-primary border border-primary/30 rounded hover:bg-primary/20 disabled:opacity-50 transition-colors max-md:min-h-touch"
          >
            {isSigning ? <Loader2 size={12} className="animate-spin" /> : <Plus size={12} />}
            Submit
          </Button>
        </div>
      </div>

      {/* Signed checkpoint, covering subtrees and cosignature */}
      {signedBatch && logLevels && (
        <div className="bg-accent/10 rounded-lg p-3 border border-accent/30 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <TreePine size={14} className="text-accent" />
            <span className="text-xs font-bold text-foreground">
              {signedBatch.signatureStatus === 'signed'
                ? 'Signed checkpoint'
                : 'Unsigned sample checkpoint'}{' '}
              [0, {signedBatch.treeSize}) — {signedBatch.treeSize} cert
              {signedBatch.treeSize !== 1 ? 's' : ''}
            </span>
            <span className="type-small px-1.5 py-0.5 rounded bg-success/10 text-success border border-success/20">
              {signedBatch.signatureStatus === 'signed'
                ? `CA ${signedBatch.caAlgo} signature created`
                : 'No CA signature created'}
            </span>
            {signedBatch.signatureStatus === 'signed' && (
              <span
                className={`type-small px-1.5 py-0.5 rounded border ${
                  signedBatch.cosignerStatus === 'cosigned'
                    ? 'bg-success/10 text-success border-success/20'
                    : 'bg-destructive/10 text-destructive border-destructive/20'
                }`}
              >
                {signedBatch.cosignerStatus === 'cosigned'
                  ? 'External cosigner signed'
                  : 'External cosigner refused'}
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 gap-1 type-small">
            <div className="flex gap-2">
              <span className="text-muted-foreground w-24 shrink-0">Root hash:</span>
              <span className="font-mono text-accent break-all">
                {truncateHash(signedBatch.root, 20)}
              </span>
            </div>
            {signedBatch.signatureStatus === 'signed' && (
              <>
                <div className="flex gap-2">
                  <span className="text-muted-foreground w-24 shrink-0">CA signature:</span>
                  <span className="font-mono text-foreground break-all">
                    {truncateHash(toHex(signedBatch.caSig), 20)}
                    &hellip; ({signedBatch.caSig.length.toLocaleString()} B)
                  </span>
                </div>
                <div className="flex gap-2">
                  <span className="text-muted-foreground w-24 shrink-0">CA pub key:</span>
                  <span className="font-mono text-foreground">
                    {truncateHash(toHex(signedBatch.caPubKey), 12)}
                    &hellip; ({signedBatch.caPubKey.length.toLocaleString()} B)
                  </span>
                </div>
                {signedBatch.cosignerSig.length > 0 && (
                  <div className="flex gap-2">
                    <span className="text-muted-foreground w-24 shrink-0">Cosignature:</span>
                    <span className="font-mono text-foreground break-all">
                      {truncateHash(toHex(signedBatch.cosignerSig), 20)}
                      &hellip; ({signedBatch.cosignerSig.length.toLocaleString()} B)
                    </span>
                  </div>
                )}
              </>
            )}
            <div className="flex gap-2">
              <span className="text-muted-foreground w-24 shrink-0">Signed bytes:</span>
              <span className="font-mono text-foreground break-all">
                {truncateHash(toHex(signedBatch.signedPayload), 16)} (
                {signedBatch.signedPayload.length} B CosignedSubtree)
              </span>
            </div>
            <div className="flex gap-2">
              <span className="text-muted-foreground w-24 shrink-0">Timestamp:</span>
              <span className="font-mono text-foreground">{formatTs(signedBatch.timestamp)}</span>
            </div>
            {signedBatch.subtrees.length > 0 && (
              <div className="flex gap-2">
                <span className="text-muted-foreground w-24 shrink-0">New-entry subtrees:</span>
                <span className="font-mono text-foreground">
                  {signedBatch.subtrees
                    .map((st) => `[${st.start}, ${st.end}) ${truncateHash(st.hash, 4)}`)
                    .join(' · ')}{' '}
                  <span className="font-sans text-muted-foreground">
                    (cover entries {signedBatch.previousTreeSize}–{signedBatch.treeSize - 1}; draft
                    §4.5)
                  </span>
                </span>
              </div>
            )}
          </div>
          <div className="flex items-start gap-1.5 type-small text-muted-foreground bg-success/5 rounded p-2 border border-success/10">
            <Info size={11} className="text-success mt-0.5 shrink-0" />
            {signedBatch.signatureStatus === 'signed' ? (
              <span>
                The CA made {1 + signedBatch.subtrees.length} {signedBatch.caAlgo} signatures (the
                checkpoint and {signedBatch.subtrees.length} subtree
                {signedBatch.subtrees.length !== 1 ? 's' : ''}) for{' '}
                {signedBatch.treeSize - signedBatch.previousTreeSize} new certificate
                {signedBatch.treeSize - signedBatch.previousTreeSize !== 1 ? 's' : ''}; the count
                stays the same however large the batch is. Signing each certificate would take{' '}
                {signedBatch.treeSize - signedBatch.previousTreeSize} ×{' '}
                {signedBatch.caSig.length.toLocaleString()} B. A standalone certificate carries one
                subtree&apos;s signatures and an inclusion proof into it.{' '}
                {signedBatch.cosignerStatus === 'cosigned'
                  ? 'The cosigner checked the new checkpoint against the last one it signed before adding its signature.'
                  : 'The cosigner refused: the new checkpoint is not an append-only extension of the last one it signed, so a relying party that requires it rejects this checkpoint.'}
              </span>
            ) : (
              'No signatures were created for this sample checkpoint. Enable the signing engine, create the keys and issue a new batch to demonstrate signing and checking.'
            )}
          </div>
        </div>
      )}

      {/* Issued cert list */}
      {issuedCerts.length > 0 && (
        <div>
          <h4 className="type-block-title mb-2">Batch Contents ({issuedCerts.length} certs)</h4>
          <div className="max-h-72 overflow-y-auto pr-1">
            <AccordionGroup
              title="Batch contents"
              hideTitle
              mountClosed={false}
              openId={expandedIdx === null ? null : String(expandedIdx)}
              onOpenChange={(id) => setExpandedIdx(id === null ? null : Number(id))}
              items={issuedCerts.map((cert, idx) => {
                const proofSize =
                  logLevels && idx < logLevels[0].length
                    ? getInclusionProof(logLevels, idx).siblings.length * 32
                    : 0
                return {
                  id: String(idx),
                  title: (
                    <span className="flex items-center gap-3 min-w-0">
                      <span className="w-5 h-5 rounded-full bg-primary/15 text-primary flex items-center justify-center type-small font-bold shrink-0">
                        {idx + 1}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block text-xs font-medium text-foreground truncate">
                          {cert.subject}
                        </span>
                        <span className="block type-small text-muted-foreground">
                          {cert.algorithm}
                        </span>
                      </span>
                    </span>
                  ),
                  content: (
                    <div className="px-3 pb-3 pt-0 space-y-2 border-t border-border">
                      <p className="type-small text-muted-foreground pt-2">
                        <strong className="text-foreground">Certificate fields</strong> — in MTC,
                        the cert body is just data. No per-cert CA signature. The inclusion proof
                        (log₂N × 32 B) replaces the traditional CA signature chain.
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1 type-small">
                        <div>
                          <span className="text-muted-foreground">Subject CN:</span>{' '}
                          <span className="text-foreground">{cert.subject}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Algorithm:</span>{' '}
                          <span className="text-foreground">{cert.algorithm}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Issuer:</span>{' '}
                          <span className="text-foreground">{cert.issuer}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Serial:</span>{' '}
                          <span className="font-mono text-foreground">{cert.serialNumber}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Not Before:</span>{' '}
                          <span className="text-foreground">{cert.notBefore}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Not After:</span>{' '}
                          <span className="text-foreground">{cert.notAfter}</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Key size:</span>{' '}
                          <span className="text-foreground">
                            {cert.publicKeySize.toLocaleString()} B
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Inclusion proof:</span>{' '}
                          <span className="text-success">{proofSize} B (audit path × 32 B)</span>
                        </div>
                      </div>
                      <div>
                        <span className="type-small text-muted-foreground">Leaf hash:</span>
                        <div className="font-mono type-code text-foreground break-all mt-0.5">
                          {cert.leafHash}
                        </div>
                      </div>
                    </div>
                  ),
                }
              })}
            />
          </div>
        </div>
      )}

      {issuedCerts.length === 0 && (
        <div className="text-center py-8 text-muted-foreground text-sm">
          Issue your first certificate to start the issuance log.
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Sub-panel 2: Consistency Proof
// ---------------------------------------------------------------------------

interface ConsistencyPanelProps {
  logCerts: IssuedCert[]
  logLevels: MerkleNode[][] | null
  snapshot: { certs: IssuedCert[]; levels: MerkleNode[][] } | null
  onFreezeSnapshot: () => void
}

const ConsistencyPanel: React.FC<ConsistencyPanelProps> = ({
  logCerts,
  logLevels,
  snapshot,
  onFreezeSnapshot,
}) => {
  const [proof, setProof] = useState<ConsistencyProof | null>(null)
  const [rfc9162Proof, setRfc9162Proof] = useState<Rfc9162ConsistencyProof | null>(null)
  const [isComputing, setIsComputing] = useState(false)
  const [verified, setVerified] = useState<boolean | null>(null)
  const [consistencySteps, setConsistencySteps] = useState<ConsistencyStep[]>([])
  const [animatedStep, setAnimatedStep] = useState(-1)
  const runRef = useRef(0)

  useEffect(() => {
    const runs = runRef
    return () => {
      runs.current += 1
    }
  }, [])

  useEffect(() => {
    runRef.current += 1
    setProof(null)
    setRfc9162Proof(null)
    setVerified(null)
    setConsistencySteps([])
    setAnimatedStep(-1)
  }, [snapshot, logLevels])

  const canCompute =
    snapshot && logLevels && logLevels[0].length > snapshot.levels[0].length && !isComputing

  const handleCompute = useCallback(async () => {
    if (!snapshot || !logLevels) return
    const run = ++runRef.current
    setIsComputing(true)
    setAnimatedStep(-1)
    try {
      await new Promise((r) => setTimeout(r, 150))
      const p = getConsistencyProof(snapshot.levels, logLevels)
      const rfc = await getConsistencyProofRFC9162(snapshot.levels, logLevels)
      if (runRef.current !== run) return
      const steps = verifyConsistencyProofSteps(p)
      setProof(p)
      setRfc9162Proof(rfc)
      setConsistencySteps(steps)
      setVerified(rfc.valid)
      // Animate steps
      for (let i = 0; i < steps.length; i++) {
        setAnimatedStep(i)
        await new Promise((r) => setTimeout(r, 400))
        if (runRef.current !== run) return
      }
    } finally {
      setIsComputing(false)
    }
  }, [snapshot, logLevels])

  const nodesByLevel = proof
    ? proof.nodes.reduce<Record<number, (typeof proof.nodes)[0][]>>((acc, n) => {
        if (!acc[n.level]) acc[n.level] = []
        acc[n.level].push(n)
        return acc
      }, {})
    : null
  const maxLevel = nodesByLevel ? Math.max(...Object.keys(nodesByLevel).map(Number)) : 0

  return (
    <div className="space-y-5">
      <div>
        <h4 className="type-block-title mb-1">Consistency Proof — Log Grew Append-Only</h4>
        <p className="text-xs text-muted-foreground">
          The trees here are the unpadded RFC 9162 trees an issuance log uses, so any two sizes can
          be compared, for example 5 and 9 entries.
        </p>
        <p className="text-xs text-muted-foreground">
          A cosigner or monitor checks that the log only <em>appended</em> new entries — the CA
          never secretly rewrote old ones. This is the check the external cosigner in the Issuance
          tab runs before it signs. The consistency proof shows that T1&apos;s root is structurally
          embedded inside T2 (<span className="text-success font-medium">green = shared nodes</span>
          , <span className="text-primary font-medium">blue = new additions</span>). This is pure
          hash computation — no ML-DSA operations needed.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="bg-muted/50 rounded-lg p-3 border border-border">
          <div className="flex items-center gap-2 mb-2">
            <Camera size={14} className="text-primary" />
            <span className="text-xs font-bold text-foreground">Snapshot T1 (old tree)</span>
          </div>
          {snapshot ? (
            <div className="space-y-1 type-small">
              <div className="text-muted-foreground">
                {snapshot.certs.length} cert{snapshot.certs.length !== 1 ? 's' : ''}
              </div>
              <div className="font-mono text-success break-all">
                {truncateHash(snapshot.levels[snapshot.levels.length - 1][0].hash, 16)}
              </div>
              <div className="text-success">Root captured ✓</div>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="type-small text-muted-foreground">
                Submit at least 2 certs, then freeze a snapshot.
              </p>
              <Button
                onClick={onFreezeSnapshot}
                disabled={!logLevels || logLevels[0].length < 2}
                variant="outline"
                className="text-xs h-auto py-1"
              >
                <Camera size={11} className="mr-1" /> Freeze T1
              </Button>
            </div>
          )}
        </div>

        <div className="bg-muted/50 rounded-lg p-3 border border-border">
          <div className="flex items-center gap-2 mb-2">
            <Clock size={14} className="text-accent" />
            <span className="text-xs font-bold text-foreground">Current T2 (live tree)</span>
          </div>
          {logLevels ? (
            <div className="space-y-1 type-small">
              <div className="text-muted-foreground">
                {logCerts.length} cert{logCerts.length !== 1 ? 's' : ''}
              </div>
              <div className="font-mono text-accent break-all">
                {truncateHash(logLevels[logLevels.length - 1][0].hash, 16)}
              </div>
              {snapshot && logLevels[0].length <= snapshot.levels[0].length && (
                <div className="text-muted-foreground">Add more certs to enable proof</div>
              )}
            </div>
          ) : (
            <p className="type-small text-muted-foreground">No certs yet</p>
          )}
        </div>
      </div>

      {canCompute && (
        <Button
          variant="default"
          onClick={handleCompute}
          disabled={isComputing}
          className="flex items-center gap-2 font-bold"
        >
          {isComputing ? (
            <>
              <Loader2 size={16} className="animate-spin" /> Computing…
            </>
          ) : (
            <>
              <ShieldCheck size={16} /> Compute Consistency Proof
            </>
          )}
        </Button>
      )}

      {proof && nodesByLevel && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3 type-small">
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-success/20 border-2 border-success inline-block" />
              Shared (in T1 and T2)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-primary/20 border-2 border-primary inline-block" />
              New (T2 only)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-accent/20 border-double border-accent border-[3px] inline-block" />
              T2 root
            </span>
          </div>

          <div className="bg-muted/50 rounded-lg p-4 border border-border overflow-x-auto">
            <div className="space-y-3 min-w-fit">
              {Array.from({ length: maxLevel + 1 }, (_, i) => maxLevel - i).map((lvl) => {
                const levelNodes = (nodesByLevel[lvl] ?? []).sort((a, b) => a.index - b.index)
                const isRoot = lvl === maxLevel
                return (
                  <div key={lvl}>
                    <div className="type-small text-muted-foreground mb-1">
                      {isRoot ? 'Root (T2)' : lvl === 0 ? 'Leaves' : `Level ${lvl}`}
                    </div>
                    <div className="flex justify-center gap-1 flex-wrap">
                      {levelNodes.map((n) => {
                        let cls = ''
                        if (isRoot)
                          cls =
                            'bg-accent/20 text-accent border-[3px] border-double border-accent font-bold shadow-lg'
                        else if (n.isOld)
                          cls = 'bg-success/20 text-success border-2 border-success shadow-sm'
                        else cls = 'bg-primary/15 text-primary border-2 border-primary'
                        return (
                          <div
                            key={`${lvl}-${n.index}`}
                            className={`px-2 py-1.5 rounded type-code font-mono border ${cls}`}
                          >
                            <div className="type-code text-muted-foreground mb-0.5">{n.label}</div>
                            <div>{truncateHash(n.hash, 6)}</div>
                            {n.isOld && (
                              <div className="type-code mt-0.5 font-bold text-success">shared</div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Step-by-step walkthrough: shared nodes tracing T1 root */}
          {consistencySteps.length > 0 && (
            <div className="bg-muted/50 rounded-lg p-4 border border-border space-y-2">
              <div className="text-xs font-bold text-foreground mb-2">
                Visual Walk — Shared Nodes Tracing T1 Root
              </div>
              <div className="space-y-1.5">
                {consistencySteps.map((step, i) => {
                  const isVisible = animatedStep >= i || verified !== null
                  return (
                    <div
                      key={i}
                      className={`bg-background rounded p-2 border transition-all duration-300 ${
                        isVisible ? 'opacity-100' : 'opacity-20'
                      } ${step.isOldRoot ? 'border-success/60 ring-1 ring-success/30' : 'border-border'}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="type-small text-muted-foreground">{step.description}</span>
                        {step.isOldRoot && (
                          <span className="type-small font-bold px-1.5 py-0.5 rounded bg-success/20 text-success border border-success/30">
                            ✓ T1 root found
                          </span>
                        )}
                      </div>
                      <div
                        className={`font-mono type-code mt-0.5 break-all ${
                          step.isOldRoot ? 'text-success font-bold' : 'text-foreground'
                        }`}
                      >
                        {truncateHash(step.nodeHash, 20)}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Root hash comparison — key proof fact */}
          <div className="bg-muted/50 rounded-lg p-3 border border-border space-y-2">
            <div className="type-small font-bold text-foreground">
              Visual comparison of tree roots
            </div>
            <div className="grid grid-cols-1 gap-1.5 type-small">
              <div className="flex gap-2">
                <span className="text-success font-bold w-16 shrink-0">T1 root:</span>
                <span className="font-mono text-success break-all">
                  {truncateHash(proof.oldRoot, 20)}
                </span>
              </div>
              <div className="flex gap-2">
                <span className="text-accent font-bold w-16 shrink-0">T2 root:</span>
                <span className="font-mono text-accent break-all">
                  {truncateHash(proof.newRoot, 20)}
                </span>
              </div>
            </div>
            <p className="type-small text-muted-foreground">
              Every <span className="text-success font-medium">green (shared)</span> node above
              exists in both visual trees. Shared-node highlighting alone is not a consistency
              check. The compressed-proof check below reconstructs both advertised roots.
            </p>
          </div>

          {/* RFC 9162 compressed proof */}
          {rfc9162Proof && (
            <div className="bg-muted/50 rounded-lg p-3 border border-border space-y-2">
              <div className="type-small font-bold text-foreground">
                RFC 9162 §2.1.4 Compressed Proof
              </div>
              <p className="type-small text-muted-foreground">
                The SubProof algorithm produces the <em>minimal</em> set of hashes needed to verify
                consistency. Compare this to the {proof?.nodes.filter((n) => n.isOld).length ?? 0}{' '}
                shared nodes shown in the visual tree above.
              </p>
              <div className="flex items-center gap-3 type-small">
                <span className="text-muted-foreground">Proof size:</span>
                <span className="font-bold text-primary">
                  {rfc9162Proof.proof.length} node{rfc9162Proof.proof.length !== 1 ? 's' : ''}
                </span>
                <span className="text-muted-foreground">
                  ({rfc9162Proof.proof.length * 32} B vs{' '}
                  {(proof?.nodes.filter((n) => n.isOld).length ?? 0) * 32} B visual)
                </span>
              </div>
              {rfc9162Proof.proof.length > 0 && (
                <div className="space-y-1">
                  {rfc9162Proof.proof.map((hash, i) => (
                    <div key={i} className="bg-background rounded px-2 py-1 border border-border">
                      <span className="type-small text-muted-foreground mr-2">Node {i + 1}:</span>
                      <span className="font-mono type-code text-foreground">
                        {truncateHash(hash, 16)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div
            className={`rounded-lg p-3 border-2 text-center ${
              verified ? 'bg-success/10 border-success' : 'bg-destructive/10 border-destructive'
            }`}
          >
            {verified ? (
              <div className="flex items-center justify-center gap-2">
                <ShieldCheck size={18} className="text-success" />
                <div className="text-left">
                  <div className="text-sm font-bold text-success">Consistency Verified</div>
                  <div className="type-small text-muted-foreground">
                    Both roots reconstructed from the proof for the displayed tree sizes
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2">
                <ShieldX size={18} className="text-destructive" />
                <div className="text-left">
                  <div className="text-sm font-bold text-destructive">Consistency Failed</div>
                  <div className="type-small text-muted-foreground">
                    The proof did not reconstruct both advertised roots
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {!snapshot && (
        <div className="text-center py-6 text-muted-foreground text-xs">
          Submit certs in the Issuance tab, then freeze a snapshot here.
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Sub-panel 3: Misissuance Audit
// ---------------------------------------------------------------------------

interface AuditPanelProps {
  logCerts: IssuedCert[]
  signedBatch: SignedBatch | null
  hsmReady: boolean
  hSession: number
  pubHandle: number | null
  onVerifyBatch: (certs: IssuedCert[]) => Promise<BatchVerificationResult>
}

const AuditPanel: React.FC<AuditPanelProps> = ({ logCerts, signedBatch, onVerifyBatch }) => {
  const [editedCerts, setEditedCerts] = useState<IssuedCert[]>([])
  const [auditResult, setAuditResult] = useState<BatchVerificationResult | null>(null)
  const [isAuditing, setIsAuditing] = useState(false)
  const [auditError, setAuditError] = useState<string | null>(null)
  const auditRevision = useRef(0),
    auditMounted = useRef(true)
  useLayoutEffect(() => {
    auditRevision.current += 1
  }, [logCerts, signedBatch])
  useLayoutEffect(() => {
    auditMounted.current = true
    return () => {
      auditMounted.current = false
      auditRevision.current += 1
    }
  }, [])
  const [editingIdx, setEditingIdx] = useState<number | null>(null)
  const [editValue, setEditValue] = useState('')

  useEffect(() => {
    setEditedCerts(structuredClone(logCerts))
    setAuditResult(null)
  }, [logCerts, signedBatch])

  const changedIndices = editedCerts.reduce<number[]>((acc, c, i) => {
    const orig = logCerts[i]
    if (orig && (c.subject !== orig.subject || c.algorithm !== orig.algorithm)) acc.push(i)
    return acc
  }, [])
  const hasTampering = changedIndices.length > 0

  const handleStartEdit = (idx: number) => {
    setEditingIdx(idx)
    setEditValue(editedCerts[idx].subject)
  }

  const handleCommitEdit = (idx: number) => {
    if (!editValue.trim()) return
    auditRevision.current += 1
    setAuditError(null)
    setEditedCerts((prev) => {
      const next = structuredClone(prev)
      next[idx] = { ...next[idx], subject: editValue.trim() }
      return next
    })
    setEditingIdx(null)
    setAuditResult(null)
  }

  const handleReaudit = useCallback(async () => {
    if (editedCerts.length < 1) return
    const attempt = ++auditRevision.current
    setIsAuditing(true)
    setAuditError(null)
    try {
      const result = await onVerifyBatch(editedCerts)
      if (auditMounted.current && auditRevision.current === attempt) setAuditResult(result)
    } catch (e) {
      if (auditMounted.current && auditRevision.current === attempt) {
        setAuditResult(null)
        setAuditError(e instanceof Error ? e.message : String(e))
      }
    } finally {
      if (auditMounted.current) setIsAuditing(false)
    }
  }, [editedCerts, onVerifyBatch])

  if (logCerts.length < 2) {
    return (
      <div className="text-center py-8 text-muted-foreground text-xs">
        Submit at least 2 certificates in the Issuance tab to enable auditing.
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div>
        <h4 className="type-block-title mb-1">Misissuance Audit — Detect Tampered Certificates</h4>
        <p className="text-xs text-muted-foreground">
          Recompute the sample root to check whether these contents match the published batch.
          Editing a certificate changes that comparison. The original signature can still be valid
          for the original checkpoint; it does not authenticate the altered contents.
        </p>
        <p className="type-small text-muted-foreground mt-1">
          This sample separately checks the published signature when the signing engine and key are
          available. An unsigned batch or unavailable check is not a verified signature. Production
          monitoring also needs authenticated checkpoints, consistency checks and an investigation
          process; a content mismatch alone does not establish misissuance.
        </p>
      </div>

      {auditError && <p role="alert">Incomplete audit: {auditError}</p>}
      {/* Published checkpoint */}
      {signedBatch && (
        <div className="bg-muted/50 rounded-lg p-3 border border-border type-small">
          <div className="text-muted-foreground mb-1">
            {signedBatch.signatureStatus === 'signed'
              ? 'Published signed sample checkpoint (original)'
              : 'Published unsigned sample root (original)'}
          </div>
          <div className="font-mono text-success break-all">
            Root: {truncateHash(signedBatch.root, 24)}
          </div>
          {signedBatch.signatureStatus === 'signed' && (
            <div className="font-mono text-foreground mt-1">
              CA sig:{' '}
              {truncateHash(
                Array.from(signedBatch.caSig)
                  .map((b) => b.toString(16).padStart(2, '0'))
                  .join(''),
                16
              )}
              … ({signedBatch.caAlgo}, {signedBatch.caSig.length.toLocaleString()} B)
            </div>
          )}
        </div>
      )}

      {/* Editable cert list */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-foreground">
            Batch Contents
            {hasTampering && (
              <span className="ml-1 type-small px-1.5 py-0.5 rounded bg-destructive/20 text-destructive border border-destructive/30 font-bold">
                {changedIndices.length} modified
              </span>
            )}
          </span>
          {hasTampering && (
            <Button
              variant="ghost"
              onClick={() => {
                auditRevision.current += 1
                setEditedCerts(structuredClone(logCerts))
                setAuditResult(null)
                setAuditError(null)
              }}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors max-md:min-h-touch"
            >
              <RefreshCw size={11} /> Restore all
            </Button>
          )}
        </div>

        {editedCerts.map((cert, idx) => {
          const isChanged = changedIndices.includes(idx)
          const isEditing = editingIdx === idx
          return (
            <div
              key={cert.id}
              className={`bg-background rounded-lg p-2.5 border transition-colors ${
                isChanged ? 'border-destructive/50' : 'border-border'
              }`}
            >
              <div className="flex items-center gap-2">
                <div
                  className={`w-5 h-5 rounded-full flex items-center justify-center type-small font-bold shrink-0 ${
                    isChanged
                      ? 'bg-destructive/20 text-destructive border border-destructive/40'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {idx + 1}
                </div>
                <div className="flex-1 min-w-0">
                  {isEditing ? (
                    <div className="flex items-center gap-1">
                      <Input
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleCommitEdit(idx)
                          if (e.key === 'Escape') setEditingIdx(null)
                        }}
                        className="text-xs h-auto py-1 flex-1 max-md:min-h-touch"
                      />
                      <Button
                        variant="ghost"
                        onClick={() => handleCommitEdit(idx)}
                        aria-label="Save the edited entry"
                        className="text-success max-md:min-h-touch max-md:min-w-touch"
                      >
                        <Check size={14} />
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => setEditingIdx(null)}
                        aria-label="Cancel the edit"
                        className="text-muted-foreground max-md:min-h-touch max-md:min-w-touch"
                      >
                        <X size={14} />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-medium truncate ${isChanged ? 'text-destructive' : 'text-foreground'}`}
                      >
                        {cert.subject}
                      </span>
                      {isChanged && (
                        <span className="type-small text-muted-foreground shrink-0">
                          (was: {logCerts[idx].subject})
                        </span>
                      )}
                    </div>
                  )}
                </div>
                <span className="type-small text-muted-foreground shrink-0">{cert.algorithm}</span>
                {!isEditing && (
                  <Button
                    variant="ghost"
                    onClick={() => handleStartEdit(idx)}
                    className="text-muted-foreground hover:text-warning transition-colors shrink-0 max-md:min-h-touch max-md:min-w-touch"
                    aria-label="Edit to simulate misissuance"
                  >
                    <Pencil size={12} />
                  </Button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Re-audit button */}
      <Button
        variant="ghost"
        onClick={handleReaudit}
        disabled={isAuditing}
        className="flex items-center gap-2 px-4 py-2 bg-warning/10 text-warning border border-warning/30 rounded-lg hover:bg-warning/20 disabled:opacity-50 text-sm font-medium transition-colors max-md:min-h-touch"
      >
        {isAuditing ? (
          <>
            <Loader2 size={16} className="animate-spin" /> Re-auditing…
          </>
        ) : (
          <>
            <ShieldCheck size={16} /> Re-audit Batch
          </>
        )}
      </Button>

      {/* Audit result */}
      {auditResult && signedBatch && (
        <div
          className={`rounded-lg p-4 border-2 ${
            auditResult.valid
              ? 'bg-success/10 border-success'
              : 'bg-destructive/10 border-destructive'
          }`}
        >
          {auditResult.rootMatches &&
          !auditResult.valid &&
          auditResult.signatureState !== 'failed' ? (
            <p role="status" className="text-sm text-warning">
              Root and size match the sample batch; signature authentication is incomplete (
              {auditResult.signatureState}). No verified-signature result is available. Create a new
              signed sample batch with an available key before checking its signature.
            </p>
          ) : auditResult.valid ? (
            <div className="flex items-center gap-2">
              <ShieldCheck size={20} className="text-success" />
              <div>
                <div className="text-sm font-bold text-success">Audit Passed</div>
                <div className="type-small text-muted-foreground">
                  Recomputed root matches the published checkpoint · CA and cosigner ML-DSA
                  signatures verified via SoftHSMv3
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <ShieldX size={20} className="text-destructive shrink-0" />
                <div>
                  <div className="text-sm font-bold text-destructive">
                    Sample verification failed
                  </div>
                  <div className="type-small text-muted-foreground">
                    {auditResult.rootMatches
                      ? 'The CA signature check failed.'
                      : 'The recomputed root or batch size differs from the published sample.'}
                  </div>
                </div>
              </div>
              <div className="space-y-1 type-small">
                <div className="flex gap-2">
                  <span className="text-muted-foreground w-28 shrink-0">Published root:</span>
                  <span className="font-mono text-success break-all">
                    {truncateHash(signedBatch.root, 20)}
                  </span>
                </div>
                <div className="flex gap-2">
                  <span className="text-muted-foreground w-28 shrink-0">Recomputed root:</span>
                  <span className="font-mono text-destructive break-all">
                    {truncateHash(auditResult.computedRoot, 20)}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-1.5 type-small text-muted-foreground bg-destructive/5 rounded p-2 border border-destructive/20">
                <AlertTriangle size={11} className="text-destructive mt-0.5 shrink-0" />A root
                mismatch indicates that these sample contents do not match the published batch. A
                failed or unavailable signature check must be distinguished from that content
                mismatch; it does not by itself establish misissuance.
              </div>
            </div>
          )}
        </div>
      )}

      {hasTampering && !auditResult && (
        <div className="flex items-start gap-2 bg-warning/5 rounded-lg p-3 border border-warning/20">
          <AlertTriangle size={14} className="text-warning mt-0.5 shrink-0" />
          <p className="text-xs text-muted-foreground">
            {changedIndices.length} cert{changedIndices.length !== 1 ? 's' : ''} modified. Click{' '}
            <strong className="text-foreground">Re-audit Batch</strong> to detect the misissuance.
          </p>
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main CTLogSimulator
// ---------------------------------------------------------------------------

export const CTLogSimulator: React.FC = () => {
  const hsm = useHSM('rust')
  const [activePanel, setActivePanel] = useState<Panel>('submission')
  const [caAlgo, setCaAlgo] = useState('ML-DSA-65')

  const [issuedCerts, setIssuedCerts] = useState<IssuedCert[]>([])
  const [logLevels, setLogLevels] = useState<MerkleNode[][] | null>(null)
  const [signedBatch, setSignedBatch] = useState<SignedBatch | null>(null)
  const [isSigning, setIsSigning] = useState(false)
  const [caKeyHandles, setCAKeyHandles] = useState<{
    pubHandle: number
    privHandle: number
    /** The external cosigner's own key pair (a separate party in a real deployment). */
    cosignerPubHandle: number
    cosignerPrivHandle: number
  } | null>(null)
  /** The last checkpoint the external cosigner signed: what it checks the next one against. */
  const cosignerView = useRef<{ size: number; root: string } | null>(null)
  // Every signed subtree so far: a standalone certificate's proof ends at one of these (§6.2).
  const signedSubtrees = useRef<SignedSubtree[]>([])
  const [caPubKeyBytes, setCAPubKeyBytes] = useState<Uint8Array | null>(null)
  const [snapshot, setSnapshot] = useState<{
    certs: IssuedCert[]
    levels: MerkleNode[][]
  } | null>(null)

  const mounted = useRef(true),
    busy = useRef(false),
    revision = useRef(0)
  const [operationError, setOperationError] = useState<string | null>(null)
  const [contextRetryRequired, setContextRetryRequired] = useState(false)
  const context = useRef({
    module: hsm.moduleRef.current,
    session: hsm.hSessionRef.current,
    ready: hsm.isReady,
    caAlgo,
    caKeyHandles,
  })
  const [inputContext, setInputContext] = useState(context.current)
  if (
    inputContext.module !== hsm.moduleRef.current ||
    inputContext.session !== hsm.hSessionRef.current ||
    inputContext.ready !== hsm.isReady ||
    inputContext.caAlgo !== caAlgo ||
    inputContext.caKeyHandles !== caKeyHandles
  ) {
    setInputContext({
      module: hsm.moduleRef.current,
      session: hsm.hSessionRef.current,
      ready: hsm.isReady,
      caAlgo,
      caKeyHandles,
    })
    setOperationError(null)
    setSignedBatch((prev) => (prev?.signatureStatus === 'unsigned' ? prev : null))
  }
  useLayoutEffect(() => {
    const old = context.current
    if (
      old.caAlgo !== caAlgo ||
      old.caKeyHandles !== caKeyHandles ||
      ((old.caKeyHandles !== null || caKeyHandles !== null) &&
        (old.module !== hsm.moduleRef.current ||
          old.session !== hsm.hSessionRef.current ||
          old.ready !== hsm.isReady))
    ) {
      revision.current += 1
    }
    context.current = {
      module: hsm.moduleRef.current,
      session: hsm.hSessionRef.current,
      ready: hsm.isReady,
      caAlgo,
      caKeyHandles,
    }
  })
  useLayoutEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      revision.current += 1
    }
  }, [])
  const publicationOrigin = useRef<typeof context.current | null>(null)
  const published = publicationOrigin.current
  const publicationCurrent =
    !!published &&
    published.module === hsm.moduleRef.current &&
    published.session === hsm.hSessionRef.current &&
    published.ready === hsm.isReady &&
    published.caAlgo === caAlgo &&
    published.caKeyHandles === caKeyHandles
  const currentBatch =
    signedBatch?.signatureStatus === 'unsigned' || publicationCurrent ? signedBatch : null
  const caKeyReady = caKeyHandles !== null

  const handleGenerateCAKey = useCallback(async () => {
    if (!hsm.isReady || !hsm.moduleRef.current) return
    const caSize = CA_ALGO_SIZES[caAlgo] ?? CA_ALGO_SIZES['ML-DSA-65']
    hsm.addStepLog(`CA Key Generation — ${caAlgo}`)
    const M = hsm.moduleRef.current
    const hSession = hsm.hSessionRef.current
    const { pubHandle, privHandle } = hsm_generateMLDSAKeyPair(
      M,
      hSession,
      caSize.level as 44 | 87 | 65,
      true
    )
    const pubBytes = hsm_extractKeyValue(M, hSession, pubHandle)
    // The external cosigner is another party with its own key. It lives in the
    // same software token here only because this is a single-page sample.
    const cosigner = hsm_generateMLDSAKeyPair(M, hSession, caSize.level as 44 | 87 | 65, true)
    cosignerView.current = null
    signedSubtrees.current = []
    setCAKeyHandles({
      pubHandle,
      privHandle,
      cosignerPubHandle: cosigner.pubHandle,
      cosignerPrivHandle: cosigner.privHandle,
    })
    setCAPubKeyBytes(pubBytes)
    const generatedAt = new Date().toISOString()
    hsm.registerKey(M, hSession, {
      handle: pubHandle,
      family: 'ml-dsa',
      role: 'public',
      label: `MTC CA Public Key (${caAlgo}, ${caSize.pubKey.toLocaleString()} B)`,
      variant: String(caSize.level),
      generatedAt,
    })
    // Register the PRIVATE half too. C_GenerateKeyPair produced both, and this
    // is the handle every checkpoint and subtree is signed with, but only the public
    // key was ever added -- so the key inspector showed a CA that verifies and
    // apparently cannot sign. Registering it also makes the private object's
    // attributes (CKA_SENSITIVE, CKA_EXTRACTABLE, CKA_NEVER_EXTRACTABLE)
    // inspectable, which is the point of the panel on a page about who can
    // forge a log entry.
    hsm.registerKey(M, hSession, {
      handle: privHandle,
      family: 'ml-dsa',
      role: 'private',
      label: `MTC CA Private Key (${caAlgo})`,
      variant: String(caSize.level),
      generatedAt,
    })
    hsm.registerKey(M, hSession, {
      handle: cosigner.pubHandle,
      family: 'ml-dsa',
      role: 'public',
      label: `External Cosigner Public Key (${caAlgo})`,
      variant: String(caSize.level),
      generatedAt,
    })
  }, [hsm, caAlgo])

  const signBatch = useCallback(
    async (
      certs: IssuedCert[],
      levels: MerkleNode[][],
      active: () => boolean,
      previousTreeSize: number
    ): Promise<SignedBatch | null> => {
      const root = levels[levels.length - 1][0].hash
      const treeSize = certs.length
      const ts = Date.now()
      const seconds = Math.floor(ts / 1000)
      const leafHashes = levels[0].map((n) => n.hash)
      // §6.3: a checkpoint (timestamped, the whole log) plus the two subtrees
      // that cover the entries added since the previous checkpoint (§4.5.1).
      const checkpoint = (cosignerId: string) =>
        encodeCosignedSubtree({
          cosignerId,
          timestamp: seconds,
          logId: EXAMPLE_LOG_ID,
          start: 0,
          end: treeSize,
          subtreeHash: root,
        })
      const payload = checkpoint(EXAMPLE_CA_COSIGNER_ID)
      const cosignerPayload = checkpoint(EXAMPLE_EXTERNAL_COSIGNER_ID)
      const ranges = findSubtrees(Math.min(previousTreeSize, treeSize), treeSize).filter(
        ([start, end]) => end > start
      )
      const subtrees: SignedSubtree[] = []
      for (const [start, end] of ranges) {
        const hash = await merkleTreeHash(leafHashes.slice(start, end))
        const fields = { timestamp: 0, logId: EXAMPLE_LOG_ID, start, end, subtreeHash: hash }
        subtrees.push({
          start,
          end,
          hash,
          caPayload: encodeCosignedSubtree({ ...fields, cosignerId: EXAMPLE_CA_COSIGNER_ID }),
          caSig: new Uint8Array(),
          cosignerPayload: encodeCosignedSubtree({
            ...fields,
            cosignerId: EXAMPLE_EXTERNAL_COSIGNER_ID,
          }),
          cosignerSig: new Uint8Array(),
        })
      }
      if (!active()) throw new Error('Previous batch context is no longer current')

      const unsigned: SignedBatch = {
        root,
        signatureStatus: 'unsigned',
        treeSize,
        signedPayload: payload,
        caSig: new Uint8Array(),
        caPubKey: new Uint8Array(),
        cosignerPayload,
        cosignerSig: new Uint8Array(),
        cosignerStatus: 'unsigned',
        subtrees,
        previousTreeSize,
        timestamp: ts,
        caAlgo,
      }
      // A batch stays unsigned unless the engine actually produces its signatures.
      if (!(hsm.isReady && hsm.moduleRef.current && caKeyHandles)) return unsigned

      const M = hsm.moduleRef.current
      const hSession = hsm.hSessionRef.current
      hsm.addStepLog(`CA signs checkpoint [0, ${treeSize}) — ${caAlgo} · root ${root.slice(0, 8)}…`)
      const sig = hsm_signBytesMLDSA(M, hSession, caKeyHandles.privHandle, payload)
      if (!sig.length) throw new Error('The sample signing operation returned no signature.')
      for (const st of subtrees) {
        hsm.addStepLog(`CA signs subtree [${st.start}, ${st.end}) — ${caAlgo}`)
        st.caSig = hsm_signBytesMLDSA(M, hSession, caKeyHandles.privHandle, st.caPayload)
        if (!st.caSig.length) throw new Error('The sample signing operation returned no signature.')
      }

      // §5.3.2: the cosigner signs only a view consistent with what it signed before.
      const view = cosignerView.current
      let consistent = true
      if (view && view.size <= treeSize && view.size > 0 && view.size < treeSize) {
        const previous = await buildLevelsFromLeaves(levels[0].slice(0, view.size))
        const proof = await getConsistencyProofRFC9162(previous.levels, levels)
        consistent = await verifyConsistencyProofRFC9162({
          oldSize: view.size,
          newSize: treeSize,
          oldRoot: view.root,
          newRoot: root,
          proof: proof.proof,
        })
      } else if (view && (view.size > treeSize || (view.size === treeSize && view.root !== root))) {
        consistent = false
      }
      let cosignerSig: Uint8Array = new Uint8Array()
      if (consistent) {
        hsm.addStepLog(`External cosigner checks [0, ${treeSize}) only appended, then cosigns`)
        cosignerSig = hsm_signBytesMLDSA(
          M,
          hSession,
          caKeyHandles.cosignerPrivHandle,
          cosignerPayload
        )
        for (const st of subtrees)
          st.cosignerSig = hsm_signBytesMLDSA(
            M,
            hSession,
            caKeyHandles.cosignerPrivHandle,
            st.cosignerPayload
          )
        cosignerView.current = { size: treeSize, root }
      } else {
        hsm.addStepLog(
          `External cosigner refuses: [0, ${treeSize}) is not an append-only extension`
        )
      }
      return {
        ...unsigned,
        signatureStatus: 'signed',
        caSig: sig,
        caPubKey: caPubKeyBytes ?? hsm_extractKeyValue(M, hSession, caKeyHandles.pubHandle),
        cosignerSig,
        cosignerStatus: consistent && cosignerSig.length ? 'cosigned' : 'refused',
      }
    },
    [hsm, caKeyHandles, caPubKeyBytes, caAlgo]
  )

  const addCertToLog = useCallback(
    async (subject: string, algorithm: string) => {
      if (busy.current) return
      busy.current = true
      const attempt = ++revision.current
      const active = () => mounted.current && revision.current === attempt
      setOperationError(null)
      setContextRetryRequired(false)
      const algoSizes: Record<string, number> = {
        'ML-DSA-44': 1312,
        'ML-DSA-65': 1952,
        'ML-DSA-87': 2592,
        'SLH-DSA-128s': 32,
      }
      const cert: IssuedCert = {
        id: issuedCerts.length,
        subject,
        issuer: 'MTC CA',
        algorithm,
        publicKeySize: algoSizes[algorithm] ?? 1312,
        ...validityFromToday(),
        // §6.2: serialNumber = (log_number << 48) | index, the entry's position in the log.
        serialNumber: mtcSerialNumber(issuedCerts.length),
        leafHash: '',
      }

      setIsSigning(true)
      setSignedBatch(null)
      try {
        const [bound] = await bindSubjectKeys([cert])
        if (!active()) return
        const updatedCerts = [...issuedCerts, { ...cert, ...bound }]
        const result = await buildMerkleTree(updatedCerts)

        // Compute leaf hash for this cert
        const leafProof = getInclusionProof(result.levels, updatedCerts.length - 1)
        updatedCerts[updatedCerts.length - 1].leafHash = leafProof.leafHash

        if (!active()) return
        // Sign subtrees for every entry not yet covered under the current keys:
        // after a key change, or entries added while unsigned, that reaches back to 0.
        let covered = 0
        for (const st of signedSubtrees.current)
          if (st.start <= covered && st.end > covered) covered = st.end
        const batch = await signBatch(updatedCerts, result.levels, active, covered)
        if (!active()) return
        setIssuedCerts(updatedCerts)
        setLogLevels(result.levels)
        publicationOrigin.current = { ...context.current }
        if (batch) setSignedBatch(batch)
        if (batch?.signatureStatus === 'signed') signedSubtrees.current.push(...batch.subtrees)
      } catch (e) {
        if (active()) {
          setSignedBatch(null)
          setOperationError(e instanceof Error ? e.message : String(e))
        }
      } finally {
        busy.current = false
        if (mounted.current) {
          if (revision.current !== attempt) setContextRetryRequired(true)
          setIsSigning(false)
        }
      }
    },
    [issuedCerts, signBatch]
  )

  const loadSamples = useCallback(async () => {
    if (busy.current) return
    busy.current = true
    const attempt = ++revision.current
    const active = () => mounted.current && revision.current === attempt
    setOperationError(null)
    setContextRetryRequired(false)
    setIsSigning(true)
    setSignedBatch(null)
    try {
      const metadata = SAMPLE_CERTS.slice(0, 5).map((c, i) => ({
        ...c,
        id: i,
        issuer: 'MTC CA',
        ...validityFromToday(),
        serialNumber: mtcSerialNumber(i),
        leafHash: '',
      }))
      const samples = (await bindSubjectKeys(metadata)) as IssuedCert[]
      if (!active()) return
      const result = await buildMerkleTree(samples)
      for (let i = 0; i < samples.length; i++) {
        samples[i].leafHash = getInclusionProof(result.levels, i).leafHash
      }
      if (!active()) return
      // A fresh log: the cosigner has seen nothing yet.
      cosignerView.current = null
      signedSubtrees.current = []
      const batch = await signBatch(samples, result.levels, active, 0)
      if (!active()) return
      setIssuedCerts(samples)
      setLogLevels(result.levels)
      publicationOrigin.current = { ...context.current }
      if (batch) setSignedBatch(batch)
      if (batch?.signatureStatus === 'signed') signedSubtrees.current.push(...batch.subtrees)
    } catch (e) {
      if (active()) {
        setSignedBatch(null)
        setOperationError(e instanceof Error ? e.message : String(e))
      }
    } finally {
      busy.current = false
      if (mounted.current) {
        if (revision.current !== attempt) setContextRetryRequired(true)
        setIsSigning(false)
      }
    }
  }, [signBatch])

  const handleFreezeSnapshot = useCallback(() => {
    if (!logLevels) return
    setSnapshot({ certs: structuredClone(issuedCerts), levels: structuredClone(logLevels) })
  }, [issuedCerts, logLevels])

  const verifyCheckpoint = useCallback(
    (batch: SignedBatch) => {
      if (!hsm.isReady || !hsm.moduleRef.current || !caKeyHandles) {
        throw new Error('The trusted sample CA key is unavailable.')
      }
      // This sample relying party's policy (§7.3): the CA's signature AND one
      // trusted external cosigner's signature over the same checkpoint.
      hsm.addStepLog(
        `Verify CA checkpoint signature — ${batch.caAlgo} · root ${batch.root.slice(0, 8)}…`
      )
      const caOk = hsm_verifyBytes(
        hsm.moduleRef.current,
        hsm.hSessionRef.current,
        caKeyHandles.pubHandle,
        batch.signedPayload,
        batch.caSig
      )
      if (!caOk || batch.cosignerStatus !== 'cosigned') return false
      hsm.addStepLog(`Verify external cosigner signature — ${batch.caAlgo}`)
      return hsm_verifyBytes(
        hsm.moduleRef.current,
        hsm.hSessionRef.current,
        caKeyHandles.cosignerPubHandle,
        batch.cosignerPayload,
        batch.cosignerSig
      )
    },
    [hsm, caKeyHandles]
  )

  /**
   * The relying party's check for a standalone certificate (§6.2, §7.3): find
   * the signed subtree that covers the entry, then require the CA's and the
   * external cosigner's signatures over that subtree (timestamp 0).
   */
  const findSignedSubtree = useCallback(
    (index: number) => {
      if (!hsm.isReady || !hsm.moduleRef.current || !caKeyHandles) {
        throw new Error('The trusted sample CA key is unavailable.')
      }
      const st = [...signedSubtrees.current]
        .reverse()
        .find((s) => s.start <= index && index < s.end && s.caSig.length > 0)
      if (!st) return null
      const M = hsm.moduleRef.current
      const hSession = hsm.hSessionRef.current
      hsm.addStepLog(`Verify CA signature on subtree [${st.start}, ${st.end})`)
      const caOk = hsm_verifyBytes(M, hSession, caKeyHandles.pubHandle, st.caPayload, st.caSig)
      let cosignerOk = false
      if (caOk && st.cosignerSig.length > 0) {
        hsm.addStepLog(`Verify external cosigner signature on subtree [${st.start}, ${st.end})`)
        cosignerOk = hsm_verifyBytes(
          M,
          hSession,
          caKeyHandles.cosignerPubHandle,
          st.cosignerPayload,
          st.cosignerSig
        )
      }
      return { start: st.start, end: st.end, hash: st.hash, signatureValid: caOk && cosignerOk }
    },
    [hsm, caKeyHandles]
  )

  /** Verify a (possibly tampered) cert list against the published signed batch */
  const handleVerifyBatch = useCallback(
    async (certs: IssuedCert[]): Promise<BatchVerificationResult> => {
      const result = await buildMerkleTree(certs)
      const computedRoot = result.levels[result.levels.length - 1][0].hash
      const verify =
        currentBatch && hsm.isReady && hsm.moduleRef.current && caKeyHandles
          ? () => verifyCheckpoint(currentBatch)
          : undefined
      return verifySampleBatch(computedRoot, certs.length, currentBatch, verify)
    },
    [currentBatch, hsm, caKeyHandles, verifyCheckpoint]
  )

  const PANELS: { id: Panel; label: string }[] = [
    { id: 'submission', label: '1. Issuance' },
    { id: 'consistency', label: '2. Consistency Proof' },
    { id: 'audit', label: '3. Misissuance Audit' },
  ]

  return (
    <div className="space-y-6">
      {/* HSM toggle anchors the top per layout pattern */}
      <LiveHSMToggle
        hsm={hsm}
        operations={[
          'C_GenerateKeyPair (CA + cosigner)',
          `C_Sign (${caAlgo})`,
          `C_Verify (${caAlgo})`,
        ]}
      />

      <div>
        <h3 className="type-block-title mb-2">Issuance Log Simulator</h3>
        <p className="text-sm text-muted-foreground">
          In MTC the CA runs its own issuance log: it certifies a certificate by appending it to the
          log. Here the CA signs checkpoints and subtrees with real {caAlgo} signatures via
          SoftHSMv3 (PKCS#11 v3.2 · FIPS 204), an external cosigner checks the log only grew before
          adding its signature, and you can prove append-only growth and spot altered entries.
        </p>
      </div>

      <p className="text-xs text-muted-foreground">
        Each subject has its own actual software-generated public SPKI and SHA-256 digest. The
        signed bytes are real CosignedSubtree structures (draft §5.3.1). The leaves are not: they
        bind the displayed metadata, serial and SPKI digest in an escaped teaching tuple, not the
        draft&apos;s TBSCertificateLogEntry. Both signers use the same parameter set here for
        simplicity.
      </p>
      {contextRetryRequired && (
        <p role="alert">
          Incomplete: the selected CA signing context changed before this submission finished.
          Submit again in the current context; no new batch was published.
        </p>
      )}
      {operationError && <p role="alert">Incomplete: {operationError}. Retry the operation.</p>}
      {/* Sub-panel tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {PANELS.map((p) => (
          <Button
            key={p.id}
            onClick={() => setActivePanel(p.id)}
            variant="ghost"
            className={`px-3 py-1.5 h-auto rounded text-xs font-medium transition-colors ${
              activePanel === p.id
                ? 'bg-primary/10 text-primary border border-primary/30'
                : 'text-muted-foreground hover:text-foreground border border-transparent hover:border-border'
            } max-md:min-h-touch`}
          >
            {p.label}
          </Button>
        ))}
      </div>

      {logLevels && !currentBatch && (
        <p role="status">Current root is unsigned—signing has not completed successfully.</p>
      )}
      {/* Panel content */}
      <div>
        {activePanel === 'submission' && (
          <SubmissionPanel
            issuedCerts={issuedCerts}
            signedBatch={currentBatch}
            logLevels={logLevels}
            caKeyReady={caKeyReady}
            isSigning={isSigning}
            hsmReady={hsm.isReady}
            caAlgo={caAlgo}
            onCaAlgoChange={setCaAlgo}
            onAddCert={addCertToLog}
            onLoadSamples={loadSamples}
            onGenerateCAKey={handleGenerateCAKey}
          />
        )}
        {activePanel === 'submission' &&
          logLevels &&
          currentBatch?.signatureStatus === 'signed' &&
          currentBatch.treeSize === issuedCerts.length &&
          hsm.isReady &&
          caKeyReady && (
            <div className="mt-4">
              <SignedMembershipCheck
                key={`${currentBatch.root}-${currentBatch.timestamp}`}
                certs={issuedCerts}
                levels={logLevels}
                findSignedSubtree={findSignedSubtree}
              />
            </div>
          )}
        {activePanel === 'consistency' && (
          <ConsistencyPanel
            logCerts={issuedCerts}
            logLevels={logLevels}
            snapshot={snapshot}
            onFreezeSnapshot={handleFreezeSnapshot}
          />
        )}
        {activePanel === 'audit' && (
          <AuditPanel
            logCerts={issuedCerts}
            signedBatch={currentBatch}
            hsmReady={hsm.isReady}
            hSession={hsm.hSessionRef.current}
            pubHandle={caKeyHandles?.pubHandle ?? null}
            onVerifyBatch={handleVerifyBatch}
          />
        )}
      </div>

      {/* PKCS#11 call log — always visible once HSM is initialized */}
      {hsm.isReady && (
        <div className="space-y-4 mt-6">
          <Pkcs11LogPanel log={hsm.log} onClear={hsm.clearLog} />
          <HsmKeyInspector
            keys={hsm.keys}
            moduleRef={hsm.moduleRef}
            hSessionRef={hsm.hSessionRef}
            onRemoveKey={(key: HsmKey) => hsm.removeKey(key.handle)}
          />
        </div>
      )}
    </div>
  )
}
