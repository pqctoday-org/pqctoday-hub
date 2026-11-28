// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { SimConceptPeek } from './SimConceptPeek'
import { EXEC_TOUR_CONCEPTS } from './execTourConfig'

const hndl = EXEC_TOUR_CONCEPTS.hndl

describe('SimConceptPeek', () => {
  it('renders nothing for an empty concept list', () => {
    const { container } = render(<SimConceptPeek concepts={[]} />)
    expect(container.firstChild).toBeNull()
  })

  it('renders the concept title and body (resolved via GUIDED_DEFS)', () => {
    render(<SimConceptPeek concepts={[hndl]} />)
    expect(screen.getByTestId('concept-peek-hndl')).toBeInTheDocument()
    expect(screen.getByText(hndl.title)).toBeInTheDocument()
  })

  it('calls onDismiss with the concept id when the dismiss button is clicked', () => {
    const onDismiss = vi.fn()
    render(<SimConceptPeek concepts={[hndl]} onDismiss={onDismiss} />)
    fireEvent.click(screen.getByLabelText(`Dismiss ${hndl.title} tip`))
    expect(onDismiss).toHaveBeenCalledWith('hndl')
  })

  it('omits the dismiss button when onDismiss is not provided', () => {
    render(<SimConceptPeek concepts={[hndl]} />)
    expect(screen.queryByLabelText(`Dismiss ${hndl.title} tip`)).toBeNull()
  })

  it('calls onLearnMore with the mapped module id when clicked', () => {
    const onLearnMore = vi.fn()
    render(<SimConceptPeek concepts={[hndl]} onLearnMore={onLearnMore} />)
    fireEvent.click(screen.getByText('Learn more →'))
    expect(onLearnMore).toHaveBeenCalledWith('quantum-threats')
  })

  it('floats as a fixed card by default', () => {
    render(<SimConceptPeek concepts={[hndl]} />)
    const wrap = screen.getByTestId('concept-peek-hndl').parentElement!
    expect(wrap).toHaveAttribute('data-concept-peek-placement', 'floating')
    expect(wrap.className).toMatch(/\bfixed\b/)
  })

  it('inline placement is an ordinary card in the page flow (never covers the Phase journey)', () => {
    const onDismiss = vi.fn()
    render(<SimConceptPeek concepts={[hndl]} onDismiss={onDismiss} placement="inline" />)
    const card = screen.getByTestId('concept-peek-hndl')
    const wrap = card.parentElement!
    expect(wrap).toHaveAttribute('data-concept-peek-placement', 'inline')
    expect(wrap.className).not.toMatch(/\bfixed\b/)
    expect(wrap.getAttribute('style')).toBeNull()
    expect(card.className).toMatch(/overflow-y-auto/)
    fireEvent.click(screen.getByLabelText(`Dismiss ${hndl.title} tip`))
    expect(onDismiss).toHaveBeenCalledWith('hndl')
  })

  it('omits the learn-more link when onLearnMore is not provided', () => {
    render(<SimConceptPeek concepts={[hndl]} />)
    expect(screen.queryByText('Learn more →')).toBeNull()
  })
})
