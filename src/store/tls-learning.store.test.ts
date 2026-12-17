// SPDX-License-Identifier: AGPL-3.0-only
import { describe, it, expect, beforeEach } from 'vitest'
import { useTLSStore } from './tls-learning.store'
import {
  DEFAULT_ROOT_CA,
  DEFAULT_CLIENT_CERT,
  DEFAULT_CLIENT_KEY,
  DEFAULT_SERVER_CERT,
  DEFAULT_SERVER_KEY,
  DEFAULT_MLDSA_ROOT_CA,
  DEFAULT_MLDSA_CLIENT_CERT,
  DEFAULT_MLDSA_CLIENT_KEY,
} from '@/components/PKILearning/modules/TLSBasics/utils/defaultCertificates'
import { THREE_TIER_DEFAULT_ROOT_CA } from '@/components/PKILearning/modules/TLSBasics/utils/defaultCertificates3Tier'
import * as ExpiredDefaultCerts from '@/components/PKILearning/modules/TLSBasics/utils/defaultCertificates-expired'
import * as ExpiredLegacyRsaCerts from '@/components/PKILearning/modules/TLSBasics/utils/defaultCertificates_RSA-expired'

vi.mock('./useHistoryStore', () => ({
  useHistoryStore: {
    getState: () => ({ addEvent: () => {} }),
  },
}))

import { vi } from 'vitest'

const STORAGE_KEY = 'tls-learning-storage'

function resetStore() {
  localStorage.clear()
  // Force a fresh hydrate by re-instantiating ephemeral state via reset()
  useTLSStore.persist.clearStorage?.()
  useTLSStore.getState().reset()
}

describe('tls-learning.store defaults', () => {
  beforeEach(() => {
    resetStore()
  })

  it('defaults the preferred group to the X25519MLKEM768 hybrid', () => {
    const { clientConfig, serverConfig } = useTLSStore.getState()
    expect(clientConfig.groups[0]).toBe('X25519MLKEM768')
    expect(serverConfig.groups[0]).toBe('X25519MLKEM768')
    expect(clientConfig.groups).toContain('X25519')
    expect(serverConfig.groups).toContain('X25519')
  })

  it('keeps mldsa44/65/87 + all classical signature algorithms (including P-521 & RSA-PSS) by default', () => {
    const { clientConfig } = useTLSStore.getState()
    expect(clientConfig.signatureAlgorithms).toEqual(
      expect.arrayContaining([
        'mldsa44',
        'mldsa65',
        'mldsa87',
        'ecdsa_secp256r1_sha256',
        'ecdsa_secp384r1_sha384',
        'ecdsa_secp521r1_sha512',
        'ed25519',
        'rsa_pss_rsae_sha256',
        'rsa_pss_pss_sha256',
      ])
    )
  })
})

describe('tls-learning.store migration v1 -> v2', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('rewrites the legacy default groups to hybrid-first when migrating', () => {
    // Seed v1 persisted state with the classical-only default
    const v1State = {
      state: {
        clientConfig: {
          cipherSuites: [
            'TLS_AES_256_GCM_SHA384',
            'TLS_AES_128_GCM_SHA256',
            'TLS_CHACHA20_POLY1305_SHA256',
          ],
          groups: ['X25519', 'P-256', 'P-384'],
          signatureAlgorithms: ['mldsa44', 'mldsa65'],
          certificates: {},
          rawConfig: '# v1',
          mode: 'ui',
          verifyClient: false,
          clientAuthEnabled: true,
        },
        serverConfig: {
          cipherSuites: [
            'TLS_AES_256_GCM_SHA384',
            'TLS_AES_128_GCM_SHA256',
            'TLS_CHACHA20_POLY1305_SHA256',
          ],
          groups: ['X25519', 'P-256', 'P-384'],
          signatureAlgorithms: ['mldsa44', 'mldsa65'],
          certificates: {},
          rawConfig: '# v1',
          mode: 'ui',
          verifyClient: false,
          clientAuthEnabled: true,
        },
        runHistory: [],
        clientMessage: 'Hello Server (Encrypted)',
        serverMessage: 'Hello Client (Encrypted)',
      },
      version: 1,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(v1State))

    // Trigger rehydration
    return useTLSStore.persist.rehydrate()?.then(() => {
      const { clientConfig, serverConfig } = useTLSStore.getState()
      expect(clientConfig.groups[0]).toBe('X25519MLKEM768')
      expect(serverConfig.groups[0]).toBe('X25519MLKEM768')
    })
  })

  it('preserves a customized groups selection across migration (canonicalized in v3)', () => {
    const customized = ['ML-KEM-1024'] // user explicitly chose pure PQC L5 (legacy spelling)
    const v1State = {
      state: {
        clientConfig: {
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: customized,
          signatureAlgorithms: ['mldsa87'],
          certificates: {},
          rawConfig: '# v1 custom',
          mode: 'ui',
          verifyClient: false,
          clientAuthEnabled: true,
        },
        serverConfig: {
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: customized,
          signatureAlgorithms: ['mldsa87'],
          certificates: {},
          rawConfig: '# v1 custom',
          mode: 'ui',
          verifyClient: false,
          clientAuthEnabled: true,
        },
        runHistory: [],
        clientMessage: '',
        serverMessage: '',
      },
      version: 1,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(v1State))

    return useTLSStore.persist.rehydrate()?.then(() => {
      const { clientConfig, serverConfig } = useTLSStore.getState()
      // Selection intent (pure ML-KEM-1024) survives, spelled the way OpenSSL accepts
      expect(clientConfig.groups).toEqual(['MLKEM1024'])
      expect(serverConfig.groups).toEqual(['MLKEM1024'])
    })
  })
})

describe('tls-learning.store migration v2 -> v3', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  const makeV2State = (groups: string[]) => ({
    state: {
      clientConfig: {
        cipherSuites: ['TLS_AES_256_GCM_SHA384'],
        groups,
        signatureAlgorithms: ['mldsa65'],
        certificates: {},
        rawConfig: '# v2',
        mode: 'ui',
        verifyClient: false,
        clientAuthEnabled: true,
      },
      serverConfig: {
        cipherSuites: ['TLS_AES_256_GCM_SHA384'],
        groups,
        signatureAlgorithms: ['mldsa65'],
        certificates: {},
        rawConfig: '# v2',
        mode: 'ui',
        verifyClient: false,
        clientAuthEnabled: true,
      },
      runHistory: [],
      clientMessage: '',
      serverMessage: '',
    },
    version: 2,
  })

  it('renames hyphenated ML-KEM groups to OpenSSL TLS names and drops X448MLKEM1024', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(makeV2State(['ML-KEM-768', 'X448MLKEM1024', 'X25519']))
    )

    return useTLSStore.persist.rehydrate()?.then(() => {
      const { clientConfig, serverConfig } = useTLSStore.getState()
      expect(clientConfig.groups).toEqual(['MLKEM768', 'X25519'])
      expect(serverConfig.groups).toEqual(['MLKEM768', 'X25519'])
    })
  })

  it('falls back to default groups when the migration would empty the list', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(makeV2State(['X448MLKEM1024'])))

    return useTLSStore.persist.rehydrate()?.then(() => {
      const { clientConfig } = useTLSStore.getState()
      expect(clientConfig.groups[0]).toBe('X25519MLKEM768')
      expect(clientConfig.groups.length).toBeGreaterThan(0)
    })
  })

  it('leaves already-canonical group names untouched', () => {
    const canonical = ['X25519MLKEM768', 'MLKEM512', 'P-256']
    localStorage.setItem(STORAGE_KEY, JSON.stringify(makeV2State(canonical)))

    return useTLSStore.persist.rehydrate()?.then(() => {
      const { clientConfig } = useTLSStore.getState()
      expect(clientConfig.groups).toEqual(canonical)
    })
  })
})

describe('tls-learning.store migration v3 -> v4', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('upgrades cached expired bundled PEMs and default v3 signatureAlgorithms to renewed v4 defaults', () => {
    const v3State = {
      state: {
        clientConfig: {
          trustSelection: 'sample-default',
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: ['X25519MLKEM768'],
          signatureAlgorithms: [
            'mldsa44',
            'mldsa65',
            'mldsa87',
            'ecdsa_secp256r1_sha256',
            'rsa_pss_rsae_sha256',
          ],
          certificates: {
            certPem: ExpiredDefaultCerts.DEFAULT_MLDSA_CLIENT_CERT,
            keyPem: ExpiredDefaultCerts.DEFAULT_MLDSA_CLIENT_KEY,
            caPem: ExpiredDefaultCerts.DEFAULT_ROOT_CA,
          },
          rawConfig: '# v3',
          mode: 'ui',
          verifyClient: false,
          clientAuthEnabled: true,
        },
        serverConfig: {
          trustSelection: 'sample-default',
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: ['X25519MLKEM768'],
          signatureAlgorithms: [
            'mldsa44',
            'mldsa65',
            'mldsa87',
            'ecdsa_secp256r1_sha256',
            'rsa_pss_rsae_sha256',
          ],
          certificates: {
            certPem: ExpiredDefaultCerts.DEFAULT_SERVER_CERT,
            keyPem: ExpiredDefaultCerts.DEFAULT_SERVER_KEY,
            caPem: ExpiredLegacyRsaCerts.DEFAULT_ROOT_CA,
          },
          rawConfig: '# v3',
          mode: 'ui',
          verifyClient: false,
          clientAuthEnabled: true,
        },
        runHistory: [],
        clientMessage: 'Hello Server (Encrypted)',
        serverMessage: 'Hello Client (Encrypted)',
      },
      version: 3,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(v3State))

    return useTLSStore.persist.rehydrate()?.then(() => {
      const { clientConfig, serverConfig } = useTLSStore.getState()
      expect(clientConfig.certificates.certPem).toBe(DEFAULT_MLDSA_CLIENT_CERT)
      expect(clientConfig.certificates.keyPem).toBe(DEFAULT_MLDSA_CLIENT_KEY)
      expect(clientConfig.certificates.caPem).toBe(DEFAULT_ROOT_CA)
      expect(serverConfig.certificates.certPem).toBe(DEFAULT_SERVER_CERT)
      expect(serverConfig.certificates.keyPem).toBe(DEFAULT_SERVER_KEY)
      expect(serverConfig.certificates.caPem).toBe(DEFAULT_ROOT_CA)
      expect(clientConfig.signatureAlgorithms).toContain('ecdsa_secp384r1_sha384')
      expect(clientConfig.signatureAlgorithms).toContain('ed25519')
    })
  })

  it('preserves learner-supplied custom PEMs and custom signatureAlgorithms across v3 -> v4', () => {
    const customCert = '-----BEGIN CERTIFICATE-----\nCUSTOM\n-----END CERTIFICATE-----'
    const customKey = '-----BEGIN PRIVATE KEY-----\nCUSTOM\n-----END PRIVATE KEY-----'
    const v3Custom = {
      state: {
        clientConfig: {
          trustSelection: 'learner-selected',
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: ['X25519'],
          signatureAlgorithms: ['mldsa65'],
          certificates: {
            certPem: customCert,
            keyPem: customKey,
            caPem: ExpiredDefaultCerts.DEFAULT_MLDSA_ROOT_CA + '\n',
          },
          rawConfig: '# custom',
          mode: 'ui',
          verifyClient: false,
          clientAuthEnabled: true,
        },
        serverConfig: {
          trustSelection: 'learner-selected',
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: ['X25519'],
          signatureAlgorithms: ['mldsa65'],
          certificates: { certPem: customCert, keyPem: customKey, caPem: customCert },
          rawConfig: '# custom',
          mode: 'ui',
          verifyClient: false,
          clientAuthEnabled: true,
        },
        runHistory: [],
        clientMessage: 'ping',
        serverMessage: 'pong',
      },
      version: 3,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(v3Custom))

    return useTLSStore.persist.rehydrate()?.then(() => {
      const { clientConfig, serverConfig } = useTLSStore.getState()
      expect(clientConfig.certificates.certPem).toBe(customCert)
      expect(clientConfig.certificates.keyPem).toBe(customKey)
      expect(clientConfig.certificates.caPem).toBe(DEFAULT_MLDSA_ROOT_CA)
      expect(serverConfig.certificates.caPem).toBe(customCert)
      expect(clientConfig.signatureAlgorithms).toEqual(['mldsa65'])
    })
  })
})

describe('tls-learning.store migration v4 -> v5', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('expands unmodified v4 default signatureAlgorithms to include ecdsa_secp521r1_sha512 and rsa_pss_pss_sha256', () => {
    const v4State = {
      state: {
        clientConfig: {
          trustSelection: 'sample-default',
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: ['X25519MLKEM768'],
          signatureAlgorithms: [
            'mldsa44',
            'mldsa65',
            'mldsa87',
            'ecdsa_secp256r1_sha256',
            'ecdsa_secp384r1_sha384',
            'ed25519',
            'rsa_pss_rsae_sha256',
          ],
          certificates: {},
          rawConfig: '# v4',
          mode: 'ui',
          verifyClient: false,
          clientAuthEnabled: true,
        },
        serverConfig: {
          trustSelection: 'sample-default',
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: ['X25519MLKEM768'],
          signatureAlgorithms: ['mldsa87'],
          certificates: {},
          rawConfig: '# v4 custom server',
          mode: 'ui',
          verifyClient: false,
          clientAuthEnabled: true,
        },
        runHistory: [],
        clientMessage: 'Hello Server (Encrypted)',
        serverMessage: 'Hello Client (Encrypted)',
      },
      version: 4,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(v4State))

    return useTLSStore.persist.rehydrate()?.then(() => {
      const { clientConfig, serverConfig } = useTLSStore.getState()
      expect(clientConfig.signatureAlgorithms).toContain('ecdsa_secp521r1_sha512')
      expect(clientConfig.signatureAlgorithms).toContain('rsa_pss_pss_sha256')
      // Customized server list stays untouched
      expect(serverConfig.signatureAlgorithms).toEqual(['mldsa87'])
    })
  })
})

describe('tls-learning.store migration v5 -> v6', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('restores trustSelection: sample-default when missing on bundled sample Root CAs while preserving custom/empty CAs', () => {
    const v4ReturningVisitor = {
      state: {
        clientConfig: {
          // Missing trustSelection from pre-provenance storage
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: ['X25519MLKEM768'],
          signatureAlgorithms: ['rsa_pss_rsae_sha256'],
          certificates: {
            certPem: DEFAULT_CLIENT_CERT,
            keyPem: DEFAULT_CLIENT_KEY,
            caPem: DEFAULT_ROOT_CA,
          },
          rawConfig: '# legacy client',
          mode: 'ui',
          verifyClient: false,
          clientAuthEnabled: true,
        },
        serverConfig: {
          // Missing trustSelection with custom/empty CA must NOT be converted to sample-default
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: ['X25519MLKEM768'],
          signatureAlgorithms: ['rsa_pss_rsae_sha256'],
          certificates: {
            certPem: 'custom-server-cert',
            keyPem: 'custom-server-key',
            caPem: 'custom-root-ca',
          },
          rawConfig: '# legacy custom server',
          mode: 'ui',
          verifyClient: false,
          clientAuthEnabled: true,
        },
        runHistory: [],
        clientMessage: 'Hello Server (Encrypted)',
        serverMessage: 'Hello Client (Encrypted)',
      },
      version: 4,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(v4ReturningVisitor))

    return useTLSStore.persist.rehydrate()?.then(() => {
      const { clientConfig, serverConfig } = useTLSStore.getState()
      expect(clientConfig.trustSelection).toBe('sample-default')
      expect(serverConfig.trustSelection).toBeUndefined()
      expect(serverConfig.certificates.caPem).toBe('custom-root-ca')
    })
  })

  it('restores trustSelection: sample-default for 3-tier bundled Root CAs and empty legacy certificate objects on v5 -> v6', () => {
    const v5ReturningVisitor = {
      state: {
        clientConfig: {
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: ['X25519MLKEM768'],
          signatureAlgorithms: ['rsa_pss_rsae_sha256'],
          certificates: {
            caPem: THREE_TIER_DEFAULT_ROOT_CA,
          },
          rawConfig: '# v5 client',
          mode: 'ui',
          verifyClient: false,
          clientAuthEnabled: true,
        },
        serverConfig: {
          cipherSuites: ['TLS_AES_256_GCM_SHA384'],
          groups: ['X25519MLKEM768'],
          signatureAlgorithms: ['rsa_pss_rsae_sha256'],
          certificates: {},
          rawConfig: '# v5 empty server',
          mode: 'ui',
          verifyClient: false,
          clientAuthEnabled: true,
        },
        runHistory: [],
        clientMessage: 'Hello Server (Encrypted)',
        serverMessage: 'Hello Client (Encrypted)',
      },
      version: 5,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(v5ReturningVisitor))

    return useTLSStore.persist.rehydrate()?.then(() => {
      const { clientConfig, serverConfig } = useTLSStore.getState()
      expect(clientConfig.trustSelection).toBe('sample-default')
      expect(serverConfig.trustSelection).toBe('sample-default')
    })
  })
})

describe('TLS run input snapshots', () => {
  beforeEach(resetStore)
  it('keeps the original input snapshot when settings change during or after a run', () => {
    const store = useTLSStore.getState()
    store.setClientConfig({ groups: ['X25519MLKEM768'] })
    store.setIsSimulating(true)
    store.setResults(null)
    store.setClientConfig({ groups: ['P-256'] })
    store.setServerConfig({ verifyClient: true })
    store.setClientMessage('edited after launch')
    expect(useTLSStore.getState().runInputs?.clientConfig.groups).toEqual(['X25519MLKEM768'])
    expect(useTLSStore.getState().runInputs?.serverConfig.verifyClient).toBe(false)
    store.setResults({ trace: [], status: 'success' })
    store.setIsSimulating(false)
    store.addRunToHistory({
      cipher: 'sample',
      keyExchange: 'X25519MLKEM768',
      signature: 'sample',
      clientIdentity: 'N/A',
      serverIdentity: 'sample',
      clientCaKeyType: 'N/A',
      serverCaKeyType: 'sample',
      totalBytes: 0,
      handshakeBytes: 0,
      appDataBytes: 0,
      success: true,
    })
    const record = useTLSStore.getState().runHistory.at(-1)!
    expect(record.inputs?.clientConfig.groups).toEqual(['X25519MLKEM768'])
    expect(record.inputs?.serverConfig.verifyClient).toBe(false)
    expect(record.inputs?.clientMessage).not.toBe('edited after launch')
    store.clearSession()
    expect(useTLSStore.getState().runInputs).toBeNull()
    expect(record.inputs?.clientConfig.groups).toEqual(['X25519MLKEM768'])
  })
})
