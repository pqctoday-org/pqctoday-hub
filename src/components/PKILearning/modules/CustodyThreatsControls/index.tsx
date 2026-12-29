// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Eye, Users, KeyRound, Layers, Bot } from 'lucide-react'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import manifest from './manifest'
import { CustodyThreatsIntroduction } from './components/CustodyThreatsIntroduction'
import {
  CustodyThreatsExercises,
  type CustodyWorkshopConfig,
} from './components/CustodyThreatsExercises'
import { BlindVsClearWorkshop } from './workshop/BlindVsClearWorkshop'
import { QuorumApprovalsWorkshop } from './workshop/QuorumApprovalsWorkshop'
import { ThresholdSigningWorkshop } from './workshop/ThresholdSigningWorkshop'
import { CombinationBuilderWorkshop } from './workshop/CombinationBuilderWorkshop'
import { AgentWalletScopeWorkshop } from './workshop/AgentWalletScopeWorkshop'

const PARTS: WorkshopPart[] = [
  {
    id: 'blind-vs-clear',
    title: 'Step 1: Blind vs Clear Signing (HSM)',
    description:
      'Sign a benign transfer and a hidden delegatecall contract upgrade with CKM_ECDSA on secp256k1, comparing blind signing, parse-only warnings, and in-boundary policy enforcement.',
    icon: Eye,
    frame: {
      shows:
        'Whether a hidden delegatecall contract upgrade slips through when a browser screen shows a benign transfer, comparing blind signing, parse-only warnings and policy enforcement before an HSM secp256k1 ECDSA signature is made.',
      limits:
        'The key, signature and verification are real PKCS#11 calls in a browser SoftHSMv3 build, which is an emulator and not a FIPS 140-3 validated module. The calldata parsing, the policy and the proxy upgrade target run as page JavaScript with no chain behind them.',
      withYourTools:
        'Check whether your signing service shows the decoded operation, contract address and call type before it signs, or only a summary the requesting app supplies.',
    },
  },
  {
    id: 'quorum-approvals',
    title: 'Step 2: Quorum Approvals (ML-DSA-65 + secp256k1)',
    description:
      'Gate classical secp256k1 transaction signing behind 2-of-3 HSM ML-DSA-65 approvals over decoded payload, nonce, and expiry — and test tamper, expiry, and replay rejection.',
    icon: Users,
    frame: {
      shows:
        'How a classical secp256k1 transaction signature is released only when two of three ML-DSA-65 approvals cover the decoded payload, a fresh nonce and an unexpired time, and how tamper, expiry and replay are refused.',
      limits:
        'The approver and signer keys and signatures are real operations in a browser SoftHSMv3 emulator, which is not a FIPS 140-3 validated module. Proposal building, the nonce list and the expiry clock are page JavaScript, and the chain signature stays classical, so this is a control demo and not a chain migration.',
      withYourTools:
        'List where your approval flow records a nonce and an expiry, then try to resubmit an approved request after it has expired, and confirm your signer refuses it.',
    },
  },
  {
    id: 'threshold-signing',
    title: 'Step 3: Threshold Signing (RFC 9591 FROST)',
    description:
      'Execute 3-round DKG and 2-of-3 secp256k1_FROST signing with independent per-party policies, an HSM ML-DSA-65 signing demonstration, and the host-RAM vs in-HSM conceptual toggle.',
    icon: KeyRound,
    frame: {
      shows:
        "A three-round Pedersen DKG (an addition: RFC 9591 does not specify key generation) and a 2-of-3 RFC 9591 FROST signing run on secp256k1, with a separate spend policy for each party and a demonstration ML-DSA-65 signature over each approving party's hiding commitment that does not gate signing.",
      limits:
        'The threshold protocol runs in page JavaScript with @noble/curves, and all three parties share one browser session instead of separate hosts. The mode that keeps a share inside the HSM is only a diagram, because PKCS#11 v3.2 has no mechanism for it, and the browser SoftHSMv3 is not FIPS 140-3 validated.',
      withYourTools:
        'Find where each key share of your MPC wallet lives, and check that every party enforces its own spend limit on its own host rather than trusting a single coordinator.',
    },
  },
  {
    id: 'combination-builder',
    title: 'Step 4: Control Combination Builder',
    description:
      'Assemble HSM, MPC, enclave, trusted display, and timelock controls across three account types to inspect mitigated incident patterns, authority assumptions, and residual risks.',
    icon: Layers,
    frame: {
      shows:
        'Which of a set of past incident patterns an HSM, MPC, enclave, trusted-display or timelock choice would stop, with the authority assumptions and the risks left over. The account type (treasury, exchange hot wallet or cold reserve) changes only the risk notes.',
      limits:
        'The incident patterns, the account types and the verdicts are a fixed rule table written for the lesson, not a measured risk score. It covers only the controls on the page and cannot judge how well any real product implements one.',
      withYourTools:
        'Write down which of these controls your custody setup actually has for one account type, and for each missing one name the incident pattern it leaves open.',
    },
  },
  {
    id: 'agent-wallet-scope',
    title: 'Step 5: Agent Wallet Scoping',
    description:
      'Set spend limits, signer-enforced allowlists, human approval thresholds, grant TTLs, and key isolation, then replay three AI agent mistake scenarios.',
    icon: Bot,
    frame: {
      shows:
        'Whether spend caps, a signer-enforced allowlist, a human approval threshold, a short credential lifetime and key isolation stop three simulated AI agent mistakes.',
      limits:
        'The three mistakes and the outcome rules are a fixed simulation evaluated in page JavaScript. No agent, wallet or signer is involved, and the figures are your own inputs, not recommended limits.',
      withYourTools:
        "Check where your agent's spend limit and address allowlist are enforced, and whether the signer itself refuses a transfer that breaks them, or only the agent's own code does.",
    },
  },
]

export const CustodyThreatsControlsModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    description="Who can make a custody system sign, and which control combinations stop unauthorized signing today — blind vs clear signing, exfiltration paths, adversary models, case studies, and hybrid MPC + HSM architectures."
    learn={(api) => (
      <CustodyThreatsIntroduction onNavigateToWorkshop={(step) => api.goToWorkshop(step)} />
    )}
    exercises={(api) => (
      <CustodyThreatsExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey, config) => {
      const preset = (config as CustodyWorkshopConfig | undefined)?.preset
      switch (index) {
        case 0:
          return <BlindVsClearWorkshop key={`w1-${configKey}`} initialPreset={preset} />
        case 1:
          return <QuorumApprovalsWorkshop key={`w2-${configKey}`} />
        case 2:
          return <ThresholdSigningWorkshop key={`w3-${configKey}`} initialPreset={preset} />
        case 3:
          return <CombinationBuilderWorkshop key={`w4-${configKey}`} initialPreset={preset} />
        case 4:
          return <AgentWalletScopeWorkshop key={`w6-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
