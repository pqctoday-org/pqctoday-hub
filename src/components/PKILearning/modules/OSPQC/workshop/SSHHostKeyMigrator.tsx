// SPDX-License-Identifier: AGPL-3.0-only
/* eslint-disable security/detect-object-injection */
import React, { useState } from 'react'
import { CheckCircle, Clock, AlertTriangle, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SSH_HOST_KEY_TYPES } from '../data/osConstants'

interface MigrationStep {
  id: number
  title: string
  description: string
  command: string
  output: string
  warning?: string
}

const MIGRATION_STEPS: MigrationStep[] = [
  {
    id: 1,
    title: 'Generate a Post-Quantum Host Key',
    description:
      'OpenSSH 10.6 and later can use the composite (hybrid) ssh-mldsa44-ed25519 host key, which pairs ML-DSA-44 with Ed25519. The second command shows a pure ML-DSA-65 (ssh-mldsa65) host key. ssh-mldsa65 is the shorthand this lesson uses for the key type that the Internet-Draft draft-sfluhrer-ssh-mldsa-08 names ssh-mldsa-65; an Internet-Draft is not a standard. The OpenSSH 10.4 and 10.6 release notes mention the composite ssh-mldsa44-ed25519 key type and do not mention a pure ML-DSA-65 host key, so treat the pure ML-DSA-65 commands as an illustration of the workflow (OpenSSH 10.0, released April 2025, already defaults to ML-KEM hybrid key exchange, and its release notes do not mention ML-DSA host keys).',
    command: `# On the SSH server, OpenSSH 10.6 or later (composite key):
sudo ssh-keygen -t mldsa44-ed25519 -f /etc/ssh/ssh_host_mldsa44_ed25519_key -N ""

# Pure ML-DSA-65 (illustrative command, not in a stock release):
sudo ssh-keygen -t mldsa65 -f /etc/ssh/ssh_host_mldsa65_key -N ""

# Verify the key was created:
sudo ls -la /etc/ssh/ssh_host_mldsa44_ed25519_key*
# Two files: the private key, and the public key ending in .pub
# (raw public key: 1,344 bytes, which is 1,312 for ML-DSA-44 plus 32 for Ed25519)
# The files are larger than the raw keys: they store them as base64 text.

# View the public key fingerprint:
sudo ssh-keygen -lf /etc/ssh/ssh_host_mldsa44_ed25519_key.pub`,
    output: `# ssh-keygen prints the bit count, the SHA256 fingerprint, the comment
# and the key type. Compare the fingerprint with the one your clients show.`,
    warning:
      'The OpenSSH 10.4 and 10.6 release notes mention the composite ssh-mldsa44-ed25519 host key type and do not mention a pure ML-DSA-65 host key. OpenSSH 10.0 shipped in April 2025 and uses the mlkem768x25519-sha256 hybrid key exchange by default; its release notes do not mention ML-DSA host keys.',
  },
  {
    id: 2,
    title: 'Update sshd_config',
    description:
      'Add the composite host key to the SSH server configuration. Keep existing keys for backward compatibility with clients that do not yet support PQC.',
    command: `# Edit /etc/ssh/sshd_config:
sudo nano /etc/ssh/sshd_config

# Add/update HostKey directives (the client's preference list decides which key is used):
HostKey /etc/ssh/ssh_host_mldsa44_ed25519_key  # New: composite, OpenSSH 10.6+
# HostKey /etc/ssh/ssh_host_mldsa65_key   # Illustrative: pure ML-DSA-65
HostKey /etc/ssh/ssh_host_ed25519_key     # Keep: Ed25519 (classical fallback)
HostKey /etc/ssh/ssh_host_ecdsa_key       # Keep: ECDSA-256 (legacy)
# Optional: remove RSA (quantum-vulnerable)
# HostKey /etc/ssh/ssh_host_rsa_key

# Validate config and restart:
sudo sshd -t
sudo systemctl restart sshd`,
    output: `# List the host keys the server will load:
sudo sshd -T | grep -i hostkey

# Fingerprint of the classical fallback key:
sudo ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
256 SHA256:XyZaBcDe... root@server (ED25519)`,
  },
  {
    id: 3,
    title: 'Update known_hosts',
    description:
      'Remove the old server fingerprint from client known_hosts files and add the new one. ssh-keyscan can collect keys in bulk, but it does not verify them: compare each fingerprint with one obtained over a trusted channel, or an attacker in the middle could supply their own key.',
    command: `# On each SSH client — remove old host entry:
ssh-keygen -R server.example.com
# Output: /home/user/.ssh/known_hosts updated.
#         Original contents retained as /home/user/.ssh/known_hosts.old

# Option 1: Manual — trust on first connect:
ssh admin@server.example.com
# "The authenticity of host 'server.example.com' can't be established."
# Compare the fingerprint shown with the one from the server, then type 'yes'

# Option 2: Automated via ssh-keyscan (for scripts/Ansible):
ssh-keyscan -t mldsa65 server.example.com >> ~/.ssh/known_hosts

# Option 3: Fleet management — distribute known_hosts via Ansible:
# ansible-playbook update-known-hosts.yml -e "new_fp=SHA256:AbCdEfGh..."`,
    output: `# Known_hosts entry format for ML-DSA-65:
server.example.com ssh-mldsa65 AAAA... (illustrative; base64 text of a 1,952-byte public key)
# Compare to Ed25519 entry (32 B):
server.example.com ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAA... (32 B)`,
  },
  {
    id: 4,
    title: 'Verify Client Compatibility',
    description:
      'Test which SSH clients can connect with the ML-DSA-65 host key. Maintain Ed25519 fallback until all clients are upgraded.',
    command: `# Test connection from different clients:

# A client that supports the key type (illustrative output):
ssh -v admin@server.example.com 2>&1 | grep "host key algorithm"
# debug1: host key algorithm: ssh-mldsa65

# OpenSSH 8.x-9.x (classical only — falls back to ed25519):
ssh -v admin@server.example.com 2>&1 | grep "host key algorithm"
# debug1: host key algorithm: ssh-ed25519

# PuTTY 0.83+ (ML-KEM key exchange; its documentation names no ML-DSA host key,
# so it falls back to ed25519)

# Prefer the composite host key (OpenSSH 10.6+ on both ends):
ssh -o "HostKeyAlgorithms=ssh-mldsa44-ed25519,ssh-ed25519" admin@server.example.com

# Test with explicit host key algorithm preference (illustrative):
ssh -o "HostKeyAlgorithms=ssh-mldsa65,ssh-ed25519" admin@server.example.com`,
    output: `# Connection summary:
# PQC hybrid KEX: mlkem768x25519-sha256 (standard since OpenSSH 9.9, DEFAULT since 10.0)
# or legacy: sntrup761x25519-sha512@openssh.com (OpenSSH 8.5+, default in 9.0-9.9)
# Host auth: ssh-mldsa65 (illustrative) or ssh-ed25519 (fallback)`,
    warning:
      'ssh-mldsa65 is shorthand for a key type named in an Internet-Draft, not a standard. OpenSSH 10.6 (6 October 2026) enables the composite ssh-mldsa44-ed25519 algorithm; check each client against its own release notes before relying on any ML-DSA host key type.',
  },
]

const SSH_CLIENT_COMPAT = [
  {
    client: 'OpenSSH 10.6+ (composite ssh-mldsa44-ed25519 only)',
    mlDsaHostKey: 'partial',
    mlKemKex: 'yes',
    status: 'stable',
  },
  {
    client:
      'OpenSSH 10.0-10.5 (ML-KEM default; 10.4-10.5 composite host key experimental, off by default)',
    mlDsaHostKey: 'partial',
    mlKemKex: 'yes',
    status: 'stable',
  },
  {
    client: 'OpenSSH 9.9 (mlkem768x25519 standard)',
    mlDsaHostKey: 'no',
    mlKemKex: 'yes',
    status: 'stable',
  },
  { client: 'OpenSSH 8.5-8.9', mlDsaHostKey: 'no', mlKemKex: 'no', status: 'outdated' },
  { client: 'PuTTY 0.83+', mlDsaHostKey: 'no', mlKemKex: 'yes', status: 'stable' },
  { client: 'WinSCP 6.4.2+', mlDsaHostKey: 'no', mlKemKex: 'yes', status: 'stable' },
  { client: 'FileZilla 3.x', mlDsaHostKey: 'no', mlKemKex: 'no', status: 'not-planned' },
  { client: 'Paramiko (Python) 5.1.0+', mlDsaHostKey: 'no', mlKemKex: 'yes', status: 'stable' },
  { client: 'SSH.NET (C#) 2025.0.0+', mlDsaHostKey: 'no', mlKemKex: 'yes', status: 'stable' },
]

type StatusValue = 'yes' | 'no' | 'partial' | 'planned'

const SUPPORT_BADGE: Record<StatusValue, { label: string; className: string }> = {
  yes: {
    label: 'Yes',
    className: 'text-status-success bg-status-success/10 border-status-success/30',
  },
  no: { label: 'No', className: 'text-muted-foreground bg-muted border-border' },
  partial: {
    label: 'Partial',
    className: 'text-status-warning bg-status-warning/10 border-status-warning/30',
  },
  planned: {
    label: 'Planned',
    className: 'text-status-info bg-status-info/10 border-status-info/30',
  },
}

export const SSHHostKeyMigrator: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0)
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set())

  const markComplete = (stepId: number) => {
    setCompletedSteps((prev) => new Set([...prev, stepId]))
    if (currentStep < MIGRATION_STEPS.length - 1) {
      setCurrentStep((prev) => prev + 1)
    }
  }

  const step = MIGRATION_STEPS[currentStep]

  return (
    <div className="space-y-6">
      {/* Key type comparison */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="text-sm font-bold text-foreground mb-3">
          SSH Host Key Types: Classical vs PQC
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 px-2 text-muted-foreground font-medium">Key Type</th>
                <th className="text-left py-2 px-2 text-muted-foreground font-medium">Algorithm</th>
                <th className="text-right py-2 px-2 text-muted-foreground font-medium">Pub Key</th>
                <th className="text-right py-2 px-2 text-muted-foreground font-medium">
                  Signature
                </th>
                <th className="text-center py-2 px-2 text-muted-foreground font-medium">
                  Quantum Safe
                </th>
                <th className="text-left py-2 px-2 text-muted-foreground font-medium hidden md:table-cell">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {SSH_HOST_KEY_TYPES.map((key) => (
                <tr key={key.id} className="border-b border-border/50">
                  <td className="py-2 px-2 font-mono text-foreground">{key.keyType}</td>
                  <td className="py-2 px-2 text-muted-foreground">{key.algorithm}</td>
                  <td className="py-2 px-2 text-right text-foreground">
                    {key.publicKeyBytes.toLocaleString()} B
                  </td>
                  <td className="py-2 px-2 text-right text-foreground">
                    {key.signatureBytes.toLocaleString()} B
                  </td>
                  <td className="py-2 px-2 text-center">
                    {key.quantumSafe ? (
                      <CheckCircle size={14} className="text-status-success mx-auto" />
                    ) : (
                      <AlertTriangle size={14} className="text-status-warning mx-auto" />
                    )}
                  </td>
                  <td className="py-2 px-2 type-small text-muted-foreground hidden md:table-cell">
                    {key.rfcStatus}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 p-3 bg-status-info/5 rounded border border-status-info/20">
          <p className="text-xs text-muted-foreground">
            <strong className="text-foreground">Draft status:</strong> The Internet-Draft{' '}
            <span className="font-mono text-primary">draft-sfluhrer-ssh-mldsa-08</span> names the
            key types ssh-mldsa-44, ssh-mldsa-65 and ssh-mldsa-87. The SSHM working group draft{' '}
            <span className="font-mono text-primary">draft-ietf-sshm-composite-sigs-04</span> (23
            December 2026, Intended Status: Standards Track) specifies the composite types
            ssh-mldsa44-ed25519 and ssh-mldsa87-p384, and OpenSSH 10.6 enables ssh-mldsa44-ed25519.
            Another Internet-Draft, draft-sun-ssh-composite-sigs-03, describes further composite
            types such as ssh-mldsa65-es256. An Internet-Draft is a work in progress, not a
            standard.
          </p>
        </div>
      </div>

      {/* Step-by-step wizard */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="text-sm font-bold text-foreground mb-4">Migration Wizard</div>

        {/* Step progress */}
        <div className="flex items-center gap-1 mb-6 overflow-x-auto pb-2">
          {MIGRATION_STEPS.map((s, idx) => (
            <React.Fragment key={s.id}>
              <Button
                variant="ghost"
                onClick={() => setCurrentStep(idx)}
                className={`max-md:min-h-touch max-md:min-w-touch flex items-center justify-center w-8 h-8 rounded-full border-2 text-xs font-bold shrink-0 transition-colors ${
                  completedSteps.has(s.id)
                    ? 'border-status-success bg-status-success/10 text-status-success'
                    : idx === currentStep
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border text-muted-foreground'
                }`}
              >
                {completedSteps.has(s.id) ? <CheckCircle size={14} /> : idx + 1}
              </Button>
              {idx < MIGRATION_STEPS.length - 1 && (
                <div className="h-0.5 flex-1 min-w-4 bg-border" />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Current step */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/20 font-bold">
              Step {step.id} of {MIGRATION_STEPS.length}
            </span>
            <h3 className="type-block-title">{step.title}</h3>
          </div>
          <p className="text-xs text-muted-foreground mb-3">{step.description}</p>

          {step.warning && (
            <div className="flex items-start gap-2 p-3 bg-status-warning/5 rounded border border-status-warning/20 mb-3">
              <AlertTriangle size={14} className="text-status-warning shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground">{step.warning}</p>
            </div>
          )}

          <pre className="type-code bg-background p-3 rounded border border-border overflow-x-auto font-mono whitespace-pre text-foreground mb-2">
            {step.command}
          </pre>

          <div className="mb-4">
            <div className="type-small font-bold text-muted-foreground mb-1">Expected Output:</div>
            <pre className="type-code font-mono text-foreground/80 whitespace-pre overflow-x-auto">
              {step.output}
            </pre>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentStep((prev) => Math.max(0, prev - 1))}
              disabled={currentStep === 0}
            >
              &larr; Previous
            </Button>
            <Button
              variant={completedSteps.has(step.id) ? 'outline' : 'default'}
              size="sm"
              onClick={() => markComplete(step.id)}
              className="flex items-center gap-2"
            >
              {completedSteps.has(step.id) ? (
                <>
                  <CheckCircle size={14} /> Done
                </>
              ) : (
                <>
                  Mark Complete <ChevronRight size={14} />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Client compatibility matrix */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="text-sm font-bold text-foreground mb-3">
          SSH Client Compatibility Matrix
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 px-2 text-muted-foreground font-medium">
                  SSH Client
                </th>
                <th className="text-center py-2 px-2 text-muted-foreground font-medium">
                  ML-DSA Host Key
                </th>
                <th className="text-center py-2 px-2 text-muted-foreground font-medium">
                  ML-KEM KEX
                </th>
              </tr>
            </thead>
            <tbody>
              {SSH_CLIENT_COMPAT.map((client) => {
                const mlDsaBadge = SUPPORT_BADGE[client.mlDsaHostKey as StatusValue]
                const mlKemBadge = SUPPORT_BADGE[client.mlKemKex as StatusValue]
                return (
                  <tr key={client.client} className="border-b border-border/50">
                    <td className="py-2 px-2 text-foreground">{client.client}</td>
                    <td className="py-2 px-2 text-center">
                      <span
                        className={`type-small px-2 py-0.5 rounded border font-bold ${mlDsaBadge.className}`}
                      >
                        {mlDsaBadge.label}
                      </span>
                    </td>
                    <td className="py-2 px-2 text-center">
                      <span
                        className={`type-small px-2 py-0.5 rounded border font-bold ${mlKemBadge.className}`}
                      >
                        {mlKemBadge.label}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="type-small text-muted-foreground mt-2">
          <Clock size={10} className="inline mr-1" />
          The SSH ML-DSA host key types named in this lesson come from Internet-Drafts, which are
          not standards. Keeping Ed25519 fallback keys until your clients support the PQC key type
          you choose is this lesson&apos;s advice, not a requirement of any standard.
        </p>
      </div>
    </div>
  )
}
