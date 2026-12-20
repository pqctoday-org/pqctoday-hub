// SPDX-License-Identifier: AGPL-3.0-only
import { beforeEach, describe, expect, it } from 'vitest'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { usePersonaStore } from '../../../store/usePersonaStore'
import { useLearnDepthStore } from '../../../store/useLearnDepthStore'
import { ModuleVisualTab } from './ModuleVisualTab'

const sha16 = (path: string) =>
  createHash('sha256').update(readFileSync(path)).digest('hex').slice(0, 16)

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

beforeEach(() => {
  usePersonaStore.setState({ selectedPersona: null, experienceLevel: null })
  useLearnDepthStore.getState().resetOverride()
})

describe('corrected AI infographic cache identity', () => {
  it('uses the corrected image revision in the figure and the picture dialog', () => {
    const rev = sha16('public/images/infographics/pqcstd_ai-security-pqc.webp')
    const corrected = `/images/infographics/pqcstd_ai-security-pqc.webp?v=${rev}`
    render(view('ai-security-pqc'))
    fireEvent.click(screen.getByRole('radio', { name: 'Technical' }))
    expect(imageSources()).toEqual([corrected])
    expect(corrected).not.toBe('/images/infographics/pqcstd_ai-security-pqc.webp?v=pqcstd_v4')
    fireEvent.click(screen.getByRole('button', { name: 'Open infographic full size' }))
    expect(imageSources()).toEqual([corrected, corrected])
    fireEvent.click(screen.getAllByRole('button', { name: 'Close picture' }).at(-1)!)
    expect(imageSources()).toEqual([corrected])
  })

  it('preserves other modules and resets the URL when the module changes', () => {
    const agilityUrl = `/images/infographics/pqcnontech_crypto-agility.webp?v=${sha16('public/images/infographics/pqcnontech_crypto-agility.webp')}`
    const aiUrl = `/images/infographics/pqcnontech_ai-security-pqc.webp?v=${sha16('public/images/infographics/pqcnontech_ai-security-pqc.webp')}`
    const { rerender } = render(view('crypto-agility'))
    expect(imageSources()).toEqual([agilityUrl])
    rerender(view('ai-security-pqc'))
    expect(imageSources()).toEqual([aiUrl])
    rerender(view('crypto-agility'))
    expect(imageSources()).toEqual([agilityUrl])
  })
})

describe('corrected MTC authentication-component infographic cache identity', () => {
  it('uses the actual corrected bitmap identity in the figure and the picture dialog', () => {
    const revision = sha16('public/images/infographics/pqcstd_merkle-tree-certs.webp')
    const corrected = `/images/infographics/pqcstd_merkle-tree-certs.webp?v=${revision}`
    render(view('merkle-tree-certs'))
    fireEvent.click(screen.getByRole('radio', { name: 'Technical' }))
    expect(imageSources()).toEqual([corrected])
    expect(imageSources()).not.toContain(
      '/images/infographics/pqcstd_merkle-tree-certs.webp?v=pqcstd_v4'
    )
    fireEvent.click(screen.getByRole('button', { name: 'Open infographic full size' }))
    expect(imageSources()).toEqual([corrected, corrected])
    fireEvent.click(screen.getAllByRole('button', { name: 'Close picture' }).at(-1)!)
    expect(imageSources()).toEqual([corrected])
  })
})

describe('dual Technical / Plain-Language poster switcher', () => {
  it('defaults to Plain-Language for every role and lets any user switch to Technical', () => {
    const techUrl = `/images/infographics/pqcstd_pqc-101.webp?v=${sha16('public/images/infographics/pqcstd_pqc-101.webp')}`
    const plainUrl = `/images/infographics/pqcnontech_pqc-101.webp?v=${sha16('public/images/infographics/pqcnontech_pqc-101.webp')}`

    usePersonaStore.setState({ selectedPersona: 'executive', experienceLevel: null })
    const { unmount } = render(view('pqc-101'))
    expect(imageSources()).toEqual([plainUrl])
    fireEvent.click(screen.getByRole('radio', { name: 'Technical' }))
    expect(imageSources()).toEqual([techUrl])
    fireEvent.click(screen.getByRole('button', { name: 'Reset to default' }))
    expect(imageSources()).toEqual([plainUrl])
    unmount()

    usePersonaStore.setState({ selectedPersona: 'grc', experienceLevel: null })
    const { unmount: unmountGrc } = render(view('pqc-101'))
    expect(imageSources()).toEqual([plainUrl])
    unmountGrc()

    usePersonaStore.setState({ selectedPersona: 'developer', experienceLevel: 'expert' })
    render(view('pqc-101'))
    expect(imageSources()).toEqual([plainUrl])
    fireEvent.click(screen.getByRole('radio', { name: 'Technical' }))
    expect(imageSources()).toEqual([techUrl])
    fireEvent.click(screen.getByRole('radio', { name: 'Plain-Language' }))
    expect(imageSources()).toEqual([plainUrl])
  })
})
