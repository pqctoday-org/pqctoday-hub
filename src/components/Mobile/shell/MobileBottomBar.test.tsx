// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router'
import type { PersonaId } from '@/data/learningPersonas'
import { MobileBottomBar, roleShortcutGroupForPersona } from './MobileBottomBar'
import { mobileGroupIdForPath } from './mobileNavGroups'
import { FOR_YOU_GROUP_LABELS } from '@/components/Layout/railNav'

function renderBar(initialPath = '/', persona: PersonaId | null = null) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="*" element={<MobileBottomBar persona={persona} />} />
      </Routes>
    </MemoryRouter>
  )
}

describe('MobileBottomBar (5-tab Interference v4.0 bar)', () => {
  it('renders 5 tabs before role selection: Home, World, Learn, Reference, Browse', () => {
    renderBar('/', null)
    for (const label of ['Home', 'World', 'Learn', 'Reference', 'Browse']) {
      expect(screen.getByRole('button', { name: new RegExp(label) })).toBeInTheDocument()
    }
  })

  it('maps slot 4 to Workflow for executive/grc, Practice for developer/architect/ops/cert-engineer, Reference for researcher/curious/null', () => {
    expect(roleShortcutGroupForPersona('executive')).toBe('workflow')
    expect(roleShortcutGroupForPersona('grc')).toBe('workflow')
    expect(roleShortcutGroupForPersona('developer')).toBe('practice')
    expect(roleShortcutGroupForPersona('architect')).toBe('practice')
    expect(roleShortcutGroupForPersona('ops')).toBe('practice')
    expect(roleShortcutGroupForPersona('cert-engineer')).toBe('practice')
    expect(roleShortcutGroupForPersona('researcher')).toBe('reference')
    expect(roleShortcutGroupForPersona('curious')).toBe('reference')
    expect(roleShortcutGroupForPersona(null)).toBe('reference')
  })

  it('marks Home, World, and Learn as current page on their routes', () => {
    const { unmount } = renderBar('/')
    expect(screen.getByRole('button', { name: /Home/ })).toHaveAttribute('aria-current', 'page')
    unmount()
    const view = renderBar('/world')
    expect(screen.getByRole('button', { name: /World/ })).toHaveAttribute('aria-current', 'page')
    view.unmount()
    renderBar('/learn/pqc-101')
    expect(screen.getByRole('button', { name: /Learn/ })).toHaveAttribute('aria-current', 'page')
  })

  it('lights up only one tab on World, whatever the role', () => {
    for (const persona of [null, 'executive', 'developer'] as const) {
      const { unmount } = renderBar('/world', persona)
      const lit = screen.getAllByRole('button').filter((b) => b.classList.contains('text-primary'))
      expect(lit.map((b) => b.textContent)).toEqual(['World'])
      unmount()
    }
  })

  it('opens the role shortcut panel or Browse all groups sheet, one at a time', () => {
    renderBar('/', 'developer')
    expect(screen.queryByTestId('mobile-group-panel-practice')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Practice/ }))
    expect(screen.getByTestId('mobile-group-panel-practice')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Browse/ }))
    expect(screen.queryByTestId('mobile-group-panel-practice')).not.toBeInTheDocument()
    expect(screen.getByTestId('mobile-browse-panel')).toBeInTheDocument()
  })

  it('lights up Reference when on /timeline and Browse when on a non-shortcut group route', () => {
    const groupId = mobileGroupIdForPath('/timeline')!
    expect(groupId).toBe('reference')
    const { unmount } = renderBar('/timeline', null)
    expect(
      screen.getByRole('button', { name: new RegExp(FOR_YOU_GROUP_LABELS[groupId]) })
    ).toHaveClass('text-primary')
    unmount()
    renderBar('/timeline', 'developer')
    expect(screen.getByRole('button', { name: /Browse/ })).toHaveClass('text-primary')
  })
})
