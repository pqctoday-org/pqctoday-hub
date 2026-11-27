// SPDX-License-Identifier: AGPL-3.0-only
// The one PKCS#11 frame panel (T9): the origin filter (All, Operate, Build, Learn, Setup) and each
// call's decoded parameters, for every HSM tool (owner decision 19, 27 Nov 2026).
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { Pkcs11Panel, PKCS11_ORIGIN_FILTERS, type Pkcs11Call } from '@/components/grammar'

const calls: Pkcs11Call[] = [
  {
    fn: 'C_Sign',
    returned: 'CKR_OK',
    count: 1,
    cryptographic: true,
    details: [
      {
        id: 'sign-1',
        returned: 'CKR_OK',
        time: '10:00:01',
        ms: 12,
        params: [
          {
            section: 'Mechanism',
            name: 'Mechanism',
            value: 'CKM_ML_DSA 0x0000001d',
            note: 'ML-DSA',
          },
          { section: 'Output', name: 'signature', value: 'ab'.repeat(200) },
        ],
      },
    ],
  },
  { fn: 'C_Login', returned: 'CKR_OK', count: 1 },
]

describe('Pkcs11Panel', () => {
  it('has the five origin choices in the old log order', () => {
    expect(PKCS11_ORIGIN_FILTERS.map((f) => f.label)).toEqual([
      'All',
      'Operate',
      'Build',
      'Learn',
      'Setup',
    ])
  })

  it('shows the origin filter only when the page handles a change, with All pressed by default', () => {
    const { rerender } = render(
      <Pkcs11Panel calls={calls} keys={[]} tab="calls" onTabChange={vi.fn()} />
    )
    expect(screen.queryByRole('group', { name: 'Filter calls by origin' })).toBeNull()
    const onOrigin = vi.fn()
    rerender(
      <Pkcs11Panel
        calls={calls}
        keys={[]}
        tab="calls"
        onTabChange={vi.fn()}
        onOriginChange={onOrigin}
      />
    )
    const group = screen.getByRole('group', { name: 'Filter calls by origin' })
    expect(within(group).getByRole('button', { name: 'All' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    fireEvent.click(within(group).getByRole('button', { name: 'Build' }))
    expect(onOrigin).toHaveBeenCalledWith('build')
    rerender(
      <Pkcs11Panel
        calls={calls}
        keys={[]}
        tab="calls"
        onTabChange={vi.fn()}
        origin="build"
        onOriginChange={onOrigin}
      />
    )
    expect(screen.getByRole('button', { name: 'Build' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('opens a call to its decoded parameters; a call with none is plain text', () => {
    render(<Pkcs11Panel calls={calls} keys={[]} tab="calls" onTabChange={vi.fn()} />)
    const open = screen.getByRole('button', { name: 'C_Sign' })
    expect(open).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('button', { name: 'C_Login' })).toBeNull()
    expect(screen.getByText('C_Login')).toBeInTheDocument()
    fireEvent.click(open)
    expect(open).toHaveAttribute('aria-expanded', 'true')
    const decoded = document.querySelector('[data-pkcs11-decoded]') as HTMLElement
    expect(decoded).toBeVisible()
    expect(within(decoded).getByText('CKM_ML_DSA 0x0000001d')).toBeInTheDocument()
    expect(within(decoded).getByText('ML-DSA')).toBeInTheDocument()
    expect(within(decoded).getByText('Output')).toBeInTheDocument()
    expect(decoded.querySelector('p')).toHaveTextContent('CKR_OK · 10:00:01 · 12 ms')
  })

  it('keeps the long value reachable from the keyboard', () => {
    render(<Pkcs11Panel calls={calls} keys={[]} tab="calls" onTabChange={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: 'C_Sign' }))
    expect(screen.getByRole('group', { name: 'signature' })).toHaveAttribute('tabindex', '0')
  })

  it('counts the calls it is given', () => {
    render(<Pkcs11Panel calls={calls} keys={[]} tab="calls" onTabChange={vi.fn()} />)
    expect(screen.getByText('2 calls · 1 cryptographic')).toBeInTheDocument()
  })

  it('lists the first 25 runs of a function that ran many times, then Show 25 more', () => {
    const many: Pkcs11Call[] = [
      {
        fn: 'C_GetAttributeValue',
        returned: 'CKR_OK',
        count: 30,
        details: Array.from({ length: 30 }, (_, i) => ({
          id: `a-${i}`,
          returned: 'CKR_OK',
          params: [{ name: 'Arguments', value: `run ${i}` }],
        })),
      },
    ]
    render(<Pkcs11Panel calls={many} keys={[]} tab="calls" onTabChange={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: 'C_GetAttributeValue' }))
    expect(screen.getAllByText(/^run \d+$/)).toHaveLength(25)
    fireEvent.click(screen.getByRole('button', { name: 'Show 25 more' }))
    expect(screen.getAllByText(/^run \d+$/)).toHaveLength(30)
    expect(screen.queryByRole('button', { name: 'Show 25 more' })).toBeNull()
  })
})
