// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import {
  ReportThreatsAppendix,
  ASSESS_TO_THREATS_INDUSTRY,
  reportThreatsFor,
} from './ReportThreatsAppendix'
import { isThreatScenario } from '@/data/threatRecordTypes'
import { threatsData } from '@/data/threatsData'

// Real data: pick an assess industry that maps to at least one threat with a
// source URL, so both links are exercised.
const [industry, threat] = (() => {
  for (const [ind, names] of Object.entries(ASSESS_TO_THREATS_INDUSTRY)) {
    const t = threatsData.find(
      (x) => isThreatScenario(x) && names.includes(x.industry) && x.sourceUrl
    )
    if (t) return [ind, t] as const
  }
  throw new Error('fixture: no threat with a source URL in a mapped industry')
})()

describe('ReportThreatsAppendix links', () => {
  it('links each threat id to /threats?id= and keeps the external source link', () => {
    render(
      <MemoryRouter>
        <ReportThreatsAppendix industry={industry} hiddenThreatIds={[]} onHideThreat={() => {}} />
      </MemoryRouter>
    )
    // The table (from 768 px) and the phone cards each hold the links, so every link is listed twice.
    const open = screen.getAllByRole('link', {
      name: `Open ${threat.threatId} on the Threats page`,
    })
    for (const link of open)
      expect(link).toHaveAttribute('href', `/threats?id=${encodeURIComponent(threat.threatId)}`)
    const source = screen.getAllByRole('link', { name: `Source for ${threat.threatId}` })[0]
    expect(source).toHaveAttribute('href', threat.sourceUrl)
    expect(source).toHaveAttribute('target', '_blank')
  })
})

describe('what the report counts as a threat', () => {
  it('lists every attack scenario of the industry and no background record', () => {
    for (const [ind, names] of Object.entries(ASSESS_TO_THREATS_INDUSTRY)) {
      const rows = threatsData.filter((t) => names.includes(t.industry))
      const shown = new Set(reportThreatsFor(ind, threatsData).map((t) => t.threatId))
      for (const t of rows) expect(shown.has(t.threatId), t.threatId).toBe(isThreatScenario(t))
      expect(shown.size).toBe(rows.filter(isThreatScenario).length)
    }
  })
})
