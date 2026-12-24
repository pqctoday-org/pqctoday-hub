# PQC Business Case

## Overview

The PQC Business Case module helps CISOs and executives build a compelling financial justification for post-quantum cryptography migration. It covers ROI calculation with weighted cost dimensions, breach scenario simulation comparing classical vs. quantum-enabled breach costs, and a structured board pitch builder that produces exportable executive presentations. The tools use your inputs and example defaults; some fields are pre-filled from your assessment. They do not measure your infrastructure.

## Key Concepts

- **PQC Migration Cost Categories** — four dimensions: migration costs (infrastructure layer upgrades), breach avoidance (quantum-enabled attack prevention), compliance penalties (regulatory fine avoidance), and operational/competitive advantages
- **ROI Calculation** — computed from three inputs rather than a fixed weighted scorecard: migration cost (products to migrate × cost per product, plus annual opex), breach-avoidance savings (industry breach baseline × (quantum multiplier − 1) × breach probability, the quantum-added loss only), and compliance savings (framework count × penalty per incident × incident rate); combined into a payback period and multi-year ROI percentage
- **Breach Cost Modeling** — industry-specific breach cost baselines adjusted by a severity multiplier and a harvest-now factor applied to the years of stored data; compares "breach today" vs. "quantum-enabled breach" costs
- **TCO (Total Cost of Ownership)** — full lifecycle cost including acquisition, deployment, training, maintenance, and ongoing operational expenses for PQC migration
- **Board Communication** — structured executive pitch with sections for executive summary, risk overview, cost-benefit analysis, proposed timeline, budget request, and recommended actions
- **Payback Period** — months until migration investment is recovered through breach avoidance and compliance savings

## Workshop / Interactive Activities

The workshop has 5 interactive steps:

1. **Cost Model Explorer** — compares five costing models on one scenario, with the cost of inaction as a reference line, before committing to a single number
2. **ROI Calculator** — computes estimated migration cost, annual benefit, payback period, and 3-year ROI percentage from the product count and per-product cost you enter
3. **Breach Scenario Simulator** — adjustable inputs for severity multiplier, years of stored data, organisation size, annual breach probability, HNDL factor, data class, planning horizon, discount rate, migration duration and region; compares classical vs. quantum breach costs with industry-specific baselines; generates key findings and cost-of-inaction analysis
4. **Cost of Inaction** — compares start-now and delayed-migration scenarios over the same 10-year horizon, carries compatible Breach Scenario Simulator inputs, exposes slow/consensus/fast CRQC uncertainty, and includes no framework-derived dollar penalty unless the learner enters an organization-verified consequence
5. **Board Pitch Builder** — sectioned memo builder (11 sections in the executive version) pre-populated from the earlier steps; produces a formatted board memo with date, industry, country, and confidentiality classification; exports as Markdown

## Related Standards

- NIST IR 8547 (Transition to Post-Quantum Cryptography Standards, final October 2026)
- NSA CNSA 2.0 (FAQ v2.2, October 2026 — National Security Systems only)
- Executive Order 14412 & OMB M-26-15 (June 2026 — U.S. federal civilian agencies)
- EU Coordinated Implementation Roadmap v1.1 (June 2025 — advisory Member State guidance; DORA and NIS2 impose cyber risk-management duties rather than fixed PQC cutoff dates)
- NIST CSWP 39 (Considerations for Achieving Crypto Agility: Strategies and Practices)

## Proposal scope and funding safeguards

If you have opened the ROI Calculator, Board Pitch fills the budget with its modelled total, example values included, and says so; replace it with a reviewed estimate. Otherwise the budget is left unestimated. Catalogue product counts are reference coverage, not the organisation’s inventory, and selected product types do not establish a system count (the Cost Model Explorer’s assessment button assumes 10 systems per selected product as a placeholder). The proposal separates total programme cost, existing funding, the incremental request, annual allocations and gate-linked tranches. Cost-benefit text asks for scoped sources and uncertainty instead of default avoided-loss multiples. Charter signatories and decision rights follow the organisation’s actual delegations. Existing form, preview, save and export interfaces are reused.
