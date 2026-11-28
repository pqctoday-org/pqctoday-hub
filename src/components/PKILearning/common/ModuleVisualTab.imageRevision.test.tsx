// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { ModuleVisualTab } from './ModuleVisualTab'

const imageSources = () =>
  screen
    .getAllByRole('img')
    .map((image) => image.getAttribute('src'))
    .filter((src) => src?.startsWith('/images/infographics/'))
const view = (moduleId: string) => (
  <MemoryRouter>
    <ModuleVisualTab moduleId={moduleId} />
  </MemoryRouter>
)

describe('corrected AI infographic cache identity', () => {
  it('uses the corrected image revision in the figure and the picture dialog', () => {
    render(view('ai-security-pqc'))
    const corrected = '/images/infographics/pqcstd_ai-security-pqc.png?v=65181ab040311ff4'
    expect(imageSources()).toEqual([corrected])
    expect(corrected).not.toBe('/images/infographics/pqcstd_ai-security-pqc.png?v=pqcstd_v4')
    fireEvent.click(screen.getByRole('button', { name: 'Open infographic full size' }))
    expect(imageSources()).toEqual([corrected, corrected])
    fireEvent.click(screen.getAllByRole('button', { name: 'Close infographic' }).at(-1)!)
    expect(imageSources()).toEqual([corrected])
  })

  it('preserves other modules and resets the URL when the module changes', () => {
    const { rerender } = render(view('crypto-agility'))
    expect(imageSources()).toEqual(
      Array(1).fill('/images/infographics/pqcstd_crypto-agility.png?v=pqcstd_v4')
    )
    rerender(view('ai-security-pqc'))
    expect(imageSources()).toEqual(
      Array(1).fill('/images/infographics/pqcstd_ai-security-pqc.png?v=65181ab040311ff4')
    )
    rerender(view('crypto-agility'))
    expect(imageSources()).toEqual(
      Array(1).fill('/images/infographics/pqcstd_crypto-agility.png?v=pqcstd_v4')
    )
  })
})

describe('corrected MTC authentication-component infographic cache identity', () => {
  it('uses the actual corrected bitmap identity in the figure and the picture dialog', () => {
    const revision = createHash('sha256')
      .update(readFileSync('public/images/infographics/pqcstd_merkle-tree-certs.png'))
      .digest('hex')
      .slice(0, 16)
    const corrected = `/images/infographics/pqcstd_merkle-tree-certs.png?v=${revision}`
    render(view('merkle-tree-certs'))
    expect(imageSources()).toEqual([corrected])
    expect(imageSources()).not.toContain(
      '/images/infographics/pqcstd_merkle-tree-certs.png?v=pqcstd_v4'
    )
    fireEvent.click(screen.getByRole('button', { name: 'Open infographic full size' }))
    expect(imageSources()).toEqual([corrected, corrected])
    fireEvent.click(screen.getAllByRole('button', { name: 'Close infographic' }).at(-1)!)
    expect(imageSources()).toEqual([corrected])
  })
})
