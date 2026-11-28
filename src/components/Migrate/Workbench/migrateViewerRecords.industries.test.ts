// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { softwareData } from '@/data/migrateData'
import { productViewerRecord } from './migrateViewerRecords'

describe('product record viewer: industries (UX grammar D9)', () => {
  const base = softwareData[0]

  it('shows the industries the record names, as one list', () => {
    const rec = productViewerRecord({ ...base, industries: ['Insurance', 'Finance & Banking'] })
    expect(rec.facts).toContainEqual({ key: 'industries', value: 'Insurance; Finance & Banking' })
  })

  it('reads Not mapped for a record with none, once any product has industries; before that, says nothing', () => {
    const rec = productViewerRecord({ ...base, industries: undefined })
    const live = softwareData.some((p) => p.industries?.length)
    const fact = rec.facts?.find((f) => f.key === 'industries')
    expect(fact).toEqual(live ? { key: 'industries', value: 'Not mapped' } : undefined)
  })
})
