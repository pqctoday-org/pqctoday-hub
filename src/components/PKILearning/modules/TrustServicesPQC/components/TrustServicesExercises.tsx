// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { Expander } from '@/components/grammar'
import { ExerciseStepButton } from '@/components/PKILearning/common/ExerciseStepButton'

interface TrustServicesExercisesProps {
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
    id: 'ltv-retention-horizons',
    title: '1. Map signature degradation stages across retention horizons',
    step: 0,
    stepLabel: 'Open Step 1',
    prompt:
      'In the Signature Longevity Calculator, compare a 3-year commercial contract against a 30-year notarial deed and a 100-year land registry. Identify which long-term validation stages fall inside each window so you can decide which record classes require archive preservation rather than simple certificate-time verification.',
    selfCheck:
      'Short horizons encounter certificate expiry and revocation-data loss, while multi-decade records cross algorithm weakening and require repeated archival re-timestamping. Remember that the calculator’s algorithm and stage windows are illustrative assumptions—not a legal or policy determination for your actual archive.',
  },
  {
    id: 'archive-renewal-deadlines',
    title: '2. Compare timestamp renewal vs hash-tree renewal deadlines',
    step: 0,
    stepLabel: 'Open Step 1',
    prompt:
      'In Step 1’s "Choose an archive renewal plan" panel, test planned renewal years 2031, 2032, and 2034 first with "The archive hash must be replaced" unchecked and then checked. Use the resulting deadline shift to plan how far ahead of an algorithm retirement your archive preservation service must schedule renewal.',
    selfCheck:
      'When only the archive timestamp is expiring (2034 in the sample), renewing in 2032 is in time; when the underlying hash algorithm is also being retired (2032 in the sample), renewal must happen before 2032 (e.g., 2031) via RFC 4998 §5 hash-tree renewal over the original records and prior evidence. A timestamp collected after trust is lost cannot repair the gap—inspect real archive tokens with openssl ts -reply -in token.tsr -text.',
  },
  {
    id: 'etsi-edition-due-diligence',
    title: '3. Audit QTSP documentation for superseded ETSI editions',
    step: 1,
    stepLabel: 'Open Step 2',
    prompt:
      'In the Standards Supersession Explorer, inspect both standard pairs—ETSI TS 119 312 V1.5.1 (December 2024) versus V2.2.1 (December 2026), and withdrawn TS 102 176-1 versus TS 119 312. Use the comparison to decide what edition references you must check in a Qualified Trust Service Provider’s certificate policy or practice statement under eIDAS 2.0.',
    selfCheck:
      'ETSI TS 119 312 V1.5.1 listed classical signature algorithms only. V2.1.1 (June 2026) added ML-DSA, SLH-DSA, LMS, XMSS, and hybrid modes, and V2.2.1 is the current edition. Citing V1.5.1 or the withdrawn TS 102 176-1 leaves no post-quantum path in the referenced suite. Always verify the exact edition and algorithm clauses cited by a QTSP—and note that Implementing Regulation (EU) 2025/1929 ties qualified timestamps to ECCG Agreed Cryptographic Mechanisms.',
  },
  {
    id: 'etsi-hybrid-suite-matching',
    title: '4. Match a classical signing key to its ETSI hybrid PQC partner',
    step: 2,
    stepLabel: 'Open Step 3',
    prompt:
      'In the Hybrid Suite Picker (ETSI TS 119 312 V2.2.1 Table 3.3), filter by each use case in turn, including CAdES/XAdES/PAdES and Time-stamps, firmware signing. Match an existing classical signing key (such as ECDSA P-256 vs P-384/P-521 or Ed25519 vs Ed448) to a recommended PQC partner and review the dual-verification rule.',
    selfCheck:
      'The partner depends on the classical component and the use case. ETSI lists ML-DSA-65 with ECDSA P-256/P-384 for CAdES/XAdES/PAdES, with Ed25519 for general purpose, and with RSA-PSS for general purpose and certificates; ML-DSA-87 for the high-security rows (RSA-PSS, ECDSA P-384/P-521, Ed448); ML-DSA-44 with ECDSA P-256 or Ed25519 for constrained environments; and SLH-DSA Level 3 or 5 with ECDSA or EdDSA for time-stamps and firmware signing. Both signatures must verify. Contrast this with NSA CNSA 2.0, which does not require hybrids for NSS—which one applies depends on where you operate and whom you serve.',
  },
]

export const TrustServicesExercises: FC<TrustServicesExercisesProps> = ({
  onNavigateToWorkshop,
}) => (
  <div className="space-y-6 w-full">
    <section className="glass-panel p-6 space-y-2">
      <h2 className="type-section-title">Guided Exercises</h2>
      <p className="text-sm text-muted-foreground">
        Practice planning long-term signature preservation, auditing ETSI standard editions for
        QTSPs under eIDAS 2.0, and selecting ETSI TS 119 312 hybrid signature suites. These
        scenarios use illustrative assumptions and do not validate a live trust service or archive.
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
