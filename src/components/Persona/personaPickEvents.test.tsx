// SPDX-License-Identifier: AGPL-3.0-only
/** Each role picker below reports the choice once, with how it was made. */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { usePersonaStore } from '@/store/usePersonaStore'
import { logPersonaSelected } from '@/utils/analytics'
import { openClosedSections } from '@/test/openClosedSections'
import { LandingView } from '../Landing/LandingView'
import { ScoreCard } from '../Landing/ScoreCard'
import { MobileRoleSelection } from '../Mobile/shell/MobileRoleSelection'
import { PersonaBoardView } from '../PersonaJourney/PersonaBoardView'
import { RoleSwitchDialog } from '../Journey/RoleSwitch'
import { HubLensRow } from '../shared/HubLensRow'

vi.mock('@/utils/analytics', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/utils/analytics')>()),
  logPersonaSelected: vi.fn(),
}))
vi.mock(
  'framer-motion',
  async () => (await import('../../test/mocks/framer-motion')).framerMotionMock
)
// The "Ready to specialize?" offer shows from the Orange Belt on.
vi.mock('@/hooks/useAwarenessScore', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/hooks/useAwarenessScore')>()
  return {
    ...actual,
    useAwarenessScore: () => ({
      ...actual.useAwarenessScore(),
      hasStarted: true,
      belt: actual.BELT_RANKS.find((b) => b.name === 'Orange Belt')!,
    }),
  }
})

const inRouter = (ui: React.ReactElement) => render(<MemoryRouter>{ui}</MemoryRouter>)
const card = (name: RegExp) => screen.getAllByRole('button', { name }).at(-1)!

describe('role pickers report the choice', () => {
  beforeEach(() => {
    vi.mocked(logPersonaSelected).mockClear()
    usePersonaStore.getState().setPersona(null)
    usePersonaStore.setState({ hasSkippedPersonalization: false })
  })

  it('first-visit role cards on the landing page', () => {
    inRouter(<LandingView />)
    fireEvent.click(card(/Executive \/ Business Leader/))
    expect(logPersonaSelected).toHaveBeenCalledExactlyOnceWith('executive', 'picker')
  })

  it('landing score card', () => {
    usePersonaStore.getState().setPersona('curious')
    inRouter(<ScoreCard />)
    fireEvent.click(card(/^Developer/))
    expect(logPersonaSelected).toHaveBeenCalledExactlyOnceWith('developer', 'switch')
  })

  it('mobile role screen, first choice', () => {
    inRouter(<MobileRoleSelection variant="firstRun" />)
    fireEvent.click(card(/Security Architect/))
    expect(logPersonaSelected).toHaveBeenCalledExactlyOnceWith('architect', 'picker')
  })

  it('mobile role sheet: a change counts, picking the same role does not', () => {
    usePersonaStore.getState().setPersona('architect')
    inRouter(<MobileRoleSelection variant="switch" open />)
    fireEvent.click(card(/Security Architect/))
    expect(logPersonaSelected).not.toHaveBeenCalled()
    fireEvent.click(card(/Developer \/ Engineer/))
    expect(logPersonaSelected).toHaveBeenCalledExactlyOnceWith('developer', 'switch')
  })

  it('role board "Switch role"', () => {
    usePersonaStore.getState().setPersona('architect')
    inRouter(<PersonaBoardView personaId="architect" />)
    openClosedSections()
    fireEvent.click(card(/Developer \/ Engineer/))
    expect(logPersonaSelected).toHaveBeenCalledExactlyOnceWith('developer', 'switch')
  })

  it('"Change role" dialog', () => {
    usePersonaStore.getState().setPersona('architect')
    inRouter(<RoleSwitchDialog open onClose={vi.fn()} />)
    fireEvent.click(screen.getByRole('radio', { name: /Developer \/ Engineer/ }))
    expect(logPersonaSelected).not.toHaveBeenCalled()
    fireEvent.click(card(/^Switch to /))
    expect(logPersonaSelected).toHaveBeenCalledExactlyOnceWith('developer', 'switch')
  })

  it('Role dropdown on Report and Command Center', () => {
    inRouter(<HubLensRow persona="architect" isPhone={false} facetKey="test" />)
    fireEvent.click(screen.getByTestId('filter-dropdown'))
    fireEvent.click(screen.getByRole('option', { name: /All roles/ }))
    expect(logPersonaSelected).not.toHaveBeenCalled()
    fireEvent.click(screen.getByTestId('filter-dropdown'))
    fireEvent.click(screen.getByRole('option', { name: /Developer/ }))
    expect(logPersonaSelected).toHaveBeenCalledExactlyOnceWith('developer', 'switch')
  })
})
