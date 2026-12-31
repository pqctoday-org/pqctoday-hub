// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { FileJson, ListChecks, Scale } from 'lucide-react'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { AcvpLabIntroduction } from './components/AcvpLabIntroduction'
import { AcvpProtocolSequenceVisual } from './components/AcvpProtocolSequenceVisual'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { AcvpLabExercises } from './components/AcvpLabExercises'
import { ReviewStatusNotice } from './components/ReviewStatusNotice'
import { EvidenceClassifier } from './workshop/EvidenceClassifier'
import { VectorSetAnatomy } from './workshop/VectorSetAnatomy'
import { ResponseArtifactLab } from './workshop/ResponseArtifactLab'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'evidence-classifier',
    title: 'Step 1: Evidence Classifier',
    description:
      'Classify ten test-log observations into the eight evidence classes and see the highest claim each one permits.',
    icon: Scale,
    frame: {
      shows:
        "Ten written-up test-log observations, each sorted into one of the Hub's eight evidence classes (or marked not test evidence), with the highest claim that class permits.",
      limits:
        'The ten observations are authored examples, not real lab logs, and the module is not a laboratory training resource or a substitute for an accredited testing laboratory. Passing a case here says nothing about a real validation.',
      withYourTools:
        'Take the last test report your team wrote and label each sentence with the evidence class it actually supports, then cut any claim that goes beyond it.',
    },
  },
  {
    id: 'vector-set-anatomy',
    title: 'Step 2: Vector Set Anatomy',
    description:
      'Open a public NIST ACVP-Server sample vector set and predict, group by group, what standard PKCS#11 calls can answer. Step 3 then shows what the engines’ test-only inputs add.',
    icon: ListChecks,
    frame: {
      shows:
        'The structure of a public NIST ACVP-Server sample vector set (vector set, test groups, test cases), and which groups a standard PKCS#11 v3.2 interface can answer.',
      limits:
        'It parses the published sample file and builds an execution plan, but no engine runs here and nothing is tested. The sample is public, so it does not show how an ACVTS session issues vector sets or checks answers.',
      withYourTools:
        'Download the same sample prompt.json from the NIST ACVP-Server repository, open it in a JSON viewer, and count the test groups and cases for one algorithm your product claims.',
    },
  },
  {
    id: 'response-artifact-lab',
    title: 'Step 3: Response Artifact Lab',
    description:
      'Generate response.json and evidence.json on a real engine, compare with NIST’s expected results, and audit the evidence.',
    icon: FileJson,
    frame: {
      shows:
        "A full round trip on a public NIST sample: save prompt.json, run it on a real ML-KEM or ML-DSA engine in the browser, compare response.json with NIST's expectedResults.json, and audit evidence.json.",
      limits:
        'The local comparison only works because NIST published the expected answers for this sample. A match is evidence for this vector set, these parameters and this engine build, not an ACVTS verdict or a CAVP certificate. Answers that needed test-only inputs are counted and labeled apart.',
      withYourTools:
        "Run the same saved prompt.json through your own implementation's test harness, then diff its response against the published expectedResults.json and record the engine build you used.",
    },
  },
]

export const AcvpLabWorkflowModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    title="ACVP Lab Workflow: From Vector Set to Evidence"
    description="How algorithm validation testing runs end to end — and how to state a result at exactly the evidence level it reached."
    learn={(api) => <AcvpLabIntroduction onNavigateToWorkshop={() => api.goToWorkshop()} />}
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<AcvpProtocolSequenceVisual />} />}
    exercises={(api) => (
      <AcvpLabExercises onOpenWorkshopStep={(step) => api.openWorkshopStep(step)} />
    )}
    workshopParts={PARTS}
    toolsIntro="Many of these products hold NIST CAVP algorithm validation certificates for algorithms such as ML-KEM and ML-DSA; each product's entry says whether a CAVP certificate is linked. They are products that were tested, not tools for running ACVP tests."
    renderWorkshopStep={(index, configKey) => {
      const body = (() => {
        switch (index) {
          case 0:
            return <EvidenceClassifier key={`classifier-${configKey}`} />
          case 1:
            return <VectorSetAnatomy key={`anatomy-${configKey}`} />
          case 2:
            return <ResponseArtifactLab key={`artifact-${configKey}`} />
          default:
            return null
        }
      })()
      return (
        <div className="space-y-4">
          <ReviewStatusNotice includeImportDisclaimer={index === 2} />
          {body}
        </div>
      )
    }}
  />
)
