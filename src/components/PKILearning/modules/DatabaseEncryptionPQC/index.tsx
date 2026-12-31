// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Layers, ArrowRightLeft, KeyRound, Search, ClipboardCheck } from 'lucide-react'
import { DatabaseEncryptionIntroduction } from './components/DatabaseEncryptionIntroduction'
import { DatabaseKeyCustodyMap } from './components/DatabaseEncryptionVisuals'
import { DatabaseEncryptionExercises } from './components/DatabaseEncryptionExercises'
import { EncryptionLayerMapper } from './workshop/EncryptionLayerMapper'
import { TDEMigrationPlanner } from './workshop/TDEMigrationPlanner'
import { BYOKKeyDesigner } from './workshop/BYOKKeyDesigner'
import { QueryableEncryptionLab } from './workshop/QueryableEncryptionLab'
import { DatabaseMigrationReadiness } from './workshop/DatabaseMigrationReadiness'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'encryption-layer-mapper',
    title: 'Step 1: Encryption Layer Mapper',
    description: 'Map database encryption layers and identify PQC upgrade paths for each tier.',
    icon: Layers,
    frame: {
      shows:
        'Where encryption sits in the application, field, TDE and storage layers of a database such as Oracle, SQL Server, PostgreSQL or MongoDB, what each layer protects, and which part of it needs a post-quantum replacement.',
      limits:
        "The layers and each product's support are a fixed teaching summary, and the post-quantum paths are this module's own projection, not vendor statements. It does not read your database or check your version.",
      withYourTools:
        'Look up which encryption layers your own database engine has turned on, for example the TDE status view for your product, and note which one wraps the data key with RSA or elliptic curve keys.',
    },
  },
  {
    id: 'tde-migration-planner',
    title: 'Step 2: TDE Migration Planner',
    description: 'Plan a TDE protector change and test how rewrapping affects backup recovery.',
    icon: ArrowRightLeft,
    frame: {
      shows:
        'A six-step TDE protector migration with its downtime and risk, per-database rekey commands, and a real AES-GCM and AES key wrap exercise in your browser that shows an older backup still needing the old wrapping key.',
      limits:
        "Only the backup exercise runs real cryptography, using the browser's Web Crypto API on made-up records. The plan, the commands and the notes are a teaching outline, and the module's ML-KEM master-key option is a design proposal, not something each product ships.",
      withYourTools:
        'List the public-key protectors in your own key hierarchy and keep AES-256 data encryption where it meets your policy. On a test copy, change the protector, then restore your oldest backup and a replica and record the downtime before you retire the old one.',
    },
  },
  {
    id: 'byok-key-designer',
    title: 'Step 3: BYOK Architecture Designer',
    description: 'Design BYOK/HYOK key ownership architecture with PQC external KMS.',
    icon: KeyRound,
    frame: {
      shows:
        'How provider-managed keys, BYOK and HYOK differ in who generates and holds the key, with the benefits and limits of each, plus AES-GCM and AES key wrap known-answer tests and an ML-KEM-768 round trip, run in a browser SoftHSM.',
      limits:
        'The three patterns are a simplified comparison, and the tests prove the algorithms work in this browser, not that your KMS or cloud provider supports them. Whether a provider accepts an ML-KEM key depends on its own documentation.',
      withYourTools:
        'Ask your cloud or database provider in writing which key types its BYOK or HYOK interface accepts today, and who holds the root key in your current setup.',
    },
  },
  {
    id: 'queryable-encryption-lab',
    title: 'Step 4: Queryable Encryption Lab',
    description: 'Explore queryable encryption schemes and their PQC compatibility matrix.',
    icon: Search,
    frame: {
      shows:
        'Which query types, such as equality, range, prefix, substring and aggregate, each queryable-encryption scheme supports, with the conditions behind each cell and a note on its post-quantum position.',
      limits:
        "The matrix is a fixed table with conditions noted per cell, and Unknown means not verified here rather than unsupported. The post-quantum roadmap notes are this module's projection, not vendor statements, and the table does not follow later releases.",
      withYourTools:
        'Take the three most common queries your application sends against encrypted fields and test them on the exact product version you run, with a test collection.',
    },
  },
  {
    id: 'database-readiness',
    title: 'Step 5: Migration Readiness Assessment',
    description: 'Assess your database fleet PQC readiness with guided checklist.',
    icon: ClipboardCheck,
    frame: {
      shows:
        "A sample planning checklist across inventory, technical and compliance items, with a coverage percentage of items you have reviewed and a fleet table of each database's migration complexity and post-quantum support status.",
      limits:
        'Ticking an item records your own review only. It does not test database or provider compatibility, so a full score is not migration readiness, and the complexity labels and planning prompts are illustrative, not deadlines or a priority order.',
      withYourTools:
        'For each database in your fleet, list the supported versions, the key manager it uses and one representative workload test, and mark the checklist items only when you hold that evidence.',
    },
  },
]

export const DatabaseEncryptionPQCModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    description="Migrate database encryption to quantum-safe algorithms: TDE re-keying, BYOK/HYOK key ownership, queryable encryption compatibility, and fleet readiness assessment."
    learn={(api) => <DatabaseEncryptionIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<DatabaseKeyCustodyMap />} />}
    exercises={(api) => (
      <DatabaseEncryptionExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <EncryptionLayerMapper key={`layer-${configKey}`} />
        case 1:
          return <TDEMigrationPlanner key={`tde-${configKey}`} />
        case 2:
          return <BYOKKeyDesigner key={`byok-${configKey}`} />
        case 3:
          return <QueryableEncryptionLab key={`qe-${configKey}`} />
        case 4:
          return <DatabaseMigrationReadiness key={`readiness-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
