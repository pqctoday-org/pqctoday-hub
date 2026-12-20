// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ToolFrame } from './tool/ToolFrame'

const slots = { T1: <h1>Tool</h1>, T5: <p>Setup</p>, T9: <p>Panel</p> }

describe('the tool frame stacks a Workbench by its own width', () => {
  it('a full playground is a container and stacks below 900 px of its own width', () => {
    render(<ToolFrame archetype="fullPlayground" slots={slots} />)
    const frame = screen.getByText('Panel').closest('[data-tool-frame]')!
    expect(frame.className).toContain('@container')
    const grid = screen.getByText('Panel').closest('[data-tool-slot="T9"]')!.parentElement!
    expect(grid.className).toContain('grid-cols-1')
    expect(grid.className).toContain('@[900px]:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]')
    expect(grid.className).not.toContain('lg:grid-cols')
  })

  it('every other archetype puts the panel beside the tool only when its own area is 1000 px wide', () => {
    render(<ToolFrame archetype="cryptoLab" slots={slots} />)
    const frame = screen.getByText('Panel').closest('[data-tool-frame]')!
    expect(frame.className).toContain('@container')
    const grid = screen.getByText('Panel').closest('[data-tool-slot="T9"]')!.parentElement!
    expect(grid.className).toContain('@[1000px]:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]')
    expect(grid.className).not.toContain('lg:grid-cols')
  })
})
