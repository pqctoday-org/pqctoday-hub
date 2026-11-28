// SPDX-License-Identifier: AGPL-3.0-only
import { afterEach, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ProviderPatternWorkshop } from './ProviderPatternWorkshop'

const sample = vi.hoisted(() => ({
  module: { sample: true },
  keygen: vi.fn(() => ({ pubHandle: 11, privHandle: 12 })),
  extract: vi.fn(() => new Uint8Array([1, 2, 3])),
  list: vi.fn(() => [0x0f, 0x17, 0x2d, 0x403b, 0x80001234]),
  info: vi.fn(),
  registerKey: vi.fn(),
  clearLog: vi.fn(),
}))
vi.mock('@/hooks/useHSM', () => ({
  useHSM: () => ({
    isReady: true,
    moduleRef: { current: sample.module },
    hSessionRef: { current: 7 },
    slotRef: { current: 3 },
    keys: [],
    log: [],
    registerKey: sample.registerKey,
    clearLog: sample.clearLog,
  }),
}))
vi.mock('@/wasm/softhsm', () => ({
  hsm_generateMLDSAKeyPair: sample.keygen,
  hsm_extractKeyValue: sample.extract,
  hsm_getMechanismList: sample.list,
  hsm_getMechanismInfo: sample.info,
}))
vi.mock('@/components/shared/LiveHSMToggle', () => ({
  LiveHSMToggle: ({ operations }: { operations: string[] }) => (
    <p aria-label="Advertised sample operations">{operations.join(', ')}</p>
  ),
}))
vi.mock('@/components/shared/Pkcs11LogPanel', () => ({ Pkcs11LogPanel: () => null }))
vi.mock('@/components/shared/HsmKeyInspector', () => ({ HsmKeyInspector: () => null }))

afterEach(() => {
  vi.restoreAllMocks()
})

it('shows both Bouncy Castle key generation examples, Java and C#, without a duplicate key', () => {
  const errors = vi.spyOn(console, 'error').mockImplementation(() => undefined)
  render(<ProviderPatternWorkshop />)
  expect(screen.getAllByText('Java').length).toBeGreaterThan(0)
  expect(screen.getAllByText('C#').length).toBeGreaterThan(0)
  const keyWarnings = errors.mock.calls.filter((args) =>
    args.some((a) => typeof a === 'string' && a.includes('same key'))
  )
  expect(keyWarnings).toEqual([])
})
