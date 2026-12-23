// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { ExposureStep, exposureGap } from './ExposureStep'
import { LocksStep } from './LocksStep'
import { ReplacementStep } from './ReplacementStep'
import { ClockStep } from './ClockStep'
import { ActionsStep } from './ActionsStep'
import { LESSON_TEXT } from '../data/lessonText'
import { CNSA_2_0, EO_14412, NIST_DEPRECATION } from '@/data/regulatoryTimelines'

const W = LESSON_TEXT.workshop
const inRouter = (ui: React.ReactElement) => render(<MemoryRouter>{ui}</MemoryRouter>)

describe('PQC 101 workshop, step 1: exposure', () => {
  it('computes secrecy + migration - arrival', () => {
    expect(exposureGap(20, 5, 15)).toBe(10)
    expect(exposureGap(5, 3, 15)).toBe(-7)
  })

  it('reports exposure for the starting numbers and no exposure once the assumption moves out', () => {
    const done = vi.fn()
    render(<ExposureStep onComplete={done} />)
    expect(screen.getByTestId('exposure-legend')).toHaveTextContent(/Migration time/)
    expect(screen.getByTestId('exposure-legend')).toHaveTextContent(/Data secrecy lifetime/)
    expect(screen.getByTestId('exposure-legend')).toHaveTextContent(/Assumed quantum arrival/)
    expect(screen.getByTestId('exposure-result')).toHaveAttribute('data-exposed', 'yes')
    expect(done).not.toHaveBeenCalled()
    fireEvent.change(screen.getByLabelText(new RegExp(W.exposure.labels.arrival.slice(0, 20))), {
      target: { value: '40' },
    })
    expect(screen.getByTestId('exposure-result')).toHaveAttribute('data-exposed', 'no')
    expect(done).toHaveBeenCalled()
  })

  it('never reports exposure longer than the data has to stay secret', () => {
    render(<ExposureStep onComplete={vi.fn()} />)
    const set = (label: string, value: string) =>
      fireEvent.change(screen.getByLabelText(new RegExp(label.slice(0, 20))), {
        target: { value },
      })
    const result = () => screen.getByTestId('exposure-result')
    expect(result()).toHaveTextContent('The longest such exposure is 10 years.')
    set(W.exposure.labels.secrecy, '1')
    set(W.exposure.labels.migration, '15')
    set(W.exposure.labels.arrival, '1')
    expect(result()).toHaveTextContent('The longest such exposure is 1 year.')
  })

  it('never states when such a computer will exist', () => {
    const text = JSON.stringify(W.exposure)
    expect(text).toMatch(/assumption/)
    expect(text).not.toMatch(/\b20[2-9]\d\b/)
  })
})

describe('PQC 101 workshop, step 2: which locks break', () => {
  it('puts every public-key algorithm of today in "replace", AES and SHA in "keep", the FIPS algorithms in "new"', () => {
    const group = Object.fromEntries(W.locks.items.map((i) => [i.name, i.group]))
    for (const name of ['RSA-2048', 'Diffie-Hellman (DH)', 'ECDH P-256', 'ECDSA P-256', 'Ed25519'])
      expect(group[name]).toBe('replace')
    expect(group['AES-256']).toBe('keep')
    expect(group['SHA-384']).toBe('keep')
    for (const name of ['ML-KEM-768', 'ML-DSA-65', 'SLH-DSA']) expect(group[name]).toBe('new')
  })

  it('explains a wrong placement and completes only when all ten are right', () => {
    const done = vi.fn()
    render(<LocksStep onComplete={done} />)
    const aes = screen.getByTestId('lock-AES-256')
    fireEvent.click(within(aes).getByRole('button', { name: W.locks.groups.replace }))
    expect(aes).toHaveTextContent(/Not this group/)
    for (const item of W.locks.items) {
      const row = screen.getByTestId(`lock-${item.name}`)
      fireEvent.click(within(row).getByRole('button', { name: W.locks.groups[item.group] }))
    }
    expect(screen.getByText(/10 of 10 placed/)).toBeInTheDocument()
    expect(done).toHaveBeenCalled()
  })
})

describe('PQC 101 workshop, step 3: the replacement in action', () => {
  it('runs a real ML-KEM-768 exchange and a real ML-DSA-65 signature, displays byte sizes, and rejects a changed message', () => {
    const done = vi.fn()
    inRouter(<ReplacementStep onComplete={done} />)
    for (const step of W.replacement.kemSteps)
      fireEvent.click(screen.getByRole('button', { name: new RegExp(step.label) }))
    expect(screen.getByTestId('kem-match')).toHaveAttribute('data-kem-match', 'yes')
    expect(screen.getByTestId('kem-key-sizes')).toHaveTextContent(/1,184 B/)
    expect(screen.getByTestId('kem-key-sizes')).toHaveTextContent(/2,400 B/)
    expect(done).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: /Sign the sample update/ }))
    const orig = screen.getByTestId('signature-original')
    expect(orig).toHaveAttribute('data-verified', 'yes')
    expect(orig).toHaveTextContent(/1,952 B/)
    expect(orig).toHaveTextContent(/3,309 B/)
    fireEvent.click(screen.getByRole('button', { name: W.replacement.tamperLabel }))
    expect(screen.getByTestId('signature-changed')).toHaveAttribute('data-verified', 'no')
    expect(done).toHaveBeenCalled()
  }, 30_000)

  it('completes when ML-DSA sign and tamper check are performed before ML-KEM decapsulation', () => {
    const done = vi.fn()
    inRouter(<ReplacementStep onComplete={done} />)
    fireEvent.click(screen.getByRole('button', { name: /Sign the sample update/ }))
    fireEvent.click(screen.getByRole('button', { name: W.replacement.tamperLabel }))
    expect(screen.getByTestId('signature-changed')).toHaveAttribute('data-verified', 'no')
    expect(done).not.toHaveBeenCalled()

    for (const step of W.replacement.kemSteps)
      fireEvent.click(screen.getByRole('button', { name: new RegExp(step.label) }))
    expect(screen.getByTestId('kem-match')).toHaveAttribute('data-kem-match', 'yes')
    expect(done).toHaveBeenCalled()
  }, 30_000)
})

describe('PQC 101 workshop, step 4: which deadline', () => {
  const years = (id: string) =>
    W.clock.profiles.find((p) => p.id === id)!.dates.map((d) => Number(d.slice(0, 4)))

  it('agrees with the reviewed regulatory constants for the three United States scopes', () => {
    expect(years('us-nss')).toEqual([
      CNSA_2_0.networkingRequired,
      CNSA_2_0.softwareExclusive,
      CNSA_2_0.networkingExclusive,
    ])
    expect(years('us-federal')).toEqual([EO_14412.keyEstablishment, EO_14412.digitalSignatures])
    expect(years('nist')).toEqual([
      NIST_DEPRECATION.deprecateClassical,
      NIST_DEPRECATION.disallowClassical,
    ])
  })

  it('shows the dates, the scope and the source for the profile picked', () => {
    const done = vi.fn()
    inRouter(<ClockStep onComplete={done} />)
    const uk = W.clock.profiles.find((p) => p.id === 'uk')!
    fireEvent.click(screen.getByRole('button', { name: uk.label }))
    const panel = screen.getByTestId('clock-result')
    expect(panel).toHaveAttribute('data-clock', 'uk')
    expect(panel).toHaveTextContent(/2028/)
    expect(panel).toHaveTextContent(uk.source)
    expect(panel).toHaveTextContent(/not a binding law/)
    expect(done).toHaveBeenCalled()
  })
})

describe('PQC 101 workshop, step 5: the first six actions', () => {
  it('starts out of order and accepts only the advisory order', () => {
    const done = vi.fn()
    render(<ActionsStep onComplete={done} />)
    const rows = () => screen.getAllByTestId('action-row')
    const shown = () => rows().map((el) => el.getAttribute('data-action'))
    const wanted = W.actions.items.map((i) => i.id)
    expect(shown()).not.toEqual(wanted)
    fireEvent.click(screen.getByRole('button', { name: 'Check the order' }))
    expect(screen.getByTestId('order-result')).toHaveAttribute('data-order-right', 'no')
    expect(done).not.toHaveBeenCalled()

    // Move each action up to its place, first to last.
    wanted.forEach((id, target) => {
      let at = shown().indexOf(id)
      while (at > target) {
        fireEvent.click(within(rows()[at]).getByRole('button', { name: /^Move .* up$/ }))
        at -= 1
      }
    })
    expect(shown()).toEqual(wanted)
    fireEvent.click(screen.getByRole('button', { name: 'Check the order' }))
    expect(screen.getByTestId('order-result')).toHaveAttribute('data-order-right', 'yes')
    expect(done).toHaveBeenCalled()
  })

  it('uses the same six labels as the lesson section', () => {
    expect(W.actions.items.map((i) => i.label)).toEqual(
      LESSON_TEXT.firstActions.actions.map((a) => a.label)
    )
  })
})
