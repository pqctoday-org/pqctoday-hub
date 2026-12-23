// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { BookOpen, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router'
import { RoleButton } from '@/components/grammar'
import { ExerciseStepButton } from '@/components/PKILearning/common/ExerciseStepButton'

export interface WorkshopConfig {
  step: number
}

interface OSPQCExercisesProps {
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
}

export const OSPQCExercises: React.FC<OSPQCExercisesProps> = ({
  onNavigateToWorkshop,
  onSetWorkshopConfig,
}) => {
  const navigate = useNavigate()

  const scenarios: Scenario[] = [
    {
      id: 'os-crypto-audit',
      title: '1. OS Crypto Audit',
      description:
        'Review eight sample cryptographic components. Change the host TLS configuration and compare its effect on the OpenSSL and bundled Go clients. Use the observed group to decide which application needs its own change.',
      badge: 'Inventory',
      badgeColor: 'bg-primary/20 text-primary border-primary/50',
      observe:
        'The host OpenSSL client follows its system defaults. The bundled Go client keeps its own classical group until you change its configuration. Both clients verify the same RSA certificate.',
      config: { step: 0 },
    },
    {
      id: 'system-tls-policy',
      title: '2. System TLS Policy Migration',
      description:
        'Configure system-wide PQC TLS policy for RHEL, Ubuntu, and Windows Server. Compare the classical cipher priority list with the PQC-enabled configuration. Toggle between before/after views to see the exact configuration changes needed for each OS. Observe how X25519MLKEM768 is added as the preferred TLS 1.3 KEM group.',
      badge: 'TLS',
      badgeColor: 'bg-secondary/20 text-secondary border-secondary/50',
      observe:
        'Windows Server 2025 has begun shipping X25519MLKEM768 support through its 2025-2026 servicing updates (verify the exact build/KB and whether it is on by default in your image).',
      config: { step: 1 },
    },
    {
      id: 'ssh-migration',
      title: '3. SSH Host Key Migration',
      description:
        'Walk through the 4-step SSH host key migration wizard: generate a post-quantum host key, update sshd_config to advertise both classical and PQC keys, update client known_hosts, and verify client compatibility. Check the client compatibility matrix to see which SSH clients support post-quantum host keys or key exchange.',
      badge: 'SSH',
      badgeColor: 'bg-warning/20 text-warning border-warning/50',
      observe:
        'ML-DSA-65 host keys are 1,952 B public / 3,309 B signature — vs Ed25519 at 32 B / 64 B. The ML-DSA SSH host key types named in this lesson come from Internet-Drafts, which are not standards, so this lesson keeps Ed25519 host keys as a fallback. For session encryption a hybrid key exchange has been available longer: sntrup761x25519-sha512 initially, by default since OpenSSH 9.0 (April 2022), and then the ML-KEM-based mlkem768x25519-sha256, added in OpenSSH 9.9 and made the new default in OpenSSH 10.0 (April 2025).',
      config: { step: 2 },
    },
    {
      id: 'package-signing',
      title: '4. Package Signing Migration',
      description:
        'Compare classical GPG (RSA-4096) signing with post-quantum paths: a hybrid ML-DSA-87 + Ed448 signature for RPM, and a lab-only ML-DSA-65 detached signature for DEB. Step through the signing and verification commands. Examine the repository trust chain from root signing key down to individual package verification.',
      badge: 'Packages',
      badgeColor: 'bg-destructive/20 text-destructive border-destructive/50',
      observe:
        'GPG RSA-4096 signatures are 512 B; ML-DSA-65 signatures are 3,309 B — about 6.5 times larger. Package signing involves several parts that have to be upgraded together (signing server, repo metadata format, package manager client, end-user systems). This module expects package signing to trail system TLS migration for that reason; this is an illustration, not a sourced timeline.',
      config: { step: 3 },
    },
    {
      id: 'fips-compatibility',
      title: '5. FIPS Compatibility Check',
      description:
        'Analyze FIPS 140-3 module status and PQC algorithm inclusion across all 4 major OS platforms. Identify which platforms have ML-KEM and ML-DSA in their FIPS-validated modules. Design a hybrid FIPS + PQC strategy for regulated environments that need both compliance and quantum resistance.',
      badge: 'FIPS',
      badgeColor: 'bg-success/20 text-success border-success/50',
      observe:
        'Shipping ML-KEM in an operating system is a separate step from having it on a FIPS 140-3 certificate, so check each platform against the CMVP listings. The recommended approach: keep FIPS for regulated workloads, use dual-provider config for new PQC services, then consolidate when RHEL 10/Ubuntu 26.04 FIPS PQC modules are certified.',
      config: { step: 4 },
    },
  ]

  const handleLoadAndRun = (scenario: Scenario) => {
    onSetWorkshopConfig?.(scenario.config)
    onNavigateToWorkshop()
  }

  return (
    <div className="space-y-6 w-full">
      <div className="glass-panel p-6">
        <h2 className="type-section-title mb-2">Guided Exercises</h2>
        <p className="text-muted-foreground text-sm">
          Work through these scenarios to master OS-level PQC migration — from crypto component
          inventory to FIPS compatibility analysis. Each exercise opens the matching Workshop step
          &mdash; click &quot;Load &amp; Run&quot; to begin.
        </p>
      </div>

      <div className="space-y-4">
        {scenarios.map((scenario) => (
          <div key={scenario.id} className="glass-panel p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <h3 className="type-block-title">{scenario.title}</h3>
                  <span
                    className={`type-small px-2 py-0.5 rounded border font-bold ${scenario.badgeColor}`}
                  >
                    {scenario.badge}
                  </span>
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
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BookOpen size={24} className="text-primary" />
            <div>
              <h3 className="type-block-title">Test Your Knowledge</h3>
              <p className="text-sm text-muted-foreground">
                Take the PQC quiz to test what you&apos;ve learned about OS-level PQC migration.
              </p>
            </div>
          </div>
          <RoleButton
            emphasis="secondary"
            onClick={() => navigate('/learn/quiz?category=os-pqc')}
            className="flex items-center gap-2 px-4 py-2 shrink-0 max-md:min-h-touch"
          >
            Take Quiz <ArrowRight size={14} />
          </RoleButton>
        </div>
      </div>
    </div>
  )
}
