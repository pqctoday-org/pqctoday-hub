// SPDX-License-Identifier: AGPL-3.0-only
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AgentAuthDesigner } from './AgentAuthDesigner'

describe('credential lifetime wording', () => {
  it('writes a 24-hour lifetime as "1 day"', () => {
    render(<AgentAuthDesigner />)
    fireEvent.click(screen.getByRole('button', { name: 'Agent:' }))
    fireEvent.click(screen.getByRole('option', { name: 'Multi-Agent Coordinator' }))
    expect(screen.getByText('1 day')).toBeInTheDocument()
  })
})
