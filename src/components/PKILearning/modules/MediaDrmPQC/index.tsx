// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { KeyRound, FileSearch, Stamp } from 'lucide-react'
import { MediaDrmIntroduction } from './components/MediaDrmIntroduction'
import { MediaDrmExercises } from './components/MediaDrmExercises'
import { MediaDrmBoundaryVisual } from './components/MediaDrmVisuals'
import { KeyLadderExplorer } from './workshop/KeyLadderExplorer'
import { SpecVsQuantum } from './workshop/SpecVsQuantum'
import { ProvenanceAlgorithmCheck } from './workshop/ProvenanceAlgorithmCheck'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'key-ladder-explorer',
    frame: {
      shows:
        'Rung by rung, which primitive the AACS (26 October 2012) and CI Plus v1.3.2 (March 2015) specifications name for each step of the key ladder, and which rungs use a public-key primitive of a kind NIST IR 8547 lists.',
      limits:
        "It restates two fixed specification editions and the NIST table, with no score or estimate, and neither edition mentions quantum computing. Pairing a rung with a NIST table is this lesson's reading, and later editions or other schemes are not covered.",
      withYourTools:
        'Open the specification edition you actually license against and, for each key it derives, note the cipher or signature the text names, then mark which of those are public-key.',
    },
    title: 'Step 1: Key Ladder Explorer',
    description:
      'Walk the key ladder of AACS or CI Plus rung by rung: the primitive the specification names, where it says so, and which NIST IR 8547 table lists the public-key rungs.',
    icon: KeyRound,
  },
  {
    id: 'spec-vs-quantum',
    frame: {
      shows:
        "For each of four editions (AACS, CI Plus, MovieLabs ECP, C2PA), the public-key mechanisms the lesson draws from it, the symmetric and hash primitives, and what the edition's own text says about quantum computing.",
      limits:
        'Each answer describes one named edition of one document. It says nothing about what any vendor or standards body plans, and it does not cover other editions or later generations of the same scheme.',
      withYourTools:
        'Convert your edition of a specification to text with pdftotext and search it, for example pdftotext spec.pdf - | grep -i quantum, then record the edition and date you searched.',
    },
    title: 'Step 2: Spec vs Quantum',
    description:
      'Compare four editions: the public-key mechanisms each one specifies, and what its text says about quantum computing, which is a statement about one document and not about anyone’s plans.',
    icon: FileSearch,
  },
  {
    id: 'provenance-algorithm-check',
    frame: {
      shows:
        'Whether each candidate signature algorithm, including ML-DSA-65, is on the allowed list for new claim signatures in C2PA Technical Specification 2.5, plus the other pieces a new signature touches: COSE documents, trust list, revocation and timestamps.',
      limits:
        "Every verdict is a lookup in one specification edition's allowed list, with no rating and no timeline for any change. A listed algorithm says nothing about whether a given tool or validator in your workflow supports it.",
      withYourTools:
        'Run c2patool on a signed image or video from your own workflow and read the signing algorithm and certificate chain it reports in the manifest.',
    },
    title: 'Step 3: Provenance Algorithm Check',
    description:
      'Pick a signature algorithm and see whether C2PA 2.5 allows it for new claim signatures, together with the COSE documents and trust-chain pieces a post-quantum signature also touches.',
    icon: Stamp,
  },
]

export const MediaDrmPQCModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    visual={(api) => (
      <ModuleVisualTab
        moduleId={manifest.id}
        diagram={<MediaDrmBoundaryVisual />}
        onOpenWorkshop={() => api.goToWorkshop()}
      />
    )}
    description="The AACS key ladder, CI Plus content control, the MovieLabs ECP specification, streaming licenses and C2PA Content Credentials: what each published edition says, compared with NIST IR 8547."
    learn={(api) => <MediaDrmIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    exercises={(api) => (
      <MediaDrmExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey, config) => {
      switch (index) {
        case 0:
          return (
            <KeyLadderExplorer
              key={`ladder-${configKey}`}
              initialScheme={config?.scheme === 'CI Plus' ? 'CI Plus' : 'AACS'}
            />
          )
        case 1:
          return <SpecVsQuantum key={`spec-${configKey}`} />
        case 2:
          return <ProvenanceAlgorithmCheck key={`prov-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
