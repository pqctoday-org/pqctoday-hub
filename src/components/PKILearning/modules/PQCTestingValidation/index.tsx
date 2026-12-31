// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import { useEffect, type FC } from 'react'
import {
  Radio,
  ScanSearch,
  BarChart2,
  GitBranch,
  Cpu,
  ClipboardList,
  FileCheck,
} from 'lucide-react'
import { PQCTestingIntroduction } from './components/PQCTestingIntroduction'
import { PQCTestingExercises } from './components/PQCTestingExercises'
import { TestingEvidenceLadderVisual } from './components/PQCTestingVisuals'
import { PassiveDiscoveryLab } from './workshop/PassiveDiscoveryLab'
import { ActivePQCScanner } from './workshop/ActivePQCScanner'
import { PerformanceBenchmarkDesigner } from './workshop/PerformanceBenchmarkDesigner'
import { InteropTestMatrix } from './workshop/InteropTestMatrix'
import { TVLALeakageAnalyzer } from './workshop/TVLALeakageAnalyzer'
import { TestStrategyBuilder } from './workshop/TestStrategyBuilder'
import { ACVPValidator } from './workshop/ACVPValidator'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { ModuleVisualTab } from '@/components/PKILearning/common/ModuleVisualTab'
import manifest from './manifest'
import { usePersonaStore } from '@/store/usePersonaStore'
import { useModuleStore } from '@/store/useModuleStore'
import { defaultPqcTestingLearnPath } from './learnPath'
import { toolOnPath } from './data/learnPathTags'

// Titles carry no "Step N:" prefix: the stepper numbers the steps on the learner's path, and the
// certification-engineer path shows only two of the seven (chip "1" over a title saying "Step 5").
const PARTS: WorkshopPart[] = [
  {
    id: 'passive-discovery-lab',
    title: 'Passive Discovery',
    description:
      'Simulate a network tap/SPAN appliance. Classify TLS, SSH, and IKEv2 handshakes by quantum safety status across four network segments.',
    icon: Radio,
    frame: {
      shows:
        'How passively observing sample TLS, SSH and IKEv2 handshakes on four network segments lets you sort each flow as quantum-safe, hybrid, vulnerable or unknown from its key exchange.',
      limits:
        'The flows are a fixed sample written for the lab, not a capture, so the right answers are known in advance. A real probe is limited to the handshake fields it can parse and to where its tap sits.',
      withYourTools:
        'Capture one handshake on a test link with tcpdump or Wireshark, then read the group in the ServerHello key_share extension (the ClientHello only shows what was offered) to see whether it is a hybrid such as X25519MLKEM768.',
    },
  },
  {
    id: 'active-pqc-scanner',
    title: 'Active Scanner',
    description:
      'Run an active PQC readiness scan against simulated endpoints. Detect PQC support, hybrid key exchange, and quantum-vulnerable configurations.',
    icon: ScanSearch,
    frame: {
      shows:
        'What an active probe reports for each endpoint you pick: the negotiated key exchange, cipher suite and certificate key, whether the link is quantum-safe, hybrid or vulnerable, and a risk score with the weaknesses found and a fix.',
      limits:
        "No connection leaves the page. The eight hosts and every result are written in advance for the lab, and the risk score is this module's own scale. A real scan sees only what each server offers to that probe on that port.",
      withYourTools:
        'Point pqcscan, or openssl s_client (3.5 or later) with -groups X25519MLKEM768, at a test server you control and note the group and certificate key. That command offers only one group, so it tests support, not what a normal client would get.',
    },
  },
  {
    id: 'performance-benchmark-designer',
    title: 'Benchmark Designer',
    description:
      'Design a PQC performance test plan. Compare classical, hybrid, and pure-PQC latency and throughput across LAN, WAN, and satellite profiles.',
    icon: BarChart2,
    frame: {
      shows:
        'How TLS handshake time, IKEv2 SA setup, certificate size, ClientHello size and sustained throughput compare for classical, hybrid and pure-PQC choices on LAN, enterprise WAN and satellite round-trip times, plus classical-versus-hybrid HTTP and VPN tables that the environment and traffic settings adjust.',
      limits:
        "Nothing is benchmarked here. The network-profile figures are this module's planning assumptions, the HTTP and VPN tables are stored examples attributed to a vendor white paper and not checked by this site, and the environment and traffic controls apply fixed multipliers rather than a load or queue model.",
      withYourTools:
        'Time a few hundred TLS handshakes against one of your servers with and without a hybrid group, using your load-testing tool or a scripted openssl s_client loop, and compare the median with the 99th percentile.',
    },
  },
  {
    id: 'interop-test-matrix',
    title: 'Interop Matrix',
    description:
      'Build a PQC interoperability test matrix. Validate which client/server algorithm combinations are compatible, partial, or blocked by hybrid policy.',
    icon: GitBranch,
    frame: {
      shows:
        'Which pairings of five client setups and five server setups are expected to negotiate, work in part or be blocked, or are not assessed, with a note per cell on the reason and, for partial or blocked cells, on what both halves of a hybrid handshake must complete.',
      limits:
        'Each cell is an expectation drawn from configuration and vendor documentation, not a captured handshake or a compatibility certificate. Browser versions, server builds and middleboxes on the path can change the outcome.',
      withYourTools:
        'Pick one client and one server you run, read the negotiated group from a packet capture or the server log, and flag any pairing that fails or quietly settles on a classical group.',
    },
  },
  {
    id: 'tvla-leakage-analyzer',
    title: 'TVLA Analyzer',
    description:
      'Visualize Test Vector Leakage Assessment for ML-KEM and ML-DSA. Identify side-channel leakage points in NTT, polynomial multiplication, and compression stages.',
    icon: Cpu,
    frame: {
      shows:
        'How t-test scores for six processing stages of a masked or unmasked ML-KEM-768 or ML-DSA-65 implementation read against a leakage threshold you can move between 2.0 and 8.0, and which stages end up flagged.',
      limits:
        'The t values are typed into the page as representative examples, and no power traces are captured or analyzed. A non-specific test reacts to any data-dependent behavior, public output included, so a flagged stage needs a specific test before it counts as a leak, and a stage below the threshold is not proof of security because masking can still leak at higher orders.',
      withYourTools:
        'Collect fixed-versus-random traces from your own board with a ChipWhisperer or a lab oscilloscope, run the t-test at each sample point, and check whether |t| exceeds 4.5 at the same sample point in two independent runs.',
    },
  },
  {
    id: 'test-strategy-builder',
    title: 'Strategy Builder',
    description:
      'Compose a complete PQC validation program based on your migration phase, environment type, and compliance deadline.',
    icon: ClipboardList,
    frame: {
      shows:
        'An ordered test sequence for the migration phase and environment you choose, from inventory to full production and from enterprise to OT or embedded, with effort, example tools and a go gate for each step.',
      limits:
        "The steps, durations, tools and gates are this module's illustration, not sourced guidance. The milestone choice only labels the scenario and does not change the sequence, the EU date is a roadmap recommendation rather than a legal deadline, and the NIST IR 8547 dates bind you only through a policy that adopts them.",
      withYourTools:
        'Take the sequence for your own phase, swap each example tool for the one your team already runs, and write down who signs off each go gate.',
    },
  },
  {
    id: 'acvp-validator',
    title: 'ACVP Workflow & Validation Tests',
    description:
      'Watch a simulated ACVP run, then execute real known-answer and functional tests against the SoftHSMv3 WASM engine — each result labeled with its evidence class. Not an ACVTS verdict or a CAVP/CMVP certificate.',
    icon: FileCheck,
    frame: {
      shows:
        'A played-back ACVP session over bundled test vector files, followed by live PKCS#11 runs on the SoftHSMv3 WebAssembly engine for ML-KEM, ML-DSA, AES-GCM, HMAC and SHA tests, each labeled with where its expected value comes from.',
      limits:
        'The console animation runs no cryptography and passes or fails nothing. The live panel checks results locally, so it is not an ACVTS verdict or a CAVP/CMVP certificate, and a round-trip test has no external expected value.',
      withYourTools:
        "Download one ML-KEM or ML-DSA vector set from the NIST ACVP-Server repository, run it through your own library's test harness, and compare each output byte for byte.",
    },
  },
]

export const PQCTestingValidationModule: FC = () => {
  const persona = usePersonaStore((state) => state.selectedPersona)
  const activePath = useModuleStore((state) => state.modules[manifest.id]?.activeLearnPath)
  const setActiveLearnPath = useModuleStore((state) => state.setActiveLearnPath)

  useEffect(() => {
    if (!persona || activePath) return
    const path = defaultPqcTestingLearnPath(persona)
    if (path) setActiveLearnPath(manifest.id, path)
  }, [activePath, persona, setActiveLearnPath])

  return (
    <ModuleShell
      manifest={manifest}
      questions={SECTION_QUESTIONS}
      visual={<ModuleVisualTab moduleId={manifest.id} diagram={<TestingEvidenceLadderVisual />} />}
      description="Design and execute testing strategies for post-quantum cryptography deployments. Covers passive crypto discovery, active scanning, performance benchmarking, interoperability testing, TVLA side-channel assessment, and building a comprehensive PQC test program."
      learn={(api) => <PQCTestingIntroduction onNavigateToWorkshop={api.goToWorkshop} />}
      exercises={(api) => (
        <PQCTestingExercises
          onNavigateToWorkshop={api.goToWorkshop}
          onSetWorkshopConfig={(config) => api.openWorkshopStep(config.step, { ...config })}
        />
      )}
      workshopParts={PARTS}
      toolFilter={toolOnPath}
      renderWorkshopStep={(index, configKey) => {
        switch (index) {
          case 0:
            return <PassiveDiscoveryLab key={`passive-${configKey}`} />
          case 1:
            return <ActivePQCScanner key={`active-${configKey}`} />
          case 2:
            return <PerformanceBenchmarkDesigner key={`bench-${configKey}`} />
          case 3:
            return <InteropTestMatrix key={`interop-${configKey}`} />
          case 4:
            return <TVLALeakageAnalyzer key={`tvla-${configKey}`} />
          case 5:
            return <TestStrategyBuilder key={`strategy-${configKey}`} />
          case 6:
            return <ACVPValidator key={`acvp-${configKey}`} />
          default:
            return null
        }
      }}
    />
  )
}
