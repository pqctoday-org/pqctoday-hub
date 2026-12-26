// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { CommandPalette } from './CommandPalette'

function renderPalette() {
  return render(
    <MemoryRouter>
      <CommandPalette isOpen onClose={() => undefined} />
    </MemoryRouter>
  )
}

describe('CommandPalette — input type-field grammar class (iOS Safari auto-zoom fix)', () => {
  it('uses the shared type-field token (16px on phones to prevent iOS Safari zoom, 14px on md+)', () => {
    renderPalette()
    const input = screen.getByRole('combobox', { name: 'Search' })
    expect(input.className).toContain('type-field')
    expect(input.className).not.toContain('text-sm')
    expect(input.className).not.toContain('text-base')
  })
})
