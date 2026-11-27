// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { StepStrip } from '@/components/grammar'

describe('StepStrip wrapper', () => {
  it('is positioned, so a finished step\'s hidden "(done)" word stays inside the scroller', () => {
    render(
      <StepStrip
        label="Steps"
        steps={[
          { id: 'a', label: 'Alpha' },
          { id: 'b', label: 'Beta' },
        ]}
        currentId="b"
        doneIds={['a']}
      />
    )
    const wrapper = screen.getByRole('list', { name: 'Steps' }).parentElement
    expect(wrapper).toHaveClass('relative')
    expect(wrapper).toHaveClass('overflow-x-auto')
    expect(wrapper).toContainElement(screen.getByText('(done)'))
  })

  it('keeps the vertical strip unscrolled', () => {
    render(
      <StepStrip
        label="Steps"
        steps={[{ id: 'a', label: 'Alpha' }]}
        currentId="a"
        orientation="vertical"
      />
    )
    expect(screen.getByRole('list', { name: 'Steps' }).parentElement).not.toHaveClass(
      'overflow-x-auto'
    )
  })
})
