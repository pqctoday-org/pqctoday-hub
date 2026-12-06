// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { DeltaTable, OperationBar, SetupSheet, ToolOutput, nextOperation } from './outputs'

describe('ToolOutput', () => {
  it('Ready: the empty state names the first verb', () => {
    render(<ToolOutput state="ready" firstVerb="Generate key pair" />)
    expect(screen.getByText('No output yet.')).toBeInTheDocument()
    expect(document.querySelector('[data-first-verb]')).toHaveTextContent('Generate key pair')
  })

  it('Done: a quiet inline line says what finished; Ready, Running and Error draw none', () => {
    const { rerender } = render(<ToolOutput state="done" label="Signature" />)
    expect(document.querySelector('[data-completion-line]')).toHaveTextContent('Done: Signature')
    rerender(<ToolOutput state="done" label="Signature" completion="Signature verified" />)
    expect(document.querySelector('[data-completion-line]')).toHaveTextContent('Signature verified')
    rerender(<ToolOutput state="done" label="Signature" completion={false} />)
    expect(document.querySelector('[data-completion-line]')).toBeNull()
    for (const state of ['ready', 'running', 'error'] as const) {
      rerender(<ToolOutput state={state} label="Signature" />)
      expect(document.querySelector('[data-completion-line]')).toBeNull()
    }
  })

  it('Running: busy, with a skeleton and no result', () => {
    render(
      <ToolOutput
        state="running"
        label="Signature"
        values={[{ id: 'a', label: 'A', value: [1] }]}
      />
    )
    const out = screen.getByRole('region', { name: 'Signature' })
    expect(out).toHaveAttribute('aria-busy', 'true')
    expect(document.querySelector('[data-skeleton]')).not.toBeNull()
    expect(screen.getByRole('status', { name: 'Running Signature' })).toBeInTheDocument()
  })

  it('Error: names the cause and offers Try again only, no software fallback', () => {
    const retry = vi.fn()
    render(<ToolOutput state="error" error="Session not ready" onRetry={retry} />)
    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent('The operation did not finish.')
    expect(alert).toHaveTextContent('Your settings are kept.')
    expect(alert).toHaveTextContent('Session not ready')
    expect(alert).toHaveClass('border-chip-critical-border')
    expect(screen.queryByRole('button', { name: 'Run without the HSM' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(retry).toHaveBeenCalled()
    expect(screen.getAllByRole('button')).toHaveLength(1)
  })

  it('still explains the failure when the caller cannot retry', () => {
    render(<ToolOutput state="error" />)
    expect(screen.getByRole('alert')).toHaveTextContent('The operation did not finish.')
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('Done: operation log, then value cards, then verdict rows, then the grid, then tables', () => {
    render(
      <ToolOutput
        state="done"
        operations={[{ id: 'o', status: 'ok', label: 'C_Sign', durationMs: 48 }]}
        values={[{ id: 'v', label: 'Signature', value: [1, 2, 3, 4] }]}
        verdicts={[{ id: 'd', label: 'Check', word: 'Valid' }]}
        grid={<div data-testid="grid" />}
        tables={<div data-testid="tables" />}
      />
    )
    const order = [
      '[role="log"]',
      '[data-output-part="values"]',
      '[data-output-part="verdicts"]',
      '[data-testid="grid"]',
      '[data-testid="tables"]',
    ].map((sel) => document.querySelector(sel))
    expect(order.every(Boolean)).toBe(true)
    for (let i = 1; i < order.length; i++) {
      expect(
        order[i - 1]!.compareDocumentPosition(order[i]!) & Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy()
    }
  })

  it("draws a tool's own cards in the values place, before the verdict rows", () => {
    render(
      <ToolOutput
        state="done"
        valuesSlot={<div data-testid="own-cards" />}
        verdicts={[{ id: 'd', label: 'Check', word: 'Pass' }]}
      />
    )
    const cards = screen.getByTestId('own-cards')
    const verdicts = document.querySelector('[data-output-part="verdicts"]')!
    expect(cards.compareDocumentPosition(verdicts) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('shows verdict rows only with the registry words', () => {
    render(
      <ToolOutput
        state="done"
        verdicts={[
          { id: 'a', label: 'One', word: 'Rejected as expected' },
          { id: 'b', label: 'Two', word: 'Mismatch' },
        ]}
      />
    )
    const chips = document.querySelectorAll('[data-chip-family="verdict"]')
    expect([...chips].map((c) => c.textContent)).toEqual([
      expect.stringContaining('Rejected as expected'),
      expect.stringContaining('Mismatch'),
    ])
  })
})

describe('DeltaTable', () => {
  it('puts the ratio in its own column, never inside the value cell', () => {
    render(
      <DeltaTable
        caption="Sizes"
        rowHeader="Set"
        columns={['Signature']}
        rows={[
          { id: 'a', label: 'ML-DSA-65', cells: ['3,309 B'] },
          { id: 'b', label: 'SLH-DSA-128s', cells: ['7,856 B'], delta: '×2.4' },
        ]}
      />
    )
    expect(screen.getByRole('columnheader', { name: 'Δ' })).toBeInTheDocument()
    const row = screen.getByRole('row', { name: /SLH-DSA-128s/ })
    expect(within(row).getByText('7,856 B').textContent).not.toMatch(/×/)
    expect(within(row).getByText('×2.4')).toBeInTheDocument()
  })
})

describe('OperationBar', () => {
  const ops = (done: string[]) => [
    { id: 'keygen', label: 'Generate key pair', onRun: vi.fn(), done: done.includes('keygen') },
    {
      id: 'sign',
      label: 'Sign',
      onRun: vi.fn(),
      done: done.includes('sign'),
      disabled: !done.includes('keygen'),
    },
    { id: 'verify', label: 'Verify', onRun: vi.fn(), disabled: !done.includes('sign') },
  ]

  it('numbers ordered operations and makes only the next one primary', () => {
    render(<OperationBar ordered operations={ops([])} />)
    expect(screen.getByRole('button', { name: '1. Generate key pair' })).toHaveAttribute(
      'data-next-operation'
    )
    expect(screen.getByRole('button', { name: '2. Sign' })).not.toHaveAttribute(
      'data-next-operation'
    )
  })

  it('the next operation moves on when one has run', () => {
    expect(nextOperation(ops([]))?.id).toBe('keygen')
    expect(nextOperation(ops(['keygen']))?.id).toBe('sign')
    expect(nextOperation(ops(['keygen', 'sign']))?.id).toBe('verify')
  })

  it('pins the next operation on a phone inside a tool page: fixed, full width, 48 px', () => {
    render(<OperationBar operations={ops([])} />)
    const next = screen.getByRole('button', { name: 'Generate key pair' })
    expect(next.className).toContain('max-md:[[data-tool-frame]_&]:fixed')
    expect(next.className).toContain('max-md:[[data-tool-frame]_&]:min-h-[48px]')
    expect(next.className).toContain('max-md:[[data-tool-frame]_&]:w-full')
  })

  it('shows Running… and busy on the running operation, and disables the others', () => {
    render(<OperationBar operations={ops(['keygen'])} runningId="sign" />)
    const running = screen.getByRole('button', { name: 'Running…' })
    expect(running).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('button', { name: 'Generate key pair' })).toBeDisabled()
  })

  it('Start over sits at the right and runs', () => {
    const start = vi.fn()
    render(<OperationBar operations={ops([])} onStartOver={start} />)
    fireEvent.click(screen.getByRole('button', { name: 'Start over' }))
    expect(start).toHaveBeenCalled()
  })
})

describe('SetupSheet', () => {
  it('is one row on a phone: Setup, the count and the current value', () => {
    render(
      <SetupSheet count={2} current="SHA2-128s">
        <label>
          Parameter set
          <input />
        </label>
      </SetupSheet>
    )
    const row = screen.getByRole('button', { name: /^Setup/ })
    expect(row).toHaveTextContent('2 settings · SHA2-128s')
    expect(row).toHaveAttribute('aria-expanded', 'false')
  })

  it('keeps the fields mounted, opens them as a sheet, and Close returns focus to the row', () => {
    render(
      <SetupSheet count={1} current="Pure">
        <label>
          Mode
          <input />
        </label>
      </SetupSheet>
    )
    const field = screen.getByLabelText('Mode')
    expect(field).toBeInTheDocument()
    const row = screen.getByRole('button', { name: /^Setup/ })
    fireEvent.click(row)
    const sheet = screen.getByRole('dialog', { name: 'Setup' })
    expect(within(sheet).getByLabelText('Mode')).toBe(field)
    fireEvent.click(within(sheet).getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByLabelText('Mode')).toBe(field)
    expect(row).toHaveFocus()
  })

  it('says "1 setting" for one', () => {
    render(
      <SetupSheet count={1} current="x">
        <p>f</p>
      </SetupSheet>
    )
    expect(screen.getByRole('button', { name: /^Setup/ })).toHaveTextContent('1 setting · x')
  })
})
