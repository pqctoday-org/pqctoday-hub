// SPDX-License-Identifier: AGPL-3.0-only
import 'reflect-metadata'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { X509Certificate } from '@peculiar/x509'
import { CertParser } from './CertParser'
import { CHAIN_SAMPLE } from './measuredChainSample'

const state = vi.hoisted(() => ({
  execute: vi.fn(),
  addFile: vi.fn(),
}))

vi.mock('@/store/useModuleStore', () => ({
  useModuleStore: (select?: (value: unknown) => unknown) => {
    const store = {
      artifacts: { keys: [], csrs: [], certificates: [], crls: [] },
      addKey: vi.fn(),
      addCSR: vi.fn(),
      addCertificate: vi.fn(),
      addCRL: vi.fn(),
    }
    return select ? select(store) : store
  },
}))

vi.mock('@/components/OpenSSLStudio/store', () => {
  const hook = (select?: (value: unknown) => unknown) => {
    const store = { files: [], addFile: state.addFile }
    return select ? select(store) : store
  }
  hook.getState = () => ({ files: [], addFile: state.addFile })
  return { useOpenSSLStore: hook }
})

vi.mock('../../../OpenSSLStudio/store', () => {
  const hook = (select?: (value: unknown) => unknown) => {
    const store = { files: [], addFile: state.addFile }
    return select ? select(store) : store
  }
  hook.getState = () => ({ files: [], addFile: state.addFile })
  return { useOpenSSLStore: hook }
})

vi.mock('@/services/crypto/OpenSSLService', () => ({
  openSSLService: {
    execute: (...args: unknown[]) => state.execute(...args),
    deleteFile: vi.fn().mockResolvedValue(undefined),
  },
}))

describe('PKIWorkshop certificate & CRL error regressions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    if (!globalThis.URL.createObjectURL) {
      globalThis.URL.createObjectURL = vi.fn(() => 'blob:mock')
    }
    state.execute.mockResolvedValue({
      stdout: 'Certificate:\n    Data:\n        Version: 3 (0x2)\n',
      stderr: '',
      files: [{ name: 'manual_input.der', data: new Uint8Array([0x30, 0x03, 0x02, 0x01, 0x01]) }],
    })
  })

  it('Load Example provides a valid X.509 v3 certificate with >= 365 days remaining', () => {
    render(<CertParser onComplete={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: /Load Example/i }))

    const textarea = screen.getByRole('textbox', {
      name: 'Certificate, CSR or CRL PEM',
    }) as HTMLTextAreaElement
    expect(textarea.value).toContain('-----BEGIN CERTIFICATE-----')

    const parsed = new X509Certificate(textarea.value)
    const remainingDays = (parsed.notAfter.getTime() - Date.now()) / (24 * 60 * 60 * 1000)
    expect(remainingDays).toBeGreaterThanOrEqual(365)
    expect(parsed.extensions.length).toBeGreaterThanOrEqual(3)
  })

  it('uses openssl crl (not openssl x509) when converting a CRL to DER', async () => {
    render(<CertParser onComplete={vi.fn()} />)
    const textarea = screen.getByRole('textbox', { name: 'Certificate, CSR or CRL PEM' })
    fireEvent.change(textarea, {
      target: { value: '-----BEGIN X509 CRL-----\nMIIB\n-----END X509 CRL-----' },
    })

    const toDerBtn = screen.getByRole('button', { name: /To DER/i })
    expect(toDerBtn).not.toBeDisabled()
    fireEvent.click(toDerBtn)

    await waitFor(() => expect(state.execute).toHaveBeenCalledTimes(1))
    expect(state.execute.mock.calls[0][0]).toBe(
      'openssl crl -in "manual_input.crl" -outform DER -out "manual_input.der"'
    )
  })

  it('keeps MeasuredChainExample pinned checkTime strictly inside its declared sample validity window', () => {
    const notBefore = Date.parse(CHAIN_SAMPLE.notBefore)
    const checkTime = Date.parse(CHAIN_SAMPLE.checkTime)
    const notAfter = Date.parse(CHAIN_SAMPLE.notAfter)
    expect(checkTime).toBeGreaterThan(notBefore)
    expect(checkTime).toBeLessThan(notAfter)
  })
})
