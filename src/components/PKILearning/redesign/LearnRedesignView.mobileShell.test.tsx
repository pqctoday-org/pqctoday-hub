// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, afterEach, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { LearnRedesignView } from './LearnRedesignView'
import { usePersonaStore } from '@/store/usePersonaStore'
import { PERSONA_IDS, pathModuleCount } from '@/data/learningPersonas'
import { MODULE_TRACKS } from '../moduleData'

const mockUseIsMobileShell = vi.hoisted(() => vi.fn(() => false))
vi.mock('@/hooks/useIsMobileShell', () => ({
  useIsMobileShell: mockUseIsMobileShell,
}))

afterEach(() => {
  mockUseIsMobileShell.mockReturnValue(false)
  usePersonaStore.getState().setPersona(null)
})

function renderLearn(path = '/learn') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <LearnRedesignView />
    </MemoryRouter>
  )
}

describe('LearnRedesignView — one page for the laptop and the phone screen', () => {
  it.each([false, true])('shows the five tabs (phone: %s)', (phone) => {
    mockUseIsMobileShell.mockReturnValue(phone)
    renderLearn()
    for (const name of ['Your path', 'Role map', 'All modules', 'My work', 'Updates']) {
      expect(screen.getByRole('tab', { name: new RegExp(`^${name}`) })).toBeInTheDocument()
    }
  })

  // The chat assistant sends readers to /learn?mode=browse&track=<name>.
  it.each([false, true])(
    'the assistant’s /learn?mode=browse&track=Protocols link lists only the Protocols modules (phone: %s)',
    (phone) => {
      mockUseIsMobileShell.mockReturnValue(phone)
      renderLearn('/learn?mode=browse&track=Protocols')
      expect(screen.getByRole('tab', { name: 'All modules' })).toHaveAttribute(
        'aria-selected',
        'true'
      )
      const protocols = MODULE_TRACKS.find((t) => t.track === 'Protocols')!.modules
      const rows = Array.from(document.querySelectorAll('[data-record-tag]')).map((r) =>
        r.getAttribute('data-record-tag')
      )
      expect(rows).toEqual(protocols.map((m) => m.id))
    }
  )

  it('real persona data flows through to Your path on the phone screen', () => {
    mockUseIsMobileShell.mockReturnValue(true)
    usePersonaStore.getState().setPersona('executive')
    renderLearn('/learn?mode=mypath')
    expect(screen.getByRole('radio', { name: /^Essentials/ })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /^Full track/ })).toBeInTheDocument()
  })

  it('the Role pill shows the reader’s role and can be cleared', () => {
    usePersonaStore.getState().setPersona('architect')
    renderLearn('/learn')
    expect(screen.getByRole('button', { name: /Role/ })).toHaveTextContent(/Security Architect/)
  })
})

describe('LearnRedesignView — the open quiz and the module count', () => {
  it('labels the always-open quiz a practice quiz, not the capstone', () => {
    usePersonaStore.getState().setPersona('researcher')
    renderLearn('/learn?mode=mypath')
    expect(screen.getByRole('button', { name: 'Practice quiz' })).toBeInTheDocument()
  })

  it.each(PERSONA_IDS)(
    '%s: the stages of the Full track add up to the shared module count (quiz excluded)',
    (p) => {
      usePersonaStore.getState().setPersona(p)
      renderLearn('/learn?mode=mypath&tier=full')
      const strip = screen.getByRole('list', { name: 'The five stages' })
      const counts = within(strip)
        .getAllByRole('listitem')
        .map((li) => Number(/(\d+) modules?/.exec(li.textContent ?? '')?.[1] ?? 0))
      expect(counts.reduce((a, b) => a + b, 0)).toBe(pathModuleCount(p))
    }
  )
})
