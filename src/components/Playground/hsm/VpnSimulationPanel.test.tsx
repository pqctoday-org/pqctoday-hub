// SPDX-License-Identifier: AGPL-3.0-only
//
// Smoke tests for VpnSimulationPanel. The panel is under active development,
// so assertions stay resilient: stable testids and data-driven text only —
// no exact DOM-structure expectations.
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'

// Mock HsmContext — same pattern as SshSimulationPanel.test.tsx, plus the
// extra fields the VPN panel destructures.
vi.mock('./HsmContext', () => ({
  useHsmContext: () => ({
    moduleRef: { current: null },
    hSessionRef: { current: 0 },
    isReady: false,
    autoInit: vi.fn().mockResolvedValue(true),
    addHsmLog: vi.fn(),
    hsmLog: [],
    addHsmKey: vi.fn(),
    hsmKeys: [],
    clearHsmKeys: vi.fn(),
    removeHsmKey: vi.fn(),
    registerKey: vi.fn(),
    forgetSession: vi.fn(),
    forgetSlot: vi.fn(),
  }),
  HsmProvider: ({ children }: { children: React.ReactNode }) => children,
}))

// Mock the softhsm WASM loader + helpers — WASM is not available in jsdom.
vi.mock('@/wasm/softhsm', () => ({
  getSoftHSMCppModule: vi.fn().mockResolvedValue(null),
  getSoftHSMRustModule: vi.fn().mockResolvedValue(null),
  clearSoftHSMCache: vi.fn(),
  createLoggingProxy: vi.fn((m: unknown) => m),
  hsm_generateRSAKeyPair: vi.fn(),
  hsm_generateMLDSAKeyPair: vi.fn(),
  hsm_extractKeyValue: vi.fn(),
  hsm_signBytesMLDSA: vi.fn(),
  hsm_initToken: vi.fn(),
  hsm_openUserSession: vi.fn(),
  hsm_getKeyAttributes: vi.fn(),
  hsm_destroyObject: vi.fn(),
  SLH_DSA_PUB_BYTES: {},
  SOFTHSM_PRODUCT_VERSION: '0.0.0-test',
}))

// Mock the strongSwan charon bridge — spawns Workers + SharedArrayBuffers.
vi.mock('@/wasm/strongswan/bridge', () => ({
  strongSwanEngine: {
    packetCount: 0,
    addLogListener: vi.fn(),
    removeLogListener: vi.fn(),
    addStateListener: vi.fn(),
    removeStateListener: vi.fn(),
    addPkcs11TraceListener: vi.fn(),
    removePkcs11TraceListener: vi.fn(),
    setRpcHandler: vi.fn(),
    setKeySpec: vi.fn(),
    init: vi.fn().mockResolvedValue(undefined),
    start: vi.fn().mockResolvedValue(undefined),
    destroy: vi.fn(),
    dispatchLog: vi.fn(),
    execute: vi.fn().mockResolvedValue(undefined),
    pkcs11: vi.fn().mockResolvedValue({ rv: 0, data: {} }),
    writeFiles: vi.fn().mockResolvedValue(undefined),
  },
}))

// Mock the OpenSSL worker service (cert pretty-printing).
vi.mock('@/services/crypto/OpenSSLService', () => ({
  openSSLService: {
    init: vi.fn().mockResolvedValue(undefined),
    execute: vi.fn().mockResolvedValue({ stdout: '', stderr: '', files: [] }),
  },
}))

// Mock Pkcs11LogPanel — avoids complex rendering in unit tests.
vi.mock('@/components/shared/Pkcs11LogPanel', () => ({
  Pkcs11LogPanel: ({ log }: { log: unknown[] }) => (
    <div data-testid="pkcs11-log">{log.length} calls</div>
  ),
}))

// Mock HsmKeyInspector — pulls its own softhsm helpers; not under test here.
vi.mock('@/components/shared/HsmKeyInspector', () => ({
  HsmKeyInspector: () => <div data-testid="hsm-key-inspector" />,
}))

// Mock ChromiumGateBanner.
vi.mock('@/components/shared/ChromiumGateBanner', () => ({
  ChromiumGateBanner: () => null,
  useChromiumGate: () => ({ supported: true }),
}))

const { sessions } = vi.hoisted(() => ({ sessions: [] as Array<Record<string, unknown>> }))
vi.mock('./vpn/sessionStore', () => ({
  newSessionId: () => `vpn-${sessions.length}-abcdefgh`,
  saveSession: vi.fn(async (r: Record<string, unknown>) => void sessions.unshift(r)),
  listSessions: vi.fn(async () => [...sessions]),
}))

import { VPN_STANDARDS, VpnSimulationPanel } from './VpnSimulationPanel'
import { libraryData } from '@/data/libraryData'

function renderPanel() {
  return render(
    <MemoryRouter>
      <VpnSimulationPanel />
    </MemoryRouter>
  )
}

describe('VpnSimulationPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders without crashing', () => {
    const { container } = renderPanel()
    expect(container.firstChild).not.toBeNull()
  })

  it('shows all three key-exchange mode options', () => {
    renderPanel()
    const buttonText = screen
      .getAllByRole('button')
      .map((b) => b.textContent ?? '')
      .join('\n')
    expect(buttonText).toMatch(/classical/i)
    expect(buttonText).toMatch(/hybrid/i)
    expect(buttonText).toMatch(/pure[\s-]?pqc/i)
  })

  it('exposes the Start Daemon control (stable e2e testid)', () => {
    renderPanel()
    expect(screen.getByTestId('vpn-start-daemon')).toBeInTheDocument()
  })

  it('has a PKCS#11-related section', () => {
    renderPanel()
    expect(screen.queryAllByText(/PKCS#?11/i).length).toBeGreaterThan(0)
  })

  it('shows the charon.log daemon log section', () => {
    renderPanel()
    expect(screen.queryAllByText(/charon\.log/i).length).toBeGreaterThan(0)
  })

  it('respects the ?vpnMode= query parameter shape via initialMode prop', () => {
    render(
      <MemoryRouter>
        <VpnSimulationPanel initialMode="pure-pqc" />
      </MemoryRouter>
    )
    // Panel mounts in pure-pqc mode without crashing; mode buttons still present.
    const buttonText = screen
      .getAllByRole('button')
      .map((b) => b.textContent ?? '')
      .join('\n')
    expect(buttonText).toMatch(/pure[\s-]?pqc/i)
  })

  it.each([
    ['slh-dsa', 'SLH-DSA-SHA2-128s'],
    ['composite', 'Composite ML-DSA-65 + ECDSA P-256'],
  ] as const)('a saved %s session loads with the same keys and options', async (preset, label) => {
    sessions.length = 0
    const view = render(
      <MemoryRouter>
        <VpnSimulationPanel initialMode="hybrid" initialPreset={preset} />
      </MemoryRouter>
    )
    fireEvent.click(screen.getByTestId('vpn-ppk-enable'))
    fireEvent.change(screen.getByTestId('vpn-ppk-id'), { target: { value: 'saved-ppk' } })
    fireEvent.click(screen.getByTestId('vpn-rekey-enable'))
    fireEvent.click(screen.getByRole('tab', { name: 'Config' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Save session' }))
    await waitFor(() => expect(sessions).toHaveLength(1))
    expect(sessions[0]).toMatchObject({ clientVariant: label, rekeySecs: 5 })
    view.unmount()

    render(
      <MemoryRouter>
        <VpnSimulationPanel />
      </MemoryRouter>
    )
    expect(screen.getByTestId('vpn-ppk-enable')).not.toBeChecked()
    fireEvent.click(screen.getByRole('tab', { name: 'Config' }))
    fireEvent.click(await screen.findByRole('button', { name: 'History' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Load' }))
    await waitFor(() => expect(screen.getByTestId('vpn-ppk-enable')).toBeChecked())
    expect(screen.getByTestId('vpn-ppk-id')).toHaveValue('saved-ppk')
    expect(screen.getByTestId('vpn-rekey-enable')).toBeChecked()
    expect(screen.getAllByText(label).length).toBeGreaterThan(1)
  })

  it('the CNSA 2.0 choice sets every algorithm and goes away when the mode changes', () => {
    renderPanel()
    fireEvent.click(screen.getByTestId('vpn-cnsa-preset'))
    const checks = screen.getByTestId('vpn-cnsa-checks')
    expect(checks.querySelectorAll('[data-state="match"]')).toHaveLength(7)
    expect(checks.querySelectorAll('[data-state="differs"]')).toHaveLength(0)
    // Optional key not in use, and certificate rules the simulator cannot show.
    expect(checks.querySelectorAll('[data-state="not-shown"]').length).toBeGreaterThan(0)
    fireEvent.click(screen.getByTestId('vpn-kem-size-768'))
    expect(screen.queryByTestId('vpn-cnsa-checks')).toBeNull()
  })

  it('every Related Standards link names an active Library entry', () => {
    const ids = new Set(libraryData.map((r) => r.referenceId))
    expect(VPN_STANDARDS.filter((s) => !ids.has(s.ref))).toEqual([])
  })
})
