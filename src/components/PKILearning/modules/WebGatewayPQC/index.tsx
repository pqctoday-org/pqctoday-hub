// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import type { FC } from 'react'
import { Network, Split, Calculator, RefreshCw, ClipboardCheck } from 'lucide-react'
import { WebGatewayIntroduction } from './components/WebGatewayIntroduction'
import { WebGatewayExercises } from './components/WebGatewayExercises'
import { WebGatewayTerminationMapVisual } from './components/WebGatewayVisuals'
import { TopologyBuilder } from './workshop/TopologyBuilder'
import { TLSTerminationPatterns } from './workshop/TLSTerminationPatterns'
import { HandshakeBudgetCalculator } from './workshop/HandshakeBudgetCalculator'
import { CertRotationPlanner } from './workshop/CertRotationPlanner'
import { VendorReadinessMatrix } from './workshop/VendorReadinessMatrix'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import manifest from './manifest'

const PARTS: WorkshopPart[] = [
  {
    id: 'topology-builder',
    title: 'Step 1: Topology Builder',
    description: 'Build a web gateway architecture and identify PQC upgrade points.',
    icon: Network,
    frame: {
      shows:
        'The TLS mode of each segment you draw, summed into an exposure level for the whole topology, with a list of upgrade recommendations.',
      limits:
        'Each segment is classified from the mode label in the module table, not by testing a connection, and exposure is an unweighted ratio of vulnerable segments. PQC modes cover key exchange only, the certificate count assumes one per TLS hop, and a passthrough segment is not judged because the endpoints negotiate its key exchange.',
      withYourTools:
        'Draw your own gateway path from the architecture diagram and set each hop mode from that listener TLS configuration file, not from memory or the vendor sheet.',
    },
  },
  {
    id: 'tls-termination',
    title: 'Step 2: TLS Termination',
    description: 'Compare terminate, passthrough, re-encrypt, and split TLS under PQC.',
    icon: Split,
    frame: {
      shows:
        'Two real OpenSSL TLS 1.3 handshakes run in the browser, one for the client leg and one for the origin leg, each reporting whether it negotiated the hybrid group, beside the four termination patterns.',
      limits:
        'The handshakes are local and use a fresh RSA identity, so they show group negotiation but not a real edge deployment. The byte totals are from the Hub sample captures, and the pattern descriptions are not a benchmark of any gateway.',
      withYourTools:
        'With OpenSSL 3.5 or later, run openssl s_client -connect your-gateway:443 -groups X25519MLKEM768 </dev/null, then again with -groups X25519, and compare the two outcomes before you choose a termination pattern.',
    },
  },
  {
    id: 'handshake-budget',
    title: 'Step 3: Handshake Budget',
    description: 'Calculate PQC handshake sizes and gateway bandwidth requirements.',
    icon: Calculator,
    frame: {
      shows:
        'The captured handshake bytes for the classical and PQC cases, the bytes a certificate-only substitution saves, and the handshake bandwidth at a rate you set.',
      limits:
        'The bandwidth is the selected capture or modeled variant total multiplied by one of the preset rates, covering handshake-layer bytes only, without record protection or transport framing. The capacity figures on the page are illustrative and state no benchmark conditions, so they are not a sizing guide.',
      withYourTools:
        'Read the new-handshake rate from the gateway metrics or access log, multiply it by the captured total for your mode, and compare the result with the capacity of the link the gateway uses.',
    },
  },
  {
    id: 'cert-rotation',
    title: 'Step 4: Cert Rotation',
    description: 'Plan certificate migration across edge nodes with phased rollout.',
    icon: RefreshCw,
    frame: {
      shows:
        'A phased rollout schedule for the edge nodes and certificates you enter, with the planned days, the daily renewal rate and the assumed leaf size ratio, and the renewal evidence check for a sample ML-DSA-65 ACME renewal.',
      limits:
        'The schedule is a teaching template, not a measure of exposure or proof that a rollout finished, and preparation days come on top of the rollout days. Leaf sizes are illustrative and the staging CA record is fictional, so the evidence check shows what to verify, not that a CA issued anything; a batch with no nodes still takes its planned days, so adapt the plan.',
      withYourTools:
        'Run one ACME renewal of an ML-DSA-65 leaf against your staging CA with the exact CA profile, enrollment client and relying party you use, then confirm a staging client completes a handshake with the new leaf, check the intended log separately when policy requires public logging, and only then set the batch size for the next nodes.',
    },
  },
  {
    id: 'vendor-readiness',
    title: 'Step 5: Vendor Readiness',
    description: 'Assess your gateway products against PQC readiness criteria.',
    icon: ClipboardCheck,
    frame: {
      shows:
        'Which gateway products you pick are in production, planned or without a roadmap for PQC key exchange, with a gap list and a migration order for the selected products.',
      limits:
        'The status, version and FIPS fields are the module recorded vendor claims, not checked against the product or a certificate. The migration order sorts strictly by category (CDN, load balancer, WAF, reverse proxy, API gateway, SASE), with production-ready products first, and the readiness score weights planned products at 0.3. Every product listed is now recorded as production, so any selection scores 100%; read the notes for the conditions.',
      withYourTools:
        'For each gateway you run, read the vendor release notes for the PQC version in the table, and look up the vendor FIPS validated module in the NIST CMVP search before you rely on the FIPS field.',
    },
  },
]

export const WebGatewayPQCModule: FC = () => (
  <ModuleShell
    manifest={manifest}
    questions={SECTION_QUESTIONS}
    visual={<ModuleVisualTab moduleId={manifest.id} diagram={<WebGatewayTerminationMapVisual />} />}
    description="PQC deployment at the infrastructure edge — TLS termination patterns, certificate lifecycle at scale, and vendor migration paths."
    learn={(api) => (
      <WebGatewayIntroduction
        onNavigateToWorkshop={api.goToWorkshop}
        onOpenWorkshopStep={(step) => api.openWorkshopStep(step)}
      />
    )}
    exercises={(api) => (
      <WebGatewayExercises
        onNavigateToWorkshop={api.goToWorkshop}
        onOpenWorkshopStep={(step) => api.openWorkshopStep(step)}
      />
    )}
    workshopParts={PARTS}
    renderWorkshopStep={(index, configKey) => {
      switch (index) {
        case 0:
          return <TopologyBuilder key={`topology-${configKey}`} />
        case 1:
          return <TLSTerminationPatterns key={`termination-${configKey}`} />
        case 2:
          return <HandshakeBudgetCalculator key={`budget-${configKey}`} />
        case 3:
          return <CertRotationPlanner key={`cert-rotation-${configKey}`} />
        case 4:
          return <VendorReadinessMatrix key={`vendor-${configKey}`} />
        default:
          return null
      }
    }}
  />
)
