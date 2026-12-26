// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import {
  EXAMPLE_LOG_ID,
  encodeCosignedSubtree,
  findSubtrees,
  isValidSubtree,
  mtcSerialNumber,
  trustAnchorIdToName,
} from './mtcLog'

const bitCeil = (n: number) => {
  let p = 1
  while (p < n) p *= 2
  return p
}

describe('draft-ietf-plants-merkle-tree-certs-09 issuance-log mechanics', () => {
  it('selects the two covering subtrees of the draft example (Figure 10)', () => {
    // §4.5.1: [5, 13) in a 13-element tree is covered by [4, 8) and [8, 13).
    expect(findSubtrees(5, 13)).toEqual([
      [4, 8],
      [8, 13],
    ])
    // §4.5: [7, 9) in a 9-element tree; one subtree would be the whole tree.
    expect(findSubtrees(7, 9)).toEqual([
      [7, 8],
      [8, 9],
    ])
    expect(findSubtrees(3, 4)).toEqual([
      [3, 4],
      [4, 4],
    ])
  })

  it('meets every §4.5.1 property for all intervals up to 64 entries', () => {
    for (let end = 0; end <= 64; end++)
      for (let start = 0; start <= end; start++) {
        const [[ls, le], [rs, re]] = findSubtrees(start, end)
        expect(isValidSubtree(ls, le)).toBe(true)
        expect(isValidSubtree(rs, re)).toBe(true)
        expect(ls <= start && start <= le && le === rs && rs <= end && re === end).toBe(true)
        expect(le - ls).toBeLessThanOrEqual(bitCeil(end - start))
        expect(re - rs).toBeLessThanOrEqual(bitCeil(end - start))
      }
  })

  it('accepts only aligned subtrees (§4.1)', () => {
    expect(isValidSubtree(0, 13)).toBe(true)
    expect(isValidSubtree(8, 13)).toBe(true)
    expect(isValidSubtree(4, 8)).toBe(true)
    expect(isValidSubtree(5, 13)).toBe(false)
    expect(isValidSubtree(2, 6)).toBe(false)
    expect(isValidSubtree(6, 5)).toBe(false)
  })

  it('encodes CosignedSubtree byte for byte (§5.3.1)', () => {
    const hash = 'ab'.repeat(32)
    const bytes = encodeCosignedSubtree({
      cosignerId: '32473.2',
      timestamp: 0,
      logId: EXAMPLE_LOG_ID,
      start: 8,
      end: 13,
      subtreeHash: hash,
    })
    const name = trustAnchorIdToName('32473.2')
    const origin = trustAnchorIdToName(EXAMPLE_LOG_ID)
    expect(origin).toBe('oid/1.3.6.1.4.1.32473.1.0.1')
    expect(name).toBe('oid/1.3.6.1.4.1.32473.2')
    expect(new TextDecoder().decode(bytes.slice(0, 12))).toBe('subtree/v1\n\0')
    let o = 12
    expect(bytes[o]).toBe(name.length)
    expect(new TextDecoder().decode(bytes.slice(o + 1, o + 1 + name.length))).toBe(name)
    o += 1 + name.length
    expect(Array.from(bytes.slice(o, o + 8))).toEqual([0, 0, 0, 0, 0, 0, 0, 0])
    o += 8
    expect(bytes[o]).toBe(origin.length)
    o += 1 + origin.length
    expect(Array.from(bytes.slice(o, o + 8))).toEqual([0, 0, 0, 0, 0, 0, 0, 8])
    expect(Array.from(bytes.slice(o + 8, o + 16))).toEqual([0, 0, 0, 0, 0, 0, 0, 13])
    expect(Array.from(bytes.slice(o + 16))).toEqual(new Array(32).fill(0xab))
    expect(bytes.length).toBe(o + 16 + 32)
  })

  it('refuses a timestamped signature that is not a whole-log checkpoint', () => {
    const base = { cosignerId: '32473.1', logId: EXAMPLE_LOG_ID, subtreeHash: '00'.repeat(32) }
    expect(() => encodeCosignedSubtree({ ...base, timestamp: 1, start: 8, end: 13 })).toThrow()
    expect(() => encodeCosignedSubtree({ ...base, timestamp: 0, start: 5, end: 13 })).toThrow()
    expect(() =>
      encodeCosignedSubtree({ ...base, timestamp: 1_765_000_000, start: 0, end: 13 })
    ).not.toThrow()
  })

  it('derives serial numbers as (log_number << 48) | index (§6.2)', () => {
    expect(() => mtcSerialNumber(0, 0)).toThrow()
    expect(() => mtcSerialNumber(0, 65536)).toThrow()
    expect(mtcSerialNumber(0)).toBe('1000000000000')
    expect(mtcSerialNumber(5)).toBe('1000000000005')
    expect(mtcSerialNumber(255, 2)).toBe('20000000000FF')
    expect(() => mtcSerialNumber(2 ** 48)).toThrow()
  })
})
