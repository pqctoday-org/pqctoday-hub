// SPDX-License-Identifier: AGPL-3.0-only
/**
 * The module tab shell (UX grammar v2.1, section 6.2): tabs in one fixed order (Q&A only
 * where the manifest names it), an address for each (`?tab=<slug of the label>`), a tab with nothing to show left out, Back and Forward between
 * tabs, and the workshop's step controls (Back, Skip step, Next, Finish said once).
 */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter } from 'react-router'
import { FlaskConical } from 'lucide-react'
import { EmbedProvider } from '../../../embed/EmbedProvider'
import { ModuleShell } from './ModuleShell'
import { useModuleStore } from '@/store/useModuleStore'
import { usePersonaStore } from '@/store/usePersonaStore'
import {
  MODULE_TAB_ORDER,
  orderModuleTabs,
  moduleTabFromParam,
  moduleTabSlug,
} from '../manifest/moduleTabs'
import type { ResolvedModuleManifest } from '../manifest/types'

const renderShell = (ui: React.ReactNode) =>
  render(
    <EmbedProvider>
      <MemoryRouter>{ui}</MemoryRouter>
    </EmbedProvider>
  )

// A lesson with a Visual summary, References and Tools & Products.
const full: ResolvedModuleManifest = {
  id: 'hsm-pqc',
  title: 'Test Module',
  description: 'Catalog description',
  duration: '10 min',
  frameworkPhase: 'p0',
}
// A lesson id with no summary, no references and no products.
const bare: ResolvedModuleManifest = { ...full, id: 'no-such-lesson-for-tabs' }

const parts = [
  { id: 's1', title: 'Step 1: One', description: 'd1', icon: FlaskConical },
  { id: 's2', title: 'Step 2: Two', description: 'd2', icon: FlaskConical },
  { id: 's3', title: 'Step 3: Three', description: 'd3', icon: FlaskConical },
]
const steps = [
  { id: 's1', label: 'One' },
  { id: 's2', label: 'Two' },
  { id: 's3', label: 'Three' },
]

beforeEach(() => {
  window.history.replaceState(null, '', '/')
  usePersonaStore.getState().setPersona(null)
  useModuleStore.setState({ modules: {} })
})

const tabNames = () => screen.getAllByRole('tab').map((t) => t.textContent)

describe('module tab order and address', () => {
  it('keeps the fixed order whatever order the manifest lists the tabs in', () => {
    expect(
      orderModuleTabs([{ value: 'tools' }, { value: 'learn' }, { value: 'workshop' }]).map(
        (t) => t.value
      )
    ).toEqual(['learn', 'workshop', 'tools'])
    expect(MODULE_TAB_ORDER).toEqual([
      'visual',
      'learn',
      'qa',
      'workshop',
      'exercises',
      'references',
      'tools',
    ])
  })

  it('names Tools & Products by the slug of its label, and still accepts the old value', () => {
    expect(moduleTabSlug('tools')).toBe('tools-products')
    expect(moduleTabSlug('learn')).toBe('learn')
    expect(moduleTabFromParam('tools-products')).toBe('tools')
    expect(moduleTabFromParam('tools')).toBe('tools')
    expect(moduleTabFromParam('nope')).toBeNull()
  })

  it('shows the tabs that have content, in the fixed order', () => {
    renderShell(
      <ModuleShell
        manifest={{
          ...full,
          tabs: [
            { value: 'tools', label: 'Tools & Products' },
            { value: 'exercises', label: 'Exercises' },
            { value: 'learn', label: 'Learn' },
          ],
        }}
        learn={<div>L</div>}
        exercises={<div>E</div>}
      />
    )
    const names = tabNames()
    const order = ['Learn', 'Exercises', 'Tools & Products']
    expect(names.filter((n) => order.includes(n ?? ''))).toEqual(
      order.filter((n) => names.includes(n))
    )
    expect(names[0]).toBe('Learn')
  })

  it('leaves out a tab that has nothing to show: no summary, no references, no products, no workshop, no exercises', () => {
    renderShell(<ModuleShell manifest={bare} learn={<div>L</div>} />)
    expect(tabNames()).toEqual(['Learn'])
  })

  it('keeps Tools & Products visible when a module has a Playground tool even with zero Migrate products', () => {
    window.history.replaceState(null, '', '/?tab=tools-products')
    renderShell(
      <ModuleShell manifest={{ ...bare, playgroundTool: 'openssl-studio' }} learn={<div>L</div>} />
    )
    expect(
      screen.getByRole('tab', { name: 'Tools & Products', selected: true })
    ).toBeInTheDocument()
    expect(screen.getByText('Practice in Playground')).toBeInTheDocument()
    expect(screen.queryByText('No tools or products yet')).not.toBeInTheDocument()
  })

  it('has at most 6 tabs and one tabpanel, named by the selected tab', () => {
    renderShell(
      <ModuleShell
        manifest={full}
        learn={<div>L</div>}
        exercises={<div>E</div>}
        workshop={<div>W</div>}
      />
    )
    expect(screen.getAllByRole('tab').length).toBeLessThanOrEqual(6)
    const selected = screen.getByRole('tab', { selected: true })
    const panel = screen.getByRole('tabpanel')
    expect(selected).toHaveAttribute('aria-controls', panel.id)
    expect(panel).toHaveAttribute('aria-labelledby', selected.id)
    expect(screen.getAllByRole('tablist')).toHaveLength(1)
  })

  it('opens the tab an address names: its slug and the older value both work', () => {
    window.history.replaceState(null, '', '/?tab=tools-products')
    const view = renderShell(<ModuleShell manifest={full} learn={<div>L</div>} />)
    expect(
      screen.getByRole('tab', { name: 'Tools & Products', selected: true })
    ).toBeInTheDocument()
    view.unmount()
    window.history.replaceState(null, '', '/?tab=tools')
    renderShell(<ModuleShell manifest={full} learn={<div>L</div>} />)
    expect(
      screen.getByRole('tab', { name: 'Tools & Products', selected: true })
    ).toBeInTheDocument()
  })

  it('writes the slug of the label to the address, and the first tab has no parameter', () => {
    renderShell(<ModuleShell manifest={full} learn={<div>L</div>} />)
    expect(window.location.search).toBe('')
    fireEvent.click(screen.getByRole('tab', { name: 'Tools & Products' }))
    expect(new URLSearchParams(window.location.search).get('tab')).toBe('tools-products')
    fireEvent.click(screen.getByRole('tab', { name: 'Visual' }))
    expect(new URLSearchParams(window.location.search).has('tab')).toBe(false)
  })

  it('lands on the first available tab when the address names a tab this lesson does not show', () => {
    window.history.replaceState(null, '', '/?tab=exercises')
    renderShell(<ModuleShell manifest={bare} learn={<div>LEARN BODY</div>} />)
    expect(screen.getByText('LEARN BODY')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Learn', selected: true })).toBeInTheDocument()
  })

  it('opening a tab adds a history entry, and Back returns to the tab before', async () => {
    renderShell(
      <ModuleShell
        manifest={full}
        learn={<div>LEARN BODY</div>}
        exercises={<div>EXERCISE BODY</div>}
      />
    )
    const before = window.history.length
    fireEvent.click(screen.getByRole('tab', { name: 'Exercises' }))
    expect(window.history.length).toBe(before + 1)
    expect(screen.getByText('EXERCISE BODY')).toBeInTheDocument()
    act(() => window.history.back())
    expect(await screen.findByRole('tab', { name: 'Visual', selected: true })).toBeInTheDocument()
  })

  it('moves between tabs with the arrow keys, Home and End', () => {
    renderShell(
      <ModuleShell
        manifest={full}
        learn={<div>L</div>}
        exercises={<div>E</div>}
        workshop={<div>W</div>}
      />
    )
    const tabs = screen.getAllByRole('tab')
    tabs[0].focus()
    fireEvent.keyDown(tabs[0], { key: 'ArrowRight' })
    expect(tabs[1]).toHaveAttribute('aria-selected', 'true')
    fireEvent.keyDown(tabs[1], { key: 'End' })
    expect(tabs[tabs.length - 1]).toHaveAttribute('aria-selected', 'true')
    fireEvent.keyDown(tabs[tabs.length - 1], { key: 'Home' })
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true')
  })
})

describe('Exercises tab', () => {
  it('shows the lesson exercises, then its questions one at a time in Check yourself', async () => {
    window.history.replaceState(null, '', '/?tab=exercises')
    renderShell(
      <ModuleShell manifest={full} learn={<div>L</div>} exercises={<div>OWN EXERCISES</div>} />
    )
    expect(screen.getByText('OWN EXERCISES')).toBeInTheDocument()
    const check = await screen.findByLabelText('Check yourself')
    expect(check).toHaveTextContent(/Question 1 of \d+/)
    expect(screen.getAllByLabelText('Check yourself')).toHaveLength(1)
  })

  it('selects Exercises and highlights the matching exercise element for ?tab=exercises&exercise=scenario-2', () => {
    vi.useFakeTimers()
    try {
      window.history.replaceState(null, '', '/?tab=exercises&exercise=scenario-2')
      renderShell(
        <ModuleShell
          manifest={full}
          learn={<div>L</div>}
          exercises={
            <div>
              <div data-exercise-id="scenario-1">Scenario 1</div>
              <div data-exercise-id="scenario-2">Scenario 2</div>
            </div>
          }
        />
      )
      expect(screen.getByRole('tab', { name: 'Exercises', selected: true })).toBeInTheDocument()
      const first = screen.getByText('Scenario 1')
      const target = screen.getByText('Scenario 2')
      expect(first).not.toHaveClass('ring-2')
      expect(target).toHaveClass('ring-2', 'ring-primary', 'rounded-xl')

      act(() => {
        vi.advanceTimersByTime(2500)
      })
      expect(target).not.toHaveClass('ring-2')
    } finally {
      vi.useRealTimers()
    }
  })

  it('falls back to matching a scenario heading card by normalized slug when no data-exercise-id is set', () => {
    window.history.replaceState(null, '', '/?tab=exercises&exercise=hybrid-handshake')
    renderShell(
      <ModuleShell
        manifest={full}
        learn={<div>L</div>}
        exercises={
          <div>
            <div className="glass-panel" data-testid="card-1">
              <h3>1. Basic RSA Handshake</h3>
            </div>
            <div className="glass-panel" data-testid="card-2">
              <h3>2. Hybrid Handshake (X25519 + ML-KEM-768)</h3>
            </div>
          </div>
        }
      />
    )
    expect(screen.getByRole('tab', { name: 'Exercises', selected: true })).toBeInTheDocument()
    expect(screen.getByTestId('card-1')).not.toHaveClass('ring-2')
    expect(screen.getByTestId('card-2')).toHaveClass('ring-2', 'ring-primary', 'rounded-xl')
  })
})

describe('Workshop tab', () => {
  const renderWorkshop = (id = full.id) => {
    window.history.replaceState(null, '', '/?tab=workshop')
    return renderShell(
      <ModuleShell
        manifest={{ ...full, id, workshopSteps: steps }}
        learn={<div>L</div>}
        workshopParts={parts}
        renderWorkshopStep={(i) => <div>BODY {i}</div>}
      />
    )
  }
  const completed = () => useModuleStore.getState().modules[full.id]?.completedSteps ?? []

  it('says "Step n of N" and draws the steps as the numbered step strip', () => {
    renderWorkshop()
    expect(screen.getByText('Step 1 of 3')).toBeInTheDocument()
    const strip = screen.getByRole('list', { name: 'Workshop steps' })
    expect(strip.querySelectorAll('li')).toHaveLength(3)
    expect(strip.querySelector('[aria-current="step"]')).toHaveTextContent('Step 1: One')
  })

  it('has Back (not on the first step), Skip step and Next; Skip step moves on without marking done', () => {
    renderWorkshop()
    expect(screen.queryByRole('button', { name: 'Back' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Skip step' }))
    expect(screen.getByText('BODY 1')).toBeInTheDocument()
    expect(screen.getByText('Step 2 of 3')).toBeInTheDocument()
    expect(completed()).not.toContain('s1')
    fireEvent.click(screen.getByRole('button', { name: 'Next step' }))
    expect(screen.getByText('BODY 2')).toBeInTheDocument()
    expect(completed()).toContain('s2')
    fireEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect(screen.getByText('BODY 1')).toBeInTheDocument()
  })

  it('says Finish once, on the last step only, and records completion', () => {
    renderWorkshop()
    expect(screen.queryByRole('button', { name: 'Finish' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Next step' }))
    fireEvent.click(screen.getByRole('button', { name: 'Next step' }))
    expect(screen.getByText('BODY 2')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Finish' })).toHaveLength(1)
    expect(screen.queryByRole('button', { name: 'Skip step' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Next step' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Finish' }))
    expect(completed()).toContain('s3')
  })

  it('lands on the step an address names (the step addresses the Hub links to)', () => {
    window.history.replaceState(null, '', '/?tab=workshop&step=2')
    renderShell(
      <ModuleShell
        manifest={{ ...full, workshopSteps: steps }}
        learn={<div>L</div>}
        workshopParts={parts}
        renderWorkshopStep={(i) => <div>BODY {i}</div>}
      />
    )
    expect(screen.getByText('BODY 2')).toBeInTheDocument()
    expect(screen.getByText('Step 3 of 3')).toBeInTheDocument()
  })

  it('names the control "Start over", not "Reset"', () => {
    renderWorkshop()
    expect(screen.getByRole('button', { name: 'Start over' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Reset' })).not.toBeInTheDocument()
  })
})
