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
    {
      id: 'curve25519-sha256',
      label: 'curve25519-sha256 (classical)',
      family: 'classical',
      spec: 'RFC 8731',
    },
    {
      id: 'mlkem768x25519-sha256',
      label: 'mlkem768x25519-sha256 (hybrid)',
      family: 'hybrid',
      spec: 'RFC 10042',
    },
    {
      id: 'mlkem768nistp256-sha256',
      label: 'mlkem768nistp256-sha256 (hybrid)',
      family: 'hybrid',
      spec: 'RFC 10042',
    },
    {
      id: 'mlkem1024nistp384-sha384',
      label: 'mlkem1024nistp384-sha384 (hybrid)',
      family: 'hybrid',
      spec: 'RFC 10042',
    },
    {
      id: 'mlkem512-sha256',
      label: 'mlkem512-sha256 (pure ML-KEM)',
      family: 'pure',
      spec: 'draft-harrison-sshm-mlkem-04',
    },
    {
      id: 'mlkem768-sha256',
      label: 'mlkem768-sha256 (pure ML-KEM)',
      family: 'pure',
      spec: 'draft-harrison-sshm-mlkem-04',
    },
    {
      id: 'mlkem1024-sha384',
      label: 'mlkem1024-sha384 (pure ML-KEM)',
      family: 'pure',
      spec: 'draft-harrison-sshm-mlkem-04',
    },
  ],
  SSH_KEX_LEGACY_IDS: { 'mlkem768-curve25519-sha256': 'mlkem768x25519-sha256' },
  SSH_CNSA2_PRESET: { kex: 'mlkem1024-sha384', hostKey: 'ssh-mldsa-87' },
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

  it.each([
    ['Firefox', 'Mozilla/5.0 (X11; Linux x86_64; rv:132.0) Gecko/20100101 Firefox/132.0'],
    [
      'Safari',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15',
    ],
    [
      'iPhone',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
    ],
  ])('can be run in %s, with no browser warning', (_name, userAgent) => {
    const ua = vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent)
    renderPanel()
    expect(screen.getByRole('button', { name: 'Run SSH comparison' })).toBeEnabled()
    expect(screen.queryByText(/Chromium/i)).not.toBeInTheDocument()
    ua.mockRestore()
  })

  it('links to the learn module', () => {
    renderPanel()
    const learnLink = screen.getByRole('link', { name: /learn/i })
    expect(learnLink).toHaveAttribute('href', '/learn/vpn-ssh-pqc')
  })

  it('leaves the PKCS#11 calls and keys to the frame panel (no tab of its own)', () => {
    renderPanel()
    expect(screen.queryByRole('tab', { name: /pkcs#?11/i })).not.toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /run log/i })).toBeInTheDocument()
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
