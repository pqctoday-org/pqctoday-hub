// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-object-injection */
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { useHistoryStore } from './useHistoryStore'
import {
  DEFAULT_ROOT_CA,
  DEFAULT_SERVER_KEY,
  DEFAULT_SERVER_CERT,
  DEFAULT_CLIENT_KEY,
  DEFAULT_CLIENT_CERT,
  DEFAULT_MLDSA_ROOT_CA,
  DEFAULT_MLDSA_SERVER_KEY,
  DEFAULT_MLDSA_SERVER_CERT,
  DEFAULT_MLDSA_CLIENT_KEY,
  DEFAULT_MLDSA_CLIENT_CERT,
  DEFAULT_MLDSA87_ROOT_CA,
  DEFAULT_MLDSA87_SERVER_KEY,
  DEFAULT_MLDSA87_SERVER_CERT,
  DEFAULT_MLDSA87_CLIENT_KEY,
  DEFAULT_MLDSA87_CLIENT_CERT,
} from '@/components/PKILearning/modules/TLSBasics/utils/defaultCertificates'
import { isBundledSampleRootCa } from '@/components/PKILearning/modules/TLSBasics/utils/sampleTrust'
import * as ExpiredDefaultCerts from '@/components/PKILearning/modules/TLSBasics/utils/defaultCertificates-expired'
import * as ExpiredLegacyRsaCerts from '@/components/PKILearning/modules/TLSBasics/utils/defaultCertificates_RSA-expired'

export interface TLSConfig {
  /** Missing provenance on saved configurations preserves learner choices. */
  trustSelection?: 'sample-default' | 'learner-selected'
  cipherSuites: string[]
  groups: string[]
  signatureAlgorithms: string[]
  certificates: {
    certPath?: string
    keyPath?: string
    caPath?: string
    certPem?: string
    keyPem?: string
    caPem?: string
  }
  rawConfig: string
  mode: 'ui' | 'raw'
  verifyClient?: boolean
  clientAuthEnabled?: boolean
}

export interface SimulationResult {
  trace: {
    side: 'client' | 'server' | 'connection' | 'system'
    event: string
    details: string
    timestamp?: string
  }[]
  status: 'success' | 'failed' | 'error' | 'idle'
  error?: string
}

export interface TLSRunInputs {
  clientConfig: TLSConfig
  serverConfig: TLSConfig
  clientMessage: string
  serverMessage: string
}

// Run history for comparison table
export interface TLSRunRecord {
  id: number
  timestamp: Date
  inputs?: TLSRunInputs
  cipher: string
  keyExchange: string
  signature: string
  clientIdentity: string
  serverIdentity: string
  clientCaKeyType: string // CA signature algorithm for client cert
  serverCaKeyType: string // CA signature algorithm for server cert
  totalBytes: number
  handshakeBytes: number
  sessionTicketBytes?: number
  appDataBytes: number
  success: boolean
  roundTrips?: number
  hrrDetected?: boolean
}

interface TLSStore {
  clientConfig: TLSConfig
  serverConfig: TLSConfig
  results: SimulationResult | null
  runInputs: TLSRunInputs | null
  isSimulating: boolean

  // Session State
  commands: string[]
  sessionStatus: 'connected' | 'disconnected' | 'idle'

  // Run History for Comparison
  runHistory: TLSRunRecord[]

  setClientConfig: (config: Partial<TLSConfig>) => void
  setServerConfig: (config: Partial<TLSConfig>) => void
  setMode: (side: 'client' | 'server', mode: 'ui' | 'raw') => void
  setResults: (results: SimulationResult | null) => void
  // Message Configuration
  clientMessage: string
  serverMessage: string
  setClientMessage: (msg: string) => void
  setServerMessage: (msg: string) => void
  setIsSimulating: (isSimulating: boolean) => void

  // Actions
  addCommand: (cmd: string) => void
  clearSession: () => void
  reset: () => void

  // Comparison Actions
  addRunToHistory: (record: Omit<TLSRunRecord, 'id' | 'timestamp'>) => void
  clearRunHistory: () => void
}

const DEFAULT_RAW_CONFIG = `openssl_conf = default_conf

[ default_conf ]
ssl_conf = ssl_sect

[ ssl_sect ]
system_default = system_default_sect

[ system_default_sect ]
MinProtocol = TLSv1.3
MaxProtocol = TLSv1.3
Ciphersuites = TLS_AES_256_GCM_SHA384:TLS_AES_128_GCM_SHA256:TLS_CHACHA20_POLY1305_SHA256
Groups = X25519MLKEM768:X25519:P-256
SignatureAlgorithms = mldsa44:mldsa65:mldsa87:ecdsa_secp256r1_sha256:ecdsa_secp384r1_sha384:ecdsa_secp521r1_sha512:ed25519:rsa_pss_rsae_sha256:rsa_pss_pss_sha256
`

// Hybrid-first defaults: ClientHello offers X25519MLKEM768 first so a fresh
// run already demonstrates the PQC hybrid story before any user reconfiguration.
const V1_LEGACY_GROUPS = ['X25519', 'P-256', 'P-384']
const V3_DEFAULT_SIG_ALGS = [
  'mldsa44',
  'mldsa65',
  'mldsa87',
  'ecdsa_secp256r1_sha256',
  'rsa_pss_rsae_sha256',
]
const V4_DEFAULT_SIG_ALGS = [
  'mldsa44',
  'mldsa65',
  'mldsa87',
  'ecdsa_secp256r1_sha256',
  'ecdsa_secp384r1_sha384',
  'ed25519',
  'rsa_pss_rsae_sha256',
]

const EXPIRED_BUNDLED_PEM_UPGRADES = new Map<string, string>([
  [ExpiredDefaultCerts.DEFAULT_ROOT_CA.trim(), DEFAULT_ROOT_CA],
  [ExpiredDefaultCerts.DEFAULT_SERVER_KEY.trim(), DEFAULT_SERVER_KEY],
  [ExpiredDefaultCerts.DEFAULT_SERVER_CERT.trim(), DEFAULT_SERVER_CERT],
  [ExpiredDefaultCerts.DEFAULT_CLIENT_KEY.trim(), DEFAULT_CLIENT_KEY],
  [ExpiredDefaultCerts.DEFAULT_CLIENT_CERT.trim(), DEFAULT_CLIENT_CERT],
  [ExpiredDefaultCerts.DEFAULT_MLDSA_ROOT_CA.trim(), DEFAULT_MLDSA_ROOT_CA],
  [ExpiredDefaultCerts.DEFAULT_MLDSA_SERVER_KEY.trim(), DEFAULT_MLDSA_SERVER_KEY],
  [ExpiredDefaultCerts.DEFAULT_MLDSA_SERVER_CERT.trim(), DEFAULT_MLDSA_SERVER_CERT],
  [ExpiredDefaultCerts.DEFAULT_MLDSA_CLIENT_KEY.trim(), DEFAULT_MLDSA_CLIENT_KEY],
  [ExpiredDefaultCerts.DEFAULT_MLDSA_CLIENT_CERT.trim(), DEFAULT_MLDSA_CLIENT_CERT],
  [ExpiredDefaultCerts.DEFAULT_MLDSA87_ROOT_CA.trim(), DEFAULT_MLDSA87_ROOT_CA],
  [ExpiredDefaultCerts.DEFAULT_MLDSA87_SERVER_KEY.trim(), DEFAULT_MLDSA87_SERVER_KEY],
  [ExpiredDefaultCerts.DEFAULT_MLDSA87_SERVER_CERT.trim(), DEFAULT_MLDSA87_SERVER_CERT],
  [ExpiredDefaultCerts.DEFAULT_MLDSA87_CLIENT_KEY.trim(), DEFAULT_MLDSA87_CLIENT_KEY],
  [ExpiredDefaultCerts.DEFAULT_MLDSA87_CLIENT_CERT.trim(), DEFAULT_MLDSA87_CLIENT_CERT],
  [ExpiredLegacyRsaCerts.DEFAULT_ROOT_CA.trim(), DEFAULT_ROOT_CA],
  [ExpiredLegacyRsaCerts.DEFAULT_SERVER_KEY.trim(), DEFAULT_SERVER_KEY],
  [ExpiredLegacyRsaCerts.DEFAULT_SERVER_CERT.trim(), DEFAULT_SERVER_CERT],
  [ExpiredLegacyRsaCerts.DEFAULT_CLIENT_KEY.trim(), DEFAULT_CLIENT_KEY],
  [ExpiredLegacyRsaCerts.DEFAULT_CLIENT_CERT.trim(), DEFAULT_CLIENT_CERT],
])

const DEFAULT_CONFIG: TLSConfig = {
  trustSelection: 'sample-default',
  cipherSuites: [
    'TLS_AES_256_GCM_SHA384',
    'TLS_AES_128_GCM_SHA256',
    'TLS_CHACHA20_POLY1305_SHA256',
  ],
  groups: ['X25519MLKEM768', 'X25519', 'P-256'],
  signatureAlgorithms: [
    'mldsa44',
    'mldsa65',
    'mldsa87',
    'ecdsa_secp256r1_sha256',
    'ecdsa_secp384r1_sha384',
    'ecdsa_secp521r1_sha512',
    'ed25519',
    'rsa_pss_rsae_sha256',
    'rsa_pss_pss_sha256',
  ],
  certificates: {},
  rawConfig: DEFAULT_RAW_CONFIG,
  mode: 'ui',
  verifyClient: false,
  clientAuthEnabled: true,
}

/**
 * Parse raw OpenSSL config text to extract UI-relevant settings.
 * Used when switching from Raw mode back to UI mode to sync the UI state.
 */
function parseRawConfig(raw: string): Partial<TLSConfig> {
  const result: Partial<TLSConfig> = {}

  // Parse Ciphersuites line (e.g., "Ciphersuites = TLS_AES_256_GCM_SHA384:TLS_AES_128_GCM_SHA256")
  const cipherMatch = raw.match(/Ciphersuites\s*=\s*(.+)/i)
  if (cipherMatch) {
    const ciphers = cipherMatch[1]
      .trim()
      .split(':')
      .map((s) => s.trim())
      .filter(Boolean)
    if (ciphers.length > 0) {
      result.cipherSuites = ciphers
    }
  }

  // Parse Groups line (e.g., "Groups = X25519:P-256:P-384")
  const groupsMatch = raw.match(/Groups\s*=\s*(.+)/i)
  if (groupsMatch) {
    const groups = groupsMatch[1]
      .trim()
      .split(':')
      .map((s) => s.trim())
      .filter(Boolean)
    if (groups.length > 0) {
      result.groups = groups
    }
  }

  // Parse SignatureAlgorithms line (e.g., "SignatureAlgorithms = mldsa44:ecdsa_secp256r1_sha256")
  const sigMatch = raw.match(/SignatureAlgorithms\s*=\s*(.+)/i)
  if (sigMatch) {
    const sigs = sigMatch[1]
      .trim()
      .split(':')
      .map((s) => s.trim())
      .filter(Boolean)
    if (sigs.length > 0) {
      result.signatureAlgorithms = sigs
    }
  }

  return result
}

export const useTLSStore = create<TLSStore>()(
  persist(
    (set) => ({
      clientConfig: {
        ...DEFAULT_CONFIG,
        rawConfig: '# --- Client Configuration ---\n' + DEFAULT_RAW_CONFIG,
      },
      serverConfig: {
        ...DEFAULT_CONFIG,
        rawConfig: '# --- Server Configuration ---\n' + DEFAULT_RAW_CONFIG,
      },
      results: null,
      runInputs: null,
      clientMessage: 'Hello Server (Encrypted)',
      serverMessage: 'Hello Client (Encrypted)',
      setClientMessage: (msg) => set({ clientMessage: msg }),
      setServerMessage: (msg) => set({ serverMessage: msg }),

      isSimulating: false,
      commands: [],
      sessionStatus: 'idle',
      runHistory: [],

      setClientConfig: (config) =>
        set((state) => {
          const newConfig = { ...state.clientConfig, ...config }
          // If in UI mode and not explicitly setting rawConfig, regenerate it
          if (newConfig.mode === 'ui' && !config.rawConfig) {
            const cipherSuites = newConfig.cipherSuites.join(':')
            const groups = newConfig.groups.join(':')
            const sigAlgs = newConfig.signatureAlgorithms.join(':')
            let rawConfig = `openssl_conf = default_conf

[ default_conf ]
ssl_conf = ssl_sect

[ ssl_sect ]
system_default = system_default_sect

[ system_default_sect ]
`
            if (cipherSuites) rawConfig += `Ciphersuites = ${cipherSuites}\n`
            if (groups) rawConfig += `Groups = ${groups}\n`
            if (sigAlgs) rawConfig += `SignatureAlgorithms = ${sigAlgs}\n`
            rawConfig += `MinProtocol = TLSv1.3\nMaxProtocol = TLSv1.3\n`
            if (newConfig.certificates.caPem) {
              rawConfig += `VerifyCAFile = /ssl/client-ca.crt\n`
            }
            newConfig.rawConfig = rawConfig
          }
          return { clientConfig: newConfig }
        }),

      setServerConfig: (config) =>
        set((state) => {
          const newConfig = { ...state.serverConfig, ...config }
          // If in UI mode and not explicitly setting rawConfig, regenerate it
          if (newConfig.mode === 'ui' && !config.rawConfig) {
            const cipherSuites = newConfig.cipherSuites.join(':')
            const groups = newConfig.groups.join(':')
            const sigAlgs = newConfig.signatureAlgorithms.join(':')
            let rawConfig = `openssl_conf = default_conf

[ default_conf ]
ssl_conf = ssl_sect

[ ssl_sect ]
system_default = system_default_sect

[ system_default_sect ]
`
            if (cipherSuites) rawConfig += `Ciphersuites = ${cipherSuites}\n`
            if (groups) rawConfig += `Groups = ${groups}\n`
            if (sigAlgs) rawConfig += `SignatureAlgorithms = ${sigAlgs}\n`
            rawConfig += `MinProtocol = TLSv1.3\nMaxProtocol = TLSv1.3\n`
            if (newConfig.verifyClient) {
              rawConfig += `VerifyMode = Peer,Request\n`
              if (newConfig.certificates.caPem) {
                rawConfig += `VerifyCAFile = /ssl/server-ca.crt\n`
              }
            }
            newConfig.rawConfig = rawConfig
          }
          return { serverConfig: newConfig }
        }),

      setMode: (side, mode) =>
        set((state) => {
          const configKey = side === 'client' ? 'clientConfig' : 'serverConfig'
          const currentConfig = state[configKey]

          // If switching from 'raw' to 'ui', parse the raw config to sync UI state
          if (currentConfig.mode === 'raw' && mode === 'ui') {
            const parsed = parseRawConfig(currentConfig.rawConfig)
            return {
              [configKey]: {
                ...currentConfig,
                mode,
                // Only update arrays if parsing found values
                ...(parsed.cipherSuites && { cipherSuites: parsed.cipherSuites }),
                ...(parsed.groups && { groups: parsed.groups }),
                ...(parsed.signatureAlgorithms && {
                  signatureAlgorithms: parsed.signatureAlgorithms,
                }),
              },
            }
          }

          // Otherwise just update mode
          return {
            [configKey]: {
              ...currentConfig,
              mode,
            },
          }
        }),

      setResults: (results) => {
        // Full Interaction runs complete lifecycle (handshake + messages + disconnect)
        // So session status should always be 'idle' after simulation completes
        set({ results, sessionStatus: 'idle' })
      },
      setIsSimulating: (isSimulating) =>
        set((state) =>
          isSimulating
            ? {
                isSimulating,
                runInputs: structuredClone({
                  clientConfig: state.clientConfig,
                  serverConfig: state.serverConfig,
                  clientMessage: state.clientMessage,
                  serverMessage: state.serverMessage,
                }),
              }
            : { isSimulating }
        ),

      addCommand: (cmd) => set((state) => ({ commands: [...state.commands, cmd] })),
      clearSession: () =>
        set({ commands: [], sessionStatus: 'idle', results: null, runInputs: null }),

      reset: () =>
        set({
          clientConfig: { ...DEFAULT_CONFIG },
          serverConfig: { ...DEFAULT_CONFIG },
          results: null,
          runInputs: null,
          isSimulating: false,
          commands: [],
          sessionStatus: 'idle',
        }),

      // Comparison Actions
      addRunToHistory: (record) => {
        set((state) => ({
          runHistory: [
            ...state.runHistory,
            {
              ...record,
              inputs: state.runInputs ? structuredClone(state.runInputs) : undefined,
              id: state.runHistory.length + 1,
              timestamp: new Date(),
            },
          ],
        }))
        try {
          useHistoryStore.getState().addEvent({
            type: 'tls_simulation',
            timestamp: Date.now(),
            title: 'TLS handshake simulation',
            detail: record.cipher ? `Cipher: ${record.cipher}` : undefined,
            route: '/learn/tls-basics?tab=workshop',
          })
        } catch {
          /* store not ready */
        }
      },
      clearRunHistory: () => set({ runHistory: [] }),
    }),
    {
      name: 'tls-learning-storage',
      version: 6,
      storage: createJSONStorage(() => localStorage),
      // Only persist configuration and history, not ephemeral simulation state
      partialize: (state) => ({
        clientConfig: state.clientConfig,
        serverConfig: state.serverConfig,
        runHistory: state.runHistory,
        clientMessage: state.clientMessage,
        serverMessage: state.serverMessage,
        // Exclude: results, isSimulating, commands, sessionStatus (ephemeral)
      }),
      migrate: (persistedState: unknown, version: number) => {
        const state =
          typeof persistedState === 'object' && persistedState !== null
            ? (persistedState as Record<string, unknown>)
            : {}

        // Ensure all persisted fields exist with safe defaults
        if (!state.clientConfig || typeof state.clientConfig !== 'object') {
          state.clientConfig = undefined // will fall back to store default
        }
        if (!state.serverConfig || typeof state.serverConfig !== 'object') {
          state.serverConfig = undefined
        }
        state.clientMessage =
          typeof state.clientMessage === 'string' ? state.clientMessage : 'Hello Server (Encrypted)'
        state.serverMessage =
          typeof state.serverMessage === 'string' ? state.serverMessage : 'Hello Client (Encrypted)'

        // v1 -> v2: migrate the classical-only default groups to hybrid-first.
        // Preserve any customization: only rewrite when user is still on v1 default.
        if (version < 2) {
          const isLegacyDefault = (cfg: unknown) => {
            if (!cfg || typeof cfg !== 'object') return false
            const groups = (cfg as { groups?: unknown }).groups
            if (!Array.isArray(groups)) return false
            return (
              groups.length === V1_LEGACY_GROUPS.length &&
              groups.every((g, i) => g === V1_LEGACY_GROUPS[i])
            )
          }
          if (isLegacyDefault(state.clientConfig)) {
            ;(state.clientConfig as { groups?: string[] }).groups = [...DEFAULT_CONFIG.groups]
          }
          if (isLegacyDefault(state.serverConfig)) {
            ;(state.serverConfig as { groups?: string[] }).groups = [...DEFAULT_CONFIG.groups]
          }
        }

        // v2 -> v3: canonicalize group names to what OpenSSL's
        // SSL_CTX_set1_groups_list actually accepts. The hyphenated FIPS names
        // ('ML-KEM-768') and X448MLKEM1024 (an EVP KEM but not a TLS group)
        // silently failed the whole Groups list, so there is no working
        // customization to preserve — rewrite unconditionally.
        if (version < 3) {
          const V3_GROUP_RENAMES: Record<string, string> = {
            'ML-KEM-512': 'MLKEM512',
            'ML-KEM-768': 'MLKEM768',
            'ML-KEM-1024': 'MLKEM1024',
          }
          const canonicalizeGroups = (cfg: unknown) => {
            if (!cfg || typeof cfg !== 'object') return
            const config = cfg as { groups?: unknown }
            if (!Array.isArray(config.groups)) return
            const groups = config.groups
              .filter((g): g is string => typeof g === 'string' && g !== 'X448MLKEM1024')
              .map((g) => V3_GROUP_RENAMES[g] ?? g)
            // Never leave an empty group list behind (e.g. X448-only selection)
            config.groups = groups.length === 0 ? [...DEFAULT_CONFIG.groups] : groups
          }
          canonicalizeGroups(state.clientConfig)
          canonicalizeGroups(state.serverConfig)
        }

        // v3 -> v4: replace cached expired Dec-2025/Feb-2026 bundled sample PEMs
        // with the renewed 10-year X.509 v3 sample PEMs (preserving any learner
        // custom PEMs), and expand unmodified v3 default signatureAlgorithms so
        // ECDSA P-384 and Ed25519 presets negotiate out of the box.
        if (version < 4) {
          const upgradePem = (pem: unknown): unknown => {
            if (typeof pem !== 'string' || !pem.trim()) return pem
            return EXPIRED_BUNDLED_PEM_UPGRADES.get(pem.trim()) ?? pem
          }
          const migratePartyToV4 = (cfg: unknown) => {
            if (!cfg || typeof cfg !== 'object') return
            const config = cfg as {
              signatureAlgorithms?: unknown
              certificates?: Record<string, unknown>
            }
            if (config.certificates && typeof config.certificates === 'object') {
              for (const field of ['certPem', 'keyPem', 'caPem'] as const) {
                if (field in config.certificates) {
                  config.certificates[field] = upgradePem(config.certificates[field])
                }
              }
            }
            if (
              Array.isArray(config.signatureAlgorithms) &&
              config.signatureAlgorithms.length === V3_DEFAULT_SIG_ALGS.length &&
              config.signatureAlgorithms.every((alg, idx) => alg === V3_DEFAULT_SIG_ALGS[idx])
            ) {
              config.signatureAlgorithms = [...DEFAULT_CONFIG.signatureAlgorithms]
            }
          }
          migratePartyToV4(state.clientConfig)
          migratePartyToV4(state.serverConfig)
        }

        // v4 -> v5: expand unmodified v4 default signatureAlgorithms so the
        // bundled ECDSA P-521 (ecdsa_secp521r1_sha512) and RSA-PSS 2048
        // (rsa_pss_pss_sha256) presets negotiate out of the box while keeping
        // any learner-customized signatureAlgorithms untouched.
        if (version < 5) {
          const migratePartyToV5 = (cfg: unknown) => {
            if (!cfg || typeof cfg !== 'object') return
            const config = cfg as { signatureAlgorithms?: unknown }
            if (
              Array.isArray(config.signatureAlgorithms) &&
              config.signatureAlgorithms.length === V4_DEFAULT_SIG_ALGS.length &&
              config.signatureAlgorithms.every((alg, idx) => alg === V4_DEFAULT_SIG_ALGS[idx])
            ) {
              config.signatureAlgorithms = [...DEFAULT_CONFIG.signatureAlgorithms]
            }
          }
          migratePartyToV5(state.clientConfig)
          migratePartyToV5(state.serverConfig)
        }

        // v5 -> v6: restore `trustSelection: 'sample-default'` on legacy
        // persisted sessions (`trustSelection === undefined`) whose `caPem` is a
        // bundled sample Root CA (or whose `certificates` object is still empty),
        // so switching 2-tier <-> 3-tier chain depth updates the peer's bundled
        // Root CA instead of leaving a 2-tier Root CA paired with a 3-tier chain.
        // Custom or deliberately empty CAs keep `trustSelection === undefined`.
        if (version < 6) {
          const migratePartyToV6 = (cfg: unknown) => {
            if (!cfg || typeof cfg !== 'object') return
            const config = cfg as {
              trustSelection?: 'sample-default' | 'learner-selected'
              certificates?: Record<string, unknown>
            }
            if (config.trustSelection !== undefined) return
            const certs =
              config.certificates && typeof config.certificates === 'object'
                ? config.certificates
                : undefined
            const hasAnyCertMaterial = certs ? Object.values(certs).some(Boolean) : false
            if (
              !hasAnyCertMaterial ||
              (typeof certs?.caPem === 'string' && isBundledSampleRootCa(certs.caPem))
            ) {
              config.trustSelection = 'sample-default'
            }
          }
          migratePartyToV6(state.clientConfig)
          migratePartyToV6(state.serverConfig)
        }

        // Revive Date objects in runHistory (JSON serializes Date as ISO string)
        if (Array.isArray(state.runHistory)) {
          state.runHistory = (state.runHistory as TLSRunRecord[]).map((record) => ({
            ...record,
            timestamp:
              record.timestamp instanceof Date
                ? record.timestamp
                : new Date(record.timestamp as unknown as string),
          }))
        } else {
          state.runHistory = []
        }

        return state
      },
      onRehydrateStorage: () => (_state, error) => {
        if (error) {
          console.error('TLS store rehydration failed:', error)
        }
      },
    }
  )
)
