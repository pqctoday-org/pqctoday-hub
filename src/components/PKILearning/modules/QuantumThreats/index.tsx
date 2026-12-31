// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import {
  BarChart3,
  Grid3X3,
  GitCompare,
  Clock,
  PenLine,
  TrendingUp,
  ScatterChart,
} from 'lucide-react'
import { CrqcTrajectoryChart } from '@/components/Threats/CrqcTrajectoryChart'
import { QuantumThreatsIntroduction } from './components/QuantumThreatsIntroduction'
import { QuantumThreatsExercises } from './components/QuantumThreatsExercises'
import { SecurityLevelDegradation } from './workshop/SecurityLevelDegradation'
import { AlgorithmVulnerabilityMatrix } from './workshop/AlgorithmVulnerabilityMatrix'
import { KeySizeAnalyzer } from './workshop/KeySizeAnalyzer'
import { HNDLTimeline } from './workshop/HNDLTimeline'
import { HNFLTimeline } from './workshop/HNFLTimeline'
import { Rsa2048ResourceEstimates } from './workshop/Rsa2048ResourceEstimates'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { HndlVsHnflDiagram } from '../Module1-Introduction/HndlVsHnflDiagram'
import manifest from './manifest'

// Exported for the render tests that pin frame wording.
// eslint-disable-next-line react-refresh/only-export-components
export const PARTS: WorkshopPart[] = [
  {
    id: 'security-levels',
    title: 'Step 1: Security Level Degradation',
    description: 'See how quantum attacks reduce algorithm security.',
    icon: BarChart3,
    frame: {
      shows:
        'How far each algorithm’s classical security level falls under the quantum attack that targets it (Shor, Grover or collision search), and the logical-qubit estimate attached to that attack.',
      limits:
        'The bit levels and qubit counts are fixed constants in the module’s data file, not the output of an attack calculation, and every bar is drawn against the same 256-bit scale.',
      withYourTools:
        'Take the public key type from one of your own certificates with openssl x509 -in cert.pem -noout -text, find that algorithm here, and record its quantum-attack row next to its key size in your inventory.',
    },
  },
  {
    id: 'vulnerability-matrix',
    title: 'Step 2: Vulnerability Matrix',
    description: 'Full algorithm vs. quantum attack comparison.',
    icon: Grid3X3,
    frame: {
      shows:
        'Which algorithm families the matrix marks as broken by Shor’s algorithm or weakened by other quantum attacks, plus a known-answer check of three signature verification cases on the in-browser HSM engine.',
      limits:
        'The matrix is a fixed table, and the known-answer panel covers only three cases (ECDSA P-256, ML-DSA-65 and RSA-2048-PSS verification), so the other rows are not tested by it.',
      withYourTools:
        'Pick one signing operation in your environment, such as code signing or TLS server authentication, find the row it falls under, and check the recommendation against the protocol profile your systems actually use.',
    },
  },
  {
    id: 'key-size-analyzer',
    title: 'Step 3: Key Size Analyzer',
    description: 'Compare two algorithms side-by-side.',
    icon: GitCompare,
    frame: {
      shows:
        'The qubit estimate, security status and notes for two algorithms you choose, read from the same entries the level and matrix steps use.',
      limits:
        'It compares stored table entries only. No key generation, signing or handshake is timed here, so the table gives no speed comparison.',
      withYourTools:
        'Run openssl speed rsa2048 ecdsap256 on a machine you control and read the sign rates it reports, because the table you compared here carries no timing data.',
    },
  },
  {
    id: 'hndl-timeline',
    title: 'Step 4: HNDL Timeline',
    description: 'Calculate your migration deadline.',
    icon: Clock,
    frame: {
      shows:
        'The migration deadline that follows from a chosen confidentiality period and migration time, counted back from the planning year of the one arrival forecast in the data, which is the midpoint of its 2030 to 2041 range.',
      limits:
        'The deadline is plain subtraction, and the sector presets are informed planning ranges, not cited figures. The calculator models records from sessions that rely on quantum-vulnerable public-key key establishment and does not check which of your records were captured; it is not a claim that every encrypted archive is exposed or a prediction of CRQC arrival.',
      withYourTools:
        'Take your longest-lived data class, add the years your migration will take, subtract both from the year your risk review adopts, and write the result into the migration plan.',
    },
  },
  {
    id: 'hnfl-timeline',
    title: 'Step 5: HNFL Risk Calculator',
    description: 'Calculate when signing credentials must be rotated to PQC.',
    icon: PenLine,
    frame: {
      shows:
        'Whether a signing credential issued today is still valid in the chosen CRQC year, and the re-issuance deadline before it. Unlike HNDL, it needs no traffic interception, since signed artifacts such as certificate chains and firmware images are often public, so RSA and ECDSA signers must move to ML-DSA or SLH-DSA before a CRQC can recover the classical key.',
      limits:
        'The CRQC year is a scenario input, not an arrival prediction, and it starts at the planning year of this site’s CRQC planning range. The credential test only compares the expiry year, without checking timestamps, revocation or archived signatures; long-term validation of old signatures also needs trusted timestamps and archived certificate status, and the cited secp256k1 estimate gives no TLS handshake attack time or arrival date.',
      withYourTools:
        'List your signing certificates, run openssl x509 -in cert.pem -noout -enddate on each, and mark every certificate whose notAfter date falls after the CRQC year you chose.',
    },
  },
  {
    id: 'crqc-trajectory',
    title: 'Step 6: CRQC Progress Evidence',
    description:
      'Review discrete logical-qubit demonstrations and disclosed hardware roadmaps alongside published, model-specific RSA and elliptic-curve resource estimates.',
    icon: TrendingUp,
    frame: {
      shows:
        'The recorded logical-qubit demonstrations in the curated list, each with its vendor and year, beside the disclosed roadmap ranges for the same progress drivers.',
      limits:
        'The view gives no arrival date and no percentage. Logical-qubit counts from different experiments are not comparable unless code distance, error rate, operations and runtime also match.',
      withYourTools:
        'Open the paper behind one demonstration row, note its code distance and error rate, and check whether a second row matches them before you compare the two counts.',
    },
  },
  {
    id: 'rsa2048-estimates',
    title: 'Step 7: RSA-2048 Qubits vs Time',
    description:
      'Compare published physical-qubit and runtime estimates for breaking one RSA-2048 key.',
    icon: ScatterChart,
    frame: {
      shows:
        'Published estimates for factoring one RSA-2048 integer, each placed by its physical-qubit count and expected runtime and colored by hardware type, with dashed lines joining the variants of one study and a second view of how the qubit cost fell since 2010.',
      limits:
        'Every point is a paper design under its own error rate and cycle time, so points compare only when those match. No point is a forecast of when such a machine will exist, and work that counts other resources, such as photonic resource-state generators, is listed rather than plotted.',
      withYourTools:
        'Open the paper behind the point closest to your own risk assumption, note its error rate and cycle time, and record that estimate, with its assumptions, beside the RSA-2048 keys in your inventory.',
    },
  },
]

export const QuantumThreatsModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    title="Quantum Threat Mechanics"
    description="How sufficiently capable quantum computers threaten public-key cryptography, affect symmetric security margins, and shape PQC migration planning."
    learn={(api) => <QuantumThreatsIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<HndlVsHnflDiagram />} />}
    exercises={(api) => (
      <QuantumThreatsExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey, config) => {
      const c = config as
        { algorithmA?: string; algorithmB?: string; dataLifetime?: number } | undefined
      switch (index) {
        case 0:
          return (
            <SecurityLevelDegradation
              key={`security-${configKey}`}
              initialAlgorithm={c?.algorithmA}
            />
          )
        case 1:
          return <AlgorithmVulnerabilityMatrix />
        case 2:
          return (
            <KeySizeAnalyzer
              key={`keysize-${configKey}`}
              initialAlgorithmA={c?.algorithmA}
              initialAlgorithmB={c?.algorithmB}
            />
          )
        case 3:
          return <HNDLTimeline key={`hndl-${configKey}`} initialDataLifetime={c?.dataLifetime} />
        case 4:
          return <HNFLTimeline />
        case 5:
          return <CrqcTrajectoryChart embedded />
        case 6:
          return <Rsa2048ResourceEstimates />
        default:
          return null
      }
    }}
  />
)
