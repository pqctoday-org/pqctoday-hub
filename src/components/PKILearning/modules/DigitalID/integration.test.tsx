// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'

import { DigitalIDModule as DigitalID } from './index'

const renderWithRouter = () =>
  render(
    <MemoryRouter>
      <DigitalID />
    </MemoryRouter>
  )

// Mock OpenSSL Service to avoid Web Worker initialization in tests
vi.mock('../../../../services/crypto/OpenSSLService', async () => {
  // This is a controlled-provider UI-flow test, not the WASM worker or an
  // interoperability/conformance test. Native Node crypto supplies valid
  // P-256 keys, DER signatures and digests for the actual requested inputs.
  const { generateKeyPairSync, sign, verify, createHash } = await import('node:crypto')
  const pair = generateKeyPairSync('ec', { namedCurve: 'P-256' })
  const publicPem = pair.publicKey.export({ format: 'pem', type: 'spki' }).toString()
  const privatePem = pair.privateKey.export({ format: 'pem', type: 'pkcs8' }).toString()
  return {
    openSSLService: {
      execute: vi
        .fn()
        .mockImplementation(
          async (command: string, files: { name: string; data: Uint8Array }[] = []) => {
            // Mock responses based on command
            if (command.includes('genpkey')) {
              return {
                stdout: privatePem,
                stderr: '',
                files: [],
              }
            }
            if (command.includes('pkey -in') && command.includes('-pubout')) {
              return {
                stdout: publicPem,
                stderr: '',
                files: [],
              }
            }
            if (command.includes('dgst')) {
              const args = command.split(/\s+/)
              const fileBytes = (name: string) => {
                const file = files.find((f) => f.name === name)
                if (!file) throw new Error(`Missing controlled-provider input: ${name}`)
                return Buffer.from(file.data)
              }
              const data = fileBytes(args[args.length - 1])
              const digest = args.includes('-sha384') ? 'sha384' : 'sha256'
              const outMatch = command.match(/-out\s+([^\s]+)/)
              if (outMatch) {
                const outFile = outMatch[1]
                const signature = sign(digest, data, {
                  key: fileBytes(args[args.indexOf('-sign') + 1]),
                  dsaEncoding: 'der',
                })
                return {
                  stdout: '',
                  stderr: '',
                  files: [{ name: outFile, data: new Uint8Array(signature) }],
                }
              }
              if (command.includes('-verify')) {
                const valid = verify(
                  digest,
                  data,
                  fileBytes(args[args.indexOf('-verify') + 1]),
                  fileBytes(args[args.indexOf('-signature') + 1])
                )
                return {
                  stdout: valid ? 'Verified OK' : 'Verification Failure',
                  stderr: '',
                  files: [],
                }
              }
              return {
                stdout: `${digest}(file)= ${createHash(digest).update(data).digest('hex')}`,
                stderr: '',
                files: [],
              }
            }
            return { stdout: 'Mock Output', stderr: '', files: [] }
          }
        ),
      deleteFile: vi.fn(),
    },
  }
})

// Prevent LiveHSMToggle from auto-initializing the WASM HSM during unit tests.
// Without this, PIDIssuerComponent uses the PKCS#11 path for key generation which produces
// keys without a `privateKey` field — breaking `signData` in the RelyingParty step.
vi.mock('@/components/shared/LiveHSMToggle', () => ({
  LiveHSMToggle: () => null,
}))

// Stateful mock for OpenSSL Store
const mockFiles = [
  { name: 'mock_key.pem', content: new Uint8Array(32) },
  { name: 'pid_private.pem', content: new Uint8Array(32) },
  { name: 'pid_public.pem', content: new Uint8Array(32) },
  { name: 'diploma_private.pem', content: new Uint8Array(32) },
  { name: 'diploma_public.pem', content: new Uint8Array(32) },
]

vi.mock('../../../OpenSSLStudio/store', () => ({
  useOpenSSLStore: () => ({
    files: mockFiles,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    addFile: (file: any) => mockFiles.push(file),
    getFile: (name: string) =>
      mockFiles.find((f) => f.name === name) || { name, content: new Uint8Array(32) },
    getFiles: () => mockFiles,
    removeFile: vi.fn(),
    refreshFiles: vi.fn(),
  }),
}))

describe('EUDI Digital ID Integration', () => {
  it('renders the Digital ID module with its full tab set', () => {
    renderWithRouter()

    expect(screen.getByText('EUDI Digital Identity Wallet')).toBeDefined()
    // ModuleShell's STANDARD_TABS: asserted in full so a tab silently
    // appearing or disappearing fails here. This test claimed "4-tab
    // navigation" until 2026-07-31 while the module actually rendered six.
    expect(screen.getByRole('tab', { name: 'Visual' })).toBeDefined()
    expect(screen.getByRole('tab', { name: 'Learn' })).toBeDefined()
    expect(screen.getByRole('tab', { name: 'Workshop' })).toBeDefined()
    expect(screen.getByRole('tab', { name: 'Exercises' })).toBeDefined()
    expect(screen.getByRole('tab', { name: 'References' })).toBeDefined()
    expect(screen.getByRole('tab', { name: 'Tools & Products' })).toBeDefined()
    // Switch to Learn tab — shows eIDAS 2.0 overview content
    fireEvent.click(screen.getByRole('tab', { name: 'Learn' }))
    expect(screen.getAllByText(/What is eIDAS 2\.0/i).length).toBeGreaterThan(0)
  })

  it('allows navigation between workshop steps', async () => {
    renderWithRouter()

    // Switch to Workshop tab
    fireEvent.click(screen.getByText('Workshop'))

    await waitFor(() => {
      // Workshop step pills should be visible
      expect(screen.getAllByText(/EUDI Wallet/i).length).toBeGreaterThan(0)
    })

    // Navigate to PID Issuer step (step 2 in the step strip)
    fireEvent.click(screen.getByRole('button', { name: /^Step 2:/ }))
    await waitFor(() => {
      expect(screen.getByText(/National Identity Authority/i)).toBeDefined()
    })

    // Navigate to Bank (RP) step
    fireEvent.click(screen.getByRole('button', { name: /^Step 4:/ }))
    await waitFor(() => {
      expect(screen.getByText(/Bank \(Relying Party\)/i)).toBeDefined()
    })
  })

  it('issues the PID and refuses a bank request that also requires a diploma', async () => {
    renderWithRouter()

    // Switch to Workshop tab first
    fireEvent.click(screen.getByText('Workshop'))

    // 1. Navigate to PID Issuer step (step 2 in the step strip)
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /^Step 2:/ })).toBeDefined()
    })
    fireEvent.click(screen.getByRole('button', { name: /^Step 2:/ }))
    await waitFor(() => {
      expect(screen.getByText(/National Identity Authority/i)).toBeDefined()
    })

    // 2. Start Flow
    const startBtn = screen.getByRole('button', { name: /Start Issuance Flow/i })
    fireEvent.click(startBtn)

    // 3. Authenticate and Run
    const authBtn = await screen.findByRole('button', { name: /Proceed with Authentication/i })
    fireEvent.click(authBtn)

    // 4. Wait for Completion
    await waitFor(
      () => {
        expect(screen.getByText(/Success!/i)).toBeDefined()
        expect(screen.getByText(/PID has been securely stored/i)).toBeDefined()
      },
      { timeout: 6000 }
    )

    // 5. Navigate to Bank (RP) step (step 4 in the step strip)
    fireEvent.click(screen.getByRole('button', { name: /^Step 4:/ }))
    await waitFor(() => {
      expect(screen.getByText(/Bank \(Relying Party\)/i)).toBeDefined()
    })

    // Step 1: Login
    const loginBtn = await screen.findByRole('button', { name: /Login with Wallet/i })
    fireEvent.click(loginBtn)

    // Step 2: Consent (Disclosure)
    const consentBtn = await screen.findByRole('button', { name: /Consent & Share/i })
    fireEvent.click(consentBtn)

    // Step 3: Wait for Presentation/Verification (Automated step with spinner)
    const checkBtn = await screen.findByRole(
      'button',
      { name: /Check Verification Result/i },
      { timeout: 10000 }
    )
    fireEvent.click(checkBtn)

    expect(await screen.findByText(/Account Opening Refused/i)).toBeDefined()
    expect(screen.getByRole('alert').textContent).toContain('degree (diploma)')
  }, 30000)
})
