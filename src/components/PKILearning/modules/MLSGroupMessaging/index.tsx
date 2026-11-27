// SPDX-License-Identifier: AGPL-3.0-only
import { useState } from 'react'
import { ModuleShell } from '@/components/PKILearning/common/ModuleShell'
import { WorkshopStartOver } from '@/components/PKILearning/common/WorkshopStepNav'
import manifest from './manifest'
import { MLSIntroduction } from './components/MLSIntroduction'
import { TreeKEMVisualizer } from './workshop/TreeKEMVisualizer'
import { ProviderArchitecture } from './workshop/ProviderArchitecture'
import { MLSCryptoOperations } from './workshop/MLSCryptoOperations'
import { MLSReinitializationCheck } from './workshop/MLSReinitializationCheck'
import { useWorkshopStepAnchor } from '../../common/useWorkshopStepAnchor'

export function MLSGroupMessagingModule() {
  const [resetKey, setResetKey] = useState(0)
  useWorkshopStepAnchor(manifest.workshopSteps)
  return (
    <ModuleShell
      manifest={manifest}
      onReset={() => setResetKey((key) => key + 1)}
      learn={(api) => <MLSIntroduction onNavigateToWorkshop={() => api.goToWorkshop()} />}
      workshop={(api) => (
        <div className="max-w-7xl mx-auto space-y-6">
          <WorkshopStartOver onClick={api.resetWorkshop} />
          <MLSCryptoOperations />
          <MLSReinitializationCheck key={resetKey} />
          <div data-workshop-step="treekem">
            <TreeKEMVisualizer />
          </div>
          <div data-workshop-step="provider-arch">
            <ProviderArchitecture />
          </div>
        </div>
      )}
    />
  )
}
