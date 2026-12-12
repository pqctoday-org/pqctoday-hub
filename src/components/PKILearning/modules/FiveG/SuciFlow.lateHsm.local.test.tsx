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
  importAES: vi.fn(() => 31),
  aesEncrypt: vi.fn(() => ({ ciphertext: new Uint8Array(5).fill(0xcc) })),
  importHMAC: vi.fn(() => 32),
  hmac: vi.fn(() => new Uint8Array(32).fill(0xdd)),
}))
vi.mock('@/hooks/useHSM', () => ({ useHSM: () => hsm }))
vi.mock('@/wasm/softhsm', async (original) => ({
  ...(await original<typeof import('@/wasm/softhsm')>()),
  hsm_generateECKeyPair: wasm.generateEC,
  hsm_extractECPoint: wasm.extractPoint,
  hsm_importAESKey: wasm.importAES,
  hsm_aesEncrypt: wasm.aesEncrypt,
  hsm_importHMACKey: wasm.importHMAC,
  hsm_hmac: wasm.hmac,
}))
vi.mock('@/components/shared/LiveHSMToggle', () => ({ LiveHSMToggle: () => null }))
vi.mock('@/components/shared/Pkcs11LogPanel', () => ({ Pkcs11LogPanel: () => null }))
vi.mock('@/services/crypto/OpenSSLService', () => ({
  openSSLService: { execute: vi.fn() },
}))

beforeEach(() => {
  vi.restoreAllMocks()
  Object.values(wasm).forEach((fn) => fn.mockClear())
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

  it('encrypts the MSIN and computes the MAC in software when K_enc and K_mac came from software', async () => {
    vi.spyOn(fiveGService, 'generateEphemeralKey').mockResolvedValue({
      output: 'Fixture ephemeral key',
      privKey: 'eph.key',
      pubKey: 'eph.pub',
    } as Awaited<ReturnType<typeof fiveGService.generateEphemeralKey>>)
    vi.spyOn(fiveGService, 'computeSharedSecret').mockResolvedValue(
      'Fixture shared secret' as Awaited<ReturnType<typeof fiveGService.computeSharedSecret>>
    )
    vi.spyOn(fiveGService, 'deriveKeys').mockResolvedValue(
      'Fixture derived keys' as Awaited<ReturnType<typeof fiveGService.deriveKeys>>
    )
    vi.spyOn(fiveGService, 'encryptMSIN').mockImplementation(async () => {
      fiveGService.state.encryptedMSINHex = 'ab'.repeat(5)
      return 'Fixture software MSIN ciphertext'
    })
    vi.spyOn(fiveGService, 'computeMAC').mockImplementation(async () => {
      fiveGService.state.macTagHex = '12'.repeat(8)
      return 'Fixture software MAC'
    })
    const user = userEvent.setup()
    render(<SuciFlow onBack={vi.fn()} />)
    // Steps 1-6 run before the HSM is ready: K_enc and K_mac are derived in software.
    for (let i = 0; i < 6; i++) {
      await user.click(screen.getByRole('button', { name: 'Run step' }))
      await user.click(await screen.findByRole('button', { name: 'Next step' }))
    }
    await screen.findByRole('heading', { name: /^7\. Encrypt MSIN/ })
    // The HSM finishes starting before step 7.
    hsm.isReady = true
    hsm.moduleRef.current = {}
    hsm.hSessionRef.current = 1
    await user.click(screen.getByRole('button', { name: 'Run step' }))
    await user.click(await screen.findByRole('button', { name: 'Next step' }))
    await screen.findByRole('heading', { name: /^8\. Compute MAC/ })
    await user.click(screen.getByRole('button', { name: 'Run step' }))
    await screen.findByRole('button', { name: 'Next step' })

    expect(wasm.importAES).not.toHaveBeenCalled()
    expect(wasm.aesEncrypt).not.toHaveBeenCalled()
    expect(wasm.importHMAC).not.toHaveBeenCalled()
    expect(wasm.hmac).not.toHaveBeenCalled()
    expect(fiveGService.state.encryptedMSINHex).toBe('ab'.repeat(5))
    expect(fiveGService.state.macTagHex).toBe('12'.repeat(8))
  })
})
