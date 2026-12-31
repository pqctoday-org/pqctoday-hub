// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'
import { ALL_BUILDINGS } from './cityBuildings'
import { AiExplainer, BuildingPanel, QuantumExplainer, StoryViewer } from './CityPanels'
import { CITY_STORIES, storiesForBuilding, storiesForUseCase, type CityStory } from './cityStories'
import { buildingThreats } from './cityThreats'
import { isQuantumExposed, type BreakMode } from './worldCrypto'
import { readingCardArea } from './worldCardLayout'

vi.mock('@/utils/analytics', () => ({ logWorldRoomOpened: vi.fn() }))

const useCases = new Map(loadIndustryLandscape().useCases.map((u) => [u.useCaseId, u]))
const story = (id: string) => CITY_STORIES.find((s) => s.id === id)!

function openStory(s: CityStory) {
  return render(
    <MemoryRouter>
      <StoryViewer
        story={s}
        useCase={s.useCaseId ? useCases.get(s.useCaseId) : undefined}
        mode="quantum"
        onClose={() => {}}
      />
    </MemoryRouter>
  )
}
function fixLine(id: string) {
  openStory(story(id))
  fireEvent.click(screen.getByRole('button', { name: /The protection/ }))
  return document.querySelector('[data-migration-line]')
}

describe('the fix step', () => {
  it('names today’s algorithms, the replacement with its standard, and the status', () => {
    expect(fixLine('medical_device')).toHaveTextContent(
      'Today: RSA, ECDSA → Replacement: ML-DSA (FIPS 204), LMS (stateful hash-based signature, NIST SP 800-208) · Standards for adopting post-quantum algorithms in this use are still being drafted.'
    )
  })

  it('keeps key exchange and signatures apart, and says when no replacement is named', () => {
    const line = fixLine('cloud_backup')
    expect(line).toHaveTextContent('Replacement: ML-KEM (FIPS 203)')
    expect(line).toHaveTextContent(
      'Signatures. Today: RSA → Replacement: none recorded for this use yet'
    )
  })

  it('says when the replacement is only proposed', () => {
    expect(fixLine('v2x')).toHaveTextContent('Proposed for this use: ML-DSA (FIPS 204)')
  })

  it('offers no replacement line for an AI story: new algorithms do not fix it', () => {
    expect(fixLine('vehicle_update_ai')).toBeNull()
  })
})

describe('a story’s header and source', () => {
  it('marks research, and does not say an attacker uses AI there', () => {
    const { unmount } = openStory(story('cab_fleet_control_ai'))
    expect(screen.getByText('Research demonstration')).toBeInTheDocument()
    expect(screen.queryByText(/An attacker uses AI/)).toBeNull()
    unmount()
    openStory(story('bank-ai'))
    expect(screen.queryByText('Research demonstration')).toBeNull()
    expect(screen.getByText(/An attacker uses AI/)).toBeInTheDocument()
  })

  it('links the second source when there is one', () => {
    const { unmount } = openStory(story('airport-q'))
    expect(screen.getByRole('link', { name: 'second source' })).toHaveAttribute(
      'href',
      story('airport-q').citedSource!.alsoUrl
    )
    unmount()
    openStory(story('port-q'))
    expect(screen.queryByRole('link', { name: 'second source' })).toBeNull()
  })
})

describe('the explainers', () => {
  it('name Shor and Grover and what each does', () => {
    render(
      <MemoryRouter>
        <QuantumExplainer onClose={() => {}} />
      </MemoryRouter>
    )
    expect(screen.getByText(/Shor’s algorithm/)).toHaveTextContent(/Grover’s algorithm/)
  })

  it('list as many ways around the cryptography as they announce', () => {
    render(
      <MemoryRouter>
        <AiExplainer onClose={() => {}} />
      </MemoryRouter>
    )
    expect(screen.getByText(/four ways/)).toBeInTheDocument()
    for (const way of ['Find a flaw', 'Steal a key', 'Impersonate a person', 'Fool a machine’s AI'])
      expect(screen.getByText(`${way}.`)).toBeInTheDocument()
  })

  it('sit beside an open building panel, never under it', () => {
    expect(readingCardArea(true)).toContain('right-[calc(min(390px,92vw)+1.5rem)]')
    expect(readingCardArea(false)).toContain('right-3')
  })
})

describe('the building summary', () => {
  const panel = (mode: BreakMode) => {
    const building = ALL_BUILDINGS.find((b) => b.id === 'bank')!
    const cases = building.useCaseIds.map((id) => useCases.get(id)!).filter(Boolean)
    return render(
      <MemoryRouter>
        <BuildingPanel
          building={building}
          cases={cases}
          broken={isQuantumExposed}
          threats={buildingThreats(building, cases)}
          links={[]}
          nameOf={(id) => id}
          certificateCount={0}
          totalBuildings={1}
          unlisted={false}
          mode={mode}
          storiesFor={storiesForUseCase}
          buildingStories={storiesForBuilding(building.id)}
          openUseCase={() => {}}
          openStory={() => {}}
          onClose={() => {}}
        />
      </MemoryRouter>
    )
  }

  it('shows the quantum bar in quantum mode, and counts AI stories in AI mode instead', () => {
    const { unmount } = panel('quantum')
    expect(screen.getByLabelText('Service PQC readiness breakdown')).toBeInTheDocument()
    expect(screen.getAllByText(/quantum-exposed/).length).toBeGreaterThan(0)
    unmount()
    panel('ai')
    expect(screen.queryByLabelText('Service PQC readiness breakdown')).toBeNull()
    expect(screen.queryByText(/quantum-exposed/)).toBeNull()
    expect(screen.getByText(/1 AI-assisted attack story/)).toBeInTheDocument()
  })
})
