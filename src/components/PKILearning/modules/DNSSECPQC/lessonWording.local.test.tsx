// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { DNSSECIntroduction } from './components/DNSSECIntroduction'
import { SignatureSizeExplorer } from './simulate/SignatureSizeExplorer'
import { SignedMxExercise } from './simulate/SignedMxExercise'
import { ValidationChainWalkthrough } from './simulate/ValidationChainWalkthrough'
import source from './index.tsx?raw'

const text = () => (document.body.textContent ?? '').replace(/\s+/g, ' ')

describe('DNSSEC lesson wording', () => {
  it('names the current draft, the signed test zone and the resolver policy', () => {
    render(
      <MemoryRouter>
        <DNSSECIntroduction onNavigateToSimulate={vi.fn()} />
      </MemoryRouter>
    )
    const t = text()
    expect(t).toMatch(/draft-westerbaan-dnssec-mldsa-05/)
    expect(t).toMatch(/valid\.mldsa44\.dnstest\.dev as a live ML-DSA-44-signed test zone/)
    expect(t).toMatch(/applies to any zone that publishes the records/)
    expect(t).toMatch(/also requires a valid post-quantum path/)
    expect(t).toMatch(/DNSKEY responses are larger still/)
    expect(t).not.toMatch(/consolidated in RFC 9364|right now|real-world siblings/)
  })

  it('labels the post-quantum leaf with the zone that signs the record', () => {
    render(<ValidationChainWalkthrough />)
    expect(text()).toMatch(/valid\.mldsa44\.dnstest\.dev \(test zone\)/)
    fireEvent.click(screen.getByRole('button', { name: 'Full deployment (target)' }))
    expect(text()).toMatch(/the state the whole DNS would need to reach/)
  })

  it('does not call ECDSA P-256 the most compact algorithm and marks the Fregly draft expired', () => {
    render(<SignatureSizeExplorer initialHighlight="ECDSA P-256" />)
    expect(text()).toMatch(/One of the most compact DNSSEC algorithms/)
    fireEvent.click(screen.getByRole('button', { name: /SLH-DSA-SHA2-128s/ }))
    expect(text()).toMatch(/expired 1 October 2026/)
  })

  it('warns that a 4,096 B UDP budget risks fragmentation', () => {
    render(<SignedMxExercise />)
    expect(text()).toMatch(/above the 1,400 B maximum that RFC 9715 recommends/)
  })

  it('tells dig not to retry over TCP when looking for the tc flag', () => {
    expect(source).toContain('dig +dnssec +bufsize=1232 +ignore')
  })
})
