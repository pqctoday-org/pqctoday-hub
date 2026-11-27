// SPDX-License-Identifier: AGPL-3.0-only
import * as React from 'react'
import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { Button } from '@/components/ui/button'
import { MemoryRouter, useLocation } from 'react-router'
import { ToolSessionProvider, ToolSessionStore } from './toolSession'
import {
  stepIndexFromParam,
  useSyncedToolParam,
  useSyncedToolStep,
  useToolParam,
  useToolStepParam,
} from './toolAddress'

function Probe() {
  const [alg, setAlg] = useToolParam('alg', { allowed: ['a', 'b'], initial: 'a' })
  const [tab, setTab] = useToolParam('tab', { allowed: ['one', 'two'], initial: 'one' })
  const [step, setStep] = useToolStepParam(3, 1)
  const loc = useLocation()
  return (
    <div>
      <p data-testid="alg">{alg ?? 'none'}</p>
      <p data-testid="tab">{tab ?? 'none'}</p>
      <p data-testid="step">{String(step)}</p>
      <p data-testid="search">{loc.search}</p>
      <Button onClick={() => setAlg('b')}>alg b</Button>
      <Button onClick={() => setAlg('a')}>alg a</Button>
      <Button onClick={() => setTab('two')}>tab two</Button>
      <Button onClick={() => setStep(2)}>step 3</Button>
    </div>
  )
}

function Frame({ children }: { children: React.ReactNode }) {
  const [store] = React.useState(() => new ToolSessionStore())
  return <ToolSessionProvider value={store}>{children}</ToolSessionProvider>
}

const renderAt = (url: string, framed = true) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      {framed ? (
        <Frame>
          <Probe />
        </Frame>
      ) : (
        <Probe />
      )}
    </MemoryRouter>
  )

describe('tool address (P3)', () => {
  it('restores alg, tab and step from the address and ignores unknown values', () => {
    renderAt('/playground/x?alg=b&tab=two&step=2')
    expect(screen.getByTestId('alg')).toHaveTextContent('b')
    expect(screen.getByTestId('tab')).toHaveTextContent('two')
    expect(screen.getByTestId('step')).toHaveTextContent('1')
  })

  it('ignores a value the tool does not know and clamps a step', () => {
    renderAt('/playground/x?alg=zzz&tab=nope&step=99')
    expect(screen.getByTestId('alg')).toHaveTextContent('none')
    expect(screen.getByTestId('tab')).toHaveTextContent('none')
    expect(screen.getByTestId('step')).toHaveTextContent('2')
  })

  it('opens on the default step when the address has none, and that step has no parameter', () => {
    renderAt('/playground/x')
    expect(screen.getByTestId('step')).toHaveTextContent('1')
    fireEvent.click(screen.getByText('step 3'))
    expect(screen.getByTestId('step')).toHaveTextContent('2')
  })

  it('writes a change to the address, and the first value has no parameter', () => {
    renderAt('/playground/x?panel=calls')
    fireEvent.click(screen.getByText('alg b'))
    expect(screen.getByTestId('search')).toHaveTextContent('?panel=calls&alg=b')
    fireEvent.click(screen.getByText('alg a'))
    expect(screen.getByTestId('search')).toHaveTextContent('?panel=calls')
    fireEvent.click(screen.getByText('tab two'))
    fireEvent.click(screen.getByText('step 3'))
    expect(screen.getByTestId('search').textContent).toContain('tab=two')
    expect(screen.getByTestId('search').textContent).toContain('step=3')
  })

  it('outside a tool frame it is local state and the address is left alone', () => {
    renderAt('/learn/x?alg=b', false)
    expect(screen.getByTestId('alg')).toHaveTextContent('none')
    fireEvent.click(screen.getByText('alg b'))
    expect(screen.getByTestId('alg')).toHaveTextContent('b')
    expect(screen.getByTestId('search')).toHaveTextContent('?alg=b')
  })
})

function Synced() {
  const [alg, setAlg] = useSyncedToolParam('alg', ['ML-DSA-44', 'ML-DSA-65'] as const, 'ML-DSA-65')
  const [tab, setTab] = useSyncedToolParam('tab', ['form', 'config'] as const, 'form')
  const [step, setStep] = useSyncedToolStep(4)
  const loc = useLocation()
  return (
    <div>
      <p data-testid="alg">{alg}</p>
      <p data-testid="tab">{tab}</p>
      <p data-testid="step">{String(step)}</p>
      <p data-testid="search">{loc.search}</p>
      <Button onClick={() => setAlg('ML-DSA-44')}>alg 44</Button>
      <Button onClick={() => setAlg('ML-DSA-65')}>alg 65</Button>
      <Button onClick={() => setTab('config')}>tab config</Button>
      <Button onClick={() => setStep(2)}>step 3</Button>
    </div>
  )
}

const renderSynced = (url: string, framed = true) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      {framed ? (
        <Frame>
          <Synced />
        </Frame>
      ) : (
        <Synced />
      )}
    </MemoryRouter>
  )

describe('a choice the tool keeps in its own state and writes to the address', () => {
  it('starts from the address without regard to case and keeps the picker option as written', () => {
    renderSynced('/playground/x?alg=ml-dsa-44&tab=config&step=3')
    expect(screen.getByTestId('alg')).toHaveTextContent('ML-DSA-44')
    expect(screen.getByTestId('tab')).toHaveTextContent('config')
    expect(screen.getByTestId('step')).toHaveTextContent('2')
  })

  it('ignores a value that is not an option, and the address drops it', () => {
    renderSynced('/playground/x?alg=nonsense')
    expect(screen.getByTestId('alg')).toHaveTextContent('ML-DSA-65')
    expect(screen.getByTestId('search').textContent).toBe('')
  })

  it('writes a change in lower case, and the option it opens on has no parameter', () => {
    renderSynced('/playground/x?panel=calls')
    fireEvent.click(screen.getByText('alg 44'))
    expect(screen.getByTestId('search')).toHaveTextContent('?panel=calls&alg=ml-dsa-44')
    fireEvent.click(screen.getByText('alg 65'))
    expect(screen.getByTestId('search')).toHaveTextContent('?panel=calls')
    fireEvent.click(screen.getByText('tab config'))
    fireEvent.click(screen.getByText('step 3'))
    expect(screen.getByTestId('search').textContent).toContain('tab=config')
    expect(screen.getByTestId('search').textContent).toContain('step=3')
  })

  it('outside a tool frame it is local state and the address is left alone', () => {
    renderSynced('/learn/x?alg=ml-dsa-44', false)
    expect(screen.getByTestId('alg')).toHaveTextContent('ML-DSA-65')
    fireEvent.click(screen.getByText('alg 44'))
    expect(screen.getByTestId('alg')).toHaveTextContent('ML-DSA-44')
    expect(screen.getByTestId('search')).toHaveTextContent('?alg=ml-dsa-44')
  })
})

describe('?step= in the address', () => {
  it('counts from 1 and ignores anything that is not a whole number', () => {
    expect(stepIndexFromParam('1')).toBe(0)
    expect(stepIndexFromParam('3')).toBe(2)
    expect(stepIndexFromParam('x')).toBeUndefined()
    expect(stepIndexFromParam(null)).toBeUndefined()
  })
})
