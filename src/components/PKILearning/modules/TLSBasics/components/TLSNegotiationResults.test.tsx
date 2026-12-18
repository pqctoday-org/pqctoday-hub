// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { TLSNegotiationResults } from './TLSNegotiationResults'
import { useTLSStore, type TLSConfig } from '@/store/tls-learning.store'
import {
  DEFAULT_ROOT_CA,
  DEFAULT_RSAPSS2048_ROOT_CA,
  DEFAULT_RSA3072_ROOT_CA,
  DEFAULT_RSA4096_ROOT_CA,
  DEFAULT_ECDSA_P256_ROOT_CA,
  DEFAULT_ECDSA_P384_ROOT_CA,
  DEFAULT_ECDSA_P521_ROOT_CA,
  DEFAULT_ED25519_ROOT_CA,
  DEFAULT_MLDSA_ROOT_CA,
  DEFAULT_MLDSA65_ROOT_CA,
  DEFAULT_MLDSA87_ROOT_CA,
} from '../utils/defaultCertificates'

vi.mock('@/store/useHistoryStore', () => ({
  useHistoryStore: {
    getState: () => ({ addEvent: () => {} }),
  },
}))

// Self-signed ECDSA P-256 root (id-ecPublicKey, prime256v1) with no algorithm name in its text.
const CUSTOM_ECDSA_P256_ROOT = `-----BEGIN CERTIFICATE-----
MIIBoDCCAUWgAwIBAgIUQt1LwQqnRF4Tq69XwVsVtlmmaJowCgYIKoZIzj0EAwIw
JDEiMCAGA1UEAwwZQ3VzdG9tIEVDIFAtMjU2IFRlc3QgUm9vdDAgFw0yNjExMDYw
MTQ4MzFaGA8yMTI2MTAxMzAxNDgzMVowJDEiMCAGA1UEAwwZQ3VzdG9tIEVDIFAt
MjU2IFRlc3QgUm9vdDBZMBMGByqGSM49AgEGCCqGSM49AwEHA0IABCkAw7+W8V63
eKyXkH4c0kGa02U0Q3MpuvaN2nCOinx0Rc8mbY+Aej3lf+kB7u1WR0Xa0DqGcA+n
UNmkBA/KE3qjUzBRMB0GA1UdDgQWBBQRvipA11MSb/enbsqz6xe6wBUhbDAfBgNV
HSMEGDAWgBQRvipA11MSb/enbsqz6xe6wBUhbDAPBgNVHRMBAf8EBTADAQH/MAoG
CCqGSM49BAMCA0kAMEYCIQC3BYmjiDmRnU3v7FuBlMYHdO4vyCetP2SS8tR4xJdS
JgIhAIeNTy8n8FKZVQ6uyX5JRnXKOwOX1JcvutEeN0VDZl/A
-----END CERTIFICATE-----`

const SUCCESS = {
  status: 'success' as const,
  trace: [
    {
      side: 'connection' as const,
      event: 'established',
      details: 'Negotiated: TLS_AES_256_GCM_SHA384',
    },
    { side: 'client' as const, event: 'info', details: 'Key Exchange: X25519MLKEM768' },
  ],
}

function withCa(base: TLSConfig, caPem: string | undefined, verifyClient = false): TLSConfig {
  return { ...base, verifyClient, certificates: { ...base.certificates, caPem } }
}

/** Run the results view once and return the CA key types it recorded for the exported run. */
function recordedCaTypes(clientCa: string | undefined, serverCa?: string, mutual = false) {
  const { clientConfig, serverConfig } = useTLSStore.getState()
  useTLSStore.setState({
    clientConfig: withCa(clientConfig, clientCa),
    serverConfig: withCa(serverConfig, serverCa, mutual),
    results: structuredClone(SUCCESS),
  })
  render(
    <MemoryRouter>
      <TLSNegotiationResults />
    </MemoryRouter>
  )
  const [run] = useTLSStore.getState().runHistory
  return { serverCa: run.serverCaKeyType, clientCa: run.clientCaKeyType }
}

describe('TLS run record: CA key type comes from the CA certificate itself', () => {
  beforeEach(() => {
    localStorage.clear()
    useTLSStore.getState().reset()
    useTLSStore.getState().clearRunHistory()
  })

  it.each([
    ['RSA-2048', DEFAULT_ROOT_CA, 'RSA'],
    ['RSA-PSS 2048', DEFAULT_RSAPSS2048_ROOT_CA, 'RSA-PSS'],
    ['RSA-3072', DEFAULT_RSA3072_ROOT_CA, 'RSA'],
    ['RSA-4096', DEFAULT_RSA4096_ROOT_CA, 'RSA'],
    ['ECDSA P-256', DEFAULT_ECDSA_P256_ROOT_CA, 'EC (P-256)'],
    ['ECDSA P-384', DEFAULT_ECDSA_P384_ROOT_CA, 'EC (P-384)'],
    ['ECDSA P-521', DEFAULT_ECDSA_P521_ROOT_CA, 'EC (P-521)'],
    ['Ed25519', DEFAULT_ED25519_ROOT_CA, 'Ed25519'],
    ['ML-DSA-44', DEFAULT_MLDSA_ROOT_CA, 'ML-DSA-44'],
    ['ML-DSA-65', DEFAULT_MLDSA65_ROOT_CA, 'ML-DSA-65'],
    ['ML-DSA-87', DEFAULT_MLDSA87_ROOT_CA, 'ML-DSA-87'],
  ])('names the bundled %s root as %s from its SPKI', (_label, caPem, expected) => {
    expect(recordedCaTypes(caPem).serverCa).toBe(expected)
  })

  it('names a learner-supplied ECDSA root as EC, never RSA', () => {
    expect(recordedCaTypes(CUSTOM_ECDSA_P256_ROOT).serverCa).toBe('EC (P-256)')
  })

  it('records each side from its own CA when mutual TLS mixes algorithms', () => {
    const types = recordedCaTypes(DEFAULT_MLDSA_ROOT_CA, CUSTOM_ECDSA_P256_ROOT, true)
    expect(types).toEqual({ serverCa: 'ML-DSA-44', clientCa: 'EC (P-256)' })
  })

  it('keeps an unreadable certificate block unknown instead of defaulting to RSA', () => {
    const unreadable = '-----BEGIN CERTIFICATE-----\nAAAA\n-----END CERTIFICATE-----'
    expect(recordedCaTypes(unreadable).serverCa).toBe('Unknown')
  })

  it('keeps text that is not a certificate unknown instead of defaulting to RSA', () => {
    expect(recordedCaTypes('not a certificate at all').serverCa).toBe('Unknown')
  })

  it('reports N/A when no CA is configured or the client is not authenticated', () => {
    expect(recordedCaTypes(undefined, DEFAULT_MLDSA_ROOT_CA, false)).toEqual({
      serverCa: 'N/A',
      clientCa: 'N/A',
    })
  })

  it('records separated handshake, session ticket, and app data wire bytes from byte_metrics', () => {
    const { clientConfig, serverConfig } = useTLSStore.getState()
    useTLSStore.setState({
      clientConfig: withCa(clientConfig, DEFAULT_ECDSA_P256_ROOT_CA),
      serverConfig: withCa(serverConfig, undefined, false),
      results: {
        status: 'success',
        trace: [
          ...SUCCESS.trace,
          {
            side: 'connection',
            event: 'byte_metrics',
            details: 'handshake=3840 tickets=566 app=106 app_plain=50 total=4512',
          },
        ],
      },
    })
    const view = render(
      <MemoryRouter>
        <TLSNegotiationResults />
      </MemoryRouter>
    )
    const [run] = useTLSStore.getState().runHistory
    expect(run.handshakeBytes).toBe(3840)
    expect(run.sessionTicketBytes).toBe(566)
    expect(run.appDataBytes).toBe(106)
    expect(run.totalBytes).toBe(4512)
    // KeyOverview renders EC (P-256) Root CA instead of hardcoding RSA Root CA
    expect(view.container.textContent).toContain('EC (P-256) Root CA')
    expect(view.container.textContent).toContain('566 B')
    expect(view.container.textContent).toContain('106 B')
  })
})
