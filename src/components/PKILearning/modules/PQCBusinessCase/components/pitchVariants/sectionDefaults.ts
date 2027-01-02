// SPDX-License-Identifier: AGPL-3.0-only
import type { ExecutiveModuleData } from '@/hooks/useExecutiveModuleData'
import type { PersonaId } from '@/data/learningPersonas'
import { reframeActionsForPersona } from '@/hooks/assessment/personas'

type Data = ExecutiveModuleData

/** Human-readable persona label for copy. */
export function personaLabel(persona: PersonaId | null): string {
  switch (persona) {
    case 'executive':
      return 'Executive / Board'
    case 'grc':
      return 'GRC / Compliance'
    case 'developer':
      return 'Developer'
    case 'architect':
      return 'Architect'
    case 'ops':
      return 'Operations'
    case 'researcher':
      return 'Researcher'
    case 'cert-engineer':
      return 'Certification & Validation Engineer'
    case 'curious':
      return 'Curious Explorer'
    default:
      return 'Executive'
  }
}

export function buildRiskOverviewDefault(data: Data): string {
  const parts: string[] = []
  if (data.riskScore !== null) {
    parts.push(
      `Composite quantum risk score: ${data.riskScore}/100 (${data.assessmentResult?.riskLevel ?? 'n/a'}).`
    )
    if (data.preBoostScore !== null && data.preBoostScore !== data.riskScore) {
      const delta = data.riskScore - data.preBoostScore
      parts.push(
        `Base-weighted score was ${data.preBoostScore}/100; situational boosts added ${delta > 0 ? '+' : ''}${delta} points.`
      )
    }
  }
  if (data.boosts.length > 0) {
    const boostSummary = data.boosts
      .map((b) => `${b.label} (+${Math.round(b.delta * 100)}%)`)
      .join(', ')
    parts.push(`Active situational factors: ${boostSummary}.`)
  }
  parts.push(
    `${data.criticalThreatCount} critical or high-severity attack scenarios identified in the industry threat landscape.`
  )
  parts.push(
    `The reference catalogue contains ${data.totalProducts} products. Catalogue coverage is not an inventory of this organization; identify the products and systems actually in scope.`
  )
  if (data.industry && data.frameworksByIndustry.length > 0) {
    parts.push(
      `${data.frameworksByIndustry.length} reference frameworks are associated with ${data.industry}; confirm the specific entity, service and source scope before treating any provision as applicable.`
    )
  } else if (data.frameworksByIndustry.length > 0) {
    parts.push(
      'Review the associated reference frameworks and confirm applicability with the accountable owners.'
    )
  }
  if (parts.length === 0) {
    return 'Complete the assessment to see a quantified risk overview.'
  }
  return parts.join('\n')
}

export function buildQuantumUrgencyDefault(data: Data): string {
  const parts: string[] = []
  const hndl = data.hndlRiskWindow
  const hnfl = data.tnflRiskWindow

  if (hndl) {
    const est = hndl.isEstimated ? ' (estimated - retention unknown)' : ''
    const crqcYear = hndl.crqcEstimateYear ?? hndl.estimatedQuantumThreatYear
    const regulatory =
      hndl.regulatoryHorizonYear !== undefined
        ? ` A regulatory milestone in ${hndl.regulatoryHorizonYear} is a planning date, not the arrival of a threat.`
        : ''
    if (hndl.isAtRisk) {
      parts.push(
        `HNDL (harvest-now-decrypt-later): data with a ${hndl.dataRetentionYears}-year retention could be recorded now and decrypted later if it is protected by a quantum-vulnerable key exchange and an adversary captures it. In the scenario where a cryptographically relevant quantum computer exists in ${crqcYear} (an assumption, not a forecast), the retention runs ${hndl.riskWindowYears} years past the ${hndl.estimatedQuantumThreatYear} act-by year (the earlier of the scenario year and any regulatory milestone). Retention is only a proxy for how long the data must stay secret; confirm the real secrecy lifetime${est}.${regulatory}`
      )
    } else {
      parts.push(
        `HNDL risk: in the scenario where a cryptographically relevant quantum computer exists in ${crqcYear}, the ${hndl.dataRetentionYears}-year retention ends before the ${hndl.estimatedQuantumThreatYear} act-by year; confirm the real secrecy lifetime and review annually${est}.${regulatory}`
      )
    }
  }
  if (hnfl) {
    const est = hnfl.isEstimated ? ' (estimated - credential lifetime unknown)' : ''
    if (hnfl.isAtRisk) {
      parts.push(
        `TNFL (trust-now-forge-later): signing credentials remain trusted for ${hnfl.credentialLifetimeYears} years - ${hnfl.riskWindowYears} year${hnfl.riskWindowYears !== 1 ? 's' : ''} past the ${hnfl.estimatedQuantumThreatYear} act-by year. If a cryptographically relevant quantum computer exists by then, a forged signature could still be accepted until the credential expires or trust in it is withdrawn, so the exposure depends on how long relying parties keep trusting the credential and how much lead time upgrading verifiers and trust anchors needs${est}.`
      )
      if (hnfl.tnflRelevantUseCases.length > 0) {
        parts.push(`High-relevance use cases: ${hnfl.tnflRelevantUseCases.join(', ')}.`)
      }
    } else if (hnfl.hasSigningAlgorithms) {
      parts.push(
        `TNFL: signing present but credential lifetimes do not extend past the ${hnfl.estimatedQuantumThreatYear} act-by year in this scenario. That does not show that rotation is adequate: how long relying parties keep trusting a signature (verification lifetime) and the lead time to upgrade verifiers and trust anchors matter as well${est}.`
      )
    }
  }

  if (parts.length === 0) {
    return 'Harvest-now-decrypt-later (HNDL) and trust-now-forge-later (TNFL) are the two time-bound quantum risks. HNDL concerns long-retention encrypted data that could be captured today. TNFL concerns signing credentials whose trust extends past the date a cryptographically relevant quantum computer might exist, which is a scenario assumption. Complete the assessment to quantify your exposure window.'
  }
  return parts.join('\n\n')
}

export function buildCryptoInventoryDefault(data: Data, detail: 'summary' | 'detail'): string {
  const profile = data.assessmentProfile
  const lines: string[] = []

  if (profile?.algorithmsSelected?.length) {
    lines.push(`Classical algorithms in use: ${profile.algorithmsSelected.join(', ')}.`)
  } else if (profile?.algorithmCategories?.length) {
    lines.push(`Crypto families in use: ${profile.algorithmCategories.join(', ')}.`)
  }
  if (profile?.algorithmUnknown) {
    lines.push(
      'Algorithm inventory is incomplete - a CBOM (Cryptographic Bill of Materials) is a prerequisite for migration planning.'
    )
  }

  if (profile?.infrastructure?.length) {
    lines.push(`Infrastructure layers touched: ${profile.infrastructure.join(', ')}.`)
  }

  const subcats = profile?.infrastructureSubCategories
  if (subcats && Object.keys(subcats).length > 0 && detail === 'detail') {
    lines.push('Per-layer technology stack:')
    for (const [layer, values] of Object.entries(subcats)) {
      if (values.length > 0) {
        lines.push(`  - ${layer}: ${values.join(', ')}`)
      }
    }
  }

  if (profile?.useCases?.length) {
    lines.push(`Crypto use cases: ${profile.useCases.join(', ')}.`)
  }

  if (detail === 'detail' && data.algorithmMigrations.length > 0) {
    const quantumVuln = data.algorithmMigrations.filter((m) => m.quantumVulnerable)
    if (quantumVuln.length > 0) {
      lines.push(
        `\nQuantum-vulnerable algorithms (${quantumVuln.length}): ${quantumVuln.map((m) => `${m.classical} -> ${m.replacement}`).join('; ')}.`
      )
    }
  }

  if (lines.length === 0) {
    return 'Complete the assessment wizard (Step 3: Current Crypto, Step 11: Infrastructure) to populate the crypto inventory automatically.'
  }
  return lines.join('\n')
}

export function buildCategoryDriversDefault(data: Data): string {
  const scores = data.categoryScores
  const drivers = data.categoryDrivers
  if (!scores || !drivers) {
    return 'Complete the assessment to see per-category score drivers (quantum exposure, migration complexity, regulatory pressure, organizational readiness).'
  }
  return [
    `Quantum Exposure - ${scores.quantumExposure}/100. ${drivers.quantumExposure}`,
    `Migration Complexity - ${scores.migrationComplexity}/100. ${drivers.migrationComplexity}`,
    `Regulatory Pressure - ${scores.regulatoryPressure}/100. ${drivers.regulatoryPressure}`,
    `Organizational Readiness - ${scores.organizationalReadiness}/100. ${drivers.organizationalReadiness}`,
  ].join('\n\n')
}

export function buildAlgorithmMigrationsDefault(data: Data): string {
  if (data.algorithmMigrations.length === 0) {
    return 'Complete the assessment (Step 3: Current Crypto) to generate the classical -> PQC replacement map.'
  }
  const rows = data.algorithmMigrations.map((m) => {
    const flag = m.quantumVulnerable ? '[VULN] vulnerable' : 'safe'
    return `- ${m.classical} -> ${m.replacement} [${m.urgency}, ${flag}] - ${m.notes}`
  })
  return rows.join('\n')
}

export function buildMigrationEffortDefault(data: Data): string {
  if (data.migrationEffort.length === 0) {
    return 'Complete the assessment to generate an effort breakdown per algorithm (complexity + scope).'
  }
  const counts = {
    'quick-win': 0,
    moderate: 0,
    'major-project': 0,
    'multi-year': 0,
  } as Record<string, number>
  for (const m of data.migrationEffort) {
    counts[m.estimatedScope] = (counts[m.estimatedScope] ?? 0) + 1
  }
  const summary = `Effort rollup: ${counts['quick-win']} quick-wins · ${counts.moderate} moderate · ${counts['major-project']} major projects · ${counts['multi-year']} multi-year initiatives.`
  const rows = data.migrationEffort.map(
    (m) => `- ${m.algorithm} - ${m.complexity} complexity, ${m.estimatedScope}. ${m.rationale}`
  )
  return `${summary}\n\n${rows.join('\n')}`
}

export function buildTimelineDefault(data: Data, persona: PersonaId): string {
  const year = data.migrationDeadlineYear
  const country = data.country || 'your country'
  if (!year) {
    // Persona-specific fallback
    switch (persona) {
      case 'grc':
        return 'Governance & compliance roadmap:\n- Phase 1 (Q1-Q2): Map in-scope entities and services to applicable PQC mandates; publish algorithm policy and exception sunset cap.\n- Phase 2 (Q3-Q4): Collect supplier CBOMs (CycloneDX 1.7) and CMVP FIPS 140-3 module evidence; align third-party contract renewals.\n- Phase 3 (Y2+): Track remediation milestones against regulatory buffers with quarterly risk-committee reporting.'
      case 'developer':
        return 'Sprint cadence recommendation:\n- Sprints 1-4: CBOM discovery + hybrid TLS PoC.\n- Sprints 5-12: Library upgrades (OpenSSL/BoringSSL >= PQC-enabled versions), API surface review, test vectors.\n- Sprints 13-24: Rollout behind feature flags + gradual cutover.'
      case 'architect':
        return 'Migration roadmap (architecture phases):\n- Phase 1 (Q1-Q2): Crypto-agility review, HSM/KMS inventory, interop matrix.\n- Phase 2 (Q3-Q4): Hybrid PQC/classical at perimeter (TLS, VPN, IKE). Root-of-trust hierarchy design.\n- Phase 3 (Y2): PKI re-issuance + PQC signing at CA. Code-signing migration.\n- Phase 4 (Y2+): Full PQC-only with classical fallback retired.'
      case 'ops':
        return 'Operational rollout (phased by risk tier):\n- T-0: Inventory + telemetry baseline. Canary services identified.\n- T+4w: Hybrid PQC deployed to canary (5% traffic). Latency SLOs tracked.\n- T+12w: Progressive rollout 25% -> 50% -> 100% with rollback runbooks at each gate.\n- T+24w: Credential rotation + cert re-issue cycle complete.'
      default:
        return 'Phased migration:\n- Phase 1 (3-6 months): Assessment + CBOM.\n- Phase 2 (6-12 months): Hybrid PQC deployment for highest-HNDL systems.\n- Phase 3 (multi-year): Move the rest of production to NIST-standardized PQC. Large estates may need 10 years or more.\nEarlier adoption reduces HNDL liability and positions ahead of regulatory deadlines.'
    }
  }
  const yearsRemaining = year - new Date().getFullYear()
  const horizonPhrase =
    yearsRemaining > 0
      ? `${yearsRemaining} year${yearsRemaining === 1 ? '' : 's'} out`
      : yearsRemaining === 0
        ? 'this calendar year'
        : `${Math.abs(yearsRemaining)} year${Math.abs(yearsRemaining) === 1 ? '' : 's'} past — verify current enforcement and applicability`
  const base = data.migrationDeadlineBinding
    ? `${country} has a binding PQC deadline in ${year} (${horizonPhrase}).`
    : `${country}'s next published PQC milestone is ${year} (${horizonPhrase}) - a target or guidance date, not a binding deadline; confirm which obligations apply to you.`
  switch (persona) {
    case 'grc':
      return `${base} Recommended governance plan: verify legal/entity scope, set internal policy gates at least 12 months ahead of external milestones, require time-bounded risk acceptance for exceptions, and separate CMVP module validation from CAVP algorithm and runtime handshake evidence.`
    case 'developer':
      return `${base} Recommended cadence: complete library upgrades + hybrid PoC in Year 1; progressive rollout + CBOM automation in Year 2; leave >=12 months for regression and interop testing before the deadline.`
    case 'architect':
      return `${base} Architecture phases: hybrid perimeter (Y1) -> PKI + signing migration (Y2) -> full PQC with classical retired (pre-deadline). Reserve the final 12 months for interop validation with downstream partners and vendors.`
    case 'ops':
      return `${base} Operational plan: canary + progressive rollout (Y1), credential rotation + cert re-issue cycle (Y2), full cutover with documented rollback gates no later than 12 months before the deadline.`
    default:
      return `${base} Recommended plan: start immediately with assessment + hybrid PoCs, target full PQC deployment >=12 months before the deadline, and use the first year to shake out interop issues with downstream partners.`
  }
}

export function buildCostBenefitDefault(data: Data): string {
  return [
    'Compare phased migration, replacement during planned refreshes and any justified deferral. State the scope, time horizon, dependencies and cost assumptions for each option.',
    'Keep program costs separate from avoided-loss scenarios. Any probability, penalty, saving or commercial benefit needs its own source, applicability and uncertainty; there is no default benefit multiple.',
    data.hndlRiskWindow?.isAtRisk
      ? 'Long-lived information raises an exposure-window question. It does not establish that information was captured or quantify financial liability.'
      : 'Record which evidence would change the preferred option and when the assumptions will be reviewed.',
  ].join('\n\n')
}

/** First line of the budget breakdown when no products are selected. */
export const NO_COST_ESTIMATE_NOTE =
  'No reviewed estate cost estimate is attached. Catalogue size is not an organization inventory.'

/** Says where the funding amount comes from when it is filled from an ROI model output. */
export const MODELLED_TOTAL_SENTENCE =
  'The program total above comes from the ROI model, which is an illustrative scenario, not a reviewed estate cost estimate.'

/** Replaces the no-estimate line when the funding amount is filled from an ROI model output. */
export const MODELLED_COST_NOTE = `${MODELLED_TOTAL_SENTENCE} It rests on the count of systems or products entered in the ROI calculator, which is your own entry or an example value; it is not taken from the Hub catalogue.`

export function buildBudgetDefault(data: Data): { amount: string; breakdown: string } {
  const scopeNote =
    data.myProducts.length > 0
      ? `${data.myProducts.length} selected product types provide dependency context, not a system count or cost estimate.`
      : NO_COST_ESTIMATE_NOTE
  return {
    amount:
      'Not estimated — enter the reviewed total program budget and incremental funding request.',
    breakdown: [
      scopeNote,
      '- Program horizon and currency:',
      '- Total program cost and cost-model reference:',
      '- Existing committed funding:',
      '- Additional funding requested:',
      '- Annual allocations and contingency assumptions:',
      '- Funding tranches, review gates and release conditions:',
    ].join('\n'),
  }
}

export function buildGovernanceDefault(data: Data, persona: PersonaId): string {
  const scale = data.assessmentProfile?.systemScale
  const team = data.assessmentProfile?.teamSize
  const scaleNote = scale ? `System scale: ${scale}.` : ''
  const teamNote = team ? `Team size: ${team}.` : ''
  const context = [scaleNote, teamNote].filter(Boolean).join(' ')

  switch (persona) {
    case 'executive':
      return [
        context,
        'Recommended RACI:',
        '- Accountable: CISO (budget + audit sign-off).',
        '- Responsible: Crypto lead / PKI owner (QRPM).',
        '- Consulted: Legal (compliance), Enterprise Architecture, Procurement.',
        '- Informed: Board (quarterly), Audit Committee (milestones).',
        '',
        'Migration Charter - proposed elements to review:',
        '1. Signatories: name the roles authorized under the organization’s delegations; approval powers are not established by this template.',
        '2. Scope: named systems, subsidiaries, and geographies covered - plus explicit exclusions for this phase (systems retiring before [date], etc.).',
        '3. Authority: document the program owner’s agreed decision rights and escalation route, including who may approve exceptions or delay a launch.',
        '4. Budget: state the total program envelope, committed versus incremental funds, review gates and the authority that releases each tranche.',
        '5. Timeline: set the next gate and program horizon; confirm the scope of any external milestone separately.',
      ]
        .filter(Boolean)
        .join('\n')
    case 'grc':
      return [
        context,
        'Governance & assurance controls:',
        '- Policy & RACI: CISO accountable; Compliance/GRC owns obligation mapping and exception register; Crypto Engineering owns technical standards.',
        '- Exception discipline: maximum 12-24 month sunset date, documented compensating controls, and named risk-acceptance signatory.',
        '- Evidence scope: keep CycloneDX 1.7 CBOMs (inventory), NIST CAVP validations (algorithm implementation), FIPS 140-3 CMVP certificates (module boundary; FIPS 140-2 Historical Sept 2026), and runtime handshake verification separate.',
      ]
        .filter(Boolean)
        .join('\n')
    case 'architect':
      return [
        context,
        'Governance structure:',
        '- Crypto Review Board (CRB) - approves algorithm selections + crypto-agility exceptions.',
        '- Architecture runway - PQC hybrid deployment patterns published as reference architectures.',
        '- Exception process - any non-PQC-ready component requires CRB sign-off with a remediation deadline.',
      ]
        .filter(Boolean)
        .join('\n')
    case 'ops':
      return [
        context,
        'Operational ownership:',
        '- On-call rotation: PKI + crypto infra added to existing platform on-call.',
        '- Runbook: credential rotation, cert re-issue, hybrid rollback procedures.',
        '- Monitoring: TLS handshake success rates, PQC algorithm usage, cert expiry dashboards.',
        '- Escalation path: Platform SRE -> Crypto lead -> CISO.',
      ]
        .filter(Boolean)
        .join('\n')
    default:
      return context || 'Assign a named crypto owner and sponsor before kickoff.'
  }
}

export function buildPeerBenchmarkDefault(data: Data): string {
  const ind = data.industry || 'your industry'
  const country = data.country || 'your country'
  const fw = data.frameworksByIndustry.slice(0, 4).map((f) => f.label)
  const parts: string[] = []
  parts.push(
    `${ind} peers in ${country} are navigating the same PQC transition under overlapping frameworks${fw.length ? `: ${fw.join(', ')}` : ''}.`
  )
  if (data.migrationDeadlineYear) {
    parts.push(
      `The ${data.migrationDeadlineYear} milestone is the anchor - work back from it to set the program start, allowing for procurement, testing and vendor lead times.`
    )
  }
  parts.push(
    `Early-mover advantage: PQC-ready vendor status may become a procurement filter for defense, finance, and regulated healthcare contracts.`
  )
  return parts.join('\n\n')
}

export function buildRecommendedActionsDefault(data: Data, persona: PersonaId): string {
  const raw = data.assessmentResult?.recommendedActions ?? []
  if (raw.length === 0) {
    return '1. [IMMEDIATE] Complete a cryptographic inventory (CBOM) across all systems.\n2. [IMMEDIATE] Identify and prioritize HNDL-vulnerable data stores.\n3. [SHORT-TERM] Deploy hybrid PQC/classical TLS for external-facing services.\n4. [SHORT-TERM] Evaluate PQC-ready vendors for critical infrastructure.\n5. [LONG-TERM] Full migration to NIST-standardized PQC algorithms.'
  }
  const reframed = reframeActionsForPersona(raw, persona)
  return reframed
    .slice(0, 6)
    .map((a) => `${a.priority}. [${a.category.toUpperCase()}] ${a.action}`)
    .join('\n')
}

export function buildExecutiveSummaryDefault(data: Data, persona: PersonaId): string {
  const result = data.assessmentResult
  if (result?.personaNarrative) return result.personaNarrative
  if (result?.executiveSummary) return result.executiveSummary

  if (data.isAssessmentComplete && data.riskScore !== null) {
    const level = result?.riskLevel ?? 'significant'
    const industry = data.industry || 'our'
    switch (persona) {
      case 'grc':
        return `Our ${industry} environment carries ${level} quantum-risk exposure (${data.riskScore}/100). This brief traces applicable post-quantum obligations, retention and trust-anchor exposure windows, policy and exception controls, and the evidence boundaries required for risk-committee and audit review.`
      case 'developer':
        return `Our ${industry} systems carry ${level} quantum-risk exposure (${data.riskScore}/100). This proposal lays out the engineering work required - library upgrades, API migration, test vector coverage, and hybrid deployment - to reach PQC-ready status without breaking existing integrations.`
      case 'architect':
        return `Our ${industry} crypto architecture shows ${level} quantum-risk exposure (${data.riskScore}/100). This review covers the algorithmic substitutions, hybrid deployment patterns, PKI re-issuance, and crypto-agility gaps that must be closed to hit the migration deadline.`
      case 'ops':
        return `Production systems in our ${industry} environment carry ${level} quantum-risk exposure (${data.riskScore}/100). This plan defines the operational rollout - phases, gates, rollback procedures, credential rotation, and monitoring - required to migrate without service disruption.`
      default:
        return `Our ${industry} organization faces ${level}-level quantum risk (${data.riskScore}/100). Post-quantum cryptography migration is required to protect long-retention data, maintain regulatory compliance, and ensure long-term business resilience. This proposal outlines the investment, timeline, and governance.`
    }
  }

  switch (persona) {
    case 'grc':
      return 'Post-quantum cryptography transition requires traceable obligation mapping, cryptographic policy enforcement, supplier CBOM/FIPS 140-3 assurance, and time-bounded exception governance. This brief structures the controls and evidence needed for risk-committee and audit oversight.'
    case 'developer':
      return 'Post-quantum cryptography migration is an engineering initiative requiring library upgrades (OpenSSL, BoringSSL, WolfSSL), API surface review, and hybrid PQC/classical deployment. This proposal defines the scope, dependencies, and rollout plan.'
    case 'architect':
      return 'Post-quantum cryptography changes core assumptions in our trust architecture: algorithm substitutions, hybrid key-exchange, PKI re-issuance, and crypto-agility enforcement. This proposal frames the architectural decisions that must be made.'
    case 'ops':
      return 'Post-quantum cryptography migration touches every TLS endpoint, every signing credential, and every HSM-backed key in production. This runbook defines how we roll out safely without service disruption.'
    default:
      return 'Post-quantum cryptography (PQC) migration is a critical infrastructure investment. Classical public-key cryptography (RSA, ECDSA, ECDH) is vulnerable to a future cryptographically relevant quantum computer (CRQC). This proposal outlines the business case, cost-benefit, and recommended timeline.'
  }
}

export function buildPitchObjective(persona: PersonaId): string {
  switch (persona) {
    case 'executive':
      return 'Secure budget approval, executive sponsorship, and a named governance charter.'
    case 'grc':
      return 'Align risk, compliance, legal, and audit stakeholders on PQC obligations, exception rules, and evidence standards.'
    case 'developer':
      return 'Align engineering on scope, dependencies, and a sprint plan for PQC migration.'
    case 'architect':
      return 'Agree on algorithm substitutions, hybrid deployment patterns, and PKI migration.'
    case 'ops':
      return 'Agree on rollout phases, runbooks, rollback gates, and on-call ownership.'
    default:
      return 'Drive shared understanding of the PQC migration need and next steps.'
  }
}
