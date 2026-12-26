// SPDX-License-Identifier: AGPL-3.0-only
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { getAlgorithm } from '@/data/algorithmProperties'
import { FIRMWARE_SIGNING_ALGORITHMS, PACKAGE_MANAGERS } from './constants'
import { PackageSigning } from './workshop/PackageSigning'
import { SecureBootChain } from './workshop/SecureBootChain'

const flat = (el: HTMLElement) => (el.textContent ?? '').replace(/\s+/g, ' ')

describe('code signing: figures and statuses', () => {
  it('gives LMS and XMSS sizes for the H=20 parameter sets the lesson describes', () => {
    const [lms, xmss] = FIRMWARE_SIGNING_ALGORITHMS
    expect(lms.parameterSet).toContain('H20/W8')
    expect(lms.signatureSize).toBe(getAlgorithm('LMS-SHA256 (H20/W8)').signatureOrCiphertextBytes)
    expect(lms.publicKeySize).toBe(getAlgorithm('LMS-SHA256 (H20/W8)').publicKeyBytes)
    expect(xmss.parameterSet).toBe('XMSS-SHA2_20_256')
    expect(xmss.signatureSize).toBe(getAlgorithm('XMSS-SHA2_20').signatureOrCiphertextBytes)
  })

  it('separates Red Hat signing its packages from the Technology Preview signing feature', () => {
    const rpm = PACKAGE_MANAGERS.find((p) => p.name === 'RPM (Red Hat)')!
    expect(rpm.pqcStatus).toMatch(/Red Hat signs its own packages/)
    expect(rpm.pqcStatus).toMatch(/signing your own this way is a Technology Preview/)
  })

  it('uses SHA-512 for the hybrid RPM signature and SHA-256 for the RSA example', () => {
    const { container, unmount } = render(<PackageSigning />)
    fireEvent.click(screen.getByRole('button', { name: /Sign Package/ }))
    expect(flat(container)).toContain('Computing SHA-512 digest')
    expect(flat(container)).not.toContain('Computing SHA-256 digest')
    unmount()
    const view = render(<PackageSigning />)
    fireEvent.click(screen.getByRole('button', { name: /Classical \(RSA-4096\)/ }))
    fireEvent.click(screen.getByRole('button', { name: /Sign Package/ }))
    expect(flat(view.container)).toContain('Computing SHA-256 digest')
  })

  it('does not give a used leaf back when the walkthrough is reset', async () => {
    const { container } = render(
      <MemoryRouter>
        <SecureBootChain />
      </MemoryRouter>
    )
    fireEvent.click(screen.getByRole('button', { name: /Sign Firmware Image/ }))
    await screen.findByText('Firmware Signed Successfully', undefined, { timeout: 5000 })
    fireEvent.click(screen.getByRole('button', { name: /Reset/ }))
    expect(flat(container)).toContain('Current Leaf Index1')
  }, 10000)
})
