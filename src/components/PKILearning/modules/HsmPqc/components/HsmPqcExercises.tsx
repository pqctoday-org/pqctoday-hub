// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import { useEmbeddedLearn } from '../../../embeddedLearnContext'
import { BookOpen, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router'
import { RoleButton } from '@/components/grammar'
import { ExerciseStepButton } from '@/components/PKILearning/common/ExerciseStepButton'

export interface WorkshopConfig {
  step: number
}

interface HsmPqcExercisesProps {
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

export const HsmPqcExercises: React.FC<HsmPqcExercisesProps> = ({
  onNavigateToWorkshop,
  onSetWorkshopConfig,
}) => {
  const navigate = useNavigate()
  const embeddedLearn = useEmbeddedLearn()

  const scenarios: Scenario[] = [
    {
      id: 'pkcs11-keygen',
      title: '1. PKCS#11 Key Generation — Generate ML-KEM-768 keypair and compare buffer sizes',
      description:
        'In the PKCS#11 Simulator workshop, step through the key generation operation. Observe C_GenerateKeyPair with CKM_ML_KEM_KEY_PAIR_GEN. Compare the 1,184 B ML-KEM-768 public key with the 256 B RSA-2048 modulus.',
      badge: 'KEM',
      badgeColor: 'bg-primary/20 text-primary border-primary/50',
      observe:
        'The raw ML-KEM-768 public key is about 4.6 times the width of the RSA-2048 modulus. Measure the serialized key before sizing the application buffer. The HSM keeps this private key sensitive and non-extractable.',
      config: { step: 0 },
    },
    {
      id: 'ml-dsa-signing',
      title: '2. ML-DSA Signing in HSM — Sign and verify with ML-DSA-65',
      description:
        'Continue through the PKCS#11 Simulator to the signing operations (Steps 5-6). Observe the message-based signing calls (C_MessageSignInit / C_SignMessage and C_MessageVerifyInit / C_VerifyMessage) using CKM_ML_DSA. Note the hedged signing output and the 3,309 B signature size. Expand the on-prem vs cloud notes to see vendor support status.',
      badge: 'Signing',
      badgeColor: 'bg-secondary/20 text-secondary border-secondary/50',
      observe:
        'ML-DSA-65 signatures are 3,309 B (vs 64 B for ECDSA P-256 — a 51x increase). Hedged signing (rnd drawn from a random source instead of all zero) is the default variant in FIPS 204 section 3.4, which says the deterministic variant "should not be used on platforms where side-channel attacks are a concern and where they cannot be otherwise mitigated". PKCS#11 v3.2 lets the caller choose (CKH_HEDGE_PREFERRED, CKH_HEDGE_REQUIRED or CKH_DETERMINISTIC_REQUIRED), so which variant a given HSM uses by default is a product property: look for it in the module documentation and Security Policy rather than assuming it.',
      config: { step: 0 },
    },
    {
      id: 'vendor-selection',
      title: '3. Vendor Selection — Given requirements, identify matching vendors',
      description:
        'Open the Vendor Comparison workshop. Filter vendors by "Available" status. For a regulated financial institution requiring FIPS 140-3 Level 3 and ML-KEM + ML-DSA support, identify which vendors meet those criteria. Expand each vendor row to check hybrid support and side-channel countermeasures.',
      badge: 'Vendor',
      badgeColor: 'bg-warning/20 text-warning border-warning/50',
      observe:
        'Thales Luna 7 and Entrust nShield 5 both offer ML-KEM and ML-DSA in firmware on FIPS 140-3 Level 3 hardware, but the module certificates differ: Luna T7 #5450 lists ML-KEM, ML-DSA and LMS among its approved algorithms, while the nShield 5s certificates #5329 and #4745 list no PQC algorithm. Crypto4A #5497 lists ML-KEM, ML-DSA, SLH-DSA and LMS. The interface also differs by version. On nShield, ML-DSA reached the PKCS#11 interface in Security World v13.9.0, ML-KEM in v13.9.3 and SLH-DSA (12 parameter sets) in v13.9.5; in v13.9.0 ML-KEM and SLH-DSA were nCore-only, so check the release notes for the version you run. SLH-DSA support does not help with CNSA 2.0 firmware signing: the NSA FAQ approves LMS and XMSS (not HSS or XMSS^MT) and says SLH-DSA "is not part of CNSA and is not approved for any use in NSS". LMS for nShield has a CAVP certificate (A7990, PQSDK); we found no Entrust page describing XMSS.',
      config: { step: 1 },
    },
    {
      id: 'on-prem-vs-cloud',
      title: '4. On-Prem vs Cloud HSM — Compare deployment for a regulated institution',
      description:
        'In the Vendor Comparison workshop, filter to show all vendors and compare on-prem vs cloud types. Examine which cloud HSMs support native PKCS#11 PQC mechanisms versus SDK-only access. Consider a scenario where the institution needs ML-KEM encapsulation for TLS key exchange.',
      badge: 'Deployment',
      badgeColor: 'bg-success/20 text-success border-success/50',
      observe:
        'Cloud HSM PQC support is uneven rather than absent, and the interface differs from the standard one. AWS CloudHSM documents ML-DSA only, through vendor-defined mechanisms (CKM_CLOUDHSM_ML_DSA_KEY_PAIR_GEN, CKM_CLOUDHSM_ML_DSA) rather than the standard CKM_ML_DSA, and no ML-KEM mechanism; Google Cloud KMS lists its PQC algorithms at the software protection level only, with none for HSM keys. Keep the AWS and CMVP claims distinct: ML-DSA works in the HSM; AWS says it is available in FIPS mode on hsm2m.medium from 1 September 2026; CMVP #4703 (Marvell LS2 HSM Family, updated 12 November 2026) still lists ML-DSA and ML-KEM as non-approved services with no PQC algorithm on the certificate; and while Marvell’s separate CMVP #5588 (LS2 HSM Family module, validated 16 November 2026) now approves ML-KEM and ML-DSA, you must verify with AWS whether your cluster’s deployed firmware build matches the exact validated firmware version on #5588 rather than assuming module-family equivalence. For ML-KEM key exchange, also check which interface exposes it in the exact firmware or release you run: nShield, for example, added ML-KEM to PKCS#11 only in Security World v13.9.3.',
      config: { step: 1 },
    },
    {
      id: 'firmware-migration',
      title:
        '5. Firmware Migration Planning — Estimate upgrade duration and review service continuity',
      description:
        'Open the Migration Planner workshop. In Assessment, select the fictional independent signing + key establishment case that explicitly requests validation records, then select Thales Luna 7 as your vendor. Walk through all 4 phases: Assessment, Firmware Planning, Key Migration, and Validation. For a fleet of 10 HSMs, inspect the illustrative one-at-a-time upgrade estimate and review the separate service-continuity assumptions.',
      badge: 'Migration',
      badgeColor: 'bg-primary/20 text-primary border-primary/50',
      observe:
        'With Thales Luna 7 selected, this sample assumes 30-60 min/HSM and one-at-a-time upgrades: 10 HSMs therefore give an illustrative 5-10 hour maintenance range, not a verified vendor timing or service-disruption result. Logical partitions alone do not establish uninterrupted service. Evaluate supported partition/failover capacity, compatibility and rollback with your own tools before relying on continuity. For this case’s explicit validation-records request, inspect the target firmware, exact module configuration, selected-algorithm records and the catalogue FIPS certificate note. Whether CMVP work is needed depends on the actual change and certificate scope; it is not an automatic requirement for every functional planning case. Under the CMVP Management Manual (version 2.8, 20 November 2026) the route is an Update (UPDT) only if each category of security change (approved algorithms, SSPs, approved services, self-tests, FSM states) stays under 30%; otherwise the module goes through a Full Submission (FS). The Learn tab panel "What the lab tests" quotes the sources.',
      config: { step: 2 },
    },
    {
      id: 'fips-readiness',
      title: '6. FIPS 140-3 Readiness Check — Walk through CMVP validation checklist',
      description:
        'Open the FIPS Validation Tracker workshop. Filter by "Active" status to see which vendors have achieved PQC validation. Compare CAVP algorithm-level certifications vs FIPS 140-3 module-level certifications. Check which algorithms have the most validations across vendors.',
      badge: 'FIPS',
      badgeColor: 'bg-secondary/20 text-secondary border-secondary/50',
      observe:
        'ML-KEM and ML-DSA carry the most validations in the tracker, across both algorithm (CAVP) and module (CMVP) certificates. Six Level 3 HSM module certificates list ML-KEM and ML-DSA as approved (Thales Luna T7 #5450, Kryptus #5282, Crypto4A #5497, Sansec #5503, Beijing JN TASS Crypto Engine #5567, Marvell LS2 HSM Family module #5588), while others list none (Luna K7 #4684, nShield 5s #5329 and #4745, Marvell LS2 #4703 and #5502; Luna M7 #5300 and Fortanix DSM Appliance #5555 list only LMS). Read the approved-algorithm list and exact validated firmware version of the specific certificate rather than a vendor or hardware-family name — that is the point of the exercise. An algorithm certificate (such as Securosys Primus CAVP A6129–A6131) is a prerequisite for listing an approved algorithm on a module certificate, but it is not a module certificate.',
      config: { step: 3 },
    },
    {
      id: 'capacity-sizing',
      title:
        '7. HSM Fleet Capacity Sizing — Model PQC throughput impact across enterprise workloads',
      description:
        'Open the Capacity Calculator workshop (Step 5). Select representative enterprise workloads (such as TLS handshake offloading, PKI signing, and KMS key wrapping) and compare fleet sizing across classical and PQC algorithms on current vs. next-generation HSM hardware.',
      badge: 'Capacity',
      badgeColor: 'bg-accent/20 text-accent border-accent/50',
      observe:
        'PQC key sizes and signing/encapsulation throughput shift the bottleneck differently by workload: high-frequency signing (ML-DSA) and key-storage footprint grow sharply compared to ECDSA, while symmetric bulk operations remain unchanged. Treat the calculator outputs as planning estimates and validate throughput, latency, and key-slot limits on your target HSM firmware in a staging lab before committing hardware procurement.',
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
          Work through these scenarios to understand PKCS#11 PQC operations, HSM vendor selection,
          firmware migration planning, and FIPS validation. Each exercise opens the relevant
          Workshop step &mdash; click &quot;Load &amp; Run&quot;, then follow the scenario
          described.
        </p>
      </div>

      <div className="space-y-4">
        {scenarios.map((scenario) => (
          <div key={scenario.id} className="glass-panel p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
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

      {!embeddedLearn && (
        <div className="glass-panel p-6 border-primary/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BookOpen size={24} className="text-primary" />
              <div>
                <h3 className="type-block-title">Test Your Knowledge</h3>
                <p className="text-sm text-muted-foreground">
                  Take the PQC quiz to test what you&apos;ve learned about HSM operations and PQC
                  integration.
                </p>
              </div>
            </div>
            <RoleButton
              emphasis="secondary"
              onClick={() => navigate('/learn/quiz?category=hsm-pqc')}
              className="flex items-center gap-2 px-4 py-2 max-md:min-h-touch"
            >
              Take Quiz <ArrowRight size={14} />
            </RoleButton>
          </div>
        </div>
      )}
    </div>
  )
}
