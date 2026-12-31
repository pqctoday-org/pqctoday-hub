// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Ruler, GitCompareArrows, ListChecks } from 'lucide-react'
import { DNSSECIntroduction } from './components/DNSSECIntroduction'
import { DNSSECExercises, type SimulationConfig } from './components/DNSSECExercises'
import { DnssecSignatureSizeVisual } from './components/DNSSECVisuals'
import { SignatureSizeExplorer } from './simulate/SignatureSizeExplorer'
import { ValidationChainWalkthrough } from './simulate/ValidationChainWalkthrough'
import { DeploymentRoadmapTracker } from './simulate/DeploymentRoadmapTracker'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'signature-size-explorer',
    title: 'Step 1: Signature Size Explorer',
    description:
      'Compare RSA, ECDSA, Ed25519, ML-DSA-44, and SLH-DSA sizes against the DNS UDP ceiling.',
    icon: Ruler,
    frame: {
      shows:
        'How the signature sizes of RSA-2048, ECDSA P-256, Ed25519, ML-DSA-44 and SLH-DSA-SHA2-128s compare with a 1,232 B conservative DNS UDP limit, and that both post-quantum options are over it.',
      limits:
        "The sizes are the Hub's fixed figures for one parameter set of each algorithm, and the limit is one common conservative value, not what your resolver advertises. A real DNS answer also carries other records, so a signature that fits does not mean the whole answer fits.",
      withYourTools:
        'Run dig +dnssec +bufsize=1232 +ignore on one of your own signed zones and look for the tc flag in the reply header (+ignore stops dig retrying over TCP by itself). A classically signed answer usually fits, so no tc flag is expected. Then repeat with +tcp to see the full size.',
    },
  },
  {
    id: 'validation-chain-walkthrough',
    title: 'Step 2: PQ Validation Chain Walkthrough',
    description:
      'Root → TLD → domain trust chain: where algorithm 18 sits today vs. full deployment.',
    icon: GitCompareArrows,
    frame: {
      shows:
        'Which levels of a root, .dev and valid.mldsa44.dnstest.dev chain are post-quantum today and which would be at full deployment, and a real ML-DSA-44 signature check on a published signed MX answer.',
      limits:
        'The chain is a simplified three-level picture, not a verified map of every delegation. The ML-DSA-44 verification runs for real in the browser against one published test vector with a fixed 2015 clock, while the UDP truncation, TCP retry and resolver flags are simulated.',
      withYourTools:
        'Run delv +vtrace on a name in your own signed zone through the resolver you use, and read which algorithm number each DS and DNSKEY step in the trace reports.',
    },
  },
  {
    id: 'deployment-roadmap-tracker',
    title: 'Step 3: Deployment Roadmap Tracker',
    description: "Cloudflare's own roadmap vs. the DNS root's separate rollovers.",
    icon: ListChecks,
    frame: {
      shows:
        "Which steps of Cloudflare's stated post-quantum DNSSEC roadmap are done, and how that differs from ICANN's classical root KSK algorithm rollover proposal and the later post-quantum rollover scenario.",
      limits:
        "The roadmap status is a fixed snapshot from Cloudflare's 10 September 2026 DNSSEC post (with its company-wide target accelerated to 2027 in its 3 December 2026 post) and ICANN's 3 February 2026 proposal, which ICANN said on 21 December 2026 it is reassessing. It does not update itself, and the 2027 target is Cloudflare's own and not a forecast for the whole DNS.",
      withYourTools:
        'Run dig +short DS for your own zone and read the algorithm number in the second field, then ask your registrar whether it can submit a DS record for algorithm 18 to the registry.',
    },
  },
]

export const DNSSECPQCModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    title="DNSSEC & Post-Quantum Signatures"
    description="How DNS Security Extensions are moving to post-quantum signatures, grounded in Cloudflare's real 2026-09-10 deployment."
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<DnssecSignatureSizeVisual />} />}
    learn={(api) => <DNSSECIntroduction onNavigateToSimulate={() => api.goToWorkshop()} />}
    exercises={(api) => (
      <DNSSECExercises
        onNavigateToSimulate={() => api.goToWorkshop()}
        onSetSimulationConfig={(config: SimulationConfig) =>
          api.openWorkshopStep(config.step, { highlightAlgorithm: config.highlightAlgorithm })
        }
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey, config) => {
      switch (index) {
        case 0:
          return (
            <SignatureSizeExplorer
              key={`sizes-${configKey}`}
              initialHighlight={config?.highlightAlgorithm as string | undefined}
            />
          )
        case 1:
          return <ValidationChainWalkthrough key={`chain-${configKey}`} />
        case 2:
          return <DeploymentRoadmapTracker key={`roadmap-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
