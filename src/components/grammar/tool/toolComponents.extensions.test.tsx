// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable testing-library/no-container -- the chip, slot and verdict marks are data attributes, not roles */
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import {
  EngineBar,
  KnownAnswerTable,
  OperationLog,
  PageHeader,
  RoleButton,
  TamperTest,
  WizardFooter,
} from '..'

describe('known-answer table', () => {
  const rows = [
    { id: 'a', status: 'Pass', check: 'Sign', algorithm: 'ML-DSA-65', source: 'FIPS 204' },
    {
      id: 'b',
      status: 'Warning',
      check: 'Verify',
      algorithm: 'ML-KEM-768',
      source: 'FIPS 203',
      sourceHref: 'https://example.org/fips203',
      rawStatus: 'skip',
    },
    { id: 'c', status: 'Fail', check: 'Hash', algorithm: 'SHA-256', source: 'FIPS 180-4' },
  ] as const

  it('counts passes against the checks that ran, and names the ones not tested', () => {
    render(<KnownAnswerTable rows={[...rows]} />)
    expect(screen.getByTestId('kat-pass-count')).toHaveTextContent('1 of 2 passed')
    expect(screen.getByTestId('kat-skip-count')).toHaveTextContent('1 not tested')
  })

  it('keeps the caller word on the status cell and links a source', () => {
    render(<KnownAnswerTable rows={[...rows]} />)
    const cells = screen.getAllByTestId('kat-status')
    expect(cells.map((c) => c.getAttribute('data-status'))).toEqual(['pass', 'skip', 'fail'])
    expect(screen.getByRole('link', { name: 'FIPS 203' })).toHaveAttribute(
      'href',
      'https://example.org/fips203'
    )
  })

  it('uses only the verdict words', () => {
    const { container } = render(<KnownAnswerTable rows={[...rows]} />)
    const words = [...container.querySelectorAll('[data-verdict]')].map((e) =>
      e.getAttribute('data-verdict')
    )
    expect(words).toEqual(['Pass', 'Warning', 'Fail'])
  })
})

describe('tamper test', () => {
  it('always has exactly three rows, run or not', () => {
    const { rerender } = render(<TamperTest changed="byte 3 of the signature" result={null} />)
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
    rerender(
      <TamperTest
        changed="byte 3 of the signature"
        result={{ before: true, tampered: false, restored: true }}
      />
    )
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
    expect(screen.getByText('Rejected as expected')).toBeInTheDocument()
  })
})

describe('operation log', () => {
  it('shows skipped and running lines, keeps the caller word, and is a polite log', () => {
    render(
      <OperationLog
        entries={[
          { id: '1', status: 'skipped', rawStatus: 'skipped', label: 'Not run' },
          { id: '2', status: 'running', rawStatus: 'pending', label: 'Signing', durationMs: 12 },
        ]}
      />
    )
    const log = screen.getByRole('log')
    expect(log).toHaveAttribute('aria-live', 'polite')
    expect(log).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('progressbar', { name: 'Operation in progress' })).toBeInTheDocument()
    expect(log.querySelector('[data-operation-status="skipped"]')).not.toBeNull()
    expect(screen.getByText('12 ms')).toBeInTheDocument()
  })
})

describe('wizard footer', () => {
  it('names the step own verb, shows running, and can hide Next until the step ran', () => {
    const onRun = vi.fn()
    const { rerender } = render(
      <WizardFooter
        step={2}
        total={4}
        onNext={vi.fn()}
        onRunStep={onRun}
        runLabel="Generate keys"
        hideNext
      />
    )
    expect(screen.getByText('Step 2 of 4')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Next step' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Generate keys' }))
    expect(onRun).toHaveBeenCalledTimes(1)
    rerender(
      <WizardFooter step={2} total={4} onNext={vi.fn()} onRunStep={onRun} running nextDisabled />
    )
    expect(screen.getByRole('button', { name: 'Running…' })).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('button', { name: 'Next step' })).toBeDisabled()
  })

  it('says Finish once, on the last step', () => {
    render(<WizardFooter step={3} total={3} onNext={vi.fn()} />)
    expect(screen.getByRole('button', { name: 'Finish' })).toBeInTheDocument()
  })
})

describe('engine bar and page header extensions', () => {
  it('draws the extra node beside the status', () => {
    render(
      <EngineBar
        status="Engine · session open"
        usingBrowserHsm
        onUseBrowserHsm={vi.fn()}
        extra={<RoleButton>Try again</RoleButton>}
      />
    )
    expect(screen.getByRole('status')).toHaveTextContent('Engine · session open')
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
    expect(screen.getByRole('switch', { name: 'Use the browser HSM' })).toBeChecked()
  })

  it('shows meta under the title and links Hub paths inside the app', () => {
    render(
      <MemoryRouter>
        <PageHeader
          title="Tool name"
          breadcrumb={[{ label: 'Playground', href: '/playground' }, { label: 'Tool name' }]}
          meta={<p>meta row</p>}
        />
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Tool name')
    expect(screen.getByText('meta row')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Playground' })).toHaveAttribute('href', '/playground')
  })
})
