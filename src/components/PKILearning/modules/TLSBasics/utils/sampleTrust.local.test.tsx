// SPDX-License-Identifier: AGPL-3.0-only
import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { useTLSStore } from '@/store/tls-learning.store'
import { useSampleTrustDefaults } from './useSampleTrustDefaults'
import {
  SAMPLE_IDENTITIES,
  sampleCaForCertificate,
  sampleChainDepthForCertificate,
  sampleIdentityLabel,
  initialSampleCertificateSelection,
  requireSampleTrustInputs,
} from './sampleTrust'
import { TLSClientPanel } from '../TLSClientPanel'
import { TLSServerPanel } from '../TLSServerPanel'
import { SampleTrustControls } from '../components/SampleTrustControls'
import { TLSExercises } from '../components/TLSExercises'
import {
  DEFAULT_CLIENT_CERT,
  DEFAULT_CLIENT_KEY,
  DEFAULT_SERVER_CERT,
  DEFAULT_SERVER_KEY,
  DEFAULT_MLDSA_SERVER_CERT,
  DEFAULT_MLDSA_ROOT_CA,
  DEFAULT_ROOT_CA,
} from './defaultCertificates'
import {
  THREE_TIER_DEFAULT_CLIENT_CHAIN,
  THREE_TIER_DEFAULT_SERVER_CHAIN,
  THREE_TIER_DEFAULT_ROOT_CA,
  THREE_TIER_MLDSA_SERVER_CHAIN,
  THREE_TIER_MLDSA_ROOT_CA,
} from './defaultCertificates3Tier'

beforeEach(() => {
  localStorage.clear()
  useTLSStore.getState().reset()
})
describe('sample trust selection', () => {
  it('maps exact bundled 3-tier and 2-tier certificates to their matching roots across all 11 types and sizes', () => {
    expect(SAMPLE_IDENTITIES).toHaveLength(11)
    for (const preset of SAMPLE_IDENTITIES) {
      expect(sampleCaForCertificate(preset.serverCert)).toBe(preset.rootCa)
      expect(sampleCaForCertificate(preset.clientCert)).toBe(preset.rootCa)
      expect(sampleCaForCertificate(preset.threeTier.serverChain)).toBe(preset.threeTier.rootCa)
      expect(sampleCaForCertificate(preset.threeTier.clientChain)).toBe(preset.threeTier.rootCa)
      expect(sampleIdentityLabel(preset.serverCert)).toBe(preset.identityLabel)
      expect(sampleIdentityLabel(preset.clientCert)).toBe(preset.identityLabel)
      expect(sampleIdentityLabel(preset.threeTier.serverChain)).toBe(preset.identityLabel)
      expect(sampleIdentityLabel(preset.threeTier.clientChain)).toBe(preset.identityLabel)
      expect(sampleChainDepthForCertificate(preset.serverCert)).toBe('2-tier')
      expect(sampleChainDepthForCertificate(preset.threeTier.serverChain)).toBe('3-tier')
    }
    expect(sampleCaForCertificate(DEFAULT_SERVER_CERT)).toBe(DEFAULT_ROOT_CA)
    expect(sampleCaForCertificate(THREE_TIER_DEFAULT_SERVER_CHAIN)).toBe(THREE_TIER_DEFAULT_ROOT_CA)
    expect(sampleCaForCertificate(DEFAULT_MLDSA_SERVER_CERT)).toBe(DEFAULT_MLDSA_ROOT_CA)
    expect(sampleCaForCertificate(THREE_TIER_MLDSA_SERVER_CHAIN)).toBe(THREE_TIER_MLDSA_ROOT_CA)
    expect(sampleCaForCertificate('unknown sample certificate')).toBeUndefined()
    expect(sampleCaForCertificate()).toBeUndefined()
  })
  it('initialises fresh sessions to 3-tier RSA-2048 and tracks known presets in default mode', () => {
    renderHook(useSampleTrustDefaults)
    expect(useTLSStore.getState().serverConfig.certificates.certPem).toBe(
      THREE_TIER_DEFAULT_SERVER_CHAIN
    )
    expect(useTLSStore.getState().clientConfig.certificates.caPem).toBe(THREE_TIER_DEFAULT_ROOT_CA)
    act(() =>
      useTLSStore
        .getState()
        .setServerConfig({ certificates: { certPem: THREE_TIER_MLDSA_SERVER_CHAIN } })
    )
    expect(useTLSStore.getState().clientConfig.certificates.caPem).toBe(THREE_TIER_MLDSA_ROOT_CA)
    act(() =>
      useTLSStore
        .getState()
        .setServerConfig({ certificates: { certPem: DEFAULT_MLDSA_SERVER_CERT } })
    )
    expect(useTLSStore.getState().clientConfig.certificates.caPem).toBe(DEFAULT_MLDSA_ROOT_CA)
    act(() =>
      useTLSStore
        .getState()
        .setServerConfig({ certificates: { certPem: 'unknown sample certificate' } })
    )
    expect(useTLSStore.getState().clientConfig.certificates.caPem).toBe('')
  })
  it('switches between 3-tier and 2-tier chain depths in the server panel', () => {
    renderHook(useSampleTrustDefaults)
    render(
      <MemoryRouter>
        <TLSServerPanel />
      </MemoryRouter>
    )
    expect(screen.getByRole('radio', { name: /3-tier/i })).toHaveAttribute('aria-checked', 'true')
    fireEvent.click(screen.getByRole('radio', { name: /2-tier/i }))
    expect(useTLSStore.getState().serverConfig.certificates.certPem).toBe(DEFAULT_SERVER_CERT)
    expect(useTLSStore.getState().clientConfig.certificates.caPem).toBe(DEFAULT_ROOT_CA)
  })
  it('updates peer bundled Root CAs when a returning v3/v4 localStorage visitor with trustSelection: undefined switches Server/Client chain depth to 3-tier', async () => {
    localStorage.setItem(
      'tls-learning-storage',
      JSON.stringify({
        state: {
          clientConfig: {
            // Returning v3/v4 visitor: missing trustSelection + 2-tier bundled certs
            cipherSuites: ['TLS_AES_256_GCM_SHA384'],
            groups: ['X25519MLKEM768', 'X25519'],
            signatureAlgorithms: ['rsa_pss_rsae_sha256'],
            certificates: {
              certPem: DEFAULT_CLIENT_CERT,
              keyPem: DEFAULT_CLIENT_KEY,
              caPem: DEFAULT_ROOT_CA,
            },
            rawConfig: '# returning v4 client',
            mode: 'ui',
            verifyClient: false,
            clientAuthEnabled: true,
          },
          serverConfig: {
            cipherSuites: ['TLS_AES_256_GCM_SHA384'],
            groups: ['X25519MLKEM768', 'X25519'],
            signatureAlgorithms: ['rsa_pss_rsae_sha256'],
            certificates: {
              certPem: DEFAULT_SERVER_CERT,
              keyPem: DEFAULT_SERVER_KEY,
              caPem: DEFAULT_ROOT_CA,
            },
            rawConfig: '# returning v4 server',
            mode: 'ui',
            verifyClient: true,
            clientAuthEnabled: true,
          },
          runHistory: [],
          clientMessage: 'Hello Server (Encrypted)',
          serverMessage: 'Hello Client (Encrypted)',
        },
        version: 4,
      })
    )
    await act(async () => {
      await useTLSStore.persist.rehydrate()
    })
    renderHook(useSampleTrustDefaults)
    render(
      <MemoryRouter>
        <TLSServerPanel />
        <TLSClientPanel />
      </MemoryRouter>
    )
    // Both panels start on 2-tier from saved storage
    const threeTierRadios = screen.getAllByRole('radio', { name: /3-tier/i })
    expect(threeTierRadios).toHaveLength(2)
    // Switch Server chain depth to 3-tier -> Client trusted CA must follow to THREE_TIER_DEFAULT_ROOT_CA
    fireEvent.click(threeTierRadios[0])
    expect(useTLSStore.getState().serverConfig.certificates.certPem).toBe(
      THREE_TIER_DEFAULT_SERVER_CHAIN
    )
    expect(useTLSStore.getState().clientConfig.certificates.caPem).toBe(THREE_TIER_DEFAULT_ROOT_CA)
    expect(useTLSStore.getState().clientConfig.trustSelection).toBe('sample-default')

    // Switch Client chain depth to 3-tier -> Server trusted CA must follow to THREE_TIER_DEFAULT_ROOT_CA
    fireEvent.click(threeTierRadios[1])
    expect(useTLSStore.getState().clientConfig.certificates.certPem).toBe(
      THREE_TIER_DEFAULT_CLIENT_CHAIN
    )
    expect(useTLSStore.getState().serverConfig.certificates.caPem).toBe(THREE_TIER_DEFAULT_ROOT_CA)
    expect(useTLSStore.getState().serverConfig.trustSelection).toBe('sample-default')
  })
  it('self-heals an already-mismatched v5 returning session (3-tier server chain with 2-tier client CA and trustSelection: undefined)', async () => {
    localStorage.setItem(
      'tls-learning-storage',
      JSON.stringify({
        state: {
          clientConfig: {
            cipherSuites: ['TLS_AES_256_GCM_SHA384'],
            groups: ['X25519MLKEM768', 'X25519'],
            signatureAlgorithms: ['rsa_pss_rsae_sha256'],
            certificates: {
              certPem: DEFAULT_CLIENT_CERT,
              keyPem: DEFAULT_CLIENT_KEY,
              caPem: DEFAULT_ROOT_CA,
            },
            rawConfig: '# mismatched v5 client',
            mode: 'ui',
            verifyClient: false,
            clientAuthEnabled: true,
          },
          serverConfig: {
            cipherSuites: ['TLS_AES_256_GCM_SHA384'],
            groups: ['X25519MLKEM768', 'X25519'],
            signatureAlgorithms: ['rsa_pss_rsae_sha256'],
            certificates: {
              certPem: THREE_TIER_DEFAULT_SERVER_CHAIN,
              keyPem: DEFAULT_SERVER_KEY,
              caPem: DEFAULT_ROOT_CA,
            },
            rawConfig: '# mismatched v5 server',
            mode: 'ui',
            verifyClient: false,
            clientAuthEnabled: true,
          },
          runHistory: [],
          clientMessage: 'Hello Server (Encrypted)',
          serverMessage: 'Hello Client (Encrypted)',
        },
        version: 5,
      })
    )
    await act(async () => {
      await useTLSStore.persist.rehydrate()
    })
    renderHook(useSampleTrustDefaults)
    await waitFor(() =>
      expect(useTLSStore.getState().clientConfig.certificates.caPem).toBe(
        THREE_TIER_DEFAULT_ROOT_CA
      )
    )
    expect(useTLSStore.getState().clientConfig.trustSelection).toBe('sample-default')
  })
  it('restores sample-default trust when loading a standard exercise after Scenario 10 (Expired Certificate Rejection)', () => {
    renderHook(useSampleTrustDefaults)
    const { unmount } = render(
      <MemoryRouter>
        <TLSExercises onNavigateToSimulate={() => {}} />
      </MemoryRouter>
    )
    const loadButtons = screen.getAllByRole('button', { name: /^Open step \d+$/ })
    // Load Scenario 10 (Expired Certificate Rejection -> learner-selected)
    fireEvent.click(loadButtons[9])
    expect(useTLSStore.getState().clientConfig.trustSelection).toBe('learner-selected')
    // Load Scenario 1 (Basic RSA Handshake -> sample-default)
    fireEvent.click(loadButtons[0])
    expect(useTLSStore.getState().clientConfig.trustSelection).toBe('sample-default')
    unmount()

    render(
      <MemoryRouter>
        <TLSServerPanel />
      </MemoryRouter>
    )
    fireEvent.click(screen.getByRole('radio', { name: /3-tier/i }))
    expect(useTLSStore.getState().serverConfig.certificates.certPem).toBe(
      THREE_TIER_DEFAULT_SERVER_CHAIN
    )
    expect(useTLSStore.getState().clientConfig.certificates.caPem).toBe(THREE_TIER_DEFAULT_ROOT_CA)
  })
  it('preserves legacy custom inputs and deliberately empty CA fields on mount', () => {
    const store = useTLSStore.getState()
    store.setClientConfig({
      trustSelection: undefined,
      certificates: { certPem: 'custom client', keyPem: 'custom key', caPem: 'custom root' },
    })
    store.setServerConfig({
      trustSelection: undefined,
      certificates: { certPem: 'custom server', keyPem: 'server key', caPem: '' },
    })
    const before = structuredClone({
      client: useTLSStore.getState().clientConfig,
      server: useTLSStore.getState().serverConfig,
    })
    renderHook(useSampleTrustDefaults)
    expect(useTLSStore.getState().clientConfig).toEqual(before.client)
    expect(useTLSStore.getState().serverConfig).toEqual(before.server)
    expect(initialSampleCertificateSelection(before.client, 'client')).toBe('custom')
  })
  it('preserves an explicitly selected wrong CA across peer changes and restores defaults only on request', async () => {
    const store = useTLSStore.getState()
    renderHook(useSampleTrustDefaults)
    act(() =>
      store.setClientConfig({
        trustSelection: 'learner-selected',
        certificates: {
          ...useTLSStore.getState().clientConfig.certificates,
          caPem: 'deliberately wrong sample root',
        },
      })
    )
    act(() => store.setServerConfig({ certificates: { certPem: THREE_TIER_MLDSA_SERVER_CHAIN } }))
    expect(useTLSStore.getState().clientConfig.certificates.caPem).toBe(
      'deliberately wrong sample root'
    )
    const view = render(<SampleTrustControls side="client" />)
    fireEvent.click(screen.getByRole('button', { name: 'Use matching sample CA' }))
    await waitFor(() =>
      expect(useTLSStore.getState().clientConfig.certificates.caPem).toBe(THREE_TIER_MLDSA_ROOT_CA)
    )
    expect(useTLSStore.getState().clientConfig.trustSelection).toBe('sample-default')
    view.unmount()
  })
  it.each(['client', 'server'] as const)(
    'CA editing and clearing in the %s panel remains learner-selected',
    async (side) => {
      renderHook(useSampleTrustDefaults)
      if (side === 'server')
        act(() => useTLSStore.getState().setServerConfig({ verifyClient: true }))
      const panel = side === 'client' ? <TLSClientPanel /> : <TLSServerPanel />
      const { unmount } = render(<MemoryRouter>{panel}</MemoryRouter>)
      const label = `${side === 'client' ? 'Client' : 'Server'} trusted sample CA`
      const input = screen.getByLabelText(label)
      fireEvent.change(input, { target: { value: 'learner sample root' } })
      fireEvent.change(input, { target: { value: '' } })
      const config = () =>
        side === 'client'
          ? useTLSStore.getState().clientConfig
          : useTLSStore.getState().serverConfig
      expect(config().trustSelection).toBe('learner-selected')
      expect(config().certificates.caPem).toBe('')
      unmount()
      await act(async () => useTLSStore.persist.rehydrate())
      render(<MemoryRouter>{panel}</MemoryRouter>)
      expect(screen.getByLabelText(label)).toHaveValue('')
      expect(config().certificates.caPem).toBe('')
    }
  )
  it('does not replace an empty explicit trust store with the peer leaf certificate', () => {
    const { clientConfig, serverConfig } = useTLSStore.getState()
    expect(() => requireSampleTrustInputs(clientConfig, serverConfig)).toThrow(
      /trusted sample CA for the client/
    )
    const client = { ...clientConfig, certificates: { caPem: DEFAULT_ROOT_CA } }
    expect(() => requireSampleTrustInputs(client, { ...serverConfig, verifyClient: true })).toThrow(
      /mutual TLS/
    )
    expect(() =>
      requireSampleTrustInputs(client, { ...serverConfig, verifyClient: false })
    ).not.toThrow()
  })
})
