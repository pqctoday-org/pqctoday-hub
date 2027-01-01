// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { shownRegion } from './algorithmFilterOptions'
import { pairingNote, tierChip } from './algorithmChips'
import { loadPQCAlgorithmsData } from '@/data/pqcAlgorithmsData'
import { algorithmsData } from '@/data/algorithmsData'

describe('tierChip on regional rows', () => {
  it('never calls a KpqC winner final, in the catalogue or the transition guide', async () => {
    const catalogue = (await loadPQCAlgorithmsData()).filter((a) => shownRegion(a.region) === 'KR')
    const paths = algorithmsData.filter(
      (t) => t.statusTier === 'regional' && shownRegion(t.region) === 'KR'
    )
    expect(catalogue.length).toBeGreaterThan(0)
    expect(paths.length).toBeGreaterThan(0)
    for (const r of [...catalogue, ...paths]) {
      expect(tierChip(r.statusTier, r.region).word).toBe('Winner; standard pending')
    }
  })

  it('calls a recommendation-list row guidance, not final', () => {
    const rows = algorithmsData.filter(
      (t) => t.statusTier === 'regional' && !['KR', 'CN'].includes(shownRegion(t.region))
    )
    expect(rows.length).toBeGreaterThan(0)
    for (const r of rows) expect(tierChip(r.statusTier, r.region).word).toBe('Listed in guidance')
  })

  it('keeps SM2, a published Chinese standard, and FIPS rows final', () => {
    expect(tierChip('regional', 'CN').word).toBe('Final')
    // A Chinese competition entry shown under the same region is not a published standard.
    expect(tierChip('regional', 'CACR').word).toBe('Listed in guidance')
    expect(tierChip('final', 'Global').word).toBe('Final')
  })
})

describe('pairingNote', () => {
  it('marks every Korean pairing as indicative and no other region', () => {
    for (const t of algorithmsData) {
      const korean = shownRegion(t.region) === 'KR'
      expect(pairingNote(t.region) !== null, `${t.classical} -> ${t.pqc}`).toBe(korean)
    }
  })
})
