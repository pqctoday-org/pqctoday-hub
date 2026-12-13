// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable testing-library/no-container -- the chip, slot and verdict marks are data attributes, not roles */
import { describe, expect, it, vi } from 'vitest'
import { EDUCATION_NOTICE } from '@/data/educationNotice'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import * as React from 'react'
import { useToolSession } from './toolSession'
import { PlaygroundToolFrame, splitFirstSentence } from './PlaygroundToolFrame'
import { groupPkcs11Calls } from './pkcs11Calls'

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
    renderFrame('firmware-signing')
    // The header carries a role-decision line distinct from the brief's "What you will do" step.
    expect(
      screen.getByText(
        'Your decision: how Sample tool behaves on sample inputs and what capabilities to require in your own tools.'
      )
    ).toBeVisible()
    expect(screen.getByText('Do the first thing.')).toBeVisible()
    fireEvent.click(screen.getByText('More', { exact: false, selector: 'summary' }))
    expect(screen.getByText('Deterministic demonstration')).toBeVisible()
  })

  it('copies the education notice and the actual run summary together', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    const original = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
    try {
      renderFrame('slh-dsa')
      fireEvent.click(screen.getByRole('button', { name: /Copy summary/i }))
      await waitFor(() =>
        expect(writeText).toHaveBeenCalledWith(expect.stringContaining(EDUCATION_NOTICE))
      )
      expect(writeText).toHaveBeenCalledWith(expect.stringContaining('Sample tool'))
    } finally {
      if (original) Object.defineProperty(navigator, 'clipboard', original)
      else Reflect.deleteProperty(navigator, 'clipboard')
    }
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
    const capabilities = screen.getByRole('button', {
      name: /Production tool capabilities and verification/,
    })
    expect(capabilities).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(capabilities)
    expect(screen.getByTestId('playground-capability-banner')).toBeVisible()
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

  it('the PKCS#11 panel filters calls by origin and keeps the counts of everything the engine recorded', () => {
    const clearLog = vi.fn()
    const entry = (id: number, fn: string, origin?: string) => ({
      id,
      timestamp: '10:00:0' + id,
      fn,
      args: 'a' + id,
      rvHex: '0x00000000',
      rvName: 'CKR_OK',
      ms: 1,
      ok: true,
      origin,
    })
    function Publisher() {
      const session = useToolSession()
      React.useEffect(() => {
        session?.publishHsm('t', {
          clearLog,
          log: [
            entry(4, 'C_Sign', 'operate:sign'),
            entry(3, 'C_DeriveKey', 'build:acvp'),
            entry(2, 'C_EncapsulateKey', 'learn'),
            entry(1, 'C_Login', 'setup'),
          ],
          keys: [],
          phase: 'session_open',
          engine: 'rust',
          error: null,
        })
      }, [session])
      return null
    }
    const { container } = render(
      <MemoryRouter initialEntries={['/playground/slh-dsa?panel=calls']}>
        <PlaygroundToolFrame
          routeKey="slh-dsa"
          name="Sample tool"
          category="HSM / PKCS#11"
          brief={{ whatYouWillDo: 'Do the first thing. Then the second thing.' }}
        >
          <Publisher />
        </PlaygroundToolFrame>
      </MemoryRouter>
    )
    const panel = container.querySelector('[data-pkcs11-panel]') as HTMLElement
    expect(panel).not.toBeNull()
    expect(screen.getByText('4 calls · 3 cryptographic')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Build' }))
    expect(screen.getByText('1 calls · 1 cryptographic')).toBeInTheDocument()
    expect(screen.queryByText('C_Sign')).toBeNull()
    expect(screen.getByRole('button', { name: 'C_DeriveKey' })).toBeInTheDocument()
    // The frame's own counts stay what the engine recorded.
    expect(container.querySelector('[data-testid="pkcs11-frame"]')).toHaveAttribute(
      'data-pkcs11-calls',
      '4'
    )
    fireEvent.click(screen.getByRole('button', { name: 'Setup' }))
    expect(screen.getByText('C_Login')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'All' }))
    expect(screen.getByText('4 calls · 3 cryptographic')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Copy displayed calls' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Clear call log' }))
    expect(clearLog).toHaveBeenCalledOnce()
  })
})
