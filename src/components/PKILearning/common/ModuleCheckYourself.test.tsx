// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { MemoryRouter } from 'react-router'
import ModuleCheckYourself from './ModuleCheckYourself'

describe('Exercises tab: the lesson questions in Check yourself', () => {
  it('asks one question at a time: choose, Check answer, then the explanation', () => {
    render(
      <MemoryRouter>
        <ModuleCheckYourself moduleId="tls-basics" />
      </MemoryRouter>
    )
    expect(screen.getAllByLabelText('Check yourself')).toHaveLength(1)
    expect(screen.getByText(/^Question 1 of \d+$/)).toBeInTheDocument()
    // nothing is said before the learner checks
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    const checkBox = screen.getAllByRole('radio')[0] ?? screen.getAllByRole('checkbox')[0]
    fireEvent.click(checkBox)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Check answer' }))
    expect(screen.getByRole('status')).toHaveTextContent(/Correct\.|Not quite\./)
  })

  it('shows nothing for a lesson without questions', () => {
    const { container } = render(
      <MemoryRouter>
        <ModuleCheckYourself moduleId="no-such-lesson" />
      </MemoryRouter>
    )
    expect(container).toBeEmptyDOMElement()
  })
})
