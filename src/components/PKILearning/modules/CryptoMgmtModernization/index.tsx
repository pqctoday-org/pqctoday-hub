// SPDX-License-Identifier: AGPL-3.0-only
import type { FC } from 'react'
import { useCallback, useRef, useState } from 'react'
export type { MaturityOutput } from './types'
import type { MaturityOutput } from './types'
import {
  Gauge,
  Repeat,
  Package,
  DollarSign,
  LineChart,
  Search,
  BarChart3,
  GitFork,
  CheckCircle2,
} from 'lucide-react'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import { GlossaryAutoWrap } from '@/components/PKILearning/common/GlossaryAutoWrap'
import { InPageToc } from '@/components/PKILearning/common/InPageToc'
import { ModuleVisualTab } from '../../common/ModuleVisualTab'
import manifest from './manifest'
import { Introduction } from './components/Introduction'
import { CLMVendorEvaluator } from './components/CLMVendorEvaluator'
import { CryptoAgilityProcessDiagram } from './visuals/CryptoAgilityProcessDiagram'
import { MaturityAssessment } from './workshop/MaturityAssessment'
import { InventoryLifecycleSimulator } from './workshop/InventoryLifecycleSimulator'
import { LibraryCBOMBuilder, type SbomDraftState } from './workshop/LibraryCBOMBuilder'
import { NoRegretROIBuilder } from './workshop/NoRegretROIBuilder'
import { PostureKPIDesigner } from './workshop/PostureKPIDesigner'
import { ManagementToolsAudit } from './workshop/ManagementToolsAudit'
import { RiskAnalysisEngine } from './workshop/RiskAnalysisEngine'
import { MitigateMigrateWizard } from './workshop/MitigateMigrateWizard'
import { CryptoMgmtModernizationExercises } from './CryptoMgmtModernizationExercises'
import type { CbomExportItem } from './data/workshopTypes'

const PARTS: WorkshopPart[] = [
  {
    id: 'maturity-assessment',
    title: 'Step 1: CPM Maturity Self-Assessment',
    description:
      'Score your organization across five pillars and four asset classes. Output: radar chart, gap narrative, and your next milestone.',
    icon: Gauge,
    frame: {
      shows:
        'Where you place your own organisation on a 1-to-4 scale across five pillars and four asset classes (certificates, libraries, software, keys), shown on a radar chart with your weakest area and an example CSWP.39-style tier.',
      limits:
        'Every rating is your own unverified self-report, and the starting ratings are examples, not an assessment. The tier is your average mapped by a Hub rule, not a NIST tier assessment, and the cross-framework labels are not equivalences.',
      withYourTools:
        'Pick one asset class and check each rating against evidence you can open, such as the certificate inventory export or the last scan report, then lower any rating you cannot back.',
    },
    cswp39Step: 'Govern · §5.1 — assess crypto posture baseline',
  },
  {
    id: 'inventory-lifecycle',
    title: 'Step 2: Inventory Lifecycle Simulator',
    description:
      'Walk sample assets through the six-stage operational loop: Discover → Classify → Score → Remediate → Attest → Reassess. Includes canonical CLM scenarios.',
    icon: Repeat,
    frame: {
      shows:
        'How a sample enterprise inventory moves through the six-stage loop of discover, classify, score, remediate, attest and reassess, and how a mean remediation time is worked out from three fictional completed cases.',
      limits:
        'The inventory and the three duration records are fictional teaching data, and moving assets between stages changes no figure. The mean is compared with a fixed fictional baseline of 8 hours, so it does not show that automation caused any saving.',
      withYourTools:
        'Pull three recently completed certificate or key remediations from your ticket system, record the hours from the same start event to the same completion event, and compute their mean.',
    },
    cswp39Step: 'Inventory · §5.2 — CLM operational loop',
  },
  {
    id: 'library-cbom-builder',
    title: 'Step 3: Library & Hardware CBOM Builder',
    description:
      'Map SBOMs into crypto-focused CBOMs, track library EoL, and review catalogue status and certificate associations for libraries and HSMs, including reported HSM levels. Assets loaded here feed Steps 7 and 8.',
    icon: Package,
    frame: {
      shows:
        'How a components-shaped software bill of materials, a library catalogue, an HSM catalogue and a list of file artifacts each become a crypto bill of materials view, with end-of-life dates, reported FIPS and ESV status and PQC support where the view has them, and each view exports as CycloneDX 1.7.',
      limits:
        'The sample SBOMs, catalogue values and statuses are illustrative teaching data, and the paste box reads only a components-shaped subset, not full CycloneDX or SPDX. Certificate links cover FIPS 140-3 records only, so check any real module on the NIST CMVP site.',
      withYourTools:
        "Export an SBOM from one of your builds, list its cryptographic libraries with their versions, and look up each library's validation entry on the NIST CMVP search page.",
    },
    cswp39Step: 'Inventory · §5.2 — asset-centric CBOM',
  },
  {
    id: 'no-regret-roi',
    title: 'Step 4: No-Regret ROI Builder',
    description:
      'Model ROI under quantum-happens and quantum-never-happens scenarios. Outage avoidance, CLM automation, FIPS-drift remediation, library-CVE response.',
    icon: DollarSign,
    frame: {
      shows:
        'How a yearly program cost and six benefit streams (outage avoidance, CLM automation, FIPS drift, library CVE response, M&A readiness and a quantum breach case) combine into ROI, payback and net present value, with and without the quantum-dependent benefit.',
      limits:
        'Every input is an editable fictional or study-based starting value, not your own cost or incident rate, so the outputs are only as good as the inputs you set. The quantum stream rests on a probability you choose.',
      withYourTools:
        'Replace the default outage cost, incident rate and staffing with figures from your own finance and incident records, then check whether the case still holds with the quantum stream switched off.',
    },
    cswp39Step: 'Govern · §5.1 — business case for the program',
  },
  {
    id: 'posture-kpi',
    title: 'Step 5: Posture KPI Dashboard Designer',
    description:
      'Pick board-ready KPIs across inventory, lifecycle/CLM, observability, and assurance/FIPS. Preview the stakeholder dashboard.',
    icon: LineChart,
    frame: {
      shows:
        'How KPIs drawn from the five CPM pillars are chosen for an audience, and how the chosen set reads as a one-screen posture dashboard.',
      limits:
        'The KPI list and the example values on the tiles are authored samples, and nothing is computed from data. Which KPIs suit which audience is a Hub suggestion, not a standard.',
      withYourTools:
        'Pick three of the KPIs and confirm your own tools can produce each one today, for example a count of certificates expiring within 30 days from your CLM export.',
    },
    cswp39Step: 'Prioritise · §5.4 — KPI framework for the Risk Analysis Engine',
  },
  {
    id: 'management-tools-audit',
    title: 'Step 6: Management Tools Coverage Audit',
    description:
      'Rate your tooling coverage across seven management tool categories. Produces a gap heatmap and priority recommendations.',
    icon: Search,
    frame: {
      shows:
        'How ratings for the seven management tool categories, from crypto scanners to data classification, and the share of systems each one covers, become a weighted readiness score, a gap heatmap and priority recommendations.',
      limits:
        'The ratings and coverage figures are what you type in, so the score reflects sample assumptions, not tested capability. The importance weights and the display band are a Hub teaching heuristic, not a criterion for relying on a risk assessment.',
      withYourTools:
        'For each category, name the tool you run and count the systems it actually reaches within one inventory scope, then enter those counts in place of the sample ratings.',
    },
    cswp39Step: 'Identify Gaps · §5.3 — tool coverage audit',
  },
  {
    id: 'risk-analysis-engine',
    title: 'Step 7: Risk Analysis & Prioritisation Engine',
    description:
      'Score CBOM assets from Step 3 on FIPS status, ESV status, PQC readiness, and EoL. Output: prioritised remediation queue (Critical → Low).',
    icon: BarChart3,
    frame: {
      shows:
        'How each CBOM asset is scored on FIPS validation status, ESV status, PQC support, posture and end-of-life date, then ranked from critical to low with a suggested action.',
      limits:
        "Without a Step 3 export it ranks a few educational sample assets whose statuses are practice scenarios, not live records. The points and thresholds are a Hub heuristic rather than a risk method, and the end-of-life check compares fixed dates with today's date.",
      withYourTools:
        "Take the cryptographic modules in your own inventory and check each one's certificate status on the NIST CMVP site before you trust any rank.",
    },
    cswp39Step: 'Prioritise · §5.4 — risk-ranked asset queue',
  },
  {
    id: 'mitigate-migrate',
    title: 'Step 8: Implement — Mitigate or Migrate',
    description:
      'Hub planning exercise: answer five questions to compare illustrative migration and mitigation suggestions. The majority count does not establish feasibility; CSWP.39 §4.6 is related reading on legacy-system gateways.',
    icon: GitFork,
    frame: {
      shows:
        'How answers to five questions about one asset lead to a planning suggestion between replacing the algorithm and placing a crypto gateway in front of the legacy system, with CSWP.39 section 4.6 as related reading.',
      limits:
        'The sample assets, questions and suggestions are authored Hub guidance, and the majority count is a planning prompt, not a feasibility finding. The sunset year and algorithm examples are illustrative, not a NIST deadline or a selected design.',
      withYourTools:
        'For one legacy system, trace the connection from client to server and write down which endpoints you can change, before deciding whether a gateway could sit in the path.',
    },
    // Was "§5.5 + §4.6". CSWP.39 has no §5.5. The description directly above
    // already names the real anchor, §4.6 (Using a Crypto Gateway for Legacy
    // Systems), which is the section this step actually implements.
    cswp39Step: 'Implement · §4.6 — gateway vs. migration decision',
  },
  {
    id: 'clm-vendor-evaluator',
    title: 'Step 9: CLM Vendor Evaluator',
    description:
      'Interactive scorecard for practising how to evaluate fictional CLM platform profiles on PQC readiness criteria.',
    icon: CheckCircle2,
    frame: {
      shows:
        'Four fictional certificate lifecycle platform profiles scored against three PQC readiness criteria: automated ACME or EST enrollment for 47-day certificates, HSM integration and hybrid X.509 issuance.',
      limits:
        "The four profiles are invented and describe no real product, and each yes or no is fixed in the code, so nothing is tested against a vendor. A real product's support differs by version.",
      withYourTools:
        'Ask each vendor you are evaluating to show, in its release documentation for your version, ACME or EST automation, HSM support and hybrid certificate issuance, and keep those answers beside this scorecard.',
    },
    cswp39Step: 'Govern · §5.1 — Vendor readiness',
  },
]

export const CryptoMgmtModernizationModule: FC = () => {
  // cbomAssets is shared cross-STEP state: Step 3 (LibraryCBOMBuilder) exports
  // assets that Steps 4, 7 and 8 consume. Held in the module FC so it survives
  // step changes; the original Reset does NOT clear it, so no onReset slot.
  const [cbomAssets, setCbomAssets] = useState<CbomExportItem[]>([])
  const [sbomDraft, setSbomDraft] = useState<SbomDraftState | null>(null)
  const [lastValidSbom, setLastValidSbom] = useState<SbomDraftState | null>(null)
  const rememberSbomDraft = useCallback((state: SbomDraftState) => {
    setSbomDraft(state)
    if (state.valid) setLastValidSbom(state)
  }, [])
  const sbomSourceNotice = (
    <aside
      aria-label="Step 3 mapping source"
      className="rounded-lg border border-border p-3 text-xs text-muted-foreground"
    >
      {!sbomDraft
        ? 'No Step 3 components mapping has been made in this module session. The tool below uses its own illustrative defaults or edited inputs.'
        : !sbomDraft.valid
          ? `The current Step 3 draft is invalid or unsupported: ${sbomDraft.issue} ${lastValidSbom ? `Retained last valid mapping: ${lastValidSbom.source}, ${lastValidSbom.count} rows.` : 'No earlier valid mapping is available.'} Results below do not assess the invalid draft; zero available rows can lead to illustrative defaults.`
          : sbomDraft.count === 0
            ? 'The current Step 3 components sample is valid but empty. The tool below can use its own illustrative defaults or edited inputs; these are not findings from that empty sample.'
            : `Most recent valid Step 3 components mapping: ${sbomDraft.source}, ${sbomDraft.count} rows, ${sbomDraft.unmatched} without a catalogue match. These sample rows are not a checked estate. Tool inputs may also be defaults or learner edits.`}
    </aside>
  )

  const [maturityOutput, setMaturityOutput] = useState<MaturityOutput | null>(null)
  // Anchors the in-page ToC (custom two-column Learn layout, hence learnRaw).
  const learnContentRef = useRef<HTMLDivElement>(null)

  return (
    <ModuleShell
      manifest={manifest}
      description="Build a modern cryptographic posture management program across certificates, libraries, software, and keys. Compare iterative management practices and a conditional business case, with and without quantum-related benefits."
      learnRaw={(api) => (
        <>
          <InPageToc containerRef={learnContentRef} mode="mobile" className="xl:hidden mb-3" />
          <div className="flex gap-6">
            <div ref={learnContentRef} className="flex-1 min-w-0">
              <GlossaryAutoWrap>
                <Introduction onNavigateToWorkshop={() => api.goToWorkshop()} />
              </GlossaryAutoWrap>
            </div>
            <InPageToc
              containerRef={learnContentRef}
              mode="desktop"
              className="hidden xl:block w-48 shrink-0"
            />
          </div>
        </>
      )}
      visual={
        <>
          <CryptoAgilityProcessDiagram />
          <ModuleVisualTab moduleId={manifest.id} />
        </>
      }
      exercises={(api) => (
        <CryptoMgmtModernizationExercises
          onNavigateToWorkshop={(step) => api.goToWorkshop(step ?? 0)}
        />
      )}
      workshopParts={PARTS}
      onReset={() => setMaturityOutput(null)}
      renderWorkshopStep={(index) => {
        switch (index) {
          case 0:
            return <MaturityAssessment onOutput={setMaturityOutput} />
          case 1:
            return (
              <InventoryLifecycleSimulator
                focusAssetClass={maturityOutput?.weakestAssetClass ?? null}
              />
            )
          case 2:
            return (
              <LibraryCBOMBuilder
                onCbomExport={setCbomAssets}
                initialSbomDraft={sbomDraft ?? undefined}
                onSbomDraftChange={rememberSbomDraft}
              />
            )
          case 3:
            return (
              <>
                {sbomSourceNotice}
                <NoRegretROIBuilder cbomAssets={cbomAssets} />
              </>
            )
          case 4:
            return <PostureKPIDesigner />
          case 5:
            return <ManagementToolsAudit />
          case 6:
            return (
              <>
                {sbomSourceNotice}
                <RiskAnalysisEngine cbomAssets={cbomAssets} />
              </>
            )
          case 7:
            return (
              <>
                {sbomSourceNotice}
                <MitigateMigrateWizard cbomAssets={cbomAssets} />
              </>
            )
          case 8:
            return <CLMVendorEvaluator />
          default:
            return null
        }
      }}
    />
  )
}
