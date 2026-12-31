// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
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
import { ChainAddressExposureTreeVisual } from './components/DigitalAssetsVisuals'
import { BitcoinFlow } from './flows/BitcoinFlow'
import { EthereumFlow } from './flows/EthereumFlow'
import { SolanaFlow } from './flows/SolanaFlow'
import { HDWalletFlow } from './flows/HDWalletFlow'
import { PQCMigrationFlow } from './flows/PQCMigrationFlow'
import { CustodyArchitectureFlow } from './flows/CustodyArchitectureFlow'
import {
  ModuleShell,
  type WorkshopFrame,
  type WorkshopPart,
} from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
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

/** R-Frame text per chain step: what each step establishes, what it does not, and a real action to repeat. */
const DIGITAL_ASSETS_FRAMES: Readonly<Record<string, WorkshopFrame>> = {
  bitcoin: {
    shows:
      'A secp256k1 key pair generated and used inside a SoftHSMv3 token running in your browser, the P2PKH address built from its public key, and an ECDSA signature over a double-SHA-256 digest that verifies and then fails once an output is changed.',
    limits:
      'The cryptography is real, but the transaction is a simplified JSON teaching object with a placeholder txid, not Bitcoin binary serialization, so the signature would never be accepted by the network. It checks no UTXO, fee rate or script.',
    withYourTools:
      'Generate a secp256k1 key with openssl ecparam -name secp256k1 -genkey -noout -out key.pem, print its compressed public key with openssl ec -in key.pem -conv_form compressed -text -noout, and compare the 33-byte compressed form with what your wallet shows.',
  },
  ethereum: {
    shows:
      'A secp256k1 key made with the OpenSSL WASM engine, the Keccak-256 address with its EIP-55 checksum, and an ECDSA signature over the Keccak-256 digest of a sample payload that is then verified with OpenSSL.',
    limits:
      'The signed bytes are a UTF-8 JSON object, not an RLP or EIP-1559 transaction, and the optional HSM session on the page is not used by these steps. A passing check says nothing about nonce, gas or chain acceptance.',
    withYourTools:
      'Take an address from your own wallet, recompute it from the public key with a Keccak-256 tool, and confirm the mixed-case EIP-55 checksum matches.',
  },
  solana: {
    shows:
      'An Ed25519 key pair, the Base58 address that is simply its 32-byte public key, and an EdDSA signature over a sample message that verifies and is then rejected when the signature or the message is altered.',
    limits:
      'Keys come from SoftHSMv3, OpenSSL or a JavaScript library as available, not from a BIP-39 and SLIP-0010 wallet flow, and the message is a simplified JSON form rather than the compact binary wire format. The rejection check covers this one sample only.',
    withYourTools:
      'Create a keypair with solana-keygen new --outfile test.json, print its address with solana-keygen pubkey test.json, and confirm it is the Base58 form of the 32-byte public key.',
  },
  'hd-wallet': {
    shows:
      'How one random 256-bit entropy value becomes a 24-word BIP-39 mnemonic, a PBKDF2 seed, and Bitcoin, Ethereum and Solana addresses on their own derivation paths, including why hardened derivation matters.',
    limits:
      'Entropy comes from OpenSSL or SoftHSM3. With SoftHSM3 on, the addresses are compared with a software calculation for this one sample seed, a functional comparison rather than a wallet test; the separate BIP-32 vector check covers only the first child of test vector 1. Never reuse a mnemonic made here.',
    withYourTools:
      'Load the published BIP-32 test vector 1 seed into your wallet library, derive the first child, and compare the extended public key with the vector.',
  },
  'pqc-migration': {
    shows:
      'How a quantum computer running Shor threatens each chain, what the Bitcoin, Ethereum and Solana proposals for post-quantum signatures are, and the size cost of ML-DSA-65 next to ECDSA in a live run.',
    limits:
      'Parts 1 to 4 are reading material with approximate dated figures and post-quantum proposals that are still being discussed, not adopted rules, next to account-abstraction standards that are already live. Only Part 5 runs cryptography, and its sizes are not a Bitcoin, Ethereum or Solana wire format.',
    withYourTools:
      'Run openssl list -signature-algorithms and check whether ML-DSA-44, ML-DSA-65 and ML-DSA-87 appear, then list which of your addresses have already revealed a public key on chain.',
  },
  'custody-architecture': {
    shows:
      'A layered reference architecture for a corporate custody platform, from client interfaces to network broadcast, with the crypto primitives in each component, its quantum threat level and a seven-step transaction walk-through.',
    limits:
      'It is a vendor-neutral model with fixed ratings written by the lesson authors, not an assessment of any real platform. Nothing here connects to, scans or tests a custody system.',
    withYourTools:
      'Draw your own custody stack against these layers and, for each component, record the signature or key-exchange algorithm it uses and who operates it.',
  },
}

/** One part per workshop step, one step per chain, in the manifest's order. */
const CHAIN_PARTS: WorkshopPart[] = workshopPartsFromManifest(
  manifest,
  Object.fromEntries(Object.entries(CHAIN_DETAILS).map(([id, d]) => [id, d.icon])),
  Bitcoin,
  DIGITAL_ASSETS_FRAMES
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
      questions={SECTION_QUESTIONS}
      title="Blockchain Cryptography"
      description="Master the cryptographic primitives of major blockchains and understand quantum threats."
      visual={(api) => (
        <ModuleVisualTab
          moduleId={manifest.id}
          diagram={<ChainAddressExposureTreeVisual />}
          onOpenWorkshop={() => api.goToWorkshop()}
        />
      )}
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
