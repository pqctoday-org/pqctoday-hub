// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Step 1 shows the public key size it says it shows, and Step 4 gives the real range of
 * SHA-256/192 LMS signature sizes (RFC 8554 layout with SP 800-208 n = m = 24).
 */
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { LMSKeyGenDemo } from './workshop/LMSKeyGenDemo'
import { lmsPublicKeyBytes, lmsSignatureBytes } from './data/signatureSizes'
import slhDsaSource from './workshop/SLHDSALiveDemo.tsx?raw'

vi.mock('@/hooks/useHSM', () => ({
  useHSM: () => ({
    isReady: false,
    moduleRef: { current: null },
    hSessionRef: { current: 0 },
    registerKey: vi.fn(),
    keys: [],
    log: [],
    clearLog: vi.fn(),
  }),
}))
vi.mock('@/components/shared/LiveHSMToggle', () => ({ LiveHSMToggle: () => null }))

describe('StatefulSignatures: sizes shown to the learner', () => {
  it.each([
    ['lms-h10-w4', 32],
    ['lms-sha256-m24-h10-w4', 24],
  ])('Step 1 shows the public key size for %s', (id, m) => {
    render(<LMSKeyGenDemo initialParamId={id} />)
    const bare = lmsPublicKeyBytes(m)
    expect(screen.getByText(`${bare + 4} B (HSS; ${bare} B bare LMS)`)).toBeInTheDocument()
  })

  it('Step 4 gives the 192-bit signature range', () => {
    expect(lmsSignatureBytes(24, 26, 24, 5)).toBe(780) // H5, W8
    expect(lmsSignatureBytes(24, 200, 24, 25)).toBe(5436) // H25, W1
    expect(slhDsaSource).toContain('about 0.8 to 5.4 KB for 192-bit parameter sets')
  })
})
