// SPDX-License-Identifier: AGPL-3.0-only
import { SECTION_QUESTIONS } from './data/sectionQuestions'
import { useState, type FC } from 'react'
import { ClipboardCheck, ScrollText, Network, Package } from 'lucide-react'
import { Introduction } from './components/Introduction'
import { InfrastructureSelector } from './components/InfrastructureSelector'
import { VendorScorecardBuilder } from './components/VendorScorecardBuilder'
import type { ScorecardOutput } from './components/VendorScorecardBuilder'
import { ContractClauseGenerator } from './components/ContractClauseGenerator'
import { SupplyChainRiskMatrix } from './components/SupplyChainRiskMatrix'
import { ModuleShell, type WorkshopPart } from '@/components/PKILearning/common/ModuleShell'
import manifest from './manifest'
import { ExerciseStepButton } from '@/components/PKILearning/common/ExerciseStepButton'

const PARTS: WorkshopPart[] = [
  {
    id: 'infrastructure-selector',
    title: 'Step 1: Your Infrastructure',
    description: 'Review the products you selected in the Migrate catalog.',
    icon: Package,
    frame: {
      shows:
        'Which catalog products you run, grouped by infrastructure layer, and therefore which products the scorecard in Step 2 scores.',
      limits:
        'You can only pick products the Hub catalog contains, so a product missing from it cannot be selected. The catalog fields the later steps read are as recorded there, not checked against the versions installed on your systems.',
      withYourTools:
        'List the crypto libraries on one host with openssl version and your package manager (for example dpkg -l | grep -i openssl on Debian or Ubuntu), then pick the matching entries in the Migrate catalog linked from this step.',
    },
  },
  {
    id: 'vendor-scorecard',
    title: 'Step 2: Vendor Scorecard',
    description: 'Score your vendors on PQC readiness dimensions.',
    icon: ClipboardCheck,
    frame: {
      shows:
        'A weighted PQC readiness score for each vendor across six dimensions, where three dimensions read the catalog (PQC algorithm support, FIPS 140-3 validation and structured hybrid mode) and three come from your own entries.',
      limits:
        "Catalog fields are taken as recorded, and the FIPS check looks for the product's own 140-3 certificate entry without checking the algorithm scope. Only dimensions with no score drop out of the weighted total, and an untouched manual dimension in product-picking mode counts as zero with its full weight.",
      withYourTools:
        'For each vendor, look up the module certificate it cites and enter the dimension scores from that record and from the vendor roadmap document, not from its sales material.',
    },
  },
  {
    id: 'contract-clauses',
    title: 'Step 3: Contract Clauses',
    description: 'Generate PQC-ready contract clauses for vendor agreements.',
    icon: ScrollText,
    frame: {
      shows:
        'A five-section draft builder for PQC vendor clause language, with a banner that names the low-readiness vendors from Step 2 to prioritize.',
      limits:
        'The clauses are drafting aids, not legal advice, and counsel should review any language before it goes into a vendor agreement. They name the requirements to ask for and do not confirm that any vendor meets them.',
      withYourTools:
        'Send the generated clause to your procurement or legal team with the vendor module certificate number, and ask them to check that certificate on the CMVP site and the algorithm certificates for each PQC algorithm the clause requires.',
    },
  },
  {
    id: 'supply-chain-matrix',
    title: 'Step 4: Supply Chain Matrix',
    description: 'Map vendor dependencies across your migration domains.',
    icon: Network,
    frame: {
      shows:
        'With an industry selected, each migration domain with a migration gap and matched threats is plotted by that gap and by the severity-weighted count of industry threats naming it.',
      limits:
        'The migration gap is the share of a domain not yet PQC-ready, a progress measure rather than a likelihood, and Impact is a keyword match over the selected industry threat text, not a validated score. Domains with zero gap or zero matched threats are not plotted, CVE counts come from a static snapshot, and product dependencies are substring matches over catalog prose.',
      withYourTools:
        'For one domain in your estate, count the products that are not PQC-ready, divide by the total number of products in that domain, and compare the result with the grid.',
    },
  },
]

function ExercisesTab({
  onNavigateToWorkshop,
}: {
  onNavigateToWorkshop?: (step?: number) => void
}) {
  const exercises = [
    {
      title: 'Scenario: Critical Vendor Without PQC Roadmap',
      step: 1,
      cta: 'Open Step 2: Vendor Scorecard',
      prompt:
        'Your organization relies on a TLS termination appliance vendor that has no published PQC roadmap. The vendor provides FIPS 140-3 validated modules but only supports classical algorithms. You need to present a risk assessment to leadership and draft contract language requiring PQC readiness aligned with your regulatory scope (for example, CNSA 2.0 FAQ v2.2 for NSS or EO 14412 / NIST IR 8547 targets for federal civilian systems). Use the Vendor Scorecard (Step 2) to score this vendor and the Contract Clause Generator (Step 3) to draft the requirements.',
      evidenceCheck:
        'In production, verify the vendor’s active CMVP certificate number and Security Policy (do not accept ACVP-only algorithm listings or "PQC-ready" marketing sheets as validation) and record a concrete substitution plan if the vendor declines contractual milestones.',
    },
    {
      title: 'Scenario: Supply Chain Crypto Dependency Mapping',
      step: 3,
      cta: 'Open Step 4: Supply Chain Matrix',
      prompt:
        'Your enterprise uses 40+ software products across several migration domains. A recent audit revealed that 60% of products lack CBOM delivery capability and only 25% support hybrid PQC modes. Use the Supply Chain Risk Matrix (Step 4) to visualize your exposure, then identify the 3 highest-risk migration domains and propose a prioritized vendor engagement plan. The matrix does not record CBOM delivery; score that in Step 2.',
      evidenceCheck:
        'A supplier-provided CBOM improves component visibility by listing the algorithms the supplier records, but it does not by itself verify runtime configuration or hidden transitive libraries. Pair CBOM collection with active/passive endpoint testing on business-critical services.',
    },
    {
      title: 'Scenario: Multi-Vendor FIPS Validation Gap',
      step: 1,
      cta: 'Open Step 2: Vendor Scorecard',
      prompt:
        'Your compliance team discovered that several vendors claim "FIPS compliance" but only have FIPS 140-2 validation (not 140-3). The CMVP stopped accepting FIPS 140-2 submissions for new validation certificates in stages, from September 2021 to April 2022 (with FIPS 140-2 certificates moving to the CMVP Historical list in September 2026). You need to audit your vendor portfolio, plan the replacement of FIPS 140-2-only products in critical roles according to your own risk decision, and keep them out of new federal systems. Score at least 3 vendors using the Vendor Scorecard (Step 2) and generate contract clauses in Step 3 that distinguish between FIPS 140-2 Historical, FIPS 140-3 In Process, and active FIPS 140-3 CMVP validation.',
      evidenceCheck:
        'Verify three facts on the official NIST CMVP portal before accepting a claim: (1) active certificate status, (2) exact module version and tested operational environment in the Security Policy, and (3) CAVP/ACVP algorithm certificates for the specific PQC algorithms required. A Hub scorecard export is an educational template, not a procurement audit.',
    },
  ]

  return (
    <div className="w-full space-y-6">
      <div className="glass-panel p-6">
        <h2 className="type-section-title mb-2">Vendor &amp; Supply Chain Risk Exercises</h2>
        <p className="text-sm text-muted-foreground mb-6">
          Apply what you learned in the workshop to these real-world scenarios. Select your products
          in Migrate (Step 1 lists them), then use the Scorecard (Step 2), Contract Clauses (Step
          3), and Supply Chain Matrix (Step 4) to model your answers.
        </p>
        <div className="space-y-4">
          {exercises.map((exercise, idx) => (
            <div key={idx} className="glass-panel-row p-5 space-y-3">
              <h3 className="type-block-title">{exercise.title}</h3>
              <p className="text-sm text-foreground/80">{exercise.prompt}</p>
              <div className="p-3 space-y-1.5">
                <p className="text-xs text-muted-foreground">
                  <strong className="text-foreground">GRC decision &amp; evidence check:</strong>{' '}
                  {exercise.evidenceCheck}
                </p>
              </div>
              {onNavigateToWorkshop && (
                <div className="flex justify-end">
                  <ExerciseStepButton
                    stepIndex={exercise.step}
                    onClick={() => onNavigateToWorkshop(exercise.step)}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export const VendorRiskModule: FC = () => {
  const [scorecardOutput, setScorecardOutput] = useState<ScorecardOutput | null>(null)

  return (
    <ModuleShell
      manifest={manifest}
      questions={SECTION_QUESTIONS}
      description="Assess vendor PQC readiness, build scorecards, and manage supply chain cryptographic risk."
      learn={(api) => <Introduction onNavigateToWorkshop={api.goToWorkshop} />}
      exercises={(api) => <ExercisesTab onNavigateToWorkshop={api.goToWorkshop} />}
      workshopParts={PARTS}
      onReset={() => setScorecardOutput(null)}
      renderWorkshopStep={(index, configKey) => {
        switch (index) {
          case 0:
            return <InfrastructureSelector key={`selector-${configKey}`} />
          case 1:
            return (
              <VendorScorecardBuilder
                key={`scorecard-${configKey}`}
                onOutput={setScorecardOutput}
              />
            )
          case 2:
            return (
              <ContractClauseGenerator
                key={`contract-${configKey}`}
                scorecardOutput={scorecardOutput}
              />
            )
          case 3:
            return (
              <SupplyChainRiskMatrix
                key={`matrix-${configKey}`}
                scorecardOutput={scorecardOutput}
              />
            )
          default:
            return null
        }
      }}
    />
  )
}
