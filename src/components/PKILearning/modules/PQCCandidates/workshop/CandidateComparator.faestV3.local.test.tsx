// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { CandidateComparator } from './CandidateComparator'
import { StandardizationLifecycle } from './StandardizationLifecycle'
import { LIFECYCLE_EVENTS } from '../data/rounds'
import { CandidatesExercises } from '../components/CandidatesExercises'
import { CANDIDATES, getCandidate } from '../data/candidates'
import { FamilyMathExplainer } from './FamilyMathExplainer'

const candidateRow = (name: string) => screen.getByRole('cell', { name }).closest('tr')!

describe('FAEST v3.0 paired size example', () => {
  it('renders the exact FAEST-128f signature/combined bytes and the retained SQIsign comparison', () => {
    render(<CandidateComparator initialCandidateId="faest" />)
    const faest = within(candidateRow('FAEST'))
    expect(faest.getByRole('cell', { name: '5,170' })).toBeInTheDocument()
    expect(faest.getByRole('cell', { name: '5,202' })).toBeInTheDocument()
    expect(faest.getByRole('link', { name: 'Spec' })).toHaveAttribute(
      'href',
      'https://faest.info/faest-spec-v3.0.pdf'
    )
    expect(within(candidateRow('SQIsign')).getByRole('cell', { name: '283' })).toBeInTheDocument()
    expect(screen.queryByRole('cell', { name: '6,336' })).not.toBeInTheDocument()
    const order = screen
      .getAllByRole('row')
      .slice(1)
      .map((row) => within(row).getAllByRole('cell')[0].textContent)
    expect(order).toEqual([
      'SQIsign',
      'SNOVA',
      'HAWK',
      'MAYO',
      'MQOM',
      'SDitH',
      'FAEST',
      'QR-UOV',
      'UOV',
    ])
    fireEvent.click(screen.getByRole('button', { name: 'Long-lived offline keys' }))
    expect(screen.getByText(/Size example: FAEST v3.0 FAEST-128f/)).toHaveTextContent(
      '32 B serialized private key (16 B x plus 16 B k)'
    )
    expect(getCandidate('faest')).toMatchObject({
      publicKeyBytes: 32,
      privateKeyBytes: 32,
      signatureBytes: 5170,
    })
  })

  it('keeps the exercise handoff and makes both wire-size and private-key representation comparisons explicit', () => {
    const navigate = vi.fn(),
      configure = vi.fn()
    render(<CandidatesExercises onNavigateToWorkshop={navigate} onSetWorkshopConfig={configure} />)
    const exercise = screen
      .getByRole('heading', { name: '2. SQIsign vs FAEST — bandwidth vs CPU' })
      .closest('.glass-panel')
    if (!(exercise instanceof HTMLElement)) throw new Error('Missing exercise panel')
    expect(
      within(exercise).getByText(/FAEST v3.0 FAEST-128f \(5,170 B signature\)/)
    ).toBeInTheDocument()
    const explanation = within(exercise).getByText(/83 \+ 200 = 283/)
    expect(explanation).toHaveTextContent('32 + 5,170 = 5,202')
    expect(explanation).toHaveTextContent('16 B x plus 16 B k = 32 B')
    expect(explanation).toHaveTextContent('24 B compact seed')
    expect(explanation).toHaveTextContent('This does not measure CPU cost')
    // Independent arithmetic checks: an AES secret alone is not the serialized key.
    expect(83 + 200).toBe(283)
    expect(32 + 5170).toBe(5202)
    expect(16 + 16).toBe(getCandidate('faest')!.privateKeyBytes)
    expect(getCandidate('mayo')!.privateKeyBytes).toBe(24)
    expect(getCandidate('faest')!.privateKeyBytes).toBeGreaterThan(
      getCandidate('mayo')!.privateKeyBytes
    )
    fireEvent.click(within(exercise).getByRole('button', { name: 'Open in workshop' }))
    expect(configure).toHaveBeenCalledWith({ step: 2, candidateId: 'sqisign' })
    expect(navigate).toHaveBeenCalledOnce()
  })

  it('shows the Round 3 specification sizes for the other eight candidates', () => {
    const before = {
      mqom: [64, 96, 2932],
      sdith: [70, 147, 3721],
      uov: [66576, 32, 96],
      mayo: [1456, 24, 464],
      'qr-uov': [24256, 32, 200],
      snova: [1016, 96, 272],
      sqisign: [83, 270, 200],
      hawk: [1024, 184, 555],
    }
    expect(CANDIDATES.filter((c) => c.id !== 'faest')).toHaveLength(8)
    for (const [id, sizes] of Object.entries(before)) {
      const candidate = getCandidate(id)!
      expect(
        [candidate.publicKeyBytes, candidate.privateKeyBytes, candidate.signatureBytes],
        id
      ).toEqual(sizes)
    }
  })

  it('keeps the displayed family range equal to the actual three comparator signature values', () => {
    const view = render(<CandidateComparator />)
    fireEvent.click(screen.getByRole('button', { name: 'MPC-in-the-Head' }))
    const signatures = screen
      .getAllByRole('row')
      .slice(1)
      .map((row) => Number(within(row).getAllByRole('cell')[3].textContent!.replaceAll(',', '')))
    expect(signatures.sort((a, b) => a - b)).toEqual([2932, 3721, 5170])
    expect(Math.max(...signatures)).toBe(5170)
    view.unmount()
    render(<FamilyMathExplainer initialFamilyId="mpcith" />)
    expect(
      screen.getByText(/2,932 to 5,170 B at the sizes shown in the comparator/)
    ).toBeInTheDocument()
    expect(screen.queryByText(/3.5 to 6.3 KB/)).not.toBeInTheDocument()
  })

  it('sets aria-pressed on filter and use-case buttons and splits flash-pinned vs bundled IoT firmware modes', () => {
    render(<CandidateComparator />)
    const allBtn = screen.getByRole('button', { name: 'All' })
    const mpcBtn = screen.getByRole('button', { name: 'MPC-in-the-Head' })
    expect(allBtn).toHaveAttribute('aria-pressed', 'true')
    expect(mpcBtn).toHaveAttribute('aria-pressed', 'false')

    const pinnedBtn = screen.getByRole('button', { name: 'IoT OTA (flash-pinned key)' })
    const bundledBtn = screen.getByRole('button', { name: 'IoT update (bundled key + sig)' })
    expect(pinnedBtn).toHaveAttribute('aria-pressed', 'true')
    expect(bundledBtn).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByText(/wire sig 96 B, flash\/cert pk 66,576 B/)).toBeInTheDocument()

    fireEvent.click(bundledBtn)
    expect(pinnedBtn).toHaveAttribute('aria-pressed', 'false')
    expect(bundledBtn).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText(/wire sig 200 B, flash\/cert pk 83 B/)).toBeInTheDocument()
  })
})

describe('use-case picks and cryptanalysis events', () => {
  it('scores TLS certificates on public key plus signature, not signature alone', () => {
    render(<CandidateComparator />)
    fireEvent.click(screen.getByRole('button', { name: 'TLS / web certificates' }))
    expect(screen.getByText(/wire sig 200 B, flash\/cert pk 83 B/)).toBeInTheDocument()
  })

  it('lists only schemes an event really affected', () => {
    const affects = (id: string) => LIFECYCLE_EVENTS.find((e) => e.id === id)!.affects ?? []
    expect(affects('rainbow-broken-2022')).toEqual([])
    expect(affects('sike-broken-2022')).toEqual([])
    expect(affects('wedge-attack-2025')).toEqual(['uov', 'mayo'])
    expect(affects('snova-wedge-2026')).toEqual(['snova'])
  })

  it('does not call a candidate unaffected when no event is listed for it', () => {
    render(
      <MemoryRouter>
        <StandardizationLifecycle initialCandidateId="snova" />
      </MemoryRouter>
    )
    expect(
      screen.getByText(/No attack on SNOVA is catalogued in this lesson for this round/)
    ).toBeInTheDocument()
    expect(screen.queryByText(/unaffected by cryptanalysis/)).not.toBeInTheDocument()
  })
})
