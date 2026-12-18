// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { BookOpen, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router'
import type { IKEv2Mode } from '../data/ikev2Constants'
import type { SSHKexAlgorithm } from '../data/sshConstants'
import { TagChip, RoleButton } from '@/components/grammar'
import { ExerciseStepButton } from '@/components/PKILearning/common/ExerciseStepButton'

export interface SimulationConfig {
  step: number
  ikev2Mode?: IKEv2Mode
  sshKex?: SSHKexAlgorithm
}

interface VPNSSHExercisesProps {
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

export const VPNSSHExercises: React.FC<VPNSSHExercisesProps> = ({
  onNavigateToSimulate,
  onSetSimulationConfig,
}) => {
  const navigate = useNavigate()

  const scenarios: Scenario[] = [
    {
      id: 'ikev2-classical',
      title: '1. Classical IKEv2 Handshake (ECP-256)',
      description:
        'Step through a standard IKEv2 handshake using elliptic-curve Diffie-Hellman (ECP-256, DH Group 19). Observe the IKE_SA_INIT and IKE_AUTH phases, payload structure, and the compact message sizes with classical ECDH.',
      badge: 'Classical',
      badgeColor: 'bg-primary/20 text-primary border-primary/50',
      observe:
        "The total handshake is approximately 1,400 B across 2 round trips. The KE payload carries a 64 B ECP-256 public value (RFC 5903). This baseline is quantum-vulnerable to Shor's algorithm.",
      config: { step: 0, ikev2Mode: 'classical' },
    },
    {
      id: 'ikev2-hybrid',
      title: '2. Hybrid IKEv2 with ML-KEM + Additional KE',
      description:
        'Run a hybrid IKEv2 handshake per draft-ietf-ipsecme-ikev2-mlkem Appendix A. Classical ECP-256 runs in IKE_SA_INIT; ML-KEM-768 follows as Additional Key Exchange 1 in the encrypted IKE_INTERMEDIATE exchange (RFC 9370).',
      badge: 'Hybrid',
      badgeColor: 'bg-warning/20 text-warning border-warning/50',
      observe:
        'The handshake grows to approximately 3,784 B and adds a third round trip for IKE_INTERMEDIATE. IKE_SA_INIT stays small; the ML-KEM encapsulation key (1,184 B) and ciphertext (1,088 B) travel in IKE_INTERMEDIATE, which RFC 7383 can fragment. Switch the ML-KEM size to 1024 and watch the same messages fragment instead of being dropped.',
      config: { step: 0, ikev2Mode: 'hybrid' },
    },
    {
      id: 'ikev2-pure-pqc',
      title: '3. Pure ML-KEM IKEv2 and the First-Message Limit',
      description:
        'Run IKEv2 with ML-KEM alone in IKE_SA_INIT, with no classical Diffie-Hellman (draft-ietf-ipsecme-ikev2-mlkem, Key Exchange Methods 35/36/37). Then switch the ML-KEM size to 1024 and lower the MTU slider.',
      badge: 'Pure PQC',
      badgeColor: 'bg-success/20 text-success border-success/50',
      observe:
        'There are only two round trips, but the ML-KEM encapsulation key now travels in the first, unencrypted message, which RFC 7383 cannot fragment. The KE payload is 1,192 B with ML-KEM-768 and 1,576 B with ML-KEM-1024. When the MTU is smaller than IKE_SA_INIT the diagram marks it "Over MTU" instead of fragmenting it. The draft says ML-KEM-512 MAY be used here, and that ML-KEM-768 and ML-KEM-1024 SHOULD NOT be used over UDP when the path MTU is unknown.',
      config: { step: 0, ikev2Mode: 'pure-pqc' },
    },
    {
      id: 'ikev2-mldsa-cert',
      title: '4. ML-DSA Certificate Authentication in IKE_AUTH',
      description:
        'Under Authentication choose Certificate (pubkey), keep ML-DSA on both peers, click Generate Certs, then Run IKEv2 exchange. The key exchange is hybrid; this exercise is about who signs.',
      badge: 'Auth',
      badgeColor: 'bg-warning/20 text-warning border-warning/50',
      observe:
        'Both certificates are made on the soft token, and each peer signs IKE_AUTH with ML-DSA through PKCS#11 (C_Sign). An ML-DSA-65 certificate carries a 1,952 B public key and a 3,309 B signature (FIPS 204), so IKE_AUTH grows to several kilobytes and becomes the message RFC 7383 has to fragment. Switch one peer to RSA and the panel warns that authentication is no longer fully quantum-safe.',
      config: { step: 0, ikev2Mode: 'hybrid' },
    },
    {
      id: 'ikev2-proposal-mismatch',
      title: '5. A Proposal Mismatch: NO_PROPOSAL_CHOSEN',
      description:
        'Keep PSK Only authentication. Leave the initiator on ML-KEM-768, set "Responder ML-KEM requirement" to Require ML-KEM-1024, and run the exchange.',
      badge: 'Failure',
      badgeColor: 'bg-destructive/20 text-destructive border-destructive/50',
      observe:
        'The responder finds nothing it accepts in the initiator\'s proposal and answers NO_PROPOSAL_CHOSEN, so no tunnel is built. This is what a half-migrated pair of gateways looks like: both support ML-KEM, but their policies name different parameter sets. Set the requirement back to "Match the initiator" and the exchange completes.',
      config: { step: 0, ikev2Mode: 'hybrid' },
    },
    {
      id: 'ssh-classical',
      title: '6. SSH Key Exchange (curve25519-sha256)',
      description:
        'Observe the classical SSH key exchange using X25519. Step through SSH_MSG_KEXINIT negotiation, KEX_ECDH_INIT, and KEX_ECDH_REPLY messages. Note the compact 32 B public keys.',
      badge: 'SSH',
      badgeColor: 'bg-secondary/20 text-secondary border-secondary/50',
      observe:
        'X25519 produces 32 B public keys and a 32 B shared secret. The total handshake is under 1 KB. This is the most widely deployed SSH KEX but is quantum-vulnerable.',
      config: { step: 1, sshKex: 'curve25519-sha256' },
    },
    {
      id: 'ssh-mlkem',
      title: '7. SSH with ML-KEM-768 Hybrid (OpenSSH 9.9+ / Default 10.0)',
      description:
        'Switch to mlkem768x25519-sha256, the ML-KEM-768 + X25519 hybrid KEX added in OpenSSH 9.9 (and made the default in OpenSSH 10.0). Compare the message sizes with the classical X25519 exchange.',
      badge: 'PQC',
      badgeColor: 'bg-success/20 text-success border-success/50',
      observe:
        'The public key grows from 32 B to 1,216 B (1,184 + 32 = 1,216: ML-KEM-768 public key followed by X25519 public key). The total handshake is approximately 3,296 B — a 3.3x increase. The combined key material is 64 B (the 32 B ML-KEM secret followed by the 32 B X25519 secret) before being hashed into the final session key.',
      config: { step: 1, sshKex: 'mlkem768x25519-sha256' },
    },
    {
      id: 'ssh-host-key',
      title: '8. Compare host key sizes in SSH key exchange',
      description:
        "Select ssh-ed25519, then switch to ssh-mldsa44-ed25519 and ssh-mldsa-87 in the simulator. Inspect the server's key exchange reply message and the public key user authentication step, noting the public key and signature byte counts for each key type.",
      badge: 'Auth',
      badgeColor: 'bg-warning/20 text-warning border-warning/50',
      observe:
        'Moving from Ed25519 (32-byte key, 64-byte signature) to ssh-mldsa44-ed25519 (1344-byte key, 2484-byte signature) or ssh-mldsa-87 (2592-byte key, 4627-byte signature) enlarges the server reply containing K_S and the exchange-hash signature, and enlarges public key authentication messages.',
      config: { step: 1, sshKex: 'mlkem768x25519-sha256' },
    },
    {
      id: 'protocol-compare',
      title: '9. Cross-Protocol Size Comparison',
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
          Work through these scenarios to compare VPN and SSH protocol behavior with classical,
          hybrid, and post-quantum key exchange. Each exercise pre-configures the Simulator &mdash;
          click &quot;Load &amp; Run&quot; to begin.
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
                Take the PQC quiz to test what you&apos;ve learned about VPN and SSH protocols.
              </p>
            </div>
          </div>
          <RoleButton
            emphasis="secondary"
            onClick={() => navigate('/learn/quiz?category=vpn-ssh-pqc')}
            className="flex items-center gap-2 px-4 py-2 max-md:min-h-touch"
          >
            Take Quiz <ArrowRight size={14} />
          </RoleButton>
        </div>
      </div>
    </div>
  )
}
