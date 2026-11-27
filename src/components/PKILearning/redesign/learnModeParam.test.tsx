// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The Learn page's view key: `?mode=` is what the page writes, and `?tab=` (the grammar's tab key) is
 * read as an alias of it, on the laptop page and on the phone screen. The address never holds both.
 */
import { describe, it, expect, afterEach, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import { LearnRedesignView } from './LearnRedesignView'
import { learnModeParam, setLearnModeParam } from '@/lib/learnModeParam'
import { usePersonaStore } from '@/store/usePersonaStore'

const mockUseIsMobileShell = vi.hoisted(() => vi.fn(() => false))
vi.mock('@/hooks/useIsMobileShell', () => ({ useIsMobileShell: mockUseIsMobileShell }))

afterEach(() => {
  mockUseIsMobileShell.mockReturnValue(false)
  usePersonaStore.getState().setPersona(null)
})

function Where() {
  const l = useLocation()
  return <output data-testid="where">{l.search}</output>
}

function renderLearn(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <LearnRedesignView />
      <Where />
    </MemoryRouter>
  )
}

describe('learnModeParam', () => {
  it('reads ?mode=, else the alias ?tab=, else nothing', () => {
    expect(learnModeParam(new URLSearchParams('mode=browse'))).toBe('browse')
    expect(learnModeParam(new URLSearchParams('tab=guided'))).toBe('guided')
    expect(learnModeParam(new URLSearchParams('mode=browse&tab=guided'))).toBe('browse')
    expect(learnModeParam(new URLSearchParams('track=Protocols'))).toBeNull()
    expect(learnModeParam(new URLSearchParams('mode=&tab=journey'))).toBe('journey')
  })

  it('writes ?mode= and removes ?tab=, keeping every other key', () => {
    const p = new URLSearchParams('tab=journey&track=Protocols')
    setLearnModeParam(p, 'browse')
    expect(p.get('mode')).toBe('browse')
    expect(p.has('tab')).toBe(false)
    expect(p.get('track')).toBe('Protocols')
  })
})

describe('Learn page: ?tab= is an alias of ?mode=', () => {
  // Five tabs; the older view names open the tab that holds them.
  it.each([
    ['?mode=browse', 'All modules'],
    ['?tab=browse', 'All modules'],
    ['?mode=mypath', 'Your path'],
    ['?tab=mypath', 'Your path'],
    ['?mode=journey', 'Your path'],
    ['?tab=journey', 'Your path'],
    ['?mode=guided', 'Your path'],
    ['?tab=guided', 'Your path'],
    ['?mode=journey&jview=role-map', 'Role map'],
    ['?mode=journey&jview=my-work', 'My work'],
    ['?mode=journey&jview=updates', 'Updates'],
  ])('%s opens %s on the laptop page and on the phone screen', (search, name) => {
    for (const phone of [false, true]) {
      mockUseIsMobileShell.mockReturnValue(phone)
      const { unmount } = renderLearn(`/learn${search}`)
      expect(screen.getByRole('tab', { name })).toHaveAttribute('aria-selected', 'true')
      unmount()
    }
  })

  it('?mode=guided opens the "Where do I start?" card', () => {
    renderLearn('/learn?mode=guided')
    expect(screen.getByRole('button', { name: /Where do I start/ })).toHaveAttribute(
      'aria-expanded',
      'true'
    )
  })

  it('choosing a tab writes ?mode= and drops an old ?tab=', () => {
    renderLearn('/learn?tab=journey')
    fireEvent.click(screen.getByRole('tab', { name: 'All modules' }))
    const search = new URLSearchParams(screen.getByTestId('where').textContent ?? '')
    expect(search.get('mode')).toBe('browse')
    expect(search.has('tab')).toBe(false)
  })

  it('choosing Role map writes the journey view the older links use', () => {
    renderLearn('/learn?mode=browse')
    fireEvent.click(screen.getByRole('tab', { name: 'Role map' }))
    const search = new URLSearchParams(screen.getByTestId('where').textContent ?? '')
    expect(search.get('mode')).toBe('journey')
    expect(search.get('jview')).toBe('role-map')
  })
})
