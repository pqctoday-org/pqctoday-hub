// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { LanguageEcosystemComparator } from './LanguageEcosystemComparator'

const filter = (name: string) => {
  fireEvent.click(screen.getByRole('button', { name: /Memory Safety:/ }))
  fireEvent.click(screen.getByRole('option', { name }))
}

describe('Recorded language memory-model filters', () => {
  it('offers only represented categories and keeps Python in its existing GC classification', () => {
    render(
      <MemoryRouter>
        <LanguageEcosystemComparator />
      </MemoryRouter>
    )
    fireEvent.click(screen.getByRole('button', { name: /Memory Safety:/ }))
    expect(
      screen.queryByRole('option', { name: /Python|Reference counted/ })
    ).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('option', { name: 'Garbage collected' }))
    expect(screen.getByRole('button', { name: 'Python details' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Rust details' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Python details' }))
    fireEvent.click(screen.getByRole('button', { name: 'Compare Mode' }))
    filter('Ownership')
    expect(screen.getByRole('button', { name: 'Rust details' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Compare (0/3)' })).toBeInTheDocument()
    filter('Manual')
    expect(screen.getByRole('button', { name: 'C++ details' })).toBeInTheDocument()
    filter('Compile-time')
    expect(screen.getByRole('button', { name: 'Zig details' })).toBeInTheDocument()
    filter('All')
    expect(screen.getByRole('button', { name: 'Python details' })).toHaveAttribute(
      'aria-expanded',
      'true'
    )
    expect(screen.getByRole('button', { name: 'Rust details' })).toHaveAttribute(
      'aria-expanded',
      'false'
    )
    expect(screen.getByText(/category recorded for each catalogue entry/)).toBeInTheDocument()
  })
})
