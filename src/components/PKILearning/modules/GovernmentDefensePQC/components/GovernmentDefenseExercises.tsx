// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { Expander } from '@/components/grammar'
import { ExerciseStepButton } from '@/components/PKILearning/common/ExerciseStepButton'

interface GovernmentDefenseExercisesProps {
  onNavigateToWorkshop: (step?: number) => void
}

interface Scenario {
  id: string
  title: string
  step: number
  stepLabel: string
  prompt: string
  selfCheck: string
}

const SCENARIOS: Scenario[] = [
  {
    id: 'cnsa-budget-asymmetry',
    title: '1. Separate public-key replacements from retained symmetric primitives',
    step: 0,
    stepLabel: 'Open Step 1',
    prompt:
      'In the CNSA 1.0 → 2.0 Comparator, step through all five cryptographic purposes—Software & firmware signing, Key establishment, Digital signatures (general use), Symmetric encryption, and Hashing. Use the replaced-versus-retained counts and each rationale note to decide which parts of a National Security System estate require algorithm replacement and which symmetric components can remain unchanged.',
    selfCheck:
      'Every public-key purpose changes (moving to LMS/XMSS or ML-DSA-87 for software/firmware signing, ML-KEM-1024 for key establishment, and ML-DSA-87 for general signatures), while AES-256 and SHA-384 (expanded to allow SHA-512) are retained. This table compares authored option text from the 2022 advisory and October 2026 FAQ v2.2; it does not verify eligibility for a deployed system—confirm actual library support with openssl list -kem-algorithms and openssl list -signature-algorithms.',
  },
  {
    id: 'system-classification-deadlines',
    title: '2. Classify a system to identify its binding instruments and dates',
    step: 1,
    stepLabel: 'Open Step 2',
    prompt:
      'In the Federal Mandate Explorer, switch between National Security System, Federal civilian system, and Nonfederal system handling CUI. Compare which instruments bind each class and which dated milestones apply so you do not misapply CNSA 2.0 dates to civilian systems or treat a directed FAR rulemaking as an already-final contract clause.',
    selfCheck:
      'National Security Systems follow CNSSP 15 and the CNSA 2.0 FAQ v2.2 milestones (1 January 2027 new acquisitions, 31 December 2030 phase-out of non-supporting equipment, 31 December 2031 mandated use, 2035 NSM-10 goal). Federal civilian high value assets and high impact systems follow QCCPA, OMB M-23-02/M-26-15, and EO 14412 (31 December 2030 key establishment, 31 December 2031 digital signatures, 2035 planning target for the remaining systems). Nonfederal CUI systems face NIST SP 800-171 Rev. 3 (with CMMC still assessing Rev. 2 until DoD rulemaking) and an EO 14412-directed proposed FAR rule—not yet a final rule.',
  },
  {
    id: 'firmware-signing-selection',
    title: '3. Weigh stateful hash-based signing against ML-DSA-87 for firmware',
    step: 0,
    stepLabel: 'Open Step 1',
    prompt:
      'Select Software & firmware signing and then Digital signatures (general use) in the CNSA 1.0 → 2.0 Comparator. Read both rationale notes to decide when LMS or XMSS (NIST SP 800-208) is the preferred choice for firmware signing versus when ML-DSA-87 (FIPS 204) is needed for high-volume or distributed signing workflows.',
    selfCheck:
      'CNSA 2.0 approves single-tree LMS and XMSS (recommending LMS with SHA-256/192 and excluding multi-tree HSS and XMSS^MT) and prefers them now where validated implementations exist. Validated ML-DSA-87 is also approved for software/firmware signing and is the required choice for general signatures—and a better fit when signing volume exceeds a single stateful tree or signing is distributed across multiple signers. Note that ML-DSA-44 and ML-DSA-65 are FIPS-approved but not CNSA 2.0-approved. Stateful means each one-time key may be used only once. Signers that are themselves NSS must sign in CMVP-validated hardware under SP 800-208 (or as other NSA guidance allows), with no waivers, and key backups must not allow state to be reused; a product that only verifies signatures needs algorithm (CAVP) testing.',
  },
  {
    id: 'fpki-draft-vs-bindable',
    title: '4. Separate published requirements from draft profiles in procurement',
    step: 2,
    stepLabel: 'Open Step 3',
    prompt:
      'In the Federal PKI Profile Pair, compare the published classical Common Policy X.509 profile (RSA, ECDSA, SHA) against the 21 April 2026 draft PQC profile (ML-DSA, ML-KEM for CITE testing). Decide what language belongs in a binding supplier contract today versus what belongs in a test or roadmap clause.',
    selfCheck:
      'Published does not mean bindable: the PQC profile is a draft created for CITE testing and signals direction without yet being a final requirement to enforce in procurement. Use the published profile for current compliance clauses, track the draft for lab interoperability pilots, and inspect your own PKI certificates with openssl x509 -in cert.pem -noout -text to confirm deployed key types and signature algorithms.',
  },
]

export const GovernmentDefenseExercises: FC<GovernmentDefenseExercisesProps> = ({
  onNavigateToWorkshop,
}) => (
  <div className="space-y-6 w-full">
    <section className="glass-panel p-6 space-y-2">
      <h2 className="type-section-title">Guided Exercises</h2>
      <p className="text-sm text-muted-foreground">
        Practice scoping CNSA 2.0 migrations, separating federal mandate tracks, and evaluating
        draft Federal PKI profiles. These exercises build decision judgment using sample tables and
        do not verify compliance or readiness for a production system.
      </p>
    </section>

    <div className="space-y-4">
      {SCENARIOS.map((scenario) => (
        <article key={scenario.id} className="glass-panel p-5 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1 space-y-2">
              <h3 className="type-block-title">{scenario.title}</h3>
              <p className="text-sm text-foreground/80">{scenario.prompt}</p>
            </div>
            <ExerciseStepButton
              stepIndex={scenario.step}
              onClick={() => onNavigateToWorkshop(scenario.step)}
            />
          </div>
          <Expander compact title="What to observe & self-check">
            <p className="text-sm text-muted-foreground leading-relaxed">{scenario.selfCheck}</p>
          </Expander>
        </article>
      ))}
    </div>
  </div>
)
