// SPDX-License-Identifier: AGPL-3.0-only
import React from 'react'
import {
  Bitcoin,
  Hexagon,
  Zap,
  GitBranch,
  ShieldAlert,
  Landmark,
  type LucideIcon,
} from 'lucide-react'
import { useModuleStore } from '@/store/useModuleStore'
import { BlockchainCryptoIntroduction } from './components/BlockchainCryptoIntroduction'
import { BlockchainExercises } from './components/BlockchainExercises'
import { BitcoinFlow } from './flows/BitcoinFlow'
import { EthereumFlow } from './flows/EthereumFlow'
import { SolanaFlow } from './flows/SolanaFlow'
import { HDWalletFlow } from './flows/HDWalletFlow'
import { PQCMigrationFlow } from './flows/PQCMigrationFlow'
import { CustodyArchitectureFlow } from './flows/CustodyArchitectureFlow'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { workshopPartsFromManifest } from '@/components/PKILearning/common/workshopParts'
import manifest from './manifest'

const MODULE_ID = 'digital-assets'

/** What each chain's step shows under its name (the line the chain card carried). */
const CHAIN_DETAILS: Record<string, { description: string; icon: LucideIcon }> = {
  bitcoin: { description: 'secp256k1 / ECDSA / SHA-256', icon: Bitcoin },
  ethereum: { description: 'secp256k1 / ECDSA / Keccak-256', icon: Hexagon },
  solana: { description: 'Ed25519 / EdDSA / Base58', icon: Zap },
  'hd-wallet': { description: 'BIP32 / BIP39 / BIP44', icon: GitBranch },
  'pqc-migration': { description: 'Migration proposals & initiatives', icon: ShieldAlert },
  'custody-architecture': { description: 'Wallet tiers / HSM / MPC / PQC threats', icon: Landmark },
}

/** One part per workshop step, one step per chain, in the manifest's order. */
const CHAIN_PARTS: WorkshopPart[] = workshopPartsFromManifest(
  manifest,
  Object.fromEntries(Object.entries(CHAIN_DETAILS).map(([id, d]) => [id, d.icon])),
  Bitcoin
).map((part) => ({ ...part, description: CHAIN_DETAILS[part.id]?.description ?? '' }))

export const DigitalAssetsModule: React.FC = () => {
  const markStepComplete = useModuleStore((s) => s.markStepComplete)

  // The workshop is the shell's step strip, one step per chain. `?flow=<chain>` and `?step=N` (the
  // manifest's step order) both open that chain, and the shell owns the address after that.
  const renderChain = (
    index: number,
    configKey: number,
    goToStep: (step: number) => void
  ): React.ReactNode => {
    const chain = CHAIN_PARTS[index]
    if (!chain) return null
    // Back on a chain's first step returns to the chain before it; the first chain has nowhere to
    // go back to, so it shows no Back there. Finishing a chain records it and opens the next.
    const onBack = index > 0 ? () => goToStep(index - 1) : undefined
    const onComplete = () => {
      markStepComplete(MODULE_ID, chain.id)
      if (index < CHAIN_PARTS.length - 1) goToStep(index + 1)
    }
    const flowProps = { onBack, onComplete }
    return (
      <div data-workshop-step={chain.id} key={`${chain.id}-${configKey}`}>
        {chain.id === 'bitcoin' && <BitcoinFlow {...flowProps} />}
        {chain.id === 'ethereum' && <EthereumFlow {...flowProps} />}
        {chain.id === 'solana' && <SolanaFlow {...flowProps} />}
        {chain.id === 'hd-wallet' && <HDWalletFlow {...flowProps} />}
        {chain.id === 'pqc-migration' && <PQCMigrationFlow {...flowProps} />}
        {chain.id === 'custody-architecture' && <CustodyArchitectureFlow {...flowProps} />}
      </div>
    )
  }

  return (
    <ModuleShell
      manifest={manifest}
      title="Blockchain Cryptography"
      description="Master the cryptographic primitives of major blockchains and understand quantum threats."
      learn={(api) => (
        <BlockchainCryptoIntroduction onNavigateToWorkshop={() => api.goToWorkshop()} />
      )}
      workshopParts={CHAIN_PARTS}
      renderWorkshopStep={(index, configKey, _config, goToStep) =>
        renderChain(index, configKey, goToStep)
      }
      flowOpensStep
      exercises={(api) => (
        <BlockchainExercises
          onNavigateToWorkshop={(chain) => {
            // From the Learn and Exercises buttons: open a chain's step, or send the "learn about
            // PQC" scenario back to the Learn tab.
            if (chain === 'learn-pqc') {
              api.goToTab('learn')
              return
            }
            const at = CHAIN_PARTS.findIndex((part) => part.id === chain)
            api.goToWorkshop(at >= 0 ? at : undefined)
          }}
        />
      )}
    />
  )
}
