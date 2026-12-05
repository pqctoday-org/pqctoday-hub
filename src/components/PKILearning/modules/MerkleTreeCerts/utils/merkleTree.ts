// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Merkle tree utilities for the MTC workshop module.
 *
 * Uses Web Crypto API (SHA-256) for hashing — no external dependencies.
 */

import { subjectKeyDigest } from './subjectKeys'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface MerkleNode {
  /** Hex-encoded SHA-256 hash */
  hash: string
  /** Human-readable label, e.g. "H(0,1)" or "Leaf 3" */
  label: string
  /** Tree level: 0 = leaves, increases toward root */
  level: number
  /** Position within this level (left-to-right) */
  index: number
  left?: MerkleNode
  right?: MerkleNode
  isLeaf: boolean
  /**
   * True when this node is the last node of an odd-sized level, carried up
   * unchanged because it has no right sibling. RFC 9162 §2.1.1 (and the MTC
   * draft's Appendix B) skips the hash at that point: the carried node has
   * the same value as its single child.
   */
  carried?: boolean
}

export interface CertLeaf {
  id: number
  subject: string
  issuer: string
  algorithm: string
  publicKeySize: number
  notBefore: string
  notAfter: string
  serialNumber?: string
  /** Full canonical public DER SPKI, base64; no private material. */
  publicKeySpki?: string
  publicKeyDigest?: string
}

export interface ProofSibling {
  hash: string
  position: 'left' | 'right'
  /** Level of the sibling node in the tree (0 = leaves). */
  level: number
  /** Index of the sibling node within its level. */
  index: number
}

export interface InclusionProof {
  leafHash: string
  leafIndex: number
  /** Number of leaves in the tree the proof is for. The path shape depends on it. */
  treeSize: number
  siblings: ProofSibling[]
  /**
   * The node on the leaf-to-root path at every level, root included. A node
   * marked `carried` has no sibling at the level below and was carried up
   * unchanged, so the proof has no hash for that level.
   */
  path: { level: number; index: number; carried: boolean }[]
  root: string
  proofSizeBytes: number
}

// ---------------------------------------------------------------------------
// Hashing
// ---------------------------------------------------------------------------

/** SHA-256 of an ArrayBuffer, returned as lowercase hex. */
async function sha256Bytes(buf: ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', buf)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

/**
 * Leaf node hash: SHA-256(0x00 || data).
 *
 * The 0x00 domain-separation prefix (per RFC 9162 / draft-ietf-plants-merkle-tree-certs)
 * prevents a leaf hash from ever colliding with an internal node hash.
 */
export async function sha256Hex(data: string): Promise<string> {
  const encoded = new TextEncoder().encode(data)
  const buf = new ArrayBuffer(1 + encoded.length)
  const view = new Uint8Array(buf)
  view[0] = 0x00
  view.set(encoded, 1)
  return sha256Bytes(buf)
}

/**
 * Internal node hash: SHA-256(0x01 || left_hash_bytes || right_hash_bytes).
 *
 * The 0x01 domain-separation prefix (per RFC 9162 / draft-ietf-plants-merkle-tree-certs)
 * prevents an internal node hash from ever being confused with a leaf hash.
 */
export async function hashPair(left: string, right: string): Promise<string> {
  const leftBytes = left.match(/.{2}/g)!.map((b) => parseInt(b, 16))
  const rightBytes = right.match(/.{2}/g)!.map((b) => parseInt(b, 16))
  const buf = new ArrayBuffer(1 + leftBytes.length + rightBytes.length)
  const view = new Uint8Array(buf)
  view[0] = 0x01
  view.set(leftBytes, 1)
  view.set(rightBytes, 1 + leftBytes.length)
  return sha256Bytes(buf)
}

// ---------------------------------------------------------------------------
// Tree construction
// ---------------------------------------------------------------------------

/** Serialize a CertLeaf into a deterministic string for hashing. */
export function serializeCert(cert: CertLeaf): string {
  if (
    !Number.isSafeInteger(cert.id) ||
    cert.id < 0 ||
    ![cert.subject, cert.issuer, cert.algorithm, cert.notBefore, cert.notAfter].every(
      (v) => typeof v === 'string'
    ) ||
    (cert.serialNumber !== undefined && typeof cert.serialNumber !== 'string') ||
    !/^[0-9a-f]{64}$/.test(cert.publicKeyDigest ?? '')
  )
    throw new Error('Incomplete version1 public leaf; rebuild the sample')
  return JSON.stringify([
    'pqc-today-mtc-leaf-v1',
    cert.id,
    cert.subject,
    cert.issuer,
    cert.algorithm,
    cert.publicKeySize,
    cert.notBefore,
    cert.notAfter,
    cert.serialNumber ?? null,
    cert.publicKeyDigest,
  ])
}

/** Always recompute the digest of the actual public SPKI before hashing the leaf. */
export async function hashCertLeaf(input: CertLeaf): Promise<string> {
  const cert = { ...input }
  if ((await subjectKeyDigest(cert)) !== cert.publicKeyDigest)
    throw new Error('Subject-key digest mismatch')
  return sha256Hex(serializeCert(cert))
}

export interface SubjectProofEnvelope {
  format: 'pqc-today-mtc-proof'
  /** 2 since proofs carry the tree size (RFC 9162 trees without padding). */
  version: 2
  leaf: CertLeaf
  proof: InclusionProof
}
export function exportSubjectProof(leaf: CertLeaf, proof: InclusionProof): SubjectProofEnvelope {
  return {
    format: 'pqc-today-mtc-proof',
    version: 2,
    leaf: {
      id: leaf.id,
      subject: leaf.subject,
      issuer: leaf.issuer,
      algorithm: leaf.algorithm,
      publicKeySize: leaf.publicKeySize,
      notBefore: leaf.notBefore,
      notAfter: leaf.notAfter,
      serialNumber: leaf.serialNumber,
      publicKeySpki: leaf.publicKeySpki,
      publicKeyDigest: leaf.publicKeyDigest,
    },
    proof: structuredClone(proof),
  }
}
export async function verifySubjectProof(
  input: unknown,
  original?: InclusionProof
): Promise<{ valid: boolean; steps: VerificationStep[] }> {
  const e = structuredClone(input) as SubjectProofEnvelope
  if (!e || e.format !== 'pqc-today-mtc-proof' || e.version !== 2 || !e.leaf || !e.proof)
    throw new Error('Unsupported or old proof envelope; rebuild the tree and copy a new proof')
  const p = e.proof,
    isHash = (v: unknown) => typeof v === 'string' && /^[0-9a-f]{64}$/.test(v)
  if (
    !isHash(p.leafHash) ||
    !isHash(p.root) ||
    !Number.isSafeInteger(p.leafIndex) ||
    !Number.isSafeInteger(p.treeSize) ||
    p.leafIndex < 0 ||
    p.leafIndex >= p.treeSize ||
    !Array.isArray(p.siblings) ||
    p.siblings.length > 48 ||
    p.proofSizeBytes !== p.siblings.length * 32
  )
    throw new Error('Malformed proof path')
  // The leaf index and tree size fix how many siblings there are and which
  // side each one sits on (RFC 9162 §2.1.3.2).
  const expected = expectedSiblingPositions(p.leafIndex, p.treeSize)
  if (
    !expected ||
    expected.length !== p.siblings.length ||
    p.siblings.some((s, i) => !s || !isHash(s.hash) || s.position !== expected[i])
  )
    throw new Error('Malformed proof sibling or direction')
  const leafHash = await hashCertLeaf(e.leaf)
  if (leafHash !== p.leafHash) return { valid: false, steps: [] }
  return verifyInclusionProof({ ...p, leafHash }, original)
}

/**
 * Build the Merkle tree of RFC 9162 §2.1.1, the tree the MTC draft uses for its
 * issuance logs (draft-ietf-plants-merkle-tree-certs §4.1, Appendix B).
 *
 * There is no padding. Leaves are paired level by level; when a level has an
 * odd number of nodes, the last one has no right sibling and is carried up
 * unchanged (`carried: true`), which is exactly the skipped hash of the
 * draft's Appendix B. The root equals MTH(D[n]) — the recursive split at
 * k = largest power of two smaller than n — for every n, so proofs from this
 * tree are the ones a real log would serve, and their length depends on the
 * leaf: in a 5-leaf tree, leaves 0–3 need 3 siblings and leaf 4 needs 1.
 *
 * Returns the root node (with full tree linked via left/right) and a flat
 * array of all levels (levels[0] = leaves, levels[last] = [root]).
 */
export async function buildMerkleTree(
  certs: CertLeaf[]
): Promise<{ root: MerkleNode; levels: MerkleNode[][] }> {
  if (certs.length === 0) {
    throw new Error('Cannot build tree with zero leaves')
  }

  const leaves: MerkleNode[] = await Promise.all(
    certs.map(async (cert, i) => ({
      hash: await hashCertLeaf(cert),
      label: `Cert ${i + 1}`,
      level: 0,
      index: i,
      isLeaf: true,
    }))
  )
  return { ...(await buildLevelsFromLeaves(leaves)) }
}

/** Build the RFC 9162 levels above an already-hashed leaf level. */
export async function buildLevelsFromLeaves(
  leaves: MerkleNode[]
): Promise<{ root: MerkleNode; levels: MerkleNode[][] }> {
  const levels: MerkleNode[][] = [leaves]
  let currentLevel = leaves
  let levelNum = 1
  while (currentLevel.length > 1) {
    const nextLevel: MerkleNode[] = []
    for (let i = 0; i < currentLevel.length; i += 2) {
      const left = currentLevel[i]
      const right = currentLevel[i + 1]
      if (!right) {
        // Odd node out: carried up unchanged, no hash computed (RFC 9162 §2.1.1).
        nextLevel.push({
          hash: left.hash,
          label: left.label,
          level: levelNum,
          index: i / 2,
          left,
          isLeaf: false,
          carried: true,
        })
        continue
      }
      nextLevel.push({
        hash: await hashPair(left.hash, right.hash),
        label: `H(${left.index},${right.index})`,
        level: levelNum,
        index: i / 2,
        left,
        right,
        isLeaf: false,
      })
    }
    levels.push(nextLevel)
    currentLevel = nextLevel
    levelNum++
  }
  return { root: currentLevel[0], levels }
}

/**
 * The side of each sibling in an RFC 9162 inclusion proof, derived from the
 * leaf index and tree size alone (the shape of §2.1.3.2's verifier). Returns
 * null when the index is out of range.
 */
export function expectedSiblingPositions(
  leafIndex: number,
  treeSize: number
): ('left' | 'right')[] | null {
  if (!Number.isSafeInteger(leafIndex) || !Number.isSafeInteger(treeSize)) return null
  if (leafIndex < 0 || leafIndex >= treeSize) return null
  const positions: ('left' | 'right')[] = []
  let idx = leafIndex
  let size = treeSize
  while (size > 1) {
    if (idx % 2 === 1) positions.push('left')
    else if (idx + 1 < size) positions.push('right')
    // else: last node of an odd level, carried up with no sibling
    idx = Math.floor(idx / 2)
    size = Math.ceil(size / 2)
  }
  return positions
}

// ---------------------------------------------------------------------------
// Inclusion proof
// ---------------------------------------------------------------------------

/**
 * Generate the RFC 9162 inclusion proof (audit path) for a leaf.
 *
 * Siblings are listed from the leaf upwards. A level where the path node has
 * no sibling (it is carried up) contributes no hash, so the proof can be
 * shorter than the tree height.
 */
export function getInclusionProof(levels: MerkleNode[][], leafIndex: number): InclusionProof {
  if (leafIndex < 0 || leafIndex >= levels[0].length) {
    throw new Error(`Leaf index ${leafIndex} out of range`)
  }

  const siblings: ProofSibling[] = []
  const path: InclusionProof['path'] = [{ level: 0, index: leafIndex, carried: false }]
  let idx = leafIndex

  for (let lvl = 0; lvl < levels.length - 1; lvl++) {
    const isLeftChild = idx % 2 === 0
    const siblingIdx = isLeftChild ? idx + 1 : idx - 1
    const sibling = levels[lvl][siblingIdx]
    if (sibling) {
      siblings.push({
        hash: sibling.hash,
        position: isLeftChild ? 'right' : 'left',
        level: lvl,
        index: siblingIdx,
      })
    }
    idx = Math.floor(idx / 2)
    path.push({ level: lvl + 1, index: idx, carried: !sibling })
  }

  const root = levels[levels.length - 1][0]
  // Each sibling hash is 32 bytes with SHA-256 (draft §6.5 counts proofs the same way).
  const proofSizeBytes = siblings.length * 32

  return {
    leafHash: levels[0][leafIndex].hash,
    leafIndex,
    treeSize: levels[0].length,
    siblings,
    path,
    root: root.hash,
    proofSizeBytes,
  }
}

// ---------------------------------------------------------------------------
// Verification
// ---------------------------------------------------------------------------

export interface VerificationStep {
  stepNumber: number
  inputLeft: string
  inputRight: string
  output: string
  label: string
  /** True when this is the first step whose output diverges from the clean path */
  isDivergencePoint?: boolean
  /** The expected (clean) output at this step, present only when isDivergencePoint is true */
  expectedOutput?: string
}

/**
 * Verify an inclusion proof and return the intermediate computation steps.
 *
 * When `originalProof` is supplied (for tampered-proof comparison), each step
 * is compared against the clean path so the first divergence point can be
 * annotated with `isDivergencePoint` and `expectedOutput`.
 *
 * Returns { valid, steps } where steps shows each hash combination.
 */
export async function verifyInclusionProof(
  proof: InclusionProof,
  originalProof?: InclusionProof
): Promise<{ valid: boolean; steps: VerificationStep[] }> {
  const steps: VerificationStep[] = []
  let currentHash = proof.leafHash

  // Pre-compute expected (clean) intermediate hashes when an original is provided
  const expectedHashes: string[] = []
  if (originalProof) {
    let cleanHash = originalProof.leafHash
    for (const sibling of originalProof.siblings) {
      const left = sibling.position === 'left' ? sibling.hash : cleanHash
      const right = sibling.position === 'left' ? cleanHash : sibling.hash
      cleanHash = await hashPair(left, right)
      expectedHashes.push(cleanHash)
    }
  }

  let divergenceFound = false

  for (let i = 0; i < proof.siblings.length; i++) {
    const sibling = proof.siblings[i]
    const left = sibling.position === 'left' ? sibling.hash : currentHash
    const right = sibling.position === 'left' ? currentHash : sibling.hash
    const output = await hashPair(left, right)

    const step: VerificationStep = {
      stepNumber: i + 1,
      inputLeft: left,
      inputRight: right,
      output,
      // The level the computed node sits on. With a carried node below it,
      // that can be higher than the step number.
      label: `Level ${(sibling.level ?? i) + 1}`,
    }

    if (
      originalProof &&
      !divergenceFound &&
      expectedHashes[i] !== undefined &&
      output !== expectedHashes[i]
    ) {
      step.isDivergencePoint = true
      step.expectedOutput = expectedHashes[i]
      divergenceFound = true
    }

    steps.push(step)
    currentHash = output
  }

  // The sides must also match the shape the tree size implies (RFC 9162
  // §2.1.3.2); otherwise a proof for one leaf could be replayed for another.
  const expected = expectedSiblingPositions(proof.leafIndex, proof.treeSize)
  const shapeOk =
    !!expected &&
    expected.length === proof.siblings.length &&
    proof.siblings.every((s, i) => s.position === expected[i])
  return { valid: shapeOk && currentHash === proof.root, steps }
}

// ---------------------------------------------------------------------------
// Consistency proof
// ---------------------------------------------------------------------------

export interface ConsistencyNode {
  hash: string
  /** Level in the larger tree (0 = leaves) */
  level: number
  /** Index within this level */
  index: number
  /** True if this node is present in both trees (old subtree); false = new addition */
  isOld: boolean
  label: string
}

export interface ConsistencyProof {
  oldSize: number
  newSize: number
  oldRoot: string
  newRoot: string
  /** Nodes in newTree needed to recompute both roots, annotated old vs new */
  nodes: ConsistencyNode[]
}

/**
 * Compute a consistency proof showing that `levels1` (smaller tree) is a
 * prefix of `levels2` (larger tree).
 *
 * The proof returns the minimal set of nodes from levels2 needed to verify
 * that levels1's root is embedded in levels2's tree.  This is a simplified
 * visual proof: for a complete binary tree where oldSize is a power-of-two
 * subtree of newSize, the old root is simply the left subtree of newTree at
 * the appropriate level.
 */
export function getConsistencyProof(
  levels1: MerkleNode[][],
  levels2: MerkleNode[][]
): ConsistencyProof {
  const oldSize = levels1[0].length
  const newSize = levels2[0].length
  const oldRoot = levels1[levels1.length - 1][0].hash
  const newRoot = levels2[levels2.length - 1][0].hash

  const nodes: ConsistencyNode[] = []

  // Walk the new tree and annotate which nodes correspond to the old tree.
  // For each level, nodes with index < (oldSize >> (newLevel - oldLevel + 1... approximation))
  // are part of the old subtree.  We use the simple heuristic: if the node's
  // hash appears in levels1 at any level, it is an "old" node.
  const oldHashes = new Set<string>()
  for (const level of levels1) {
    for (const node of level) {
      oldHashes.add(node.hash)
    }
  }

  for (let lvl = 0; lvl < levels2.length; lvl++) {
    for (const node of levels2[lvl]) {
      const isOld = oldHashes.has(node.hash)
      nodes.push({
        hash: node.hash,
        level: lvl,
        index: node.index,
        isOld,
        label: node.label,
      })
    }
  }

  return { oldSize, newSize, oldRoot, newRoot, nodes }
}

// ---------------------------------------------------------------------------
// RFC 9162 §2.1.4.1 compressed consistency proof
// ---------------------------------------------------------------------------

export interface Rfc9162ConsistencyProof {
  oldSize: number
  newSize: number
  oldRoot: string
  newRoot: string
  /**
   * Minimal sibling-hash list per RFC 9162 §2.1.4.1 SubProof(m, n, b).
   * Each entry is a 32-byte hash (hex-encoded) from the new tree that an
   * auditor needs — together with the old root — to recompute the new root.
   */
  proof: string[]
  /** True when the computed new root from this proof matches the actual new root */
  valid: boolean
}

/**
 * Collect leaf hashes (SHA-256 leaf-node hashes) from a fully-built levels[].
 * levels[0] is the leaf level.
 */
function leavesFromLevels(levels: MerkleNode[][]): string[] {
  return levels[0].map((n) => n.hash)
}

/**
 * Compute MTH(leaves) recursively per RFC 9162 §2.1.1:
 *   MTH({}) = SHA-256()           — empty tree
 *   MTH({d[0]}) = d[0]            — single leaf (already hashed)
 *   MTH(D[n]) = SHA-256(0x01 || MTH(D[0..k-1]) || MTH(D[k..n-1]))
 *               where k = largest power-of-two < n
 */
/** MTH(D[n]) over leaf hashes (RFC 9162 §2.1.1); a subtree hash is MTH(D[start:end]). */
export async function merkleTreeHash(leaves: string[]): Promise<string> {
  return mth(leaves)
}

async function mth(leaves: string[]): Promise<string> {
  if (leaves.length === 0) return sha256Bytes(new ArrayBuffer(0))
  if (leaves.length === 1) return leaves[0]
  // k = largest power-of-two strictly less than n
  let k = 1
  while (k < leaves.length) k <<= 1
  k >>= 1
  const leftRoot = await mth(leaves.slice(0, k))
  const rightRoot = await mth(leaves.slice(k))
  return hashPair(leftRoot, rightRoot)
}

/**
 * RFC 9162 §2.1.4.1 SubProof(m, D[n], b):
 *   The minimal list of node hashes that, together with the old root (when b=true)
 *   or the current running hash (when b=false), allow reconstructing the new root.
 *
 * @param m    - size of the old tree (number of leaves)
 * @param leaves - all leaf hashes in the new tree
 * @param b    - true when the old root is implicit (the caller already knows it)
 * @returns    - array of hex-encoded 32-byte proof hashes
 */
async function subProof(m: number, leaves: string[], b: boolean): Promise<string[]> {
  const n = leaves.length
  if (m === n) {
    if (b) return [] // old root == new root — nothing to prove
    return [await mth(leaves)] // include this subtree's root as a proof element
  }
  // k = largest power-of-two strictly less than n
  let k = 1
  while (k < n) k <<= 1
  k >>= 1

  if (m <= k) {
    // Old tree is entirely within the left subtree
    const leftProof = await subProof(m, leaves.slice(0, k), b)
    const rightRoot = await mth(leaves.slice(k))
    return [...leftProof, rightRoot]
  } else {
    // Old tree spans both subtrees
    const leftRoot = await mth(leaves.slice(0, k))
    const rightProof = await subProof(m - k, leaves.slice(k), false)
    return [...rightProof, leftRoot]
  }
}

/**
 * Compute the RFC 9162 §2.1.4.1 consistency proof between two trees.
 *
 * Returns the minimal set of hashes (typically O(log n)) an auditor needs
 * to verify that levels1 (old tree) is a prefix of levels2 (new tree).
 */
export async function getConsistencyProofRFC9162(
  levels1: MerkleNode[][],
  levels2: MerkleNode[][]
): Promise<Rfc9162ConsistencyProof> {
  const oldLeaves = leavesFromLevels(levels1)
  const newLeaves = leavesFromLevels(levels2)
  const oldRoot = levels1[levels1.length - 1][0].hash
  const newRoot = levels2[levels2.length - 1][0].hash

  if (!oldLeaves.length || oldLeaves.length > newLeaves.length) {
    throw new Error('Consistency requires nonempty trees in nondecreasing size order')
  }
  const proof = await subProof(oldLeaves.length, newLeaves, true)

  // Reconstruct both advertised roots from the transmitted proof. A matching
  // old subtree alone does not authenticate the advertised new root.
  const valid = await verifyConsistencyProofRFC9162({
    oldSize: oldLeaves.length,
    newSize: newLeaves.length,
    oldRoot,
    newRoot,
    proof,
  })

  return {
    oldSize: oldLeaves.length,
    newSize: newLeaves.length,
    oldRoot,
    newRoot,
    proof,
    valid,
  }
}

/** Verify RFC 9162 §2.1.4.2 against caller-supplied tree heads.
 * Tree-head signature/trust checking is separate. Equal sizes require equal
 * roots and an empty path. Empty-old-tree policy is outside this demo.
 */
export async function verifyConsistencyProofRFC9162(
  input: Omit<Rfc9162ConsistencyProof, 'valid'>
): Promise<boolean> {
  const { oldSize, newSize, oldRoot, newRoot, proof } = input
  const isHash = (value: string) => /^[0-9a-f]{64}$/.test(value)
  if (
    !Number.isSafeInteger(oldSize) ||
    !Number.isSafeInteger(newSize) ||
    oldSize < 1 ||
    oldSize > newSize ||
    !isHash(oldRoot) ||
    !isHash(newRoot) ||
    !proof.every(isHash)
  )
    return false
  if (oldSize === newSize) return proof.length === 0 && oldRoot === newRoot
  if (!proof.length) return false
  // Arithmetic division avoids 32-bit truncation of valid tree sizes.
  let fn = oldSize - 1
  let sn = newSize - 1
  const path = [...proof]
  let power = 1
  while (power < oldSize) power *= 2
  if (power === oldSize) path.unshift(oldRoot)
  while (fn % 2 === 1) {
    fn = Math.floor(fn / 2)
    sn = Math.floor(sn / 2)
  }
  let fr = path[0]
  let sr = path[0]
  for (const hash of path.slice(1)) {
    if (sn === 0) return false
    if (fn % 2 === 1 || fn === sn) {
      fr = await hashPair(hash, fr)
      sr = await hashPair(hash, sr)
      while (fn !== 0 && fn % 2 === 0) {
        fn = Math.floor(fn / 2)
        sn = Math.floor(sn / 2)
      }
    } else {
      sr = await hashPair(sr, hash)
    }
    fn = Math.floor(fn / 2)
    sn = Math.floor(sn / 2)
  }
  return sn === 0 && fr === oldRoot && sr === newRoot
}

// ---------------------------------------------------------------------------
// Consistency proof verification steps
// ---------------------------------------------------------------------------

export interface ConsistencyStep {
  stepNumber: number
  /** Human-readable description, e.g. "Level 2 · node H(0,3)" */
  description: string
  /** The hash of this shared node */
  nodeHash: string
  /** True when this is the node whose hash equals T1's root */
  isOldRoot: boolean
}

/**
 * Walk the consistency proof and produce an ordered list of steps showing
 * how T1's root is located among the shared nodes of T2.
 *
 * Each step corresponds to one shared (old) node from the proof.
 * The step where nodeHash === oldRoot is marked with isOldRoot=true.
 */
export function verifyConsistencyProofSteps(proof: ConsistencyProof): ConsistencyStep[] {
  const steps: ConsistencyStep[] = []
  const sharedNodes = proof.nodes.filter((n) => n.isOld)

  for (let i = 0; i < sharedNodes.length; i++) {
    const n = sharedNodes[i]
    const isOldRoot = n.hash === proof.oldRoot
    steps.push({
      stepNumber: i + 1,
      description: `Level ${n.level} · ${n.label}`,
      nodeHash: n.hash,
      isOldRoot,
    })
  }

  return steps
}

/**
 * Create a tampered copy of a proof by flipping the last hex char of the
 * first sibling hash. Used for the "tamper" exercise.
 */
export function tamperProof(proof: InclusionProof): InclusionProof {
  const tampered = structuredClone(proof)
  if (tampered.siblings.length > 0) {
    const original = tampered.siblings[0].hash
    const lastChar = original[original.length - 1]
    const flipped = lastChar === '0' ? '1' : '0'
    tampered.siblings[0].hash = original.slice(0, -1) + flipped
  }
  return tampered
}
