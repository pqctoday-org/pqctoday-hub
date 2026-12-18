// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom'
import { EmbedProvider } from '../../../../../embed/EmbedProvider'
import { PKIIntroduction } from './PKIIntroduction'

function pageText(): string {
  render(
    <EmbedProvider>
      <MemoryRouter>
        <PKIIntroduction onNavigateToWorkshop={() => {}} />
      </MemoryRouter>
    </EmbedProvider>
  )
  return (document.body.textContent ?? '').replace(/\s+/g, ' ')
}

describe('PKI introduction: CNSA 2.0 and size comparison', () => {
  it('states the current CNSA 2.0 lifecycle for national security systems only', () => {
    const text = pageText()
    expect(text).toMatch(/national security systems only/)
    expect(text).toMatch(/new acquisitions from 1 January 2027/)
    expect(text).toMatch(/phased out by 31 December 2030 absent an exception/)
    expect(text).toMatch(/mandated by 31 December 2031 unless otherwise noted/)
    expect(text).toMatch(/NIST SP 800-131A Rev 3 \(Initial Public Draft\)/)
    // the superseded "2033 for large PKI" schedule is only mentioned as the earlier advisory's view
    expect(text).not.toMatch(/exclusive PQC use in national security systems by 2033/)
    expect(text).toMatch(/earlier 2022 advisory anticipated a later 2033 date/)
  })

  it('gives signature and public-key sizes together and distinguishes DER ECDSA and pure PQC signing', () => {
    const text = pageText()
    expect(text).toMatch(/RSA-2048 signature is 256 B/)
    expect(text).toMatch(
      /ECDSA P-256 signature is 70–72 B \(ASN\.1 DER.*65 B uncompressed public key/
    )
    expect(text).toMatch(
      /pure ML-DSA, SLH-DSA, and EdDSA.*hashes internally \(RFC 9881, RFC 9909, RFC 8410\)/
    )
    expect(text).toMatch(/3,309 B signature and 1,952 B public key/)
    expect(text).toMatch(/7,856 B signature and 32 B public key/)
    expect(text).not.toMatch(/Small signatures \(256-512 B\)/)
  })

  it('navigates directly to step index 5 when clicking Try MTC Comparison in Workshop', () => {
    const nav = vi.fn()
    render(
      <EmbedProvider>
        <MemoryRouter>
          <PKIIntroduction onNavigateToWorkshop={nav} />
        </MemoryRouter>
      </EmbedProvider>
    )
    fireEvent.click(screen.getByRole('button', { name: /Try MTC Comparison in Workshop/i }))
    expect(nav).toHaveBeenCalledWith(5)
  })
})
