// SPDX-License-Identifier: AGPL-3.0-only
import { beforeEach, describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import { usePersonaStore } from '@/store/usePersonaStore'
import { RoleMapView } from './RoleMapView'
import { renderAt, resetJourneyWorld } from './journeyTestUtils'

describe('why the role map starts where it does', () => {
  beforeEach(resetJourneyWorld)

  it('names the next unfinished module once a role is chosen, never a level', () => {
    usePersonaStore.getState().setExperienceLevel('expert')
    usePersonaStore.getState().setPersona('architect')
    renderAt(<RoleMapView />, '/learn?mode=journey&jview=role-map')
    expect(screen.getByText(/stage 2, your next unfinished module/)).toBeInTheDocument()
    expect(screen.queryByText(/from your level/)).not.toBeInTheDocument()
  })

  it('names the level for a reader with no role who looks at a role map', () => {
    usePersonaStore.getState().setExperienceLevel('basics')
    renderAt(<RoleMapView />, '/learn?mode=journey&jview=role-map&role=architect')
    expect(screen.getByText(/stage 2, from your level/)).toBeInTheDocument()
  })
})
