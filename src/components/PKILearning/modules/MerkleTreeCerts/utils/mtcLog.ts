// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Issuance-log mechanics from draft-ietf-plants-merkle-tree-certs-09, used by
 * the workshop's Issuance Log Simulator (Step 5):
 *
 *   - §5.3.1  the CosignedSubtree structure every CA and cosigner signature covers
 *   - §4.1    which [start, end) intervals are valid subtrees
 *   - §4.5.1  the two subtrees that cover the entries added since a checkpoint
 *   - §6.2    serialNumber = (log_number << 48) | index
 *
 * The encodings follow the draft byte for byte, so a learner inspecting the
 * signed bytes sees the real structure. The identifiers use the documentation
 * Private Enterprise Number 32473 (RFC 5612); they are examples, not real IDs.
 */

/**
 * Example issuance-log ID (§5.2): the CA ID, the constant 0, then the log
 * number, so log 1 of the example CA 32473.1 is 32473.1.0.1.
 */
export const EXAMPLE_LOG_ID = '32473.1.0.1'
/** Example CA cosigner ID (§5.4): a CA cosigner's ID is the CA ID itself. */
export const EXAMPLE_CA_COSIGNER_ID = '32473.1'
/** Example external cosigner ID, a mirror or witness run by another party. */
export const EXAMPLE_EXTERNAL_COSIGNER_ID = '32473.2'
/** The current issuance log number (§5.2). A CA starts at log 1. */
export const EXAMPLE_LOG_NUMBER = 1

const LABEL = new TextEncoder().encode('subtree/v1\n\0')

/**
 * §5.3.1: cosigner_name and log_origin are "oid/1.3.6.1.4.1." followed by the
 * trust anchor ID's ASCII form.
 */
export function trustAnchorIdToName(id: string): string {
  if (!/^\d+(\.\d+)*$/.test(id)) throw new Error(`Invalid trust anchor ID ${id}`)
  return `oid/1.3.6.1.4.1.${id}`
}

function uint64(value: number): Uint8Array {
  if (!Number.isSafeInteger(value) || value < 0) throw new Error('uint64 out of range')
  const out = new Uint8Array(8)
  new DataView(out.buffer).setBigUint64(0, BigInt(value))
  return out
}

function opaque8(bytes: Uint8Array): Uint8Array {
  if (bytes.length < 1 || bytes.length > 255) throw new Error('opaque<1..2^8-1> length')
  const out = new Uint8Array(1 + bytes.length)
  out[0] = bytes.length
  out.set(bytes, 1)
  return out
}

function hexToBytes(hex: string): Uint8Array {
  if (!/^[0-9a-f]{64}$/.test(hex)) throw new Error('Expected a 32-byte SHA-256 hash')
  return Uint8Array.from(hex.match(/.{2}/g)!.map((b) => parseInt(b, 16)))
}

export interface CosignedSubtreeFields {
  /** Trust anchor ID of the signer (the CA, or an external cosigner). */
  cosignerId: string
  /** Seconds since the Epoch, or 0. Non-zero only for a checkpoint: start 0, end = tree size. */
  timestamp: number
  /** Trust anchor ID of the issuance log. */
  logId: string
  start: number
  end: number
  /** The subtree's hash, MTH(D[start:end]), as lowercase hex. */
  subtreeHash: string
}

/**
 * Encode a CosignedSubtree (§5.3.1, TLS presentation language):
 *
 *   uint8 label[12] = "subtree/v1\n\0";
 *   opaque cosigner_name<1..2^8-1>;
 *   uint64 timestamp;
 *   opaque log_origin<1..2^8-1>;
 *   uint64 start;
 *   uint64 end;
 *   HashValue subtree_hash;
 */
export function encodeCosignedSubtree(f: CosignedSubtreeFields): Uint8Array {
  if (!isValidSubtree(f.start, f.end)) throw new Error(`[${f.start}, ${f.end}) is not a subtree`)
  if (f.timestamp !== 0 && f.start !== 0)
    throw new Error('A timestamped signature must cover the whole log (start 0)')
  const enc = new TextEncoder()
  const parts = [
    LABEL,
    opaque8(enc.encode(trustAnchorIdToName(f.cosignerId))),
    uint64(f.timestamp),
    opaque8(enc.encode(trustAnchorIdToName(f.logId))),
    uint64(f.start),
    uint64(f.end),
    hexToBytes(f.subtreeHash),
  ]
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0))
  let offset = 0
  for (const p of parts) {
    out.set(p, offset)
    offset += p.length
  }
  return out
}

function bitCeil(n: number): number {
  let p = 1
  while (p < n) p *= 2
  return p
}

/** §4.1: 0 <= start <= end, and start is a multiple of BIT_CEIL(end - start). */
export function isValidSubtree(start: number, end: number): boolean {
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end)) return false
  if (start < 0 || start > end) return false
  return start % bitCeil(end - start) === 0
}

/**
 * §4.5.1 find_subtrees: two valid subtrees, left then right, that together
 * cover [start, end). Right never extends past end; left may start earlier.
 * A one-entry interval returns [start, end) and the empty [end, end).
 */
export function findSubtrees(start: number, end: number): [[number, number], [number, number]] {
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || start > end)
    throw new Error('Expected 0 <= start <= end')
  if (end - start <= 1)
    return [
      [start, end],
      [end, end],
    ]
  const last = end - 1
  // Bit operations on BigInt keep this exact beyond 2^31.
  const s = BigInt(start)
  const l = BigInt(last)
  const split = (s ^ l).toString(2).length - 1
  const mask = (1n << BigInt(split)) - 1n
  const mid = Number(l & ~mask)
  const leftSplit = (~s & mask).toString(2).replace(/^0+/, '').length
  const leftStart = Number(s & ~((1n << BigInt(leftSplit)) - 1n))
  return [
    [leftStart, mid],
    [mid, end],
  ]
}

/** §6.2: serialNumber = (log_number << 48) | index, shown as uppercase hex. */
export function mtcSerialNumber(index: number, logNumber = EXAMPLE_LOG_NUMBER): string {
  if (!Number.isSafeInteger(index) || index < 0 || index >= 2 ** 48)
    throw new Error('Log index out of range')
  // §5.2: log numbers run from 1 to at most 65535.
  if (!Number.isSafeInteger(logNumber) || logNumber < 1 || logNumber > 65535)
    throw new Error('Log number out of range')
  return ((BigInt(logNumber) << 48n) | BigInt(index)).toString(16).toUpperCase()
}
