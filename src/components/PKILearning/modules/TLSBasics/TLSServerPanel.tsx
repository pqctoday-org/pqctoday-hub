// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState } from 'react'
import { FileText, Shield, Key, Import, Copy, Eye } from 'lucide-react'
import { clsx } from 'clsx'
import { useTLSStore } from '@/store/tls-learning.store'
import { FileSelectionModal } from './components/FileSelectionModal'
import { CertificateInspector } from './components/CertificateInspector'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { Input } from '@/components/ui/input'
import { SwitchField } from '@/components/grammar'
import {
  DEFAULT_SERVER_CERT,
  DEFAULT_SERVER_KEY,
  DEFAULT_MLDSA_SERVER_CERT,
  DEFAULT_MLDSA_SERVER_KEY,
  DEFAULT_MLDSA87_SERVER_CERT,
  DEFAULT_MLDSA87_SERVER_KEY,
} from './utils/defaultCertificates'
import { Button } from '@/components/ui/button'
import { initialSampleCertificateSelection } from './utils/sampleTrust'
import { SampleTrustControls } from './components/SampleTrustControls'
import { SignatureSizeReference } from './components/SignatureSizeReference'
import {
  CipherChoices,
  GroupChoices,
  MessageView,
  PartyLens,
  SignatureChoices,
} from './components/PartyChoices'
import {
  CLASSICAL_GROUPS,
  GROUP_LABELS,
  GROUP_SIZE,
  HYBRID_GROUPS,
  PQC_GROUPS,
} from './utils/tlsChoices'

const CERTS = [
  { id: 'default', label: 'Default (RSA 2048)' },
  { id: 'mldsa44', label: 'Default (ML-DSA-44)' },
  { id: 'mldsa87', label: 'Default (ML-DSA-87)' },
  { id: 'custom', label: 'Custom from OpenSSL Studio' },
]

export const TLSServerPanel: React.FC = () => {
  const {
    serverConfig,
    setServerConfig,
    setMode,
    sessionStatus,
    results,
    serverMessage,
    setServerMessage,
  } = useTLSStore()
  const [activeTab, setActiveTab] = useState<'ui' | 'raw'>('ui')
  const [certSelection, setCertSelection] = useState<string>(() =>
    initialSampleCertificateSelection(serverConfig, 'server')
  )
  const [showImport, setShowImport] = useState<{ isOpen: boolean; type: 'cert' | 'key' | 'ca' }>({
    isOpen: false,
    type: 'cert',
  })
  const [messageView, setMessageView] = useState<'text' | 'hex'>('text')
  const [inspectCert, setInspectCert] = useState<{ pem: string; title: string } | null>(null)

  const isConnected = sessionStatus === 'connected'

  // Handle Cert Selection
  const handleCertSelection = (certSelection: string) => {
    setCertSelection(certSelection)
    if (certSelection === 'default') {
      setServerConfig({
        certificates: {
          ...serverConfig.certificates,
          certPem: DEFAULT_SERVER_CERT,
          keyPem: DEFAULT_SERVER_KEY,
        },
      })
    } else if (certSelection === 'mldsa44') {
      setServerConfig({
        certificates: {
          ...serverConfig.certificates,
          certPem: DEFAULT_MLDSA_SERVER_CERT,
          keyPem: DEFAULT_MLDSA_SERVER_KEY,
        },
      })
    } else if (certSelection === 'mldsa87') {
      setServerConfig({
        certificates: {
          ...serverConfig.certificates,
          certPem: DEFAULT_MLDSA87_SERVER_CERT,
          keyPem: DEFAULT_MLDSA87_SERVER_KEY,
        },
      })
    }
    // 'custom' - user will paste/import their own
  }

  return (
    <div
      className={clsx(
        'glass-panel p-0 overflow-hidden flex flex-col h-full border-t-4',
        isConnected ? 'border-t-success' : 'border-t-tertiary'
      )}
    >
      <div className="bg-muted/30 p-4 flex items-center justify-between">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <span
            className={clsx(
              'w-3 h-3 rounded-full',
              isConnected ? 'bg-success animate-pulse' : 'bg-tertiary'
            )}
          />
          TLS Server{' '}
          {isConnected && (
            <span className="text-xs font-normal text-success bg-success/10 px-2 py-0.5 rounded ml-2">
              Active
            </span>
          )}
        </h2>
        <PartyLens
          side="server"
          value={activeTab}
          disabled={isConnected}
          onChange={(v) => {
            setActiveTab(v)
            setMode('server', v)
          }}
        />
      </div>

      <div id="server-tab-panel" className="p-6 flex-grow overflow-auto min-h-[400px]">
        {activeTab === 'ui' ? (
          <div className="space-y-6">
            {/* Messages Section */}
            <div className="bg-tertiary/10 rounded-lg p-4 border border-tertiary/20 space-y-4">
              <h3 className="text-xs uppercase tracking-wider text-tertiary font-semibold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-tertiary"></span>
                Application Data (Messaging)
              </h3>

              <div>
                <label
                  htmlFor="server-message"
                  className="text-xs text-muted-foreground mb-1 block"
                >
                  Message to Send (in Full Flow)
                </label>
                <Input
                  id="server-message"
                  className="w-full text-sm"
                  value={serverMessage}
                  onChange={(e) => setServerMessage(e.target.value)}
                  placeholder="Enter message..."
                />
              </div>

              {/* Received Messages Output */}
              <div className="mt-4 pt-4 border-t border-border">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-muted-foreground">Received from Client</span>
                  <MessageView side="server" value={messageView} onChange={setMessageView} />
                </div>
                <div className="min-h-[60px] max-h-[100px] overflow-auto bg-muted/50 rounded p-2 text-xs font-mono">
                  {results?.trace.filter(
                    (t) => t.event === 'message_received' && t.side === 'server'
                  ).length === 0 ? (
                    <span className="text-muted-foreground/80 italic">
                      No messages received yet.
                    </span>
                  ) : (
                    results?.trace
                      .filter((t) => t.event === 'message_received' && t.side === 'server')
                      .map((t, i) => {
                        const msg = t.details.replace('Received: ', '')
                        const display =
                          messageView === 'hex'
                            ? Array.from(msg)
                                .map((c) => c.charCodeAt(0).toString(16).padStart(2, '0'))
                                .join('')
                            : msg
                        return (
                          <div key={i} className="flex items-start gap-2 mb-1 group">
                            <span className="text-primary break-all flex-grow font-mono leading-tight">
                              &lt; {display}
                            </span>
                            <Button
                              variant="ghost"
                              onClick={() => navigator.clipboard.writeText(display)}
                              className="text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                              title="Copy"
                              aria-label="Copy to clipboard"
                            >
                              <Copy size={12} />
                            </Button>
                          </div>
                        )
                      })
                  )}
                </div>
              </div>
            </div>

            <hr className="border-border" />

            {/* Identity / Certificate */}
            <div>
              <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3 block flex items-center gap-2">
                <Shield size={14} /> Server Identity
              </span>
              <div className="flex gap-2">
                <FilterDropdown
                  label="Server Identity"
                  items={CERTS.map((c) => ({ id: c.id, label: c.label }))}
                  selectedId={certSelection}
                  onSelect={handleCertSelection}
                  noContainer
                  className="flex-grow"
                />
                {serverConfig.certificates.certPem && (
                  <Button
                    variant="ghost"
                    onClick={() =>
                      setInspectCert({
                        pem: serverConfig.certificates.certPem!,
                        title: 'Server Identity Certificate',
                      })
                    }
                    className="p-3 bg-muted hover:bg-muted/80 rounded-lg border border-border text-tertiary transition-colors"
                    title="Inspect Identity Certificate"
                    aria-label="Inspect certificate"
                  >
                    <Eye size={18} />
                  </Button>
                )}
              </div>

              {certSelection === 'custom' && (
                <div className="space-y-3 mt-3 p-4 rounded-lg bg-muted border border-border">
                  <div>
                    <div className="text-xs text-muted-foreground flex items-center justify-between mb-1">
                      <label htmlFor="server-cert-pem" className="flex items-center gap-1">
                        <FileText size={12} /> Certificate (PEM)
                      </label>
                      <Button
                        variant="ghost"
                        onClick={() => setShowImport({ isOpen: true, type: 'cert' })}
                        className="text-[10px] text-tertiary hover:text-tertiary/80 flex items-center gap-1 font-bold"
                      >
                        <Import size={10} /> Import
                      </Button>
                    </div>
                    <textarea
                      id="server-cert-pem"
                      className="w-full h-24 bg-card border border-border rounded p-2 text-xs font-mono"
                      placeholder="-----BEGIN CERTIFICATE-----..."
                      value={serverConfig.certificates.certPem || ''}
                      onChange={(e) =>
                        setServerConfig({
                          certificates: { ...serverConfig.certificates, certPem: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground flex items-center justify-between mb-1">
                      <label htmlFor="server-key-pem" className="flex items-center gap-1">
                        <Key size={12} /> Private Key (PEM)
                      </label>
                      <Button
                        variant="ghost"
                        onClick={() => setShowImport({ isOpen: true, type: 'key' })}
                        className="text-[10px] text-tertiary hover:text-tertiary/80 flex items-center gap-1 font-bold"
                      >
                        <Import size={10} /> Import
                      </Button>
                    </div>
                    <textarea
                      id="server-key-pem"
                      className="w-full h-24 bg-card border border-border rounded p-2 text-xs font-mono"
                      placeholder="-----BEGIN PRIVATE KEY-----..."
                      value={serverConfig.certificates.keyPem || ''}
                      onChange={(e) =>
                        setServerConfig({
                          certificates: { ...serverConfig.certificates, keyPem: e.target.value },
                        })
                      }
                    />
                  </div>
                </div>
              )}

              <p className="text-xs text-muted-foreground mt-2">
                Selects the Key/Certificate pair used by the server.
              </p>

              <SwitchField
                id="verifyClient"
                label="Require client certificate (mTLS)"
                className="mt-4"
                checked={serverConfig.verifyClient || false}
                onChange={(verifyClient) => setServerConfig({ verifyClient })}
              />

              {/* Root CA for verifying client certificates (mTLS) */}
              {serverConfig.verifyClient && (
                <div className="mt-3 p-3 rounded-lg bg-muted/50 border border-border">
                  <div className="text-xs text-muted-foreground flex items-center justify-between mb-1">
                    <label htmlFor="server-ca-pem" className="flex items-center gap-1">
                      <Shield size={12} className="text-warning" /> Root CA (to verify client certs)
                    </label>
                    <div className="flex gap-2">
                      {serverConfig.certificates.caPem && (
                        <Button
                          variant="ghost"
                          onClick={() =>
                            setInspectCert({
                              pem: serverConfig.certificates.caPem!,
                              title: 'Trusted Root CA (mTLS)',
                            })
                          }
                          className="text-[10px] text-tertiary hover:text-tertiary/80 flex items-center gap-1 font-bold"
                          title="Inspect Root CA"
                          aria-label="Inspect root CA certificate"
                        >
                          <Eye size={10} className="mr-1" /> Inspect
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        onClick={() => setShowImport({ isOpen: true, type: 'ca' })}
                        className="text-[10px] text-tertiary hover:text-tertiary/80 flex items-center gap-1 font-bold"
                      >
                        <Import size={10} /> Import from Studio
                      </Button>
                    </div>
                  </div>
                  <textarea
                    id="server-ca-pem"
                    aria-label="Server trusted sample CA"
                    className="w-full h-16 bg-card border border-border rounded p-2 text-xs font-mono"
                    placeholder="-----BEGIN CERTIFICATE-----... (CA that signed client certs)"
                    value={serverConfig.certificates.caPem || ''}
                    onChange={(e) =>
                      setServerConfig({
                        trustSelection: 'learner-selected',
                        certificates: { ...serverConfig.certificates, caPem: e.target.value },
                      })
                    }
                  />
                  <SampleTrustControls side="server" />
                  <p className="text-[10px] text-muted-foreground mt-1">
                    Import the Root CA that signed your client certificates.
                  </p>
                </div>
              )}
            </div>

            <hr className="border-border" />

            {/* Cipher Suites */}
            <div>
              <CipherChoices
                side="server"
                value={serverConfig.cipherSuites}
                disabled={isConnected}
                onChange={(cipherSuites) => setServerConfig({ cipherSuites })}
              />
            </div>

            <hr className="border-border" />

            {/* Supported Groups */}
            <div>
              <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3 block">
                Key exchange groups
              </span>

              <GroupChoices
                side="server"
                value={serverConfig.groups}
                disabled={isConnected}
                onChange={(groups) => setServerConfig({ groups })}
              />
              {/* Key share size reference */}
              <details className="mt-2 text-xs">
                <summary className="cursor-pointer text-muted-foreground hover:text-foreground list-none select-none py-0.5">
                  ▸ Key share size reference (FIPS 203, RFC 9846)
                </summary>
                <div className="mt-1 rounded-lg border border-border overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-[10px]">
                      <thead>
                        <tr className="bg-muted text-muted-foreground">
                          <th className="p-1.5 text-left font-medium">Group</th>
                          <th className="p-1.5 text-right font-medium">Key Share (ClientHello)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[...CLASSICAL_GROUPS, ...PQC_GROUPS, ...HYBRID_GROUPS].map((group, i) => (
                          <tr
                            key={group}
                            className={clsx(
                              'border-t border-border',
                              i % 2 === 0 ? 'bg-card' : 'bg-muted/30'
                            )}
                          >
                            <td
                              className={clsx(
                                'p-1.5 font-mono',
                                serverConfig.groups.includes(group) && 'text-tertiary font-bold'
                              )}
                            >
                              {GROUP_LABELS[group] ?? group}
                            </td>
                            <td className="p-1.5 text-right font-mono text-muted-foreground">
                              {GROUP_SIZE[group] ?? '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </details>
            </div>

            <hr className="border-border" />

            {/* Signature Algorithms */}
            <div>
              <SignatureChoices
                side="server"
                value={serverConfig.signatureAlgorithms}
                disabled={isConnected}
                onChange={(signatureAlgorithms) => setServerConfig({ signatureAlgorithms })}
              />
              <p className="text-[10px] text-muted-foreground mb-2">
                SLH-DSA (FIPS 205) is not listed: OpenSSL registers no SLH-DSA TLS signature
                schemes, so it cannot be negotiated here. No IETF working-group draft yet specifies
                SLH-DSA for TLS 1.3 (an individual draft exists; signatures are 7–50 KB).
              </p>
              <SignatureSizeReference selected={serverConfig.signatureAlgorithms} />
            </div>

            <div className="p-4 rounded-lg bg-tertiary/5 border border-tertiary/10 text-sm text-foreground/80">
              <p>Server preference will prioritize these ciphers.</p>
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col">
            <div className="text-xs text-muted-foreground mb-2 flex justify-between items-center">
              <label htmlFor="server-raw-config">/ssl/server.cnf</label>
              <div className="flex items-center gap-2">
                <span className="text-warning">Experimental Editor</span>
                <Button
                  variant="ghost"
                  onClick={() => {
                    navigator.clipboard.writeText(serverConfig.rawConfig || '')
                  }}
                  className="px-2 py-0.5 text-[10px] bg-muted hover:bg-muted/80 border border-border rounded flex items-center gap-1 text-tertiary hover:text-tertiary/80 transition-colors"
                  title="Copy Config"
                >
                  <Copy size={10} />
                  Copy
                </Button>
              </div>
            </div>
            <textarea
              id="server-raw-config"
              className="flex-grow w-full bg-muted border border-border rounded-lg p-4 font-mono text-sm resize-none focus:outline-none focus:ring-1 focus:ring-tertiary"
              value={serverConfig.rawConfig || '# OpenSSL Server Config\n[default]\n...'}
              onChange={(e) => setServerConfig({ rawConfig: e.target.value })}
              spellCheck={false}
            />
          </div>
        )}
      </div>

      <FileSelectionModal
        isOpen={showImport.isOpen}
        onClose={() => setShowImport({ ...showImport, isOpen: false })}
        title={`Import ${showImport.type === 'cert' ? 'Server Certificate' : showImport.type === 'key' ? 'Server Private Key' : 'Root CA Certificate'}`}
        onSelect={(content) => {
          if (showImport.type === 'cert') {
            setServerConfig({
              certificates: { ...serverConfig.certificates, certPem: content },
            })
          } else if (showImport.type === 'key') {
            setServerConfig({
              certificates: { ...serverConfig.certificates, keyPem: content },
            })
          } else {
            // 'ca' type - Root CA for verifying client certs (mTLS)
            setServerConfig({
              trustSelection: 'learner-selected',
              certificates: { ...serverConfig.certificates, caPem: content },
            })
          }
        }}
      />
      {/* Inspector Modal */}
      <CertificateInspector
        isOpen={!!inspectCert}
        onClose={() => setInspectCert(null)}
        pem={inspectCert?.pem || ''}
        title={inspectCert?.title || ''}
      />
    </div>
  )
}
