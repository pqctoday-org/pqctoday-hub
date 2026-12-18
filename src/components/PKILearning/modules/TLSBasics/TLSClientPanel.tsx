// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState } from 'react'
import { FileText, Shield, Key, Import, Copy, Eye } from 'lucide-react'
import { clsx } from 'clsx'
import { useTLSStore } from '@/store/tls-learning.store'
import { FileSelectionModal } from './components/FileSelectionModal'
import { CertificateInspector } from './components/CertificateInspector'
import { FilterDropdown } from '@/components/common/FilterDropdown'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Expander, TagChip } from '@/components/grammar'
import {
  SAMPLE_IDENTITIES,
  type SampleChainDepth,
  initialSampleCertificateSelection,
  sampleCertMaterial,
  sampleChainDepthForCertificate,
  sampleIdentityPresetById,
  shouldFollowSampleDefaultCa,
} from './utils/sampleTrust'
import { SampleTrustControls } from './components/SampleTrustControls'
import { SignatureSizeReference } from './components/SignatureSizeReference'
import {
  ChainDepthChoice,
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
  ...SAMPLE_IDENTITIES.map((preset) => ({ id: preset.id, label: preset.dropdownLabel })),
  { id: 'none', label: 'None' },
  { id: 'custom', label: 'Custom from OpenSSL Studio' },
]

export const TLSClientPanel: React.FC = () => {
  const {
    clientConfig,
    setClientConfig,
    serverConfig,
    setServerConfig,
    setMode,
    sessionStatus,
    results,
    clientMessage,
    setClientMessage,
  } = useTLSStore()
  const [activeTab, setActiveTab] = useState<'ui' | 'raw'>('ui')
  const [customMode, setCustomMode] = useState<boolean>(
    () => initialSampleCertificateSelection(clientConfig, 'client') === 'custom'
  )
  const certSelection = customMode
    ? 'custom'
    : initialSampleCertificateSelection(clientConfig, 'client')
  const [showImport, setShowImport] = useState<{ isOpen: boolean; type: 'cert' | 'key' | 'ca' }>({
    isOpen: false,
    type: 'cert',
  })
  const [messageView, setMessageView] = useState<'text' | 'hex'>('text')
  const [inspectCert, setInspectCert] = useState<{ pem: string; title: string } | null>(null)

  const isConnected = sessionStatus === 'connected'
  const chainDepth = sampleChainDepthForCertificate(clientConfig.certificates.certPem)

  // Handle Cert Selection
  const handleCertSelection = (nextSelection: string) => {
    if (nextSelection === 'custom') {
      setCustomMode(true)
      return
    }
    setCustomMode(false)
    if (nextSelection === 'none') {
      // Clear certificates
      if (clientConfig.certificates.certPem || clientConfig.certificates.keyPem) {
        setClientConfig({
          certificates: {
            ...clientConfig.certificates,
            certPem: undefined,
            keyPem: undefined,
          },
        })
      }
      return
    }
    const preset = sampleIdentityPresetById(nextSelection)
    if (preset) {
      const material = sampleCertMaterial(preset, 'client', chainDepth)
      setClientConfig({
        certificates: {
          ...clientConfig.certificates,
          certPem: material.certPem,
          keyPem: material.keyPem,
        },
      })
      if (shouldFollowSampleDefaultCa(serverConfig)) {
        setServerConfig({
          trustSelection: 'sample-default',
          certificates: {
            ...serverConfig.certificates,
            caPem: material.caPem,
          },
        })
      }
    }
  }

  const handleChainDepthChange = (nextDepth: SampleChainDepth) => {
    const preset = sampleIdentityPresetById(certSelection)
    if (!preset) return
    const material = sampleCertMaterial(preset, 'client', nextDepth)
    setClientConfig({
      certificates: {
        ...clientConfig.certificates,
        certPem: material.certPem,
        keyPem: material.keyPem,
      },
    })
    if (shouldFollowSampleDefaultCa(serverConfig)) {
      setServerConfig({
        trustSelection: 'sample-default',
        certificates: {
          ...serverConfig.certificates,
          caPem: material.caPem,
        },
      })
    }
  }

  return (
    <div
      className={clsx(
        'rounded-xl border border-border bg-card p-0 overflow-hidden flex flex-col h-full border-t-4',
        isConnected ? 'border-t-success' : 'border-t-primary'
      )}
    >
      <div className="bg-muted/30 p-4 flex items-center justify-between">
        <h2 className="type-section-title flex items-center gap-2">
          <span
            className={clsx('w-3 h-3 rounded-full', isConnected ? 'bg-success' : 'bg-primary')}
          />
          TLS Client {isConnected && <TagChip>Connected</TagChip>}
        </h2>
        <PartyLens
          side="client"
          value={activeTab}
          disabled={isConnected}
          onChange={(v) => {
            setActiveTab(v)
            setMode('client', v)
          }}
        />
      </div>

      <div id="client-tab-panel" className="flex-grow overflow-y-auto p-4 space-y-6">
        {activeTab === 'ui' ? (
          <>
            {/* Messages Section - Moved to Top for Alignment */}
            <div className="bg-primary/10 rounded-lg p-4 border border-primary/20 space-y-4 mb-6">
              <h3 className="type-eyebrow flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary"></span>
                Application Data (Messaging)
              </h3>

              <div>
                <label
                  htmlFor="client-message"
                  className="text-xs text-muted-foreground mb-1 block"
                >
                  Message to Send (in Full Flow)
                </label>
                <Input
                  id="client-message"
                  className="w-full text-sm"
                  value={clientMessage}
                  onChange={(e) => setClientMessage(e.target.value)}
                  placeholder="Enter message..."
                />
              </div>

              {/* Received Messages Output */}
              <div className="mt-4 pt-4 border-t border-border">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-muted-foreground">Received from Server</span>
                  <MessageView side="client" value={messageView} onChange={setMessageView} />
                </div>
                <div className="min-h-[60px] max-h-[100px] overflow-auto bg-muted/50 rounded p-2 text-xs font-mono">
                  {results?.trace.filter(
                    (t) => t.event === 'message_received' && t.side === 'client'
                  ).length === 0 ? (
                    <span className="text-muted-foreground/80 italic">
                      No messages received yet.
                    </span>
                  ) : (
                    results?.trace
                      .filter((t) => t.event === 'message_received' && t.side === 'client')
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
                            <span className="text-tertiary break-all flex-grow font-mono leading-tight">
                              &lt; {display}
                            </span>
                            <Button
                              variant="ghost"
                              onClick={() => navigator.clipboard.writeText(display)}
                              className="text-muted-foreground hover:text-foreground flex-shrink-0 max-md:min-h-touch max-md:min-w-touch"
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

            {/* Client Identity & Trust */}
            <div className="space-y-6">
              {/* Identity Selection */}
              <div>
                <span className="type-eyebrow text-muted-foreground mb-3 block flex items-center gap-2">
                  <Shield size={14} /> Client Identity (mTLS)
                </span>
                <div className="flex gap-2">
                  <FilterDropdown
                    label="Client Identity"
                    items={CERTS.map((c) => ({ id: c.id, label: c.label }))}
                    selectedId={certSelection}
                    onSelect={handleCertSelection}
                    noContainer
                    className="flex-grow"
                  />
                  {clientConfig.certificates.certPem && (
                    <Button
                      variant="ghost"
                      onClick={() =>
                        setInspectCert({
                          pem: clientConfig.certificates.certPem!,
                          title: 'Client Identity Certificate',
                        })
                      }
                      className="p-3 bg-muted hover:bg-muted/80 rounded-lg border border-border text-primary transition-colors max-md:min-h-touch max-md:min-w-touch"
                      aria-label="Inspect identity certificate"
                    >
                      <Eye size={18} />
                    </Button>
                  )}
                </div>

                {certSelection !== 'custom' && certSelection !== 'none' && (
                  <div className="mt-3">
                    <ChainDepthChoice
                      side="client"
                      value={chainDepth}
                      disabled={isConnected}
                      onChange={handleChainDepthChange}
                    />
                  </div>
                )}

                {certSelection === 'custom' && (
                  <div className="space-y-3 mt-3">
                    {/* ... (Keep custom import logic if needed, but for now assuming it's handled by modal or simplified) */}
                    <div>
                      <div className="text-xs text-muted-foreground flex items-center justify-between mb-1">
                        <label htmlFor="client-cert-pem" className="flex items-center gap-1">
                          <FileText size={12} /> Certificate (PEM)
                        </label>
                        <Button
                          variant="ghost"
                          onClick={() => setShowImport({ isOpen: true, type: 'cert' })}
                          className="type-small text-primary hover:text-primary/80 flex items-center gap-1 font-bold max-md:min-h-touch"
                        >
                          <Import size={10} /> Import
                        </Button>
                      </div>
                      <textarea
                        id="client-cert-pem"
                        className="max-md:min-h-touch w-full h-24 bg-card border border-border rounded p-2 text-xs font-mono"
                        placeholder="-----BEGIN CERTIFICATE-----..."
                        value={clientConfig.certificates.certPem || ''}
                        onChange={(e) =>
                          setClientConfig({
                            certificates: { ...clientConfig.certificates, certPem: e.target.value },
                          })
                        }
                      />
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground flex items-center justify-between mb-1">
                        <label htmlFor="client-key-pem" className="flex items-center gap-1">
                          <Key size={12} /> Private Key (PEM)
                        </label>
                        <Button
                          variant="ghost"
                          onClick={() => setShowImport({ isOpen: true, type: 'key' })}
                          className="type-small text-primary hover:text-primary/80 flex items-center gap-1 font-bold max-md:min-h-touch"
                        >
                          <Import size={10} /> Import
                        </Button>
                      </div>
                      <textarea
                        id="client-key-pem"
                        className="max-md:min-h-touch w-full h-24 bg-card border border-border rounded p-2 text-xs font-mono"
                        placeholder="-----BEGIN PRIVATE KEY-----..."
                        value={clientConfig.certificates.keyPem || ''}
                        onChange={(e) =>
                          setClientConfig({
                            certificates: { ...clientConfig.certificates, keyPem: e.target.value },
                          })
                        }
                      />
                    </div>
                  </div>
                )}
                <p className="text-xs text-muted-foreground mt-2">
                  Needed if the Server requests a client certificate (mTLS).
                </p>
              </div>

              {/* Verify Server Certificate Checkbox */}
              <div className="flex items-center gap-2 max-md:min-h-touch">
                <input
                  type="checkbox"
                  id="verifyServer"
                  className="checkbox checkbox-sm checkbox-primary"
                  checked={true}
                  disabled
                />
                <label htmlFor="verifyServer" className="text-sm font-medium text-muted-foreground">
                  Verify Server Certificate <span className="text-success">(Always On)</span>
                </label>
              </div>

              {/* Trusted Root CA */}
              <div>
                <div className="text-xs text-muted-foreground flex items-center justify-between mb-1">
                  <label htmlFor="client-ca-pem" className="flex items-center gap-1">
                    <Shield size={12} className="text-warning" /> Trusted Root CA
                  </label>
                  <div className="flex gap-2">
                    {clientConfig.certificates.caPem && (
                      <Button
                        variant="ghost"
                        onClick={() =>
                          setInspectCert({
                            pem: clientConfig.certificates.caPem!,
                            title: 'Trusted Root CA',
                          })
                        }
                        className="type-small text-primary hover:text-primary/80 flex items-center gap-1 font-bold max-md:min-h-touch"
                      >
                        <Eye size={10} className="mr-1" /> Inspect
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      onClick={() => setShowImport({ isOpen: true, type: 'ca' })}
                      className="type-small text-primary hover:text-primary/80 flex items-center gap-1 font-bold max-md:min-h-touch"
                    >
                      <Import size={10} /> Import from Studio
                    </Button>
                  </div>
                </div>
                <div className="relative">
                  <textarea
                    id="client-ca-pem"
                    aria-label="Client trusted sample CA"
                    className="max-md:min-h-touch w-full h-16 bg-card border border-border rounded p-2 text-xs font-mono pr-8"
                    placeholder="-----BEGIN CERTIFICATE-----... (CA that signed server cert)"
                    value={clientConfig.certificates.caPem || ''}
                    onChange={(e) =>
                      setClientConfig({
                        trustSelection: 'learner-selected',
                        certificates: { ...clientConfig.certificates, caPem: e.target.value },
                      })
                    }
                  />
                  <SampleTrustControls side="client" />
                </div>
                <p className="type-small text-muted-foreground mt-1">
                  Import the Root CA that signed the server's certificate.
                </p>
              </div>
            </div>

            <hr className="border-border" />

            {/* Cipher Suites */}
            <div>
              <CipherChoices
                side="client"
                value={clientConfig.cipherSuites}
                disabled={isConnected}
                onChange={(cipherSuites) => setClientConfig({ cipherSuites })}
              />
            </div>

            <hr className="border-border" />

            {/* Supported Groups */}
            <div>
              <span className="type-eyebrow text-muted-foreground mb-3 block">
                Key exchange groups
              </span>

              <GroupChoices
                side="client"
                value={clientConfig.groups}
                disabled={isConnected}
                onChange={(groups) => setClientConfig({ groups })}
              />
              {/* Key share size reference */}
              <Expander
                title="Key share size reference (FIPS 203, RFC 9846)"
                compact
                className="mt-2"
              >
                <div className="mt-1 rounded-lg border border-border overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full type-small">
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
                                clientConfig.groups.includes(group) && 'text-primary font-bold'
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
              </Expander>
            </div>

            <hr className="border-border" />

            {/* Signature Algorithms */}
            <div>
              <SignatureChoices
                side="client"
                value={clientConfig.signatureAlgorithms}
                disabled={isConnected}
                onChange={(signatureAlgorithms) => setClientConfig({ signatureAlgorithms })}
              />
              <p className="type-small text-muted-foreground mb-2">
                SLH-DSA (FIPS 205) is not listed: OpenSSL registers no SLH-DSA TLS signature
                schemes, so it cannot be negotiated here. No IETF working-group draft yet specifies
                SLH-DSA for TLS 1.3 (an individual draft exists; signatures are 7–50 KB).
              </p>
              <SignatureSizeReference selected={clientConfig.signatureAlgorithms} />
            </div>

            <div className="p-4 rounded-lg bg-primary/5 border border-primary/10 text-sm text-foreground/80">
              <p>Configuration will be generated automatically based on selection.</p>
            </div>
          </>
        ) : (
          <div className="h-full flex flex-col">
            <div className="text-xs text-muted-foreground mb-2 flex justify-between items-center">
              <label htmlFor="client-raw-config">/ssl/client.cnf</label>
              <div className="flex items-center gap-2">
                <span className="text-warning">Experimental Editor</span>
                <Button
                  variant="ghost"
                  onClick={() => {
                    navigator.clipboard.writeText(clientConfig.rawConfig || '')
                    // Visual feedback via button text change handled inline
                  }}
                  className="px-2 py-0.5 type-small bg-muted hover:bg-muted/80 border border-border rounded flex items-center gap-1 text-primary hover:text-primary/80 transition-colors max-md:min-h-touch"
                >
                  <Copy size={10} />
                  Copy
                </Button>
              </div>
            </div>
            <textarea
              id="client-raw-config"
              className="max-md:min-h-touch flex-grow w-full bg-muted border border-border rounded-lg p-4 font-mono text-sm resize-none focus:outline-none focus:ring-1 focus:ring-primary"
              value={clientConfig.rawConfig || '# OpenSSL Client Config\n[default]\n...'}
              onChange={(e) => setClientConfig({ rawConfig: e.target.value })}
              spellCheck={false}
            />
          </div>
        )}
      </div>

      <FileSelectionModal
        isOpen={showImport.isOpen}
        onClose={() => setShowImport({ ...showImport, isOpen: false })}
        title={`Import ${showImport.type === 'cert' ? 'Certificate' : showImport.type === 'key' ? 'Private Key' : 'Root CA Certificate'}`}
        onSelect={(content) => {
          if (showImport.type === 'cert') {
            setClientConfig({
              certificates: { ...clientConfig.certificates, certPem: content },
            })
          } else if (showImport.type === 'key') {
            setClientConfig({
              certificates: { ...clientConfig.certificates, keyPem: content },
            })
          } else {
            // 'ca' type - Root CA for verifying server cert
            setClientConfig({
              trustSelection: 'learner-selected',
              certificates: { ...clientConfig.certificates, caPem: content },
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
