// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'

// Mock HsmContext
vi.mock('./HsmContext', () => ({
  useHsmContext: () => ({
    moduleRef: { current: null },
    hSessionRef: { current: 0 },
    isReady: false,
    autoInit: vi.fn().mockResolvedValue(true),
  }),
  HsmProvider: ({ children }: { children: React.ReactNode }) => children,
}))

// Mock the openssh engine — WASM not available in jsdom
vi.mock('@/wasm/openssh', () => ({
  sshEngine: {
    runHandshake: vi.fn(),
    terminate: vi.fn(),
    bindHsm: vi.fn(),
  },
  SSH_KEX_OPTIONS: [
    { id: 'curve25519-sha256', label: 'curve25519-sha256 (classical)', family: 'classical' },
    {
      id: 'mlkem512-curve25519-sha256',
      label: 'mlkem512-curve25519-sha256 (hybrid)',
      family: 'hybrid',
    },
    {
      id: 'mlkem768-curve25519-sha256',
      label: 'mlkem768-curve25519-sha256 (hybrid)',
      family: 'hybrid',
    },
    {
      id: 'mlkem1024-curve25519-sha256',
      label: 'mlkem1024-curve25519-sha256 (hybrid)',
      family: 'hybrid',
    },
    {
      id: 'mlkem512-nistp256-sha256',
      label: 'mlkem512-nistp256-sha256 (hybrid)',
      family: 'hybrid',
    },
    {
      id: 'mlkem768-nistp256-sha256',
      label: 'mlkem768-nistp256-sha256 (hybrid)',
      family: 'hybrid',
    },
    { id: 'mlkem768', label: 'mlkem768 (pure ML-KEM)', family: 'pure' },
    { id: 'mlkem1024', label: 'mlkem1024 (pure ML-KEM)', family: 'pure' },
  ],
  SSH_HOST_KEY_OPTIONS: [
    { id: 'ssh-ed25519', label: 'ssh-ed25519 (classical)' },
    { id: 'ssh-mldsa-44', label: 'ssh-mldsa-44 (PQC)' },
    { id: 'ssh-mldsa-65', label: 'ssh-mldsa-65 (PQC)' },
    { id: 'ssh-mldsa-87', label: 'ssh-mldsa-87 (PQC)' },
    // 2026-08-31 SLH-DSA UI wiring — mirrors the real SSH_HOST_KEY_OPTIONS
    // array in src/wasm/openssh.ts, so this mock doesn't silently drift out
    // of sync with what the panel actually renders.
    { id: 'ssh-slh-dsa-sha2-128s', label: 'ssh-slh-dsa-sha2-128s (PQC)' },
    { id: 'ssh-slh-dsa-sha2-128f', label: 'ssh-slh-dsa-sha2-128f (PQC)' },
    { id: 'ssh-slh-dsa-shake-128s', label: 'ssh-slh-dsa-shake-128s (PQC)' },
    { id: 'ssh-slh-dsa-shake-128f', label: 'ssh-slh-dsa-shake-128f (PQC)' },
    { id: 'ssh-slh-dsa-sha2-256s', label: 'ssh-slh-dsa-sha2-256s (PQC)' },
    { id: 'ssh-slh-dsa-sha2-256f', label: 'ssh-slh-dsa-sha2-256f (PQC)' },
    { id: 'ssh-slh-dsa-shake-256s', label: 'ssh-slh-dsa-shake-256s (PQC)' },
    { id: 'ssh-slh-dsa-shake-256f', label: 'ssh-slh-dsa-shake-256f (PQC)' },
  ],
}))

// Mock Pkcs11LogPanel — avoids complex rendering in unit tests
vi.mock('@/components/shared/Pkcs11LogPanel', () => ({
  Pkcs11LogPanel: ({ log }: { log: unknown[] }) => (
    <div data-testid="pkcs11-log">{log.length} calls</div>
  ),
}))

// Mock ChromiumGateBanner
vi.mock('@/components/shared/ChromiumGateBanner', () => ({
  ChromiumGateBanner: () => null,
  useChromiumGate: () => ({ supported: true }),
}))

import { SshSimulationPanel } from './SshSimulationPanel'
import { sshEngine } from '@/wasm/openssh'

function renderPanel() {
  return render(
    <MemoryRouter>
      <SshSimulationPanel />
    </MemoryRouter>
  )
}

describe('SshSimulationPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders the tool title', () => {
    renderPanel()
    expect(screen.getByText('PQC SSH Simulator')).toBeInTheDocument()
  })

  it('renders the run button in idle state', () => {
    renderPanel()
    expect(screen.getByRole('button', { name: /run.*comparison/i })).toBeInTheDocument()
  })

  it('renders the reset button', () => {
    renderPanel()
    expect(screen.getByRole('button', { name: /start over/i })).toBeInTheDocument()
  })

  it('renders the comparison panel with empty placeholders', () => {
    renderPanel()
    expect(screen.getByText('Classical (ecdsa-nistp256 + curve25519)')).toBeInTheDocument()
    expect(screen.getByText(/ML-DSA-65.*ML-KEM-768/i)).toBeInTheDocument()
  })

  it('renders the handshake log tab with idle message', () => {
    renderPanel()
    expect(screen.getByText(/Click.*Run comparison/i)).toBeInTheDocument()
  })

  it('calls sshEngine.terminate on reset', () => {
    renderPanel()
    fireEvent.click(screen.getByRole('button', { name: /start over/i }))
    expect(sshEngine.terminate).toHaveBeenCalled()
  })

  it('links to the learn module', () => {
    renderPanel()
    const learnLink = screen.getByRole('link', { name: /learn/i })
    expect(learnLink).toHaveAttribute('href', '/learn/vpn-ssh-pqc')
  })

  it('shows the PKCS#11 calls tab', () => {
    renderPanel()
    expect(screen.getByRole('tab', { name: /pkcs#?11/i })).toBeInTheDocument()
  })

  it('shows the wire packets tab unconditionally', () => {
    renderPanel()
    expect(screen.getByRole('tab', { name: /wire packets/i })).toBeInTheDocument()
  })

  it('description distinguishes genuine and modeled samples', () => {
    renderPanel()
    expect(screen.getByText(/Compare a genuine OpenSSH classical baseline/i)).toBeInTheDocument()
  })
})
