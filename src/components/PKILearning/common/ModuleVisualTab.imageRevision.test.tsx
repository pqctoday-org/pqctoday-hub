// SPDX-License-Identifier: AGPL-3.0-only
import { beforeEach, describe, expect, it } from 'vitest'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { usePersonaStore } from '../../../store/usePersonaStore'
import { ModuleVisualTab } from './ModuleVisualTab'
import { infographicSrc } from './curiousSummaryData'

const sha16 = (path: string) =>
  createHash('sha256').update(readFileSync(path)).digest('hex').slice(0, 16)

const view = (moduleId: string) => (
  <MemoryRouter>
    <ModuleVisualTab moduleId={moduleId} />
  </MemoryRouter>
)

beforeEach(() => {
  usePersonaStore.setState({ selectedPersona: null, experienceLevel: null })
})

describe('infographicSrc cache identity & native Visual Brief depth switcher', () => {
  it('computes the corrected sha256-derived revision URLs in curiousSummaryData', () => {
    const aiRev = sha16('public/images/infographics/pqcstd_ai-security-pqc.png')
    expect(infographicSrc('ai-security-pqc', 'technical')).toBe(
      `/images/infographics/pqcstd_ai-security-pqc.png?v=${aiRev}`
    )
    const mtcRev = sha16('public/images/infographics/pqcstd_merkle-tree-certs.png')
    expect(infographicSrc('merkle-tree-certs', 'technical')).toBe(
      `/images/infographics/pqcstd_merkle-tree-certs.png?v=${mtcRev}`
    )
  })

  it('defaults the native Visual Brief to Plain-Language and switches cleanly to Technical', () => {
    usePersonaStore.setState({ selectedPersona: 'executive', experienceLevel: null })
    render(view('pqc-101'))
    expect(screen.getByRole('radio', { name: 'Plain-Language' })).toHaveAttribute(
      'aria-checked',
      'true'
    )
    expect(screen.getByTestId('native-visual-schematic')).toHaveTextContent(
      'TODAY’S PUBLIC-KEY CRYPTO'
    )
    fireEvent.click(screen.getByRole('radio', { name: 'Technical' }))
    expect(screen.getByRole('radio', { name: 'Technical' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByTestId('native-visual-schematic')).toHaveTextContent(
      'ASYMMETRIC EXPOSURE (SHOR)'
    )
  })
})
