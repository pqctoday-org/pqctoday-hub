// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Layers, FileText, ShieldCheck, Fingerprint } from 'lucide-react'
import { CbomIntroduction } from './components/CbomIntroduction'
import { GhostCryptoDiscoveryMap } from './components/GhostCryptoDiscoveryMap'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { CbomExercises } from './components/CbomExercises'
import { DependencyReconciliation } from './workshop/DependencyReconciliation'
import { SourceCoverageMapper } from './workshop/SourceCoverageMapper'
import { FormatChooser } from './workshop/FormatChooser'
import { CbomVerify } from './workshop/CbomVerify'
import { KeyCorrelator } from './workshop/KeyCorrelator'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'source-coverage-mapper',
    title: 'Step 1: Source Coverage Mapper',
    description: 'Reuse the tools you already run; find the discovery blind spots.',
    icon: Layers,
    frame: {
      shows:
        "Which assets in a fictional sample estate each discovery-tool combination would find, which stay hidden, the coverage per layer, and the one scanner that would add the most. Below it, a signing-dependency sample compares a fictional service's baseline ECDSA declaration with a newer ML-DSA library version and downloads the reconciled CycloneDX CBOM.",
      limits:
        "The estate and each tool's reach are a fixed teaching sample, not a measurement of real products. A real scanner's coverage depends on its version, its configuration and your access. The reconciliation sample covers one fictional dependency, not a real library's declarations.",
      withYourTools:
        "List the discovery tools you already run, export each one's findings for one system, and count the assets that only one tool, or no tool, reports.",
    },
  },
  {
    id: 'format-chooser',
    title: 'Step 2: Format Chooser',
    description: 'CycloneDX vs SPDX — pick the right BOM format for a CBOM.',
    icon: FileText,
    frame: {
      shows:
        'The same sample asset written as a CycloneDX 1.7 crypto asset and as SPDX 3.0.1, side by side, and which fields have nowhere to go in SPDX.',
      limits:
        'It projects only the facts the fictional records name. It does not validate a real BOM against either schema, and it does not cover the format-neutral CBOM profiles still being written.',
      withYourTools:
        "Generate a CBOM for one of your own builds with your SBOM tool, then check it against the CycloneDX schema with the CycloneDX CLI's validate command.",
    },
  },
  {
    id: 'cbom-verify',
    title: 'Step 3: Policy-as-Code Verify',
    description:
      'Explore algorithm-name heuristics and identify the checks needed to assess an applicable policy.',
    icon: ShieldCheck,
    frame: {
      shows:
        "How simple algorithm-name rules sort the sample estate's assets into pass, fail, unknown and out-of-scope results.",
      limits:
        'These are name-pattern rules over a fictional estate, not an OPA or Rego engine and not a compliance check. An "unknown" is a discovery gap, not a pass.',
      withYourTools:
        'Write one policy rule for your own CBOM in your policy engine, and test it against a component you know should fail before you trust a pass.',
    },
  },
  {
    id: 'key-correlator',
    title: 'Step 4: Key Correlator',
    description:
      "Collapse one key's findings from several tools into one logical key by SPKI fingerprint.",
    icon: Fingerprint,
    frame: {
      shows:
        'How findings from several tools, each with its own identifier for the same key, collapse into logical keys through a content-derived SPKI fingerprint.',
      limits:
        "It covers only the sample's asymmetric keys. A fingerprint match is strong evidence, not proof; symmetric keys have no public half to fingerprint.",
      withYourTools:
        'For one key in your estate, compute the SPKI SHA-256 fingerprint (for example from a certificate with openssl x509 -in cert.pem -pubkey -noout | openssl pkey -pubin -outform DER | openssl dgst -sha256) from each place its public key is exported, and check that they match.',
    },
  },
]

export const CbomModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    title="Cryptography Bill of Materials (CBOM)"
    description="Choose a format, discover all your cryptography — including the crypto nobody tracks — and make the inventory machine-verifiable."
    learn={(api) => <CbomIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<GhostCryptoDiscoveryMap />} />}
    exercises={(api) => <CbomExercises onNavigateToWorkshop={api.goToWorkshop} />}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return (
            <div key={`coverage-${configKey}`} className="space-y-4">
              <SourceCoverageMapper />
              <DependencyReconciliation />
            </div>
          )
        case 1:
          return <FormatChooser key={`format-${configKey}`} />
        case 2:
          return <CbomVerify key={`verify-${configKey}`} />
        case 3:
          return <KeyCorrelator key={`correlator-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
