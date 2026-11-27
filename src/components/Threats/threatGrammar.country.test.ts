// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { threatsData } from '@/data/threatsData'
import { buildThreatViewerRecord } from './threatGrammar'

describe('threat record viewer: country (UX grammar D9)', () => {
  const base = threatsData[0]

  it('shows the country the record names', () => {
    const rec = buildThreatViewerRecord({ ...base, country: 'Japan' }, null)
    expect(rec.facts).toContainEqual({ key: 'country', value: 'Japan' })
  })

  it('reads Not mapped for a record with none, once any threat has a country; before that, says nothing', () => {
    const rec = buildThreatViewerRecord({ ...base, country: undefined }, null)
    const live = threatsData.some((t) => t.country)
    const fact = rec.facts?.find((f) => f.key === 'country')
    expect(fact).toEqual(live ? { key: 'country', value: 'Not mapped' } : undefined)
  })
})
