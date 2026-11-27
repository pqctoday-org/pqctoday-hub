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
  it.each([
    ['?mode=browse', 'All modules'],
    ['?tab=browse', 'All modules'],
    ['?mode=guided', 'Guided routing'],
    ['?tab=guided', 'Guided routing'],
    ['?mode=mypath', 'Recommended order'],
    ['?tab=mypath', 'Recommended order'],
    ['?mode=journey', 'Your journey'],
    ['?tab=journey', 'Your journey'],
  ])('%s opens %s on the laptop page', (search, name) => {
    renderLearn(`/learn${search}`)
    expect(screen.getByRole('button', { name })).toHaveAttribute('aria-pressed', 'true')
  })

  it('choosing a view writes ?mode= and drops an old ?tab=', () => {
    renderLearn('/learn?tab=journey')
    fireEvent.click(screen.getByRole('button', { name: 'All modules' }))
    const search = new URLSearchParams(screen.getByTestId('where').textContent ?? '')
    expect(search.get('mode')).toBe('browse')
    expect(search.has('tab')).toBe(false)
  })

  it('a link followed while the page is open switches the view, in either form', () => {
    const { unmount } = renderLearn('/learn?mode=journey')
    expect(screen.getByRole('button', { name: 'Your journey' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    unmount()
    renderLearn('/learn?tab=browse&track=Protocols')
    expect(screen.getByRole('button', { name: 'All modules' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
  })

  it.each([
    ['?mode=guided', 'Guided'],
    ['?tab=guided', 'Guided'],
    ['?mode=browse', 'All modules'],
    ['?tab=browse', 'All modules'],
  ])('%s opens %s on the phone screen', (search, name) => {
    mockUseIsMobileShell.mockReturnValue(true)
    renderLearn(`/learn${search}`)
    expect(screen.getByRole('tab', { name })).toHaveAttribute('aria-selected', 'true')
  })

  it('on the phone screen, choosing a view writes ?mode= and drops an old ?tab=', () => {
    mockUseIsMobileShell.mockReturnValue(true)
    renderLearn('/learn?tab=journey')
    fireEvent.click(screen.getByRole('tab', { name: 'Guided' }))
    const search = new URLSearchParams(screen.getByTestId('where').textContent ?? '')
    expect(search.get('mode')).toBe('guided')
    expect(search.has('tab')).toBe(false)
  })
})
