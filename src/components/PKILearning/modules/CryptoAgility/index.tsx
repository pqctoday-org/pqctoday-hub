// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Layers, FileSearch, Route, ClipboardList } from 'lucide-react'
import { CryptoAgilityIntroduction } from './components/CryptoAgilityIntroduction'
import { CryptoAgilityExercises } from './components/CryptoAgilityExercises'
import { AbstractionLayerDemo } from './workshop/AbstractionLayerDemo'
import { CBOMScanner } from './workshop/CBOMScanner'
import { MigrationPlanningExercise } from './workshop/MigrationPlanningExercise'
import { AgilityReadinessAssessment } from './workshop/AgilityReadinessAssessment'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { AgilityPatternsVisual } from './components/AgilityPatternsVisual'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'abstraction-layer',
    title: 'Step 1: Abstraction Layer',
    description:
      'See how algorithm-agnostic APIs keep call sites unchanged when the backend changes.',
    icon: Layers,
    frame: {
      shows:
        'The same keyExchange() call site shown with RSA-2048, ML-KEM-768 and hybrid X25519MLKEM768 backend configurations, what changes in configuration, and what the layer cannot hide, such as key and ciphertext sizes.',
      limits:
        'The architecture view and code are static teaching examples. The signing rollout sample signs and verifies fresh data, and the five known-answer checks (ML-DSA-65, SLH-DSA and ECDSA P-256 signature verification, and two SHA-3 digests) compare results with published examples. Both run real cryptography in your browser, but they are not a module validation and do not test your code.',
      withYourTools:
        'Find where your own code names an algorithm, move that choice into configuration behind one interface, then test a new algorithm with your real key sizes, storage and peers.',
    },
  },
  {
    id: 'cbom-scanner',
    title: 'Step 2: CBOM Scanner',
    description: 'Read a sample enterprise inventory to find quantum-vulnerable algorithms.',
    icon: FileSearch,
    frame: {
      shows:
        'A sample cryptographic bill of materials for a fictional enterprise, mapped across eight of nine infrastructure layers, with each asset marked vulnerable, weakened or safe against quantum attack and a CycloneDX 1.7 view of the same data.',
      limits:
        'The assets are a fixed sample and nothing is scanned: no real system is read. The statuses are Hub ratings of each algorithm, not a finding about your estate.',
      withYourTools:
        'Run a CBOM generator against one of your own builds, then group what it reports by infrastructure layer and mark every quantum-vulnerable entry.',
    },
  },
  {
    id: 'migration-planning',
    title: 'Step 3: Migration Planning',
    description: 'Walk through the 7-phase PQC migration framework.',
    icon: Route,
    frame: {
      shows:
        'The seven phases of a PQC migration, each with its tasks, framework alignment and timeline, as a checklist you can walk through in order.',
      limits:
        'It is a fixed checklist: marking a phase complete only tracks your place on this page and does not check that the work was done. The phase durations are teaching estimates. NIST IR 8547 dates algorithm deprecation (after 2030) and disallowance (after 2035), CNSA 2.0 dates apply to U.S. national security systems, and none of this is a schedule for your organization.',
      withYourTools:
        'Take the phase you are in and turn its tasks into dated work items with named owners in your own tracker.',
    },
  },
  {
    id: 'agility-assessment',
    title: 'Step 4: Agility Assessment',
    description: 'Score your organization across four crypto agility dimensions.',
    icon: ClipboardList,
    frame: {
      shows:
        'A self-assessment of crypto agility across four dimensions, scored from your own Yes, Partial and No answers, with a maturity band and the weakest dimension to work on first.',
      limits:
        'The score is simple arithmetic on your answers (2, 1 or 0 points each), so it is only as accurate as those answers, and nothing is saved or sent. The maturity bands are teaching thresholds, not an audit.',
      withYourTools:
        'Answer each question with evidence from your own systems, such as a configuration file or a test run, rather than from memory, then repeat the assessment after your next change.',
    },
  },
]

export const CryptoAgilityModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    title="Crypto Agility & Architecture Patterns"
    description="Design systems that can rapidly swap cryptographic algorithms — the key to PQC migration readiness."
    learn={(api) => <CryptoAgilityIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<AgilityPatternsVisual />} />}
    exercises={(api) => (
      <CryptoAgilityExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey, config) => {
      const c = config as { backend?: string } | undefined
      switch (index) {
        case 0:
          return (
            <AbstractionLayerDemo key={`abstraction-${configKey}`} initialBackend={c?.backend} />
          )
        case 1:
          return <CBOMScanner key={`cbom-${configKey}`} />
        case 2:
          return <MigrationPlanningExercise key={`migration-${configKey}`} />
        case 3:
          return <AgilityReadinessAssessment key={`assessment-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
