// SPDX-License-Identifier: AGPL-3.0-only
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { EmbedProvider } from '../../../../../embed/EmbedProvider'
import { SbomFormatExplorer } from './SbomFormatExplorer'
import { SbomModule } from '../index'

describe('SBOM format explorer examples', () => {
  it('uses the declared license field and labels relationship scope', () => {
    render(<SbomFormatExplorer />)
    const spdx = screen.getByText(/SPDX 2\.3 package entry/).parentElement?.querySelector('pre')
    expect(spdx?.textContent).toContain('"licenseDeclared": "MIT"')
    expect(spdx?.textContent).not.toContain('licenseConcluded')
  })

  it('labels the mapping as an example rather than a conformance result', () => {
    render(<SbomFormatExplorer />)
    expect(
      screen.getByRole('heading', { name: /Example mappings for ten minimum elements/ })
    ).toBeVisible()
  })

  it('names an organization as SBOM author and the generator as the tool', () => {
    render(<SbomFormatExplorer />)
    expect(screen.getByText(/^Author:/)).toHaveTextContent('Example Payments Ltd')
    expect(screen.getByText(/^Author:/)).not.toHaveTextContent('cdxgen')
    expect(screen.getByText(/^cdxgen/)).toHaveTextContent('cdxgen, 10.4.0')
  })

  it('carries the excerpt and conformance limits in the step frame', async () => {
    window.history.pushState({}, '', '/learn/sbom?tab=workshop')
    render(
      <EmbedProvider>
        <MemoryRouter initialEntries={['/learn/sbom?tab=workshop']}>
          <SbomModule />
        </MemoryRouter>
      </EmbedProvider>
    )
    const frame = await screen.findByLabelText('What this shows and its limits')
    expect(frame).toHaveTextContent(/illustrative excerpts of one sample component/)
    expect(frame).toHaveTextContent(/not a CISA conformance check/)
    window.history.pushState({}, '', '/')
  })
})
