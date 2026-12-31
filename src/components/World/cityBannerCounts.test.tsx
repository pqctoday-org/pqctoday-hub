// SPDX-License-Identifier: AGPL-3.0-only
// The line over the City counts the highlighted places out of all the places it shows.
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { useWorldIntroStore } from '@/store/useWorldIntroStore'
import { aiStoryBuildingIds } from './cityAiStories'
import { ALL_BUILDINGS } from './cityBuildings'
import { FOCUS_MEANING } from './quantumFocusLevels'
import { WorldView } from './WorldView'

vi.mock('./worldScreen', () => ({
  WORLD_MIN_SCREEN_SIDE: 600,
  isWorldScreen: () => true,
  useWorldScreen: () => true,
}))

const banner = (query: string) => {
  render(
    <MemoryRouter initialEntries={[`/world?level=city&${query}`]}>
      <WorldView />
    </MemoryRouter>
  )
  return screen.findByTestId('city-context-banner', {}, { timeout: 10_000 })
}

beforeEach(() => {
  useWorldIntroStore.setState({ hasSeenWorldIntro: true })
  // The explainer card, once seen, leaves its room to the line.
  sessionStorage.setItem('world-city-quantum-explainer-seen', '1')
  sessionStorage.setItem('world-city-ai-explainer-seen', '1')
  window.matchMedia = vi.fn().mockReturnValue({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })
})

describe('the line over the City', () => {
  it('says what the post-quantum filter means, and counts out of every place', async () => {
    const line = await banner('mode=quantum&focus=pqc')
    expect(line).toHaveTextContent(FOCUS_MEANING.pqc)
    expect(line).toHaveTextContent(` of ${ALL_BUILDINGS.length} places (others dimmed).`)
  })

  it('says why places are dimmed in the AI view', async () => {
    expect(await banner('mode=ai')).toHaveTextContent(
      `${aiStoryBuildingIds().size} of ${ALL_BUILDINGS.length} places have an AI story; the others are dimmed.`
    )
  })
})
