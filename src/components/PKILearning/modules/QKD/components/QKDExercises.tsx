// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { Link } from 'react-router'
import {
  ShieldAlert,
  Shield,
  Key,
  Globe,
  GraduationCap,
  ArrowRight,
  Network,
  Server,
} from 'lucide-react'
import { ExerciseStepButton } from '@/components/PKILearning/common/ExerciseStepButton'

export interface WorkshopConfig {
  part: number
  eveEnabled?: boolean
  numQubits?: number
  protocol?: 'tls' | 'ikev2' | 'macsec' | 'ssh'
}

interface QKDExercisesProps {
  onNavigateToWorkshop: () => void
  onSetWorkshopConfig?: (config: WorkshopConfig) => void
}

interface Scenario {
  id: string
  title: string
  description: string
  badge: string
  badgeColor: string
  observe: string
  config: WorkshopConfig
  icon: React.ElementType
}

const scenarios: Scenario[] = [
  {
    id: 'detect-eve',
    title: '1. Detect the Eavesdropper',
    description:
      'Run BB84 with Eve enabled and 32 qubits. Watch how eavesdropping introduces errors that can push the QBER above the 11% security threshold.',
    badge: 'Security',
    badgeColor: 'bg-destructive/20 text-destructive border-destructive/50',
    observe:
      'When Eve intercepts every qubit, the expected QBER is 25% (a wrong basis half the time, then a wrong bit half of those: 1/2 × 1/2 = 25%). The simulator compares only a quarter of the sifted bits, often about 4 here, so a single run can show 0% and miss Eve. Run it several times, and compare with the 0% QBER of the simulated clean channel.',
    config: { part: 0, eveEnabled: true, numQubits: 32 },
    icon: ShieldAlert,
  },
  {
    id: 'secure-exchange',
    title: '2. Compare Paired Samples',
    description:
      'Run BB84 without an eavesdropper using 16 qubits, then open the separate post-processing sample to compare both retained inputs.',
    badge: 'Protocol',
    badgeColor: 'bg-primary/20 text-primary border-primary/50',
    observe:
      'A low sampled QBER does not confirm absence of an eavesdropper. Post-processing generates its own 64-qubit batch or loads a worked pair; it rejects retained mismatches and shows bounded Toeplitz mechanics under declared fictional entropy/reserve assumptions. Local matching and this toy output do not establish a usable QKD secret.',
    config: { part: 0, eveEnabled: false, numQubits: 16 },
    icon: Shield,
  },
  {
    id: 'hybrid-derivation',
    title: '3. Inspect the Separate HKDF Example',
    description:
      'In post-processing, compare a matched pair and compute its bounded output, then run the separate SHA-256/HKDF illustration on the retained sample digest plus random placeholder bytes.',
    badge: 'Hybrid',
    badgeColor: 'bg-warning/20 text-warning border-warning/50',
    observe:
      'The HKDF input contains 32 digest bytes and 32 random placeholder bytes; no ML-KEM operation runs. This fixed-length illustration is separate from the bounded Toeplitz output and does not establish a secure hybrid key or create input entropy.',
    config: { part: 1 },
    icon: Key,
  },
  {
    id: 'evaluate-deployments',
    title: '4. Evaluate QKD Deployments',
    description:
      'Explore the global deployment database. Filter by technology to see which deployments rely on trusted nodes and consider the security implications.',
    badge: 'Strategy',
    badgeColor: 'bg-accent/20 text-accent border-accent/50',
    observe:
      'Almost all fiber deployments over 100 km require trusted nodes. Among satellites, only entanglement-based QKD avoids this: a satellite that relays keys is itself a trusted node. Satellites also deliver keys only while they pass overhead.',
    config: { part: 2 },
    icon: Globe,
  },
  {
    id: 'inject-tls',
    title: '5. Inject QKD Key into TLS 1.3',
    description:
      'Use RFC 9258 to import a QKD-derived secret as a TLS 1.3 external PSK. See how the ImportedIdentity structure binds the key to a specific KDF and hash algorithm.',
    badge: 'Protocol',
    badgeColor: 'bg-primary/20 text-primary border-primary/50',
    observe:
      'The QKD secret is imported as the PSK (RFC 9258) and is the input of the Early Secret in the TLS 1.3 key schedule (RFC 9846 §7.1); both endpoints must import it.',
    config: { part: 3, protocol: 'tls' },
    icon: Network,
  },
  {
    id: 'hsm-derivation',
    title: '6. HSM Key Derivation from QKD Secret',
    description:
      'Follow the workshop’s pipeline, a classical mock of an ETSI GS QKD 014 key delivery followed by a PKCS#11 key derivation using NIST SP 800-108. Each side gets key material from its own local key manager, then derives the same 256-bit session key inside its HSM.',
    badge: 'Infrastructure',
    badgeColor: 'bg-warning/20 text-warning border-warning/50',
    observe:
      'This workshop is a classical mock: it draws one random value locally in place of the network call, so nothing here is quantum-generated. In ETSI GS QKD 014 each application (SAE) fetches the key from its own local key manager (KME) over HTTPS with mutual authentication (TLS 1.2 or higher), so the key material travels over a protected local transport, not between the two remote applications. The two remote applications exchange only the key_ID reference (how the master SAE notifies the slave SAE is outside GS QKD 014), not the secret bytes, because in a real deployment the two key managers already share those bytes from the QKD link. Both sides then derive the same session key in their HSMs.',
    config: { part: 4 },
    icon: Server,
  },
]

export const QKDExercises: React.FC<QKDExercisesProps> = ({
  onNavigateToWorkshop,
  onSetWorkshopConfig,
}) => {
  const handleLoadScenario = (scenario: Scenario) => {
    if (onSetWorkshopConfig) {
      onSetWorkshopConfig(scenario.config)
    }
    onNavigateToWorkshop()
  }

  return (
    <div className="space-y-6 w-full">
      <div className="glass-panel p-6">
        <h2 className="type-section-title mb-2">QKD Exercises</h2>
        <p className="text-muted-foreground text-sm">
          Each exercise pre-configures the workshop with specific parameters. Click the &quot;Open
          step&quot; button on a card to jump directly into the scenario.
        </p>
      </div>

      {scenarios.map((scenario) => {
        const Icon = scenario.icon
        return (
          <div key={scenario.id} className="glass-panel p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Icon size={18} className="text-primary" />
                  <h3 className="type-block-title">{scenario.title}</h3>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full border ${scenario.badgeColor}`}
                  >
                    {scenario.badge}
                  </span>
                </div>
                <p className="text-sm text-foreground/80 mb-3">{scenario.description}</p>
                <div className="bg-muted/50 rounded p-3 border border-border">
                  <div className="text-xs font-bold text-muted-foreground mb-1">
                    What to observe
                  </div>
                  <p className="text-xs text-muted-foreground">{scenario.observe}</p>
                </div>
              </div>
              <ExerciseStepButton
                stepIndex={scenario.config.part ?? 0}
                prefills={Object.keys(scenario.config).some((k) => k !== 'step' && k !== 'part')}
                onClick={() => handleLoadScenario(scenario)}
              />
            </div>
          </div>
        )
      })}

      {/* Quiz Link */}
      <div className="glass-panel p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <GraduationCap size={18} className="text-primary" />
              <h3 className="type-block-title">Test Your Knowledge</h3>
            </div>
            <p className="text-sm text-foreground/80">
              Ready to test what you&apos;ve learned about quantum key distribution? Take the PQC
              Quiz to assess your understanding.
            </p>
          </div>
          <Link
            to="/learn/quiz?category=qkd"
            className="px-4 py-2 bg-gradient-to-r from-secondary to-primary text-primary-foreground font-bold rounded text-sm hover:opacity-90 hover:-translate-y-0.5 transition-all duration-200 whitespace-nowrap flex items-center gap-1 shrink-0"
          >
            Take Quiz <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  )
}
