// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ToolExercise } from './ToolExercise'

describe('ToolExercise', () => {
  it('renders nothing for reference routes without an exercise (/faq, /threats, /business)', () => {
    for (const route of ['/faq', '/threats', '/business']) {
      const { container, unmount } = render(<ToolExercise family="page" toolId={route} />)
      expect(container.firstChild, route).toBeNull()
      unmount()
    }
  })

  it('omits the "Run or change the tool above" prompt on page-level exercises while keeping it on playground tools', () => {
    const { unmount } = render(<ToolExercise family="page" toolId="/compliance" />)
    expect(screen.getByTestId('tool-exercise')).toBeInTheDocument()
    expect(screen.queryByText(/or change the tool above/i)).toBeNull()
    unmount()

    render(<ToolExercise family="playground" toolId="hybrid-encrypt" />)
    expect(screen.getByText(/or change the tool above/i)).toBeInTheDocument()
  })
})
