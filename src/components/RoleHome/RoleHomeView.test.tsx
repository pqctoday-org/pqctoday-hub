// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-object-injection */
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import '@testing-library/jest-dom'
import { RoleHomeView, ROLE_ORDER } from './RoleHomeView'
import { PERSONAS, type PersonaId } from '@/data/learningPersonas'

const FIRST_WIN_COPY: Record<PersonaId, string> = {
  executive: 'First win — answer the board · 11 min',
  grc: 'First win — trace one obligation to its source · 10 min',
  developer: 'First win — hybrid ML-KEM + X25519 key exchange · 5 min',
  architect: 'First win — flip a policy, watch it rekey · 15 min',
  ops: 'First win — size your HSM fleet · 10 min',
  researcher: 'No funnel — open the evidence workspace',
  'cert-engineer': 'First win — run the validation tests',
  curious: 'First win — see what breaks · 6 min',
}

describe('RoleHomeView (Interference v4.0 browse-before-committing)', () => {
  it('renders the eyebrow, editorial hero heading, neutral first-visit prompt, and intro copy', () => {
    render(<RoleHomeView onSelectPersona={vi.fn()} onSkip={vi.fn()} />)
    expect(
      screen.getByText('Post-quantum cryptography, explained and provable')
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: "Who's asking?" })).toHaveClass(
      'type-editorial-hero'
    )
    expect(document.querySelector('[data-page-part="decision"]')).toHaveTextContent(/\w{4}/)
    expect(screen.getByText(/Picking a role orders the Hub/)).toBeInTheDocument()
    expect(screen.getByText('Preview any role on the left')).toBeInTheDocument()
  })

  it.each(ROLE_ORDER)(
    'previews %s with its optical SVG, live label, subtitle, first-win and track line without committing',
    async (id) => {
      const user = userEvent.setup()
      const onSelectPersona = vi.fn()
      render(<RoleHomeView onSelectPersona={onSelectPersona} onSkip={vi.fn()} />)
      const persona = PERSONAS[id]
      await user.click(screen.getByRole('button', { name: persona.label }))
      // Previewing must NOT commit stored persona
      expect(onSelectPersona).not.toHaveBeenCalled()

      const expectedTrackLine =
        id === 'researcher'
          ? `full corpus · ${persona.estimatedMinutes} min available`
          : `then ${persona.essentials.length} modules · ${persona.essentialsMinutes} min`

      expect(screen.getAllByText(persona.subtitle).length).toBeGreaterThan(0)
      expect(screen.getAllByText(FIRST_WIN_COPY[id]).length).toBeGreaterThan(0)
      expect(screen.getAllByText(expectedTrackLine).length).toBeGreaterThan(0)
      expect(document.querySelector(`[data-role-optic="${id}"]`)).not.toBeNull()
    }
  )

  it.each(ROLE_ORDER)('commits %s only when "Use this role" is activated', async (id) => {
    const user = userEvent.setup()
    const onSelectPersona = vi.fn()
    render(<RoleHomeView onSelectPersona={onSelectPersona} onSkip={vi.fn()} />)
    const persona = PERSONAS[id]
    await user.click(screen.getByRole('button', { name: persona.label }))
    expect(onSelectPersona).not.toHaveBeenCalled()

    const confirmButtons = screen.getAllByRole('button', {
      name: `Use this role — ${persona.label}`,
    })
    await user.click(confirmButtons[0])
    expect(onSelectPersona).toHaveBeenCalledTimes(1)
    expect(onSelectPersona).toHaveBeenCalledWith(id)
  })

  it('navigates across role previews with ArrowDown / ArrowUp without committing', async () => {
    const user = userEvent.setup()
    const onSelectPersona = vi.fn()
    render(<RoleHomeView onSelectPersona={onSelectPersona} onSkip={vi.fn()} />)
    const first = screen.getByRole('button', { name: PERSONAS.executive.label })
    first.focus()
    await user.keyboard('{ArrowDown}')
    expect(onSelectPersona).not.toHaveBeenCalled()
    expect(screen.getAllByText(FIRST_WIN_COPY.grc).length).toBeGreaterThan(0)
  })

  it('calls onSkip when "Show me everything" is clicked, without touching onSelectPersona', async () => {
    const user = userEvent.setup()
    const onSkip = vi.fn()
    const onSelectPersona = vi.fn()
    render(<RoleHomeView onSelectPersona={onSelectPersona} onSkip={onSkip} />)
    await user.click(screen.getByRole('button', { name: 'Show me everything' }))
    expect(onSkip).toHaveBeenCalledTimes(1)
    expect(onSelectPersona).not.toHaveBeenCalled()
  })

  it('offers an Explore PQC World bridge linking to /world', () => {
    render(<RoleHomeView onSelectPersona={vi.fn()} onSkip={vi.fn()} />)
    const worldLink = screen.getByRole('link', {
      name: 'Explore PQC World — interactive globe and city map',
    })
    expect(worldLink).toHaveAttribute('href', '/world')
  })
})
