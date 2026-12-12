// SPDX-License-Identifier: AGPL-3.0-only
// The browser HSM starts on its own after the page loads. When the home-network key was
// made in software before it was ready, the UE ephemeral key must stay in software too:
// an HSM ephemeral key would replace the public key the software path derives with.
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SuciFlow } from './SuciFlow'
import { fiveGService } from './services/FiveGService'
import { openSSLService } from '@/services/crypto/OpenSSLService'

const hsm = vi.hoisted(() => ({
  isReady: false,
  moduleRef: { current: null as unknown },
  hSessionRef: { current: 0 },
  slotRef: { current: 0 },
  log: [],
  keys: [],
  initialize: vi.fn(),
  clearLog: vi.fn(),
  clearKeys: vi.fn(),
  removeKey: vi.fn(),
  addStepLog: vi.fn(),
  registerKey: vi.fn(),
}))
const wasm = vi.hoisted(() => ({
  generateEC: vi.fn(() => ({ pubHandle: 21, privHandle: 22 })),
  extractPoint: vi.fn(() => new Uint8Array(32).fill(0xee)),
}))
vi.mock('@/hooks/useHSM', () => ({ useHSM: () => hsm }))
vi.mock('@/wasm/softhsm', async (original) => ({
  ...(await original<typeof import('@/wasm/softhsm')>()),
  hsm_generateECKeyPair: wasm.generateEC,
  hsm_extractECPoint: wasm.extractPoint,
}))
vi.mock('@/components/shared/LiveHSMToggle', () => ({ LiveHSMToggle: () => null }))
vi.mock('@/components/shared/Pkcs11LogPanel', () => ({ Pkcs11LogPanel: () => null }))
vi.mock('@/services/crypto/OpenSSLService', () => ({
  openSSLService: { execute: vi.fn() },
}))

beforeEach(() => {
  vi.restoreAllMocks()
  wasm.generateEC.mockClear()
  wasm.extractPoint.mockClear()
  hsm.isReady = false
  hsm.moduleRef.current = null
  hsm.hSessionRef.current = 0
  vi.mocked(openSSLService.execute)
    .mockReset()
    .mockResolvedValue({ stdout: '', stderr: '', files: [] })
  localStorage.clear()
  sessionStorage.clear()
  fiveGService.state = {}
  fiveGService.testVectors = undefined
  vi.spyOn(fiveGService, 'generateNetworkKey').mockResolvedValue({
    output: 'Fixture HN-key prerequisite ready',
    pubKeyFile: 'hn.pub',
    privKeyFile: 'hn.key',
  })
  vi.spyOn(fiveGService, 'provisionUSIM').mockResolvedValue('Fixture provisioning')
  vi.spyOn(fiveGService, 'retrieveKey').mockResolvedValue('Fixture HN-public-key retrieval')
  vi.spyOn(fiveGService, 'cleanup').mockImplementation(async () => {
    fiveGService.state = {}
    fiveGService.generatedFiles.clear()
  })
  vi.spyOn(fiveGService, 'getTimestamp').mockReturnValue('sample-late-hsm')
  vi.spyOn(fiveGService, 'readFileHex').mockImplementation(async (name) =>
    name.includes('_priv_') ? '11'.repeat(32) : '22'.repeat(32)
  )
})

describe('SUCI: a home-network key made before the HSM was ready', () => {
  it('keeps the ephemeral key in software after the HSM becomes ready', async () => {
    const user = userEvent.setup()
    render(<SuciFlow onBack={vi.fn()} />)
    // Steps 1-3 run before the HSM is ready: the home-network key is made in software.
    for (let i = 0; i < 3; i++) {
      await user.click(screen.getByRole('button', { name: 'Run step' }))
      await user.click(await screen.findByRole('button', { name: 'Next step' }))
    }
    await screen.findByRole('heading', { name: /^4\. Generate Ephemeral Key/ })
    // The HSM finishes starting before step 4.
    hsm.isReady = true
    hsm.moduleRef.current = {}
    hsm.hSessionRef.current = 1
    await user.click(screen.getByRole('button', { name: 'Run step' }))
    await screen.findByRole('button', { name: 'Next step' })

    expect(wasm.generateEC).not.toHaveBeenCalled()
    expect(fiveGService.state.ephemeralPubKeyHex ?? '').not.toBe('ee'.repeat(32))
  })
})
