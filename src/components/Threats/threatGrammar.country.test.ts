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

  it('says nothing about a country the record does not name', () => {
    const rec = buildThreatViewerRecord({ ...base, country: undefined }, null)
    expect(rec.facts?.find((f) => f.key === 'country')).toBeUndefined()
    expect(JSON.stringify(rec.facts)).not.toContain('Not mapped')
  })
})
