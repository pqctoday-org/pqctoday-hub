// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import { FileKey, GitBranch, RefreshCw, Server } from 'lucide-react'
import { ModuleShell, type WorkshopFrame } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import { workshopPartsFromManifest } from '@/components/PKILearning/common/workshopParts'
import manifest from './manifest'
import { MLSIntroduction } from './components/MLSIntroduction'
import { MLSExercises } from './components/MLSExercises'
import { MLSProviderBoundaryVisual } from './components/MLSVisuals'
import { TreeKEMVisualizer } from './workshop/TreeKEMVisualizer'
import { ProviderArchitecture } from './workshop/ProviderArchitecture'
import { MLSCryptoOperations } from './workshop/MLSCryptoOperations'
import { MLSReinitializationCheck } from './workshop/MLSReinitializationCheck'

/** R-Frame text per workshop step. */
const MLS_FRAMES: Readonly<Record<string, WorkshopFrame>> = {
  treekem: {
    shows:
      'A left-balanced ratchet tree of up to 8 members, and which nodes on the committer’s filtered direct path are re-keyed when a member is added or removed, or commits a fresh key.',
    limits:
      'It draws tree positions and path indices only. No keys, encryption or Commit messages are produced, Alice commits every Add and Remove, removal always drops the last member, and the member who updates is picked at random.',
    withYourTools:
      'Read the tree hash and the direct path in the group state of your own MLS library, and compare how many nodes it re-keys with the count drawn here.',
  },
  'provider-arch': {
    shows:
      'Which OpenMLS crypto trait methods the openmls_pqctoday_crypto provider sends to PKCS#11 v3.2 on softhsmv3, with the implementation status of each operation.',
    limits:
      'The table documents a Rust crate and runs nothing in your browser. Its key-protection note describes a software token, not a certified module.',
    withYourTools:
      'Open the provider interface of the MLS library you use and list which operations reach your HSM or key store and which keep key material in process memory.',
  },
  'crypto-operations': {
    shows:
      'ML-DSA-65 signing and tamper rejection for a leaf credential, an ML-KEM-768 encapsulation that gives both sides the same secret, and AES-128-GCM that rejects a receiver with a different context.',
    limits:
      'These run real cryptography on fresh demo keys, through SoftHSMv3 when its session is ready and through a JavaScript library when it is not. It is not the MLS key schedule: the epoch key is a stand-in and there is no HPKE framing.',
    withYourTools:
      'Run openssl list -kem-algorithms to see whether ML-KEM-768 is available, then compare your MLS library cipher suite list with the suites in the next step.',
  },
  reinitialization: {
    shows:
      'Whether a proposed move to a new cipher suite can proceed, by comparing the target suite with the KeyPackage each existing member has available.',
    limits:
      'The check uses fictional member metadata and a short suite list. It does not validate KeyPackage signatures, credentials or lifetimes, and it performs no reinitialization.',
    withYourTools:
      'Ask each member of a test group which cipher suites their client can publish KeyPackages for, and hold the change until every member has one for the target.',
  },
}

/** One part per workshop step: the step's name comes from the manifest. */
const MLS_PARTS = workshopPartsFromManifest(
  manifest,
  {
    treekem: GitBranch,
    'provider-arch': Server,
    'crypto-operations': FileKey,
    reinitialization: RefreshCw,
  },
  GitBranch,
  MLS_FRAMES
)

export function MLSGroupMessagingModule() {
  return (
    <ModuleShell
      manifest={manifest}
      questions={SECTION_QUESTIONS}
      visual={<ModuleVisualTab moduleId={manifest.id} diagram={<MLSProviderBoundaryVisual />} />}
      learn={(api) => <MLSIntroduction onNavigateToWorkshop={() => api.goToWorkshop()} />}
      exercises={(api) => (
        <MLSExercises onNavigateToWorkshop={(step) => api.goToWorkshop(step ?? 0)} />
      )}
      workshopParts={MLS_PARTS}
      renderWorkshopStep={(index, configKey) => {
        switch (MLS_PARTS[index]?.id) {
          case 'treekem':
            return (
              <div data-workshop-step="treekem" key={`treekem-${configKey}`}>
                <TreeKEMVisualizer />
              </div>
            )
          case 'provider-arch':
            return (
              <div data-workshop-step="provider-arch" key={`provider-arch-${configKey}`}>
                <ProviderArchitecture />
              </div>
            )
          case 'crypto-operations':
            return (
              <div data-workshop-step="crypto-operations" key={`crypto-operations-${configKey}`}>
                <MLSCryptoOperations />
              </div>
            )
          case 'reinitialization':
            return (
              <div data-workshop-step="reinitialization" key={`reinitialization-${configKey}`}>
                <MLSReinitializationCheck />
              </div>
            )
          default:
            return null
        }
      }}
    />
  )
}
