// SPDX-License-Identifier: AGPL-3.0-only
// Every stop of the Critical threats tour leads to a story when its place has one.
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { ALL_BUILDINGS } from './cityBuildings'
import { TourCard } from './CityPanels'
import { storiesInBuilding } from './cityProgress'
import type { CityStory } from './cityStories'
import { buildingThreats, threatHeadline } from './cityThreats'
import { THREAT_STORY, criticalTour, untoldThreats } from './cityTour'

vi.mock('@/utils/analytics', () => ({ logWorldRoomOpened: vi.fn() }))

const cases = loadIndustryLandscape().useCases
const tour = criticalTour(
  ALL_BUILDINGS,
  new Map(
    ALL_BUILDINGS.map((b) => {
      const mine = cases.filter((u) => b.useCaseIds.includes(u.useCaseId))
      return [b.id, buildingThreats(b, mine).industries.flatMap((i) => [...i.attacks, ...i.other])]
    })
  )
)

describe('the stops of the Critical threats tour', () => {
  it.each(tour.map((s, i) => [i + 1, s.buildingId, s] as const))(
    'stop %i, %s, offers a story of its place',
    (n, buildingId, stop) => {
      const place = ALL_BUILDINGS.find((b) => b.id === buildingId)!
      const here = storiesInBuilding(place).map((s) => s.id)
      const opened: CityStory[] = []
      const { container } = render(
        <MemoryRouter>
          <TourCard
            stop={stop}
            index={n - 1}
            total={tour.length}
            buildingName={place.name}
            threatCount={1}
            underwayCount={0}
            leftOut={0}
            panelOpen={false}
            onBack={() => {}}
            onNext={() => {}}
            onLeave={() => {}}
            openStory={(s) => opened.push(s)}
          />
        </MemoryRouter>
      )
      expect(here.length, buildingId).toBeGreaterThan(0)
      expect(screen.queryByText(/No story here yet/)).toBeNull()
      const buttons = screen.getAllByRole('button', { name: /See what happens/ })
      buttons.forEach((b) => fireEvent.click(b))
      for (const s of opened) expect(here, s.id).toContain(s.id)
      // An attack without its own story is named as such, and another story is offered beside it.
      const untold = untoldThreats(stop)
      const related = container.querySelector('[data-tour-related-story]')
      expect(!!related).toBe(untold.length > 0)
      const told = [...stop.threats, ...stop.underway].filter((t) =>
        Object.hasOwn(THREAT_STORY, t.threatId)
      )
      expect(buttons).toHaveLength(told.length + (related ? 1 : 0))
      if (related && untold.length < stop.threats.length)
        for (const t of untold) expect(related).toHaveTextContent(threatHeadline(t))
    }
  )
})
