// SPDX-License-Identifier: AGPL-3.0-only
//
// The per-kind classical → PQC pairing on the landscape tile and the
// Replaces / Replaced-by chips on the mechanism lens (2026-09-17, audit R1).
// Real data, not fixtures: the rows named here are the ones the audit found
// misleading, so if they are ever edited away the test should be revisited,
// not silently green.

import { describe, expect, it } from 'vitest'
import { render, screen, within, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { IndustryLandscapeView } from './IndustryLandscapeView'
import { mechanismWord } from './readerWords'
import { loadIndustryLandscape } from '@/data/industryLandscapeData'

const { useCases } = loadIndustryLandscape()

function renderAt(search: string) {
  return render(
    <MemoryRouter initialEntries={[`/algorithms?tab=landscape${search}`]}>
      <IndustryLandscapeView />
    </MemoryRouter>
  )
}

describe('landscape tile — per-kind pairing', () => {
  it('a row with classical signatures but only ML-KEM shows an explicit gap under Signatures', () => {
    // Picked from the live data rather than pinned to one row: rows split into
    // key-exchange and authentication rows (like gov-nss) stop having this shape.
    const uc = useCases.find(
      (u) =>
        u.pqcMechanisms.length === 1 &&
        u.pqcMechanisms[0] === 'ML-KEM' &&
        ['ECDSA', 'RSA-sig', 'ECDH'].every((m) => u.classicalMechanisms.includes(m))
    )!
    expect(uc).toBeDefined()
    expect(uc.pqcMechanisms).toEqual(['ML-KEM'])
    renderAt(`&industry=${encodeURIComponent(uc.industry)}`)
    // Tiles carry data-use-case, not a role/label; the label text alone is
    // not unique across the page (the rollup repeats it), so scope by id.
    // eslint-disable-next-line testing-library/no-node-access
    const tile = document.querySelector(`[data-use-case="${uc.useCaseId}"]`) as HTMLElement
    expect(tile).not.toBeNull()
    const kex = within(tile).getByTestId('mechanism-pairing-key-exchange')
    expect(within(kex).getByText('ML-KEM')).toBeInTheDocument()
    expect(within(kex).getByText('ECDH')).toBeInTheDocument()
    const sig = within(tile).getByTestId('mechanism-pairing-signature')
    expect(within(sig).getByText('ECDSA')).toBeInTheDocument()
    expect(within(sig).getByText('RSA signatures')).toBeInTheDocument()
    expect(within(sig).queryByText('ML-KEM')).toBeNull()
    expect(within(sig).getByTestId('no-pqc-claim')).toBeInTheDocument()
  })

  it('a symmetric-only row shows the re-size note instead of an arrow', () => {
    const uc = useCases.find((u) => u.useCaseId === 'telco-air-interface')!
    renderAt(`&industry=${encodeURIComponent(uc.industry)}`)
    const row = screen.getAllByTestId('mechanism-pairing-symmetric')[0]
    expect(within(row).getByText('AES')).toBeInTheDocument()
    expect(within(row).getByText(/not replaced — re-sized/)).toBeInTheDocument()
    expect(within(row).queryByTestId('no-pqc-claim')).toBeNull()
  })

  it('says 3DES is being retired, and says it only where 3DES is named', () => {
    const uc = useCases.find((u) => u.useCaseId === 'retail-pin-keys')!
    renderAt(`&industry=${encodeURIComponent(uc.industry)}`)
    for (const row of screen.getAllByTestId('mechanism-pairing-symmetric')) {
      const named = within(row).queryByText('3DES') !== null
      expect(/3DES is being retired/.test(row.textContent ?? '')).toBe(named)
    }
  })

  it('every rendered row of every industry keeps KEMs out of the signature line', () => {
    for (const industry of new Set(useCases.map((u) => u.industry))) {
      const { unmount } = renderAt(`&industry=${encodeURIComponent(industry)}`)
      for (const sig of screen.queryAllByTestId('mechanism-pairing-signature')) {
        for (const kem of [
          'ML-KEM',
          'HQC',
          'FrodoKEM',
          'Classic-McEliece',
          'ECDH',
          'X25519',
          'RSA-kex',
        ]) {
          expect(
            within(sig).queryByText(mechanismWord(kem)),
            `${industry}: ${kem} on a signature line`
          ).toBeNull()
        }
      }
      for (const kex of screen.queryAllByTestId('mechanism-pairing-key-exchange')) {
        for (const s of [
          'ML-DSA',
          'SLH-DSA',
          'FN-DSA',
          'LMS',
          'XMSS',
          'ECDSA',
          'RSA-sig',
          'EdDSA',
        ]) {
          expect(
            within(kex).queryByText(mechanismWord(s)),
            `${industry}: ${s} on a key-exchange line`
          ).toBeNull()
        }
      }
      unmount()
    }
  })
})

describe('mechanism lens — replacement chips', () => {
  it('a classical signature family lists its PQC successors', () => {
    renderAt('&mechanism=ECDSA')
    const box = screen.getByTestId('lens-replacement')
    expect(within(box).getByText('Candidate migration path')).toBeInTheDocument()
    for (const f of ['ML-DSA', 'SLH-DSA', 'FN-DSA', 'LMS', 'XMSS']) {
      expect(within(box).getByText(f)).toBeInTheDocument()
    }
    expect(within(box).queryByText('ML-KEM')).toBeNull()
  })

  it('a PQC KEM lists the classical key-exchange families it replaces', () => {
    renderAt('&mechanism=ML-KEM')
    const box = screen.getByTestId('lens-replacement')
    expect(within(box).getByText('May replace')).toBeInTheDocument()
    for (const f of ['ECDH', 'X25519', 'RSA key exchange'])
      expect(within(box).getByText(f)).toBeInTheDocument()
    expect(within(box).queryByText('ECDSA')).toBeNull()
  })

  it('AES explains that it is re-sized, not replaced; BLS explains why nothing replaces it', () => {
    const view = renderAt('&mechanism=AES')
    expect(screen.getByTestId('lens-quantum-safe')).toHaveTextContent(/Grover/)
    view.unmount()
    renderAt('&mechanism=BLS')
    expect(screen.getByTestId('lens-no-replacement')).toHaveTextContent(
      /No standardized PQC successor/
    )
  })

  it('the pre-split ?mechanism=RSA deep link lands on RSA signatures', () => {
    renderAt('&mechanism=RSA')
    expect(screen.getByTestId('lens-replacement')).toBeInTheDocument()
    expect(screen.getAllByText('RSA signatures').length).toBeGreaterThan(0)
  })
})

describe('landscape tile — per-row Learn module', () => {
  it('a row whose module differs from the industry default shows its own Learn chip; the default rows do not', () => {
    renderAt('&industry=IT%20Industry%20%2F%20Software')
    // eslint-disable-next-line testing-library/no-node-access
    const ssh = document.querySelector('[data-use-case="it-ssh"]') as HTMLElement
    expect(within(ssh).getByTestId('row-learn-module')).toHaveTextContent(/VPN|SSH/i)
    // eslint-disable-next-line testing-library/no-node-access
    const libs = document.querySelector('[data-use-case="it-libraries"]') as HTMLElement
    expect(within(libs).queryByTestId('row-learn-module')).toBeNull()
  })

  it('the industry rollup lists every module its rows name, default first', () => {
    renderAt('&industry=Cross-Industry')
    // The industry rollup is one closed section of the industry view.
    fireEvent.click(screen.getByRole('button', { name: /Learn, standards, tools and regulatory/ }))
    const links = screen.getAllByRole('link').map((a) => a.getAttribute('href') ?? '')
    for (const m of [
      'tls-basics',
      'pki-workshop',
      'email-signing',
      'code-signing',
      'vpn-pqc',
      'dnssec-pqc',
    ]) {
      expect(
        links.some((h) => h.startsWith(`/learn/${m}`)),
        `rollup lacks ${m}`
      ).toBe(true)
    }
  })
})
