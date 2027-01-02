// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Round 9, wave 2 (2026-09-19) — "Try it" under a Command Center tool, one
 * question per tool answerable from the tool's own inputs and outputs, with a
 * reason that names the concept. Written during the business-tool sittings
 * from each tool's rendered controls (label dump at 4.97.0).
 * businessToolExercises.test.ts pins ids, option counts and reasons.
 */
import type { StepExercise } from '@/data/stepExercises'

export const BUSINESS_TOOL_EXERCISES: Record<string, StepExercise[]> = {
  'roi-calculator': [
    {
      prompt:
        'Halve the Annual Breach Probability input. What tells you the case did not depend on the scary number?',
      options: [
        'The payback period still lands inside the planning horizon',
        'The capex per product falls',
        'The discount rate changes',
      ],
      answer: 0,
      why: 'Payback is total cost against expected loss avoided; if it survives a halved breach probability, the case rests on the migration economics, not on one assumption.',
    },
  ],
  'board-pitch': [
    {
      prompt: 'Which three things does the tool say a board deck needs on one slide?',
      options: [
        'One ask, one date, one consequence of missing it',
        'A budget table, a Gantt chart and a risk heatmap',
        'The full crypto inventory',
      ],
      answer: 0,
      why: 'The "what a good answer looks like" line is the test: if the ask needs a second slide to explain, it is not clear enough yet.',
    },
  ],
  'breach-simulator': [
    {
      prompt:
        'Set Years of Stored Data to 10 and migration time to 3 years. What does the Mosca verdict compare?',
      options: [
        'Data lifetime plus migration time against the expected CRQC arrival',
        'Breach cost against budget',
        'Your industry against the global average',
      ],
      answer: 0,
      why: "Mosca's theorem: if the years your data must stay secret plus the years migration takes exceed the years until a CRQC, you are already late.",
    },
  ],
  'cost-of-inaction': [
    {
      prompt:
        'Compare start now with a 3-year migration delay over the fixed 10-year horizon. What does the table show?',
      options: [
        'The year where waiting becomes the more expensive choice',
        'A constant cost',
        'The breach probability falling',
      ],
      answer: 0,
      why: 'Cumulative NPV of migrate-now against delay crosses where accumulated exposure plus the delay premium exceeds the cost of acting; the breakdown names the driver.',
    },
  ],
  'cost-model-explorer': [
    {
      prompt:
        'Two migration-cost estimates are close, but both use the same inventory that omits several systems. What does their small spread establish?',
      options: [
        'Only limited disagreement between methods on those inputs; correct the inventory and examine sensitivity and omitted costs',
        'The spread includes all uncertainty and is a calibrated confidence interval for actual cost',
        'Agreement means the missing systems cannot materially affect the budget',
      ],
      answer: 0,
      why: 'Method spread describes disagreement conditional on the chosen inputs, not all uncertainty. A shared incomplete inventory can make both estimates wrong in the same direction: their errors are correlated. Correct that inventory, rerun the estimates, vary uncertain assumptions and examine costs the models omit. The Monte Carlo P10–P90 band is conditional on its selected inputs and sampling assumptions; it is not by itself a calibrated confidence interval for the actual program cost. Reconcile method differences separately from common-input and unmodeled uncertainty.',
    },
  ],
  'crqc-scenario': [
    {
      prompt: 'Move the CRQC arrival year earlier. What changes in the HNDL Exposure Window table?',
      options: [
        'Shorter retention periods turn AT RISK: data captured today is still valid when the CRQC arrives',
        'Fewer algorithms are listed as broken',
        'Nothing changes until 2040',
      ],
      answer: 0,
      why: 'RSA-2048, ECDSA P-256 and their kin fall to Shor whatever the year; the year moves the HNDL window, so data kept for fewer years becomes exposed.',
    },
  ],
  'risk-register': [
    {
      prompt:
        'Add a risk entry and leave Owner role blank. Why does the card say it is a note, not a risk yet?',
      options: [
        'Without an owner role and a review date, no one is answerable for treating it',
        'Because owners set the likelihood',
        'Because unowned risks cannot be exported',
      ],
      answer: 0,
      why: 'A register is a commitment: each entry needs a role answerable for treating it and a date it is looked at again. The score is the same either way; ownership is what turns a note into a risk.',
    },
  ],
  'risk-treatment-plan': [
    {
      prompt:
        'Click the Likelihood 4 / Impact 5 cell, choose Mitigate and write a rationale. Where does it appear?',
      options: [
        'In the Treatment Summary and the Migration Priority Order, with your rationale',
        'Only on the heatmap',
        'In the risk register as a new row',
      ],
      answer: 0,
      why: 'The heatmap visualizes the register; the treatment and its rationale become the plan, and the priority order is where you argue sequence.',
    },
  ],
  'compliance-checklist': [
    {
      prompt:
        "Add a framework from 'Add frameworks to this checklist' (or star one on the Compliance page). What does each framework gain here?",
      options: [
        'Its own checklist with a deadline, an owner and evidence items',
        'A color',
        'A link to the FAQ',
      ],
      answer: 0,
      why: 'The checklist is per framework so the evidence ("Crypto inventory mapped to this framework") can be traced to the obligation it satisfies.',
    },
  ],
  'audit-checklist': [
    {
      prompt:
        'Tick "CBOM generated" and add a fictional reference row with a CMVP certificate number. What changes in the preview?',
      options: [
        'Cryptographic Inventory goes from 0/5 to 1/5 topics selected; the CMVP number appears as a reference row and changes no count',
        'The CMVP row raises the Cryptographic Inventory percentage',
        'The overall band becomes Established',
      ],
      answer: 0,
      why: 'Counts describe which planning topics you selected; a reference row shows an auditor where to look, but neither one establishes readiness.',
    },
  ],
  'compliance-timeline': (() => {
    const planYear = Math.min(2030, Math.max(2027, new Date().getFullYear() + 1))
    return [
      {
        prompt: `Select United States, add the milestone 'Complete crypto inventory' for ${planYear} and tick CNSA 2.0 under 'Link this milestone to obligations'. What does the Obligation Review show for CNSA 2.0 (reference year 2031)?`,
        options: [
          'Planned by reference year: the linked milestone is planned before 2031, though planned work is not delivered work',
          'Recorded by reference year: the obligation is met',
          `Unknown, because a ${planYear} milestone cannot be linked`,
        ],
        answer: 0,
        why: "Only obligations you link are compared. The review compares the milestone's year with the reference year; it does not establish that the obligation is satisfied.",
      },
    ]
  })(),
  'raci-builder': [
    {
      prompt: 'Set two roles to Accountable on the same activity. What happens?',
      options: [
        'The row is flagged: two Accountables means nobody',
        'Both are accepted',
        'The second becomes Responsible',
      ],
      answer: 0,
      why: 'Accountable is the single owner who signs off and is answerable; RACI allows exactly one per activity.',
    },
  ],
  'policy-generator': [
    {
      prompt:
        'Approve ML-KEM and ML-DSA, list RSA as an algorithm to retire and set a 2-year exception window. What does the export contain?',
      options: [
        'A policy naming the approved and prohibited algorithms, the exception process and the review cadence',
        'A contract clause',
        'A risk register',
      ],
      answer: 0,
      why: 'The template turns the choices into policy text with the standards cited (NIST, ENISA, ISO/IEC, IETF, FIPS 140-3) so the document names what it requires.',
    },
  ],
  'kpi-dashboard': [
    {
      prompt: 'Why do some KPIs show as needing assessment or compliance data?',
      options: [
        'They need organization-specific evidence before they can be interpreted',
        'They are optional',
        'They are weighted zero',
      ],
      answer: 0,
      why: 'The dashboard does not turn missing data or a selected framework into progress. A KPI without organization-specific evidence remains unavailable or not yet scored, never zero or complete.',
    },
    {
      prompt:
        'Click Load sample, then switch the lens from Executive to Architect. Why does the Overall Score change although no value changed?',
      options: [
        'Each lens weights the same KPIs differently',
        'The sample values are re-randomised',
        'Architect excludes manual KPIs',
      ],
      answer: 0,
      why: 'The values stay the same; the Weight column changes with the lens, so the weighted average moves (48 to 42 with the sample baseline).',
    },
  ],
  'vendor-scorecard': [
    {
      prompt: 'Score two vendors on the six criteria. Which criterion carries the most weight?',
      options: [
        'PQC Algorithm Support (25%)',
        'FIPS 140-3 Validation (20%)',
        'SBOM/CBOM Delivery (10%)',
      ],
      answer: 0,
      why: 'The weights are printed beside each criterion; algorithm support is the largest because without it the other five cannot matter yet.',
    },
  ],
  'contract-clause': [
    {
      prompt: 'Require a CMVP certificate number as evidence. Which clause carries it?',
      options: ['FIPS Validation Mandate', 'PQC Timeline Requirements', 'Audit Rights'],
      answer: 0,
      why: 'The validation clause names the security level, the timeline and the evidence (certificate number, module name and version) the vendor must produce.',
    },
  ],
  'supply-chain-matrix': [
    {
      prompt: 'Which products does the tool say are the program rather than logistics?',
      options: [
        'The suppliers you cannot replace inside your own deadline',
        'Every product with a CVE',
        'The cheapest to replace',
      ],
      answer: 0,
      why: 'The matrix maps migration gap against impact from catalog data; the high-gap, high-impact, hard-to-replace corner is where the deadline risk sits.',
    },
  ],
  'roadmap-builder': [
    {
      prompt: 'What does each phase need besides an end date?',
      options: [
        'An exit test someone outside the room can check',
        'A budget line',
        'A named vendor',
      ],
      answer: 0,
      why: 'The two tracks run on the eight-phase spine with gates G0 to G6; a gate is a checkable criterion, which is what "done" has to mean.',
    },
  ],
  'stakeholder-comms': [
    {
      prompt:
        'Put the board in "Manage closely" with a quarterly dashboard. Which two inputs decide that placement?',
      options: ['Power and interest', 'Budget and headcount', 'Region and industry'],
      answer: 0,
      why: 'The stakeholder map is a power/interest grid: high power and high interest are managed closely, high power and low interest kept satisfied.',
    },
  ],
  'kpi-tracker': [
    {
      prompt:
        'Select your products in Migrate, then open the KPI Tracker. Which measures can it prefill from the catalog?',
      options: [
        'Vendor and FIPS measures for the products you selected',
        'Compliance gaps closed',
        'Pace-to-Deadline',
      ],
      answer: 0,
      why: 'Only vendor and FIPS measures use the catalog, and only for products you select. Progress, compliance closure and pace are values you enter, and missing values stay unscored. A start year is planning context, not a measurement.',
    },
    {
      prompt:
        'Click Load sample on a fresh tracker, then switch the lens from Executive to Ops. What happens to the Overall Score?',
      options: [
        'It recalculates immediately because the Ops lens assigns different weights to the same sample baseline values',
        'It resets to Not yet available',
        'It stays identical because sample values ignore persona weights',
      ],
      answer: 0,
      why: 'Loading the sample baseline fills the manual KPIs with fictional values labeled Hub sample baseline value (crossing the 70% scored-weight coverage threshold), and switching the lens re-weights those same values.',
    },
  ],
  'deployment-playbook': [
    {
      prompt: "What is the tool's only real test of a playbook?",
      options: [
        'A colleague could run it at 3 am without calling you',
        'It has seven phases',
        'It cites CSWP.39',
      ],
      answer: 0,
      why: 'The seven checklists from Pre-Deployment Preparation to Rollback Procedures exist so the steps are explicit enough to run unaided.',
    },
  ],
  'hybrid-transition-planner': [
    {
      prompt: 'Why does the tool flag a hybrid plan without an exit trigger?',
      options: [
        'Hybrid without an end date is permanent, and permanent hybrid is twice the maintenance forever',
        'Hybrid is not allowed by CSWP.39',
        'Exit triggers are required by FIPS',
      ],
      answer: 0,
      why: 'The CSWP.39 §3.2.4 decision tree picks traditional+PQC, PQC+PQC, pure PQC or a gateway; each hybrid choice needs a stated condition for leaving it.',
    },
  ],
  'mti-negotiator': [
    {
      prompt: 'What must the mandatory-to-implement set be checked against?',
      options: [
        'The protocol matrix, so both ends can negotiate it today',
        'The vendor price list',
        'The board deck',
      ],
      answer: 0,
      why: 'An MTI signature, KEM and hash are only useful if peers implement them; the matrix records what each protocol actually supports.',
    },
  ],
  'crypto-api-refactor-audit': [
    {
      prompt: 'What does the tool say a good refactor plan lists?',
      options: [
        'Call sites, not libraries',
        'Libraries, not call sites',
        'Only the languages in use',
      ],
      answer: 0,
      why: 'The refactor happens where code calls the API; the grade depends on how hardcoded those calls are, and the plan is phased by call site.',
    },
  ],
  'cloud-responsibility-matrix': [
    {
      prompt: 'What may no cell of the matrix say without more?',
      options: ['"Shared", without saying who acts first', '"Customer"', '"Provider"'],
      answer: 0,
      why: 'Shared responsibility only works when the first mover is named per asset class; the matrix carries PQC availability per cloud and the BYOK, FedRAMP and sovereign overlays.',
    },
  ],
  'crypto-architecture-diagram': [
    {
      prompt:
        'Add an app, a library, an HSM and a CA with dependencies. What does the artifact store?',
      options: [
        'Both the structured table and the Mermaid diagram',
        'Only the picture',
        'Only the component names',
      ],
      answer: 0,
      why: 'The table is the inventory; the diagram is drawn from it, so the detail line (for example an HSM without ML-DSA firmware) stays with the component.',
    },
  ],
  'management-tools-audit': [
    {
      prompt: 'Rate a category "None". Where does it land in the output?',
      options: [
        'In the gap list, ordered by importance',
        'At the bottom of the export',
        'It is hidden',
      ],
      answer: 0,
      why: 'CSWP.39 §5 step 3 audits the management-tools layer; a category with no coverage is a gap that has to change before a production key does.',
    },
    {
      prompt:
        'Set Crypto Scanners to Automated, but leave Systems covered at 30%. How do the two headline scores and the gap list respond?',
      options: [
        'Hub Tool-Category Rating credits Automated, but Coverage-Adjusted Readiness scales it by 30% and keeps the category on the gap list as under 50% covered',
        'Both scores read 100% and the category leaves the gap list',
        'Systems covered only changes the exported CSV',
      ],
      answer: 0,
      why: 'A tool capability that reaches only 30% of systems leaves 70% of the estate unexamined: Coverage-Adjusted Readiness multiplies the category rating by its systems-coverage share, and any category below 50% coverage remains flagged in the gap list.',
    },
  ],
  'crypto-cbom-builder': [
    {
      prompt: 'Why does the tool prefer a CBOM you can regenerate over a hand-built one?',
      options: [
        'It is repeatable, so you can rerun it as the estate changes, but it is only as complete and current as the sources it reads',
        'A generated CBOM is always accurate',
        'Hand-built CBOMs cannot be exported',
      ],
      answer: 0,
      why: 'The three views map an SBOM, library posture and HSM inventory into CycloneDX 1.7. Regenerating makes the result repeatable and easy to refresh, but it covers only the sources you feed it: a stack the scanner does not support, an asset with no source or a stale input leaves a gap, and hand-built entries drift as soon as the estate changes unless someone re-checks them. Treat either kind as a dated snapshot and reconcile it against the sources.',
    },
  ],
  'crypto-vulnerability-watch': [
    {
      prompt: 'What does the watch say about a list that surfaces everything?',
      options: [
        'It gets ignored like everything else',
        'It is more complete',
        'It should be exported weekly',
      ],
      answer: 0,
      why: 'The digest is the top CVEs per selected product by severity, joined through CPE from the NVD snapshot: a short list you will actually read.',
    },
    {
      prompt:
        'On a fresh page, click Load sample. Why does oqs-provider increment "CPE coverage gaps" and show "No vulnerability data yet"?',
      options: [
        'It has no NIST NVD CPE match in the xref, which means coverage is unmapped — not that the product has zero vulnerabilities',
        'It has been verified to have zero CVEs in NVD',
        'It is excluded because it is a post-quantum library',
      ],
      answer: 0,
      why: 'NVD CVE lookups join by CPE 2.3 identifier; a library without a matched CPE cannot be queried in the snapshot and is counted under CPE coverage gaps so unmapped dependencies are never mistaken for clean ones.',
    },
  ],
  'program-charter': [
    {
      prompt: 'Which gate does a signed charter close?',
      options: ['G0: charter, budget and QRPM approved', 'G3', 'G6'],
      answer: 0,
      why: 'Phase 0 ends when the sponsor signs, the steering committee is seated, the program manager is appointed and the multi-year budget is committed.',
    },
  ],
  'initial-scoping': [
    {
      prompt: 'What does the tool call the most valuable finding of a first scoping?',
      options: [
        'An honest inventory gap: "we do not know what is in this estate"',
        'The top vendor',
        'The estate size',
      ],
      answer: 0,
      why: 'A first cut names the top systems, an estate-size estimate and the vendor dependencies; a stated unknown is a finding, not a failure.',
    },
  ],
  'skills-team-plan': [
    {
      prompt: 'Enter 2,400 instances. What sizes the core roles?',
      options: [
        'The 1-FTE-per-500-instances heuristic for years 1–2, then 1 per 1,000 in rollout',
        'The number of vendors',
        'The budget',
      ],
      answer: 0,
      why: 'The heuristic converts estate size into dedicated effort; each role then gets a build, borrow or buy decision.',
    },
  ],
  'infra-modernization-planner': [
    {
      prompt: 'List HSMs with firmware and PQC status. Which of them need a plan beyond firmware?',
      options: [
        'Those without PQC capability, scheduled for hardware replacement in 2–4 years',
        'All of them',
        'None; firmware covers everything',
      ],
      answer: 0,
      why: 'A PQC-capable HSM takes a firmware upgrade; one that cannot run ML-DSA needs a replacement window, which is what the schedule records.',
    },
  ],
  'refresh-cycle-alignment': [
    {
      prompt: 'Which assets does the tool say need a decision now?',
      options: [
        'Those whose refresh lands after your deadline',
        'Those refreshing next year',
        'Cloud assets only',
      ],
      answer: 0,
      why: 'PQC work rides funded refresh programs where it can; an asset whose cycle misses the deadline cannot, so it needs its own budget line.',
    },
  ],
  'accelerated-execution-profile': [
    {
      prompt: 'What is pre-approved in the profile before the timeline moves?',
      options: [
        'Risk acceptances, a compressed wave order and a surge request, with a named activation authority',
        'A new vendor',
        'A longer deadline',
      ],
      answer: 0,
      why: 'A contingency package is only useful if it can be pulled without a fresh approval cycle; the profile records who may pull it.',
    },
  ],
  'data-at-rest-strategy': [
    {
      prompt: 'Which stores does the tool say to treat first?',
      options: [
        'Those whose retention keeps them secret for years — the harvest-now targets',
        'The largest',
        'The newest',
      ],
      answer: 0,
      why: 'Retention drives order: data that must stay secret for ten years is exposed to harvest-now-decrypt-later; data expiring next quarter is not.',
    },
  ],
  'migration-verification': [
    {
      prompt:
        'A fictional transition policy requires traditional+PQC hybrid negotiation and rejects traditional-only fallback. Captures show that hybrid path and negative tests reject traditional-only peers. The five evidence-reference fields are filled. Which conclusion is supported?',
      options: [
        'The tested path supports the stated hybrid policy; filled fields alone do not prove technical removal or verify every deployment path',
        'The transition must be rejected solely because a traditional algorithm remains in the hybrid combination',
        'The filled checklist proves the traditional algorithm and all old trust have been removed',
      ],
      answer: 0,
      why: 'Intentional traditional+PQC hybrid is not the same as unintended traditional-only fallback. The captured negotiation and negative tests support the named sample path under its stated policy; they do not establish coverage of every endpoint, configuration or downgrade path. The five fields record evidence references, not technical proof of removal. A removal claim needs scoped observations and negative tests for the retired path, plus key/certificate retirement and withdrawal of obsolete verifier trust as applicable. A decommissioning log alone does not establish those technical outcomes. In production, inspect the actual records and repeat tests with your own tools against your policy.',
    },
  ],
}
