// SPDX-License-Identifier: AGPL-3.0-only
// Which layout a lesson page opens in: the full lesson with its tabs, or the short Curious version.
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import type { PersonaId } from '@/data/learningPersonas'
import { EmbedProvider } from '@/embed/EmbedProvider'
import { usePersonaStore, type ExperienceLevel } from '@/store/usePersonaStore'
import { PKILearningView } from './PKILearningView'

const LOAD = { timeout: 20_000 }

function openLesson(selectedPersona: PersonaId | null, experienceLevel: ExperienceLevel | null) {
  usePersonaStore.setState({ selectedPersona, experienceLevel, hasSeenPersonaPicker: true })
  render(
    <EmbedProvider>
      <MemoryRouter initialEntries={['/learn/pqc-101']}>
        <Routes>
          <Route path="/learn/*" element={<PKILearningView />} />
        </Routes>
      </MemoryRouter>
    </EmbedProvider>
  )
}

/** The lesson's own tab row, the one that holds Workshop. */
async function lessonTabs() {
  const workshop = await screen.findByRole('tab', { name: /Workshop/ }, LOAD)
  const row = screen.getAllByRole('tablist').find((l) => l.contains(workshop))!
  return within(row).getAllByRole('tab')
}

describe('the layout of a lesson', () => {
  it.each([
    ['developer', 'curious'],
    ['developer', 'basics'],
    ['developer', null],
    [null, null],
  ] as const)('role %s, level %s: all 7 tabs', { timeout: 30_000 }, async (role, level) => {
    openLesson(role, level)
    expect(await lessonTabs()).toHaveLength(7)
    expect(screen.queryByRole('button', { name: 'Dive Deeper' })).toBeNull()
  })

  it.each([
    ['curious', null],
    ['curious', 'expert'],
    [null, 'curious'],
  ] as const)(
    'role %s, level %s: the short version, and Dive Deeper opens the full lesson',
    { timeout: 30_000 },
    async (role, level) => {
      openLesson(role, level)
      const deeper = await screen.findByRole('button', { name: 'Dive Deeper' }, LOAD)
      expect(screen.queryByRole('tab', { name: /Workshop/ })).toBeNull()
      fireEvent.click(deeper)
      expect(await lessonTabs()).toHaveLength(7)
    }
  )
})
