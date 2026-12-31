// SPDX-License-Identifier: AGPL-3.0-only
// What a story says its source says, held to the wording of that source.
import { describe, expect, it } from 'vitest'
import { storyById } from './cityStories'

const step = (id: string, phase: string) =>
  storyById(id)?.steps.find((s) => s.phase === phase)?.text ?? ''

describe('what a story says its source says', () => {
  it('names all the post-quantum signatures ETSI lists for time stamps, and no other', () => {
    // ETSI TS 119 312, clause A.9, Table A.8: a service that issues time stamps "should support
    // SLH-DSA, XMSS or LMS (PQC)". The same in V2.1.1 (June 2026) and V2.2.1 (December 2026).
    const fix = step('backdated_timestamp', 'fix')
    for (const name of ['SLH-DSA', 'XMSS', 'LMS']) expect(fix).toContain(name)
    expect(fix).not.toMatch(/ML-DSA|two of them/)
  })
})
