// SPDX-License-Identifier: AGPL-3.0-only
import { FileKey, GitBranch, RefreshCw, Server } from 'lucide-react'
import { ModuleShell } from '@/components/PKILearning/common/ModuleShell'
import { workshopPartsFromManifest } from '@/components/PKILearning/common/workshopParts'
import manifest from './manifest'
import { MLSIntroduction } from './components/MLSIntroduction'
import { TreeKEMVisualizer } from './workshop/TreeKEMVisualizer'
import { ProviderArchitecture } from './workshop/ProviderArchitecture'
import { MLSCryptoOperations } from './workshop/MLSCryptoOperations'
import { MLSReinitializationCheck } from './workshop/MLSReinitializationCheck'

/** One part per workshop step: the step's name comes from the manifest. */
const MLS_PARTS = workshopPartsFromManifest(
  manifest,
  {
    treekem: GitBranch,
    'provider-arch': Server,
    'crypto-operations': FileKey,
    reinitialization: RefreshCw,
  },
  GitBranch
)

export function MLSGroupMessagingModule() {
  return (
    <ModuleShell
      manifest={manifest}
      learn={(api) => <MLSIntroduction onNavigateToWorkshop={() => api.goToWorkshop()} />}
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
