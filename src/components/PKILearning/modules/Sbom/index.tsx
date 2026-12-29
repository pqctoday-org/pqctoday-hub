// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { FileJson, Hammer } from 'lucide-react'
import { SbomIntroduction } from './components/SbomIntroduction'
import { SbomExercises } from './components/SbomExercises'
import { SbomFormatExplorer } from './workshop/SbomFormatExplorer'
import { SbomGenerationPicker } from './workshop/SbomGenerationPicker'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'sbom-format-explorer',
    title: 'Step 1: SBOM Format Explorer',
    description: 'SPDX vs CycloneDX for a generic component, mapped onto the NTIA elements.',
    icon: FileJson,
    frame: {
      shows:
        'The same sample package written as a CycloneDX component entry and as an SPDX package entry, with the 2026 additions tagged and the document-level elements named.',
      limits:
        'These are illustrative excerpts of one sample component, and the schemas let generators omit values when source data is missing, so this is not a CISA conformance check. Neither base component entry describes cryptographic properties; CycloneDX’s CBOM model covers algorithms and key lengths, which is why a crypto inventory uses that model.',
      withYourTools:
        'Generate an SBOM for one of your own builds with your build tool’s SBOM command, then check that its supplier, version, hash and license fields are filled in for your components.',
    },
  },
  {
    id: 'sbom-generation-picker',
    title: 'Step 2: Generation Tool Picker',
    description: 'Match a build artifact type to a generator and format.',
    icon: Hammer,
    frame: {
      shows:
        'For each build artifact type (container image, npm, Python, Maven), the generators that handle it and the output format the scenario recommends.',
      limits:
        'This is a starting point for choosing tools, not a compliance score or a claim that a named generator emits every required field, and generator output changes with version, ecosystem, lock file and configuration. The tool references were last checked on 18 November 2026, so confirm the linked documentation and your installed version before you rely on them.',
      withYourTools:
        'Run the generator you picked on one of your own builds, then inspect the output for supplier, version, hash, license and dependency fields, and record any field that is missing.',
    },
  },
]

export const SbomModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    title="Software Bill of Materials (SBOM)"
    description="Inventory software components within a stated scope, with versions, supplier or producer details, and dependency relationships."
    learn={(api) => <SbomIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    exercises={(api) => <SbomExercises onNavigateToWorkshop={api.goToWorkshop} />}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <SbomFormatExplorer key={`format-${configKey}`} />
        case 1:
          return <SbomGenerationPicker key={`generate-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
