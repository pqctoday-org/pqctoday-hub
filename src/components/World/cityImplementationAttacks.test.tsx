// SPDX-License-Identifier: AGPL-3.0-only
// An implementation attack (a timing leak, say) works against today's software and needs no quantum
// computer, so the City never counts it as "decrypt later" or "forge later".
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { loadIndustryLandscape, type IndustryUseCase } from '@/data/industryLandscapeData'
import { isImplementationAttack } from '@/data/threatRecordTypes'
import { canonicalThreatIndustry } from '@/data/threatRowRules'
import { threatsData, type ThreatData } from '@/data/threatsData'
import { CITY_BUILDINGS } from './cityBuildings'
import { BuildingPanel } from './CityPanels'
import { buildingThreats, threatHeadline } from './cityThreats'
import { isQuantumExposed } from './worldCrypto'

vi.mock('@/utils/analytics', () => ({ logWorldRoomOpened: vi.fn() }))

const useCases = new Map(loadIndustryLandscape().useCases.map((u) => [u.useCaseId, u]))
const bank = CITY_BUILDINGS.find((b) => b.id === 'bank')!
const cases = bank.useCaseIds.map((id) => useCases.get(id)).filter((u): u is IndustryUseCase => !!u)
const industry = canonicalThreatIndustry(cases[0].industry)

const record = (
  threatId: string,
  recordType: ThreatData['recordType'],
  threatClass: ThreatData['threatClass']
): ThreatData => ({
  ...threatsData[0],
  threatId,
  title: `Record ${threatId}`,
  industry,
  recordType,
  threatClass,
})

describe('implementation attacks in the City', () => {
  it('has published ones to get right', () => {
    expect(threatsData.some(isImplementationAttack)).toBe(true)
  })

  it.each(['hndl', 'hnfl', 'both'] as const)(
    'classed %s, one never marks a building as decrypt later or forge later',
    (threatClass) => {
      const attack = record('T-1', 'implementation vulnerability', threatClass)
      const bt = buildingThreats(bank, cases, [attack])
      expect(bt.attacks).toEqual([attack])
      expect(bt).toMatchObject({ status: 'attacks', decryptLater: false, forgeLater: false })
    }
  )

  it.each(['hndl', 'hnfl'] as const)('is left out of the %s list of a building', (focus) => {
    const timing = record('T-1', 'implementation vulnerability', 'both')
    const quantum = record('T-2', 'threat scenario', 'both')
    render(
      <MemoryRouter>
        <BuildingPanel
          building={bank}
          cases={cases}
          broken={isQuantumExposed}
          threats={buildingThreats(bank, cases, [timing, quantum])}
          mode="quantum"
          quantumFocus={focus}
          links={[]}
          nameOf={(id) => id}
          certificateCount={0}
          totalBuildings={1}
          unlisted={false}
          storiesFor={() => []}
          buildingStories={[]}
          openUseCase={() => {}}
          openStory={() => {}}
          onClose={() => {}}
        />
      </MemoryRouter>
    )
    expect(screen.getByText(threatHeadline(quantum))).toBeInTheDocument()
    expect(screen.queryByText(threatHeadline(timing))).toBeNull()
  })

  it('alone, leaves a building without exposed services outside the filter, and says so', () => {
    const timing = record('T-1', 'implementation vulnerability', 'hndl')
    render(
      <MemoryRouter>
        <BuildingPanel
          building={bank}
          cases={cases.map((u) => ({ ...u, classicalMechanisms: [] }))}
          broken={isQuantumExposed}
          threats={buildingThreats(bank, cases, [timing])}
          mode="quantum"
          quantumFocus="hndl"
          links={[]}
          nameOf={(id) => id}
          certificateCount={0}
          totalBuildings={1}
          unlisted={false}
          storiesFor={() => []}
          buildingStories={[]}
          openUseCase={() => {}}
          openStory={() => {}}
          onClose={() => {}}
        />
      </MemoryRouter>
    )
    expect(screen.getByText(/^No service here is exposed to this attack/)).toBeInTheDocument()
    expect(screen.queryByText(/^Decrypt later: /)).toBeNull()
  })
})
