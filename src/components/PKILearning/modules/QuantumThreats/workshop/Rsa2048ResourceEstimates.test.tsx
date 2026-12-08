// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { Rsa2048ResourceEstimates } from './Rsa2048ResourceEstimates'
import {
  RSA2048_ESTIMATES,
  RSA2048_QUBIT_HISTORY,
  RSA_STUDIES,
  formatDays,
  formatQubits,
} from '../data/rsa2048ResourceEstimates'
import { PARTS } from '../index'
import manifest from '../manifest'
import { getStandard } from '@/data/standardsRegistry'

const find = (studyId: string, qubits: number) =>
  RSA2048_ESTIMATES.find((e) => e.studyId === studyId && e.physicalQubits === qubits)

describe('RSA-2048 resource estimates data', () => {
  it('every estimate names a known study with an https source', () => {
    const ids = new Set(RSA_STUDIES.map((s) => s.id))
    for (const e of RSA2048_ESTIMATES) {
      expect(ids.has(e.studyId)).toBe(true)
      expect(e.physicalQubits).toBeGreaterThan(0)
      expect(e.runtimeDays).toBeGreaterThan(0)
      expect(e.location.length).toBeGreaterThan(0)
    }
    for (const s of RSA_STUDIES) expect(s.url).toMatch(/^https:\/\//)
  })

  it('pins the figures as the papers state them', () => {
    expect(find('gidney-2025', 897_864)?.runtimeDays).toBe(4.96)
    expect(find('gidney-ekera-2019', 20_000_000)?.runtimeDays).toBe(0.31)
    expect(find('jones-2010', 620_000_000)?.runtimeDays).toBe(10)
    expect(find('fowler-2012', 1_000_000_000)?.runtimeDays).toBe(1.1)
    expect(find('ruiz-2024', 95_941)?.runtimeDays).toBe(7)
    expect(find('gheorghiu-mosca-2019', 172_000_000)?.runtimeDays).toBe(1)
    expect(find('gouzien-2023', 349_133)?.runtimeDays).toBe(4)
    expect(find('webster-2026', 94_000)?.runtimeText).toBe('at most one month')
    expect(find('webster-2026', 108_000_000)?.hardware).toBe('trapped-ions')
    expect(find('webster-2026', 2_700_000)?.hardware).toBe('trapped-ions')
    expect(find('webster-2026', 19_000_000)?.runtimeDays).toBe(15)
    expect(find('cain-2026', 102_000)?.runtimeDays).toBe(97)
    expect(find('pappalardo-2026', 22_593)?.runtimeDays).toBe(3.14)
    expect(find('pappalardo-2026', 610_530)?.runtimeText).toBe('1.25 hours')
  })

  it('keeps Gidney 2025 Figure 1 history values', () => {
    expect(RSA2048_QUBIT_HISTORY.map((h) => h.physicalQubits)).toEqual([
      620e6, 1000e6, 230e6, 170e6, 20e6, 1e6,
    ])
  })
})

describe('Library links', () => {
  it('every study is in the Library', () => {
    for (const s of RSA_STUDIES) {
      expect(s.libraryId, s.id).toBeTruthy()
      expect(getStandard(s.libraryId as string), s.id).toBeTruthy()
    }
  })
})

describe('Step 7 wiring', () => {
  it('is the seventh workshop part and manifest step', () => {
    expect(PARTS[6].id).toBe('rsa2048-estimates')
    expect(manifest.workshopSteps?.[6]?.id).toBe('rsa2048-estimates')
  })
})

describe('Rsa2048ResourceEstimates', () => {
  it('renders the takeaway and switches to the history view', () => {
    render(<Rsa2048ResourceEstimates />)
    expect(screen.getByText(/every study trades qubits/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: 'Qubit cost by year' }))
    expect(within(screen.getByTestId('rsa2048-history')).getAllByRole('listitem')).toHaveLength(6)
  })

  it('formats counts and runtimes', () => {
    expect(formatQubits(897_864)).toBe('897.9k')
    expect(formatQubits(20_000_000)).toBe('20M')
    expect(formatQubits(1_000_000_000)).toBe('1bn')
    expect(formatDays(8 / 24)).toBe('8 h')
    expect(formatDays(43_000)).toBe('117.8 years')
  })
})
