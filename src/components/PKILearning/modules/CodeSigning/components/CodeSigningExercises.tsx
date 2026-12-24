// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { BookOpen, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router'
import { TagChip, RoleButton } from '@/components/grammar'
import { ExerciseStepButton } from '@/components/PKILearning/common/ExerciseStepButton'

export interface WorkshopConfig {
  step: number
}

interface CodeSigningExercisesProps {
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

export const CodeSigningExercises: React.FC<CodeSigningExercisesProps> = ({
  onNavigateToWorkshop,
  onSetWorkshopConfig,
}) => {
  const navigate = useNavigate()

  const scenarios: Scenario[] = [
    {
      id: 'binary-sign-verify',
      title: '1. Generate a ML-DSA-65 keypair and sign a message',
      description:
        'Select ML-DSA-65 in the Workshop, generate a keypair, enter text to sign, and step through the signing and verification process. Compare the signature size against classical algorithms in the side-by-side panel.',
      badge: 'Signing',
      badgeColor: 'bg-primary/20 text-primary border-primary/50',
      observe:
        'The ML-DSA-65 signature is 3,309 B compared to 64 B for ECDSA P-256 — a 52x increase. However, signing and verification remain fast because lattice operations are computationally efficient.',
      config: { step: 0 },
    },
    {
      id: 'cert-chain-build',
      title: '2. Build a 3-level code signing certificate chain using PQC',
      description:
        'Click "Build Chain" in the Certificate Chain workshop to generate a Root CA (ML-DSA-87), Intermediate CA (ML-DSA-65), and Code Signing certificate (ML-DSA-44). Examine the ASN.1-style info for each certificate in the chain.',
      badge: 'Certificates',
      badgeColor: 'bg-secondary/20 text-secondary border-secondary/50',
      observe:
        'The Extended Key Usage on the end-entity certificate is Code Signing (OID 1.3.6.1.5.5.7.3.3). Each level uses a progressively smaller ML-DSA variant, balancing security requirements with key/signature size.',
      config: { step: 1 },
    },
    {
      id: 'rpm-size-compare',
      title: '3. Compare signature sizes: RSA-4096 vs ML-DSA-87 for RPM packages',
      description:
        'In the Package Signing workshop, toggle between Classical (RSA-4096), PQC (ML-DSA-87), and Hybrid (ML-DSA-87+Ed448) modes. Compare the RPM signature header sizes and observe the size of the hybrid signature that RHEL 10.1 adds alongside the RSA signature.',
      badge: 'Packages',
      badgeColor: 'bg-warning/20 text-warning border-warning/50',
      observe:
        'Hybrid mode produces a signature of ~4,741 B (4,627 B ML-DSA-87 + 114 B Ed448 = 4,741 B). Red Hat keeps the RSA signature in the package as well: systems that understand the RPM 6 header format verify both signatures, and older systems validate only the RSA signature. Signing your own packages this way is a Technology Preview in RHEL.',
      config: { step: 2 },
    },
    {
      id: 'sigstore-trace',
      title: '4. Trace a Sigstore verification from log entry to identity',
      description:
        'Step through all 7 stages of the Sigstore keyless signing flow. Pay attention to how the ephemeral key is created and destroyed, and how the transparency log provides a permanent, immutable record of the signing event.',
      badge: 'Sigstore',
      badgeColor: 'bg-success/20 text-success border-success/50',
      observe:
        'The key advantage of Sigstore is that developers have no long-term artifact-signing private keys to manage, rotate, or protect. The ephemeral keypair is ECDSA P-256 today; ML-DSA is a possible post-quantum upgrade. Sigstore’s October 2026 proposal would drop the short-lived key, the certificate and the timestamp from the default post-quantum flow; this view shows today’s flow with ML-DSA swapped in. The private key is destroyed after signing, the certificate is valid for 10 minutes, and the transparency log (Rekor) serves as the permanent verification anchor.',
      config: { step: 3 },
    },
    {
      id: 'secure-boot-chain',
      title: '5. Walk through the secure boot trust chain and compare firmware signing algorithms',
      description:
        'In the Secure Boot Chain workshop, step through all 4 stages of the boot trust chain. Toggle between LMS, XMSS, and ML-DSA to see how signature sizes and state management requirements differ. Run the firmware signing simulation and observe the state counter behavior for stateful algorithms.',
      badge: 'Firmware',
      badgeColor: 'bg-primary/20 text-primary border-primary/50',
      observe:
        "LMS signatures (1,776 B for LMS-SHA256 H20/W8 in the one-level HSS encoding) and XMSS signatures (2,820 B for XMSS-SHA2_20_256) are smaller than ML-DSA-65 (3,309 B) and CNSA 2.0's ML-DSA-87 (4,627 B), but require a monotonic state counter that must never be reset or cloned. CNSA 2.0 lists LMS and XMSS for firmware signing in national security systems and its FAQ (version 2.2) mandates CNSA 2.0 algorithms for NSS by 31 December 2031 unless otherwise noted; the FAQ also says NSA wants LMS and XMSS used whenever possible, while ML-DSA is also approved for all signing use cases, so the state management burden is the price of that preference.",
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
          Work through these scenarios to understand binary signing, certificate chains, package
          signing, keyless Sigstore verification, and secure boot firmware verification. Each
          exercise opens the relevant Workshop step with a guided scenario &mdash; click the
          &quot;Open step&quot; button on a card to begin.
        </p>
      </div>

      <div className="space-y-4">
        {scenarios.map((scenario) => (
          <div key={scenario.id} className="glass-panel p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="type-block-title">{scenario.title}</h3>
                  <TagChip className={`px-2 py-0.5 rounded border ${scenario.badgeColor}`}>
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
                Take the PQC quiz to test what you&apos;ve learned about code signing and supply
                chain security.
              </p>
            </div>
          </div>
          <RoleButton
            emphasis="secondary"
            onClick={() => navigate('/learn/quiz?category=code-signing')}
            className="flex items-center gap-2 px-4 py-2 max-md:min-h-touch"
          >
            Take Quiz <ArrowRight size={14} />
          </RoleButton>
        </div>
      </div>
    </div>
  )
}
