// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { ChainDepthChoice, GroupChoices, MessageView, PartyLens } from './PartyChoices'

describe('PartyChoices', () => {
  it('draws key exchange groups as check chips and puts a newly chosen group last in the party list', () => {
    const onChange = vi.fn()
    render(<GroupChoices side="client" value={['X25519MLKEM768', 'X25519']} onChange={onChange} />)
    expect(screen.getByRole('button', { name: /^X25519$/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: /^P-256$/ })).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(screen.getByRole('button', { name: /^P-256$/ }))
    expect(onChange).toHaveBeenCalledWith(['X25519MLKEM768', 'X25519', 'P-256'])
  })

  it('removes a group turned off and keeps the others in place', () => {
    const onChange = vi.fn()
    render(<GroupChoices side="server" value={['X25519MLKEM768', 'X25519']} onChange={onChange} />)
    fireEvent.click(screen.getByRole('button', { name: /^X25519$/ }))
    expect(onChange).toHaveBeenCalledWith(['X25519MLKEM768'])
  })

  it('names the Form and Config views of a party and reports the one chosen', () => {
    const onChange = vi.fn()
    render(<PartyLens side="client" value="ui" onChange={onChange} />)
    expect(screen.getByRole('radio', { name: 'Form' })).toHaveAttribute('aria-checked', 'true')
    fireEvent.click(screen.getByRole('radio', { name: 'Config' }))
    expect(onChange).toHaveBeenCalledWith('raw')
  })

  it('offers received messages as text or hex', () => {
    const onChange = vi.fn()
    render(<MessageView side="server" value="text" onChange={onChange} />)
    fireEvent.click(screen.getByRole('radio', { name: 'Hex' }))
    expect(onChange).toHaveBeenCalledWith('hex')
  })

  it('switches sample chain depth between 3-tier and 2-tier', () => {
    const onChange = vi.fn()
    render(<ChainDepthChoice side="server" value="3-tier" onChange={onChange} />)
    expect(screen.getByRole('radio', { name: /3-tier/i })).toHaveAttribute('aria-checked', 'true')
    fireEvent.click(screen.getByRole('radio', { name: /2-tier/i }))
    expect(onChange).toHaveBeenCalledWith('2-tier')
  })
})
