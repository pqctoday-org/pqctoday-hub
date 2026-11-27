// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable testing-library/no-container -- the chip, slot and verdict marks are data attributes, not roles */
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { PlaygroundToolFrame, groupPkcs11Calls, splitFirstSentence } from './PlaygroundToolFrame'

const renderFrame = (routeKey: string, search = '') =>
  render(
    <MemoryRouter initialEntries={[`/playground/${routeKey}${search}`]}>
      <PlaygroundToolFrame
        routeKey={routeKey}
        name="Sample tool"
        category="HSM / PKCS#11"
        brief={{ whatYouWillDo: 'Do the first thing. Then the second thing.' }}
      >
        <p>tool body</p>
      </PlaygroundToolFrame>
    </MemoryRouter>
  )

describe('PlaygroundToolFrame', () => {
  it('draws one H1 that is the tool name and exactly one How-it-runs chip', () => {
    const { container } = renderFrame('slh-dsa')
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Sample tool')
    expect(container.querySelectorAll('[data-chip-family="howItRuns"]')).toHaveLength(1)
    expect(screen.getByText('tool body')).toBeInTheDocument()
  })

  it('keeps the first sentence whole and moves the rest under More', () => {
    expect(splitFirstSentence('One thing. Two things. Three.')).toEqual({
      first: 'One thing.',
      rest: 'Two things. Three.',
    })
    expect(splitFirstSentence('No stop here')).toEqual({ first: 'No stop here', rest: '' })
    renderFrame('slh-dsa')
    expect(screen.getByText('Do the first thing.')).toBeVisible()
  })

  it('offers "Download run record (JSON)" on a tool that runs', () => {
    renderFrame('slh-dsa')
    fireEvent.click(screen.getByRole('button', { name: /Download/ }))
    expect(screen.getByRole('menuitem', { name: 'Download run record (JSON)' })).toBeInTheDocument()
  })

  it('has no record bar and no engine host on a sandbox scenario', () => {
    const { container } = renderFrame('sbx-tls')
    expect(container.querySelector('[data-slot-part="export-bar"]')).toBeNull()
    expect(container.querySelector('[data-tool-slot="T3"]')).toBeNull()
    expect(container.querySelector('[data-tool-frame="sandboxScenario"]')).not.toBeNull()
    expect(screen.getByText('tool body')).toBeInTheDocument()
  })

  it('groups PKCS#11 calls by function with their count', () => {
    const rows = groupPkcs11Calls([
      { fn: 'C_Sign', rvName: 'CKR_OK' },
      { fn: 'C_Sign', rvName: 'CKR_OK' },
      { fn: 'C_Login', rvName: 'CKR_OK' },
      { fn: 'step', rvName: '', isStepHeader: true },
    ])
    expect(rows).toEqual([
      { fn: 'C_Sign', returned: 'CKR_OK', count: 2, cryptographic: true },
      { fn: 'C_Login', returned: 'CKR_OK', count: 1, cryptographic: false },
    ])
  })
})
