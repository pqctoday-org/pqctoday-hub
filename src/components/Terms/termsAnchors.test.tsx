// SPDX-License-Identifier: AGPL-3.0-only
// Terms as a page of prose (handoff 5.2 row 20): `#<slug of the numbered heading>` anchors, with the
// old `#terms-<slug>` addresses still landing on their section.
import { beforeAll, describe, expect, it } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import { TermsView } from './TermsView'

beforeAll(() => {
  Element.prototype.scrollIntoView = () => undefined
})

function Where() {
  const l = useLocation()
  return <output data-testid="where">{l.hash}</output>
}

const open = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <TermsView />
      <Where />
    </MemoryRouter>
  )

describe('Terms anchors', () => {
  it('has one H1, and every numbered section is an anchor named by its heading', () => {
    open('/terms')
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(document.getElementById('4-export-compliance-and-sanctions')).not.toBeNull()
    expect(document.getElementById('10-privacy-and-analytics')).not.toBeNull()
    expect(document.querySelectorAll('section[id]').length).toBeGreaterThanOrEqual(13)
  })

  it('sends an old #terms-<slug> address to the new anchor', async () => {
    open('/terms#terms-privacy-analytics')
    await waitFor(() =>
      expect(screen.getByTestId('where')).toHaveTextContent('#10-privacy-and-analytics')
    )
  })
})
