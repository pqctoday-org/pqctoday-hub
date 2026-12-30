// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { pairingNote, tierChip } from './algorithmChips'
import { loadPQCAlgorithmsData } from '@/data/pqcAlgorithmsData'
import { algorithmsData } from '@/data/algorithmsData'

describe('tierChip on regional rows', () => {
  it('never calls a KpqC winner final, in the catalogue or the transition guide', async () => {
    const catalogue = (await loadPQCAlgorithmsData()).filter((a) => a.region === 'KpqC')
    const paths = algorithmsData.filter(
      (t) => t.statusTier === 'regional' && ['KpqC', 'KR'].includes(t.region)
    )
    expect(catalogue.length).toBe(12)
    expect(paths.length).toBe(16)
    for (const r of [...catalogue, ...paths]) {
      expect(tierChip(r.statusTier, r.region).word).toBe('Winner; standard pending')
    }
  })

  it('calls a recommendation-list row guidance, not final', () => {
    const rows = algorithmsData.filter(
      (t) => t.statusTier === 'regional' && !['KpqC', 'KR', 'CN'].includes(t.region)
    )
    expect(rows.length).toBeGreaterThan(0)
    for (const r of rows) expect(tierChip(r.statusTier, r.region).word).toBe('Listed in guidance')
  })

  it('keeps SM2, a published Chinese standard, and FIPS rows final', () => {
    expect(tierChip('regional', 'CN').word).toBe('Final')
    expect(tierChip('final', 'Global').word).toBe('Final')
  })
})

describe('pairingNote', () => {
  it('marks every Korean pairing as indicative and no other region', () => {
    for (const t of algorithmsData) {
      const korean = ['KpqC', 'KR'].includes(t.region)
      expect(pairingNote(t.region) !== null, `${t.classical} -> ${t.pqc}`).toBe(korean)
    }
  })
})
