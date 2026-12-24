// SPDX-License-Identifier: AGPL-3.0-only
/**
 * Round 9, wave 2 (2026-09-19) — one exercise per workshop step, with feedback
 * that explains why. The 90 band's education row asks for "an exercise with
 * feedback on every step that takes input"; this is the data the sittings
 * fill, keyed `<module id>/<workshop step id>`, rendered by StepExercise under
 * the step body. A question must be answerable from the step it sits under
 * (the sitting reads the step's component before writing it); `why` names
 * the concept, not "correct". stepExercises.test.ts pins that every key is a
 * real module step and every entry has one correct option and a reason.
 */

export interface StepExercise {
  /** The question, in the step's own terms. */
  prompt: string
  /** Two to four options. */
  options: string[]
  /** Index into `options`. */
  answer: number
  /** Why that option is right — the concept, one or two sentences. */
  why: string
  source?: { label: string; href: string }
}

export const STEP_EXERCISES: Record<string, StepExercise> = {
  // ── PQC 101 (workshop rebuilt 2026-12; the Shor question is kept from batch 1) ──
  'pqc-101/harvest-exposure': {
    prompt:
      "In Mosca's inequality, which of the three numbers can an organization directly control?",
    options: [
      'The number of years its migration takes',
      'The year a sufficiently large, fault-tolerant quantum computer is built',
      'The legal secrecy period required for past medical records',
    ],
    answer: 0,
    why: 'Migration time is the only variable an organization controls directly. Data secrecy lifetimes are set by sensitivity or rules, and the quantum timeline is unknown.',
  },
  'pqc-101/which-locks-break': {
    prompt:
      "Which problem does Shor's algorithm solve in polynomial time on a large quantum computer?",
    options: [
      'Integer factorisation and the discrete logarithm (RSA and ECC)',
      'Finding the closest vector in a noisy high-dimensional lattice',
      'Inverting a hash function',
    ],
    answer: 0,
    why: "That is why RSA and ECC are marked broken. No efficient quantum algorithm is known for the lattice problems behind ML-KEM and ML-DSA, and hash-based signatures rest on hash-function security. Quantum-resistant does not mean no quantum speedup at all: generic quantum search (Grover's algorithm) still gives a quadratic speedup against brute-force key or preimage search, so parameters are chosen with it in mind.",
  },
  'pqc-101/replacement-in-action': {
    prompt:
      'What happens when a single byte of a sample update signed with ML-DSA-65 is altered before verification?',
    options: [
      'Signature verification fails immediately',
      'Verification succeeds if the key size is large enough',
      'ML-DSA-65 repairs the altered byte automatically',
    ],
    answer: 0,
    why: 'Changing even one byte of a signed message causes ML-DSA verification to fail. That property protects software and firmware updates from tampering and forgery.',
  },
  'pqc-101/which-deadline': {
    prompt:
      'Which document sets 31 December 2030 for key establishment and 31 December 2031 for digital signatures on U.S. federal civilian high value assets?',
    options: [
      'Executive Order 14412',
      'UK NCSC PQC migration timelines',
      'NSA CNSA 2.0 FAQ version 2.2',
    ],
    answer: 0,
    why: 'Executive Order 14412 (22 June 2026) sets those two deadlines for U.S. federal civilian high value assets and high impact systems, excluding NSS.',
  },
  'pqc-101/first-six-actions': {
    prompt:
      'Why does the NSA December 2026 advisory place cryptographic inventory before moving TLS services or replacing certificates?',
    options: [
      'The inventory gives every later action a target list and helps prioritize the broadest-reach systems',
      'TLS 1.3 cannot be configured until every non-upgradable device is retired',
      'Certificate authorities require a completed live traffic audit before issuing keys',
    ],
    answer: 0,
    why: 'The NSA advisory starts with visibility so teams know where vulnerable algorithms live, who owns them, and which high-impact systems to address first.',
  },
  // ── Quantum Threats ──
  'quantum-threats/security-levels': {
    prompt:
      'Pick an algorithm that ends at 0-bit security under quantum attack. Which attack did that?',
    options: ["Shor's algorithm", "Grover's algorithm", 'Both equally'],
    answer: 0,
    why: 'Shor’s algorithm changes the work required to solve the problems behind RSA and ECC on a sufficiently capable quantum computer. Grover’s ideal query estimate concerns key search or finding a preimage for a chosen digest.',
  },
  'quantum-threats/vulnerability-matrix': {
    prompt: "In the matrix, what does Grover's algorithm do to AES-128?",
    options: [
      'Halves its security bits (weakened, not broken)',
      'Breaks it completely',
      'Nothing at all',
    ],
    answer: 0,
    why: 'In the idealized model, AES-128 key search takes about 2^64 sequential Grover queries. NIST still uses AES-128 as its Category 1 reference. Deployment policy and data lifetime determine whether to use AES-256.',
  },
  'quantum-threats/key-size-analyzer': {
    prompt:
      'Comparing two algorithms side by side, which pair shows a broken scheme next to a safe one?',
    options: [
      'ECDSA P-256 next to ML-DSA-65',
      'AES-128 next to AES-256',
      'ML-KEM-768 next to ML-DSA-65',
    ],
    answer: 0,
    why: "ECDSA is broken by Shor's; ML-DSA-65 is lattice-based and safe. AES-128 and AES-256 are both only weakened, and the two ML schemes are both safe.",
  },
  'quantum-threats/hndl-timeline': {
    prompt: 'The HNDL timeline computes "Migrate by" as which formula?',
    options: [
      'CRQC year minus data lifetime minus migration time',
      'CRQC year plus data lifetime',
      'Today plus migration time',
    ],
    answer: 0,
    why: 'Data captured today must still be secret when a CRQC arrives, so its lifetime and the time your migration takes are both subtracted from the CRQC year.',
  },
  'quantum-threats/hnfl-timeline': {
    prompt:
      'Why is a signing credential that is still valid when a CRQC arrives "at risk" in the HNFL calculator?',
    options: [
      'Its private key can be recovered and past or future signatures forged',
      'It stops verifying automatically',
      'Its public key becomes secret',
    ],
    answer: 0,
    why: 'Harvest-now-forge-later: an adversary who recovers the signing key from the public key can forge signatures that verify under a credential still trusted at that date.',
  },
  // ── CBOM ──
  'cbom/source-coverage-mapper': {
    prompt: 'In the coverage map, what is the "true ghost" that no scanner parses?',
    options: ['The legacy appliance', 'The TLS endpoints', 'The container images'],
    answer: 0,
    why: 'The mapper shows which sources each existing tool covers; the legacy appliance appears in none, so it needs manual or passive discovery before the CBOM is complete.',
  },
  'cbom/format-chooser': {
    prompt:
      'Rendering the same asset in both formats, why does the step recommend CycloneDX 1.7 for a CBOM today?',
    options: [
      'SPDX 3.0.1 has no cryptography model, so the crypto fields have nowhere to go',
      'SPDX files are larger',
      'CycloneDX is the only format an SBOM can use',
    ],
    answer: 0,
    why: 'CycloneDX 1.7 expresses algorithm, parameter set and quantum level per asset; SPDX 3.0.1 cannot carry them yet, though the PKIC profiles work aims at both.',
  },
  'cbom/cbom-verify': {
    prompt: 'Why does the policy check normalize algorithm names before evaluating the Rego rules?',
    options: [
      'So that the same algorithm written three ways matches one rule',
      'To shorten the CBOM file',
      'Because Rego cannot read strings',
    ],
    answer: 0,
    why: 'Scanners, HSMs and certificates name the same mechanism differently; the rules match on the normalized name, which is the point of the Cryptography Registry.',
  },
  'cbom/key-correlator': {
    prompt: 'Four artifacts collapse into one logical key. What correlates them?',
    options: ['The SPKI fingerprint of the public key', 'The file name', 'The creation date'],
    answer: 0,
    why: 'The same public key shows up as a certificate, an HSM object, a config entry and a scanner finding; the SPKI fingerprint is the identity they share, while symmetric keys correlate by KCV.',
  },
  // ── Batch 2 (2026-09-19): every remaining workshop step the per-step probe marks as taking input; each written from the step component and the data it renders ──
  // crypto-agility
  'crypto-agility/agility-assessment': {
    prompt:
      "You answer Partial to all three questions of the Algorithm Agility dimension. What does that dimension's score bar read?",
    options: ['3/6 pts — Developing', '3/6 pts — Foundational', '1.5/6 pts — Not Started'],
    answer: 0,
    why: 'Each Partial is worth one point against a six-point dimension, and 50% is exactly where the Developing band starts. Foundational covers 25-49%, so three Partials clear it.',
  },
  // web-gateway-pqc
  'web-gateway-pqc/topology-builder': {
    prompt:
      "You load the 'CDN + WAF + Load Balancer' preset and click Analyze Topology. What HNDL Exposure does the analysis report?",
    options: ['Medium', 'High', 'Low'],
    answer: 1,
    why: 'Three of the four segments (two Classical TLS 1.3 hops and one Plaintext hop) are quantum-vulnerable, and once more than half the segments are vulnerable the exposure is rated High; only the client-to-CDN hop is PQC Hybrid.',
  },
  'web-gateway-pqc/handshake-budget': {
    prompt:
      "You tick both Session Resumption (PSK, -90%) and Certificate Compression (RFC 8879, which states no percentage; the -30% is a planning input). How does the calculator combine them into the 'After mitigations' figure?",
    options: [
      'Only the larger reduction (90%) applies',
      'The percentages add up to 120%, capped at 100%',
      'Each reduction applies to what is left after the previous one — about 93% saved in total',
    ],
    answer: 2,
    why: 'Mitigations are applied in sequence, each shrinking the remaining handshake size by its own percentage, so savings compound multiplicatively rather than adding: 10% of the size remains after PSK, then 70% of that remains after compression.',
  },
  // hsm-pqc
  'hsm-pqc/migration-planner': {
    prompt:
      "With Thales Luna 7 selected (downtime '30-60 minutes per HSM') and the default fleet of 10 HSMs, what Rolling Upgrade Estimate does Phase 2 show, and why?",
    options: [
      '30 - 60 minutes, because all HSMs upgrade in parallel',
      '5.0 - 10.0 hours, because the rolling upgrade takes one HSM at a time',
      '2.5 - 5.0 hours, because half the fleet upgrades at once',
    ],
    answer: 1,
    why: 'A rolling upgrade keeps classical operations running on the rest of the fleet by upgrading one HSM at a time, so the per-HSM downtime window is multiplied by the fleet size: 30 and 60 minutes times 10 gives 300 to 600 minutes.',
  },
  // secrets-management-pqc
  'secrets-management-pqc/secrets-architecture-mapper': {
    prompt:
      "You click 'Select All Critical'. How many of the 8 secret types are selected, and which are left out?",
    options: [
      '8 — every secret type is Critical',
      '5 — only the types with Immediate HNDL exposure',
      '6 — OAuth Tokens & JWTs and Service Account Credentials stay unselected',
    ],
    answer: 2,
    why: 'The button selects by PQC risk level, not by HNDL exposure: six types are rated Critical (including API Keys, which are Critical but only Delayed HNDL), while OAuth Tokens & JWTs and Service Account Credentials are rated High and so stay unselected.',
  },
  // network-security-pqc
  'network-security-pqc/tls-inspection-lab': {
    prompt:
      "You select Hybrid ECDSA+ML-DSA-65 and switch to Full Inspect. Why does the lab flag 'Inspection Challenges Detected'?",
    options: [
      'ML-DSA signatures cannot be re-signed by a TLS proxy at all',
      'Hybrid certificates force TLS 1.2, which NGFWs no longer inspect',
      'Its certificate chain (at least about 11.9 KB in the lab) is far larger than a classical chain and may exceed the buffer sizes or parsing limits of the devices that inspect TLS chains',
    ],
    answer: 2,
    why: 'An inspecting proxy terminates separate TLS connections. It parses and validates the upstream chain, then presents a certificate signed under a trust anchor configured for its downstream clients. Larger certificates can exceed a device’s parsing or buffer limits.',
  },
  'network-security-pqc/ids-signature-updater': {
    prompt:
      'With the Base False Positive Rate slider at its default 5%, you enable the PQC Downgrade Attack Detection rule. What Est. False Positive rate does the summary now show?',
    options: [
      '5% — toggling rules never changes the base rate',
      '7% — each active high-FP rule multiplies the base rate by 1.4',
      '9% — a high-FP rule adds a flat 4 points',
    ],
    answer: 1,
    why: 'Rules tagged with high false-positive risk amplify alert volume, so the estimate scales the base rate by a multiplier that grows 0.4 per active high-FP rule; Downgrade Attack Detection is the only such rule, giving 5% times 1.4.',
  },
  // crypto-dev-apis
  'crypto-dev-apis/build-buy-oss': {
    prompt:
      'Expand the Open Source strategy card. According to its PQC Implications, which of these libraries has ML-KEM listed on an active CMVP certificate?',
    options: ['wolfSSL', 'AWS-LC', 'Bouncy Castle'],
    answer: 1,
    why: 'AWS-LC 4 certificates #5595 and #5596 list ML-KEM and ML-DSA as approved and AWS-LC 3 certificates #5298 and #5314 list ML-KEM, while wolfCrypt #4718 lists no PQC algorithm and Bouncy Castle #4943 approves only LMS signature verification. Read the certificate for the exact version you ship.',
  },
  'crypto-dev-apis/crypto-agility-patterns': {
    prompt:
      "In the Hybrid / Composite Operations pattern's Java example, when does verification of the combined ECDSA + ML-DSA signature succeed?",
    options: [
      'Only when both the ECDSA and the ML-DSA signatures verify',
      'When either one of the two signatures verifies',
      'When the ML-DSA signature verifies; the ECDSA half is advisory',
    ],
    answer: 0,
    why: 'A hybrid signature is only as strong as requiring both halves: if either algorithm is later broken, the other still has to be forged, which is exactly why the combined result stays secure. Accepting either alone would let an attacker forge the weaker one.',
  },
  'crypto-dev-apis/migration-decision-lab': {
    prompt:
      "In the Decision Wizard you choose Java / Kotlin, then JCA/JCE (standard), then 'No HSM needed'. Which migration path is recommended, and at what effort?",
    options: [
      'Bouncy Castle: Add PQC algorithms — low effort',
      'JCA: Migrate to Bouncy Castle provider — low effort',
      '.NET: Add Bouncy Castle C# for PQC — medium effort',
    ],
    answer: 1,
    why: "Standard JCA code keeps working when Bouncy Castle is registered as an extra provider, so the path is low effort: register the provider, then request ML-DSA or ML-KEM through the same JCA calls. The 'Add PQC algorithms' path is for teams already on Bouncy Castle.",
  },
  // pqc-testing-validation
  'pqc-testing-validation/active-pqc-scanner': {
    prompt:
      'After the scan, api.internal:8443 carries the Hybrid PQC badge yet still shows a risk score of 28. What is the remaining vulnerability it lists?',
    options: [
      'Its cipher suite runs in CBC mode',
      'Its ECDSA certificate is still quantum-vulnerable — only the key exchange is hybrid',
      'It negotiates the deprecated TLS 1.2',
    ],
    answer: 1,
    why: 'The negotiated hybrid group protects key agreement. In this example the reported authentication certificate uses ECDSA. Verify the actual CertificateVerify signature and certificate path before making a broader authentication claim.',
  },
  'pqc-testing-validation/tvla-leakage-analyzer': {
    prompt:
      'The note under the leakage bars says a fixed-vs-random test alone is not enough for ML-KEM/ML-DSA. Why?',
    options: [
      'Lattice operations run in constant time, so there is no power variation to measure',
      "10,000 traces are too few for Welch's t-test to reach significance",
      'It flags any difference between fixed-input and random-input traces, including leakage of public data such as the ciphertext, so a failing result does not by itself show that a secret leaks',
    ],
    answer: 2,
    why: 'The non-specific test assumes nothing about how the device leaks, so it reacts to any input-dependent difference and says nothing about whether an attacker could exploit it. A masked implementation can pass it (the masked ML-KEM run stays below |t| = 4.5), and a pass is still not proof of security. Labs therefore add specific tests on intermediate values in the stages that handle secrets: NTT/INTT, polynomial multiplication and modular reduction.',
  },
  // verification-closure
  'verification-closure/closure-handover-register': {
    prompt:
      'You have picked an owner for all five capabilities, ticked all four closure criteria, but left the handover date blank on one capability. What does the gate show?',
    options: [
      'Closure gate OPEN — program can close',
      'Not ready to close — 1 capability(ies) unassigned',
      'Not ready to close — 1 criterion(a) unmet',
    ],
    answer: 1,
    why: 'A capability only counts as handed over when it has both a permanent owner and a handover date; an owner without a date is still orphaned, so the register stays at 4/5 assigned and the gate stays shut.',
  },
  // exec-quantum-impact
  'exec-quantum-impact/how-to-act': {
    prompt:
      'In the Success Metrics panel, what target does the executive plan set for HNDL Exposure?',
    options: [
      '100% — every data asset re-encrypted with PQC',
      'Quarterly — HNDL reported to the board each quarter',
      'Organization-set — the margin of confidentiality lifetime plus migration time against chosen CRQC scenarios',
    ],
    answer: 2,
    why: 'The metric adds how long data must stay secret to how long migration takes and compares that with the CRQC scenarios your organization has chosen; a negative margin needs treatment. No standard sets a number. 100% and Quarterly are examples for the inventory-coverage and board-awareness metrics.',
  },
  'exec-quantum-impact/self-assessment': {
    prompt:
      'You answer Yes to two decision-driver questions, No to six, and Unknown to one. What should the evidence summary report?',
    options: [
      'Applicable drivers: 2; questions requiring evidence: 1',
      'A numeric exposure score based on the two Yes answers',
      'Applicable drivers: 3; questions requiring evidence: 0',
    ],
    answer: 0,
    why: 'The checklist reports what is applicable and what remains unknown. It does not convert answers into a weighted exposure band, because the questions are prompts for organizational evidence rather than a validated risk model.',
  },
  // vendor-risk
  'vendor-risk/vendor-scorecard': {
    prompt:
      'One of your selected products reports its PQC support as planned. Does it count toward the auto-detected PQC Algorithm Support dimension?',
    options: [
      'Yes — any stated PQC support counts',
      'Yes, but only at half weight',
      "No — a product counts only once its readiness reaches the hybrid-or-full tier; planned, pilot and narrative-only claims don't",
    ],
    answer: 2,
    why: "The two auto-detected dimensions measure delivered readiness, not intent: a product has to be roughly 70% of the way to fully deployed before it raises the vendor's score, which keeps roadmap promises from inflating procurement decisions.",
  },
  'vendor-risk/supply-chain-matrix': {
    prompt:
      'You open the matrix without having selected an industry or country. What does the Migration Gap × Impact section show?',
    options: [
      "Migration Gap only, worst first — Impact cannot be computed without the industry's threat data",
      'A default Impact of 3 for every domain',
      "The catalog's own migration-priority field used as Impact",
    ],
    answer: 0,
    why: "Impact is the severity-weighted count of a specific industry's threats naming each domain, so with no industry there is nothing to weigh; the step deliberately refuses to substitute the catalog's curated priority, which would justify a priority score with itself.",
  },
  // dev-quantum-impact
  'dev-quantum-impact/how-to-act': {
    prompt:
      "In the developer phased action plan, under which phase does 'Configure hybrid TLS (X25519MLKEM768) in staging' appear?",
    options: ['This Week', '90 Days', '6 Months'],
    answer: 1,
    why: 'Hybrid crypto in staging is the 90-day milestone, after the immediate crypto audit and the 30-day PQC test environment; the six-month phase is the complete protocol migration plan with a CBOM and runbooks.',
  },
  'dev-quantum-impact/self-assessment': {
    prompt:
      "You check 'I write or maintain code that configures TLS connections' (+15), 'My code directly calls cryptographic libraries' (+15) and 'I work with JWTs, signed cookies, or API authentication tokens' (+12). What does the exposure score read?",
    options: ['42/100 — Moderate Exposure', '42/100 — Low Exposure', '42/100 — High Exposure'],
    answer: 0,
    why: 'The nine competencies weigh 100 in total, so 42 points is 42%, which crosses the 40% Moderate line but stays under the 70% High line; the advice at that band is a crypto inventory plus a hybrid TLS pilot.',
  },
  // arch-quantum-impact
  'arch-quantum-impact/how-to-act': {
    prompt:
      "In the Phased Action Plan, under which phase does 'Produce Architecture Decision Records' appear?",
    options: ['This Week', '90 Days', '6 Months'],
    answer: 1,
    why: 'The plan sequences the work: crypto touchpoints are mapped this week, the abstraction layer is designed within 30 days, and only then are the algorithm, hybrid-strategy and certificate-migration decisions written up as ADRs at the 90-day mark.',
  },
  'arch-quantum-impact/self-assessment': {
    prompt:
      "You tick only 'I design or maintain PKI / certificate hierarchies' (+15), 'My architectures include KMS, HSM, or key management components' (+15) and 'Our current architecture lacks a cryptographic abstraction layer' (+12). Which exposure band does your score land in?",
    options: ['Low Exposure', 'High Exposure', 'Moderate Exposure'],
    answer: 2,
    why: 'The nine checklist weights add up to 100, so 42 points is 42%; the banding puts 70% and above at High Exposure, 40-69% at Moderate Exposure, and anything under 40% at Low Exposure.',
  },
  // ops-quantum-impact
  'ops-quantum-impact/how-to-act': {
    prompt: "In the Success Metrics panel, which metric carries the target '1 system'?",
    options: ['Pilot Completion', 'Lab Validation', 'Certificate Inventory'],
    answer: 0,
    why: 'The six-month action is to migrate one non-critical system as a proof of concept, so its matching metric is a single system fully migrated; Certificate Inventory targets 100% and Lab Validation targets Complete.',
  },
  'ops-quantum-impact/self-assessment': {
    prompt:
      "You tick only 'I manage TLS certificate lifecycle' (+15) and 'Some certificate operations are still manual' (+10), scoring 25/100. What does the result panel advise?",
    options: [
      'Start with a certificate inventory and automate any remaining manual renewal processes',
      'Review your monitoring baselines now so you have a clean pre-migration benchmark',
      'Prioritize building PQC operational playbooks and identifying which CA and VPN vendors have published timelines',
    ],
    answer: 1,
    why: '25 of 100 points is below the 40% threshold, so the step reports Low Exposure and gives the monitoring-baseline advice; the inventory-and-automation advice is reserved for 70% and above, and the playbook advice for 40-69%.',
  },
  // pqc-business-case
  'pqc-business-case/roi-calculator': {
    prompt: 'According to the Calculation Methodology, how is the Payback Period computed?',
    options: [
      'Capex divided by the monthly net annual benefit (benefit after opex), not the horizon total',
      'Total horizon cost divided by total horizon benefit',
      'Capex divided by the gross annual benefit before opex is deducted',
    ],
    answer: 0,
    why: 'Payback uses the annual net benefit (gross benefit minus annual opex) rather than the horizon-scaled total, so a longer planning horizon cannot make payback look shorter than it really is; the KPI card describes it as capex recouped from net benefit.',
  },
  'pqc-business-case/breach-simulator': {
    prompt:
      "In 'How this number is built', why does the model add no separate reputational-damage term on top of the IBM breach figure?",
    options: [
      'Reputational damage is modeled in the Cost of Inaction step instead',
      'The GRI 2025 survey does not cover reputational loss',
      "IBM's figure already includes lost business and reputational damage, so adding it again would double-count",
    ],
    answer: 2,
    why: "The cost of one breach today starts from IBM's total breach cost, which already folds in detection, notification, lost business and reputation; a second reputational line would count the same loss twice.",
  },
  'pqc-business-case/cost-of-inaction': {
    prompt:
      "The 'What this is telling you' panel says waiting costs you more over the horizon than starting now — for what reason?",
    options: [
      'Because the migration itself gets more expensive every year on its own',
      'Because you carry full exposure for longer and pay a rising premium to compress the work later',
      'Because the discount rate rises with each year of delay',
    ],
    answer: 1,
    why: 'The delayed scenario keeps full breach exposure running for the extra years and adds a per-year delay premium to the migration cost; the base migration cost itself is held constant between the two scenarios.',
  },
  'pqc-business-case/board-pitch': {
    prompt:
      "In 'How this pitch is built', what scale multiplier does the budget band get when 200 or more products are in scope?",
    options: ['×0.7', '×1.2', '×1.5'],
    answer: 2,
    why: 'The budget band is first keyed to the assessment risk level and then scaled by estate size: ×1.5 at 200+ products, ×1.2 at 50+, ×0.7 under 10 products, and ×1 otherwise.',
  },
  // pqc-governance
  'pqc-governance/raci-builder': {
    prompt:
      "You click cells until two roles on the 'Deployment' row both show 'A'. What does the step flag?",
    options: [
      "A 'Multiple Accountable assignments' warning — RACI requires exactly one A per activity",
      'Nothing — shared accountability between two roles is allowed',
      "A 'Missing Accountable assignment' warning",
    ],
    answer: 0,
    why: "Accountable is the one role that owns the outcome and signs off; the step's rule is that accountability split across two people is accountability held by no one, so more than one A on an activity raises the error banner.",
  },
  'pqc-governance/kpi-dashboard': {
    prompt: 'How is the Overall Score on the KPI Dashboard computed from the sliders?',
    options: [
      'The simple average of all KPI sliders',
      'A weighted average using the per-persona weights in the Weight column, which sum to 100%',
      'The lowest KPI score, since the weakest link sets readiness',
    ],
    answer: 1,
    why: 'Each KPI is a 0-100 measure and the selected persona lens assigns each one a weight; the weighted average is rounded to a whole number, so switching the lens changes the score even with the same slider values.',
  },
  // compliance-strategy
  'compliance-strategy/jurisdiction-mapper': {
    prompt:
      'You tick two jurisdictions whose earliest deadlines are more than three years apart and a high-severity conflict appears. Which deadline does the step say your migration must meet?',
    options: [
      'The later one, since it leaves more time to comply everywhere',
      'The earliest one across all selected jurisdictions',
      'The average of the two, as a negotiated compromise',
    ],
    answer: 1,
    why: 'A migration that spans jurisdictions is bound by the strictest regulator. The conflict panel flags any deadline gap wider than three years and tells you to plan to the earliest date so every jurisdiction is satisfied at once.',
  },
  'compliance-strategy/audit-readiness': {
    prompt:
      "You have checked 20 of the checklist's 30 items. Which maturity level does the checklist's maturity scale assign to that overall readiness?",
    options: ['Developing', 'Established', 'Optimized'],
    answer: 1,
    why: 'Overall readiness is the share of all 30 items checked, so 20 of 30 rounds to 67%. The maturity scale places 61-80% in the Established band, above Developing (41-60%) and below Optimized (81-100%).',
  },
  // migration-program
  'migration-program/roadmap-builder': {
    prompt:
      'The step says Track B (Integrity / Signatures & PKI) is not urgent today yet must start early. What reason does it give?',
    options: [
      'Trust-Now-Forge-Later: replacing signing keys and trust anchors takes years, even though forgery only matters once a quantum computer exists',
      'Harvest-Now-Decrypt-Later: signatures recorded today can be decrypted later',
      'Regulators require signature migration to finish before key-exchange migration begins',
    ],
    answer: 0,
    why: "Track A is urgent because encrypted traffic captured now can be decrypted later, but Track B's driver is lead time: forged signatures only become a threat once a quantum computer can forge them, while re-issuing signing keys and PKI trust anchors is multi-year work, so it must begin early.",
  },
  'migration-program/stakeholder-comms': {
    prompt:
      'In the Default engagement strategy selector, which strategy does the step assign to a stakeholder with high power but low interest?',
    options: ['Manage closely', 'Keep informed', 'Keep satisfied', 'Monitor'],
    answer: 2,
    why: 'The selector is a power/interest grid: high power and high interest are managed closely, low power with high interest are kept informed, low on both are monitored, and a powerful but uninterested stakeholder such as a board chair is kept satisfied so they do not become a blocker.',
  },
  'migration-program/kpi-tracker': {
    prompt:
      "One of your KPIs is locked because no data is available. How does the step's overall migration score treat that KPI?",
    options: [
      'It is left out of both the weighted sum and the total weight',
      'It counts as a score of zero and pulls the headline down',
      "It is scored at 50 with the persona's default weight",
    ],
    answer: 0,
    why: 'The headline is a weighted average over only the KPIs actually scored: locked and not-yet-scored dimensions are dropped from both the numerator and the denominator, so an unscored KPI cannot drag the number down, which is also why the step tells you how many of the KPIs the score describes.',
  },
  'migration-program/deployment-playbook': {
    prompt:
      'In the Canary Deployment section, which item is marked critical and must be satisfied before you move on to Progressive Rollout?',
    options: [
      'Increase to 10% traffic',
      'Update HSTS preload entries if applicable',
      'Run the canary for a minimum of 24 hours',
    ],
    answer: 2,
    why: 'A 1% canary only proves itself once latency, error rates and client compatibility have been watched across a full daily cycle, so the playbook makes the 24-hour soak the critical gate before widening to 10%, 50% and full production.',
  },
  // skills-team-structure
  'skills-team-structure/team-sizing': {
    prompt:
      'Set 2,000 instances, First two years and OT in scope. With sample allocations reset, what does the worksheet show?',
    options: [
      '6.5 allocated FTE, made up of 4 delivery and 2.5 coordination',
      '5 allocated FTE, because OT adds one to the delivery ratio',
      '4 allocated FTE, with no coordination allocation',
    ],
    answer: 0,
    why: 'The ratio seeds 4 delivery FTE, with OT sharing that pool. The editable coordination defaults add 2.5 FTE. The resulting 6.5 is a sample allocation.',
  },
  'skills-team-structure/crypto-champions': {
    prompt:
      'A platform row has a named champion but only three of the four commitments ticked. What does the roster flag that platform as?',
    options: [
      'Incomplete champion readiness',
      'An unstaffed platform',
      'Nothing — three of four commitments is enough',
    ],
    answer: 0,
    why: 'Unstaffed means no name at all. Once a champion is named, the roster checks all four readiness commitments together — foundations training, quarterly briefings, design-review sign-off and shepherding library upgrades — and lists any platform missing even one under incomplete readiness.',
  },
  // ── Batch 3 (2026-09-19): every workshop step the per-step probe (answer submitted) still found without exercise feedback; written from the step component and the data it renders ──
  // pqc-candidates
  'pqc-candidates/lifecycle': {
    prompt:
      "You click the 'Round 3 — Down-selection' tile. How many schemes does the round description say advance into it?",
    options: ['14', 'Nine', '40'],
    answer: 1,
    why: 'The lifecycle narrows at each round: 40 schemes were submitted in Round 1, 14 advanced to Round 2 under NIST IR 8528, and only nine (FAEST, MQOM, SDitH, UOV, MAYO, QR-UOV, SNOVA, SQIsign, HAWK) survive into the Round 3 down-selection. HAWK was later withdrawn by its team (29 July 2026), leaving eight.',
  },
  // standards-bodies
  'standards-bodies/coverage-grid': {
    prompt:
      'Which cell of the coverage grid shows only a dash, meaning no organization is listed there?',
    options: [
      'United States — Regulatory Agency',
      'European Union — Certification Body',
      'Global — Compliance Framework',
    ],
    answer: 2,
    why: 'No truly global, legally binding compliance framework exists; the closest thing is the CCRA mutual-recognition arrangement, which sits in the certification column. Every other cell names at least one body.',
  },
  // crypto-registry
  'crypto-registry/algorithm-normalizer': {
    prompt:
      "You click the RSA2048 preset (labeled 'Vendor scanner (under-specified)'). What does the resolver report?",
    options: [
      'Resolved to a canonical family: RSASSA-PKCS1',
      'No canonical family found — the registry has no bare RSA family',
      'Resolved to a canonical family: RSAES-OAEP',
    ],
    answer: 1,
    why: "The registry deliberately splits RSA into signature families (RSASSA-PKCS1, RSASSA-PSS) and encryption families (RSAES-PKCS1, RSAES-OAEP), so a scanner that says only 'RSA2048' has not told you which one it found. That ambiguity is exactly what a fully-qualified name removes.",
  },
  'crypto-registry/curve-lookup': {
    prompt: 'You click the X25519 preset. What does the result card show in its OID box?',
    options: [
      "'Not assigned' — X25519 resolves to Curve25519, which the registry lists without an OID",
      '1.2.840.10045.3.1.7, the same OID as P-256',
      "'No canonical curve found', because X25519 is a key-agreement name rather than a curve",
    ],
    answer: 0,
    why: "X25519 is the IETF/TLS name for key agreement over the Montgomery form of Curve25519, so the lookup aliases it to the registry's Curve25519 entry. That entry carries a form (Montgomery) but no OID, which the card renders as 'Not assigned'.",
  },
  // hybrid-crypto
  'hybrid-crypto/hybrid-signatures': {
    prompt:
      'You sign and then verify under the Nesting tab. What does the separability explanation say about the EC component?',
    options: [
      'It cannot be verified alone, because the fused challenge μ binds both public keys (SNS)',
      'It is stripped out entirely by the outer ML-DSA layer, so only ML-DSA remains',
      'It still verifies alone, but swapping it for a different EC signature would invalidate the outer ML-DSA signature (WNS)',
    ],
    answer: 2,
    why: 'Nesting wraps the EC signature inside the ML-DSA signature (sign_ML(msg ‖ sig_EC)), which binds the EC component but does not stop an attacker extracting and presenting it on its own. The separate shared-binding option is a local learning model, not published Silithium; its observed component and replacement checks do not prove Strong Non-Separability.',
  },
  // crypto-mgmt-modernization
  'crypto-mgmt-modernization/no-regret-roi': {
    prompt:
      "You drag the 'P(CRQC within horizon)' slider from 100% down to 0%. Which benefit stream falls to zero?",
    options: [
      'Quantum breach avoidance — the only quantum-dependent stream, counted in Scenario B',
      'M&A readiness, because the Crypto Center of Excellence saving assumes a CRQC',
      'All six streams shrink proportionally, since the probability multiplies the whole benefit',
    ],
    answer: 0,
    why: 'The model separates five streams that pay off regardless of quantum arrival (outage avoidance, CLM automation, FIPS drift, library CVE, M&A readiness) from the single stream that depends on a CRQC materialising. Only that quantum-breach stream is multiplied by the probability, which is why Scenario A ignores it entirely.',
  },
  'crypto-mgmt-modernization/posture-kpi': {
    prompt:
      'With the Board audience filter active (the default), which of the six pre-selected KPIs appears dimmed because Board is not one of its suggested audiences?',
    options: [
      'Cert-expiry risk (≤30 d)',
      'CBOM coverage: certificates',
      '% scoped deployments using validated FIPS 140-3 modules',
    ],
    answer: 1,
    why: 'Each KPI carries a suggested stakeholder list, and the designer fades any KPI whose list does not include the active audience. CBOM coverage of certificates is pitched at the CISO and architect, whereas cert-expiry risk and FIPS 140-3 coverage both name the Board.',
  },
  // pki-enrollment-protocols
  'pki-enrollment-protocols/cmp-ir': {
    prompt:
      "You click 'Send CMP Initial Request' and a certificate is issued. Which key signed that certificate?",
    options: [
      'The end-entity key you generated in Step 1',
      'The shared secret entered for PBM-MAC protection',
      "The mock CA's ML-DSA-65 key",
    ],
    answer: 2,
    why: "In a CMP Initial Request the end-entity key only proves possession inside the CRMF template; the certificate itself is built and signed by the CA. Here the in-process server's issuance callback signs it with the mock CA's ML-DSA-65 key, and the shared secret merely MAC-protects the PKIMessage exchange.",
  },
  'pki-enrollment-protocols/est-enroll': {
    prompt:
      "You run simpleenroll (CSR → PKCS#7). What envelope does the 'Response body' panel show the server returning?",
    options: [
      'base64(PKCS#7 SignedData) containing one certificate',
      'A bare PEM certificate with no wrapper',
      'A CMP PKIMessage carrying the certificate',
    ],
    answer: 0,
    why: 'EST simpleenroll (RFC 7030 §4.2) is defined by its two wire shapes: the client POSTs a base64 PKCS#10 CSR, and the server answers with a base64 PKCS#7 SignedData that carries the issued certificate. The step builds exactly that degenerate SignedData envelope around the cert.',
  },
  // merkle-tree-certs
  'merkle-tree-certs/build-tree': {
    prompt:
      "You click 'Load 8 sample certs' and then 'Build Merkle Tree'. What Inclusion Proof size do the Tree Statistics show?",
    options: ['64 B', '96 B', '256 B'],
    answer: 1,
    why: 'Eight leaves give a tree of height 3, and an inclusion proof carries one 32 B sibling hash per level, so the proof is 3 × 32 = 96 B. Doubling the leaves to 16 would add only one more hash.',
  },
  'merkle-tree-certs/verify-proof': {
    prompt:
      "After selecting a leaf, you flip one hex character in a sibling hash and click 'Verify Tampered'. What does the result panel show?",
    options: [
      'Verification Passed — a single character is within tolerance',
      'Verification Passed for the untouched siblings and Failed only for the tampered one',
      'Verification Failed — the computed root diverges completely from the signed root',
    ],
    answer: 2,
    why: 'Every step of the proof hashes the running value with the next sibling, so one changed character alters that hash and every hash above it (the avalanche effect). The computed root therefore no longer matches the signed root, which is what makes Merkle proofs infeasible to forge.',
  },
  'merkle-tree-certs/size-comparison': {
    prompt:
      "You move the 'Standalone subtree' slider one step right, doubling the batch from ~2.5K to ~5K certs. How much does the standalone proof grow?",
    options: [
      'By 32 B — one extra sibling hash',
      'It doubles, from 384 B to 768 B',
      'It depends on which signature algorithm is selected',
    ],
    answer: 0,
    why: 'Proof size scales logarithmically with subtree size: each doubling adds one more level to the tree and hence one more 32 B hash to the authentication path. The signature algorithm never enters into it, which is why the two MTC columns differ only by their subtree depth.',
  },
  'merkle-tree-certs/ct-log': {
    prompt:
      "In the Misissuance Audit panel you edit one certificate's subject in place and click 'Re-audit Batch'. What does the audit report?",
    options: [
      'Audit Passed — only the edited leaf hash changes, the root is unaffected',
      'Misissuance Detected — the recomputed root diverges from the published STH',
      'Audit skipped — edited certificates are excluded from the batch',
    ],
    answer: 1,
    why: "A CT monitor recomputes the Merkle root from the full batch; changing even one certificate changes its leaf hash and every hash above it, so the recomputed root no longer matches the Signed Tree Head the CA signed. The CA's ML-DSA signature over the original root cannot be forged to cover the tampered batch.",
  },
  // tls-basics
  'tls-basics/config': {
    prompt:
      "In the server panel's 'Hybrid (Classical + PQC)' row, what key-share size does the X25519MLKEM768 button's tooltip give?",
    options: [
      '32 B — the X25519 share alone',
      '1,184 B — the ML-KEM-768 public key alone',
      '1,216 B combined (ML-KEM-768 1,184 + X25519 32)',
    ],
    answer: 2,
    why: 'A hybrid key share concatenates both components in the ClientHello, so the client sends the 1,184 B ML-KEM-768 encapsulation key plus the 32 B X25519 point. That combined 1,216 B is the handshake cost of hedging classical and post-quantum key exchange together.',
  },
  // mls-group-messaging
  'mls-group-messaging/treekem': {
    prompt:
      "You click 'Add' until the group has 8 members, then click 'Update'. How many nodes light up as re-keyed?",
    options: [
      "4 — the committer's leaf plus the three nodes on its path up to the root",
      "8 — every member's leaf",
      '15 — every node in the tree',
    ],
    answer: 0,
    why: "A TreeKEM Commit re-keys only the committer's direct path, the chain of nodes from its leaf to the root. With 8 leaves the tree has depth 3, so that path is the leaf, two internal nodes and the root: O(log N) nodes rather than every node.",
  },
  // web-gateway-pqc
  'web-gateway-pqc/vendor-readiness': {
    prompt:
      'You tick exactly two products: one whose PQC status is Production and one whose status is Planned. What Gateway PQC Readiness Score appears?',
    options: ['50%', '65%', '100%'],
    answer: 1,
    why: "The score gives full credit to products with production PQC support and only 30% credit to products whose support is merely planned, then divides by the number selected: (1 + 0.3) / 2 = 65%. A 'No Roadmap' product would contribute nothing.",
  },
  // api-security-jwt
  'api-security-jwt/jwt-inspector': {
    prompt:
      'You switch the sample token from ES256 to ML-DSA-44. What changes in the Algorithm Analysis?',
    options: [
      'Only the badge changes; the signature stays 64 B',
      'The decoder now needs a public key before it can show the payload',
      'The badge flips from Quantum Vulnerable to Quantum Safe and the signature grows from 64 to 2,420 B',
    ],
    answer: 2,
    why: "ES256 is classical elliptic-curve signing, which Shor's algorithm breaks, so it is flagged quantum-vulnerable with a 64 B signature. ML-DSA-44 is lattice-based and quantum-safe at NIST level 2, but its signature is 2,420 B, roughly 38 times larger, which is the size cost the inspector is showing you.",
  },
  'api-security-jwt/pqc-signing': {
    prompt:
      'You sign the payload with ML-DSA-65 and open the Size Comparison panel. How much larger is the ML-DSA-65 signature than the ES256 signature it is compared against?',
    options: [
      'About 52 times — 3,309 B versus 64 B',
      'About 4 times — the base64url encoding is what grows',
      'About 12 times — 3,309 B versus 256 B',
    ],
    answer: 0,
    why: 'ML-DSA-65 is a lattice signature of 3,309 B, while an ES256 (ECDSA P-256) signature is just 64 B, so the ratio the panel prints rounds to 52. The header and payload segments are unchanged; the signature segment alone drives the token growth.',
  },
  // hsm-pqc
  'hsm-pqc/pkcs11-simulator': {
    prompt:
      'In Step 3 (Encapsulate: Derive Session Key), the detail contrasts the new v3.2 encapsulate call with the classic wrap-key call. After the call returns, what leaves the HSM and what stays inside?',
    options: [
      'The derived AES key is exported so the peer can use it; the ciphertext stays inside',
      'Only the 1,088 B KEM ciphertext leaves; the derived AES session key is created as a new key object on the token (CKA_EXTRACTABLE follows the template)',
      'Both the ciphertext and the AES key are returned, like a classic RSA-OAEP wrap',
    ],
    answer: 1,
    why: 'A KEM encapsulation does not wrap an existing key: it derives a brand-new secret key object from the shared secret and simultaneously emits the ciphertext. The ciphertext travels to the private-key holder, who decapsulates it into the same key, so the session key never has to be exposed.',
  },
  // kms-pqc
  'kms-pqc/kmip-explorer': {
    prompt:
      'On the Key Types tab, the buffer-sizing alert compares an ML-KEM-1024 secret key with an ECDH P-256 key. By what factor is the PQC secret key larger, and what does the alert say must be pre-configured before migration?',
    options: [
      'About 4x — only TLS record sizes need adjusting',
      'About 20x — only the KMIP client library needs updating',
      'About 99x (3,168 B vs 32 B) — KMIP message buffers, TLS record sizes and database columns',
    ],
    answer: 2,
    why: 'Lattice key material is orders of magnitude bigger than elliptic-curve material: an ML-KEM-1024 secret key is 3,168 B against 32 B for a P-256 key. Every hop that stores or transports the key — protocol buffers, TLS records and database columns — must be sized for that before PQC keys are created.',
  },
  'kms-pqc/aws-policy-lab': {
    prompt:
      'The solution adds an Allow on kms:CreateKey with kms:KeySpec limited to ML-DSA specs and kms:KeyUsage = SIGN_VERIFY. Which statement about this policy is true?',
    options: [
      'It is an IAM policy, because kms:CreateKey is authorized by IAM, and it does nothing to make clients use post-quantum TLS',
      'It is a key policy that forces every Decrypt call on the key to use hybrid post-quantum TLS',
      'It also lets administrators create ML-KEM keys, because KEY_AGREEMENT is implied by SIGN_VERIFY',
    ],
    answer: 0,
    why: 'A key policy cannot govern the creation of a key that does not exist yet, so kms:CreateKey belongs in an IAM policy. AWS has no condition key for TLS cipher suites: hybrid post-quantum TLS to KMS is enabled in the client (for example the AWS CRT HTTP client with postQuantumTlsEnabled) and verified in CloudTrail (tlsDetails.keyExchange). AWS KMS also offers ML-KEM key specs (ML_KEM_512, ML_KEM_768, ML_KEM_1024).',
  },
  // stateful-signatures
  'stateful-signatures/state-management': {
    prompt:
      'With M32 selected, you switch the Winternitz parameter from W1 to W8. According to the W explanation panel, what changes and what stays the same?',
    options: [
      'Security drops from 128-bit to 96-bit, but signing gets faster',
      'The signature gets smaller (34 chains instead of 265) at about 33 times the chain hashing; W has little effect on security',
      'Nothing but the parameter-set name changes; signature size is fixed by the tree height',
    ],
    answer: 1,
    why: 'The Winternitz parameter is a time-versus-bandwidth trade-off inside the one-time signature: a larger W lets each hash chain encode more bits, so fewer chains are needed and the signature shrinks, but each chain runs up to 2^W - 1 hash steps. RFC 8554 section 4.1 puts public-key generation at p x (2^W - 1) + 1 hashes (signing and verifying take about half that on average): 34 x 255 + 1 = 8,671 at W8 against 265 x 1 + 1 = 266 at W1, about 33 times as many. The security level is set mainly by the hash output length; W has little effect on it.',
  },
  'stateful-signatures/slh-dsa-live': {
    prompt:
      "The explainer under the demo asks 'Why is SLH-DSA stateless?' when the LMS/XMSS schemes from Steps 1–3 are not. What does SLH-DSA do differently on each signing operation?",
    options: [
      'It signs with a much shorter tree, so leaf reuse is harmless',
      'It keeps the counter inside the HSM where it cannot be lost',
      'It keeps no counter — a randomized hash of the message selects one of a very large set of few-time FORS keys, and a FORS key that is selected again loses security only gradually',
    ],
    answer: 2,
    why: 'FIPS 205 section 3: an SLH-DSA key pair is conceptually a very large set of FORS key pairs. A signature computes a randomized hash of the message, uses part of the digest to pseudorandomly select a FORS key, and authenticates that key with a hypertree signature, so there is no leaf counter to persist. Unlike a WOTS+ key, which can be forged after a second use, the security of a FORS key degrades gradually as the number of signatures increases (section 8), and the parameter sets are designed for at most 2^64 signatures per key (section 11).',
  },
  // slh-dsa
  'slh-dsa/keygen': {
    prompt:
      "You generate a key with SHA2-128s, then switch the parameter set to SHA2-128f and generate again. Comparing the two Parameter Details cards, what changes between the 's' and 'f' variants?",
    options: [
      "Only the signature: the public key stays 32 B at Level 1, but the signature grows from 7.7 KB to 16.7 KB because 'f' trades size for faster signing",
      'The public key doubles from 32 B to 64 B while the signature size is unchanged',
      'The NIST level rises from 1 to 3, which is why the signature is larger',
    ],
    answer: 0,
    why: "The small and fast variants of a parameter set share the same security level, hash function and 32 B public key; they differ in how the hypertree is shaped. The 'f' layout signs faster but must include a longer authentication path, so its signature is more than twice the size of the 's' layout's.",
  },
  'slh-dsa/sign-verify': {
    prompt:
      "You sign a message in Pure mode, then open the HashSLH-DSA variants and pick SHA-256 before clicking '3. Verify Signature'. Which mode does the verify actually use?",
    options: [
      'SHA-256 pre-hash, because the dropdown is the current selection',
      'Pure — the mode the signature was made with; the step warns that verify uses the signed-with mode, not the currently selected one',
      'Both are tried and the first one that validates wins',
    ],
    answer: 1,
    why: "Pure and pre-hashed SLH-DSA sign different byte strings, so a signature is only meaningful under the mode it was produced with. The demo remembers the mode used at signing time and verifies with that, showing a warning when the selector has drifted, rather than letting a mismatched mode produce a false 'Signature Invalid'.",
  },
  'slh-dsa/context-deterministic': {
    prompt:
      "In the Pre-hash mode dropdown you pick a variant marked '(OID not listed in FIPS 205)', such as SHA3-256, and a warning appears. What does the warning say FIPS 205 section 10.2.2 allows for the pre-hash function?",
    options: [
      'Any hash available in PKCS#11 v3.2, since the standard leaves the choice open',
      'Only SHA-256 — the other options exist purely for interoperability testing',
      'It lists OIDs for SHA-256, SHA-512, SHAKE128 and SHAKE256 and allows other approved hash functions or XOFs, which need at least 8n bits of classical security strength against collision and second-preimage attacks',
    ],
    answer: 2,
    why: 'FIPS 205 section 10.2.2 shows the DER-encoded OIDs for SHA-256, SHA-512, SHAKE128 and SHAKE256 and says hash_slh_sign may be used with other hash functions or XOFs. Section 10.2 says the digest must come from an approved function with at least 8n bits of classical security strength against both collision and second-preimage attacks, where n is 16, 24 or 32 by parameter set, and SHA-256 and SHAKE128 are only appropriate for category 1 parameter sets. The tag only means the standard lists no OID for that function.',
  },
  // email-signing
  'email-signing/live-hsm': {
    prompt:
      'The status banner comes back with the provider-missing warning (the bundle does not export the init entry point). What happens to the sign, encrypt and dual-sign demos underneath?',
    options: [
      'They still appear and work with software keys; only the HSM toggle inside each demo stays disabled',
      'They are hidden entirely until the provider registers successfully',
      'They run, but every operation is routed to the HSM and fails with an error',
    ],
    answer: 0,
    why: 'Provider registration only gates the hardware-backed path. The CMS demos are rendered for the ok, already-registered and provider-missing outcomes alike, and the banner tells the reader to fall back to Software mode, so signing and encryption still exercise real PQC keys held in the browser.',
  },
  // healthcare-pqc
  'healthcare-pqc/pharma-ip-calculator': {
    prompt:
      'With the default compounds loaded, you move the Assumed CRQC Year slider from 2035 to 2042. What happens to the value tied to the vulnerable path, and why?',
    options: [
      'It rises, because a later quantum computer gives attackers more years to record data',
      'It stays at $800M: only PQC-7291 wraps its record key with RSA-2048, and that record must stay confidential until 2046',
      'It falls to zero, because every patent in the sample has expired by 2042',
    ],
    answer: 1,
    why: 'The calculator counts a compound only when its record key is wrapped with RSA-2048 and its confidentiality lasts beyond the assumed year. PQC-7291 meets both tests in 2035 and in 2042: 20 years from the 2026 base year is 2046. The other two samples use a pre-shared AES-256 key and a hybrid key exchange, so the scenario does not expose them. Patent dates are shown but never change the result.',
  },
  'healthcare-pqc/patient-privacy-mapper': {
    prompt:
      "Click Select All, then move Expected CRQC Arrival to 2040 (conservative). How many of the 10 categories does the 'Exposed at CRQC 2040' counter show, and which one drops out?",
    options: [
      '10 of 10 — every category outlives a 14-year window',
      '8 of 10 — Adult EHR and Pediatric EHR both fall inside the window',
      '9 of 10 — only Adult EHR (10-year sample lifetime) is shorter than the 14-year window until 2040',
    ],
    answer: 2,
    why: 'The counter includes a category when its sample planning lifetime is longer than the years remaining until CRQC arrival: data captured today through RSA or elliptic-curve key establishment could then be decrypted while it still needs to stay confidential. From 2026, a 2040 CRQC leaves 14 years; the Adult EHR sample lifetime is 10 years, and every other category is 25 to 100 years.',
  },
  'healthcare-pqc/device-safety-simulator': {
    prompt:
      'With the default Cardiac Pacemaker (32 KB RAM) selected, the feasibility panel says 3 of 4 evaluated algorithms are feasible. Which three, and why those?',
    options: [
      "LMS (H5/W8), XMSS (H10) and FN-DSA — in a firmware update the device only verifies; the signer-side state of hash-based schemes and the floating-point cost of FN-DSA signing fall on the manufacturer's signing system, while this module's model assumes ML-DSA-44 needs more RAM than the device has",
      'ML-DSA-44, FN-DSA and LMS (H5/W8) — lattice schemes have the smallest verification footprint',
      'LMS (H5/W8) and XMSS (H10) only — the device must track which one-time keys have been used and FN-DSA needs floating point on the device',
    ],
    answer: 0,
    why: "The pacemaker only verifies, so the question is verification cost. In this module's model, hash-based verification fits in a few kilobytes, and FN-DSA verification is integer-only (its floating-point cost is in signing, which the signer bears; modeled from Cortex-M4F measurements, not measured on a Cortex-M0+). The module assumes ML-DSA-44 verification needs more RAM than the 32 KB, which depends on the implementation chosen. Hash-based signature state is the signer's concern (NIST SP 800-208), not the device's.",
  },
  'healthcare-pqc/hospital-migration-planner': {
    prompt:
      "You change one layer's Crypto Posture from No Change to Hybrid (Classical + PQC). Which numbers on the page move, and which stay put?",
    options: [
      'Its priority score rises, moving it into an earlier phase; the budget is unaffected',
      'Its budget subtotal becomes endpoints x cost-per-endpoint x 0.7; its priority score and phase do not change because they are scored only from sensitivity, internet exposure and vendor readiness',
      'Both the score and the budget rise, since a hybrid posture is treated as higher risk',
    ],
    answer: 1,
    why: "The planner separates two questions: how urgent a layer is, and what migrating it costs. Urgency is derived from the layer's data sensitivity, whether it is internet-facing and how ready its vendors are, none of which the posture control touches; posture only sets the cost factor applied to the endpoint count.",
  },
  // automotive-pqc
  'automotive-pqc/ota-orchestration-planner': {
    prompt:
      'You switch the Signature Algorithm from ECDSA P-256 to ML-DSA-65. Which Campaign Metric does not change, and what is its value?',
    options: [
      'Fleet Bandwidth — the fleet size is what drives it, not the algorithm',
      'Sig Overhead — it is fixed at 32 signatures per package',
      'Critical Path — still Gateway ECU (15 min) then ADAS Main Controller (45 min) = 60 min, because it is the longest dependency chain by update time',
    ],
    answer: 2,
    why: "The critical path is the longest sequential chain of ECU update times through the dependency graph: every ECU depends on the gateway, and the ADAS controller's 45-minute update is the longest of those, so the chain is 15 + 45 minutes. Signature choice only adds bytes per package, which changes overhead and bandwidth, not update sequencing.",
  },
  'automotive-pqc/lifecycle-migration-roadmap': {
    prompt:
      'With the scenario left at its defaults — model year 2027, 18-year road life, CRQC arrival 2035 — what does the Vulnerable Years card show?',
    options: [
      '10 yr — the vehicle is on the road until 2045, ten years past a 2035 CRQC',
      'None — four OTA windows are enough to migrate before 2035',
      '8 yr — the vulnerability window starts at the last OTA window, not at CRQC arrival',
    ],
    answer: 0,
    why: "The vulnerability window is simply the part of the vehicle's service life that falls after the CRQC arrival year: 2027 plus 18 years puts end-of-life at 2045, and 2045 minus 2035 leaves ten years in which fielded classical crypto is breakable. OTA windows are counted separately and, as the note says, the calculation assumes no OTA crypto upgrade was deployed.",
  },
  // aerospace-pqc
  'aerospace-pqc/satellite-link-budget': {
    prompt:
      'In the Handshake Latency panel, X25519 and ML-KEM-768 show exactly the same time (for example 1.80 s on GEO), yet the data overhead line says 36.5x classical. Why are the two latencies equal?',
    options: [
      'Because the PQC handshake is compressed to the same byte count as X25519',
      'Because both handshakes take the same 3 round trips, so latency is 3 x RTT either way; what grows is the bytes per round — 1,184 + 1,088 for ML-KEM-768 versus 32 + 32 for X25519',
      'Because ML-KEM-768 needs one fewer round trip, which cancels out its larger messages',
    ],
    answer: 1,
    why: 'Over a satellite link, latency is dominated by propagation delay times the number of round trips, and a KEM-based handshake needs the same number of rounds as the classical key exchange. The PQC cost shows up as payload instead: 1,184 B key + 1,088 B ciphertext (FIPS 203) on top of the two 32 B X25519 shares, 2,336 B against 64 B, which is the 36.5x overhead ratio, and matters most where every handshake is repeated for SEU-driven key refresh.',
  },
  'aerospace-pqc/fleet-interoperability-matrix': {
    prompt:
      'In the default fleet, what does the Crypto Interoperability Matrix show for the Boeing 737-800 paired with the Airbus A350 XWB?',
    options: [
      'Gateway-Mediated — the A350 is PQC-native, so a ground gateway bridges the link',
      'Native PQC — both are in-service airframes',
      'Legacy (Unprotected) — the 737-800 is gateway-only, so the pairing gets no PQC link at all',
    ],
    answer: 2,
    why: 'A link is Native PQC only when both aircraft are PQC-native and Gateway-Mediated only when both are at least retrofit-capable; an ACARS-only, gateway-only airframe like the 737-800 pulls every pairing down to Legacy.',
  },
  'aerospace-pqc/mission-crypto-lifecycle': {
    prompt:
      "The Mission PQC Readiness panel shows an 'Algorithm Decision Window'. How many years before the Launch / Delivery Year does that window open?",
    options: ['3 years before', '1 year before', '5 years before'],
    answer: 0,
    why: 'The planner back-dates a three-year design phase from launch: algorithm selection fills the first year, crypto library integration and DO-178C certification the second, key provisioning the last, so the worksheet opens the decision window three years out. This is a scenario assumption.',
  },
  // ot-pqc
  'ot-pqc/protocol-security-analyzer': {
    prompt: 'Expand IEC 61850 GOOSE. Which layer is marked quantum-exposed, and why?',
    options: [
      'The per-frame HMAC/GMAC tag, because a quantum computer breaks HMAC-SHA256',
      'Group key management: the GDOI key distribution center registration (IEC 62351-9 / RFC 8052) uses public-key authentication',
      'Nothing: GOOSE carries no cryptography at all',
    ],
    answer: 1,
    why: 'The frame MAC is symmetric (HMAC-SHA256 or AES-GMAC per IEC 62351-6) and stays safe; the exposure is where group keys are handed out, because the GDOI registration with the key distribution center is authenticated with classical public-key crypto.',
  },
  'ot-pqc/substation-migration-planner': {
    prompt:
      'Switch Connectivity to Air-Gapped. What does the Migration Summary say happens to the effort estimates?',
    options: [
      'They gain 30% overhead',
      'They gain 50% overhead for manual configuration and limited remote access',
      'They are unchanged; connectivity only changes zone priority',
    ],
    answer: 1,
    why: "Air-gapped sites cannot be reconfigured remotely, so every zone's hours are scaled up by half; serial links get a smaller 30% uplift, and fiber or cellular add nothing to the estimate.",
  },
  'iot-pqc/fleet-key-manager': {
    prompt: 'With the default fleet, what limits how fast the keys can be rotated?',
    options: [
      'The per-cell network capacity',
      'The head-end HSM throughput',
      'The rotation frequency setting',
    ],
    answer: 1,
    why: 'Each cell needs about 16 minutes of airtime, but the head-end HSM needs about 1.1 hours of ML-KEM operations for the fleet, so the HSM sets the pace. This is a model estimate.',
  },
  'ot-pqc/sector-migration-roadmap': {
    prompt: 'Raise the number of sites from 50 to 400. What now ends after the 2033 planning year?',
    options: [
      'Nothing: every phase still ends before 2033',
      'The site-rollout phase, which stretches to 192 months so the program ends in 2043',
      'Only the inventory phase',
    ],
    answer: 1,
    why: 'Site rollout scales with the number of sites; at 400 sites it runs 192 months, pushing the program end to 2043, ten years past the planning year. This is a model estimate, not a forecast.',
  },
  'iot-pqc/lpwan-airtime': {
    prompt:
      'Choose NB-IoT with 2,000 devices: the PQC unicast update misses the window. What about the same update signed with ECDSA?',
    options: [
      'It fits easily',
      'It also misses the window',
      'It is blocked by the duty-cycle limit',
    ],
    answer: 1,
    why: 'The firmware image is about 97% of the bytes, so swapping the signature barely changes airtime; unicast delivery to 2,000 devices misses the window either way. Multicast is what fixes it. This is a model estimate.',
  },
  // iot-pqc
  'iot-pqc/constrained-algorithm': {
    prompt: "Pick Class 1, role 'Device verifies' and the speed build. Which algorithms turn red?",
    options: ['ML-DSA-44, -65 and -87', 'LMS and XMSS', 'FN-DSA-512 only'],
    answer: 0,
    why: 'The speed-optimized ML-DSA builds need several KB of stack plus key and signature buffers, more than a ~10 KiB Class 1 device has; hash-based and FN-DSA verifiers stay small. Switch to the stack build to see the difference.',
  },
  'iot-pqc/firmware-signing': {
    prompt: 'Which algorithms does the step mark as accepted for CNSA 2.0 firmware signing?',
    options: ['LMS, XMSS and ML-DSA-87', 'Every ML-DSA parameter set', 'FN-DSA-512 and ML-DSA-44'],
    answer: 0,
    why: "CNSA 2.0 accepts ML-DSA-87, or LMS/XMSS per NIST SP 800-208, for software and firmware signing. NSA's CNSA 2.0 FAQ (version 2.2) sets three dates for national security systems: new acquisitions from 1 January 2027, equipment that cannot support CNSA 2.0 phased out by 31 December 2030 (exceptions possible), and CNSA 2.0 algorithms mandated by 31 December 2031 unless otherwise noted.",
  },
  'iot-pqc/constrained-handshake': {
    prompt: 'Why is the EDHOC exchange so much smaller than DTLS 1.3 with certificates?',
    options: [
      'EDHOC compresses PQC signatures',
      'EDHOC can send credentials by reference (a key identifier), so no certificate chain travels',
      'EDHOC skips the key exchange',
    ],
    answer: 1,
    why: 'EDHOC (RFC 9528) messages can carry a kid instead of a full certificate, so the chain never crosses the radio; the KEM key, ciphertext and signatures still do.',
  },
  'iot-pqc/cert-chain': {
    prompt:
      'Set the root to ML-DSA-87 and the intermediate to ML-DSA-44. Why is the intermediate certificate 6,239 B?',
    options: [
      'Its own public key is counted twice',
      "It carries the root's 4,627 B ML-DSA-87 signature",
      'The root certificate is embedded inside it',
    ],
    answer: 1,
    why: "A certificate holds its issuer's signature (RFC 5280 signatureValue), so the intermediate carries ML-DSA-87's 4,627 B next to its own 1,312 B ML-DSA-44 key.",
  },
  'ot-pqc/zone-conduit-planner': {
    prompt: 'At the defaults, what drives the score of the Basic control zone?',
    options: [
      'Harvest-now-decrypt-later exposure (score 90)',
      'Forgery risk (score 90); its HNDL score is 0',
      'Internet exposure of the zone',
    ],
    answer: 1,
    why: 'Basic control carries commands and firmware, so the quantum threat is forged commands or forged firmware rather than decrypted traffic; the planner scores it 90 on the forgery axis and 0 on HNDL. Level 0–1 is no longer ranked low.',
  },
  'ot-pqc/safety-consequence-scorer': {
    prompt:
      'Pick the gas pipeline scenario and switch its firmware signing to LMS/ML-DSA. What happens to the score?',
    options: [
      'It drops from 46 to 9 (low)',
      'It stays at 46: firmware signing does not change consequence',
      'It rises, because PQC signatures are larger',
    ],
    answer: 0,
    why: 'Quantum-resistant firmware signatures remove the forged-firmware path, which carried most of the scenario score; the remaining risk is low. This is a model estimate.',
  },
  'ot-pqc/firmware-project-signing-lab': {
    prompt:
      'Choose LMS H10 for project signing at 5,000 signatures a year with one HSM. How long does the key last?',
    options: ['About 0.2 years', 'About 2 years', 'About 20 years'],
    answer: 0,
    why: 'LMS with tree height 10 has 2^10 = 1,024 one-time signatures; at 5,000 a year the key is exhausted in about 0.2 years, which is why high-volume signing needs a taller tree or HSS.',
  },
  'secure-boot-pqc/boot-verify-latency': {
    prompt:
      'At the defaults (2 MB/s SPI flash, 120 MHz), which algorithm has the longest Verify time in the comparison table?',
    options: [
      'ML-DSA-44 — its 2,420 B signature makes it the slowest',
      'LMS H10/W4 — hash-based verification needs thousands of hash calls',
      'RSA-3072 — about 25 M cycles in software, roughly 211 ms at 120 MHz',
    ],
    answer: 2,
    why: 'Verify time is cycles divided by clock. On a Cortex-M4, software RSA-3072 verify costs about 25 M cycles (Oryx STM32G4: 149 ms at 170 MHz), against ~1.42 M for ML-DSA-44 (pqm4) and ~2.66 M for LMS H10/W4 (ePrint 2020/470). Signature size mostly affects flash read time, which is under 2 ms for every algorithm here.',
  },
  'automotive-pqc/sensor-data-integrity': {
    prompt:
      'In the V2X Channel Load panel, at roughly how many vehicles do ML-DSA-44 signatures alone fill the 6 Mbps channel?',
    options: ['About 30', 'About 112', 'About 1,171'],
    answer: 0,
    why: 'Each vehicle sends 10 BSMs per second, so ML-DSA-44 adds 10 × 2,420 B × 8 = 193.6 kbps per vehicle; 6 Mbps divided by that is about 31, so ~30 vehicles saturate the channel on signature bytes alone. 112 is the FN-DSA-512 figure and 1,171 the ECDSA P-256 one; the model ignores payload, headers, certificates and MAC overhead, so real congestion comes sooner.',
  },
  // ai-security-pqc
  'ai-security-pqc/agentic-commerce-simulator': {
    prompt:
      "Pick 'Simple Agent Purchase' and switch on the Quantum Overlay. How many of its five steps are flagged vulnerable, and why is step 2 (which uses AES-256-GCM) among them?",
    options: [
      "All five — step 2's TLS session is keyed by ECDH P-256, which Shor's algorithm breaks",
      'Four — AES-256-GCM makes step 2 quantum-safe',
      'Only the two steps that use RSA-2048',
    ],
    answer: 0,
    why: 'A symmetric cipher is only as safe as the key exchange that established its key: the AES session in step 2 is negotiated with elliptic-curve Diffie-Hellman, so a harvested transcript can be decrypted later, which is why its replacement is hybrid ML-KEM-768.',
  },
  'ai-security-pqc/scale-encryption-planner': {
    prompt:
      'Leave Retention (years) at its default of 7. Which HNDL Risk label does the PQC Migration Analysis show?',
    options: [
      'Low — data expires before 2030, the earliest planning date this exercise uses',
      'Medium — retention to 2033 runs into 2031–2035, inside the planning window this exercise uses',
      'High — retention runs past 2035, beyond the planning window this exercise uses',
    ],
    answer: 1,
    why: 'The planner adds retention to 2026: seven years lands on 2033, inside the 2031–2035 band it calls Medium; four years or fewer expires by 2030 (Low), and ten or more runs past 2035 (High).',
  },
  // confidential-computing
  'confidential-computing/tee-architecture-explorer': {
    prompt:
      "With all three filters left at 'All', what does the PQC-Ready tile show, and which platform is counted?",
    options: [
      '4 — every platform marked Planned',
      '1 — AWS Nitro Enclaves, the only one at Preview (Production or Preview count as ready)',
      '0 — no platform is at Production',
    ],
    answer: 1,
    why: 'Ready here means shipping or in preview, not merely on a roadmap: AWS Nitro Enclaves is the one platform at Preview. AWS KMS offers ML-DSA signing keys (ML_DSA_44, ML_DSA_65, ML_DSA_87) and ML-KEM key-establishment keys (ML_KEM_512, ML_KEM_768, ML_KEM_1024). Nitro attestation documents still use ECDSA P-384. SGX, TDX, CCA and SEV-SNP are only Planned and TrustZone and Keystone are community-only.',
  },
  'confidential-computing/encryption-mechanisms': {
    prompt:
      'You move the AES Key Size slider in the Grover Impact Calculator to 192-bit. What does the calculator show?',
    options: [
      '2^192 for classical key search, 2^96 for the idealized Grover iteration count, and NIST Category 3 as a definition — as three separate readouts, with no safe or unsafe verdict, because concrete cost depends on circuit depth, error correction, parallelism and hardware and whether a key size is acceptable is a policy choice',
      '96-bit, and the box turns red because 96 is below a 128-bit post-quantum floor',
      "192-bit — Grover's algorithm does not affect AES-192",
    ],
    answer: 0,
    why: "The calculator shows the idealized sequential iteration count (about 2^(n/2)) next to the classical count and NIST's category definition, and says plainly that these are not a measured attack cost. NIST notes that Grover's algorithm needs a long serial computation, so a realistic attack runs many smaller instances in parallel and the speedup is less dramatic; which key size to require is a policy choice.",
  },
  'confidential-computing/tee-hsm-channel': {
    prompt:
      'In PQC mode, step 3 of the live provisioning demo derives the AES-256 KEK from the ML-KEM-768 shared secret with HKDF. How does the enclave end up holding the same KEK?',
    options: [
      'The HSM wraps the KEK with the attestation key and ships it inside the TLS record',
      'The KEK travels in the clear inside the signed attestation report',
      'It decapsulates the ML-KEM ciphertext and re-derives the KEK with the same HKDF info string — no KEK is ever transmitted',
    ],
    answer: 2,
    why: 'A KEM gives both parties the same shared secret without sending it; each side then runs the identical HKDF derivation, so the wrapping key exists at both ends but never crosses the channel.',
  },
  // homomorphic-encryption
  'homomorphic-encryption/fhe-hsm-flows': {
    prompt:
      'In the CKKS single-HSM scenario, the step "Stream the evaluation keys" is marked as the heaviest step. How does the HSM still deliver a bootstrappable key set that is gigabytes in size?',
    options: [
      'It does not: the cloud generates the evaluation keys itself, because they are public',
      'It produces the set as a stream of bounded PKCS#11 calls, each returning a small piece the host reads and the token then discards, so token memory stays small',
      'It holds the whole set in its secure memory and returns it in a single PKCS#11 call',
    ],
    answer: 1,
    why: 'The relinearization, rotation and bootstrapping keys are public, but each one encrypts something derived from the secret key, so only the HSM can make them. The set is too large to hold in an HSM, but it never has to be held: the HSM derives it one bounded piece per call, the host reads and destroys each piece and checks it against a signed manifest. The measured runs show the token memory staying small while the whole set streams out, which is why the step is heavy (a one-time cost per key set) but scales.',
  },
  // platform-eng-pqc
  'platform-eng-pqc/crypto-posture-monitor': {
    prompt:
      "In the Capacity Planner tab's Cryptographic Object Size Comparison table, which row shows the largest size multiplier?",
    options: [
      'Signature: ECDSA P-256 → ML-DSA-65 (52×)',
      'SBOM Attestation (DSSE): ECDSA P-256 signature → SLH-DSA-128f signature (67×)',
      'TLS 1.3 Handshake: ECDSA P-256 + X25519 → ML-DSA-65 + ML-KEM-768 (4×)',
    ],
    answer: 1,
    why: 'The multiplier column divides the PQC size by the classical size, and the stateless hash-based SLH-DSA-128f signature chosen for SBOMs is by far the largest object relative to its ECDSA baseline — larger even than the ML-DSA-65 signature row.',
  },
  // soc-implementation-pqc
  'soc-implementation-pqc/how-to-act': {
    prompt:
      "In the SOC phased action plan, under which phase does 'Add ML-KEM-768/1024 and hybrid key-exchange NamedGroup codepoints to traffic-analysis rules' appear?",
    options: ['This Week', '30 Days', '90 Days'],
    answer: 1,
    why: 'The plan puts registry access and CTI subscriptions in the first week, then makes NamedGroup parsing the opening task of the downgrade-and-drift detection phase, because the hybrid-downgrade correlation rule cannot be written until the SIEM can see those codepoints.',
  },
  'soc-implementation-pqc/self-assessment': {
    prompt:
      'You tick the five heaviest statements — posture registry (+16), NamedGroup parsing (+12), east-west visibility (+12), playbooks drafted (+12) and tabletop run (+12) — and nothing else. What does the readiness panel show?',
    options: [
      '64/100 — Developing Posture',
      '64/100 — Mature SOC Posture',
      '80/100 — Mature SOC Posture',
    ],
    answer: 0,
    why: 'The nine weights sum to 100, so those five give 64 points; the Mature band only starts at 70%, and anything from 40% up to that reads as Developing, with the panel pointing at the posture registry and NamedGroup parsing as the biggest leverage.',
  },
  // verification-closure
  'verification-closure/decommission-checklist': {
    prompt:
      "You click Deprecate on the top asset but leave its 'Dependents migrated' box unticked. What happens to the Remove button?",
    options: [
      'It becomes active — Deprecate is the only prerequisite for Remove',
      'It is active, but the later re-scan reports the asset STILL present',
      "It stays disabled — Remove is gated on the 'Dependents migrated' checkbox",
    ],
    answer: 2,
    why: 'Removing a key that other systems still depend on breaks them, so the tracker refuses to advance an asset to the remove stage until the dependents have been migrated; the re-scan gate only comes into play afterwards, at verify.',
  },
  'verification-closure/coverage-planner': {
    prompt:
      'With the default inputs (40 Tier-1, 600 Tier-2, 3,400 Tier-3, a 15% sample rate, 6 waves), what does the Total verifications row show?',
    options: [
      '644 — 16% of 4,040',
      '606 — a flat 15% of 4,040',
      '4,040 — every system is verified',
    ],
    answer: 0,
    why: 'Tier-1 is verified in full (40) while only the sample rate is applied to the lower tiers (90 of Tier-2, 514 of Tier-3), so the total lands slightly above a flat 15% of the estate; any sampled failure widens that wave to 100%.',
  },
  // vendor-risk
  'vendor-risk/contract-clauses': {
    prompt:
      'In the PQC Compliance Deadline Year dropdown, which year is labeled as the NSM-10 quantum-risk objective?',
    options: ['2030', '2031', '2035'],
    answer: 2,
    why: "The dropdown lists the three dates of NSA's CNSA 2.0 FAQ (2027 for new acquisitions, 2030 for the phase-out of equipment that cannot support CNSA 2.0, 2031 for the mandate), the 2025 step of NSA's 2022 category guidance marked as the older schedule, and 2035, which it labels the NSM-10 quantum-risk objective.",
  },
  // research-quantum-impact
  'research-quantum-impact/how-to-act': {
    prompt:
      'In the Success Metrics panel of the researcher plan, what target is set for Hands-On Experience?',
    options: [
      '≥ 3 algorithms — ML-KEM, ML-DSA and at least one hash-based scheme',
      '≥ 1 presentation',
      'Intermediate',
    ],
    answer: 0,
    why: 'The plan measures hands-on literacy by breadth across the NIST families: a lattice KEM, a lattice signature and a hash-based signature, so a researcher has touched each of the standardized approaches rather than just one.',
  },
  'research-quantum-impact/self-assessment': {
    prompt:
      'You check three statements: data requiring >10 year confidentiality (+18), research touching cryptography/security (+15) and HPC access via SSH/VPN (+12). What does the exposure panel show?',
    options: ['45/100 — Low Exposure', '45/100 — Moderate Exposure', '45/100 — High Exposure'],
    answer: 1,
    why: 'The nine weights total 100, so those three statements give 45%; High Exposure needs 70% or more and Low is anything under 40%, so 45 lands in the Moderate band with advice to start an HNDL risk assessment for your most sensitive datasets.',
  },
  // pqc-governance
  'pqc-governance/policy-generator': {
    prompt:
      'You pick Key Management Policy. Your assessment recorded hardcoded crypto (no runtime algorithm swap) and critical data sensitivity. Which Maximum Key Rotation Period is pre-selected?',
    options: [
      '90 days — critical data sensitivity always wins',
      '2 years — the tool pre-selects its longest interval when the assessment records hardcoded crypto',
      '1 year — the middle option when the two signals conflict',
    ],
    answer: 1,
    why: 'The tool checks crypto agility before data sensitivity and pre-selects its longest interval for hardcoded crypto, even where the data would otherwise justify a 90-day cycle. Treat that as the tool’s starting point, not as a finding about your keys: replacing a key on a schedule (the cryptoperiod) and swapping the algorithm (crypto agility) are separate capabilities, so a fixed algorithm does not by itself mean keys cannot be rotated. The right period comes from risk and implementation factors such as the volume of data, the security life of the data, the key-distribution method and the cost of replacement (NIST SP 800-57 Part 1 Rev. 5, Sec. 5.3.1), and whether your systems can replace keys is something to confirm system by system.',
  },
  // pqc-risk-management
  'pqc-risk-management/crqc-scenario-planner': {
    prompt:
      "You move the CRQC Arrival Year slider until the badge under it reads '6 years remaining'. Which urgency label is shown beside it?",
    options: ['CRITICAL URGENCY', 'MEDIUM URGENCY', 'HIGH URGENCY'],
    answer: 2,
    why: 'Urgency is banded purely on years remaining: three or fewer is critical, four to six is high, seven to ten is medium and anything longer is low — six sits at the top of the high band, not yet critical.',
  },
  'pqc-risk-management/risk-register-builder': {
    prompt:
      "You set an entry to Likelihood '4 — Likely' and Impact '4 — Major'. What does its badge show?",
    options: ['Score: 16 (High)', 'Score: 16 (Critical)', 'Score: 8 (Medium)'],
    answer: 0,
    why: 'The score is likelihood multiplied by impact on a 5×5 matrix, and the level bands are Critical at 20 or more, High from 12, Medium from 6 and Low below that — so 16 is High, one step short of the 5×4 or 4×5 combinations that reach Critical.',
  },
  'pqc-risk-management/compliance-gap-analysis': {
    prompt:
      'You drag the CRQC arrival slider from 2035 (Consensus) down to 2033. What happens to the overall badge on an RSA-2048 asset?',
    options: [
      'At Risk becomes Critical — CRQC now lands at least two years before the 2035 NIST Disallowance milestone',
      'Nothing — only PQC-classified assets change status when the slider moves',
      'It becomes N/A because the milestone is now after CRQC',
    ],
    answer: 0,
    why: 'A classical asset is Critical against any milestone the CRQC beats by two or more years; at 2035 no milestone is that far ahead so every classical asset is merely At Risk, but at 2033 the 2035 disallowance date qualifies and the worst-of-milestones badge escalates.',
  },
  // data-asset-sensitivity
  'data-asset-sensitivity/asset-inventory': {
    prompt:
      "You add an asset with Retention Period '5–10 years' and leave the CRQC slider at 2034. What does its HNDL Risk Year column show?",
    options: [
      '2044 — the retention is added to the CRQC year',
      "2027 — the CRQC year minus the band's 7-year midpoint, not yet flagged at risk",
      '2027 (at risk)',
    ],
    answer: 1,
    why: "The HNDL risk year is the point from which data encrypted today is still valuable when a CRQC arrives, so it is the assumed CRQC year minus the retention band's representative lifetime; it is only flagged as at risk once that year is already at or before 2026.",
  },
  'data-asset-sensitivity/sensitivity-scoring': {
    prompt:
      'You raise the Sensitivity Tier weight slider from its default 30% to 50%. What happens to the other three weights?',
    options: [
      'They stay where they are and the total reads 120% (must sum to 100%)',
      'They all reset to an equal share of the remaining 50%',
      'They are scaled down in proportion to their current values so the total stays at 100%',
    ],
    answer: 2,
    why: 'The composite score is a weighted average, so the four weights must always sum to 100%; when one slider moves, the remainder is redistributed across the other three in the same ratio they already had, and the last one absorbs any rounding.',
  },

  // ── pci-certification (PCI author, 2026-09-24) — keep identical to
  //    modules/PciCertification/data/pciData.ts `stepExercises` ──
  'pci-certification/pci-evidence-review': {
    prompt:
      'A payment HSM’s PTS listing carries the Post Quantum Cryptography (PQC) notation. What does that notation establish?',
    options: [
      'That the evaluated device supports PQC; which algorithms it implements is stated in its Security Policy',
      'That PCI has approved ML-KEM and ML-DSA for PIN processing on that device',
      'That the device meets a PCI deadline for migrating to PQC',
      'That the device’s FIPS 140-3 certificate also covers its PQC algorithms',
    ],
    answer: 0,
    why: 'The listing field definition says the notation "is for the existence of PQC support": algorithm details sit in the Security Policy and readiness details come from the vendor. The v5.0 announcement names no PQC algorithm, parameter set or deadline, and a FIPS certificate is separate evidence under a separate scheme.',
  },

  // ── crypto-product-certification — FIPS author (2026-09-24) ──
  'fips-140-3-certification/fips-level-planner': {
    prompt:
      'A customer’s PQC deadline is close, so Orrin N7 adds ML-KEM and ML-DSA to its already-validated HSM firmware. Which CMVP route does the planner accept?',
    options: [
      'TRNS — the deadline makes it an algorithm transition',
      'UPDT if changes stay under 30 % overall and no category exceeds 30 %, otherwise a Full Submission',
      'ALG — it only adds algorithms',
      'CVE — it closes a quantum vulnerability',
    ],
    answer: 1,
    why: 'Route eligibility comes from the Management Manual, not the calendar: new approved algorithms, services and self-tests are security-relevant changes (UPDT if under 30 % overall and no category above 30 %, else FS). TRNS needs a published CMVP transition, ALG allows no code change, and CVE may not add cryptography.',
  },
  'fips-140-3-certification/fips-algorithm-records': {
    prompt:
      "An algorithm validation lists 'Deterministic: Yes, No' for ML-DSA signing. Where do you look to see how the module's Security Policy lists that option?",
    options: [
      'Nowhere. The algorithm validation already covers the module.',
      'In the Security Policy, in both its Approved Algorithms table and its function table, because the two can differ.',
      "The vendor's datasheet alone.",
      'The algorithm validation page alone.',
    ],
    answer: 1,
    why: 'An algorithm validation records what was tested for one implementation. The Security Policy has its own tables, and they can differ. For certificate #5497 the Approved Algorithms table prints "Deterministic - No, Yes" while the function table shows "Deterministic:No" on every ML-DSA signature generation row. For certificate #5450 the function table shows no setting at all.',
  },

  // ── crypto-product-certification: CC/EU author (2026-09-24; cc-claim-decoder, eidas-trace) ──
  'cc-eucc-certification/cc-claim-decoder': {
    prompt:
      'Two HSM listings both read “EAL4+”: TrustWay Proteccio (ADV_IMP.2, ALC_CMC.5, ALC_DVS.2, ALC_FLR.3, AVA_VAN.5) and nShield5s (ALC_FLR.2, AVA_VAN.5). What can you conclude from the shared headline?',
    options: [
      'They have identical assurance, because both are EAL4+',
      'Nothing about which components were added — the “+” only means the EAL4 package was augmented, so each list must be read',
      'Proteccio is exactly one level higher, EAL5, because it has more components',
    ],
    answer: 1,
    why: 'Augmentation adds or substitutes named components; “EAL4+” without the list does not say which. Here both reach AVA_VAN.5 but differ in development, configuration-management and flaw-remediation components, and an augmented EAL4 is not a higher EAL.',
  },
  'cc-eucc-certification/eidas-trace': {
    prompt:
      'In the remote-signing trace, where does the duty to use a certified signing device come from, and where do its security requirements come from?',
    options: [
      'Both from eIDAS 2.0, which is the Protection Profile the HSM conforms to',
      'Both from EUCC, which obliges every QTSP to use certified HSMs',
      'The duty from eIDAS (910/2014 as amended by 2024/1183); the requirements from Protection Profiles such as EN 419221-5, evaluated under a CC-based scheme',
    ],
    answer: 2,
    why: 'eIDAS is law: it defines QSCDs and requires their certification (Art 30). It is not a Protection Profile. The evaluable requirements are in PPs such as EN 419221-5 and EN 419241-2, which EUCC Annex II lists for remote QSCDs; Art 30(3) also provides for another notified process.',
  },

  // ── crypto-product-certification (Shared author: core + shared steps) ──
  'crypto-product-certification/scheme-selector': {
    prompt:
      'A payment processor already holds a FIPS 140-3 Level 3 validation for its HSM. Which question does that validation still leave unanswered?',
    options: [
      'Whether the module meets FIPS 140-3 requirements in its validated configuration',
      'Whether the device is an approved PCI PTS HSM',
      'Whether the module’s algorithms were tested under CAVP / ACVP',
    ],
    answer: 1,
    why: 'Each scheme answers its own question about its own object: the CMVP validates a module, PCI SSC approves a payment device. PIN Security may accept the FIPS Level 3 HSM for the entity’s requirement, but that never makes it a PTS-approved device.',
  },
  'crypto-product-certification/boundary-drawer': {
    prompt:
      'Orrin N7’s cloud front end runs on the provider’s servers, outside every HSM. What does a FIPS 140-3 validation of the HSM module say about that front end?',
    options: [
      'It covers the front end at the same security level, because it is part of the product',
      'It covers the front end only when the service runs in approved mode',
      'Nothing — it is outside the module boundary, so a claim about the service must not borrow the certificate',
    ],
    answer: 2,
    why: 'Scope comes before level: a certificate applies only to the named boundary, version and configuration. The security level describes that boundary, so a component outside it inherits no level and no validation.',
  },
  'crypto-product-certification/capstone': {
    prompt:
      'Firmware 5.0.0 has passed ACVP testing for ML-KEM and sits in the CMVP Modules-in-Process queue as a federal PQC deadline approaches. What should the release matrix show for its FIPS status?',
    options: [
      'In evaluation — not covered; the certified lane stays on the validated 4.2.1',
      'Covered — algorithm testing passed and the module is in process',
      'Provisionally covered, because the deadline makes the PQC release mandatory',
    ],
    answer: 0,
    why: 'Coverage follows the authority’s published record. An ACVP pass is algorithm evidence, a MIP entry is a queue position, and a market deadline is urgency — none of them is certification, so the candidate stays claim-distinct from the certified baseline.',
  },
  'crypto-product-certification/change-analyzer': {
    prompt:
      'The vendor adds ML-KEM to the Orrin N7 firmware to meet a federal PQC deadline. Which CMVP revalidation route is ruled out?',
    options: ['UPDT (update)', 'TRNS (algorithm transition)', 'FS (full submission)'],
    answer: 1,
    why: 'TRNS is only for changes made solely in response to a published CMVP algorithm transition that would move modules to the Historical list. A policy or market deadline is not one, so the addition goes through UPDT or a full submission.',
  },
  'crypto-product-certification/evidence-exchange': {
    prompt:
      'The submission endpoint answers “payload received, schema valid” for your evidence package. What has that established?',
    options: [
      'That the evidence is sufficient for validation',
      'That the lab has attested the results',
      'Only that the data arrived and was well-formed',
    ],
    answer: 2,
    why: 'An acknowledgement is an automated result about the payload. Sufficiency needs evaluator judgement, attestation is the lab’s act, and only the authority decides — machine-readable exchange removes round trips, not those roles.',
  },
}

export function stepExerciseFor(moduleId: string, stepId: string): StepExercise | undefined {
  return STEP_EXERCISES[`${moduleId}/${stepId}`]
}
