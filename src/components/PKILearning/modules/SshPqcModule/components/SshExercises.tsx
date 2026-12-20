// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { BookOpen, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router'
import type { SSHKexAlgorithm } from '@/components/PKILearning/common/protocolHandshakes/sshConstants'
import type { SshPreset } from '@/components/Playground/hsm/ssh/cnsaProfile'
import { TagChip, RoleButton } from '@/components/grammar'
import { ExerciseStepButton } from '@/components/PKILearning/common/ExerciseStepButton'

export interface SimulationConfig {
  step: number
  sshKex?: SSHKexAlgorithm
  /** Options of the PQC SSH Simulator this exercise opens with. */
  sshPreset?: SshPreset
}

interface SshExercisesProps {
  onNavigateToSimulate: () => void
  onSetSimulationConfig?: (config: SimulationConfig) => void
}

interface Scenario {
  id: string
  title: string
  description: string
  badge: string
  badgeColor: string
  observe: string
  config: SimulationConfig
}

export const SshExercises: React.FC<SshExercisesProps> = ({
  onNavigateToSimulate,
  onSetSimulationConfig,
}) => {
  const navigate = useNavigate()

  const scenarios: Scenario[] = [
    {
      id: 'ssh-classical',
      title: '1. SSH Key Exchange (curve25519-sha256)',
      description:
        'Observe the classical SSH key exchange using X25519. Step through SSH_MSG_KEXINIT negotiation, KEX_ECDH_INIT, and KEX_ECDH_REPLY messages. Note the compact 32 B public keys.',
      badge: 'SSH',
      badgeColor: 'bg-secondary/20 text-secondary border-secondary/50',
      observe:
        'X25519 produces 32 B public keys and a 32 B shared secret. The total handshake is under 1 KB. This is the most widely deployed SSH KEX but is quantum-vulnerable.',
      config: { step: 0, sshKex: 'curve25519-sha256' },
    },
    {
      id: 'ssh-mlkem',
      title: '2. SSH with ML-KEM-768 Hybrid (OpenSSH 9.9+ / Default 10.0)',
      description:
        'Switch to mlkem768x25519-sha256, the ML-KEM-768 + X25519 hybrid KEX added in OpenSSH 9.9 (and made the default in OpenSSH 10.0). Compare the message sizes with the classical X25519 exchange.',
      badge: 'PQC',
      badgeColor: 'bg-success/20 text-success border-success/50',
      observe:
        'The public key grows from 32 B to 1,216 B (1,184 + 32 = 1,216: ML-KEM-768 public key followed by X25519 public key). The total handshake is approximately 3,296 B — a 3.3x increase. The combined key material is 64 B (the 32 B ML-KEM secret followed by the 32 B X25519 secret) before being hashed into the final session key.',
      config: { step: 0, sshKex: 'mlkem768x25519-sha256' },
    },
    {
      id: 'ssh-host-key',
      title: '3. Compare host key sizes in SSH key exchange',
      description:
        "Select ssh-ed25519, then switch to ssh-mldsa44-ed25519 and ssh-mldsa-87 in the simulator. Inspect the server's key exchange reply message and the public key user authentication step, noting the public key and signature byte counts for each key type.",
      badge: 'Auth',
      badgeColor: 'bg-warning/20 text-warning border-warning/50',
      observe:
        'Moving from Ed25519 (32-byte key, 64-byte signature) to ssh-mldsa44-ed25519 (1344-byte key, 2484-byte signature) or ssh-mldsa-87 (2592-byte key, 4627-byte signature) enlarges the server reply containing K_S and the exchange-hash signature, and enlarges public key authentication messages.',
      config: { step: 0, sshKex: 'mlkem768x25519-sha256' },
    },
    {
      id: 'ssh-openssh-hybrid',
      title: '4. OpenSSH 10.6 hybrid exchange and hybrid key',
      description:
        'Open Step 2 and select mlkem768x25519-sha256 with ssh-mldsa44-ed25519. Press Run comparison to run both the classical baseline and the hybrid pairing in the OpenSSH program, then compare the results.',
      badge: 'OpenSSH',
      badgeColor: 'bg-primary/20 text-primary border-primary/50',
      observe:
        'Both legs run in the bundled OpenSSH 10.6p2 program with C_Sign inside the soft token. The hybrid ssh-mldsa44-ed25519 key uses a 1,344-byte public key and a 2,484-byte signature, increasing the server reply and user authentication messages compared with the classical baseline.',
      config: { step: 1 },
    },
    {
      id: 'ssh-cnsa2',
      title: '5. The CNSA 2.0 choices for SSH',
      description:
        'Step 2 opens the PQC SSH Simulator with mlkem1024-sha384 and ssh-mldsa-87 chosen. Press Run comparison, read the CNSA 2.0 checklist, then switch the key exchange to mlkem768x25519-sha256 and see what changes.',
      badge: 'CNSA 2.0',
      badgeColor: 'bg-warning/20 text-warning border-warning/50',
      observe:
        'With mlkem1024-sha384 and ssh-mldsa-87, the key exchange, exchange hash, host key, and user public key rules match. Because OpenSSH 10.6p2 implements neither algorithm, the PQC run is modeled in software tokens. Switching to mlkem768x25519-sha256 marks both Key exchange and Exchange hash as differing (SHA-256 instead of SHA-384 or SHA-512). Three rules always show as "not shown here": Session cipher, Host key trust, and Rekey. Matching algorithms does not show compliance.',
      config: { step: 1, sshPreset: 'cnsa2' },
    },
    {
      id: 'protocol-compare',
      title: '6. Cross-Protocol Size Comparison',
      description:
        'View the comprehensive comparison table across IKEv2, SSH, WireGuard, and TLS 1.3. Filter by protocol and mode to understand the relative impact of PQC on each protocol.',
      badge: 'Compare',
      badgeColor: 'bg-primary/20 text-primary border-primary/50',
      observe:
        "WireGuard has the largest relative size increase due to its ultra-compact classical handshake: Rosenpass runs beside WireGuard and adds 2,464 B of its own messages to WireGuard's 240 B handshake, about 11x in all. That ratio is this workshop's arithmetic; the Rosenpass paper makes no such comparison. IKEv2 and SSH handle PQC sizes well through TCP or fragmentation support. TLS 1.3 maintains 1-RTT even with hybrid KEX.",
      config: { step: 2 },
    },
  ]

  const handleLoadAndRun = (scenario: Scenario) => {
    onSetSimulationConfig?.(scenario.config)
    onNavigateToSimulate()
  }

  return (
    <div className="space-y-6 w-full">
      <div className="glass-panel p-6">
        <h2 className="type-section-title mb-2">Guided Exercises</h2>
        <p className="text-muted-foreground text-sm">
          Work through these exercises to compare classical, hybrid, and pure post-quantum SSH
          handshakes, host keys, and the CNSA 2.0 SSH profile. Each exercise opens the matching
          simulator step with its options chosen.
        </p>
      </div>

      <div className="space-y-4">
        {scenarios.map((scenario) => (
          <div key={scenario.id} className="glass-panel p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="type-block-title">{scenario.title}</h3>
                  <TagChip
                    className={`px-2 py-0.5 rounded border font-bold ${scenario.badgeColor}`}
                  >
                    {scenario.badge}
                  </TagChip>
                </div>
                <p className="text-sm text-foreground/80 mb-2">{scenario.description}</p>
                <p className="text-xs text-muted-foreground">
                  <strong>What to observe:</strong> {scenario.observe}
                </p>
              </div>
              <ExerciseStepButton
                stepIndex={scenario.config.step ?? 0}
                prefills={Object.keys(scenario.config).some((k) => k !== 'step' && k !== 'part')}
                onClick={() => handleLoadAndRun(scenario)}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Quiz Link */}
      <div className="glass-panel p-6 border-primary/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BookOpen size={24} className="text-primary" />
            <div>
              <h3 className="type-block-title">Test Your Knowledge</h3>
              <p className="text-sm text-muted-foreground">
                Take the PQC quiz to test what you&apos;ve learned about SSH.
              </p>
            </div>
          </div>
          <RoleButton
            emphasis="secondary"
            onClick={() => navigate('/learn/quiz?category=ssh-pqc')}
            className="flex items-center gap-2 px-4 py-2 max-md:min-h-touch"
          >
            Take Quiz <ArrowRight size={14} />
          </RoleButton>
        </div>
      </div>
    </div>
  )
}
