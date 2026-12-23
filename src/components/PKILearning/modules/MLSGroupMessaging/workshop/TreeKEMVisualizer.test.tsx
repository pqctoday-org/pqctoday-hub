// SPDX-License-Identifier: AGPL-3.0-only
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { TreeKEMVisualizer } from './TreeKEMVisualizer'

const REKEYED = 'svg [fill="hsl(var(--primary))"]'
const click = (name: RegExp) => fireEvent.click(screen.getByRole('button', { name }))
/** Labels drawn on the highlighted nodes ('' for an unnamed internal node). */
const lit = (container: HTMLElement) =>
  Array.from(container.querySelectorAll(REKEYED), (n) => n.parentElement?.textContent ?? '')

describe('TreeKEM visualizer: which nodes a Commit re-keys', () => {
  afterEach(() => vi.restoreAllMocks())

  it('lights the committer path, not the new leaf, when a member is added', () => {
    const { container } = render(<TreeKEMVisualizer />)
    click(/add/i)
    expect(lit(container)).toEqual(['root', '', 'Ali'])
  })

  it('skips a node with nobody on the other side', () => {
    const { container } = render(<TreeKEMVisualizer />)
    click(/add/i) // three members: the third has no sibling
    vi.spyOn(Math, 'random').mockReturnValue(0.99)
    click(/update/i)
    expect(lit(container)).toEqual(['root', 'M3'])
  })

  it('re-keys the remaining committer path after a removal', () => {
    const { container } = render(<TreeKEMVisualizer />)
    click(/add/i)
    click(/remove/i)
    expect(lit(container)).toEqual(['root', 'Ali'])
  })
})
