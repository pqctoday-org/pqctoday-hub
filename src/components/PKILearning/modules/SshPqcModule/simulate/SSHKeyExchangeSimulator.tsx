// SPDX-License-Identifier: AGPL-3.0-only
import React, { useState, useCallback } from 'react'
import { ArrowRight, ArrowLeft, RotateCcw, Shield, ShieldCheck } from 'lucide-react'
import {
  SSH_KEX_ALGORITHMS,
  SSH_KEX_SIZES,
  SSH_AUTH_KEY_TYPES,
  sshHandshakeSteps,
  type SSHAuthKeyType,
  type SSHKexAlgorithm,
} from '@/components/PKILearning/common/protocolHandshakes/sshConstants'
import { Button } from '@/components/ui/button'
import { LiveSshHandshakeRunner } from './LiveSshHandshakeRunner'
import { TagChip, RoleButton } from '@/components/grammar'

interface SSHKeyExchangeSimulatorProps {
  initialKex?: SSHKexAlgorithm
}

export const SSHKeyExchangeSimulator: React.FC<SSHKeyExchangeSimulatorProps> = ({ initialKex }) => {
  const [selectedKex, setSelectedKex] = useState<SSHKexAlgorithm>(initialKex ?? 'curve25519-sha256')
  const [currentStep, setCurrentStep] = useState(0)
  const [authKey, setAuthKey] = useState<SSHAuthKeyType>('ssh-ed25519')

  const kexConfig = SSH_KEX_ALGORITHMS.find((k) => k.id === selectedKex)
  const kexSizes = SSH_KEX_SIZES.find((k) => k.id === selectedKex)
  const steps = sshHandshakeSteps(selectedKex)
  const authConfig = SSH_AUTH_KEY_TYPES.find((k) => k.id === authKey) ?? SSH_AUTH_KEY_TYPES[0]
  // The reply sizes in SSH_KEX_SIZES assume an ssh-ed25519 host key (32 B key, 64 B signature);
  // another key type changes the reply by the difference in key and signature bytes.
  const replyDelta = authConfig.publicKeyBytes - 32 + (authConfig.signatureBytes - 64)

  const handleKexChange = useCallback((kex: SSHKexAlgorithm) => {
    setSelectedKex(kex)
    setCurrentStep(0)
  }, [])

  const handleReset = useCallback(() => {
    setCurrentStep(0)
  }, [])

  return (
    <div className="space-y-6">
      {/* KEX Algorithm Selector */}
      <div className="flex flex-wrap gap-2">
        {SSH_KEX_ALGORITHMS.map((kex) => (
          <Button
            variant="ghost"
            key={kex.id}
            onClick={() => handleKexChange(kex.id)}
            className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors border flex items-center gap-2 max-md:min-h-touch ${
              selectedKex === kex.id
                ? 'bg-primary/20 border-primary/50 text-primary'
                : 'bg-muted/50 border-border text-muted-foreground hover:bg-muted'
            }`}
          >
            {kex.quantumSafe ? (
              <ShieldCheck size={14} className="text-success" />
            ) : (
              <Shield size={14} className="text-destructive" />
            )}
            <code>{kex.label}</code>
          </Button>
        ))}
      </div>

      {/* KEX Description */}
      {kexConfig && (
        <div className="bg-muted/50 rounded-lg p-3 border border-border text-xs text-foreground/80 space-y-2">
          <p>{kexConfig.description}</p>
          <div className="flex flex-wrap gap-4">
            <span>
              <strong className="text-muted-foreground">Hash:</strong> {kexConfig.hashFunction}
            </span>
            <span>
              <strong className="text-muted-foreground">OpenSSH:</strong> {kexConfig.opensshVersion}
            </span>
            <span>
              <strong className="text-muted-foreground">Spec:</strong> {kexConfig.rfcOrDraft}
            </span>
          </div>
        </div>
      )}

      {/* Components Breakdown */}
      {kexConfig && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-muted/50 rounded-lg p-3 border border-border">
            <div className="text-xs font-bold text-primary mb-1">Classical Component</div>
            <p className="text-xs text-muted-foreground">
              {kexConfig.classicalComponent ?? 'None'}
            </p>
          </div>
          <div className="bg-muted/50 rounded-lg p-3 border border-border">
            <div className="text-xs font-bold text-success mb-1">PQC Component</div>
            <p className="text-xs text-muted-foreground">{kexConfig.pqcComponent ?? 'None'}</p>
          </div>
        </div>
      )}

      {/* Host and user key type */}
      <div className="space-y-2">
        <h3 className="type-block-title">Host and user key type</h3>
        <div className="flex flex-wrap gap-2">
          {SSH_AUTH_KEY_TYPES.map((k) => (
            <Button
              variant="ghost"
              key={k.id}
              onClick={() => setAuthKey(k.id)}
              aria-pressed={authKey === k.id}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors border flex items-center gap-2 max-md:min-h-touch ${
                authKey === k.id
                  ? 'bg-primary/20 border-primary/50 text-primary'
                  : 'bg-muted/50 border-border text-muted-foreground hover:bg-muted'
              }`}
            >
              {k.quantumSafe ? (
                <ShieldCheck size={14} className="text-success" />
              ) : (
                <Shield size={14} className="text-destructive" />
              )}
              <code>{k.id}</code>
            </Button>
          ))}
        </div>
        <p className="type-small text-muted-foreground">{authConfig.note}</p>
      </div>

      {/* Handshake Step Visualization */}
      <div className="space-y-2">
        {steps.map((step, idx) => {
          const isActive = idx <= currentStep
          const isCurrent = idx === currentStep
          return (
            <Button
              variant="ghost"
              key={step.id}
              onClick={() => setCurrentStep(idx)}
              className={`w-full text-left rounded-lg p-3 border transition-all duration-300 max-md:min-h-touch ${
                isCurrent
                  ? 'bg-primary/10 border-primary/40 '
                  : isActive
                    ? 'bg-muted/50 border-border'
                    : 'bg-muted/30 border-border/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex items-center justify-center w-6 h-6 rounded-full border type-small font-bold shrink-0 ${
                    isCurrent
                      ? 'border-primary text-primary bg-primary/10'
                      : isActive
                        ? 'border-success text-success'
                        : 'border-border text-muted-foreground'
                  }`}
                >
                  {idx + 1}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    {step.direction === 'client' ? (
                      <ArrowRight size={12} className="text-primary" />
                    ) : (
                      <ArrowLeft size={12} className="text-secondary" />
                    )}
                    <span className="text-xs font-bold text-foreground">{step.label}</span>
                    <TagChip
                      className={`px-1.5 py-0.5 rounded border font-medium ${step.direction === 'client' ? 'bg-primary/10 text-primary border-primary/30' : 'bg-secondary/10 text-secondary border-secondary/30'}`}
                    >
                      {step.direction === 'client' ? 'Client' : 'Server'}
                    </TagChip>
                  </div>
                  {isCurrent && (
                    <p className="type-small text-muted-foreground mt-1">{step.description}</p>
                  )}
                </div>
              </div>
            </Button>
          )
        })}
      </div>

      {/* Step Controls */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
          disabled={currentStep === 0}
          className="px-4 py-2 rounded-lg border border-border hover:bg-muted disabled:opacity-50 transition-colors text-foreground text-sm max-md:min-h-touch"
        >
          &larr; Previous
        </Button>
        <div className="text-xs text-muted-foreground">
          Step {currentStep + 1} of {steps.length}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            onClick={handleReset}
            className="gap-1.5 px-3 py-2 rounded-lg border border-border hover:bg-muted transition-colors text-muted-foreground max-md:min-h-touch"
          >
            <RotateCcw size={14} />
            Reset
          </Button>
          <RoleButton
            emphasis="primary"
            onClick={() => setCurrentStep((s) => Math.min(steps.length - 1, s + 1))}
            disabled={currentStep === steps.length - 1}
            className="px-4 py-2 rounded-lg font-bold disabled:opacity-50 transition-colors text-sm"
          >
            Next &rarr;
          </RoleButton>
        </div>
      </div>

      {/* Size Comparison */}
      {kexSizes && (
        <div className="space-y-3">
          <h3 className="type-block-title">Key Exchange Sizes</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-muted/50 rounded-lg p-3 border border-border text-center">
              <div className="type-stat">{kexSizes.publicKeyBytes.toLocaleString()}</div>
              <div className="type-small text-muted-foreground">Public Key (B)</div>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border text-center">
              <div className="type-stat">{kexSizes.ciphertextOrShareBytes.toLocaleString()}</div>
              <div className="type-small text-muted-foreground">
                {kexConfig?.pqcComponent ? 'Ciphertext' : 'Share'} (B)
              </div>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border text-center">
              <div className="type-stat">{kexSizes.sharedSecretBytes}</div>
              <div className="type-small text-muted-foreground">
                {kexConfig?.pqcComponent ? 'Secret before hashing (B)' : 'Shared Secret (B)'}
              </div>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border text-center">
              <div className="type-stat">
                {(kexSizes.totalHandshakeBytes + replyDelta).toLocaleString()}
              </div>
              <div className="type-small text-muted-foreground">Total Handshake (B)</div>
            </div>
          </div>

          {/* Message Breakdown */}
          <div className="bg-muted/50 rounded-lg p-4 border border-border space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Client KEXINIT:</span>
              <span className="text-foreground font-medium">{kexSizes.clientKexInitBytes} B</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Server KEXINIT:</span>
              <span className="text-foreground font-medium">{kexSizes.serverKexInitBytes} B</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                Client {steps[3].label.replace('SSH_MSG_', '')}:
              </span>
              <span className="text-foreground font-medium">{kexSizes.clientKexDHInitBytes} B</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                Server {steps[4].label.replace('SSH_MSG_', '')}:
              </span>
              <span className="text-foreground font-medium">
                {(kexSizes.serverKexDHReplyBytes + replyDelta).toLocaleString()} B
              </span>
            </div>
          </div>

          <h3 className="type-block-title">Authentication Sizes ({authConfig.id})</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-muted/50 rounded-lg p-3 border border-border text-center">
              <div className="type-stat">{authConfig.publicKeyBytes.toLocaleString()}</div>
              <div className="type-small text-muted-foreground">Host Key in Reply (B)</div>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border text-center">
              <div className="type-stat">{authConfig.signatureBytes.toLocaleString()}</div>
              <div className="type-small text-muted-foreground">Host Signature in Reply (B)</div>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border text-center">
              <div className="type-stat">{authConfig.publicKeyBytes.toLocaleString()}</div>
              <div className="type-small text-muted-foreground">User Key in Login (B)</div>
            </div>
            <div className="bg-muted/50 rounded-lg p-3 border border-border text-center">
              <div className="type-stat">{authConfig.signatureBytes.toLocaleString()}</div>
              <div className="type-small text-muted-foreground">User Signature in Login (B)</div>
            </div>
          </div>
          <p className="type-small text-muted-foreground">
            Raw key and signature bytes from {authConfig.spec}. The reply size above is this
            module&apos;s sample handshake with the host key and signature swapped in; the login
            message is shown by what it carries, not as a total.
          </p>
        </div>
      )}

      <LiveSshHandshakeRunner algorithm={selectedKex} hostKey={authKey} />
    </div>
  )
}
