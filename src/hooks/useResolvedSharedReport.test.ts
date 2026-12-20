// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { PERSONAS, type PersonaId } from '@/data/learningPersonas'
import { sampleReportView } from './useResolvedSharedReport'

describe('the sample report', () => {
  it.each([null, ...(Object.keys(PERSONAS) as PersonaId[])])(
    'never speaks of the fictional bank as the visitor (%s)',
    (persona) => {
      const { result } = sampleReportView(persona)
      const text = [
        result.narrative,
        result.personaNarrative,
        result.executiveSummary,
        ...(result.keyFindings ?? []),
        ...result.recommendedActions.map((a) => a.action),
      ].join(' ')
      expect(text.length).toBeGreaterThan(100)
      expect(text).not.toMatch(/\byours?\b/i)
    }
  )
})
