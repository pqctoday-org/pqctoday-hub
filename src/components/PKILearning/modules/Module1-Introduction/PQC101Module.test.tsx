// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { PQC101Module } from './PQC101Module'
import { PQC101Exercises } from './PQC101Exercises'

const renderModule = () =>
  render(
    <MemoryRouter>
      <PQC101Module />
    </MemoryRouter>
  )
const flat = (el: Element) => (el.textContent ?? '').replace(/\s+/g, ' ')

describe('PQC101Module: signature risk and the healthcare example', () => {
  it('teaches new-artifact forgery and verification lifetime without requiring captured artifacts or automatic retroactive forgery', () => {
    const { container } = renderModule()
    const t = flat(container)
    expect(t).toMatch(/a signature attack needs nothing captured/)
    expect(t).toMatch(/sign new firmware images, certificates, or documents as that signer/)
    expect(t).toMatch(/Future impersonation/)
    expect(t).toMatch(/Verification lifetime of old signatures/)
    expect(t).toMatch(/old signatures do not all become forgeable or repudiable automatically/)
    expect(t).not.toMatch(/Adversaries capture signed artifacts today/)
    expect(t).not.toMatch(/forge or repudiate those signatures retroactively/)
  })

  it('labels the healthcare sensitivity as an illustration and removes the future HIPAA algorithm mandate', () => {
    const { container } = renderModule()
    fireEvent.click(screen.getByText('Who Needs to Act'))
    const t = flat(container)
    expect(t).toMatch(/Healthcare/)
    expect(t).toMatch(
      /this lesson assumes a long-lived sensitivity as an illustration, not a retention rule/
    )
    expect(t).toMatch(/HIPAA sets no medical-record retention period/)
    expect(t).not.toMatch(/HIPAA compliance will require PQC/)
    expect(t).not.toMatch(/50\+ years/)
  })

  it('distinguishes HQC as NIST Round 4 selection and lists final IR 8547 on the 2026 timeline milestone', () => {
    const { container } = renderModule()
    fireEvent.click(screen.getByText("What's Changing"))
    expect(flat(container)).toMatch(
      /HQC \(NIST Round 4 selection, IR 8545\); Classic McEliece \(Round 4 candidate, not selected by NIST\)/
    )
    fireEvent.click(screen.getByText('The Timeline'))
    expect(flat(container)).toMatch(/NIST finalizes IR 8547 \(October 2026\)/)
  })

  it('says a quantum computer could break RSA and ECC and that none is publicly known, not that one can', () => {
    const t = flat(renderModule().container)
    expect(t).toMatch(/sufficiently large, fault-tolerant quantum computer/)
    expect(t).toMatch(/No such machine is publicly known to exist/)
    expect(t).not.toMatch(/can solve these problems exponentially faster/)
    expect(t).not.toMatch(/classified data encrypted with RSA/)
  })

  it('reports the 2026 documents with their sources and the joint statement without naming an algorithm', () => {
    const { container } = renderModule()
    fireEvent.click(screen.getByText('Why Now'))
    const t = flat(container)
    expect(t).toMatch(/Executive Order 14412/)
    expect(t).toMatch(/OMB Memorandum M-26-15/)
    expect(t).toMatch(/31 December 2030/)
    expect(t).toMatch(/harvest now, decrypt later/)
    expect(t).toMatch(/trust now, exploit later/)
    expect(t).toMatch(/do not present an immediate and widespread threat/)
    const claims = screen
      .getAllByRole('listitem')
      .filter((el) => /^WN-/.test(el.getAttribute('data-claim') ?? ''))
    expect(claims).toHaveLength(12)
    const statement = claims
      .filter((el) => /^WN-0[6-9]$/.test(el.getAttribute('data-claim') ?? ''))
      .map((el) => el.textContent ?? '')
      .join(' ')
    expect(statement).not.toMatch(/ML-KEM|ML-DSA|SLH-DSA|RSA|AES|quantum computer/)
  })

  it('lists the six NSA actions in the advisory order, each with its source', () => {
    const { container } = renderModule()
    fireEvent.click(screen.getByText('Where to Start'))
    const actions = screen
      .getAllByRole('listitem')
      .map((el) => el.getAttribute('data-claim'))
      .filter((id): id is string => Boolean(id && /^FA-0[1-9]$/.test(id)))
    expect(actions).toEqual([
      'FA-01',
      'FA-02',
      'FA-03',
      'FA-04',
      'FA-05',
      'FA-06',
      'FA-07',
      'FA-08',
      'FA-09',
    ])
    expect(flat(container)).toMatch(/pairing-based cryptography/)
    expect(flat(container)).toMatch(/minimum 3072-bit modulus/)
    expect(flat(container)).toMatch(/1\. Inventory where cryptography is currently used/)
    expect(flat(container)).toMatch(/PP-26-4956/)
  })

  it('keeps each deadline with its own scope on the timeline', () => {
    const { container } = renderModule()
    fireEvent.click(screen.getByText('The Timeline'))
    const t = flat(container)
    expect(t).toMatch(/new national security system acquisitions \(from 1 January 2027\)/)
    expect(t).toMatch(/EO 14412: U\.S\. federal high value assets and high impact systems/)
    expect(t).toMatch(/Outside the United States/)
    expect(t).toMatch(/indicative targets/)
    expect(t).not.toMatch(/Many compliance frameworks already require/)
  })

  it('renders the 5 real-world decision scenarios in PQC101Exercises', () => {
    const { container } = render(
      <PQC101Exercises onNavigateToWorkshop={vi.fn()} onSetWorkshopConfig={vi.fn()} />
    )
    const t = flat(container)
    expect(t).toMatch(/Apply It: Real-World Decision Scenarios/)
    expect(t).toMatch(/Hospital Record Archive/)
    expect(t).toMatch(/Firmware Signing for IoT Devices/)
    expect(t).toMatch(/TLS Certificate Authority Migration/)
    expect(t).toMatch(/Classified Document Archive/)
    expect(t).toMatch(/Blockchain Wallet Key Management/)
  })
})
